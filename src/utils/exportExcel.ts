import * as XLSX from 'xlsx';

export interface ExportColumn {
  header: string;
  key: string;
  width?: number;
}

export interface ExportSheet {
  name: string;
  data: any[];
  columns: ExportColumn[];
}

/**
 * Exporta dados para Excel
 */
export const exportToExcel = (
  sheets: ExportSheet[],
  fileName: string = 'export'
) => {
  const workbook = XLSX.utils.book_new();

  sheets.forEach((sheet) => {
    // Preparar dados com cabeçalhos
    const worksheetData = [
      sheet.columns.map((col) => col.header), // Cabeçalhos
      ...sheet.data.map((row) =>
        sheet.columns.map((col) => row[col.key] ?? '')
      ),
    ];

    // Criar worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Ajustar largura das colunas
    const colWidths = sheet.columns.map((col) => ({
      wch: col.width || 15,
    }));
    worksheet['!cols'] = colWidths;

    // Estilizar cabeçalho (primeira linha)
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!worksheet[cellAddress]) continue;
      worksheet[cellAddress].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '4472C4' } },
        alignment: { horizontal: 'center', vertical: 'center' },
      };
    }

    // Adicionar worksheet ao workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
  });

  // Gerar arquivo e fazer download
  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  });

  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Exporta múltiplas planilhas em um único arquivo Excel
 */
export const exportMultipleSheets = (
  sheets: ExportSheet[],
  fileName: string = 'export'
) => {
  exportToExcel(sheets, fileName);
};


