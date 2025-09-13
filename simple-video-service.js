const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

class SimpleSpookyVideoGenerator {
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
            console.log(`🎬 Creating spooky image: ${style} style, intensity ${intensity}`);
            
            const videoId = `spooky_${style}_${intensity}_${Date.now()}`;
            const outputPath = path.join(this.outputDir, `${videoId}.jpg`);
            
            // Create enhanced spooky image
            await this.createEnhancedSpookyImage(imagePath, style, intensity, outputPath);
            
            return {
                success: true,
                videoPath: outputPath,
                videoUrl: `/videos/${path.basename(outputPath)}`,
                style: style,
                intensity: intensity,
                duration: duration
            };

        } catch (error) {
            console.error('Image generation error:', error);
            throw new Error('Failed to create spooky image');
        }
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

    // Get list of generated videos/images
    getVideoList() {
        try {
            const files = fs.readdirSync(this.outputDir);
            return files
                .filter(file => file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png'))
                .map(file => ({
                    filename: file,
                    url: `/videos/${file}`,
                    type: 'image',
                    createdDate: fs.statSync(path.join(this.outputDir, file)).mtime
                }));
        } catch (error) {
            console.error('Error reading video list:', error);
            return [];
        }
    }
}

module.exports = SimpleSpookyVideoGenerator;
