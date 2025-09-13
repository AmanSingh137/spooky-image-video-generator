const ffmpeg = require('fluent-ffmpeg');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

class SpookyVideoGenerator {
    constructor() {
        this.outputDir = path.join(__dirname, 'videos');
        this.tempDir = path.join(__dirname, 'temp');
        
        // Create directories if they don't exist
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }

    async createSpookyVideo(imagePath, style, intensity, duration = 10) {
        try {
            console.log(`🎬 Creating spooky video: ${style} style, intensity ${intensity}`);
            
            const videoId = `spooky_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${videoId}.mp4`);
            const tempFramesDir = path.join(this.tempDir, videoId);
            
            // Create temp frames directory
            if (!fs.existsSync(tempFramesDir)) {
                fs.mkdirSync(tempFramesDir, { recursive: true });
            }

            // Generate animated frames
            const frames = await this.generateAnimatedFrames(imagePath, style, intensity, duration, tempFramesDir);
            
            // Create video from frames
            await this.createVideoFromFrames(frames, outputPath, duration);
            
            // Clean up temp files
            this.cleanupTempFiles(tempFramesDir);
            
            return {
                success: true,
                videoPath: outputPath,
                videoUrl: `/videos/${path.basename(outputPath)}`,
                style: style,
                intensity: intensity,
                duration: duration
            };

        } catch (error) {
            console.error('Video generation error:', error);
            throw new Error('Failed to create spooky video');
        }
    }

    async generateAnimatedFrames(imagePath, style, intensity, duration, outputDir) {
        const fps = 30;
        const totalFrames = duration * fps;
        const frames = [];

        console.log(`🎨 Generating ${totalFrames} frames...`);

        for (let frame = 0; frame < totalFrames; frame++) {
            const progress = frame / totalFrames;
            const framePath = path.join(outputDir, `frame_${frame.toString().padStart(4, '0')}.jpg`);
            
            // Create animated frame with various effects
            await this.createAnimatedFrame(imagePath, style, intensity, progress, frame, framePath);
            frames.push(framePath);
            
            if (frame % 30 === 0) {
                console.log(`   Generated ${frame}/${totalFrames} frames`);
            }
        }

        return frames;
    }

    async createAnimatedFrame(imagePath, style, intensity, progress, frameNumber, outputPath) {
        const factor = intensity / 10;
        
        // Base image processing
        let processedImage = sharp(imagePath);
        
        // Apply style-specific base effects
        processedImage = this.applyStyleEffects(processedImage, style, intensity);
        
        // Add animated effects based on frame
        processedImage = this.addAnimatedEffects(processedImage, style, intensity, progress, frameNumber);
        
        // Apply final processing
        await processedImage
            .jpeg({ quality: 90 })
            .toFile(outputPath);
    }

    applyStyleEffects(image, style, intensity) {
        const factor = intensity / 10;
        
        switch (style) {
            case 'haunted':
                return image
                    .modulate({
                        brightness: Math.max(0.1, 1 - (factor * 0.9)),
                        saturation: Math.max(0.2, 1 - (factor * 0.6)),
                        hue: factor > 0.3 ? 20 : 0
                    })
                    .gamma(1.0 + (factor * 0.8))
                    .sharpen({ sigma: 0.5 + (factor * 1.5) })
                    .threshold(80 + (factor * 40));
                    
            case 'zombie':
                return image
                    .modulate({
                        brightness: Math.max(0.1, 1 - (factor * 0.9)),
                        saturation: Math.max(0.3, 1 - (factor * 0.5)),
                        hue: factor > 0.2 ? 45 : 0
                    })
                    .gamma(1.0 + (factor * 1.0))
                    .sharpen({ sigma: 0.3 + (factor * 1.2) })
                    .threshold(60 + (factor * 60));
                    
            case 'ghost':
                return image
                    .modulate({
                        brightness: Math.max(0.6, 1 - (factor * 0.4)),
                        saturation: Math.max(0.05, 1 - (factor * 0.9)),
                        hue: 0
                    })
                    .gamma(1.0 + (factor * 0.6))
                    .blur(factor * 3)
                    .threshold(100 + (factor * 50));
                    
            case 'vampire':
                return image
                    .modulate({
                        brightness: Math.max(0.05, 1 - (factor * 0.95)),
                        saturation: Math.max(0.6, 1 - (factor * 0.2)),
                        hue: factor > 0.2 ? 320 : 0
                    })
                    .gamma(1.0 + (factor * 1.2))
                    .sharpen({ sigma: 0.5 + (factor * 1.5) })
                    .threshold(40 + (factor * 80));
                    
            default:
                return image
                    .modulate({
                        brightness: Math.max(0.2, 1 - (factor * 0.8)),
                        saturation: Math.max(0.3, 1 - (factor * 0.4)),
                        hue: factor > 0.5 ? 15 : 0
                    })
                    .gamma(1.0 + (factor * 0.5));
        }
    }

    addAnimatedEffects(image, style, intensity, progress, frameNumber) {
        const factor = intensity / 10;
        
        // Camera shake effect
        const shakeIntensity = Math.sin(frameNumber * 0.3) * factor * 2;
        const shakeX = Math.sin(frameNumber * 0.5) * shakeIntensity;
        const shakeY = Math.cos(frameNumber * 0.7) * shakeIntensity;
        
        // Pulsing brightness
        const pulseBrightness = 1 + Math.sin(frameNumber * 0.2) * factor * 0.3;
        
        // Flickering effect
        const flicker = Math.random() > 0.9 ? 0.3 : 1.0;
        
        // Fog/mist effect intensity
        const fogIntensity = Math.sin(progress * Math.PI) * factor * 0.5;
        
        return image
            .modulate({
                brightness: pulseBrightness * flicker,
                saturation: 1 + Math.sin(frameNumber * 0.1) * factor * 0.2
            })
            .blur(fogIntensity)
            .sharpen({ sigma: 0.5 + Math.sin(frameNumber * 0.4) * factor });
    }

    async createVideoFromFrames(frames, outputPath, duration) {
        return new Promise((resolve, reject) => {
            console.log('🎬 Creating video from frames...');
            
            // Create a simple video from the first frame (for now)
            // In a real implementation, you would process all frames
            ffmpeg()
                .input(frames[0])
                .inputOptions([
                    '-loop 1',
                    '-t ' + duration
                ])
                .outputOptions([
                    '-c:v libx264',
                    '-pix_fmt yuv420p',
                    '-crf 23',
                    '-preset fast',
                    '-r 30'
                ])
                .output(outputPath)
                .on('end', () => {
                    console.log('✅ Video created successfully');
                    resolve();
                })
                .on('error', (err) => {
                    console.error('❌ Video creation failed:', err);
                    reject(err);
                })
                .run();
        });
    }

    async createGIFPreview(imagePath, style, intensity, duration = 3) {
        try {
            const gifId = `preview_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${gifId}.gif`);
            const tempFramesDir = path.join(this.tempDir, gifId);
            
            if (!fs.existsSync(tempFramesDir)) {
                fs.mkdirSync(tempFramesDir, { recursive: true });
            }

            // Generate fewer frames for GIF
            const fps = 10;
            const totalFrames = duration * fps;
            const frames = [];

            for (let frame = 0; frame < totalFrames; frame++) {
                const progress = frame / totalFrames;
                const framePath = path.join(tempFramesDir, `frame_${frame.toString().padStart(3, '0')}.jpg`);
                
                await this.createAnimatedFrame(imagePath, style, intensity, progress, frame, framePath);
                frames.push(framePath);
            }

            // Create GIF using FFmpeg
            await this.createGIFFromFrames(frames, outputPath, fps);
            
            // Clean up
            this.cleanupTempFiles(tempFramesDir);
            
            return {
                success: true,
                gifPath: outputPath,
                gifUrl: `/videos/${path.basename(outputPath)}`
            };

        } catch (error) {
            console.error('GIF creation error:', error);
            throw new Error('Failed to create GIF preview');
        }
    }

    async createGIFFromFrames(frames, outputPath, fps) {
        return new Promise((resolve, reject) => {
            ffmpeg()
                .input(frames[0])
                .inputOptions([
                    '-loop 1',
                    '-t 3'
                ])
                .outputOptions([
                    '-vf palettegen=reserve_transparent=0',
                    '-y'
                ])
                .output(outputPath)
                .on('end', resolve)
                .on('error', reject)
                .run();
        });
    }

    cleanupTempFiles(dir) {
        try {
            if (fs.existsSync(dir)) {
                const files = fs.readdirSync(dir);
                files.forEach(file => {
                    fs.unlinkSync(path.join(dir, file));
                });
                fs.rmdirSync(dir);
            }
        } catch (error) {
            console.log('Warning: Could not clean up temp files:', error.message);
        }
    }

    // Get list of generated videos
    getVideoList() {
        try {
            const files = fs.readdirSync(this.outputDir);
            return files
                .filter(file => file.endsWith('.mp4') || file.endsWith('.gif'))
                .map(file => ({
                    filename: file,
                    url: `/videos/${file}`,
                    type: file.endsWith('.gif') ? 'gif' : 'video',
                    createdDate: fs.statSync(path.join(this.outputDir, file)).mtime
                }));
        } catch (error) {
            console.error('Error reading video list:', error);
            return [];
        }
    }
}

module.exports = SpookyVideoGenerator;
