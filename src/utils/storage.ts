import { Resume, StylePreset, Table, DividerStylePreset } from '../types';
import { TableTemplateType } from './tableTemplates';

const RESUME_STORAGE_KEY = 'resume-editor-resumes';
const STYLE_PRESETS_KEY = 'resume-editor-style-presets';
const CURRENT_RESUME_KEY = 'resume-editor-current-resume';
const TABLE_TEMPLATES_KEY = 'resume-editor-table-templates';
const DIVIDER_STYLE_PRESETS_KEY = 'resume-editor-divider-style-presets';

export const storage = {
  // 简历相关
  saveResume: (resume: Resume) => {
    const resumes = storage.getAllResumes();
    const index = resumes.findIndex(r => r.id === resume.id);
    if (index >= 0) {
      resumes[index] = { ...resume, updatedAt: Date.now() };
    } else {
      resumes.push(resume);
    }
    localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(resumes));
  },

  getAllResumes: (): Resume[] => {
    const data = localStorage.getItem(RESUME_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getResume: (id: string): Resume | null => {
    const resumes = storage.getAllResumes();
    return resumes.find(r => r.id === id) || null;
  },

  deleteResume: (id: string) => {
    const resumes = storage.getAllResumes();
    const filtered = resumes.filter(r => r.id !== id);
    localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(filtered));
  },

  setCurrentResumeId: (id: string) => {
    localStorage.setItem(CURRENT_RESUME_KEY, id);
  },

  getCurrentResumeId: (): string | null => {
    return localStorage.getItem(CURRENT_RESUME_KEY);
  },

  // 样式预设相关
  saveStylePresets: (presets: StylePreset[]) => {
    localStorage.setItem(STYLE_PRESETS_KEY, JSON.stringify(presets));
  },

  getStylePresets: (): StylePreset[] => {
    const data = localStorage.getItem(STYLE_PRESETS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    // 默认样式
    return [
      {
        id: 'default',
        name: '正文',
        blockType: 'paragraph',
        style: {
          fontSize: '14px',
          fontFamily: 'Arial, sans-serif',
          color: '#000000',
          textAlign: 'left',
          lineHeight: '1.5',
        },
        isDefault: true,
      },
      {
        id: 'heading1',
        name: '标题1',
        blockType: 'heading1',
        style: {
          fontSize: '24px',
          fontWeight: 'bold',
          fontFamily: 'Arial, sans-serif',
          color: '#000000',
          textAlign: 'left',
          lineHeight: '1.2',
        },
      },
      {
        id: 'heading2',
        name: '标题2',
        blockType: 'heading2',
        style: {
          fontSize: '20px',
          fontWeight: 'bold',
          fontFamily: 'Arial, sans-serif',
          color: '#000000',
          textAlign: 'left',
          lineHeight: '1.3',
        },
      },
      {
        id: 'heading3',
        name: '标题3',
        blockType: 'heading3',
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
          fontFamily: 'Arial, sans-serif',
          color: '#000000',
          textAlign: 'left',
          lineHeight: '1.4',
        },
      },
    ];
  },

  // 表格模板相关
  saveTableTemplate: (templateType: TableTemplateType, table: Table) => {
    const templates = storage.getTableTemplates();
    templates[templateType] = table;
    localStorage.setItem(TABLE_TEMPLATES_KEY, JSON.stringify(templates));
  },

  getTableTemplates: (): Partial<Record<TableTemplateType, Table>> => {
    const data = localStorage.getItem(TABLE_TEMPLATES_KEY);
    return data ? JSON.parse(data) : {};
  },

  getTableTemplate: (templateType: TableTemplateType): Table | null => {
    const templates = storage.getTableTemplates();
    return templates[templateType] || null;
  },

  // 分割线样式预设相关
  saveDividerStylePresets: (presets: DividerStylePreset[]) => {
    localStorage.setItem(DIVIDER_STYLE_PRESETS_KEY, JSON.stringify(presets));
  },

  getDividerStylePresets: (): DividerStylePreset[] => {
    const data = localStorage.getItem(DIVIDER_STYLE_PRESETS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    // 默认分割线样式
    return [
      {
        id: 'default',
        name: '默认分割线',
        text: '',
        textStyle: {
          fontSize: '14px',
          fontWeight: 'normal',
          fontFamily: 'Arial, sans-serif',
          color: '#000000',
          textAlign: 'center',
        },
        style: {
          height: '2px',
          color: '#000000',
          width: '100%',
          marginTop: '10px',
          marginBottom: '10px',
        },
        isDefault: true,
      },
    ];
  },
};

