import React, { useState, useEffect } from 'react';
import { TextBlock, StylePreset, Table, Divider, DividerStylePreset, LayoutSettings } from '../types';
import { TextBlockEditor } from './TextBlockEditor';
import { TableEditor } from './TableEditor';
import { DividerEditor } from './DividerEditor';
import { TableStyleEditor } from './TableStyleEditor';
import { tableTemplates, TableTemplateType, getTableTemplateName } from '../utils/tableTemplates';
import { storage } from '../utils/storage';
import './EditorPanel.css';

const getBlockTypeName = (blockType: string): string => {
  const names: Record<string, string> = {
    paragraph: '段落',
    heading1: '标题1',
    heading2: '标题2',
    heading3: '标题3',
    list: '列表',
  };
  return names[blockType] || blockType;
};

const getBlockDisplayName = (block: TextBlock | Table | Divider): string => {
  if ('rows' in block) {
    // Table
    if (block.customName) {
      return `表格 (${block.customName})`;
    }
    if (block.template) {
      return `表格 (${getTableTemplateName(block.template as TableTemplateType)})`;
    }
    return '表格';
  } else if ('style' in block && block.style && 'height' in block.style) {
    // Divider
    return block.customName || '分割线';
  } else {
    // TextBlock
    return (block as TextBlock).customName || getBlockTypeName((block as TextBlock).blockType);
  }
};

