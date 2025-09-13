class SpookyVideoGenerator {
    constructor() {
        this.initializeElements();
        this.setupEventListeners();
        this.loadGallery();
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.imageInput = document.getElementById('imageInput');
        this.styleSelect = document.getElementById('styleSelect');
        this.intensitySlider = document.getElementById('intensitySlider');
        this.intensityValue = document.getElementById('intensityValue');
        this.durationSlider = document.getElementById('durationSlider');
        this.durationValue = document.getElementById('durationValue');
        this.transformBtn = document.getElementById('transformBtn');
        this.gifBtn = document.getElementById('gifBtn');
        this.results = document.getElementById('results');
        this.originalImage = document.getElementById('originalImage');
        this.videoContainer = document.getElementById('videoContainer');
        this.gifContainer = document.getElementById('gifContainer');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.spookyVideo = document.getElementById('spookyVideo');
        this.spookyGif = document.getElementById('spookyGif');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.downloadGifBtn = document.getElementById('downloadGifBtn');
        this.newTransformBtn = document.getElementById('newTransformBtn');
        this.galleryGrid = document.getElementById('galleryGrid');
    }

    setupEventListeners() {
        // File input change
        this.imageInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // Intensity slider
        this.intensitySlider.addEventListener('input', (e) => {
            this.intensityValue.textContent = e.target.value;
        });

        // Duration slider
        this.durationSlider.addEventListener('input', (e) => {
            this.durationValue.textContent = e.target.value;
        });

        // Transform buttons
        this.transformBtn.addEventListener('click', () => this.generateVideo());
        this.gifBtn.addEventListener('click', () => this.generateGIF());

        // Action buttons
        this.downloadBtn.addEventListener('click', () => this.downloadVideo());
        this.downloadGifBtn.addEventListener('click', () => this.downloadGIF());
        this.newTransformBtn.addEventListener('click', () => this.resetForm());

        // Gallery item clicks
        this.galleryGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('gallery-download')) {
                this.downloadGalleryImage(e.target.dataset.filename);
            }
        });
    }

    handleFileSelect(event) {
        console.log('File input changed');
        console.log('Files:', event.target.files);
        const file = event.target.files[0];
        if (file) {
            console.log('File selected:', file.name);
            this.processFile(file);
        } else {
            console.log('No file selected');
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        console.log('File dropped');
        console.log('Files:', event.dataTransfer.files);
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            console.log('File dropped:', files[0].name);
            this.processFile(files[0]);
        } else {
            console.log('No files dropped');
        }
    }

    processFile(file) {
        console.log('Processing file:', file);
        console.log('File type:', file.type);
        console.log('File size:', file.size);
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            console.log('❌ Invalid file type');
            this.showError('Please select a valid image file.');
            return;
        }

        // Validate file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
            console.log('❌ File too large');
            this.showError('File size must be less than 10MB.');
            return;
        }

        console.log('✅ File validation passed');

        // Enable transform buttons
        this.transformBtn.disabled = false;
        this.gifBtn.disabled = false;
        this.transformBtn.classList.add('ready');
        this.gifBtn.classList.add('ready');

        // Store the file for transformation
        this.selectedFile = file;

        // Show preview
        this.showImagePreview(file);
    }

    showImagePreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.originalImage.src = e.target.result;
            this.results.style.display = 'block';
            this.results.scrollIntoView({ behavior: 'smooth' });
        };
        reader.readAsDataURL(file);
    }

    async generateVideo() {
        if (!this.selectedFile) {
            this.showError('Please select an image first.');
            return;
        }

        this.setLoadingState(true, 'transform');
        this.showLoadingState();

        try {
            const formData = new FormData();
            formData.append('image', this.selectedFile);
            formData.append('style', this.styleSelect.value);
            formData.append('intensity', this.intensitySlider.value);
            formData.append('duration', this.durationSlider.value);

            const response = await fetch('/api/generate-video', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                this.showVideoResult(result);
                this.loadGallery(); // Refresh gallery
            } else {
                this.showError(result.error || 'Video generation failed.');
            }
        } catch (error) {
            console.error('Error generating video:', error);
            this.showError('Failed to generate video. Please try again.');
        } finally {
            this.setLoadingState(false, 'transform');
        }
    }

    async generateGIF() {
        if (!this.selectedFile) {
            this.showError('Please select an image first.');
            return;
        }

        this.setLoadingState(true, 'gif');
        this.showLoadingState();

        try {
            const formData = new FormData();
            formData.append('image', this.selectedFile);
            formData.append('style', this.styleSelect.value);
            formData.append('intensity', this.intensitySlider.value);
            formData.append('duration', '3'); // Fixed 3-second GIF

            const response = await fetch('/api/generate-gif', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                this.showGIFResult(result);
                this.loadGallery(); // Refresh gallery
            } else {
                this.showError(result.error || 'GIF generation failed.');
            }
        } catch (error) {
            console.error('Error generating GIF:', error);
            this.showError('Failed to generate GIF. Please try again.');
        } finally {
            this.setLoadingState(false, 'gif');
        }
    }

    showVideoResult(result) {
        this.hideLoadingState();
        
        // Check if it's a video or image based on file extension
        if (result.videoUrl.endsWith('.mp4')) {
            this.videoContainer.style.display = 'block';
            this.gifContainer.style.display = 'none';
            
            this.spookyVideo.src = result.videoUrl;
            this.downloadBtn.style.display = 'inline-block';
            this.downloadGifBtn.style.display = 'none';
            
            this.showSuccess(`Spooky video created successfully! Duration: ${result.duration}s 🎬`);
        } else {
            // For .jpg files, display in the video container as an image
            this.videoContainer.style.display = 'block';
            this.gifContainer.style.display = 'none';
            
            // Create an img element instead of video for .jpg files
            this.spookyVideo.innerHTML = `<img src="${result.videoUrl}" alt="Spooky Result" style="width: 100%; height: auto; border-radius: 8px;">`;
            this.downloadBtn.style.display = 'inline-block';
            this.downloadGifBtn.style.display = 'none';
            
            this.showSuccess(`Spooky animated image created successfully! Style: ${result.style} 🎨`);
        }
    }

    showGIFResult(result) {
        this.hideLoadingState();
        this.videoContainer.style.display = 'none';
        this.gifContainer.style.display = 'block';
        
        this.spookyGif.src = result.gifUrl;
        this.downloadBtn.style.display = 'none';
        this.downloadGifBtn.style.display = 'inline-block';
        
        // Show success message
        this.showSuccess('GIF preview created successfully! 🎞️');
    }

    showLoadingState() {
        this.loadingContainer.style.display = 'block';
        this.videoContainer.style.display = 'none';
        this.gifContainer.style.display = 'none';
        this.downloadBtn.style.display = 'none';
        this.downloadGifBtn.style.display = 'none';
    }

    hideLoadingState() {
        this.loadingContainer.style.display = 'none';
    }

    setLoadingState(loading, type = 'transform') {
        const btn = type === 'gif' ? this.gifBtn : this.transformBtn;
        const btnText = btn.querySelector('.btn-text');
        const btnLoading = btn.querySelector('.btn-loading');
        
        if (loading) {
            this.transformBtn.disabled = true;
            this.gifBtn.disabled = true;
            btn.classList.add('loading');
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';
        } else {
            this.transformBtn.disabled = false;
            this.gifBtn.disabled = false;
            btn.classList.remove('loading');
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    downloadVideo() {
        if (this.spookyVideo.src) {
            const link = document.createElement('a');
            link.href = this.spookyVideo.src;
            // Check if it's actually a video or image based on the URL
            const isVideo = this.spookyVideo.src.endsWith('.mp4');
            const extension = isVideo ? 'mp4' : 'jpg';
            link.download = `spooky-${isVideo ? 'video' : 'image'}-${Date.now()}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    downloadGIF() {
        if (this.spookyGif.src) {
            const link = document.createElement('a');
            link.href = this.spookyGif.src;
            link.download = `spooky-gif-${Date.now()}.gif`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    downloadGalleryImage(filename) {
        const link = document.createElement('a');
        link.href = `/uploads/${filename}`;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    resetForm() {
        this.imageInput.value = '';
        this.transformBtn.disabled = true;
        this.gifBtn.disabled = true;
        this.transformBtn.classList.remove('ready');
        this.gifBtn.classList.remove('ready');
        this.results.style.display = 'none';
        this.selectedFile = null;
        this.uploadArea.scrollIntoView({ behavior: 'smooth' });
    }

    async loadGallery() {
        try {
            const response = await fetch('/api/images');
            const images = await response.json();
            this.displayGallery(images);
        } catch (error) {
            console.error('Error loading gallery:', error);
        }
    }

    displayGallery(images) {
        this.galleryGrid.innerHTML = '';
        
        if (images.length === 0) {
            this.galleryGrid.innerHTML = '<p style="text-align: center; color: #ccc; grid-column: 1 / -1;">No images yet. Upload and transform some images to see them here!</p>';
            return;
        }

        images.forEach(image => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `
                <img src="${image.url}" alt="Gallery image" loading="lazy">
                <div class="overlay">
                    <button class="gallery-download" data-filename="${image.filename}">
                        💾 Download
                    </button>
                </div>
            `;
            this.galleryGrid.appendChild(galleryItem);
        });
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            background: ${type === 'error' ? '#dc3545' : '#28a745'};
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SpookyVideoGenerator();
});
