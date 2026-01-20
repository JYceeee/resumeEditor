import React, { useState } from 'react';
import { Table, TableRow, TableCell, TextStyle } from '../types';
import { getTableTemplateName, TableTemplateType, tableTemplates } from '../utils/tableTemplates';
import { storage } from '../utils/storage';
import './TableStyleEditor.css';

interface TableStyleEditorProps {
  table: Table;
  onUpdate: (table: Table) => void;
  onClose: () => void;
}

export const TableStyleEditor: React.FC<TableStyleEditorProps> = ({
  table,
  onUpdate,
  onClose,
}) => {
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [editingMode, setEditingMode] = useState<'table' | 'cells' | 'content'>('table');

  const toggleCellSelection = (rowId: string, cellId: string) => {
    const key = `${rowId}-${cellId}`;
    const newSelection = new Set(selectedCells);
    if (newSelection.has(key)) {
      newSelection.delete(key);
    } else {
      newSelection.add(key);
    }
    setSelectedCells(newSelection);
  };

  const handleRowCountChange = (newRowCount: number) => {
    if (newRowCount < 1) {
      alert('行数至少为1');
      return;
    }
    
    const cellCount = table.rows[0]?.cells.length || 2;
    const currentRowCount = table.rows.length;
    
    let newRows: TableRow[];
    if (newRowCount > currentRowCount) {
      // 添加行
      const additionalRows = Array.from({ length: newRowCount - currentRowCount }, (_, i) => ({
        id: `row-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 11)}`,
        cells: Array.from({ length: cellCount }, (_, j) => ({
          id: `cell-${Date.now()}-${i}-${j}-${Math.random().toString(36).substring(2, 11)}`,
          content: '',
        })),
      }));
      newRows = [...table.rows, ...additionalRows];
    } else if (newRowCount < currentRowCount) {
      // 删除行
      newRows = table.rows.slice(0, newRowCount);
    } else {
      newRows = table.rows;
    }
    
    onUpdate({ ...table, rows: newRows });
  };

  const handleColumnCountChange = (newColumnCount: number) => {
    if (newColumnCount < 1) {
      alert('列数至少为1');
      return;
    }
    
    const currentColumnCount = table.rows[0]?.cells.length || 2;
    
    if (newColumnCount > currentColumnCount) {
      // 添加列
      const newRows = table.rows.map(row => {
        const additionalCells = Array.from({ length: newColumnCount - currentColumnCount }, (_, i) => ({
          id: `cell-${Date.now()}-${row.id}-${currentColumnCount + i}-${Math.random().toString(36).substring(2, 11)}`,
          content: '',
        }));
        return { ...row, cells: [...row.cells, ...additionalCells] };
      });
      onUpdate({ ...table, rows: newRows });
    } else if (newColumnCount < currentColumnCount) {
      // 删除列
      const newRows = table.rows.map(row => ({
        ...row,
        cells: row.cells.slice(0, newColumnCount),
      }));
      onUpdate({ ...table, rows: newRows });
    }
  };

  const handleSaveToTemplate = () => {
    if (!table.template || table.template === 'custom') {
      alert('只能保存非自定义表格模板');
      return;
    }

    if (confirm(`确定要将当前表格的结构保存为"${getTableTemplateName(table.template)}"模板吗？`)) {
      // 创建一个新的表格副本，用于保存模板
      const templateTable: Table = {
        ...table,
        id: `template-${table.template}`, // 使用固定的ID用于模板
      };
      
      // 重置所有单元格的ID，保持结构但使用新的ID
      const newRows = templateTable.rows.map((row, rowIndex) => ({
        ...row,
        id: `template-row-${rowIndex}`,
        cells: row.cells.map((cell, cellIndex) => ({
          ...cell,
          id: `template-cell-${rowIndex}-${cellIndex}`,
        })),
      }));

      const savedTable: Table = {
        ...templateTable,
        rows: newRows,
      };

      storage.saveTableTemplate(table.template as TableTemplateType, savedTable);
      alert(`已成功保存到"${getTableTemplateName(table.template)}"模板！`);
    }
  };

  const handleTemplateTypeChange = (newTemplateType: TableTemplateType) => {
    if (newTemplateType === table.template) return;
    
    if (confirm(`确定要将表格模板类型改为"${getTableTemplateName(newTemplateType)}"吗？这将应用新模板的结构。`)) {
      const newTemplateTable = tableTemplates[newTemplateType]();
      
      // 应用新模板，但保留现有内容和样式
      const shouldApplyAllRows = newTemplateType === 'personal' || newTemplateType === 'evaluation';
      
      let updatedTable: Table;
      if (shouldApplyAllRows) {
        // 对于个人信息和自我评价，完整应用模板的所有行
        updatedTable = {
          ...table,
          template: newTemplateType,
          rows: newTemplateTable.rows.map((templateRow, rowIndex) => {
            // 尝试保留现有行中相同位置的内容
            const existingRow = table.rows[rowIndex];
            if (existingRow && existingRow.cells.length === templateRow.cells.length) {
              // 保留现有内容，但使用模板的标签（第一列）
              return {
                ...templateRow,
                cells: templateRow.cells.map((templateCell, cellIndex) => {
                  if (cellIndex === 0) {
                    // 保留模板的标签
                    return templateCell;
                  } else {
                    // 保留现有内容
                    const existingCell = existingRow.cells[cellIndex];
                    return existingCell || templateCell;
                  }
                }),
              };
            }
            return templateRow;
          }),
          // 保留表格样式
          style: table.style || newTemplateTable.style,
        };
      } else {
        // 对于其他模板，只应用第一行（标题行），保留现有数据行
        const targetColCount = newTemplateTable.rows[0].cells.length;
        const adjustedRows = table.rows.map((row, rowIndex) => {
          if (rowIndex === 0) {
            // 第一行使用新模板的标题行
            return newTemplateTable.rows[0];
          }
          // 调整数据行的列数以匹配新模板
          const currentColCount = row.cells.length;
          if (currentColCount === targetColCount) {
            return row;
          } else if (currentColCount < targetColCount) {
            // 添加列
            const additionalCells = Array.from({ length: targetColCount - currentColCount }, (_, i) => ({
              id: `cell-${Date.now()}-${rowIndex}-${currentColCount + i}-${Math.random().toString(36).substring(2, 11)}`,
              content: '',
            }));
            return { ...row, cells: [...row.cells, ...additionalCells] };
          } else {
            // 删除多余的列
            return { ...row, cells: row.cells.slice(0, targetColCount) };
          }
        });
        
        // 如果现有行数少于模板的行数，添加模板的数据行
        if (adjustedRows.length === 1 && newTemplateTable.rows.length > 1) {
          adjustedRows.push(newTemplateTable.rows[1]);
        }
        
        updatedTable = {
          ...table,
          template: newTemplateType,
          rows: adjustedRows,
          // 保留表格样式
          style: table.style || newTemplateTable.style,
        };
      }
      
      onUpdate(updatedTable);
    }
  };

  const handleTableStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStyle = {
      width: formData.get('width') as string || table.style?.width || '100%',
      borderWidth: formData.get('borderWidth') as string || table.style?.borderWidth || '1px',
      borderColor: formData.get('borderColor') as string || table.style?.borderColor || '#000000',
    };
    onUpdate({ ...table, style: newStyle });
  };

  const handleCellContentChange = (rowId: string, cellId: string, content: string) => {
    const newRows = table.rows.map(row => {
      if (row.id === rowId) {
        return {
          ...row,
          cells: row.cells.map(cell =>
            cell.id === cellId ? { ...cell, content } : cell
          ),
        };
      }
      return row;
    });
    onUpdate({ ...table, rows: newRows });
  };

  const handleCellsStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fontSize = formData.get('fontSize') as string;
    const textAlign = formData.get('textAlign') as any;
    const fontWeight = formData.get('fontWeight') as string;
    const color = formData.get('color') as string;

    if (selectedCells.size === 0) {
      alert('请先选择要修改的单元格');
      return;
    }

    const newRows = table.rows.map(row => ({
      ...row,
      cells: row.cells.map(cell => {
        const key = `${row.id}-${cell.id}`;
        if (selectedCells.has(key)) {
          const newStyle: TextStyle = {
            ...cell.style,
            ...(fontSize && { fontSize }),
            ...(textAlign && { textAlign }),
            ...(fontWeight && { fontWeight }),
            ...(color && { color }),
          };
          return { ...cell, style: newStyle };
        }
        return cell;
      }),
    }));

    onUpdate({ ...table, rows: newRows });
    setSelectedCells(new Set());
  };

  const cellCount = table.rows[0]?.cells.length || 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="table-style-editor" onClick={(e) => e.stopPropagation()}>
        <div className="editor-header">
          <h3>编辑表格样式</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="editor-tabs">
          <button
            className={`tab-btn ${editingMode === 'table' ? 'active' : ''}`}
            onClick={() => setEditingMode('table')}
          >
            表格属性
          </button>
          <button
            className={`tab-btn ${editingMode === 'cells' ? 'active' : ''}`}
            onClick={() => setEditingMode('cells')}
          >
            单元格样式
          </button>
          <button
            className={`tab-btn ${editingMode === 'content' ? 'active' : ''}`}
            onClick={() => setEditingMode('content')}
          >
            表格内容
          </button>
        </div>

        <div className="editor-content">
          {editingMode === 'table' && (
            <form onSubmit={handleTableStyleChange}>
              <div className="form-section">
                <h4>表格信息</h4>
                <div className="form-group">
                  <label>模板类型:</label>
                  <select
                    value={table.template || 'custom'}
                    onChange={(e) => handleTemplateTypeChange(e.target.value as TableTemplateType)}
                    className="template-type-select"
                  >
                    <option value="personal">个人信息</option>
                    <option value="education">教育背景</option>
                    <option value="work">工作经历</option>
                    <option value="project">项目、科研与竞赛经历</option>
                    <option value="activity">校园活动</option>
                    <option value="skill">技能与荣誉</option>
                    <option value="evaluation">自我评价</option>
                    <option value="custom">自定义表格</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>行数:</label>
                  <input
                    type="number"
                    name="rowCount"
                    min="1"
                    defaultValue={table.rows.length}
                    placeholder="输入行数"
                    onBlur={(e) => {
                      const value = parseInt(e.target.value, 10);
                      if (!isNaN(value) && value !== table.rows.length) {
                        handleRowCountChange(value);
                      }
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>列数:</label>
                  <input
                    type="number"
                    name="columnCount"
                    min="1"
                    defaultValue={cellCount}
                    placeholder="输入列数"
                    onBlur={(e) => {
                      const value = parseInt(e.target.value, 10);
                      if (!isNaN(value) && value !== cellCount) {
                        handleColumnCountChange(value);
                      }
                    }}
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>表格样式</h4>
                <div className="form-group">
                  <label>表格宽度:</label>
                  <input
                    type="text"
                    name="width"
                    defaultValue={table.style?.width || '100%'}
                    placeholder="100% 或 500px"
                  />
                </div>

                <div className="form-group">
                  <label>边框宽度:</label>
                  <input
                    type="text"
                    name="borderWidth"
                    defaultValue={table.style?.borderWidth || '1px'}
                    placeholder="1px"
                  />
                </div>

                <div className="form-group">
                  <label>边框颜色:</label>
                  <input
                    type="color"
                    name="borderColor"
                    defaultValue={table.style?.borderColor || '#000000'}
                  />
                </div>

                <div className="form-actions">
                  {table.template && table.template !== 'custom' && (
                    <button
                      type="button"
                      onClick={handleSaveToTemplate}
                      className="save-template-btn"
                    >
                      保存到现有样式（{getTableTemplateName(table.template as TableTemplateType)}）
                    </button>
                  )}
                  <button type="submit">应用</button>
                </div>
              </div>
            </form>
          )}

          {editingMode === 'cells' && (
            <div>
              <div className="form-section">
                <h4>选择单元格</h4>
                <p className="help-text">点击单元格来选择，可多选</p>
                <div className="cell-selector">
                  <div className="table-preview">
                    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                      <tbody>
                        {table.rows.map((row, rowIndex) => (
                          <tr key={row.id}>
                            {row.cells.map((cell, cellIndex) => {
                              const key = `${row.id}-${cell.id}`;
                              const isSelected = selectedCells.has(key);
                              return (
                                <td
                                  key={cell.id}
                                  className={isSelected ? 'selected' : ''}
                                  onClick={() => toggleCellSelection(row.id, cell.id)}
                                  style={{
                                    border: '1px solid #ccc',
                                    padding: '8px',
                                    cursor: 'pointer',
                                    backgroundColor: isSelected ? '#e3f2fd' : 'white',
                                  }}
                                >
                                  {cell.content || `(${rowIndex + 1}, ${cellIndex + 1})`}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {selectedCells.size > 0 && (
                    <p className="selection-info">已选择 {selectedCells.size} 个单元格</p>
                  )}
                </div>
              </div>

              {selectedCells.size > 0 && (
                <form onSubmit={handleCellsStyleChange} className="form-section">
                  <h4>单元格样式</h4>
                  <div className="form-group">
                    <label>字体大小:</label>
                    <input
                      type="text"
                      name="fontSize"
                      placeholder="14px (留空保持原样)"
                    />
                  </div>

                  <div className="form-group">
                    <label>文字对齐:</label>
                    <select name="textAlign">
                      <option value="">保持原样</option>
                      <option value="left">左对齐</option>
                      <option value="center">居中</option>
                      <option value="right">右对齐</option>
                      <option value="justify">两端对齐</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>字体粗细:</label>
                    <select name="fontWeight">
                      <option value="">保持原样</option>
                      <option value="normal">正常</option>
                      <option value="bold">粗体</option>
                      <option value="lighter">细体</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>文字颜色:</label>
                    <input
                      type="color"
                      name="color"
                      defaultValue="#000000"
                    />
                  </div>

                  <div className="form-actions">
                    <button type="submit">应用样式</button>
                    <button type="button" onClick={() => setSelectedCells(new Set())}>
                      清除选择
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {editingMode === 'content' && (
            <div>
              <div className="form-section">
                <h4>编辑表格内容</h4>
                <p className="help-text">点击单元格直接编辑内容</p>
                <div className="cell-selector">
                  <div className="table-preview">
                    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                      <tbody>
                        {table.rows.map((row, rowIndex) => (
                          <tr key={row.id}>
                            {row.cells.map((cell, cellIndex) => (
                              <td
                                key={cell.id}
                                style={{
                                  border: `${table.style?.borderWidth || '1px'} solid ${
                                    table.style?.borderColor || '#000000'
                                  }`,
                                  padding: '8px',
                                  verticalAlign: 'top',
                                }}
                              >
                                <textarea
                                  className="cell-content-editor"
                                  value={cell.content}
                                  onChange={(e) =>
                                    handleCellContentChange(row.id, cell.id, e.target.value)
                                  }
                                  placeholder={`行${rowIndex + 1}, 列${cellIndex + 1}`}
                                  style={{
                                    width: '100%',
                                    minHeight: '60px',
                                    border: 'none',
                                    outline: 'none',
                                    resize: 'vertical',
                                    fontSize: cell.style?.fontSize || '14px',
                                    fontFamily: cell.style?.fontFamily || 'inherit',
                                    color: cell.style?.color || '#000',
                                    textAlign: cell.style?.textAlign || 'left',
                                    fontWeight: cell.style?.fontWeight || 'normal',
                                    padding: '4px',
                                  }}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

