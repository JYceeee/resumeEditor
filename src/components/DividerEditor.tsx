import React, { useState } from 'react';
import { Divider } from '../types';
import './DividerEditor.css';

interface DividerEditorProps {
  divider: Divider;
  onUpdate: (divider: Divider) => void;
}

export const DividerEditor: React.FC<DividerEditorProps> = ({
  divider,
  onUpdate,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);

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
    onUpdate({ ...divider, style: newStyle });
    setShowStyleModal(false);
  };

  return (
    <div className="divider-editor">
      <div className="divider-header">
        <span className="divider-label">分割线</span>
        <button
          className="style-btn"
          onClick={() => setShowStyleModal(true)}
          title="编辑分割线样式"
        >
          ⓘ
        </button>
      </div>

      <div className="divider-preview">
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
      </div>

      {showStyleModal && (
        <div className="modal-overlay" onClick={() => setShowStyleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑分割线样式</h3>
            <form onSubmit={handleStyleChange}>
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

              <div className="form-group">
                <label>线条宽度:</label>
                <input
                  type="text"
                  name="width"
                  defaultValue={divider.style?.width || '100%'}
                  placeholder="100% 或 500px"
                />
              </div>

              <div className="form-group">
                <label>上边距:</label>
                <input
                  type="text"
                  name="marginTop"
                  defaultValue={divider.style?.marginTop || '10px'}
                  placeholder="10px"
                />
              </div>

              <div className="form-group">
                <label>下边距:</label>
                <input
                  type="text"
                  name="marginBottom"
                  defaultValue={divider.style?.marginBottom || '10px'}
                  placeholder="10px"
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

