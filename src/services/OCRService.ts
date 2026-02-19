import { createWorker } from 'tesseract.js';

export interface OCRResult {
    date?: string;
    amount?: number;
    merchantName?: string;
    confidence: number;
}

export class OCRService {
    static async scanReceipt(imagePath: string): Promise<OCRResult> {
        const worker = await createWorker('ind+eng');

        try {
            const { data: { text, confidence } } = await worker.recognize(imagePath);
            await worker.terminate();

            return this.parseText(text, confidence);
        } catch (error) {
            await worker.terminate();
            throw error;
        }
    }

    private static parseText(text: string, confidence: number): OCRResult {
        const lines = text.split('\n');
        let amount: number | undefined;
        let date: string | undefined;
        let merchantName: string | undefined;

        // Simple heuristic for Merchant Name (usually first non-empty line)
        merchantName = lines.find(l => l.trim().length > 3)?.trim();

        // Regex for Amount (IDR pattern)
        const amountRegex = /(?:total|jumlah|rp)\.?\s*([\d\.,]+)/i;
        const amountMatch = text.match(amountRegex);
        if (amountMatch) {
            amount = parseInt(amountMatch[1].replace(/[\.,]/g, ''));
        }

        // Regex for Date (DD/MM/YYYY or YYYY-MM-DD)
        const dateRegex = /(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})|(\d{4}-\d{2}-\d{2})/;
        const dateMatch = text.match(dateRegex);
        if (dateMatch) {
            date = dateMatch[0].replace(/\//g, '-');
            // Basic normalization if needed...
        }

        return {
            amount,
            date,
            merchantName,
            confidence
        };
    }
}
