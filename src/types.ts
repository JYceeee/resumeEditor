export interface TextStyle {
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: string;
  letterSpacing?: string;
  textDecoration?: 'none' | 'underline' | 'line-through';
}

export interface TextBlock {
  id: string;
  content: string;
  style: TextStyle;
  blockType: 'paragraph' | 'heading1' | 'heading2' | 'heading3' | 'list' | 'table';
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
  style?: TextStyle;
}

export interface TableRow {
  id: string;
  cells: TableCell[];
}

export interface Table {
  id: string;
  rows: TableRow[];
  template?: string; // 表格模板类型：'personal' | 'education' | 'work' | 'project' | 'activity' | 'skill' | 'evaluation' | 'custom'
  style?: {
    width?: string;
    borderWidth?: string;
    borderColor?: string;
  };
}

export interface Divider {
  id: string;
  style?: {
    height?: string;
    color?: string;
    width?: string;
    marginTop?: string;
    marginBottom?: string;
  };
}

export interface Resume {
  id: string;
  name: string;
  blocks: (TextBlock | Table | Divider)[];
  createdAt: number;
  updatedAt: number;
}

