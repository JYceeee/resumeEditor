import { Table, TableRow, TableCell } from '../types';
import { storage } from './storage';

export type TableTemplateType = 'personal' | 'education' | 'work' | 'project' | 'activity' | 'skill' | 'evaluation' | 'custom';

export interface TableTemplate {
  id: string;
  name: string;
  type: TableTemplateType;
  createTable: () => Table;
}

// 创建表格的辅助函数，使用保存的模板或默认模板
const createTableFromTemplate = (templateType: TableTemplateType, defaultTable: () => Table): () => Table => {
  return () => {
    // 首先尝试从存储中获取保存的模板
    const savedTemplate = storage.getTableTemplate(templateType);
    if (savedTemplate) {
      // 使用保存的模板，但生成新的ID和行/单元格ID
      const now = Date.now();
      const random = Math.random().toString(36).substring(2, 11);
      return {
        ...savedTemplate,
        id: `table-${now}-${random}`,
        rows: savedTemplate.rows.map((row, rowIndex) => ({
          ...row,
          id: `row-${now}-${rowIndex}-${random}`,
          cells: row.cells.map((cell, cellIndex) => ({
            ...cell,
            id: `cell-${now}-${rowIndex}-${cellIndex}-${random}`,
          })),
        })),
      };
    }
    // 如果没有保存的模板，使用默认模板
    return defaultTable();
  };
};

export const tableTemplates: Record<TableTemplateType, () => Table> = {
  personal: createTableFromTemplate('personal', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'personal',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '姓名' },
          { id: `cell-${Date.now()}-2`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-3`, content: '性别' },
          { id: `cell-${Date.now()}-4`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-3`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '出生日期' },
          { id: `cell-${Date.now()}-6`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-4`,
        cells: [
          { id: `cell-${Date.now()}-7`, content: '联系电话' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-5`,
        cells: [
          { id: `cell-${Date.now()}-9`, content: '电子邮箱' },
          { id: `cell-${Date.now()}-10`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-6`,
        cells: [
          { id: `cell-${Date.now()}-11`, content: '联系地址' },
          { id: `cell-${Date.now()}-12`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  education: createTableFromTemplate('education', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'education',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '时间' },
          { id: `cell-${Date.now()}-2`, content: '学校' },
          { id: `cell-${Date.now()}-3`, content: '专业' },
          { id: `cell-${Date.now()}-4`, content: '学历' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '' },
          { id: `cell-${Date.now()}-6`, content: '' },
          { id: `cell-${Date.now()}-7`, content: '' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  work: createTableFromTemplate('work', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'work',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '时间' },
          { id: `cell-${Date.now()}-2`, content: '公司' },
          { id: `cell-${Date.now()}-3`, content: '职位' },
          { id: `cell-${Date.now()}-4`, content: '工作内容' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '' },
          { id: `cell-${Date.now()}-6`, content: '' },
          { id: `cell-${Date.now()}-7`, content: '' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  project: createTableFromTemplate('project', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'project',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '时间' },
          { id: `cell-${Date.now()}-2`, content: '项目名称' },
          { id: `cell-${Date.now()}-3`, content: '担任角色' },
          { id: `cell-${Date.now()}-4`, content: '项目描述' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '' },
          { id: `cell-${Date.now()}-6`, content: '' },
          { id: `cell-${Date.now()}-7`, content: '' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  activity: createTableFromTemplate('activity', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'activity',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '时间' },
          { id: `cell-${Date.now()}-2`, content: '活动名称' },
          { id: `cell-${Date.now()}-3`, content: '担任职务' },
          { id: `cell-${Date.now()}-4`, content: '活动描述' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '' },
          { id: `cell-${Date.now()}-6`, content: '' },
          { id: `cell-${Date.now()}-7`, content: '' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  skill: createTableFromTemplate('skill', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'skill',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '类别' },
          { id: `cell-${Date.now()}-2`, content: '技能名称' },
          { id: `cell-${Date.now()}-3`, content: '熟练程度' },
          { id: `cell-${Date.now()}-4`, content: '说明' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-5`, content: '' },
          { id: `cell-${Date.now()}-6`, content: '' },
          { id: `cell-${Date.now()}-7`, content: '' },
          { id: `cell-${Date.now()}-8`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  evaluation: createTableFromTemplate('evaluation', () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'evaluation',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '自我评价' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-2`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  })),
  
  custom: () => ({
    id: `table-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    template: 'custom',
    rows: [
      {
        id: `row-${Date.now()}-1`,
        cells: [
          { id: `cell-${Date.now()}-1`, content: '' },
          { id: `cell-${Date.now()}-2`, content: '' },
        ],
      },
      {
        id: `row-${Date.now()}-2`,
        cells: [
          { id: `cell-${Date.now()}-3`, content: '' },
          { id: `cell-${Date.now()}-4`, content: '' },
        ],
      },
    ],
    style: {
      width: '100%',
      borderWidth: '1px',
      borderColor: '#000000',
    },
  }),
};

export const getTableTemplateName = (type: TableTemplateType | undefined): string => {
  const names: Record<TableTemplateType, string> = {
    personal: '个人信息',
    education: '教育背景',
    work: '工作经历',
    project: '项目、科研与竞赛经历',
    activity: '校园活动',
    skill: '技能与荣誉',
    evaluation: '自我评价',
    custom: '自定义表格',
  };
  return names[type || 'custom'];
};

