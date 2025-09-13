const SimpleSpookyVideoGenerator = require('./simple-video-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testSimpleApp() {
    console.log('🎬 Testing Simple Spooky Video Generator...\n');

    try {
        const videoGenerator = new SimpleSpookyVideoGenerator();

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

        // Test different styles
        const testCases = [
            { style: 'haunted', intensity: 8 },
            { style: 'zombie', intensity: 7 },
            { style: 'ghost', intensity: 9 },
            { style: 'vampire', intensity: 10 }
        ];

        for (const testCase of testCases) {
            console.log(`\n🎭 Testing ${testCase.style} style with intensity ${testCase.intensity}...`);
            
            try {
                const result = await videoGenerator.createSpookyVideo(
                    testImagePath, 
                    testCase.style, 
                    testCase.intensity,
                    5
                );

                if (result.success) {
                    console.log(`✅ ${testCase.style} generation successful`);
                    console.log(`   Output: ${path.basename(result.videoPath)}`);
                    
                    if (fs.existsSync(result.videoPath)) {
                        const stats = fs.statSync(result.videoPath);
                        console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
                    }
                } else {
                    console.log(`❌ ${testCase.style} generation failed`);
                }
            } catch (error) {
                console.log(`❌ Error testing ${testCase.style}: ${error.message}`);
            }
        }

        console.log('\n🎉 Simple app test completed!');
        console.log('\nThe app should now work without FFmpeg or Canvas dependencies!');
        console.log('\nTo test the full application:');
        console.log('1. Run: npm install');
        console.log('2. Run: npm start');
        console.log('3. Open http://localhost:3000');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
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
testSimpleApp().catch(console.error);
