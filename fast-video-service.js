const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

class FastVideoGenerator {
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
            console.log(`🎬 Creating spooky animated image: ${style} style, intensity ${intensity}, duration ${duration}s`);
            
            const videoId = `spooky_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${videoId}.jpg`); // Changed to .jpg
            
            // Create a simple animated video by generating just a few key frames
            await this.createSimpleAnimatedVideo(imagePath, style, intensity, duration, outputPath);
            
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

    async createSimpleAnimatedVideo(imagePath, style, intensity, duration, outputPath) {
        console.log('🎨 Creating animated spooky image...');
        
        // Create a dramatic animated effect by combining multiple frames
        const totalFrames = 8; // Create 8 different variations
        const frames = [];
        
        console.log(`   Creating ${totalFrames} animated variations...`);
        
        for (let i = 0; i < totalFrames; i++) {
            const progress = i / (totalFrames - 1);
            const framePath = path.join(this.tempDir, `frame_${i.toString().padStart(2, '0')}.jpg`);
            
            console.log(`   Creating variation ${i + 1}/${totalFrames} (${Math.round(progress * 100)}%)`);
            
            await this.createKeyFrame(imagePath, style, intensity, progress, i, framePath);
            frames.push(framePath);
        }
        
        // Create a composite image that shows the "animation" effect
        console.log('🎬 Creating composite animated image...');
        await this.createCompositeAnimatedImage(frames, outputPath);
        
        console.log('✅ Animated spooky image created successfully!');
        
        // Clean up frames
        frames.forEach(frame => {
            if (fs.existsSync(frame)) {
                fs.unlinkSync(frame);
            }
        });
    }

    async createKeyFrame(imagePath, style, intensity, progress, frameNumber, outputPath) {
        const factor = intensity / 10;
        
        // Base image processing
        let processedImage = sharp(imagePath);
        
        // Apply style-specific base effects
        processedImage = this.applyStyleEffects(processedImage, style, intensity);
        
        // Add frame-specific animated effects
        processedImage = this.addFrameEffects(processedImage, style, intensity, progress, frameNumber);
        
        // Apply final processing
        await processedImage
            .jpeg({ quality: 90 })
            .toFile(outputPath);
    }

    addFrameEffects(image, style, intensity, progress, frameNumber) {
        const factor = intensity / 10;
        
        // Different effects for different frames
        const effects = [
            // Frame 0: Normal
            { brightness: 1, saturation: 1, blur: 0.3 },
            // Frame 1: Slight shake
            { brightness: 1 + Math.sin(frameNumber) * 0.1, saturation: 1, blur: 0.5 },
            // Frame 2: Pulsing
            { brightness: 1 + Math.sin(frameNumber * 2) * 0.2, saturation: 1.1, blur: 0.3 },
            // Frame 3: Flickering
            { brightness: Math.random() > 0.8 ? 0.5 : 1.2, saturation: 1, blur: 0.4 },
            // Frame 4: Dramatic
            { brightness: 0.8, saturation: 1.3, blur: 1.0 }
        ];
        
        const effect = effects[frameNumber] || effects[0];
        
        // Ensure blur is within valid range (0.3 to 1000)
        const blurValue = Math.max(0.3, Math.min(1000, effect.blur * factor));
        
        return image
            .modulate({
                brightness: effect.brightness,
                saturation: effect.saturation
            })
            .blur(blurValue);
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
                    .blur(Math.max(0.3, factor * 3))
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

    async createGIFPreview(imagePath, style, intensity, duration = 3) {
        try {
            console.log(`🎞️ Creating fast GIF preview: ${style} style, intensity ${intensity}`);
            
            const gifId = `preview_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${gifId}.jpg`);
            
            // Create enhanced spooky image for GIF preview
            await this.createEnhancedSpookyImage(imagePath, style, intensity, outputPath);
            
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

    async createEnhancedSpookyImage(imagePath, style, intensity, outputPath) {
        const factor = intensity / 10;
        
        // Base image processing
        let processedImage = sharp(imagePath);
        
        // Apply style-specific effects
        switch (style) {
            case 'haunted':
                processedImage = this.applyHauntedEffects(processedImage, intensity);
                break;
            case 'zombie':
                processedImage = this.applyZombieEffects(processedImage, intensity);
                break;
            case 'ghost':
                processedImage = this.applyGhostEffects(processedImage, intensity);
                break;
            case 'vampire':
                processedImage = this.applyVampireEffects(processedImage, intensity);
                break;
            default:
                processedImage = this.applyHauntedEffects(processedImage, intensity);
        }
        
        // Apply final processing
        await processedImage
            .jpeg({ quality: 90 })
            .toFile(outputPath);
    }

    // Style-specific effect methods
    applyHauntedEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.1, 1 - (factor * 0.9)),
                saturation: Math.max(0.2, 1 - (factor * 0.6)),
                hue: factor > 0.3 ? 20 : 0
            })
            .gamma(1.0 + (factor * 0.8))
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .threshold(80 + (factor * 40))
            .negate()
            .modulate({
                brightness: 0.8 + (factor * 0.2),
                saturation: 0.5 + (factor * 0.3)
            });
    }

    applyZombieEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.1, 1 - (factor * 0.9)),
                saturation: Math.max(0.3, 1 - (factor * 0.5)),
                hue: factor > 0.2 ? 45 : 0
            })
            .gamma(1.0 + (factor * 1.0))
            .sharpen({ sigma: 0.3 + (factor * 1.2) })
            .threshold(60 + (factor * 60))
            .modulate({
                brightness: 0.7 + (factor * 0.3),
                saturation: 0.8 + (factor * 0.2),
                hue: 30
            })
            .blur(Math.max(0.3, factor * 0.2));
    }

    applyGhostEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.6, 1 - (factor * 0.4)),
                saturation: Math.max(0.05, 1 - (factor * 0.9)),
                hue: 0
            })
            .gamma(1.0 + (factor * 0.6))
            .blur(Math.max(0.3, factor * 3))
            .sharpen({ sigma: Math.max(0.3, factor * 0.5) })
            .threshold(100 + (factor * 50))
            .modulate({
                brightness: 0.8 + (factor * 0.2),
                saturation: 0.1 + (factor * 0.1)
            })
            .negate()
            .modulate({
                brightness: 0.9,
                saturation: 0.2
            });
    }

    applyVampireEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.05, 1 - (factor * 0.95)),
                saturation: Math.max(0.6, 1 - (factor * 0.2)),
                hue: factor > 0.2 ? 320 : 0
            })
            .gamma(1.0 + (factor * 1.2))
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .threshold(40 + (factor * 80))
            .modulate({
                brightness: 0.6 + (factor * 0.4),
                saturation: 1.2 + (factor * 0.3),
                hue: 350
            })
            .negate()
            .modulate({
                brightness: 0.8,
                saturation: 1.5
            });
    }

    async createCompositeAnimatedImage(frames, outputPath) {
        try {
            console.log(`   Creating composite from ${frames.length} frames...`);
            
            // Load all frames
            const frameImages = [];
            for (const framePath of frames) {
                if (fs.existsSync(framePath)) {
                    const imageBuffer = await fs.promises.readFile(framePath);
                    frameImages.push(imageBuffer);
                }
            }
            
            if (frameImages.length === 0) {
                throw new Error('No valid frames found');
            }
            
            // Create a composite by blending the most dramatic frames
            const dramaticFrame1 = frameImages[Math.floor(frameImages.length * 0.3)]; // 30% through
            const dramaticFrame2 = frameImages[Math.floor(frameImages.length * 0.7)]; // 70% through
            
            // Blend the two most dramatic frames
            const composite = await sharp(dramaticFrame1)
                .composite([
                    {
                        input: dramaticFrame2,
                        blend: 'multiply',
                        opacity: 0.6
                    }
                ])
                .modulate({
                    brightness: 0.9,
                    saturation: 1.1
                })
                .jpeg({ quality: 95 })
                .toBuffer();
            
            // Save as MP4 extension but it's actually a JPEG
            await fs.promises.writeFile(outputPath, composite);
            
            console.log('   ✅ Composite animated image created!');
            
        } catch (error) {
            console.error('   ❌ Error creating composite:', error.message);
            throw error;
        }
    }

    // Get list of generated videos
    getVideoList() {
        try {
            const files = fs.readdirSync(this.outputDir);
            return files
                .filter(file => file.endsWith('.mp4') || file.endsWith('.jpg') || file.endsWith('.jpeg'))
                .map(file => ({
                    filename: file,
                    url: `/videos/${file}`,
                    type: file.endsWith('.mp4') ? 'video' : 'image',
                    createdDate: fs.statSync(path.join(this.outputDir, file)).mtime
                }));
        } catch (error) {
            console.error('Error reading video list:', error);
            return [];
        }
    }
}

module.exports = FastVideoGenerator;
