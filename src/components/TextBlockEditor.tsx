import React, { useState } from 'react';
import { TextBlock, StylePreset } from '../types';
import './TextBlockEditor.css';

interface TextBlockEditorProps {
  block: TextBlock;
  stylePresets: StylePreset[];
  onUpdate: (block: TextBlock) => void;
}

export const TextBlockEditor: React.FC<TextBlockEditorProps> = ({
  block,
  stylePresets,
  onUpdate,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [localContent, setLocalContent] = useState(block.content);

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

  return (
    <div className="text-block-editor">
      <div className="block-header">
        <span className="block-type-label">{block.blockType}</span>
        <button
          className="style-btn"
          onClick={() => setShowStyleModal(true)}
          title="编辑格式"
        >
          ⓘ
        </button>
      </div>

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
                  defaultValue={block.style.lineHeight || '1.5'}
                  placeholder="1.5"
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

