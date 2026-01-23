import React from 'react';
import { TextBlock, Table, Divider, LayoutSettings } from '../types';
import './PreviewPanel.css';

interface PreviewPanelProps {
  blocks: (TextBlock | Table | Divider)[];
  blockSpacing?: string;
  layout?: LayoutSettings;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({ blocks, blockSpacing = '16px', layout }) => {
  const renderBlock = (block: TextBlock | Table | Divider, blockSpacing: string) => {
    if ('rows' in block) {
      return renderTable(block, blockSpacing);
    } else if ('style' in block && 'height' in block.style) {
      return renderDivider(block, blockSpacing);
    } else {
      return renderTextBlock(block, blockSpacing);
    }
  };

  const renderDivider = (divider: Divider, blockSpacing: string) => {
    return (
      <div key={divider.id} className="preview-divider" style={{ marginBottom: blockSpacing }}>
        {divider.text && (
          <div
            className="divider-text-preview"
            style={{
              fontSize: divider.textStyle?.fontSize || '14px',
              fontWeight: divider.textStyle?.fontWeight || 'normal',
              fontFamily: divider.textStyle?.fontFamily || 'Arial, sans-serif',
              color: divider.textStyle?.color || '#000000',
              textAlign: divider.textStyle?.textAlign || 'center',
              marginBottom: '8px',
            }}
          >
            {divider.text}
          </div>
        )}
        <hr
          style={{
            height: divider.style?.height || '2px',
            backgroundColor: divider.style?.color || '#000000',
            border: 'none',
            width: divider.style?.width || '100%',
            marginTop: divider.style?.marginTop || '10px',
            marginBottom: divider.style?.marginBottom || '10px',
          }}
        />
        {divider.blocks && divider.blocks.length > 0 && (
          <div className="preview-divider-blocks">
            {divider.blocks.map((block) => {
              if ('rows' in block) {
                return renderTable(block, blockSpacing);
              } else {
                return renderTextBlock(block, blockSpacing);
              }
            })}
          </div>
        )}
        {divider.table && !divider.blocks && (
          <div className="preview-divider-table">
            {renderTable(divider.table, blockSpacing)}
          </div>
        )}
      </div>
    );
  };

  const renderTextBlock = (block: TextBlock, blockSpacing: string) => {
    const Tag = block.blockType === 'heading1' ? 'h1' :
                block.blockType === 'heading2' ? 'h2' :
                block.blockType === 'heading3' ? 'h3' :
                block.blockType === 'list' ? 'ul' : 'p';

    const style: React.CSSProperties = {
      fontSize: block.style.fontSize,
      fontWeight: block.style.fontWeight,
      fontFamily: block.style.fontFamily,
      color: block.style.color,
      textAlign: block.style.textAlign,
      lineHeight: block.style.lineHeight,
      letterSpacing: block.style.letterSpacing,
      textDecoration: block.style.textDecoration,
      marginTop: block.style.marginTop || '0px',
      marginBottom: block.style.marginBottom || blockSpacing,
      textIndent: block.style.textIndent,
      padding: block.style.padding,
    };

    if (block.blockType === 'list') {
      const items = block.content.split('\n').filter(item => item.trim());
      return (
        <ul key={block.id} style={style}>
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
    }

    return (
      <Tag key={block.id} style={style}>
        {block.content || '\u00A0'}
      </Tag>
    );
  };

  const renderTable = (table: Table, blockSpacing: string) => {
    const showBorder = table.style?.showBorder !== false;
    return (
      <div 
        key={table.id} 
        className="preview-table-container" 
        style={{ 
          marginTop: table.style?.marginTop || '0px',
          marginBottom: table.style?.marginBottom || blockSpacing,
        }}
      >
        <table
          style={{
            width: table.style?.width || '100%',
            borderCollapse: 'collapse',
            border: showBorder ? '1px solid #000000' : 'none',
            tableLayout: 'auto',
            padding: table.style?.padding || '0px',
          }}
        >
          <tbody>
            {table.rows.map((row, rowIndex) => {
              let cellIndexOffset = 0;
              const rowSpans: number[] = [];
              
              return (
                <tr key={row.id}>
                  {row.cells.map((cell, cellIndex) => {
                    // 如果单元格被其他行的rowSpan覆盖，跳过
                    if (cellIndex < cellIndexOffset) {
                      // 检查是否这一列还在rowSpan范围内
                      for (let i = cellIndexOffset; i > 0; i--) {
                        if (rowSpans[cellIndex] && rowSpans[cellIndex] > 1) {
                          rowSpans[cellIndex]--;
                          return null;
                        }
                      }
                      return null;
                    }

                    // 如果单元格有colSpan，更新偏移量
                    if (cell.colSpan && cell.colSpan > 1) {
                      cellIndexOffset += cell.colSpan - 1;
                      // 为colSpan范围内的所有列设置rowSpan
                      for (let i = 0; i < cell.colSpan; i++) {
                        rowSpans[cellIndex + i] = cell.rowSpan || 1;
                      }
                    } else {
                      rowSpans[cellIndex] = cell.rowSpan || 1;
                    }

                    return (
                      <td
                        key={cell.id}
                        rowSpan={cell.rowSpan}
                        colSpan={cell.colSpan}
                        style={{
                          border: showBorder ? '1px solid #000000' : 'none',
                          padding: cell.style?.padding || '8px',
                          verticalAlign: 'top',
                          fontSize: cell.style?.fontSize,
                          fontWeight: cell.style?.fontWeight,
                          fontFamily: cell.style?.fontFamily,
                          color: cell.style?.color,
                          textAlign: cell.style?.textAlign,
                          marginTop: cell.style?.marginTop,
                          marginBottom: cell.style?.marginBottom,
                          lineHeight: cell.style?.lineHeight,
                        }}
                      >
                        {cell.isBulletPoint ? (
                          <ul style={{ margin: 0, paddingLeft: '20px', listStyleType: 'disc' }}>
                            {cell.content.split('\n').filter(line => line.trim()).map((line, index) => (
                              <li key={index} style={{ marginBottom: '4px' }}>
                                {line.trim()}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div style={{ whiteSpace: 'pre-wrap' }}>
                            {cell.content || '\u00A0'}
                          </div>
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
    );
  };

  const pageMargin = layout?.pageMargin || { top: '40px', right: '40px', bottom: '40px', left: '40px' };
  const pageOrientation = layout?.pageOrientation || 'portrait';
  const pageSize = layout?.pageSize || 'A4';

  const previewStyle: React.CSSProperties = {
    padding: `${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left}`,
  };

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <h3>预览</h3>
      </div>
      <div className="preview-content">
        <div 
          className="resume-preview"
          style={previewStyle}
          data-page-size={pageSize}
          data-page-orientation={pageOrientation}
        >
          {blocks.length === 0 ? (
            <div className="empty-preview">
              <p>在左侧编辑区添加内容以查看预览</p>
            </div>
          ) : (
            blocks.map((block) => renderBlock(block, blockSpacing))
          )}
        </div>
      </div>
    </div>
  );
};

