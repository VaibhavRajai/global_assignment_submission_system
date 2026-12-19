// AWS S3 par file upload karne aur secure pre-signed URLs banane ke utilities
require('dotenv').config();
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');

const bucketName = process.env.AWS_BUCKET_NAME || 'global-assign';
const region = process.env.AWS_REGION || 'us-east-1';

const accessKeyId = process.env.AWS_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

// S3 client initialize kar rahe hain (followRegionRedirects true hai taaki region mismatch na ho)
const s3Client = new S3Client({
    region: region,
    credentials: {
        accessKeyId,
        secretAccessKey
    },
    followRegionRedirects: true
});

/**
 * File buffer ko AWS S3 par upload karta hai aur uska URL + SHA256 hash return karta hai
 */
const uploadToS3 = async (fileBuffer, originalName, mimeType = 'application/octet-stream') => {
    const timestamp = Date.now();
    // File name ke spaces ko underscore se replace kar rahe hain taaki URL clean rahe
    const sanitizedFileName = originalName ? originalName.replace(/\s+/g, '_') : 'assignment_submission.pdf';
    const fileKey = `submissions/${timestamp}_${sanitizedFileName}`;

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
        Body: fileBuffer,
        ContentType: mimeType
    });

    await s3Client.send(command);

    const fileUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${fileKey}`;
    // File integrity dikhane ke liye chhota SHA-256 hash generate kar rahe hain
    const fileHash = '0x' + crypto.createHash('sha256').update(fileBuffer).digest('hex').substring(0, 12).toUpperCase();

    return { fileKey, fileUrl, fileHash, fileName: originalName || sanitizedFileName };
};

/**
 * Private S3 file ko safely dekhne/download karne ke liye temporary pre-signed URL banata hai
 */
const generatePresignedUrl = async (fileKey, expiresInSeconds = 3600) => {
    if (!fileKey) return null;

    // Agar poora HTTP/HTTPS URL pass hua hai toh usme se sirf S3 object key nikal lo
    let key = fileKey;
    if (fileKey.startsWith('http://') || fileKey.startsWith('https://')) {
        try {
            const urlObj = new URL(fileKey);
            key = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
        } catch (e) {
            key = fileKey;
        }
    }

    try {
        const command = new GetObjectCommand({
            Bucket: bucketName,
            Key: key
        });

        return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
    } catch (error) {
        console.error('Error generating S3 presigned URL:', error);
        return null;
    }
};

module.exports = {
    s3Client,
    uploadToS3,
    generatePresignedUrl
};
