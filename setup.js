const fs = require('fs');
const path = require('path');

console.log('🎃 Setting up Spooky Image Transformer...\n');

// Create necessary directories
const directories = ['uploads', 'public'];

directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✅ Created directory: ${dir}`);
    } else {
        console.log(`📁 Directory already exists: ${dir}`);
    }
});

// Check if .env file exists
if (!fs.existsSync('.env')) {
    if (fs.existsSync('env.example')) {
        fs.copyFileSync('env.example', '.env');
        console.log('✅ Created .env file from env.example');
        console.log('⚠️  Please edit .env and add your OpenAI API key');
    } else {
        console.log('⚠️  No env.example found, please create .env manually');
    }
} else {
    console.log('📄 .env file already exists');
}

// Check if node_modules exists
if (!fs.existsSync('node_modules')) {
    console.log('📦 Installing dependencies...');
    console.log('Run: npm install');
} else {
    console.log('📦 Dependencies already installed');
}

console.log('\n🎉 Setup complete!');
console.log('\nNext steps:');
console.log('1. Run: npm install');
console.log('2. Edit .env and add your OpenAI API key');
console.log('3. Run: npm start');
console.log('4. Open http://localhost:3000 in your browser');
console.log('\nHappy haunting! 👻');
