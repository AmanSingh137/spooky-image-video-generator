const FastVideoGenerator = require('./fast-video-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testFastVideo() {
    console.log('🎬 Testing Fast Video Generation...\n');

    try {
        const videoGenerator = new FastVideoGenerator();

        // Create a test image
        const testImagePath = path.join(__dirname, 'test-image.jpg');
        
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
        console.log('🎬 Testing fast video generation...');
        const startTime = Date.now();
        
        const videoResult = await videoGenerator.createSpookyVideo(testImagePath, 'haunted', 8, 5);

        const endTime = Date.now();
        const duration = (endTime - startTime) / 1000;

        if (videoResult.success) {
            console.log(`✅ Video generation successful in ${duration.toFixed(2)}s!`);
            console.log(`   Video URL: ${videoResult.videoUrl}`);
            console.log(`   Style: ${videoResult.style}`);
            console.log(`   Intensity: ${videoResult.intensity}`);
            console.log(`   Duration: ${videoResult.duration}s`);
            
            if (fs.existsSync(videoResult.videoPath)) {
                const stats = fs.statSync(videoResult.videoPath);
                console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
            }
        } else {
            console.log('❌ Video generation failed');
        }

        // Test GIF generation
        console.log('\n🎞️ Testing GIF generation...');
        const gifStartTime = Date.now();
        
        const gifResult = await videoGenerator.createGIFPreview(testImagePath, 'zombie', 7, 3);

        const gifEndTime = Date.now();
        const gifDuration = (gifEndTime - gifStartTime) / 1000;

        if (gifResult.success) {
            console.log(`✅ GIF generation successful in ${gifDuration.toFixed(2)}s!`);
            console.log(`   GIF URL: ${gifResult.gifUrl}`);
            
            if (fs.existsSync(gifResult.gifPath)) {
                const stats = fs.statSync(gifResult.gifPath);
                console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
            }
        } else {
            console.log('❌ GIF generation failed');
        }

        console.log('\n🎉 Fast video generation test completed!');
        console.log(`Total time: ${((endTime - startTime) / 1000).toFixed(2)}s`);
        console.log('\nThe fast video generator:');
        console.log('- Creates videos in seconds instead of minutes');
        console.log('- Uses only 5 key frames instead of 300+');
        console.log('- Still provides dramatic horror effects');
        console.log('- Much more responsive for users');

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
testFastVideo().catch(console.error);
