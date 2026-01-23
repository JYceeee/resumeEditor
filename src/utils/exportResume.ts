import { Resume, LayoutSettings } from '../types';

// 将简历导出为HTML文件
export const exportResumeToHTML = (resume: Resume, blockSpacing: string = '16px'): void => {
  const layout = resume.layout || {};
  const pageMargin = layout.pageMargin || { top: '40px', right: '40px', bottom: '40px', left: '40px' };
  const pageOrientation = layout.pageOrientation || 'portrait';
  const pageSize = layout.pageSize || 'A4';
  // 获取预览内容
  const previewContent = document.querySelector('.resume-preview');
  if (!previewContent) {
    alert('无法找到预览内容，请确保简历已加载');
    return;
  }

  // 克隆预览内容
  const contentClone = previewContent.cloneNode(true) as HTMLElement;

  // 创建完整的HTML文档
  const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${resume.name}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, sans-serif;
      background-color: #ffffff;
      padding: 40px;
      color: #000;
    }
    
    .resume-preview {
      max-width: 800px;
      margin: 0 auto;
      padding: ${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left};
      background-color: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    ${pageSize === 'A4' && pageOrientation === 'portrait' ? `
    .resume-preview {
      max-width: 210mm;
    }
    @page {
      size: A4 portrait;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'A4' && pageOrientation === 'landscape' ? `
    .resume-preview {
      max-width: 297mm;
    }
    @page {
      size: A4 landscape;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'Letter' && pageOrientation === 'portrait' ? `
    .resume-preview {
      max-width: 8.5in;
    }
    @page {
      size: Letter portrait;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'Letter' && pageOrientation === 'landscape' ? `
    .resume-preview {
      max-width: 11in;
    }
    @page {
      size: Letter landscape;
      margin: 0;
    }
    ` : ''}
    
    h1, h2, h3 {
      margin-top: 0;
    }
    
    h1 {
      margin-bottom: 20px;
    }
    
    h2 {
      margin-top: 24px;
      margin-bottom: 16px;
    }
    
    h3 {
      margin-top: 20px;
      margin-bottom: 12px;
    }
    
    p {
      margin-bottom: 12px;
    }
    
    ul {
      margin-bottom: 16px;
      padding-left: 30px;
    }
    
    li {
      margin-bottom: 8px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: ${blockSpacing};
    }
    
    table td {
      border: 1px solid #000000;
      padding: 8px;
      vertical-align: top;
    }
    
    .preview-divider {
      margin-bottom: ${blockSpacing};
      width: 100%;
    }
    
    .preview-divider hr {
      border: none;
      width: 100%;
    }
    
    .divider-text-preview {
      word-wrap: break-word;
      margin-bottom: 8px;
    }
    
    @media print {
      body {
        padding: 0;
      }
      
      .resume-preview {
        box-shadow: none;
        padding: ${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left};
        margin: 0;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  ${contentClone.outerHTML}
</body>
</html>
  `;

  // 创建Blob对象
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  
  // 创建下载链接
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resume.name}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 导出为PDF（使用浏览器的打印功能）
export const exportResumeToPDF = (resume: Resume): void => {
  const layout = resume.layout || {};
  const pageMargin = layout.pageMargin || { top: '40px', right: '40px', bottom: '40px', left: '40px' };
  const pageOrientation = layout.pageOrientation || 'portrait';
  const pageSize = layout.pageSize || 'A4';
  const previewContent = document.querySelector('.resume-preview');
  if (!previewContent) {
    alert('无法找到预览内容，请确保简历已加载');
    return;
  }

  // 打开新窗口显示简历内容
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('无法打开打印窗口，请检查浏览器弹窗设置');
    return;
  }

  // 克隆预览内容
  const contentClone = previewContent.cloneNode(true) as HTMLElement;

  // 写入HTML内容
  printWindow.document.write(`
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${resume.name}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, sans-serif;
      background-color: #ffffff;
      padding: 40px;
      color: #000;
    }
    
    .resume-preview {
      max-width: 800px;
      margin: 0 auto;
      padding: ${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left};
      background-color: white;
    }
    
    ${pageSize === 'A4' && pageOrientation === 'portrait' ? `
    .resume-preview {
      max-width: 210mm;
    }
    @page {
      size: A4 portrait;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'A4' && pageOrientation === 'landscape' ? `
    .resume-preview {
      max-width: 297mm;
    }
    @page {
      size: A4 landscape;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'Letter' && pageOrientation === 'portrait' ? `
    .resume-preview {
      max-width: 8.5in;
    }
    @page {
      size: Letter portrait;
      margin: 0;
    }
    ` : ''}
    
    ${pageSize === 'Letter' && pageOrientation === 'landscape' ? `
    .resume-preview {
      max-width: 11in;
    }
    @page {
      size: Letter landscape;
      margin: 0;
    }
    ` : ''}
    
    h1, h2, h3 {
      margin-top: 0;
    }
    
    h1 {
      margin-bottom: 20px;
    }
    
    h2 {
      margin-top: 24px;
      margin-bottom: 16px;
    }
    
    h3 {
      margin-top: 20px;
      margin-bottom: 12px;
    }
    
    p {
      margin-bottom: 12px;
    }
    
    ul {
      margin-bottom: 16px;
      padding-left: 30px;
    }
    
    li {
      margin-bottom: 8px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
    }
    
    table td {
      border: 1px solid #000000;
      padding: 8px;
      vertical-align: top;
    }
    
    .preview-divider {
      margin-bottom: 16px;
      width: 100%;
    }
    
    .preview-divider hr {
      border: none;
      width: 100%;
    }
    
    .divider-text-preview {
      word-wrap: break-word;
      margin-bottom: 8px;
    }
    
    @media print {
      body {
        padding: 0;
      }
      
      .resume-preview {
        padding: ${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left};
        margin: 0;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  ${contentClone.outerHTML}
</body>
</html>
  `);

  printWindow.document.close();

  // 等待内容加载完成后打印
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };
};



