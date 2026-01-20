import React, { useState } from 'react';
import { Resume, StylePreset, Table } from '../types';
import { TableStyleEditor } from './TableStyleEditor';
import { exportResumeToHTML, exportResumeToPDF } from '../utils/exportResume';
import './Navbar.css';

interface NavbarProps {
  currentResume: Resume | null;
  resumes: Resume[];
  stylePresets: StylePreset[];
  onNewResume: () => void;
  onSelectResume: (id: string) => void;
  onSaveResume: () => void;
  onDeleteResume: (id: string) => void;
  onAddStylePreset: (preset: StylePreset) => void;
  onEditStylePreset: (preset: StylePreset) => void;
  onDeleteStylePreset: (id: string) => void;
  onUpdateTable: (tableId: string, table: Table) => void;
  blockSpacing?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentResume,
  resumes,
  stylePresets,
  onNewResume,
  onSelectResume,
  onSaveResume,
  onDeleteResume,
  onAddStylePreset,
  onEditStylePreset,
  onDeleteStylePreset,
  onUpdateTable,
  blockSpacing = '16px',
}) => {
  const [showResumeMenu, setShowResumeMenu] = useState(false);
  const [showStyleMenu, setShowStyleMenu] = useState(false);
  const [showTableMenu, setShowTableMenu] = useState(false);
  const [showStyleForm, setShowStyleForm] = useState(false);
  const [editingPreset, setEditingPreset] = useState<StylePreset | null>(null);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleNewStyle = () => {
    setEditingPreset(null);
    setShowStyleForm(true);
  };

  const handleEditStyle = (preset: StylePreset) => {
    setEditingPreset(preset);
    setShowStyleForm(true);
  };

  const handleSaveStyle = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const preset: StylePreset = {
      id: editingPreset?.id || `preset-${Date.now()}`,
      name: formData.get('name') as string,
      blockType: (formData.get('blockType') as any) || 'paragraph',
      style: {
        fontSize: formData.get('fontSize') as string || '14px',
        fontWeight: formData.get('fontWeight') as string || 'normal',
        fontFamily: formData.get('fontFamily') as string || 'Arial, sans-serif',
        color: formData.get('color') as string || '#000000',
        textAlign: (formData.get('textAlign') as any) || 'left',
        lineHeight: formData.get('lineHeight') as string || '1',
        marginTop: formData.get('marginTop') as string || undefined,
        marginBottom: formData.get('marginBottom') as string || undefined,
        textIndent: formData.get('textIndent') as string || undefined,
        padding: formData.get('padding') as string || undefined,
      },
    };

    if (editingPreset) {
      onEditStylePreset(preset);
    } else {
      onAddStylePreset(preset);
    }
    setShowStyleForm(false);
    setEditingPreset(null);
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">简历编辑器</div>
      
      <div className="navbar-actions">
        <button className="nav-btn" onClick={onNewResume}>
          新建简历
        </button>
        
        <div className="dropdown">
          <button className="nav-btn" onClick={() => setShowResumeMenu(!showResumeMenu)}>
            打开简历 ▼
          </button>
          {showResumeMenu && (
            <div className="dropdown-menu">
              {resumes.length === 0 ? (
                <div className="dropdown-item">暂无简历</div>
              ) : (
                resumes.map(resume => (
                  <div key={resume.id} className="dropdown-item-container">
                    <div
                      className="dropdown-item"
                      onClick={() => {
                        onSelectResume(resume.id);
                        setShowResumeMenu(false);
                      }}
                    >
                      {resume.name}
                    </div>
                    <button
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`确定要删除"${resume.name}"吗？`)) {
                          onDeleteResume(resume.id);
                        }
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button 
          className="nav-btn" 
          onClick={onSaveResume}
          disabled={!currentResume}
        >
          保存简历
        </button>

        <div className="dropdown">
          <button
            className="nav-btn"
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={!currentResume}
            title="导出简历"
          >
            导出简历 ▼
          </button>
          {showExportMenu && currentResume && (
            <div className="dropdown-menu">
              <div
                className="dropdown-item"
                onClick={() => {
                  exportResumeToHTML(currentResume, blockSpacing);
                  setShowExportMenu(false);
                }}
              >
                导出为HTML
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  exportResumeToPDF(currentResume);
                  setShowExportMenu(false);
                }}
              >
                导出为PDF
              </div>
            </div>
          )}
        </div>

        <div className="dropdown">
          <button
            className="nav-btn"
            onClick={() => setShowTableMenu(!showTableMenu)}
            disabled={!currentResume || currentResume.blocks.filter(b => 'rows' in b).length === 0}
            title="编辑表格样式"
          >
            表格样式 ▼
          </button>
          {showTableMenu && currentResume && (
            <div className="dropdown-menu style-menu">
              {currentResume.blocks
                .filter((b): b is Table => 'rows' in b)
                .length === 0 ? (
                <div className="dropdown-item">当前简历没有表格</div>
              ) : (
                currentResume.blocks
                  .filter((b): b is Table => 'rows' in b)
                  .map((table, index) => (
                    <div
                      key={table.id}
                      className="dropdown-item"
                      onClick={() => {
                        setEditingTable(table);
                        setShowTableMenu(false);
                      }}
                    >
                      表格 {index + 1} ({table.rows.length}行 × {table.rows[0]?.cells.length || 0}列)
                    </div>
                  ))
              )}
            </div>
          )}
        </div>

        <div className="dropdown">
          <button className="nav-btn" onClick={() => setShowStyleMenu(!showStyleMenu)}>
            格式样式 ▼
          </button>
          {showStyleMenu && (
            <div className="dropdown-menu style-menu">
              {stylePresets.map(preset => (
                <div key={preset.id} className="dropdown-item-container">
                  <div
                    className="dropdown-item"
                    onClick={() => {
                      handleEditStyle(preset);
                      setShowStyleMenu(false);
                    }}
                  >
                    {preset.name} {preset.isDefault && '(默认)'}
                  </div>
                  {!preset.isDefault && (
                    <button
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`确定要删除样式"${preset.name}"吗？`)) {
                          onDeleteStylePreset(preset.id);
                        }
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <div className="dropdown-item" onClick={handleNewStyle}>
                + 新建样式
              </div>
            </div>
          )}
        </div>
      </div>

      {showStyleForm && (
        <div className="modal-overlay" onClick={() => setShowStyleForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{editingPreset ? '编辑样式' : '新建样式'}</h3>
            <form onSubmit={handleSaveStyle}>
              <div className="form-group">
                <label>样式名称:</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingPreset?.name || ''}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>块类型:</label>
                <select name="blockType" defaultValue={editingPreset?.blockType || 'paragraph'}>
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
                  defaultValue={editingPreset?.style.fontSize || '14px'}
                  placeholder="14px"
                />
              </div>

              <div className="form-group">
                <label>字体粗细:</label>
                <select name="fontWeight" defaultValue={editingPreset?.style.fontWeight || 'normal'}>
                  <option value="normal">正常</option>
                  <option value="bold">粗体</option>
                </select>
              </div>

              <div className="form-group">
                <label>字体:</label>
                <input
                  type="text"
                  name="fontFamily"
                  defaultValue={editingPreset?.style.fontFamily || 'Arial, sans-serif'}
                />
              </div>

              <div className="form-group">
                <label>颜色:</label>
                <input
                  type="color"
                  name="color"
                  defaultValue={editingPreset?.style.color || '#000000'}
                />
              </div>

              <div className="form-group">
                <label>对齐方式:</label>
                <select name="textAlign" defaultValue={editingPreset?.style.textAlign || 'left'}>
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
                  defaultValue={editingPreset?.style.lineHeight || '1'}
                  placeholder="1"
                />
              </div>

              <div className="form-section">
                <h4>段落设置</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>段前间距:</label>
                    <input
                      type="text"
                      name="marginTop"
                      defaultValue={editingPreset?.style.marginTop || '0px'}
                      placeholder="0px"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>段后间距:</label>
                    <input
                      type="text"
                      name="marginBottom"
                      defaultValue={editingPreset?.style.marginBottom || '0px'}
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
                      defaultValue={editingPreset?.style.textIndent || '0px'}
                      placeholder="0px 或 2em"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>内边距:</label>
                    <input
                      type="text"
                      name="padding"
                      defaultValue={editingPreset?.style.padding || '0px'}
                      placeholder="0px 或 10px"
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit">保存</button>
                <button type="button" onClick={() => setShowStyleForm(false)}>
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
            onUpdateTable(editingTable.id, updatedTable);
            setEditingTable(updatedTable);
          }}
          onClose={() => setEditingTable(null)}
        />
      )}
    </nav>
  );
};

