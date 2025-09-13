# 🎃 Spooky Image Transformer

Transform your ordinary images into terrifying horror masterpieces using AI! Upload any image and watch it transform into a spooky, haunted version with various horror styles.

## Features

- 🖼️ **Image Upload**: Drag & drop or click to upload images
- 🎨 **Multiple Horror Styles**: Choose from haunted house, zombie apocalypse, ghostly presence, and more
- ⚡ **Intensity Control**: Adjust the horror level from subtle to terrifying
- 💾 **Download Results**: Save your spooky creations
- 🖼️ **Gallery**: View all your transformations
- 📱 **Responsive Design**: Works on desktop and mobile

## Horror Styles Available

- 🏚️ Haunted House
- 🧟 Zombie Apocalypse  
- 👻 Ghostly Presence
- 🧛 Vampire Night
- 🐺 Werewolf Territory
- 😈 Demonic Realm
- 🔪 Slasher Horror
- 🐙 Lovecraftian Horror

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd spooky-image-transformer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables (Optional)**
   ```bash
   cp env.example .env
   ```
   
   **Option A: Use free enhanced processing (No API key needed)**
   - The app works out of the box with advanced image processing
   - No API key required for basic functionality
   
   **Option B: Use free Hugging Face API (Optional)**
   - Get a free API key at: https://huggingface.co/settings/tokens
   - Edit `.env` and add your Hugging Face API key:
   ```
   HUGGING_FACE_API_KEY=your_hugging_face_api_key_here
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

1. **Upload an Image**: Drag and drop an image or click to browse
2. **Choose Style**: Select your preferred horror style from the dropdown
3. **Set Intensity**: Adjust the horror level using the slider (1-10)
4. **Transform**: Click the "Transform Image" button
5. **Download**: Save your spooky creation!

## API Endpoints

- `POST /api/transform` - Upload and transform an image
- `GET /api/images` - Get list of uploaded images
- `GET /uploads/:filename` - Serve uploaded images

## Technical Details

### Backend
- **Node.js** with Express.js
- **Multer** for file uploads
- **Sharp** for advanced image processing
- **Hugging Face API** (optional) for AI transformations
- **Enhanced image processing** (works without API)

### Frontend
- **Vanilla JavaScript** (no frameworks)
- **CSS3** with animations and effects
- **Responsive design** for all devices

### File Support
- **Formats**: JPG, JPEG, PNG, GIF, WebP
- **Size Limit**: 10MB per image
- **Processing**: Server-side image optimization

## AI Integration

The application offers two modes for image transformation:

### Mode 1: Enhanced Processing (Free, No API Required)
- Uses advanced Sharp.js image processing
- Style-specific algorithms for each horror type
- Intensity-based parameter adjustment
- Works immediately without any setup

### Mode 2: Hugging Face API (Optional, Free)
- Uses free Hugging Face inference API
- Stable Diffusion models for AI generation
- Requires free API key from Hugging Face
- More sophisticated AI transformations

### Style-Specific Processing
Each horror style has custom algorithms:
- **Haunted**: Dark, desaturated with orange tints
- **Zombie**: Greenish, high contrast, threshold effects
- **Ghost**: Blurred, desaturated, ethereal
- **Vampire**: Dark, red tints, high contrast
- **Werewolf**: Brownish, sharp details
- **Demon**: Dark blue tints, high saturation
- **Slasher**: High contrast, threshold effects
- **Lovecraft**: Cyan tints, heavy blur and sharpening

## Development

### Running in Development Mode
```bash
npm run dev
```

### Project Structure
```
spooky-image-transformer/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── uploads/
│   └── (uploaded images)
├── server.js
├── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for your own spooky creations!

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Happy Haunting! 👻🎃**
