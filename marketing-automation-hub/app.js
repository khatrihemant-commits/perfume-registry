// Main Application
class MarketingApp {
    constructor() {
        this.currentVideo = null;
        this.stats = {
            videos: 0,
            platforms: 0,
            scheduled: 0,
            emails: 0
        };
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.loadStats();
        this.showToast('Welcome to Marketing Automation Hub!', 'success');
    }

    setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.dataset.view;
                this.switchView(view);

                // Update active state
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                // Update page title
                document.getElementById('page-title').textContent =
                    link.textContent.replace(/[^\w\s]/gi, '').trim();
            });
        });
    }

    switchView(viewName) {
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        const targetView = document.getElementById(`view-${viewName}`);
        if (targetView) {
            targetView.classList.add('active');
        }
    }

    setupEventListeners() {
        // Video generation
        const generateBtn = document.getElementById('generate-video-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateVideo());
        }
    }

    async generateVideo() {
        const productUrl = document.getElementById('product-url').value.trim();
        const style = document.getElementById('video-style').value;
        const tone = document.getElementById('video-tone').value;
        const duration = document.getElementById('video-duration').value;

        if (!productUrl) {
            this.showToast('Please enter a product URL', 'error');
            return;
        }

        if (!productUrl.startsWith('http')) {
            this.showToast('Please enter a valid URL starting with http:// or https://', 'error');
            return;
        }

        const modal = this.showProgressModal();

        try {
            // Step 1
            this.updateProgress(modal, '🔍 Fetching product information...', 20);
            await this.delay(800);

            // Step 2
            this.updateProgress(modal, '📝 Generating video script...', 40);
            await this.delay(800);

            // Step 3
            this.updateProgress(modal, '🎬 Creating video from images...', 60);
            
            const result = await videoGenerator.generateFromURL(productUrl, style, tone, duration);

            if (!result.success) {
                throw new Error(result.error);
            }

            // Step 4
            this.updateProgress(modal, '📊 Preparing metadata...', 80);
            await this.delay(500);

            // Step 5
            this.updateProgress(modal, '✅ Complete!', 100);
            await this.delay(500);

            this.currentVideo = result;
            this.stats.videos++;
            this.saveStats();

            modal.remove();
            this.displayVideoResult(result);

        } catch (error) {
            console.error('Error:', error);
            modal.remove();
            this.showToast('Error: ' + error.message, 'error');
        }
    }

    displayVideoResult(result) {
        const { videoBlob, script, metadata, productData } = result;
        const videoUrl = URL.createObjectURL(videoBlob);

        const resultDiv = document.getElementById('video-result');
        resultDiv.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="font-size: 32px; margin-bottom: 10px; color: var(--success);">🎉 Video Generated Successfully!</h2>
                <p style="color: #6b7280;">Your professional product video is ready to download and share</p>
            </div>

            <div class="product-info">
                <img src="${productData.images[0]}" alt="Product" onerror="this.src='https://via.placeholder.com/200x200/6366f1/ffffff?text=Product'">
                <div class="product-details">
                    <h3>${productData.name}</h3>
                    <div style="margin: 10px 0;">
                        <span class="badge badge-price">💰 ${productData.price}</span>
                        <span class="badge badge-rating">⭐ ${productData.rating}</span>
                        <span class="badge" style="background: #ef4444; color: white;">${productData.discount}</span>
                    </div>
                    <p style="margin-top: 10px; color: #6b7280; line-height: 1.6;">${productData.description}</p>
                    <a href="${productData.url}" target="_blank" style="color: var(--primary); text-decoration: none; font-weight: bold; display: inline-block; margin-top: 10px;">
                        🔗 View on ${productData.platform} →
                    </a>
                </div>
            </div>

            <div class="video-player">
                <video controls autoplay loop>
                    <source src="${videoUrl}" type="video/webm">
                    Your browser doesn't support video playback.
                </video>
            </div>

            <div class="action-buttons">
                <button class="action-btn btn-download" onclick="app.downloadVideo()">
                    <span style="font-size: 20px;">📥</span> Download Video
                </button>
                <button class="action-btn btn-youtube" onclick="app.shareToYouTube()">
                    <span style="font-size: 20px;">📺</span> Upload to YouTube
                </button>
                <button class="action-btn btn-share" onclick="app.copyMetadata()">
                    <span style="font-size: 20px;">📋</span> Copy Description
                </button>
                <button class="action-btn" style="background: #f59e0b; color: white;" onclick="location.reload()">
                    <span style="font-size: 20px;">🔄</span> Generate New
                </button>
            </div>

            <div class="info-card">
                <h4>📝 Video Script</h4>
                <pre>${this.escapeHtml(script)}</pre>
            </div>

            <div class="info-card">
                <h4>📄 YouTube Description (Ready to Copy)</h4>
                <pre>${this.escapeHtml(metadata.description)}</pre>
            </div>

            <div class="info-card">
                <h4>🏷️ Video Tags</h4>
                <p>${metadata.tags.map(tag => `<span class="badge badge-price">#${tag.replace(/\s+/g, '')}</span>`).join(' ')}</p>
            </div>

            <div class="info-card">
                <h4>🖼️ Product Images Used</h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-top: 15px;">
                    ${productData.images.map((img, i) => `
                        <img src="${img}" alt="Image ${i + 1}" style="width: 100%; border-radius: 8px;" onerror="this.src='https://via.placeholder.com/150x150/6366f1/ffffff?text=Image+${i + 1}'">
                    `).join('')}
                </div>
            </div>
        `;

        resultDiv.scrollIntoView({ behavior: 'smooth' });
        this.logActivity(`Generated video for ${productData.name}`);
        this.showToast('🎉 Video ready! Scroll down to download.', 'success');
    }

    downloadVideo() {
        if (!this.currentVideo) {
            this.showToast('No video to download', 'error');
            return;
        }

        const url = URL.createObjectURL(this.currentVideo.videoBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentVideo.productData.name.replace(/[^a-z0-9]/gi, '_')}_video.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('✅ Video downloaded successfully!', 'success');
        this.logActivity('Downloaded video');
    }

    shareToYouTube() {
        this.showToast('YouTube upload requires API integration. Download and upload manually for now.', 'warning');
        window.open('https://studio.youtube.com/channel/UC/videos/upload', '_blank');
    }

    copyMetadata() {
        if (!this.currentVideo) {
            this.showToast('No metadata to copy', 'error');
            return;
        }

        navigator.clipboard.writeText(this.currentVideo.metadata.description)
            .then(() => this.showToast('✅ Description copied to clipboard!', 'success'))
            .catch(() => this.showToast('❌ Failed to copy', 'error'));
    }

    showProgressModal() {
        const modal = document.createElement('div');
        modal.className = 'progress-modal';
        modal.innerHTML = `
            <div class="progress-content">
                <div class="loading" style="margin: 0 auto 20px;"></div>
                <h3 id="progress-text" style="margin-bottom: 20px; color: var(--dark);">Initializing...</h3>
                <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill">0%</div>
                </div>
                <p style="color: #6b7280; margin-top: 15px; font-size: 14px;">Please wait while we generate your video...</p>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    updateProgress(modal, text, percent) {
        const textEl = modal.querySelector('#progress-text');
        const fillEl = modal.querySelector('#progress-fill');

        if (textEl) textEl.textContent = text;
        if (fillEl) {
            fillEl.style.width = percent + '%';
            fillEl.textContent = Math.round(percent) + '%';
        }
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.remove(), 4000);
    }

    logActivity(message) {
        const log = document.getElementById('activity-log');
        if (!log) return;

        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <strong>${new Date().toLocaleTimeString()}</strong> - ${message}
        `;
        log.insertBefore(item, log.firstChild);

        // Keep only last 10 items
        while (log.children.length > 10) {
            log.removeChild(log.lastChild);
        }
    }

    loadStats() {
        const saved = localStorage.getItem('marketing_hub_stats');
        if (saved) {
            this.stats = JSON.parse(saved);
        }
        this.updateStatsDisplay();
    }

    saveStats() {
        localStorage.setItem('marketing_hub_stats', JSON.stringify(this.stats));
        this.updateStatsDisplay();
    }

    updateStatsDisplay() {
        const videoCount = document.getElementById('video-count');
        const platformCount = document.getElementById('platform-count');
        const scheduledCount = document.getElementById('scheduled-count');
        const emailCount = document.getElementById('email-count');

        if (videoCount) videoCount.textContent = this.stats.videos;
        if (platformCount) platformCount.textContent = this.stats.platforms;
        if (scheduledCount) scheduledCount.textContent = this.stats.scheduled;
        if (emailCount) emailCount.textContent = this.stats.emails;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize app
const app = new MarketingApp();
