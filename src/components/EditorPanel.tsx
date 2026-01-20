import React, { useState } from 'react';
import { TextBlock, StylePreset, Table, Divider } from '../types';
import { TextBlockEditor } from './TextBlockEditor';
import { TableEditor } from './TableEditor';
import { DividerEditor } from './DividerEditor';
import { tableTemplates, TableTemplateType } from '../utils/tableTemplates';
import './EditorPanel.css';

interface EditorPanelProps {
  blocks: (TextBlock | Table | Divider)[];
  stylePresets: StylePreset[];
  onBlocksChange: (blocks: (TextBlock | Table | Divider)[]) => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  blocks,
  stylePresets,
  onBlocksChange,
}) => {
  const [showAddMenu, setShowAddMenu] = useState<number | null>(null);

  const handleAddBlock = (
    index: number,
    type: 'text' | 'table' | 'divider',
    preset?: StylePreset,
    tableTemplate?: TableTemplateType
  ) => {
    const newBlocks = [...blocks];
    const defaultPreset = stylePresets.find(p => p.isDefault) || stylePresets[0];

    if (type === 'text') {
      const newBlock: TextBlock = {
        id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
        content: '',
        style: preset?.style || defaultPreset.style,
        blockType: preset?.blockType || 'paragraph',
      };
      newBlocks.splice(index + 1, 0, newBlock);
    } else if (type === 'table') {
      const templateType = tableTemplate || 'custom';
      const newTable = tableTemplates[templateType]();
      newBlocks.splice(index + 1, 0, newTable);
    } else if (type === 'divider') {
      const newDivider: Divider = {
        id: `divider-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
        style: {
          height: '2px',
          color: '#000000',
          width: '100%',
          marginTop: '10px',
          marginBottom: '10px',
        },
      };
      newBlocks.splice(index + 1, 0, newDivider);
    }

    onBlocksChange(newBlocks);
    setShowAddMenu(null);
  };

  const handleUpdateBlock = (id: string, block: TextBlock | Table | Divider) => {
    const newBlocks = blocks.map(b => (b.id === id ? block : b));
    onBlocksChange(newBlocks);
  };

  const handleDeleteBlock = (id: string) => {
    const newBlocks = blocks.filter(b => b.id !== id);
    onBlocksChange(newBlocks);
  };

  const handleMoveBlock = (id: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(b => b.id === id);
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === blocks.length - 1)
    ) {
      return;
    }

    const newBlocks = [...blocks];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
    onBlocksChange(newBlocks);
  };

  return (
    <div className="editor-panel">
      <div className="editor-header">
        <h3>编辑区</h3>
        <div className="editor-header-actions">
          <button
            className="add-block-btn"
            onClick={() => handleAddBlock(-1, 'text')}
            title="添加文本块"
          >
            + 文本块
          </button>
          <button
            className="add-block-btn"
            onClick={() => handleAddBlock(-1, 'divider')}
            title="添加分割线"
          >
            + 分割线
          </button>
          <button
            className="add-block-btn"
            onClick={() => handleAddBlock(-1, 'table', undefined, 'custom')}
            title="添加表格"
          >
            + 表格
          </button>
        </div>
      </div>
      
      <div className="editor-content">
        {blocks.length === 0 ? (
          <div className="empty-state">
            <p>点击上方按钮添加内容块</p>
          </div>
        ) : (
          blocks.map((block, index) => (
            <div key={block.id} className="block-container">
              <div className="block-controls">
                <button
                  className="control-btn"
                  onClick={() => setShowAddMenu(showAddMenu === index ? null : index)}
                  title="添加内容"
                >
                  +
                </button>
                <button
                  className="control-btn"
                  onClick={() => handleMoveBlock(block.id, 'up')}
                  disabled={index === 0}
                  title="上移"
                >
                  ↑
                </button>
                <button
                  className="control-btn"
                  onClick={() => handleMoveBlock(block.id, 'down')}
                  disabled={index === blocks.length - 1}
                  title="下移"
                >
                  ↓
                </button>
                <button
                  className="control-btn delete"
                  onClick={() => {
                    if (confirm('确定要删除这个内容块吗？')) {
                      handleDeleteBlock(block.id);
                    }
                  }}
                  title="删除"
                >
                  ×
                </button>
              </div>

              {showAddMenu === index && (
                <div className="add-menu">
                  <div className="add-menu-section">
                    <strong>文本块:</strong>
                    {stylePresets
                      .filter(p => p.blockType !== 'table')
                      .map(preset => (
                        <button
                          key={preset.id}
                          onClick={() => handleAddBlock(index, 'text', preset)}
                        >
                          {preset.name}
                        </button>
                      ))}
                  </div>
                  <div className="add-menu-section">
                    <strong>表格模板:</strong>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'personal')}>
                      个人信息
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'education')}>
                      教育背景
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'work')}>
                      工作经历
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'project')}>
                      项目、科研与竞赛经历
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'activity')}>
                      校园活动
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'skill')}>
                      技能与荣誉
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'evaluation')}>
                      自我评价
                    </button>
                    <button onClick={() => handleAddBlock(index, 'table', undefined, 'custom')}>
                      自定义表格
                    </button>
                  </div>
                  <div className="add-menu-section">
                    <button onClick={() => handleAddBlock(index, 'divider')}>
                      + 分割线
                    </button>
                  </div>
                </div>
              )}

              {'rows' in block ? (
                <TableEditor
                  table={block}
                  onUpdate={(table) => handleUpdateBlock(block.id, table)}
                />
              ) : 'style' in block && block.style && 'height' in block.style ? (
                <DividerEditor
                  divider={block as Divider}
                  onUpdate={(divider) => handleUpdateBlock(block.id, divider)}
                />
              ) : (
                <TextBlockEditor
                  block={block as TextBlock}
                  stylePresets={stylePresets}
                  onUpdate={(textBlock) => handleUpdateBlock(block.id, textBlock)}
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

