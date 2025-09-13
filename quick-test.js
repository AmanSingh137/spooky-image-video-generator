const AIImageTransformer = require('./ai-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function quickTest() {
    console.log('🧪 Quick test of spooky image transformation...\n');

    try {
        const transformer = new AIImageTransformer();

        // Create a simple test image
        const testImagePath = path.join(__dirname, 'test.jpg');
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

        // Test haunted style
        console.log('🎨 Testing haunted style...');
        const result = await transformer.transformImage(testImagePath, 'haunted', 7);

        if (result.success) {
            console.log('✅ Transformation successful!');
            console.log(`   Output: ${path.basename(result.transformedPath)}`);
            
            if (fs.existsSync(result.transformedPath)) {
                const stats = fs.statSync(result.transformedPath);
                console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
                console.log('🎉 Spooky transformation is working!');
            } else {
                console.log('❌ Output file not found');
            }
        } else {
            console.log('❌ Transformation failed');
        }

        // Clean up
        if (fs.existsSync(testImagePath)) {
            fs.unlinkSync(testImagePath);
        }
        if (fs.existsSync(result.transformedPath)) {
            fs.unlinkSync(result.transformedPath);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

quickTest();
