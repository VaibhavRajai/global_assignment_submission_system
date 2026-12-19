// File upload handle karne ke liye multer setup
const multer = require('multer');

// File ko disk par save karne ki jagah RAM (memory) mein rakhenge taaki seedha S3 bhej sakein
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 25 * 1024 * 1024 // Maximum 25MB tak ki file upload allow hai
    }
});

module.exports = upload;
