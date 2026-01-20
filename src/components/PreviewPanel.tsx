import React from 'react';
import { TextBlock, Table, Divider } from '../types';
import './PreviewPanel.css';

interface PreviewPanelProps {
  blocks: (TextBlock | Table | Divider)[];
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({ blocks }) => {
  const renderBlock = (block: TextBlock | Table | Divider) => {
    if ('rows' in block) {
      return renderTable(block);
    } else if ('style' in block && 'height' in block.style) {
      return renderDivider(block);
    } else {
      return renderTextBlock(block);
    }
  };

  const renderDivider = (divider: Divider) => {
    return (
      <hr
        key={divider.id}
        style={{
          height: divider.style?.height || '2px',
          backgroundColor: divider.style?.color || '#000000',
          border: 'none',
          width: divider.style?.width || '100%',
          marginTop: divider.style?.marginTop || '10px',
          marginBottom: divider.style?.marginBottom || '10px',
        }}
      />
    );
  };

  const renderTextBlock = (block: TextBlock) => {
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
      marginBottom: '16px',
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

  const renderTable = (table: Table) => {
    return (
      <div key={table.id} className="preview-table-container" style={{ marginBottom: '16px' }}>
        <table
          style={{
            width: table.style?.width || '100%',
            borderCollapse: 'collapse',
            border: `${table.style?.borderWidth || '1px'} solid ${table.style?.borderColor || '#000000'}`,
          }}
        >
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell) => (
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
                    {cell.content || '\u00A0'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <h3>预览</h3>
      </div>
      <div className="preview-content">
        <div className="resume-preview">
          {blocks.length === 0 ? (
            <div className="empty-preview">
              <p>在左侧编辑区添加内容以查看预览</p>
            </div>
          ) : (
            blocks.map((block) => renderBlock(block))
          )}
        </div>
      </div>
    </div>
  );
};

