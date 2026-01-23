import React, { useState } from 'react';
import { Table, TableRow, TableCell, TextStyle, Resume } from '../types';
import { getTableTemplateName, TableTemplateType, tableTemplates } from '../utils/tableTemplates';
import { storage } from '../utils/storage';
import './TableStyleEditor.css';

interface TableStyleEditorProps {
  table: Table;
  onUpdate: (table: Table) => void;
  onClose: () => void;
  showDefaultContent?: boolean; // 是否显示默认表格内容section
  hideApplyButton?: boolean; // 是否隐藏"应用"按钮
}

export const TableStyleEditor: React.FC<TableStyleEditorProps> = ({
  table,
  onUpdate,
  onClose,
  showDefaultContent = false,
  hideApplyButton = false,
}) => {
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [editingMode, setEditingMode] = useState<'table' | 'cells'>('table');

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

  // 全选/取消全选所有单元格
  const toggleSelectAll = () => {
    // 收集所有可见单元格的key（与单元格选择器中的逻辑一致）
    const allCellKeys = new Set<string>();
    
    table.rows.forEach((row, rowIndex) => {
      let cellIndexOffset = 0;
      row.cells.forEach((cell, cellIndex) => {
        // 如果单元格被其他单元格合并（通过rowSpan），跳过渲染
        // 这与单元格选择器中的逻辑保持一致
        if (cellIndex < cellIndexOffset) {
          return;
        }
        
        const key = `${row.id}-${cell.id}`;
        allCellKeys.add(key);
        
        // 更新偏移量（处理colSpan）
        if (cell.colSpan && cell.colSpan > 1) {
          cellIndexOffset += cell.colSpan - 1;
        }
      });
    });

    // 如果当前选中的单元格数量等于所有单元格数量，则取消全选
    if (selectedCells.size === allCellKeys.size && allCellKeys.size > 0) {
      setSelectedCells(new Set());
    } else {
      // 否则全选
      setSelectedCells(new Set(allCellKeys));
    }
  };

  // 检查是否全选
  const isAllSelected = () => {
    // 收集所有可见单元格的key（与单元格选择器中的逻辑一致）
    const allCellKeys = new Set<string>();
    
    table.rows.forEach((row) => {
      let cellIndexOffset = 0;
      row.cells.forEach((cell, cellIndex) => {
        // 如果单元格被其他单元格合并（通过rowSpan），跳过
        if (cellIndex < cellIndexOffset) {
          return;
        }
        
        const key = `${row.id}-${cell.id}`;
        allCellKeys.add(key);
        
        // 更新偏移量（处理colSpan）
        if (cell.colSpan && cell.colSpan > 1) {
          cellIndexOffset += cell.colSpan - 1;
        }
      });
    });

    return allCellKeys.size > 0 && selectedCells.size === allCellKeys.size;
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

    if (confirm(`确定要将当前表格的结构保存为"${getTableTemplateName(table.template as TableTemplateType)}"模板吗？`)) {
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
      
      // 更新所有使用相同模板类型的表格样式
      const allResumes = storage.getAllResumes();
      const templateType = table.template as TableTemplateType;
      
      allResumes.forEach(resume => {
        let hasUpdates = false;
        const updatedBlocks = resume.blocks.map(block => {
          // 检查是否是表格且使用相同的模板类型
          if ('rows' in block && block.template === templateType) {
            hasUpdates = true;
            // 只更新样式，保留其他属性（内容、行、列等）
            return {
              ...block,
              style: {
                ...table.style,
              },
            } as Table;
          }
          return block;
        });
        
        if (hasUpdates) {
          const updatedResume: Resume = {
            ...resume,
            blocks: updatedBlocks,
            updatedAt: Date.now(),
          };
          storage.saveResume(updatedResume);
        }
      });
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
      showBorder: formData.get('showBorder') === 'on' || formData.get('showBorder') === 'true',
      marginTop: formData.get('marginTop') as string || table.style?.marginTop,
      marginBottom: formData.get('marginBottom') as string || table.style?.marginBottom,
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

  // 获取选中单元格的共同样式值
  const getCommonCellStyle = () => {
    if (selectedCells.size === 0) {
      return {
        fontSize: '',
        fontWeight: '',
        color: '#000000',
        textAlign: '',
        marginTop: '',
        marginBottom: '',
        padding: '',
        lineHeight: '',
      };
    }

    const selectedCellStyles: Array<TextStyle & { marginTop?: string; marginBottom?: string; padding?: string; lineHeight?: string }> = [];
    
    table.rows.forEach(row => {
      row.cells.forEach(cell => {
        const key = `${row.id}-${cell.id}`;
        if (selectedCells.has(key) && cell.style) {
          selectedCellStyles.push(cell.style);
        }
      });
    });

    if (selectedCellStyles.length === 0) {
      return {
        fontSize: '',
        fontWeight: '',
        color: '#000000',
        textAlign: '',
        marginTop: '',
        marginBottom: '',
        padding: '',
        lineHeight: '',
      };
    }

    // 检查所有选中单元格的样式值是否相同
    const getCommonValue = (key: keyof typeof selectedCellStyles[0]): string => {
      const values = selectedCellStyles.map(style => style[key]).filter(v => v !== undefined && v !== null && v !== '');
      if (values.length === 0) return '';
      const firstValue = values[0];
      const allSame = values.every(v => v === firstValue);
      return allSame ? (firstValue as string) : '';
    };

    return {
      fontSize: getCommonValue('fontSize') || '',
      fontWeight: getCommonValue('fontWeight') || '',
      color: getCommonValue('color') || '#000000',
      textAlign: getCommonValue('textAlign') || '',
      marginTop: getCommonValue('marginTop') || '',
      marginBottom: getCommonValue('marginBottom') || '',
      padding: getCommonValue('padding') || '',
      lineHeight: getCommonValue('lineHeight') || '',
    };
  };

  const handleCellsStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fontSize = formData.get('fontSize') as string;
    const textAlign = formData.get('textAlign') as any;
    const fontWeight = formData.get('fontWeight') as string;
    const color = formData.get('color') as string;
    const marginTop = formData.get('marginTop') as string;
    const marginBottom = formData.get('marginBottom') as string;
    const padding = formData.get('padding') as string;
    const lineHeight = formData.get('lineHeight') as string;

    if (selectedCells.size === 0) {
      alert('请先选择要修改的单元格');
      return;
    }

    const newRows = table.rows.map(row => ({
      ...row,
      cells: row.cells.map(cell => {
        const key = `${row.id}-${cell.id}`;
        if (selectedCells.has(key)) {
          const newStyle: TextStyle & { marginTop?: string; marginBottom?: string; padding?: string; lineHeight?: string } = {
            ...cell.style,
            ...(fontSize && { fontSize }),
            ...(textAlign && { textAlign }),
            ...(fontWeight && { fontWeight }),
            ...(color && { color }),
            ...(marginTop && { marginTop }),
            ...(marginBottom && { marginBottom }),
            ...(padding && { padding }),
            ...(lineHeight && { lineHeight }),
          };
          return { ...cell, style: newStyle };
        }
        return cell;
      }),
    }));

    onUpdate({ ...table, rows: newRows });
    setSelectedCells(new Set());
  };

  const handleSetBulletPoint = () => {
    if (selectedCells.size === 0) {
      alert('请先选择要修改的单元格');
      return;
    }

    // 检查当前选中的单元格是否已经有bullet point格式
    const hasBulletPoint = Array.from(selectedCells).some(key => {
      const [rowId, cellId] = key.split('-');
      const row = table.rows.find(r => r.id === rowId);
      const cell = row?.cells.find(c => c.id === cellId);
      return cell?.isBulletPoint === true;
    });

    const newRows = table.rows.map(row => ({
      ...row,
      cells: row.cells.map(cell => {
        const key = `${row.id}-${cell.id}`;
        if (selectedCells.has(key)) {
          return { ...cell, isBulletPoint: !hasBulletPoint };
        }
        return cell;
      }),
    }));

    onUpdate({ ...table, rows: newRows });
    setSelectedCells(new Set());
  };

  const handleMergeCells = () => {
    if (selectedCells.size < 2) {
      alert('至少需要选择2个单元格才能合并');
      return;
    }

    // 解析选中的单元格，获取它们的行和列位置
    const selectedCellPositions: Array<{ rowIndex: number; cellIndex: number; rowId: string; cellId: string }> = [];
    table.rows.forEach((row, rowIndex) => {
      row.cells.forEach((cell, cellIndex) => {
        const key = `${row.id}-${cell.id}`;
        if (selectedCells.has(key)) {
          selectedCellPositions.push({ rowIndex, cellIndex, rowId: row.id, cellId: cell.id });
        }
      });
    });

    // 检查是否形成矩形区域
    const rowIndices = [...new Set(selectedCellPositions.map(p => p.rowIndex))].sort((a, b) => a - b);
    const cellIndices = [...new Set(selectedCellPositions.map(p => p.cellIndex))].sort((a, b) => a - b);

    // 验证是否为矩形（所有行列组合都存在）
    const expectedCount = rowIndices.length * cellIndices.length;
    if (selectedCellPositions.length !== expectedCount) {
      alert('只能合并连续的矩形区域的单元格');
      return;
    }

    // 找到第一个单元格（左上角）作为主单元格
    const firstRowIndex = Math.min(...rowIndices);
    const firstCellIndex = Math.min(...cellIndices);

    // 计算合并的行数和列数
    const rowSpan = rowIndices.length;
    const colSpan = cellIndices.length;

    // 合并所有选中的单元格内容（用换行符连接）
    const mergedContent = selectedCellPositions
      .map(p => {
        const cell = table.rows[p.rowIndex].cells[p.cellIndex];
        return cell.content.trim();
      })
      .filter(content => content)
      .join('\n');

    // 创建新的行数组
    const newRows = table.rows.map((row, rowIndex) => {
      if (!rowIndices.includes(rowIndex)) {
        return row;
      }

      const newCells: TableCell[] = [];

      row.cells.forEach((cell, cellIndex) => {
        // 如果当前单元格是被合并区域的一部分
        const isInMergeArea = rowIndices.includes(rowIndex) && cellIndices.includes(cellIndex);

        if (isInMergeArea) {
          // 如果是第一个单元格，设置为合并单元格
          if (rowIndex === firstRowIndex && cellIndex === firstCellIndex) {
            newCells.push({
              ...cell,
              rowSpan,
              colSpan,
              content: mergedContent || cell.content,
            });
          }
          // 其他被合并的单元格跳过（不添加到新数组中）
        } else {
          // 不在合并区域的单元格正常添加
          newCells.push(cell);
        }
      });

      return {
        ...row,
        cells: newCells,
      };
    });

    onUpdate({ ...table, rows: newRows });
    setSelectedCells(new Set());
    alert('单元格合并成功！');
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
        </div>

        <div className="editor-content">
          {editingMode === 'table' && (
            <form onSubmit={handleTableStyleChange}>
              <div className="form-section">
                <h4>表格信息</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>表格名称:</label>
                    <input
                      type="text"
                      name="tableName"
                      defaultValue={table.customName || (table.template ? getTableTemplateName(table.template as TableTemplateType) : '自定义表格')}
                      placeholder="表格名称"
                      onBlur={(e) => {
                        const newName = e.target.value.trim();
                        if (newName !== table.customName) {
                          onUpdate({ ...table, customName: newName || undefined });
                        }
                      }}
                    />
                  </div>
                  <div className="form-group-inline">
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
                  <div className="form-group-inline">
                    <label>行数:</label>
                    <input
                      type="number"
                      name="rowCount"
                      min="1"
                      defaultValue={table.rows.length}
                      placeholder="行数"
                      onBlur={(e) => {
                        const value = parseInt(e.target.value, 10);
                        if (!isNaN(value) && value !== table.rows.length) {
                          handleRowCountChange(value);
                        }
                      }}
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>列数:</label>
                    <input
                      type="number"
                      name="columnCount"
                      min="1"
                      defaultValue={cellCount}
                      placeholder="列数"
                      onBlur={(e) => {
                        const value = parseInt(e.target.value, 10);
                        if (!isNaN(value) && value !== cellCount) {
                          handleColumnCountChange(value);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {showDefaultContent && (
                <div className="form-section">
                  <h4>默认表格内容</h4>
                  <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', padding: '10px', background: '#fafafa' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ 
                        width: '100%', 
                        borderCollapse: 'collapse', 
                        border: '1px solid #ccc',
                        fontSize: '12px',
                        background: 'white'
                      }}>
                        <tbody>
                          {table.rows.map((row) => (
                            <tr key={row.id}>
                              {row.cells.map((cell) => (
                                <td
                                  key={cell.id}
                                  style={{
                                    border: '1px solid #ccc',
                                    padding: '4px',
                                    verticalAlign: 'top',
                                  }}
                                >
                                  <textarea
                                    value={cell.content || ''}
                                    onChange={(e) => handleCellContentChange(row.id, cell.id, e.target.value)}
                                    placeholder="(空)"
                                    style={{
                                      width: '100%',
                                      minHeight: '40px',
                                      border: 'none',
                                      outline: 'none',
                                      resize: 'vertical',
                                      fontSize: '12px',
                                      fontFamily: 'inherit',
                                      color: cell.content ? '#2c3e50' : '#95a5a6',
                                      fontStyle: cell.content ? 'normal' : 'italic',
                                      padding: '4px',
                                      boxSizing: 'border-box',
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
              )}

              <div className="form-section">
                <h4>表格样式</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>表格宽度:</label>
                    <input
                      type="text"
                      name="width"
                      defaultValue={table.style?.width || '100%'}
                      placeholder="100% 或 500px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段前间距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={table.style?.marginTop || '0px'}
                      placeholder="0px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段后间距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={table.style?.marginBottom || '0px'}
                      placeholder="0px"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="showBorder"
                      defaultChecked={table.style?.showBorder !== false}
                    />
                    <span>显示边框</span>
                  </label>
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
                  {!hideApplyButton && <button type="submit">应用</button>}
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
                    <table style={{ borderCollapse: 'collapse', width: '100%', border: '1px solid #ccc' }}>
                      <tbody>
                        {table.rows.map((row, rowIndex) => {
                          let cellIndexOffset = 0;
                          return (
                            <tr key={row.id}>
                              {row.cells.map((cell, cellIndex) => {
                                // 如果单元格被其他单元格合并（通过rowSpan），跳过渲染
                                if (cellIndex < cellIndexOffset) {
                                  return null;
                                }

                                const actualCellIndex = cellIndex;
                                const key = `${row.id}-${cell.id}`;
                                const isSelected = selectedCells.has(key);
                                
                                // 更新偏移量（处理colSpan）
                                if (cell.colSpan && cell.colSpan > 1) {
                                  cellIndexOffset += cell.colSpan - 1;
                                }

                                return (
                                  <td
                                    key={cell.id}
                                    className={isSelected ? 'selected' : ''}
                                    onClick={() => toggleCellSelection(row.id, cell.id)}
                                    rowSpan={cell.rowSpan}
                                    colSpan={cell.colSpan}
                                    style={{
                                      border: '1px solid #ccc',
                                      padding: '8px',
                                      cursor: 'pointer',
                                      backgroundColor: isSelected ? '#e3f2fd' : 'white',
                                    }}
                                  >
                                    {cell.content || `(${rowIndex + 1}, ${actualCellIndex + 1})`}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {selectedCells.size > 0 && (
                    <p className="selection-info">已选择 {selectedCells.size} 个单元格</p>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontSize: '14px' }}>
                    <input
                      type="checkbox"
                      checked={isAllSelected()}
                      onChange={toggleSelectAll}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>全选</span>
                  </label>
                  <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto' }}>
                    <button
                      type="button"
                      onClick={handleMergeCells}
                      className="merge-cells-btn"
                      disabled={selectedCells.size < 2}
                    >
                      合并单元格
                    </button>
                    <button
                      type="button"
                      onClick={handleSetBulletPoint}
                      className={`bullet-point-btn ${selectedCells.size === 0 ? 'disabled' : ''}`}
                      disabled={selectedCells.size === 0}
                    >
                      设置为项目符号
                    </button>
                  </div>
                </div>
              </div>

              {selectedCells.size > 0 && (() => {
                const commonStyle = getCommonCellStyle();
                return (
                  <form onSubmit={handleCellsStyleChange} className="form-section">
                    <h4>单元格样式</h4>
                    <div className="form-group-row">
                      <div className="form-group-inline">
                        <label>字体大小:</label>
                        <input
                          type="text"
                          name="fontSize"
                          defaultValue={commonStyle.fontSize}
                          placeholder="14px"
                        />
                      </div>
                      <div className="form-group-inline">
                        <label>字体粗细:</label>
                        <select name="fontWeight" defaultValue={commonStyle.fontWeight}>
                          <option value="">保持原样</option>
                          <option value="normal">正常</option>
                          <option value="bold">粗体</option>
                          <option value="lighter">细体</option>
                        </select>
                      </div>
                      <div className="form-group-inline">
                        <label>文字颜色:</label>
                        <input
                          type="color"
                          name="color"
                          defaultValue={commonStyle.color}
                        />
                      </div>
                    </div>

                    <div className="form-group-row">
                      <div className="form-group-inline">
                        <label>段前高度:</label>
                        <input
                          type="text"
                          name="marginTop"
                          defaultValue={commonStyle.marginTop}
                          placeholder="0px"
                        />
                      </div>
                      <div className="form-group-inline">
                        <label>段后高度:</label>
                        <input
                          type="text"
                          name="marginBottom"
                          defaultValue={commonStyle.marginBottom}
                          placeholder="0px"
                        />
                      </div>
                      <div className="form-group-inline">
                        <label>文字对齐:</label>
                        <select name="textAlign" defaultValue={commonStyle.textAlign}>
                          <option value="">保持原样</option>
                          <option value="left">左对齐</option>
                          <option value="center">居中</option>
                          <option value="right">右对齐</option>
                          <option value="justify">两端对齐</option>
                        </select>
                      </div>
                    </div>

                    <h4 style={{ marginTop: '20px', marginBottom: '15px', color: '#2c3e50', fontSize: '16px', borderBottom: '2px solid #ecf0f1', paddingBottom: '8px' }}>段落设置</h4>
                    <div className="form-group-row">
                      <div className="form-group-inline">
                        <label>内边距:</label>
                        <input
                          type="text"
                          name="padding"
                          defaultValue={commonStyle.padding}
                          placeholder="8px"
                        />
                      </div>
                      <div className="form-group-inline">
                        <label>行高:</label>
                        <input
                          type="text"
                          name="lineHeight"
                          defaultValue={commonStyle.lineHeight}
                          placeholder="1 或 24px"
                        />
                      </div>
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
                      {!hideApplyButton && <button type="submit">应用样式</button>}

                      <button type="button" onClick={() => setSelectedCells(new Set())}>
                        清除选择
                      </button>
                    </div>
                  </form>
                );
              })()}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

