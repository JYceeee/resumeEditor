import React, { useState } from 'react';
import { Table } from '../types';
import { getTableTemplateName, TableTemplateType } from '../utils/tableTemplates';
import './TableEditor.css';

interface TableEditorProps {
  table: Table;
  onUpdate: (table: Table) => void;
  onOpenStyleEditor?: (table: Table) => void;
  hideHeader?: boolean;
}

export const TableEditor: React.FC<TableEditorProps> = ({
  table,
  onUpdate,
  onOpenStyleEditor,
  hideHeader = false,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editingName, setEditingName] = useState(table.customName || '');

  const handleNameDoubleClick = () => {
    setIsEditingName(true);
    setEditingName(table.customName || '');
  };

  const handleNameBlur = () => {
    setIsEditingName(false);
    const newTable = { ...table, customName: editingName.trim() || undefined };
    onUpdate(newTable);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    } else if (e.key === 'Escape') {
      setIsEditingName(false);
      setEditingName(table.customName || '');
    }
  };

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

  // 自动调整 textarea 高度的函数
  const adjustTextareaHeight = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  return (
    <div className="table-editor">
      {!hideHeader && (
        <div className="table-header">
          {isEditingName ? (
            <input
              type="text"
              className="table-name-input"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyDown}
              autoFocus
            />
          ) : (
            <span
              className="table-label"
              onDoubleClick={handleNameDoubleClick}
              title="双击重命名"
            >
              表格 {table.template && !table.customName && `(${getTableTemplateName(table.template as TableTemplateType)})`}
              {table.customName && table.template && `(${table.customName})`}
              {table.customName && !table.template && table.customName}
            </span>
          )}
          <button
            className="style-btn"
            onClick={() => {
              if (onOpenStyleEditor) {
                onOpenStyleEditor(table);
              }
            }}
            title="编辑表格样式"
          >
            ⓘ
          </button>
        </div>
      )}

      {/* <div className="table-controls">
        <button onClick={() => handleAddRow()} className="control-btn">
          + 添加行
        </button>
        <button onClick={() => handleAddColumn()} className="control-btn">
          + 添加列
        </button>
      </div> */}

      <div className="table-container">
        <table
          style={{
            width: table.style?.width || '100%',
            borderCollapse: 'collapse',
            border: '1px solid #000000',
            tableLayout: 'auto',
          }}
        >
          <tbody>
            {table.rows.map((row, rowIndex) => {
              // 跟踪当前行应该跳过的单元格索引（由于上一行的rowSpan）
              const skipIndices = new Set<number>();
              
              // 检查上一行是否有rowSpan延伸到当前行
              if (rowIndex > 0) {
                let currentIndex = 0;
                table.rows[rowIndex - 1].cells.forEach((prevCell) => {
                  if (prevCell.rowSpan && prevCell.rowSpan > 1) {
                    // 这个单元格的rowSpan延伸到当前行
                    skipIndices.add(currentIndex);
                    if (prevCell.colSpan && prevCell.colSpan > 1) {
                      // 如果有colSpan，跳过所有被覆盖的列
                      for (let i = 1; i < prevCell.colSpan; i++) {
                        skipIndices.add(currentIndex + i);
                      }
                    }
                  }
                  currentIndex += prevCell.colSpan || 1;
                });
              }
              
              let renderedIndex = 0;
              
              return (
                <tr key={row.id}>
                  {row.cells.map((cell, cellIndex) => {
                    // 如果这个位置应该被跳过（由于上一行的rowSpan），跳过这个单元格
                    while (skipIndices.has(renderedIndex)) {
                      renderedIndex++;
                    }
                    
                    const shouldRender = renderedIndex === cellIndex;
                    if (!shouldRender) {
                      return null;
                    }
                    
                    // 更新渲染索引（考虑colSpan）
                    renderedIndex += cell.colSpan || 1;
                    
                    return (
                      <td
                        key={cell.id}
                        rowSpan={cell.rowSpan}
                        colSpan={cell.colSpan}
                        style={{
                          border: '1px solid #000000',
                          padding: cell.style?.padding || '8px',
                          position: 'relative',
                        }}
                      >
                        {cell.isBulletPoint ? (
                          <textarea
                            className="cell-input"
                            value={cell.content}
                            onChange={(e) => {
                              handleCellChange(row.id, cell.id, e.target.value);
                              adjustTextareaHeight(e.target);
                            }}
                            onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
                            ref={(textarea) => {
                              if (textarea) {
                                adjustTextareaHeight(textarea);
                              }
                            }}
                            placeholder={`行${rowIndex + 1}, 列${cellIndex + 1}（项目符号格式）`}
                            style={{
                              fontSize: cell.style?.fontSize,
                              fontWeight: cell.style?.fontWeight,
                              fontFamily: cell.style?.fontFamily,
                              color: cell.style?.color,
                              textAlign: cell.style?.textAlign,
                              marginTop: cell.style?.marginTop,
                              marginBottom: cell.style?.marginBottom,
                              lineHeight: cell.style?.lineHeight,
                              listStyleType: 'disc',
                              paddingLeft: '20px',
                            }}
                          />
                        ) : (
                          <textarea
                            className="cell-input"
                            value={cell.content}
                            onChange={(e) => {
                              handleCellChange(row.id, cell.id, e.target.value);
                              adjustTextareaHeight(e.target);
                            }}
                            onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
                            ref={(textarea) => {
                              if (textarea) {
                                adjustTextareaHeight(textarea);
                              }
                            }}
                            placeholder={`行${rowIndex + 1}, 列${cellIndex + 1}`}
                            style={{
                              fontSize: cell.style?.fontSize,
                              fontWeight: cell.style?.fontWeight,
                              fontFamily: cell.style?.fontFamily,
                              color: cell.style?.color,
                              textAlign: cell.style?.textAlign,
                              marginTop: cell.style?.marginTop,
                              marginBottom: cell.style?.marginBottom,
                              lineHeight: cell.style?.lineHeight,
                            }}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
};

