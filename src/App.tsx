import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { EditorPanel } from './components/EditorPanel';
import { PreviewPanel } from './components/PreviewPanel';
import { Resume, StylePreset, TextBlock, Divider, Table, LayoutSettings } from './types';
import { storage } from './utils/storage';
import { generateId } from './utils/idGenerator';
import './App.css';

function App() {
  const [currentResume, setCurrentResume] = useState<Resume | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [stylePresets, setStylePresets] = useState<StylePreset[]>([]);
  const [blockSpacing, setBlockSpacing] = useState<string>(() => {
    const saved = localStorage.getItem('preview-block-spacing');
    return saved || '16px';
  });

  useEffect(() => {
    // 加载样式预设
    const presets = storage.getStylePresets();
    setStylePresets(presets);
    storage.saveStylePresets(presets);

    // 加载所有简历
    const allResumes = storage.getAllResumes();
    setResumes(allResumes);

    // 加载当前简历
    const currentId = storage.getCurrentResumeId();
    if (currentId) {
      const resume = storage.getResume(currentId);
      if (resume) {
        setCurrentResume(resume);
        return;
      }
    }

    // 如果没有当前简历，创建一个新的
    if (allResumes.length > 0) {
      setCurrentResume(allResumes[0]);
      storage.setCurrentResumeId(allResumes[0].id);
    } else {
      createNewResume();
    }
  }, []);

  const createNewResume = () => {
    const name = prompt('请输入简历名称:') || `简历 ${new Date().toLocaleDateString()}`;
    const defaultPreset = stylePresets.find(p => p.isDefault) || stylePresets[0];
    
    const newResume: Resume = {
      id: generateId(),
      name,
      blocks: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setCurrentResume(newResume);
    setResumes([...resumes, newResume]);
    storage.saveResume(newResume);
    storage.setCurrentResumeId(newResume.id);
  };

  const handleSelectResume = (id: string) => {
    const resume = storage.getResume(id);
    if (resume) {
      setCurrentResume(resume);
      storage.setCurrentResumeId(id);
    }
  };

  const handleSaveResume = () => {
    if (!currentResume) return;

    const updatedResume = {
      ...currentResume,
      updatedAt: Date.now(),
    };

    setCurrentResume(updatedResume);
    setResumes(resumes.map(r => (r.id === updatedResume.id ? updatedResume : r)));
    storage.saveResume(updatedResume);
    alert('简历已保存！');
  };

  const handleDeleteResume = (id: string) => {
    storage.deleteResume(id);
    const newResumes = resumes.filter(r => r.id !== id);
    setResumes(newResumes);

    if (currentResume?.id === id) {
      if (newResumes.length > 0) {
        setCurrentResume(newResumes[0]);
        storage.setCurrentResumeId(newResumes[0].id);
      } else {
        createNewResume();
      }
    }
  };

  const handleBlocksChange = (blocks: (TextBlock | Resume['blocks'][0] | Divider)[]) => {
    if (!currentResume) return;

    const updatedResume = {
      ...currentResume,
      blocks: blocks as Resume['blocks'],
      updatedAt: Date.now(),
    };

    setCurrentResume(updatedResume);
    // 自动保存
    storage.saveResume(updatedResume);
  };

  const handleAddStylePreset = (preset: StylePreset) => {
    const newPresets = [...stylePresets, preset];
    setStylePresets(newPresets);
    storage.saveStylePresets(newPresets);
  };

  const handleEditStylePreset = (preset: StylePreset) => {
    const newPresets = stylePresets.map(p => (p.id === preset.id ? preset : p));
    setStylePresets(newPresets);
    storage.saveStylePresets(newPresets);
  };

  const handleDeleteStylePreset = (id: string) => {
    const newPresets = stylePresets.filter(p => p.id !== id);
    setStylePresets(newPresets);
    storage.saveStylePresets(newPresets);
  };

  const handleUpdateTable = (tableId: string, updatedTable: Table) => {
    if (!currentResume) return;

    const updatedBlocks = currentResume.blocks.map(block => {
      if ('rows' in block && block.id === tableId) {
        return updatedTable;
      }
      return block;
    });

    const updatedResume = {
      ...currentResume,
      blocks: updatedBlocks,
      updatedAt: Date.now(),
    };

    setCurrentResume(updatedResume);
    setResumes(resumes.map(r => (r.id === updatedResume.id ? updatedResume : r)));
    storage.saveResume(updatedResume);
  };

  const handleLayoutChange = (layout: LayoutSettings) => {
    if (!currentResume) return;

    const updatedResume = {
      ...currentResume,
      layout,
      updatedAt: Date.now(),
    };

    setCurrentResume(updatedResume);
    setResumes(resumes.map(r => (r.id === updatedResume.id ? updatedResume : r)));
    storage.saveResume(updatedResume);
  };

  return (
    <div className="app">
      <Navbar
        currentResume={currentResume}
        resumes={resumes}
        stylePresets={stylePresets}
        onNewResume={createNewResume}
        onSelectResume={handleSelectResume}
        onSaveResume={handleSaveResume}
        onDeleteResume={handleDeleteResume}
        onAddStylePreset={handleAddStylePreset}
        onEditStylePreset={handleEditStylePreset}
        onDeleteStylePreset={handleDeleteStylePreset}
        onUpdateTable={handleUpdateTable}
        blockSpacing={blockSpacing}
      />
      <div className="app-body">
        <div className="editor-section">
          <EditorPanel
            blocks={currentResume?.blocks || []}
            stylePresets={stylePresets}
            onBlocksChange={handleBlocksChange}
            onEditStylePreset={handleEditStylePreset}
            layout={currentResume?.layout}
            onLayoutChange={handleLayoutChange}
          />
        </div>
        <div className="preview-section">
          <PreviewPanel 
            blocks={currentResume?.blocks || []} 
            blockSpacing={blockSpacing}
            layout={currentResume?.layout}
          />
        </div>
      </div>
    </div>
  );
}

export default App;

