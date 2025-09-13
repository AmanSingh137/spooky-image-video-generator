const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

class AIImageTransformer {
    constructor() {
        this.huggingFaceApiKey = process.env.HUGGING_FACE_API_KEY;
        this.huggingFaceApiUrl = 'https://api-inference.huggingface.co/models';
    }

    async transformImage(imagePath, style, intensity) {
        try {
            // For now, we'll use the enhanced placeholder transformation
            // In a real implementation, you would call Hugging Face API here
            console.log(`Transforming image with style: ${style}, intensity: ${intensity}`);
            
            // Try to use Hugging Face API if available, otherwise fall back to enhanced processing
            if (this.huggingFaceApiKey) {
                try {
                    return await this.transformWithHuggingFace(imagePath, style, intensity);
                } catch (error) {
                    console.log('Hugging Face API failed, using enhanced processing:', error.message);
                    return await this.createEnhancedTransformation(imagePath, style, intensity);
                }
            } else {
                return await this.createEnhancedTransformation(imagePath, style, intensity);
            }

        } catch (error) {
            console.error('AI transformation error:', error);
            throw new Error('Failed to transform image with AI');
        }
    }

    async transformWithHuggingFace(imagePath, style, intensity) {
        // This is a placeholder for Hugging Face integration
        // You would use models like:
        // - runwayml/stable-diffusion-v1-5
        // - CompVis/stable-diffusion-v1-4
        // - prompthero/openjourney
        
        const imageBuffer = await fs.promises.readFile(imagePath);
        const base64Image = imageBuffer.toString('base64');
        
        const prompt = this.createTransformationPrompt(style, intensity);
        
        const response = await axios.post(
            `${this.huggingFaceApiUrl}/runwayml/stable-diffusion-v1-5`,
            {
                inputs: prompt,
                parameters: {
                    num_inference_steps: 20,
                    guidance_scale: 7.5
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${this.huggingFaceApiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Process the response and save the generated image
        const outputPath = imagePath.replace(/(\.[^.]+)$/, `_spooky_${style}_${intensity}$1`);
        await fs.promises.writeFile(outputPath, response.data);

        return {
            success: true,
            originalPath: imagePath,
            transformedPath: outputPath,
            style: style,
            intensity: intensity
        };
    }

    createTransformationPrompt(style, intensity) {
        const stylePrompts = {
            haunted: "Transform this image into a haunted house scene with ghostly figures, broken windows, overgrown vegetation, and an eerie atmosphere.",
            zombie: "Convert this image into a post-apocalyptic zombie wasteland with abandoned buildings, debris, and a desolate, dangerous feeling.",
            ghost: "Add ghostly apparitions, floating spirits, and supernatural elements to create a paranormal atmosphere.",
            vampire: "Transform this into a gothic vampire setting with dark, moody lighting, gothic architecture, and mysterious shadows.",
            werewolf: "Create a werewolf territory with dense forests, full moon lighting, and primal, wild elements.",
            demon: "Add demonic symbols, hellish landscapes, and infernal elements to create a demonic realm.",
            slasher: "Transform into a slasher horror scene with dark, foreboding atmosphere and menacing shadows.",
            lovecraft: "Create a Lovecraftian horror scene with otherworldly elements, tentacles, and cosmic dread."
        };

        const intensityModifiers = {
            1: "very subtle, barely noticeable",
            2: "subtle and atmospheric",
            3: "moderately spooky",
            4: "noticeably creepy",
            5: "quite frightening",
            6: "very scary",
            7: "terrifying",
            8: "extremely horrifying",
            9: "absolutely terrifying",
            10: "nightmare-inducing"
        };

        const basePrompt = stylePrompts[style] || stylePrompts.haunted;
        const intensity1 = intensityModifiers[intensity] || intensityModifiers[7];

        return `Transform this image into a spooky horror version. Style: ${basePrompt}. Make it ${intensity1}. Add dark, moody lighting, shadows, and horror elements while maintaining the original composition and recognizable features.`;
    }

    async createEnhancedTransformation(imagePath, style, intensity) {
        try {
            // Create a modified version of the original image with horror effects
            const outputPath = imagePath.replace(/(\.[^.]+)$/, `_spooky_${style}_${intensity}$1`);
            
            // Get image metadata
            const metadata = await sharp(imagePath).metadata();
            const { width, height } = metadata;
            
            // Apply style-specific transformations directly
            let processedImage = sharp(imagePath);
            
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

            return {
                success: true,
                originalPath: imagePath,
                transformedPath: outputPath,
                style: style,
                intensity: intensity
            };

        } catch (error) {
            console.error('Enhanced transformation error:', error);
            throw new Error('Failed to create transformed image');
        }
    }

    applyHauntedEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.1, 1 - (factor * 0.9)),
                saturation: Math.max(0.2, 1 - (factor * 0.6)),
                hue: factor > 0.3 ? 20 : 0 // Orange/sepia tint
            })
            .gamma(1.0 + (factor * 0.8)) // Higher gamma for more contrast
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .blur(factor * 0.3)
            .threshold(80 + (factor * 40)) // Add threshold for dramatic effect
            .negate() // Invert colors for spooky effect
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
                hue: factor > 0.2 ? 45 : 0 // Sickly green tint
            })
            .gamma(1.0 + (factor * 1.0)) // Higher gamma
            .sharpen({ sigma: 0.3 + (factor * 1.2) })
            .threshold(60 + (factor * 60)) // Lower threshold for more dramatic effect
            .modulate({
                brightness: 0.7 + (factor * 0.3),
                saturation: 0.8 + (factor * 0.2),
                hue: 30 // Add more green
            })
            .blur(factor * 0.2); // Slight blur for decay effect
    }

    applyGhostEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.6, 1 - (factor * 0.4)),
                saturation: Math.max(0.05, 1 - (factor * 0.9)),
                hue: 0
            })
            .gamma(1.0 + (factor * 0.6)) // Higher gamma
            .blur(factor * 3) // More blur for ethereal effect
            .sharpen({ sigma: factor * 0.5 })
            .threshold(100 + (factor * 50)) // Add threshold
            .modulate({
                brightness: 0.8 + (factor * 0.2),
                saturation: 0.1 + (factor * 0.1)
            })
            .negate() // Invert for ghostly effect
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
                hue: factor > 0.2 ? 320 : 0 // Deep red tint
            })
            .gamma(1.0 + (factor * 1.2)) // Much higher gamma
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .threshold(40 + (factor * 80)) // Very low threshold
            .modulate({
                brightness: 0.6 + (factor * 0.4),
                saturation: 1.2 + (factor * 0.3),
                hue: 350 // Deep crimson
            })
            .negate() // Invert for dramatic effect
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
                hue: factor > 0.3 ? 25 : 0 // Earthy brown tint
            })
            .gamma(1.0 + (factor * 0.8)) // Higher gamma
            .sharpen({ sigma: 0.5 + (factor * 1.5) })
            .threshold(70 + (factor * 50)) // Add threshold
            .modulate({
                brightness: 0.7 + (factor * 0.3),
                saturation: 0.9 + (factor * 0.4),
                hue: 15 // More brown
            })
            .blur(factor * 0.1); // Slight blur for wild effect
    }

    applyDemonEffects(image, intensity) {
        const factor = intensity / 10;
        return image
            .modulate({
                brightness: Math.max(0.05, 1 - (factor * 0.95)),
                saturation: Math.max(0.8, 1 - (factor * 0.1)),
                hue: factor > 0.2 ? 250 : 0 // Deep blue tint
            })
            .gamma(1.0 + (factor * 1.5)) // Very high gamma
            .sharpen({ sigma: 0.3 + (factor * 2.0) })
            .threshold(30 + (factor * 70)) // Very low threshold
            .modulate({
                brightness: 0.5 + (factor * 0.5),
                saturation: 1.5 + (factor * 0.5),
                hue: 260 // Deep purple-blue
            })
            .negate() // Invert for demonic effect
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
            .gamma(1.0 + (factor * 1.0)) // High gamma
            .sharpen({ sigma: 0.5 + (factor * 2.0) })
            .threshold(50 + (factor * 100)) // Lower threshold
            .modulate({
                brightness: 0.6 + (factor * 0.4),
                saturation: 0.3 + (factor * 0.2)
            })
            .negate() // Invert for horror effect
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
                hue: factor > 0.2 ? 200 : 0 // Deep cyan tint
            })
            .gamma(1.0 + (factor * 1.8)) // Very high gamma
            .blur(factor * 2.5) // Heavy blur
            .sharpen({ sigma: factor * 3.0 }) // Heavy sharpening
            .threshold(20 + (factor * 80)) // Very low threshold
            .modulate({
                brightness: 0.4 + (factor * 0.6),
                saturation: 0.8 + (factor * 0.7),
                hue: 220 // Deep blue-green
            })
            .negate() // Invert for cosmic horror
            .modulate({
                brightness: 0.6,
                saturation: 1.2
            });
    }

    // Method to integrate with actual AI image generation services
    async transformWithDALLE(imagePath, style, intensity) {
        // This would integrate with DALL-E or similar image generation models
        // For now, it's a placeholder for future implementation
        console.log('DALL-E integration not implemented yet');
        return this.createPlaceholderTransformation(imagePath, style, intensity);
    }

    // Method to integrate with other AI services like Replicate, Hugging Face, etc.
    async transformWithExternalAPI(imagePath, style, intensity) {
        // This would integrate with external AI services
        // For now, it's a placeholder for future implementation
        console.log('External API integration not implemented yet');
        return this.createPlaceholderTransformation(imagePath, style, intensity);
    }
}

module.exports = AIImageTransformer;
