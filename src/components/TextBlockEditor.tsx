import React, { useState } from 'react';
import { TextBlock, StylePreset } from '../types';
import './TextBlockEditor.css';

interface TextBlockEditorProps {
  block: TextBlock;
  stylePresets: StylePreset[];
  onUpdate: (block: TextBlock) => void;
  onOpenStyleEditor?: () => void;
  hideHeader?: boolean;
  onEditStylePreset?: (preset: StylePreset) => void;
}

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

export const TextBlockEditor: React.FC<TextBlockEditorProps> = ({
  block,
  stylePresets,
  onUpdate,
  onOpenStyleEditor,
  hideHeader = false,
  onEditStylePreset,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [localContent, setLocalContent] = useState(block.content);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editingName, setEditingName] = useState(block.customName || '');

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setLocalContent(newContent);
    onUpdate({ ...block, content: newContent });
  };

  const handleStyleChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStyle = {
      ...block.style,
      fontSize: formData.get('fontSize') as string || block.style.fontSize,
      fontWeight: formData.get('fontWeight') as string || block.style.fontWeight,
      fontFamily: formData.get('fontFamily') as string || block.style.fontFamily,
      color: formData.get('color') as string || block.style.color,
      textAlign: (formData.get('textAlign') as any) || block.style.textAlign,
      lineHeight: formData.get('lineHeight') as string || block.style.lineHeight,
      letterSpacing: formData.get('letterSpacing') as string || block.style.letterSpacing,
      textDecoration: (formData.get('textDecoration') as any) || block.style.textDecoration,
      marginTop: formData.get('marginTop') as string || block.style.marginTop,
      marginBottom: formData.get('marginBottom') as string || block.style.marginBottom,
      textIndent: formData.get('textIndent') as string || block.style.textIndent,
      padding: formData.get('padding') as string || block.style.padding,
    };

    const blockType = (formData.get('blockType') as any) || block.blockType;

    onUpdate({
      ...block,
      style: newStyle,
      blockType,
    });
    setShowStyleModal(false);
  };

  const handlePresetSelect = (preset: StylePreset) => {
    onUpdate({
      ...block,
      style: preset.style,
      blockType: preset.blockType,
    });
    setShowStyleModal(false);
  };

  const handleSaveToPreset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!onEditStylePreset) return;

    const formData = new FormData(e.currentTarget);
    const blockType = (formData.get('blockType') as any) || block.blockType;
    
    // 找到当前 blockType 对应的预设
    const matchingPreset = stylePresets.find(p => p.blockType === blockType);
    
    if (!matchingPreset) {
      alert(`找不到"${getBlockTypeName(blockType)}"对应的样式预设`);
      return;
    }

    if (confirm(`确定要将当前样式保存到"${matchingPreset.name}"吗？`)) {
      const newStyle = {
        ...matchingPreset.style,
        fontSize: formData.get('fontSize') as string || block.style.fontSize || matchingPreset.style.fontSize || '14px',
        fontWeight: formData.get('fontWeight') as string || block.style.fontWeight || matchingPreset.style.fontWeight || 'normal',
        fontFamily: formData.get('fontFamily') as string || block.style.fontFamily || matchingPreset.style.fontFamily || 'Arial, sans-serif',
        color: formData.get('color') as string || block.style.color || matchingPreset.style.color || '#000000',
        textAlign: (formData.get('textAlign') as any) || block.style.textAlign || matchingPreset.style.textAlign || 'left',
        lineHeight: formData.get('lineHeight') as string || block.style.lineHeight || matchingPreset.style.lineHeight || '1',
        letterSpacing: formData.get('letterSpacing') as string || block.style.letterSpacing || matchingPreset.style.letterSpacing,
        textDecoration: (formData.get('textDecoration') as any) || block.style.textDecoration || matchingPreset.style.textDecoration || 'none',
        marginTop: formData.get('marginTop') as string || block.style.marginTop || matchingPreset.style.marginTop,
        marginBottom: formData.get('marginBottom') as string || block.style.marginBottom || matchingPreset.style.marginBottom,
        textIndent: formData.get('textIndent') as string || block.style.textIndent || matchingPreset.style.textIndent,
        padding: formData.get('padding') as string || block.style.padding || matchingPreset.style.padding,
      };

      const updatedPreset: StylePreset = {
        ...matchingPreset,
        style: newStyle,
      };

      onEditStylePreset(updatedPreset);
      alert(`已成功保存到"${matchingPreset.name}"！`);
    }
  };

  const handleNameDoubleClick = () => {
    setIsEditingName(true);
    setEditingName(block.customName || '');
  };

  const handleNameBlur = () => {
    setIsEditingName(false);
    onUpdate({ ...block, customName: editingName.trim() || undefined });
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    } else if (e.key === 'Escape') {
      setIsEditingName(false);
      setEditingName(block.customName || '');
    }
  };

  const displayName = block.customName || getBlockTypeName(block.blockType);

  React.useEffect(() => {
    if (onOpenStyleEditor) {
      // Store the callback so we can trigger it from parent
      (window as any)[`openStyleEditor_${block.id}`] = () => setShowStyleModal(true);
    }
  }, [block.id, onOpenStyleEditor]);

  return (
    <div className="text-block-editor">
      {!hideHeader && (
        <div className="block-header">
          {isEditingName ? (
            <input
              type="text"
              className="block-name-input"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyDown}
              autoFocus
            />
          ) : (
            <span
              className="block-type-label"
              onDoubleClick={handleNameDoubleClick}
              title="双击重命名"
            >
              {displayName}
            </span>
          )}
          <button
            className="style-btn"
            onClick={() => setShowStyleModal(true)}
            title="编辑格式"
          >
            ⓘ
          </button>
        </div>
      )}

      <textarea
        className="content-input"
        value={localContent}
        onChange={handleContentChange}
        placeholder="输入内容..."
        style={{
          fontSize: block.style.fontSize,
          fontWeight: block.style.fontWeight,
          fontFamily: block.style.fontFamily,
          color: block.style.color,
          textAlign: block.style.textAlign,
          lineHeight: block.style.lineHeight,
          letterSpacing: block.style.letterSpacing,
          textDecoration: block.style.textDecoration,
          marginTop: block.style.marginTop,
          marginBottom: block.style.marginBottom,
          textIndent: block.style.textIndent,
          padding: block.style.padding,
        }}
      />

      {showStyleModal && (
        <div className="modal-overlay" onClick={() => setShowStyleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑格式</h3>
            
            <div className="preset-section">
              <strong>快速选择样式:</strong>
              <div className="preset-list">
                {stylePresets.map(preset => (
                  <button
                    key={preset.id}
                    className="preset-btn"
                    onClick={() => handlePresetSelect(preset)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleStyleChange}>
              <div className="form-group">
                <label>块类型:</label>
                <select name="blockType" defaultValue={block.blockType}>
                  <option value="paragraph">段落</option>
                  <option value="heading1">标题1</option>
                  <option value="heading2">标题2</option>
                  <option value="heading3">标题3</option>
                  <option value="list">列表</option>
                </select>
              </div>

              <div className="form-group">
                <label>字体大小:</label>
                <input
                  type="text"
                  name="fontSize"
                  defaultValue={block.style.fontSize || '14px'}
                  placeholder="14px"
                />
              </div>

              <div className="form-group">
                <label>字体粗细:</label>
                <select name="fontWeight" defaultValue={block.style.fontWeight || 'normal'}>
                  <option value="normal">正常</option>
                  <option value="bold">粗体</option>
                  <option value="lighter">细体</option>
                </select>
              </div>

              <div className="form-group">
                <label>字体:</label>
                <select name="fontFamily" defaultValue={block.style.fontFamily || 'Arial, sans-serif'}>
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
                  name="color"
                  defaultValue={block.style.color || '#000000'}
                />
              </div>

              <div className="form-group">
                <label>对齐方式:</label>
                <select name="textAlign" defaultValue={block.style.textAlign || 'left'}>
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
                  defaultValue={block.style.lineHeight || '1'}
                  placeholder="1"
                />
              </div>

              <div className="form-group">
                <label>字间距:</label>
                <input
                  type="text"
                  name="letterSpacing"
                  defaultValue={block.style.letterSpacing || 'normal'}
                  placeholder="normal"
                />
              </div>

              <div className="form-group">
                <label>文字装饰:</label>
                <select name="textDecoration" defaultValue={block.style.textDecoration || 'none'}>
                  <option value="none">无</option>
                  <option value="underline">下划线</option>
                  <option value="line-through">删除线</option>
                </select>
              </div>

              <div className="form-section">
                <h4>段落设置</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>段前间距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={block.style.marginTop || '0px'}
                      placeholder="0px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段后间距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={block.style.marginBottom || '0px'}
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
                      defaultValue={block.style.textIndent || '0px'}
                      placeholder="0px 或 2em"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>内边距:</label>
                    <input
                      type="text"
                      name="padding"
                      defaultValue={block.style.padding || '0px'}
                      placeholder="0px 或 10px"
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                {onEditStylePreset && (
                  <button
                    type="button"
                    onClick={(e) => {
                      const form = (e.target as HTMLButtonElement).closest('form');
                      if (form) {
                        handleSaveToPreset(e as any as React.FormEvent<HTMLFormElement>);
                      }
                    }}
                    className="save-preset-btn"
                  >
                    保存到现有样式（{getBlockTypeName(block.blockType)}）
                  </button>
                )}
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