interface EditorPanelProps {
  blocks: (TextBlock | Table | Divider)[];
  stylePresets: StylePreset[];
  onBlocksChange: (blocks: (TextBlock | Table | Divider)[]) => void;
  onBlockSpacingChange?: (spacing: string) => void;
  onEditStylePreset?: (preset: StylePreset) => void;
  layout?: LayoutSettings;
  onLayoutChange?: (layout: LayoutSettings) => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  blocks,
  stylePresets,
  onBlocksChange,
  onBlockSpacingChange,
  onEditStylePreset,
  layout,
  onLayoutChange,
}) => {
  const [showAddMenu, setShowAddMenu] = useState<number | null>(null);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [showDividerTemplateDialog, setShowDividerTemplateDialog] = useState<number | null>(null);
  const [dividerStylePresets, setDividerStylePresets] = useState<DividerStylePreset[]>([]);
  const [editingBlockName, setEditingBlockName] = useState<string | null>(null);
  const [editingBlockNameValue, setEditingBlockNameValue] = useState<string>('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [blockSpacing, setBlockSpacing] = useState<string>(() => {
    const saved = localStorage.getItem('preview-block-spacing');
    return saved || '16px';
  });

  const handleBlockNameDoubleClick = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const currentName = ('rows' in block ? (block as Table).customName :
                          ('style' in block && block.style && 'height' in block.style ? (block as Divider).customName :
                          (block as TextBlock).customName)) || '';
      setEditingBlockName(blockId);
      setEditingBlockNameValue(currentName);
    }
  };

  const handleBlockNameBlur = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const newName = editingBlockNameValue.trim() || undefined;
      if ('rows' in block) {
        const table = block as Table;
        handleUpdateBlock(blockId, { ...table, customName: newName });
      } else if ('style' in block && block.style && 'height' in block.style) {
        const divider = block as Divider;
        handleUpdateBlock(blockId, { ...divider, customName: newName });
      } else {
        const textBlock = block as TextBlock;
        handleUpdateBlock(blockId, { ...textBlock, customName: newName });
      }
    }
    setEditingBlockName(null);
    setEditingBlockNameValue('');
  };

  const handleBlockNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, blockId: string) => {
    if (e.key === 'Enter') {
      handleBlockNameBlur(blockId);
    } else if (e.key === 'Escape') {
      setEditingBlockName(null);
      setEditingBlockNameValue('');
    }
  };

  useEffect(() => {
    setDividerStylePresets(storage.getDividerStylePresets());
  }, []);

  const handleAddBlock = (
    index: number,
    type: 'text' | 'table' | 'divider',
    preset?: StylePreset,
    tableTemplate?: TableTemplateType,
    dividerPreset?: DividerStylePreset
  ) => {
    const newBlocks = [...blocks];
    const defaultPreset = stylePresets.find(p => p.isDefault) || stylePresets[0];
    
    // 检查是否是在分割线模块之后添加
    if (index >= 0 && index < blocks.length) {
      const previousBlock = blocks[index];
      if ('style' in previousBlock && previousBlock.style && 'height' in previousBlock.style) {
        // 这是在分割线模块之后添加，应该添加到分割线内部
        const divider = previousBlock as Divider;
        const dividerBlocks = divider.blocks || [];
        
        if (divider.table && dividerBlocks.length === 0) {
          // 向后兼容：如果有 table，将其转换为 blocks 数组
          dividerBlocks.push(divider.table);
        }
        
        let newBlock: TextBlock | Table;
        if (type === 'text') {
          newBlock = {
            id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
            content: '',
            style: preset?.style || defaultPreset.style,
            blockType: preset?.blockType || 'paragraph',
          };
        } else if (type === 'table') {
          const templateType = tableTemplate || 'custom';
          newBlock = tableTemplates[templateType]();
        } else {
          // 不能将分割线添加到分割线内部
          return;
        }
        
        // 添加到分割线内的最后一个位置
        const updatedDivider: Divider = {
          ...divider,
          blocks: [...dividerBlocks, newBlock],
          table: undefined, // 清空旧的 table，使用 blocks 数组
        };
        newBlocks[index] = updatedDivider;
        onBlocksChange(newBlocks);
        setShowAddMenu(null);
        setShowDividerTemplateDialog(null);
        return;
      }
    }
    
    // 确定插入位置：如果 index 为 -1（从顶部按钮添加），则添加到最后；否则在指定位置之后添加
    const insertIndex = index === -1 ? newBlocks.length : index + 1;

    if (type === 'text') {
      const newBlock: TextBlock = {
        id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
        content: '',
        style: preset?.style || defaultPreset.style,
        blockType: preset?.blockType || 'paragraph',
      };
      newBlocks.splice(insertIndex, 0, newBlock);
    } else if (type === 'table') {
      const templateType = tableTemplate || 'custom';
      const newTable = tableTemplates[templateType]();
      newBlocks.splice(insertIndex, 0, newTable);
    } else if (type === 'divider') {
      const dividerId = `divider-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
      let newDivider: Divider;

      if (dividerPreset) {
        // 使用选中的模板
        newDivider = {
          id: dividerId,
          text: dividerPreset.text,
          textStyle: dividerPreset.textStyle,
          style: dividerPreset.style || {
            height: '2px',
            color: '#000000',
            width: '100%',
            marginTop: '10px',
            marginBottom: '10px',
          },
          stylePreset: dividerPreset.id,
        };
      } else {
        // 使用默认样式
        const defaultPreset = dividerStylePresets.find(p => p.isDefault) || dividerStylePresets[0];
        if (defaultPreset) {
          newDivider = {
            id: dividerId,
            text: defaultPreset.text,
            textStyle: defaultPreset.textStyle,
            style: defaultPreset.style || {
              height: '2px',
              color: '#000000',
              width: '100%',
              marginTop: '10px',
              marginBottom: '10px',
            },
            stylePreset: defaultPreset.id,
          };
        } else {
          newDivider = {
            id: dividerId,
            style: {
              height: '2px',
              color: '#000000',
              width: '100%',
              marginTop: '10px',
              marginBottom: '10px',
            },
          };
        }
      }

      newBlocks.splice(insertIndex, 0, newDivider);
    }

    onBlocksChange(newBlocks);
    setShowAddMenu(null);
    setShowDividerTemplateDialog(null);
  };

  const handleUpdateBlock = (id: string, block: TextBlock | Table | Divider) => {
    const newBlocks = blocks.map(b => (b.id === id ? block : b));
    onBlocksChange(newBlocks);
  };

  const handleDeleteBlock = (id: string) => {
    const newBlocks = blocks.filter(b => b.id !== id);
    onBlocksChange(newBlocks);
  };

  const handleMoveBlock = (id: string, direction: 'up' | 'down', dividerId?: string, dividerBlockIndex?: number) => {
    // 如果是在分割线内部移动模块
    if (dividerId !== undefined && dividerBlockIndex !== undefined) {
      const dividerIndex = blocks.findIndex(b => b.id === dividerId);
      if (dividerIndex === -1) return;
      
      const divider = blocks[dividerIndex] as Divider;
      const dividerBlocks = divider.blocks || [];
      
      if (divider.table && dividerBlocks.length === 0) {
        dividerBlocks.push(divider.table);
      }
      
      if (
        (direction === 'up' && dividerBlockIndex === 0) ||
        (direction === 'down' && dividerBlockIndex === dividerBlocks.length - 1)
      ) {
        return;
      }
      
      const newDividerBlocks = [...dividerBlocks];
      const newBlockIndex = direction === 'up' ? dividerBlockIndex - 1 : dividerBlockIndex + 1;
      [newDividerBlocks[dividerBlockIndex], newDividerBlocks[newBlockIndex]] = 
        [newDividerBlocks[newBlockIndex], newDividerBlocks[dividerBlockIndex]];
      
      const updatedDivider: Divider = {
        ...divider,
        blocks: newDividerBlocks,
        table: undefined,
      };
      
      const newBlocks = [...blocks];
      newBlocks[dividerIndex] = updatedDivider;
      onBlocksChange(newBlocks);
      return;
    }
    
    // 在顶级模块之间移动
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
            onClick={() => {
              if (dividerStylePresets.length > 1) {
                setShowDividerTemplateDialog(-1);
              } else {
                handleAddBlock(-1, 'divider');
              }
            }}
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
          <button
            className="settings-btn"
            onClick={() => setShowSettingsModal(true)}
            title="设置"
          >
            设置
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
                <div className="block-label-section">
                  {editingBlockName === block.id ? (
                    <input
                      type="text"
                      className="block-label-input"
                      value={editingBlockNameValue}
                      onChange={(e) => setEditingBlockNameValue(e.target.value)}
                      onBlur={() => handleBlockNameBlur(block.id)}
                      onKeyDown={(e) => handleBlockNameKeyDown(e, block.id)}
                      autoFocus
                    />
                  ) : (
                    <span
                      className="block-label"
                      onDoubleClick={() => handleBlockNameDoubleClick(block.id)}
                      title="双击重命名"
                    >
                      {getBlockDisplayName(block)}
                    </span>
                  )}
                  {!('rows' in block) && (
                    <button
                      className="style-btn"
                      onClick={() => {
                        if ('style' in block && block.style && 'height' in block.style) {
                          // For divider, trigger the style modal via window function
                          const triggerFunc = (window as any)[`openStyleEditor_${block.id}`];
                          if (triggerFunc) triggerFunc();
                        } else {
                          // For text block, trigger the style modal via window function
                          const triggerFunc = (window as any)[`openStyleEditor_${block.id}`];
                          if (triggerFunc) triggerFunc();
                        }
                      }}
                      title="编辑格式"
                    >
                      ⓘ
                    </button>
                  )}
                  {'rows' in block && (
                    <button
                      className="style-btn"
                      onClick={() => setEditingTable(block as Table)}
                      title="编辑表格样式"
                    >
                      ⓘ
                    </button>
                  )}
                </div>
                <div className="block-actions">
                  <div className="add-btn-wrapper">
                    <button
                      className="control-btn"
                      onClick={() => setShowAddMenu(showAddMenu === index ? null : index)}
                      title="添加内容"
                    >
                      +
                    </button>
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
                            项目经历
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
                          <strong>分割线模板:</strong>
                          {dividerStylePresets.length > 1 ? (
                            dividerStylePresets.map(preset => (
                              <button
                                key={preset.id}
                                onClick={() => handleAddBlock(index, 'divider', undefined, undefined, preset)}
                              >
                                {preset.name}
                              </button>
                            ))
                          ) : (
                            <button onClick={() => handleAddBlock(index, 'divider')}>
                              + 分割线
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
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
              </div>

              {'rows' in block ? (
                <TableEditor
                  table={block}
                  onUpdate={(table) => handleUpdateBlock(block.id, table)}
                  onOpenStyleEditor={(table) => setEditingTable(table)}
                  hideHeader={true}
                />
              ) : 'style' in block && block.style && 'height' in block.style ? (
                <DividerEditor
                  divider={block as Divider}
                  onUpdate={(divider) => handleUpdateBlock(block.id, divider)}
                  onOpenStyleEditor={() => {
                    // This will trigger the useEffect in DividerEditor to set up the window function
                  }}
                  hideHeader={true}
                  stylePresets={stylePresets}
                  onMoveBlock={(blockId, direction, dividerId, blockIndex) => {
                    handleMoveBlock(blockId, direction, dividerId, blockIndex);
                  }}
                  onDeleteBlock={(dividerId, blockIndex) => {
                    const divider = blocks.find(b => b.id === dividerId) as Divider;
                    if (divider) {
                      const dividerBlocks = divider.blocks || [];
                      const newDividerBlocks = dividerBlocks.filter((_, i) => i !== blockIndex);
                      const updatedDivider: Divider = {
                        ...divider,
                        blocks: newDividerBlocks.length > 0 ? newDividerBlocks : undefined,
                        table: undefined,
                      };
                      handleUpdateBlock(dividerId, updatedDivider);
                    }
                  }}
                />
              ) : (
                <TextBlockEditor
                  block={block as TextBlock}
                  stylePresets={stylePresets}
                  onUpdate={(textBlock) => handleUpdateBlock(block.id, textBlock)}
                  onOpenStyleEditor={() => {
                    // This will trigger the useEffect in TextBlockEditor to set up the window function
                  }}
                  hideHeader={true}
                  onEditStylePreset={onEditStylePreset}
                />
              )}
            </div>
          ))
        )}
      </div>

      {editingTable && (
        <TableStyleEditor
          table={editingTable}
          onUpdate={(updatedTable) => {
            handleUpdateBlock(editingTable.id, updatedTable);
            setEditingTable(updatedTable);
          }}
          onClose={() => setEditingTable(null)}
        />
      )}

      {showSettingsModal && (
        <div className="modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>设置</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const spacing = (formData.get('blockSpacing') as string) || '16px';
              setBlockSpacing(spacing);
              localStorage.setItem('preview-block-spacing', spacing);
              if (onBlockSpacingChange) {
                onBlockSpacingChange(spacing);
              }

              // 处理布局设置
              const newLayout: LayoutSettings = {
                pageMargin: {
                  top: (formData.get('marginTop') as string) || '40px',
                  right: (formData.get('marginRight') as string) || '40px',
                  bottom: (formData.get('marginBottom') as string) || '40px',
                  left: (formData.get('marginLeft') as string) || '40px',
                },
                pageOrientation: (formData.get('pageOrientation') as 'portrait' | 'landscape') || 'portrait',
                pageSize: (formData.get('pageSize') as 'A4' | 'Letter') || 'A4',
              };

              if (onLayoutChange) {
                onLayoutChange(newLayout);
              }

              setShowSettingsModal(false);
            }}>
              <div className="form-section">
                <h4 style={{ marginTop: '0', marginBottom: '15px', color: '#2c3e50', fontSize: '16px', borderBottom: '2px solid #ecf0f1', paddingBottom: '8px' }}>模块间距</h4>
                <div className="form-group">
                  <label>模块间距:</label>
                  <input
                    type="text"
                    name="blockSpacing"
                    defaultValue={blockSpacing}
                    placeholder="16px"
                  />
                  <small style={{ color: '#7f8c8d', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                    设置预览器中模块之间的间距（例如：16px、10px、20px）
                  </small>
                </div>
              </div>

              <div className="form-section" style={{ marginTop: '20px' }}>
                <h4 style={{ marginTop: '0', marginBottom: '15px', color: '#2c3e50', fontSize: '16px', borderBottom: '2px solid #ecf0f1', paddingBottom: '8px' }}>页面布局</h4>
                
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>纸张大小:</label>
                    <select name="pageSize" defaultValue={layout?.pageSize || 'A4'}>
                      <option value="A4">A4</option>
                      <option value="Letter">Letter</option>
                    </select>
                  </div>
                  <div className="form-group-inline">
                    <label>纸张方向:</label>
                    <select name="pageOrientation" defaultValue={layout?.pageOrientation || 'portrait'}>
                      <option value="portrait">纵向</option>
                      <option value="landscape">横向</option>
                    </select>
                  </div>
                </div>

                <h5 style={{ marginTop: '20px', marginBottom: '15px', color: '#2c3e50', fontSize: '14px' }}>页边距</h5>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>上边距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={layout?.pageMargin?.top || '40px'}
                      placeholder="40px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>右边距:</label>
                    <input
                      type="text"
                      name="marginRight"
                      defaultValue={layout?.pageMargin?.right || '40px'}
                      placeholder="40px"
                    />
                  </div>
                </div>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>下边距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={layout?.pageMargin?.bottom || '40px'}
                      placeholder="40px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>左边距:</label>
                    <input
                      type="text"
                      name="marginLeft"
                      defaultValue={layout?.pageMargin?.left || '40px'}
                      placeholder="40px"
                    />
                  </div>
                </div>
                <small style={{ color: '#7f8c8d', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                  设置页面的页边距（例如：40px、20px、30mm）
                </small>
              </div>

              <div className="form-actions">
                <button type="submit">保存</button>
                <button type="button" onClick={() => setShowSettingsModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDividerTemplateDialog !== null && (
        <div className="modal-overlay" onClick={() => setShowDividerTemplateDialog(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>选择分割线模板</h3>
            <div className="preset-list">
              {dividerStylePresets.map(preset => (
                <button
                  key={preset.id}
                  className="preset-btn"
                  onClick={() => {
                    handleAddBlock(showDividerTemplateDialog, 'divider', undefined, undefined, preset);
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowDividerTemplateDialog(null)}>
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

