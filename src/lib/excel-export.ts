import { Project } from './firebase/projects';

export const exportProjectsToExcel = async (projects: Project[], year: string) => {
    console.log("Memulai proses ekspor Excel untuk tahun:", year);
    console.log("Jumlah data:", projects.length);

    try {
        // Dynamic imports for browser-only execution
        const ExcelJSModule = await import('exceljs');
        const ExcelJS = ExcelJSModule.default || ExcelJSModule;
        const { saveAs } = await import('file-saver');

        console.log("Library ExcelJS berhasil dimuat");
        const workbook = new (ExcelJS as any).Workbook();
        const worksheet = workbook.addWorksheet(`Proyek ${year}`);

        // Set Title
        worksheet.mergeCells('A1:I1');
        const titleCell = worksheet.getCell('A1');
        titleCell.value = `DAFTAR PROYEK PEMBANGUNAN DESA MERDEN - TAHUN ${year}`;
        titleCell.font = { name: 'Arial', size: 14, bold: true };
        titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.getRow(1).height = 30;

        // Set Header
        const headerRow = worksheet.addRow([
            'NO',
            'NAMA PROYEK',
            'LOKASI',
            'VOLUME',
            'SUMBER DANA',
            'PAGU ANGGARAN',
            'PELAKSANA',
            'PROGRES',
            'STATUS'
        ]);

        headerRow.eachCell((cell: any) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF10B981' } // Emerald-500
            };
            cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
        });
        worksheet.getRow(2).height = 25;

        // Add Data
        projects.forEach((p, index) => {
            const fundingSources = (p.funding || []).map(f => f.source).join(', ');
            const row = worksheet.addRow([
                index + 1,
                p.title,
                p.location,
                p.volume,
                fundingSources,
                p.totalBudget,
                p.executor,
                `${p.progress || 0}%`,
                p.status
            ]);

            row.eachCell((cell: any, colNumber: number) => {
                cell.alignment = { vertical: 'middle', horizontal: colNumber === 1 || colNumber === 8 || colNumber === 9 ? 'center' : 'left' };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };

                // Format Currency for Pagu Anggaran
                if (colNumber === 6) {
                    cell.numFmt = '#,##0';
                }
            });
        });

        // Autofit Columns
        worksheet.columns.forEach((column: any) => {
            let maxColumnLength = 0;
            column.eachCell!({ includeEmpty: true }, (cell: any) => {
                const columnLength = cell.value ? cell.value.toString().length : 10;
                if (columnLength > maxColumnLength) {
                    maxColumnLength = columnLength;
                }
            });
            column.width = maxColumnLength < 10 ? 10 : maxColumnLength + 5;
        });

        // Generate File
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `Daftar_Proyek_Merden_${year}.xlsx`);
        console.log("Ekspor Excel selesai");
    } catch (error) {
        console.error("Gagal ekspor excel:", error);
        throw error;
    }
};
