// PDF aur Images se text nikalne ke liye pdf-parse aur Tesseract OCR use kar rahe hain
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const Submission = require('../models/submission.model');

/**
 * MimeType aur file extension dekh kar batata hai ki file image hai ya document
 */
const detectFileType = (mimeType = '', fileName = '') => {
    const mime = mimeType.toLowerCase();
    const name = fileName.toLowerCase();

    if (
        mime.startsWith('image/') ||
        name.endsWith('.png') ||
        name.endsWith('.jpg') ||
        name.endsWith('.jpeg') ||
        name.endsWith('.webp') ||
        name.endsWith('.bmp') ||
        name.endsWith('.tiff')
    ) {
        return 'image';
    }

    if (
        mime === 'application/pdf' ||
        mime.includes('word') ||
        mime.includes('text') ||
        name.endsWith('.pdf') ||
        name.endsWith('.txt') ||
        name.endsWith('.doc') ||
        name.endsWith('.docx')
    ) {
        return 'document';
    }

    return 'document';
};

/**
 * File buffer se actual text extract karta hai (PDF parser ya OCR ke through)
 */
const extractTextFromBuffer = async (fileBuffer, type) => {
    if (!fileBuffer || fileBuffer.length === 0) return '';

    if (type === 'document') {
        // Pehle pdf-parse se text nikalne ki koshish karte hain
        try {
            const pdfData = await pdfParse(fileBuffer);
            if (pdfData && pdfData.text && pdfData.text.trim()) {
                return pdfData.text.trim();
            }
        } catch (pdfErr) {
            console.error('PDF Parse Error:', pdfErr.message);
        }

        // Agar PDF parse na ho (jaise plain text file ho) toh raw UTF-8 string clean karke nikal lo
        try {
            const raw = fileBuffer.toString('utf-8');
            const printable = raw.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
            if (printable.length > 20) return printable;
        } catch (err) {}

        return '';
    } else if (type === 'image') {
        // Image file hai toh Tesseract OCR chala kar text read kar rahe hain
        try {
            const { data: { text } } = await Tesseract.recognize(fileBuffer, 'eng', {
                logger: () => {} // Console spam rokne ke liye logger silent rakha hai
            });
            return text ? text.trim() : '';
        } catch (ocrErr) {
            console.error('Tesseract OCR Extraction Error:', ocrErr.message);
            return '';
        }
    }

    return '';
};

/**
 * Background mein text extract karke MongoDB submission document ko update karta hai
 */
const processSubmissionTextInBackground = async (submissionId, fileBuffer, type, fileUrl = '', fileName = '') => {
    try {
        const extractedText = await extractTextFromBuffer(fileBuffer, type);
        await Submission.findByIdAndUpdate(submissionId, {
            data: extractedText,
            extractedAt: new Date()
        });
        console.log(`[Background Extraction Complete] Submission ${submissionId} (${type}) text stored (${extractedText.length} chars).`);

        // FastAPI RAG service ko background mein pre-index karne ke liye non-blocking ping bhej rahe hain
        const fastApiUrl = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';
        if (extractedText && typeof fetch === 'function') {
            fetch(`${fastApiUrl}/api/v1/rag/ingest`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doc_id: String(submissionId),
                    text: extractedText,
                    file_url: fileUrl,
                    title: fileName
                })
            }).catch(() => {});
        }
    } catch (error) {
        console.error(`[Background Extraction Failed] Submission ${submissionId}:`, error.message);
    }
};

module.exports = {
    detectFileType,
    extractTextFromBuffer,
    processSubmissionTextInBackground
};
