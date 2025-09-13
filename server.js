const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const AIImageTransformer = require('./ai-service');
const SpookyVideoGenerator = require('./fast-video-service');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize AI transformer and video generator
const aiTransformer = new AIImageTransformer();
const videoGenerator = new SpookyVideoGenerator();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads and videos directories if they don't exist
const uploadsDir = path.join(__dirname, 'uploads');
const videosDir = path.join(__dirname, 'videos');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload and transform image (legacy endpoint)
app.post('/api/transform', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const imagePath = req.file.path;
        const style = req.body.style || 'haunted';
        const intensity = parseInt(req.body.intensity) || 7;

        console.log(`Transforming image: ${imagePath} with style: ${style}, intensity: ${intensity}`);

        // Transform the image using AI
        const result = await aiTransformer.transformImage(imagePath, style, intensity);

        if (result.success) {
            const transformedFilename = path.basename(result.transformedPath);
            
            res.json({
                success: true,
                originalImage: `/uploads/${req.file.filename}`,
                transformedImage: `/uploads/${transformedFilename}`,
                style: style,
                intensity: intensity,
                message: `Image transformed successfully with ${style} style at intensity ${intensity}!`
            });
        } else {
            throw new Error('AI transformation failed');
        }

    } catch (error) {
        console.error('Error processing image:', error);
        res.status(500).json({ error: 'Failed to process image: ' + error.message });
    }
});

// Get list of uploaded images
app.get('/api/images', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        const images = files
            .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
            .map(file => ({
                filename: file,
                url: `/uploads/${file}`,
                uploadDate: fs.statSync(path.join(uploadsDir, file)).mtime
            }));
        
        res.json(images);
    } catch (error) {
        console.error('Error reading images:', error);
        res.status(500).json({ error: 'Failed to read images' });
    }
});

// Generate spooky video
app.post('/api/generate-video', upload.single('image'), async (req, res) => {
    try {
        console.log('🎬 Video generation endpoint hit');
        console.log('Request body:', req.body);
        console.log('Request file:', req.file);
        
        if (!req.file) {
            console.log('❌ No file provided');
            return res.status(400).json({ error: 'No image file provided' });
        }

        const imagePath = req.file.path;
        const style = req.body.style || 'haunted';
        const intensity = parseInt(req.body.intensity) || 7;
        const duration = parseInt(req.body.duration) || 10;

        console.log(`🎬 Generating video: ${style} style, intensity ${intensity}, duration ${duration}s`);

        // Generate the spooky video
        const result = await videoGenerator.createSpookyVideo(imagePath, style, intensity, duration);

        if (result.success) {
            console.log('✅ Video generation successful');
            res.json({
                success: true,
                videoUrl: result.videoUrl,
                style: style,
                intensity: intensity,
                duration: duration,
                message: `Spooky video created successfully! Duration: ${duration}s`
            });
        } else {
            console.log('❌ Video generation failed');
            throw new Error('Video generation failed');
        }

    } catch (error) {
        console.error('Error generating video:', error);
        res.status(500).json({ error: 'Failed to generate video: ' + error.message });
    }
});

// Generate GIF preview
app.post('/api/generate-gif', upload.single('image'), async (req, res) => {
    try {
        console.log('🎞️ GIF generation endpoint hit');
        console.log('Request body:', req.body);
        console.log('Request file:', req.file);
        
        if (!req.file) {
            console.log('❌ No file provided');
            return res.status(400).json({ error: 'No image file provided' });
        }

        const imagePath = req.file.path;
        const style = req.body.style || 'haunted';
        const intensity = parseInt(req.body.intensity) || 7;
        const duration = parseInt(req.body.duration) || 3;

        console.log(`🎞️ Generating GIF preview: ${style} style, intensity ${intensity}`);

        // Generate the GIF preview
        const result = await videoGenerator.createGIFPreview(imagePath, style, intensity, duration);

        if (result.success) {
            console.log('✅ GIF generation successful');
            res.json({
                success: true,
                gifUrl: result.gifUrl,
                style: style,
                intensity: intensity,
                message: 'GIF preview created successfully!'
            });
        } else {
            console.log('❌ GIF generation failed');
            throw new Error('GIF generation failed');
        }

    } catch (error) {
        console.error('Error generating GIF:', error);
        res.status(500).json({ error: 'Failed to generate GIF: ' + error.message });
    }
});

// Get list of generated videos
app.get('/api/videos', (req, res) => {
    try {
        const videos = videoGenerator.getVideoList();
        res.json(videos);
    } catch (error) {
        console.error('Error reading videos:', error);
        res.status(500).json({ error: 'Failed to read videos' });
    }
});

// Serve uploaded images and videos
app.use('/uploads', express.static(uploadsDir));
app.use('/videos', express.static(videosDir));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`🎬 Spooky Video Generator ready!`);
});
