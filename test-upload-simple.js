const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('Destination callback called');
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        console.log('Filename callback called for:', file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const filename = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
        console.log('Generated filename:', filename);
        cb(null, filename);
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        console.log('File filter called for:', file.originalname, 'MIME:', file.mimetype);
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        console.log('Extname check:', extname, 'Mimetype check:', mimetype);
        
        if (mimetype && extname) {
            console.log('File accepted');
            return cb(null, true);
        } else {
            console.log('File rejected');
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Test upload endpoint
app.post('/api/test-upload', upload.single('image'), (req, res) => {
    console.log('Upload endpoint hit');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    
    res.json({
        success: true,
        message: 'File uploaded successfully',
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
});

app.listen(PORT, () => {
    console.log(`Debug server running on http://localhost:${PORT}`);
    console.log('Test upload endpoint: POST /api/test-upload');
    console.log('Try uploading an image to test the functionality');
});
