import React, { useState } from 'react';
import { Divider, TextStyle, DividerStylePreset, Table, StylePreset } from '../types';
import { TableEditor } from './TableEditor';
import { TableStyleEditor } from './TableStyleEditor';
import { TextBlockEditor } from './TextBlockEditor';
import { storage } from '../utils/storage';
import './DividerEditor.css';

interface DividerEditorProps {
  divider: Divider;
  onUpdate: (divider: Divider) => void;
  onOpenStyleEditor?: () => void;
  hideHeader?: boolean;
  stylePresets?: StylePreset[];
  onMoveBlock?: (id: string, direction: 'up' | 'down', dividerId: string, blockIndex: number) => void;
  onDeleteBlock?: (dividerId: string, blockIndex: number) => void;
}

export const DividerEditor: React.FC<DividerEditorProps> = ({
  divider,
  onUpdate,
  onOpenStyleEditor,
  hideHeader = false,
  stylePresets = [],
  onMoveBlock,
  onDeleteBlock,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [showTextStyleModal, setShowTextStyleModal] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editingName, setEditingName] = useState(divider.customName || '');
  const [editingTable, setEditingTable] = useState<Table | null>(null);

  const handleNameDoubleClick = () => {
    setIsEditingName(true);
    setEditingName(divider.customName || '');
  };

  const handleNameBlur = () => {
    setIsEditingName(false);
    onUpdate({ ...divider, customName: editingName.trim() || undefined });
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    } else if (e.key === 'Escape') {
      setIsEditingName(false);
      setEditingName(divider.customName || '');
    }
  };

  const displayName = divider.customName || '分割线';
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...divider, text: e.target.value });
  };

  const handleTextStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTextStyle: TextStyle = {
      fontSize: formData.get('fontSize') as string || divider.textStyle?.fontSize || '14px',
      fontWeight: formData.get('fontWeight') as string || divider.textStyle?.fontWeight || 'normal',
      fontFamily: formData.get('fontFamily') as string || divider.textStyle?.fontFamily || 'Arial, sans-serif',
      color: formData.get('textColor') as string || divider.textStyle?.color || '#000000',
      textAlign: (formData.get('textAlign') as any) || divider.textStyle?.textAlign || 'center',
      lineHeight: formData.get('lineHeight') as string || divider.textStyle?.lineHeight || '1.5',
      letterSpacing: formData.get('letterSpacing') as string || divider.textStyle?.letterSpacing || 'normal',
      textDecoration: (formData.get('textDecoration') as any) || divider.textStyle?.textDecoration || 'none',
      marginTop: formData.get('marginTop') as string || divider.textStyle?.marginTop || '0px',
      marginBottom: formData.get('marginBottom') as string || divider.textStyle?.marginBottom || '0px',
      textIndent: formData.get('textIndent') as string || divider.textStyle?.textIndent || '0px',
      padding: formData.get('padding') as string || divider.textStyle?.padding || '8px',
    };
    onUpdate({ ...divider, textStyle: newTextStyle });
    setShowTextStyleModal(false);
  };

  const handleStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStyle = {
      height: formData.get('height') as string || divider.style?.height || '2px',
      color: formData.get('color') as string || divider.style?.color || '#000000',
      width: formData.get('width') as string || divider.style?.width || '100%',
      marginTop: formData.get('marginTop') as string || divider.style?.marginTop || '10px',
      marginBottom: formData.get('marginBottom') as string || divider.style?.marginBottom || '10px',
    };

    const newTextStyle: TextStyle = {
      fontSize: formData.get('fontSize') as string || divider.textStyle?.fontSize || '14px',
      fontWeight: formData.get('fontWeight') as string || divider.textStyle?.fontWeight || 'normal',
      fontFamily: formData.get('fontFamily') as string || divider.textStyle?.fontFamily || 'Arial, sans-serif',
      color: formData.get('textColor') as string || divider.textStyle?.color || '#000000',
      textAlign: (formData.get('textAlign') as any) || divider.textStyle?.textAlign || 'center',
      lineHeight: formData.get('lineHeight') as string || divider.textStyle?.lineHeight || '1.5',
      letterSpacing: formData.get('letterSpacing') as string || divider.textStyle?.letterSpacing || 'normal',
      textDecoration: (formData.get('textDecoration') as any) || divider.textStyle?.textDecoration || 'none',
      marginTop: formData.get('marginTop') as string || divider.textStyle?.marginTop || '0px',
      marginBottom: formData.get('marginBottom') as string || divider.textStyle?.marginBottom || '0px',
      textIndent: formData.get('textIndent') as string || divider.textStyle?.textIndent || '0px',
      padding: formData.get('padding') as string || divider.textStyle?.padding || '8px',
    };

    onUpdate({ ...divider, style: newStyle, textStyle: newTextStyle });
    setShowStyleModal(false);
  };

  const handleSaveToPreset = () => {
    setShowSaveDialog(true);
  };

  const handleSavePresetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const presetName = formData.get('presetName') as string;
    
    if (!presetName || presetName.trim() === '') {
      alert('请输入样式名称');
      return;
    }

    const presets = storage.getDividerStylePresets();
    const newPreset: DividerStylePreset = {
      id: `divider-preset-${Date.now()}`,
      name: presetName.trim(),
      text: divider.text,
      textStyle: divider.textStyle,
      style: divider.style,
    };

    const updatedPresets = [...presets, newPreset];
    storage.saveDividerStylePresets(updatedPresets);
    alert(`已成功保存分割线样式"${presetName}"！`);
    setShowSaveDialog(false);
  };

  React.useEffect(() => {
    if (onOpenStyleEditor) {
      // Store the callback so we can trigger it from parent
      (window as any)[`openStyleEditor_${divider.id}`] = () => setShowStyleModal(true);
    }
  }, [divider.id, onOpenStyleEditor]);

  return (
    <div className="divider-editor">
      {!hideHeader && (
        <div className="divider-header">
          {isEditingName ? (
            <input
              type="text"
              className="divider-name-input"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyDown}
              autoFocus
            />
          ) : (
            <span
              className="divider-label"
              onDoubleClick={handleNameDoubleClick}
              title="双击重命名"
            >
              {displayName}
            </span>
          )}
          <button
            className="style-btn"
            onClick={() => setShowStyleModal(true)}
            title="编辑分割线样式"
          >
            ⓘ
          </button>
        </div>
      )}

      <div className="divider-preview">
        <div className="divider-text-section">
          <div className="divider-text-input-wrapper">
            <textarea
              className="divider-text-input"
              value={divider.text || ''}
              onChange={handleTextChange}
              placeholder="输入分割线上方的文本"
              rows={2}
              style={{
                fontSize: divider.textStyle?.fontSize || '14px',
                fontWeight: divider.textStyle?.fontWeight || 'normal',
                fontFamily: divider.textStyle?.fontFamily || 'Arial, sans-serif',
                color: divider.textStyle?.color || '#000000',
                textAlign: divider.textStyle?.textAlign || 'left',
                lineHeight: divider.textStyle?.lineHeight || '1.5',
                letterSpacing: divider.textStyle?.letterSpacing || 'normal',
                textDecoration: divider.textStyle?.textDecoration || 'none',
                marginTop: divider.textStyle?.marginTop || '0px',
                marginBottom: divider.textStyle?.marginBottom || '0px',
                textIndent: divider.textStyle?.textIndent || '0px',
                padding: divider.textStyle?.padding || '8px',
                width: '100%',
                height: 'auto',
              }}
            />
            <button
              className="text-style-btn"
              onClick={() => setShowTextStyleModal(true)}
              title="编辑文本样式"
            >
              ⓘ
            </button>
          </div>
        </div>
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
        <div className="divider-blocks-section">
          {(divider.blocks || (divider.table ? [divider.table] : [])).map((block, blockIndex) => {
            const isLast = blockIndex === (divider.blocks || (divider.table ? [divider.table] : [])).length - 1;
            return (
              <div key={block.id} className="divider-block-item">
                {'rows' in block ? (
                  <>
                    <div className="divider-block-header">
                      <span className="divider-block-title">表格</span>
                      <button
                        className="style-btn"
                        onClick={() => setEditingTable(block)}
                        title="编辑表格样式"
                      >
                        ⓘ
                      </button>
                    </div>
                    <TableEditor
                      table={block}
                      onUpdate={(table) => {
                        const blocks = divider.blocks || (divider.table ? [divider.table] : []);
                        const newBlocks = [...blocks];
                        newBlocks[blockIndex] = table;
                        onUpdate({ ...divider, blocks: newBlocks, table: undefined });
                      }}
                      onOpenStyleEditor={(table) => setEditingTable(table)}
                      hideHeader={true}
                    />
                  </>
                ) : (
                  <TextBlockEditor
                    block={block}
                    stylePresets={stylePresets}
                    onUpdate={(textBlock) => {
                      const blocks = divider.blocks || [];
                      const newBlocks = [...blocks];
                      newBlocks[blockIndex] = textBlock;
                      onUpdate({ ...divider, blocks: newBlocks });
                    }}
                    hideHeader={true}
                  />
                )}
                {onMoveBlock && (
                  <div className="divider-block-controls">
                    <button
                      className="divider-block-move-btn"
                      onClick={() => onMoveBlock(block.id, 'up', divider.id, blockIndex)}
                      disabled={blockIndex === 0}
                      title="上移"
                    >
                      ↑
                    </button>
                    <button
                      className="divider-block-move-btn"
                      onClick={() => onMoveBlock(block.id, 'down', divider.id, blockIndex)}
                      disabled={isLast}
                      title="下移"
                    >
                      ↓
                    </button>
                    {onDeleteBlock && (
                      <button
                        className="divider-block-delete-btn"
                        onClick={() => {
                          if (confirm('确定要删除这个模块吗？')) {
                            onDeleteBlock(divider.id, blockIndex);
                          }
                        }}
                        title="删除"
                      >
                        ×
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showStyleModal && (
        <div className="modal-overlay" onClick={() => setShowStyleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑分割线样式</h3>
            <form onSubmit={handleStyleChange}>
              <div className="form-section">
                <h4>文本样式</h4>
                <div className="form-group">
                  <label>字体大小:</label>
                  <input
                    type="text"
                    name="fontSize"
                    defaultValue={divider.textStyle?.fontSize || '14px'}
                    placeholder="14px"
                  />
                </div>

                <div className="form-group">
                  <label>字体粗细:</label>
                  <select name="fontWeight" defaultValue={divider.textStyle?.fontWeight || 'normal'}>
                    <option value="normal">正常</option>
                    <option value="bold">粗体</option>
                    <option value="lighter">细体</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>字体:</label>
                  <select name="fontFamily" defaultValue={divider.textStyle?.fontFamily || 'Arial, sans-serif'}>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="'Times New Roman', serif">Times New Roman</option>
                    <option value="'Courier New', monospace">Courier New</option>
                    <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                    <option value="'SimSun', serif">宋体</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>颜色:</label>
                  <input
                    type="color"
                    name="textColor"
                    defaultValue={divider.textStyle?.color || '#000000'}
                  />
                </div>

                <div className="form-group">
                  <label>对齐方式:</label>
                  <select name="textAlign" defaultValue={divider.textStyle?.textAlign || 'center'}>
                    <option value="left">左对齐</option>
                    <option value="center">居中</option>
                    <option value="right">右对齐</option>
                    <option value="justify">两端对齐</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>行高:</label>
                  <input
                    type="text"
                    name="lineHeight"
                    defaultValue={divider.textStyle?.lineHeight || '1.5'}
                    placeholder="1.5"
                  />
                </div>

                <div className="form-group">
                  <label>字间距:</label>
                  <input
                    type="text"
                    name="letterSpacing"
                    defaultValue={divider.textStyle?.letterSpacing || 'normal'}
                    placeholder="normal"
                  />
                </div>

                <div className="form-group">
                  <label>文字装饰:</label>
                  <select name="textDecoration" defaultValue={divider.textStyle?.textDecoration || 'none'}>
                    <option value="none">无</option>
                    <option value="underline">下划线</option>
                    <option value="line-through">删除线</option>
                  </select>
                </div>

                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>段前间距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={divider.textStyle?.marginTop || '0px'}
                      placeholder="0px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段后间距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={divider.textStyle?.marginBottom || '0px'}
                      placeholder="0px"
                    />
                  </div>
                </div>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>首行缩进:</label>
                    <input
                      type="text"
                      name="textIndent"
                      defaultValue={divider.textStyle?.textIndent || '0px'}
                      placeholder="0px 或 2em"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>内边距:</label>
                    <input
                      type="text"
                      name="padding"
                      defaultValue={divider.textStyle?.padding || '8px'}
                      placeholder="0px 或 10px"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h4>线条样式</h4>
                <div className="form-group">
                  <label>线条高度:</label>
                <input
                  type="text"
                  name="height"
                  defaultValue={divider.style?.height || '2px'}
                  placeholder="2px"
                />
                </div>

                <div className="form-group">
                  <label>线条颜色:</label>
                  <input
                    type="color"
                    name="color"
                    defaultValue={divider.style?.color || '#000000'}
                  />
                </div>

              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleSaveToPreset}
                  className="save-preset-btn"
                >
                  保存到分割线样式
                </button>
                <button type="submit">应用</button>
                <button type="button" onClick={() => setShowStyleModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="modal-overlay" onClick={() => setShowSaveDialog(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>保存分割线样式</h3>
            <form onSubmit={handleSavePresetSubmit}>
              <div className="form-group">
                <label>样式名称:</label>
                <input
                  type="text"
                  name="presetName"
                  placeholder="请输入样式名称"
                  required
                  autoFocus
                />
              </div>
              <div className="form-actions">
                <button type="submit">保存</button>
                <button type="button" onClick={() => setShowSaveDialog(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTextStyleModal && (
        <div className="modal-overlay" onClick={() => setShowTextStyleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑文本样式</h3>
            <form onSubmit={handleTextStyleChange}>
              <div className="form-section">
                <h4>文本样式</h4>
                <div className="form-group">
                  <label>字体大小:</label>
                  <input
                    type="text"
                    name="fontSize"
                    defaultValue={divider.textStyle?.fontSize || '14px'}
                    placeholder="14px"
                  />
                </div>

                <div className="form-group">
                  <label>字体粗细:</label>
                  <select name="fontWeight" defaultValue={divider.textStyle?.fontWeight || 'normal'}>
                    <option value="normal">正常</option>
                    <option value="bold">粗体</option>
                    <option value="lighter">细体</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>字体:</label>
                  <select name="fontFamily" defaultValue={divider.textStyle?.fontFamily || 'Arial, sans-serif'}>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="'Times New Roman', serif">Times New Roman</option>
                    <option value="'Courier New', monospace">Courier New</option>
                    <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                    <option value="'SimSun', serif">宋体</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>颜色:</label>
                  <input
                    type="color"
                    name="textColor"
                    defaultValue={divider.textStyle?.color || '#000000'}
                  />
                </div>

                <div className="form-group">
                  <label>对齐方式:</label>
                  <select name="textAlign" defaultValue={divider.textStyle?.textAlign || 'left'}>
                    <option value="left">左对齐</option>
                    <option value="center">居中</option>
                    <option value="right">右对齐</option>
                    <option value="justify">两端对齐</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>行高:</label>
                  <input
                    type="text"
                    name="lineHeight"
                    defaultValue={divider.textStyle?.lineHeight || '1.5'}
                    placeholder="1.5"
                  />
                </div>

                <div className="form-group">
                  <label>字间距:</label>
                  <input
                    type="text"
                    name="letterSpacing"
                    defaultValue={divider.textStyle?.letterSpacing || 'normal'}
                    placeholder="normal"
                  />
                </div>

                <div className="form-group">
                  <label>文字装饰:</label>
                  <select name="textDecoration" defaultValue={divider.textStyle?.textDecoration || 'none'}>
                    <option value="none">无</option>
                    <option value="underline">下划线</option>
                    <option value="line-through">删除线</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h4>段落设置</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>段前间距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={divider.textStyle?.marginTop || '0px'}
                      placeholder="0px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段后间距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={divider.textStyle?.marginBottom || '0px'}
                      placeholder="0px"
                    />
                  </div>
                </div>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>首行缩进:</label>
                    <input
                      type="text"
                      name="textIndent"
                      defaultValue={divider.textStyle?.textIndent || '0px'}
                      placeholder="0px 或 2em"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>内边距:</label>
                    <input
                      type="text"
                      name="padding"
                      defaultValue={divider.textStyle?.padding || '8px'}
                      placeholder="0px 或 10px"
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit">应用</button>
                <button type="button" onClick={() => setShowTextStyleModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingTable && (
        <TableStyleEditor
          table={editingTable}
          onUpdate={(updatedTable) => {
            // 找到分割线内包含这个表格的块
            const blocks = divider.blocks || (divider.table ? [divider.table] : []);
            const blockIndex = blocks.findIndex(b => b.id === updatedTable.id);
            if (blockIndex !== -1) {
              const newBlocks = [...blocks];
              newBlocks[blockIndex] = updatedTable;
              onUpdate({ ...divider, blocks: newBlocks, table: undefined });
            } else {
              // 如果找不到，可能是向后兼容的 table 属性
              if (divider.table && divider.table.id === updatedTable.id) {
                onUpdate({ ...divider, blocks: [updatedTable], table: undefined });
              }
            }
            setEditingTable(updatedTable);
          }}
          onClose={() => setEditingTable(null)}
        />
      )}
    </div>
  );
};

