import React, { useState } from 'react';
import { Resume, StylePreset, Table } from '../types';
import { TableStyleEditor } from './TableStyleEditor';
import { exportResumeToHTML, exportResumeToPDF } from '../utils/exportResume';
import { TableTemplateType, getTableTemplateName, tableTemplates } from '../utils/tableTemplates';
import { storage } from '../utils/storage';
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
  const [showTableTemplateManager, setShowTableTemplateManager] = useState(false);
  const [editingTemplateType, setEditingTemplateType] = useState<TableTemplateType | null>(null);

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
      blockType: editingPreset?.blockType || 'paragraph',
      style: {
        fontSize: formData.get('fontSize') as string || '14px',
        fontWeight: formData.get('fontWeight') as string || 'normal',
        fontFamily: formData.get('fontFamily') as string || 'Arial, sans-serif',
        color: formData.get('color') as string || '#000000',
        textAlign: (formData.get('textAlign') as any) || 'left',
        lineHeight: formData.get('lineHeight') as string || '1',
        textDecoration: (formData.get('textDecoration') as any) || 'none',
        marginTop: formData.get('marginTop') as string || undefined,
        marginBottom: formData.get('marginBottom') as string || undefined,
        textIndent: formData.get('textIndent') as string || undefined,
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

        {/* <div className="dropdown">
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
        </div> */}

        <div className="dropdown">
          <button className="nav-btn" onClick={() => setShowStyleMenu(!showStyleMenu)}>
            文字样式 ▼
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

        <button 
          className="nav-btn" 
          onClick={() => setShowTableTemplateManager(true)}
        >
          表格样式
        </button>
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

              <div className="form-section">
                <h4>文本样式</h4>
                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>字体大小:</label>
                    <input
                      type="text"
                      name="fontSize"
                      defaultValue={editingPreset?.style.fontSize || '14px'}
                      placeholder="14px"
                    />
                  </div>

                  <div className="form-group-inline">
                    <label>字体粗细:</label>
                    <select name="fontWeight" defaultValue={editingPreset?.style.fontWeight || 'normal'}>
                      <option value="normal">正常</option>
                      <option value="bold">粗体</option>
                      <option value="lighter">细体</option>
                    </select>
                  </div>

                  <div className="form-group-inline">
                    <label>字体:</label>
                    <select name="fontFamily" defaultValue={editingPreset?.style.fontFamily || 'Arial, sans-serif'}>
                      <option value="Arial, sans-serif">Arial</option>
                      <option value="'Times New Roman', serif">Times New Roman</option>
                      <option value="'Courier New', monospace">Courier New</option>
                      <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                      <option value="'SimSun', serif">宋体</option>
                    </select>
                  </div>

                  <div className="form-group-inline">
                    <label>颜色:</label>
                    <input
                      type="color"
                      name="color"
                      defaultValue={editingPreset?.style.color || '#000000'}
                    />
                  </div>
                </div>

                <div className="form-group-row">
                  <div className="form-group-inline">
                    <label>对齐方式:</label>
                    <select name="textAlign" defaultValue={editingPreset?.style.textAlign || 'left'}>
                      <option value="left">左对齐</option>
                      <option value="center">居中</option>
                      <option value="right">右对齐</option>
                      <option value="justify">两端对齐</option>
                    </select>
                  </div>

                  <div className="form-group-inline">
                    <label>行高:</label>
                    <input
                      type="text"
                      name="lineHeight"
                      defaultValue={editingPreset?.style.lineHeight || '1'}
                      placeholder="1"
                    />
                  </div>

                  <div className="form-group-inline">
                    <label>文字装饰:</label>
                    <select name="textDecoration" defaultValue={editingPreset?.style.textDecoration || 'none'}>
                      <option value="none">无</option>
                      <option value="underline">下划线</option>
                      <option value="line-through">删除线</option>
                    </select>
                  </div>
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
                  <div className="form-group-inline">
                    <label>首行缩进:</label>
                    <input
                      type="text"
                      name="textIndent"
                      defaultValue={editingPreset?.style.textIndent || '0px'}
                      placeholder="0px 或 2em"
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

      {showTableTemplateManager && (
        <div className="modal-overlay" onClick={() => setShowTableTemplateManager(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>表格样式管理</h3>
            <div style={{ marginBottom: '20px' }}>
              <p style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '15px' }}>
                选择要编辑的表格模板类型：
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(['personal', 'education', 'work', 'project', 'activity', 'skill', 'evaluation'] as TableTemplateType[]).map(templateType => {
                  const savedTemplate = storage.getTableTemplate(templateType);
                  
                  return (
                    <button
                      key={templateType}
                      type="button"
                      onClick={() => {
                        setEditingTemplateType(templateType);
                        setShowTableTemplateManager(false);
                      }}
                      style={{
                        padding: '12px 16px',
                        background: '#f8f9fa',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '14px',
                        color: '#2c3e50',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#e9ecef';
                        e.currentTarget.style.borderColor = '#3498db';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = '#f8f9fa';
                        e.currentTarget.style.borderColor = '#ddd';
                      }}
                    >
                      <strong>{getTableTemplateName(templateType)}</strong>
                      {savedTemplate && <span style={{ marginLeft: '10px', color: '#27ae60', fontSize: '12px' }}>(已自定义)</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowTableTemplateManager(false)}>
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {editingTemplateType && (() => {
        const savedTemplate = storage.getTableTemplate(editingTemplateType);
        const defaultTable = tableTemplates[editingTemplateType]();
        const tableToEdit: Table = savedTemplate ? {
          ...savedTemplate,
          id: `template-${editingTemplateType}`,
        } : {
          ...defaultTable,
          id: `template-${editingTemplateType}`,
          template: editingTemplateType,
        };

        return (
          <TableStyleEditor
            table={tableToEdit}
            showDefaultContent={true}
            hideApplyButton={true}
            onUpdate={(updatedTable) => {
              // 保存模板
              storage.saveTableTemplate(editingTemplateType, {
                ...updatedTable,
                id: `template-${editingTemplateType}`,
              });
              
              // 更新所有使用相同模板类型的表格样式
              const allResumes = storage.getAllResumes();
              allResumes.forEach(resume => {
                let hasUpdates = false;
                const updatedBlocks = resume.blocks.map(block => {
                  if ('rows' in block && block.template === editingTemplateType) {
                    hasUpdates = true;
                    return {
                      ...block,
                      style: {
                        ...updatedTable.style,
                      },
                    } as Table;
                  }
                  return block;
                });
                
                if (hasUpdates) {
                  const updatedResume: Resume = {
                    ...resume,
                    blocks: updatedBlocks,
                    updatedAt: Date.now(),
                  };
                  storage.saveResume(updatedResume);
                }
              });
              
              setEditingTemplateType(null);
            }}
            onClose={() => setEditingTemplateType(null)}
          />
        );
      })()}
    </nav>
  );
};

