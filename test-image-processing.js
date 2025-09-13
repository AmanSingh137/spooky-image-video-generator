const AIImageTransformer = require('./ai-service');
const fs = require('fs');
const path = require('path');

async function testImageProcessing() {
    console.log('🧪 Testing Enhanced Image Processing...\n');

    const transformer = new AIImageTransformer();

    // Create a test image (simple colored rectangle)
    const testImagePath = path.join(__dirname, 'test-image.jpg');
    
    try {
        // Create a simple test image using Sharp
        const sharp = require('sharp');
        
        // Create a 400x300 test image with a gradient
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

        // Test different styles and intensities
        const testCases = [
            { style: 'haunted', intensity: 5 },
            { style: 'zombie', intensity: 8 },
            { style: 'ghost', intensity: 3 },
            { style: 'vampire', intensity: 7 },
            { style: 'demon', intensity: 9 }
        ];

        for (const testCase of testCases) {
            console.log(`\n🎨 Testing ${testCase.style} style with intensity ${testCase.intensity}...`);
            
            try {
                const result = await transformer.transformImage(
                    testImagePath, 
                    testCase.style, 
                    testCase.intensity
                );

                if (result.success) {
                    console.log(`✅ ${testCase.style} transformation successful`);
                    console.log(`   Output: ${path.basename(result.transformedPath)}`);
                    
                    // Check if output file exists
                    if (fs.existsSync(result.transformedPath)) {
                        const stats = fs.statSync(result.transformedPath);
                        console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
                    } else {
                        console.log(`   ❌ Output file not found`);
                    }
                } else {
                    console.log(`❌ ${testCase.style} transformation failed`);
                }
            } catch (error) {
                console.log(`❌ Error testing ${testCase.style}: ${error.message}`);
            }
        }

        console.log('\n🎉 Image processing test completed!');
        console.log('\nTo test the full application:');
        console.log('1. Run: npm install');
        console.log('2. Run: npm start');
        console.log('3. Open http://localhost:3000');
        console.log('4. Upload an image and try different styles!');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        // Clean up test files
        try {
            if (fs.existsSync(testImagePath)) {
                fs.unlinkSync(testImagePath);
                console.log('\n🧹 Cleaned up test files');
            }
        } catch (cleanupError) {
            console.log('⚠️  Could not clean up test files:', cleanupError.message);
        }
    }
}

// Run the test
testImageProcessing().catch(console.error);
