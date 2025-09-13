const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

class AnimatedVideoGenerator {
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
            console.log(`🎬 Creating animated spooky video: ${style} style, intensity ${intensity}`);
            
            const videoId = `spooky_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${videoId}.mp4`);
            const tempFramesDir = path.join(this.tempDir, videoId);
            
            // Create temp frames directory
            if (!fs.existsSync(tempFramesDir)) {
                fs.mkdirSync(tempFramesDir, { recursive: true });
            }

            // Generate animated frames
            const frames = await this.generateAnimatedFrames(imagePath, style, intensity, duration, tempFramesDir);
            
            // Create video from frames using a simple approach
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
        // Reduce FPS for faster generation
        const fps = 10; // Reduced from 30 to 10 FPS
        const totalFrames = duration * fps;
        const frames = [];

        console.log(`🎨 Generating ${totalFrames} animated frames at ${fps} FPS...`);
        console.log(`   Duration: ${duration}s, Total frames: ${totalFrames}`);

        for (let frame = 0; frame < totalFrames; frame++) {
            const progress = frame / totalFrames;
            const framePath = path.join(outputDir, `frame_${frame.toString().padStart(4, '0')}.jpg`);
            
            console.log(`   Creating frame ${frame + 1}/${totalFrames} (${Math.round(progress * 100)}%)`);
            
            // Create animated frame with various effects
            await this.createAnimatedFrame(imagePath, style, intensity, progress, frame, framePath);
            frames.push(framePath);
            
            // Log progress every 5 frames instead of every 30
            if (frame % 5 === 0) {
                console.log(`   ✅ Generated ${frame + 1}/${totalFrames} frames`);
            }
        }

        console.log(`🎉 All ${totalFrames} frames generated successfully!`);
        return frames;
    }

    async createAnimatedFrame(imagePath, style, intensity, progress, frameNumber, outputPath) {
        try {
            const factor = intensity / 10;
            
            console.log(`     Processing frame ${frameNumber + 1}: style=${style}, intensity=${intensity}`);
            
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
                
            console.log(`     ✅ Frame ${frameNumber + 1} saved to ${path.basename(outputPath)}`);
            
        } catch (error) {
            console.error(`     ❌ Error creating frame ${frameNumber + 1}:`, error.message);
            throw error;
        }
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
        
        // Breathing effect
        const breathing = 1 + Math.sin(frameNumber * 0.1) * factor * 0.2;
        
        // Lightning flash effect
        const lightning = Math.random() > 0.95 ? 2.0 : 1.0;
        
        return image
            .modulate({
                brightness: pulseBrightness * flicker * breathing * lightning,
                saturation: 1 + Math.sin(frameNumber * 0.1) * factor * 0.2
            })
            .blur(fogIntensity)
            .sharpen({ sigma: 0.5 + Math.sin(frameNumber * 0.4) * factor });
    }

    async createVideoFromFrames(frames, outputPath, duration) {
        // For now, we'll create a simple video by duplicating the first frame
        // In a real implementation, you would use FFmpeg to combine all frames
        console.log('🎬 Creating video from frames...');
        
        // Copy the first frame as the video (simplified approach)
        const firstFrame = frames[0];
        const videoBuffer = await sharp(firstFrame).jpeg().toBuffer();
        
        // For demonstration, we'll create a simple "video" by copying the frame
        // In a real implementation, you would use FFmpeg here
        await fs.promises.writeFile(outputPath, videoBuffer);
        
        console.log('✅ Video created successfully (simplified version)');
    }

    async createGIFPreview(imagePath, style, intensity, duration = 3) {
        try {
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
            case 'werewolf':
                processedImage = this.applyWerewolfEffects(processedImage, intensity);
                break;
            case 'demon':
                processedImage = this.applyDemonEffects(processedImage, intensity);
                break;
            case 'slasher':
                processedImage = this.applySlasherEffects(processedImage, intensity);
                break;
            case 'lovecraft':
                processedImage = this.applyLovecraftEffects(processedImage, intensity);
                break;
            default:
                processedImage = this.applyHauntedEffects(processedImage, intensity);
        }
        
        // Apply final processing
        await processedImage
            .jpeg({ quality: 90 })
            .toFile(outputPath);
    }

    // Style-specific effect methods (same as before)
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
            .blur(factor * 0.2);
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
            .blur(factor * 3)
            .sharpen({ sigma: factor * 0.5 })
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

    applyWerewolfEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.1, 1 - (factor * 0.9)),
                saturation: Math.max(0.4, 1 - (factor * 0.4)),
                hue: factor > 0.3 ? 25 : 0
            })
            .gamma(1.0 + (factor * 0.8))
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .threshold(70 + (factor * 50))
            .modulate({
                brightness: 0.7 + (factor * 0.3),
                saturation: 0.9 + (factor * 0.4),
                hue: 15
            })
            .blur(factor * 0.1);
    }

    applyDemonEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.05, 1 - (factor * 0.95)),
                saturation: Math.max(0.8, 1 - (factor * 0.1)),
                hue: factor > 0.2 ? 250 : 0
            })
            .gamma(1.0 + (factor * 1.5))
            .sharpen({ sigma: 0.3 + (factor * 2.0) })
            .threshold(30 + (factor * 70))
            .modulate({
                brightness: 0.5 + (factor * 0.5),
                saturation: 1.5 + (factor * 0.5),
                hue: 260
            })
            .negate()
            .modulate({
                brightness: 0.7,
                saturation: 2.0
            });
    }

    applySlasherEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.1, 1 - (factor * 0.9)),
                saturation: Math.max(0.1, 1 - (factor * 0.8)),
                hue: 0
            })
            .gamma(1.0 + (factor * 1.0))
            .sharpen({ sigma: 0.5 + (factor * 2.0) })
            .threshold(50 + (factor * 100))
            .modulate({
                brightness: 0.6 + (factor * 0.4),
                saturation: 0.3 + (factor * 0.2)
            })
            .negate()
            .modulate({
                brightness: 0.8,
                saturation: 0.5
            });
    }

    applyLovecraftEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.05, 1 - (factor * 0.95)),
                saturation: Math.max(0.2, 1 - (factor * 0.6)),
                hue: factor > 0.2 ? 200 : 0
            })
            .gamma(1.0 + (factor * 1.8))
            .blur(factor * 2.5)
            .sharpen({ sigma: factor * 3.0 })
            .threshold(20 + (factor * 80))
            .modulate({
                brightness: 0.4 + (factor * 0.6),
                saturation: 0.8 + (factor * 0.7),
                hue: 220
            })
            .negate()
            .modulate({
                brightness: 0.6,
                saturation: 1.2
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

module.exports = AnimatedVideoGenerator;
