import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Transaction } from '../services/types';
import { formatCurrency } from './formatters';

export const exportToPDF = (transactions: Transaction[], summary: { income: number, expense: number, balance: number }) => {
    const doc = new jsPDF();

    // Header SISKA
    doc.setFontSize(20);
    doc.setTextColor(0, 122, 255);
    doc.text('SISKA - Financial Report', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString('id-ID')}`, 14, 30);

    // Summary Table
    autoTable(doc, {
        startY: 40,
        head: [['Description', 'Amount']],
        body: [
            ['Total Income', formatCurrency(summary.income)],
            ['Total Expense', formatCurrency(summary.expense)],
            ['Final Balance', formatCurrency(summary.balance)],
        ],
        theme: 'striped',
        headStyles: { fillColor: [0, 122, 255] }
    });

    // Transactions Table
    const tableData = transactions.map(tx => [
        new Date(tx.date).toLocaleDateString('id-ID'),
        tx.note || 'None',
        tx.type,
        formatCurrency(tx.amount)
    ]);

    autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Date', 'Note', 'Type', 'Amount']],
        body: tableData,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [50, 50, 50] }
    });

    doc.save(`Siska_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportToExcel = (transactions: Transaction[]) => {
    const worksheet = XLSX.utils.json_to_sheet(transactions.map(tx => ({
        Date: tx.date,
        Note: tx.note,
        Type: tx.type,
        Amount: tx.amount,
        Category: tx.categoryId,
        CreatedAt: tx.createdAt
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

    XLSX.writeFile(workbook, `Siska_Data_${new Date().toISOString().split('T')[0]}.xlsx`);
};
