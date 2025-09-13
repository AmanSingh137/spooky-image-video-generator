const AIImageTransformer = require('./ai-service');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function testImprovedEffects() {
    console.log('🎨 Testing improved spooky effects...\n');

    try {
        const transformer = new AIImageTransformer();

        // Create a more interesting test image with gradients
        const testImagePath = path.join(__dirname, 'test-scene.jpg');
        
        // Create a landscape-like test image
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
                    </svg>
                `),
                top: 0,
                left: 0
            }
        ])
        .jpeg()
        .toFile(testImagePath);

        console.log('✅ Created test landscape image');

        // Test all styles with high intensity
        const testCases = [
            { style: 'haunted', intensity: 8 },
            { style: 'zombie', intensity: 9 },
            { style: 'ghost', intensity: 7 },
            { style: 'vampire', intensity: 10 },
            { style: 'werewolf', intensity: 8 },
            { style: 'demon', intensity: 9 },
            { style: 'slasher', intensity: 8 },
            { style: 'lovecraft', intensity: 10 }
        ];

        for (const testCase of testCases) {
            console.log(`\n🎭 Testing ${testCase.style} style with intensity ${testCase.intensity}...`);
            
            try {
                const result = await transformer.transformImage(
                    testImagePath, 
                    testCase.style, 
                    testCase.intensity
                );

                if (result.success) {
                    console.log(`✅ ${testCase.style} transformation successful`);
                    console.log(`   Output: ${path.basename(result.transformedPath)}`);
                    
                    if (fs.existsSync(result.transformedPath)) {
                        const stats = fs.statSync(result.transformedPath);
                        console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
                    }
                } else {
                    console.log(`❌ ${testCase.style} transformation failed`);
                }
            } catch (error) {
                console.log(`❌ Error testing ${testCase.style}: ${error.message}`);
            }
        }

        console.log('\n🎉 Improved effects test completed!');
        console.log('\nThe spooky transformations should now be much more dramatic and visually appealing!');
        console.log('\nTo test the full application:');
        console.log('1. Run: npm start');
        console.log('2. Open http://localhost:3000');
        console.log('3. Upload an image and try different styles!');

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
testImprovedEffects().catch(console.error);
