export interface TextStyle {
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: string;
  letterSpacing?: string;
  textDecoration?: 'none' | 'underline' | 'line-through';
  marginTop?: string; // 段前间距
  marginBottom?: string; // 段后间距
  textIndent?: string; // 首行缩进
  padding?: string; // 内边距
}

export interface TextBlock {
  id: string;
  content: string;
  style: TextStyle;
  blockType: 'paragraph' | 'heading1' | 'heading2' | 'heading3' | 'list' | 'table';
  customName?: string; // 自定义名称
}

export interface StylePreset {
  id: string;
  name: string;
  style: TextStyle;
  blockType: 'paragraph' | 'heading1' | 'heading2' | 'heading3' | 'list' | 'table';
  isDefault?: boolean;
}

export interface TableCell {
  id: string;
  content: string;
  rowSpan?: number;
  colSpan?: number;
  isBulletPoint?: boolean; // 是否为bullet point格式
  style?: TextStyle & {
    marginTop?: string; // 段前高度
    marginBottom?: string; // 段后高度
    padding?: string; // 内边距
    lineHeight?: string; // 行高
  };
}

export interface TableRow {
  id: string;
  cells: TableCell[];
}

export interface Table {
  id: string;
  rows: TableRow[];
  template?: string; // 表格模板类型：'personal' | 'education' | 'work' | 'project' | 'activity' | 'skill' | 'evaluation' | 'custom'
  customName?: string; // 自定义名称
  style?: {
    width?: string;
    showBorder?: boolean; // 是否显示边框
    marginTop?: string; // 段前间距（表格容器）
    marginBottom?: string; // 段后间距（表格容器）
  };
}

export interface Divider {
  id: string;
  text?: string; // 分割线上方的文本
  textStyle?: TextStyle; // 文本样式
  stylePreset?: string; // 使用的样式预设ID
  customName?: string; // 自定义名称
  table?: Table; // 分割线下方的表格（保留用于向后兼容）
  blocks?: (TextBlock | Table)[]; // 分割线下方的模块列表
  style?: {
    height?: string;
    color?: string;
    width?: string;
    marginTop?: string;
    marginBottom?: string;
  };
}

export interface DividerStylePreset {
  id: string;
  name: string;
  text?: string;
  textStyle?: TextStyle;
  style?: {
    height?: string;
    color?: string;
    width?: string;
    marginTop?: string;
    marginBottom?: string;
  };
  isDefault?: boolean;
}

export interface LayoutSettings {
  pageMargin?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
  pageOrientation?: 'portrait' | 'landscape';
  pageSize?: 'A4' | 'Letter';
}

export interface Resume {
  id: string;
  name: string;
  blocks: (TextBlock | Table | Divider)[];
  layout?: LayoutSettings;
  createdAt: number;
  updatedAt: number;
}

