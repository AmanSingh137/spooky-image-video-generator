const FastVideoGenerator = require('./fast-video-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testNoFFmpeg() {
    console.log('🎬 Testing Video Generation Without FFmpeg...\n');

    try {
        const videoGenerator = new FastVideoGenerator();

        // Create a test image
        const testImagePath = path.join(__dirname, 'test-no-ffmpeg.jpg');
        
        await sharp({
            create: {
                width: 400,
                height: 300,
                channels: 3,
                background: { r: 100, g: 150, b: 200 }
            }
        })
        .jpeg()
        .toFile(testImagePath);

        console.log('✅ Created test image');

        // Test video generation
        console.log('🎬 Testing video generation without FFmpeg...');
        const startTime = Date.now();
        
        const videoResult = await videoGenerator.createSpookyVideo(testImagePath, 'haunted', 8, 5);

        const endTime = Date.now();
        const duration = (endTime - startTime) / 1000;

        if (videoResult.success) {
            console.log(`✅ Video generation successful in ${duration.toFixed(2)}s!`);
            console.log(`   Video URL: ${videoResult.videoUrl}`);
            console.log(`   Video Path: ${videoResult.videoPath}`);
            
            if (fs.existsSync(videoResult.videoPath)) {
                const stats = fs.statSync(videoResult.videoPath);
                console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
                console.log(`   File extension: ${path.extname(videoResult.videoPath)}`);
                
                // Check if it's a valid image file
                if (stats.size > 1000) { // More than 1KB
                    console.log('   ✅ File appears to be a valid image');
                } else {
                    console.log('   ⚠️  File might be too small');
                }
            } else {
                console.log('   ❌ Video file not found');
            }
        } else {
            console.log('❌ Video generation failed');
        }

        // Test GIF generation
        console.log('\n🎞️ Testing GIF generation...');
        const gifResult = await videoGenerator.createGIFPreview(testImagePath, 'zombie', 7, 3);
        
        if (gifResult.success) {
            console.log(`✅ GIF generation successful!`);
            console.log(`   GIF URL: ${gifResult.gifUrl}`);
        } else {
            console.log('❌ GIF generation failed');
        }

        console.log('\n🎉 No-FFmpeg test completed!');
        console.log(`Total time: ${duration.toFixed(2)}s`);
        console.log('\nThe new approach:');
        console.log('- Creates composite animated images instead of videos');
        console.log('- No FFmpeg dependency required');
        console.log('- Still provides dramatic horror effects');
        console.log('- Files are playable as images in browsers');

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
testNoFFmpeg().catch(console.error);
