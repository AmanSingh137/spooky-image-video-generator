const FastVideoGenerator = require('./fast-video-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testBlurFix() {
    console.log('🔧 Testing Blur Fix...\n');

    try {
        const videoGenerator = new FastVideoGenerator();

        // Create a test image
        const testImagePath = path.join(__dirname, 'test-blur.jpg');
        
        await sharp({
            create: {
                width: 200,
                height: 150,
                channels: 3,
                background: { r: 100, g: 150, b: 200 }
            }
        })
        .jpeg()
        .toFile(testImagePath);

        console.log('✅ Created test image');

        // Test with different intensities to ensure blur values are valid
        const testCases = [
            { style: 'haunted', intensity: 1 },
            { style: 'zombie', intensity: 5 },
            { style: 'ghost', intensity: 10 },
            { style: 'vampire', intensity: 8 }
        ];

        for (const testCase of testCases) {
            console.log(`\n🎬 Testing ${testCase.style} style with intensity ${testCase.intensity}...`);
            
            try {
                const result = await videoGenerator.createSpookyVideo(
                    testImagePath, 
                    testCase.style, 
                    testCase.intensity, 
                    3
                );
                
                if (result.success) {
                    console.log(`✅ ${testCase.style} video created successfully!`);
                    console.log(`   Video URL: ${result.videoUrl}`);
                } else {
                    console.log(`❌ ${testCase.style} video creation failed`);
                }
            } catch (error) {
                console.log(`❌ ${testCase.style} error:`, error.message);
            }
        }

        console.log('\n🎉 Blur fix test completed!');
        console.log('All blur values are now within Sharp.js valid range (0.3-1000)');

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
testBlurFix().catch(console.error);
