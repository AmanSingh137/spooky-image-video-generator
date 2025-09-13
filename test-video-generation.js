const AnimatedVideoGenerator = require('./animated-video-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testVideoGeneration() {
    console.log('🎬 Testing Animated Video Generation...\n');

    try {
        const videoGenerator = new AnimatedVideoGenerator();

        // Create a test image
        const testImagePath = path.join(__dirname, 'test-landscape.jpg');
        
        // Create a more interesting test image
        await sharp({
            create: {
                width: 400,
                height: 300,
                channels: 3,
                background: { r: 120, g: 180, b: 220 }
            }
        })
        .composite([
            {
                input: Buffer.from(`
                    <svg width="400" height="300">
                        <defs>
                            <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#87CEEB;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#4682B4;stop-opacity:1" />
                            </linearGradient>
                            <linearGradient id="ground" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#8FBC8F;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#556B2F;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        <rect width="400" height="200" fill="url(#sky)"/>
                        <rect y="200" width="400" height="100" fill="url(#ground)"/>
                        <circle cx="100" cy="80" r="30" fill="#FFD700" opacity="0.8"/>
                        <rect x="150" y="150" width="60" height="80" fill="#8B4513"/>
                        <rect x="160" y="130" width="40" height="40" fill="#654321"/>
                        <polygon points="200,100 220,80 240,100 220,120" fill="#228B22"/>
                    </svg>
                `),
                top: 0,
                left: 0
            }
        ])
        .jpeg()
        .toFile(testImagePath);

        console.log('✅ Created test landscape image');

        // Test video generation
        console.log('🎬 Testing video generation...');
        const videoResult = await videoGenerator.createSpookyVideo(testImagePath, 'haunted', 8, 5);

        if (videoResult.success) {
            console.log('✅ Video generation successful!');
            console.log(`   Video URL: ${videoResult.videoUrl}`);
            console.log(`   Style: ${videoResult.style}`);
            console.log(`   Intensity: ${videoResult.intensity}`);
            console.log(`   Duration: ${videoResult.duration}s`);
            
            if (fs.existsSync(videoResult.videoPath)) {
                const stats = fs.statSync(videoResult.videoPath);
                console.log(`   File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
            }
        } else {
            console.log('❌ Video generation failed');
        }

        // Test GIF generation
        console.log('\n🎞️ Testing GIF generation...');
        const gifResult = await videoGenerator.createGIFPreview(testImagePath, 'zombie', 7, 3);

        if (gifResult.success) {
            console.log('✅ GIF generation successful!');
            console.log(`   GIF URL: ${gifResult.gifUrl}`);
            
            if (fs.existsSync(gifResult.gifPath)) {
                const stats = fs.statSync(gifResult.gifPath);
                console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
            }
        } else {
            console.log('❌ GIF generation failed');
        }

        console.log('\n🎉 Video generation test completed!');
        console.log('\nThe app now creates animated spooky videos with:');
        console.log('- Camera shake effects');
        console.log('- Pulsing brightness');
        console.log('- Flickering effects');
        console.log('- Fog/mist effects');
        console.log('- Breathing effects');
        console.log('- Lightning flashes');
        console.log('\nTo test the full application:');
        console.log('1. Run: npm start');
        console.log('2. Open http://localhost:3000');
        console.log('3. Upload an image and create spooky videos!');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Stack trace:', error.stack);
    } finally {
        // Clean up test files
        try {
            const files = fs.readdirSync(__dirname).filter(f => f.startsWith('test') && f.endsWith('.jpg'));
            files.forEach(file => {
                fs.unlinkSync(path.join(__dirname, file));
            });
            console.log('\n🧹 Cleaned up test files');
        } catch (cleanupError) {
            console.log('⚠️  Could not clean up test files:', cleanupError.message);
        }
    }
}

// Run the test
testVideoGeneration().catch(console.error);