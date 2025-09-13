const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Spooky Image Transformer...\n');

// Test 1: Check if all required files exist
const requiredFiles = [
    'package.json',
    'server.js',
    'ai-service.js',
    'public/index.html',
    'public/styles.css',
    'public/script.js',
    'env.example'
];

console.log('📋 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - MISSING`);
        allFilesExist = false;
    }
});

// Test 2: Check package.json structure
console.log('\n📦 Checking package.json...');
try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = ['express', 'multer', 'cors', 'dotenv', 'axios', 'sharp', 'openai'];
    
    requiredDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
            console.log(`✅ ${dep}: ${packageJson.dependencies[dep]}`);
        } else {
            console.log(`❌ ${dep} - MISSING from dependencies`);
            allFilesExist = false;
        }
    });
} catch (error) {
    console.log('❌ package.json is invalid');
    allFilesExist = false;
}

// Test 3: Check if uploads directory exists
console.log('\n📁 Checking directories...');
if (fs.existsSync('uploads')) {
    console.log('✅ uploads directory exists');
} else {
    console.log('❌ uploads directory missing');
    allFilesExist = false;
}

if (fs.existsSync('public')) {
    console.log('✅ public directory exists');
} else {
    console.log('❌ public directory missing');
    allFilesExist = false;
}

// Test 4: Check .env file
console.log('\n🔐 Checking environment configuration...');
if (fs.existsSync('.env')) {
    console.log('✅ .env file exists');
    const envContent = fs.readFileSync('.env', 'utf8');
    if (envContent.includes('OPENAI_API_KEY=')) {
        console.log('✅ OPENAI_API_KEY found in .env');
    } else {
        console.log('⚠️  OPENAI_API_KEY not found in .env - please add your API key');
    }
} else {
    console.log('⚠️  .env file missing - run setup.js first');
}

// Summary
console.log('\n📊 Test Summary:');
if (allFilesExist) {
    console.log('🎉 All tests passed! Your app is ready to run.');
    console.log('\nTo start the application:');
    console.log('1. npm install');
    console.log('2. npm start');
    console.log('3. Open http://localhost:3000');
} else {
    console.log('❌ Some tests failed. Please fix the issues above.');
}

console.log('\n👻 Happy haunting!');
