import React, { useState } from 'react';
import { Table, TableRow, TableCell } from '../types';
import { tableTemplates, getTableTemplateName, TableTemplateType } from '../utils/tableTemplates';
import './TableEditor.css';

interface TableEditorProps {
  table: Table;
  onUpdate: (table: Table) => void;
}

export const TableEditor: React.FC<TableEditorProps> = ({
  table,
  onUpdate,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);

  const handleCellChange = (rowId: string, cellId: string, content: string) => {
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

  const handleAddRow = (afterRowId?: string) => {
    const rowIndex = afterRowId
      ? table.rows.findIndex(r => r.id === afterRowId)
      : table.rows.length - 1;
    const cellCount = table.rows[0]?.cells.length || 2;
    const newRow: TableRow = {
      id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
      cells: Array.from({ length: cellCount }, (_, i) => ({
        id: `cell-${Date.now()}-${i}`,
        content: '',
      })),
    };
    const newRows = [...table.rows];
    newRows.splice(rowIndex + 1, 0, newRow);
    onUpdate({ ...table, rows: newRows });
  };

  const handleDeleteRow = (rowId: string) => {
    if (table.rows.length <= 1) {
      alert('表格至少需要一行');
      return;
    }
    const newRows = table.rows.filter(r => r.id !== rowId);
    onUpdate({ ...table, rows: newRows });
  };

  const handleAddColumn = (afterCellId?: string) => {
    const newRows = table.rows.map((row, rowIndex) => {
      const cellIndex = afterCellId
        ? row.cells.findIndex(c => c.id === afterCellId)
        : row.cells.length - 1;
      const newCell: TableCell = {
        id: `cell-${Date.now()}-${rowIndex}-${cellIndex}`,
        content: '',
      };
      const newCells = [...row.cells];
      newCells.splice(cellIndex + 1, 0, newCell);
      return { ...row, cells: newCells };
    });
    onUpdate({ ...table, rows: newRows });
  };

  const handleDeleteColumn = (cellId: string) => {
    const firstRow = table.rows[0];
    if (!firstRow || firstRow.cells.length <= 1) {
      alert('表格至少需要一列');
      return;
    }
    const cellIndex = firstRow.cells.findIndex(c => c.id === cellId);
    if (cellIndex === -1) return;

    const newRows = table.rows.map(row => ({
      ...row,
      cells: row.cells.filter((_, i) => i !== cellIndex),
    }));
    onUpdate({ ...table, rows: newRows });
  };

  const handleStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const template = (formData.get('template') as TableTemplateType) || table.template || 'custom';
    const newStyle = {
      width: formData.get('width') as string || table.style?.width || '100%',
      borderWidth: formData.get('borderWidth') as string || table.style?.borderWidth || '1px',
      borderColor: formData.get('borderColor') as string || table.style?.borderColor || '#000000',
    };
    
    // 如果模板改变，应用模板结构（保留现有内容）
    if (template !== table.template && template !== 'custom') {
      const templateTable = tableTemplates[template]();
      const shouldApplyAllRows = template === 'personal' || template === 'evaluation';
      
      let newTable: Table;
      if (shouldApplyAllRows) {
        // 完整应用模板的所有行
        newTable = {
          ...table,
          template,
          style: { ...table.style, ...newStyle },
          rows: templateTable.rows.map((templateRow, rowIndex) => {
            const existingRow = table.rows[rowIndex];
            if (existingRow && existingRow.cells.length === templateRow.cells.length) {
              return {
                ...templateRow,
                cells: templateRow.cells.map((templateCell, cellIndex) => {
                  if (cellIndex === 0) {
                    return templateCell; // 保留模板的标签
                  } else {
                    const existingCell = existingRow.cells[cellIndex];
                    return existingCell || templateCell; // 保留现有内容
                  }
                }),
              };
            }
            return templateRow;
          }),
        };
      } else {
        // 只应用第一行（标题行），保留现有数据行
        newTable = {
          ...table,
          template,
          style: { ...table.style, ...newStyle },
          rows: [
            templateTable.rows[0], // 使用模板的标题行
            ...(table.rows.length > 1 ? table.rows.slice(1) : [templateTable.rows[1]]), // 保留现有数据行或使用模板的数据行
          ],
        };
        // 调整数据行的列数以匹配新模板
        const targetColCount = templateTable.rows[0].cells.length;
        newTable.rows = newTable.rows.map((row, rowIndex) => {
          if (rowIndex === 0) return row; // 标题行不变
          const currentColCount = row.cells.length;
          if (currentColCount === targetColCount) return row;
          if (currentColCount < targetColCount) {
            // 添加列
            const additionalCells = Array.from({ length: targetColCount - currentColCount }, (_, i) => ({
              id: `cell-${Date.now()}-${rowIndex}-${currentColCount + i}`,
              content: '',
            }));
            return { ...row, cells: [...row.cells, ...additionalCells] };
          } else {
            // 删除多余的列
            return { ...row, cells: row.cells.slice(0, targetColCount) };
          }
        });
      }
      onUpdate(newTable);
    } else {
      onUpdate({ ...table, template, style: newStyle });
    }
    setShowStyleModal(false);
  };
  
  const handleApplyTemplate = (templateType: TableTemplateType) => {
    if (templateType === table.template) return;
    const templateTable = tableTemplates[templateType]();
    
    // 对于个人信息等特殊模板，完整应用所有行
    // 对于其他模板，保留第一行标题，然后使用模板的结构
    const shouldApplyAllRows = templateType === 'personal' || templateType === 'evaluation';
    
    let newTable: Table;
    if (shouldApplyAllRows) {
      // 完整应用模板的所有行
      newTable = {
        ...table,
        template: templateType,
        rows: templateTable.rows.map((templateRow, rowIndex) => {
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
      };
    } else {
      // 只应用第一行（标题行），保留现有数据行
      newTable = {
        ...table,
        template: templateType,
        rows: [
          templateTable.rows[0],
          ...(table.rows.length > 1 ? table.rows.slice(1) : [templateTable.rows[1]]),
        ],
      };
      // 调整列数
      const targetColCount = templateTable.rows[0].cells.length;
      newTable.rows = newTable.rows.map((row, rowIndex) => {
        if (rowIndex === 0) return row;
        const currentColCount = row.cells.length;
        if (currentColCount === targetColCount) return row;
        if (currentColCount < targetColCount) {
          const additionalCells = Array.from({ length: targetColCount - currentColCount }, (_, i) => ({
            id: `cell-${Date.now()}-${rowIndex}-${currentColCount + i}`,
            content: '',
          }));
          return { ...row, cells: [...row.cells, ...additionalCells] };
        } else {
          return { ...row, cells: row.cells.slice(0, targetColCount) };
        }
      });
    }
    
    onUpdate(newTable);
  };

  const cellCount = table.rows[0]?.cells.length || 0;

  return (
    <div className="table-editor">
      <div className="table-header">
        <span className="table-label">
          表格 {table.template && `(${getTableTemplateName(table.template)})`}
        </span>
        <button
          className="style-btn"
          onClick={() => setShowStyleModal(true)}
          title="编辑表格样式"
        >
          ⓘ
        </button>
      </div>

      <div className="table-controls">
        <button onClick={() => handleAddRow()} className="control-btn">
          + 添加行
        </button>
        <button onClick={() => handleAddColumn()} className="control-btn">
          + 添加列
        </button>
      </div>

      <div className="table-container">
        <table
          style={{
            width: table.style?.width || '100%',
            borderCollapse: 'collapse',
          }}
        >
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
                      position: 'relative',
                    }}
                  >
                    <textarea
                      className="cell-input"
                      value={cell.content}
                      onChange={(e) => handleCellChange(row.id, cell.id, e.target.value)}
                      placeholder={`行${rowIndex + 1}, 列${cellIndex + 1}`}
                    />
                    <div className="cell-controls">
                      {rowIndex === 0 && (
                        <button
                          className="cell-delete-btn"
                          onClick={() => handleDeleteColumn(cell.id)}
                          title="删除列"
                        >
                          ×
                        </button>
                      )}
                      {cellIndex === 0 && (
                        <button
                          className="cell-delete-btn"
                          onClick={() => handleDeleteRow(row.id)}
                          title="删除行"
                        >
                          ×
                        </button>
                      )}
                      {rowIndex === 0 && cellIndex < cellCount - 1 && (
                        <button
                          className="cell-add-btn"
                          onClick={() => handleAddColumn(cell.id)}
                          title="在此列后添加列"
                        >
                          +
                        </button>
                      )}
                      {cellIndex === 0 && rowIndex < table.rows.length - 1 && (
                        <button
                          className="cell-add-btn"
                          onClick={() => handleAddRow(row.id)}
                          title="在此行后添加行"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showStyleModal && (
        <div className="modal-overlay" onClick={() => setShowStyleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑表格样式</h3>
            
            <div className="template-section">
              <strong>表格模板:</strong>
              <div className="template-list">
                {(['personal', 'education', 'work', 'project', 'activity', 'skill', 'evaluation', 'custom'] as TableTemplateType[]).map(templateType => (
                  <button
                    key={templateType}
                    type="button"
                    className={`template-btn ${table.template === templateType ? 'active' : ''}`}
                    onClick={() => handleApplyTemplate(templateType)}
                  >
                    {getTableTemplateName(templateType)}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleStyleChange}>
              <input type="hidden" name="template" value={table.template || 'custom'} />
              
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
                <button type="submit">应用</button>
                <button type="button" onClick={() => setShowStyleModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

