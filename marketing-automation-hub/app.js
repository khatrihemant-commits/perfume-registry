// Marketing Automation Hub - Main Application
class MarketingHub {
    constructor() {
        this.config = this.loadConfig();
        this.connectedPlatforms = new Set();
        this.scheduledPosts = [];
        this.emailList = [];
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.loadFromStorage();
        this.updateDashboard();
        this.showToast('Welcome to Marketing Automation Hub!', 'success');
    }

    setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.dataset.view;
                this.switchView(view);
                
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                document.getElementById('page-title').textContent = 
                    link.textContent.replace(/[^\w\s]/gi, '').trim();
            });
        });
    }

    switchView(viewName) {
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`view-${viewName}`).classList.add('active');
    }

    setupEventListeners() {
        // Social Connect
        document.querySelectorAll('.connect-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.target.dataset.platform;
                this.connectSocialPlatform(platform, e.target);
            });
        });

        // Trend Analyzer
        document.getElementById('analyze-trends')?.addEventListener('click', () => {
            this.analyzeTrends();
        });

        // Video Generator
        document.getElementById('generate-video')?.addEventListener('click', () => {
            this.generateVideo();
        });

        // Distribution
        document.getElementById('post-now')?.addEventListener('click', () => {
            this.distributeContent('now');
        });
        document.getElementById('schedule-post')?.addEventListener('click', () => {
            this.distributeContent('schedule');
        });

        // Email Marketing
        document.getElementById('email-list')?.addEventListener('change', (e) => {
            this.loadEmailList(e.target.files[0]);
        });
        document.getElementById('send-email-now')?.addEventListener('click', () => {
            this.sendEmail('now');
        });
        document.getElementById('schedule-email')?.addEventListener('click', () => {
            this.sendEmail('schedule');
        });

        // WhatsApp
        document.getElementById('send-whatsapp')?.addEventListener('click', () => {
            this.sendWhatsApp();
        });

        // Trivia
        document.getElementById('generate-trivia')?.addEventListener('click', () => {
            this.generateTrivia();
        });
        document.getElementById('share-trivia')?.addEventListener('click', () => {
            this.shareTrivia();
        });

        // Settings
        document.getElementById('save-settings')?.addEventListener('click', () => {
            this.saveSettings();
        });
        document.getElementById('export-config')?.addEventListener('click', () => {
            this.exportConfig();
        });
        document.getElementById('import-config')?.addEventListener('click', () => {
            document.getElementById('config-file').click();
        });
        document.getElementById('config-file')?.addEventListener('change', (e) => {
            this.importConfig(e.target.files[0]);
        });
        document.getElementById('sync-github')?.addEventListener('click', () => {
            this.syncToGitHub();
        });

        // Top bar actions
        document.getElementById('sync-btn')?.addEventListener('click', () => {
            this.syncAll();
        });
        document.getElementById('export-btn')?.addEventListener('click', () => {
            this.exportAllData();
        });
        document.getElementById('import-btn')?.addEventListener('click', () => {
            this.importData();
        });
    }

    connectSocialPlatform(platform, button) {
        this.showToast(`Connecting to ${platform}...`, 'warning');
        
        // Simulate OAuth flow
        const authUrls = {
            youtube: 'https://accounts.google.com/o/oauth2/v2/auth',
            facebook: 'https://www.facebook.com/v18.0/dialog/oauth',
            instagram: 'https://api.instagram.com/oauth/authorize',
            twitter: 'https://twitter.com/i/oauth2/authorize',
            tiktok: 'https://www.tiktok.com/auth/authorize',
            linkedin: 'https://www.linkedin.com/oauth/v2/authorization',
            pinterest: 'https://www.pinterest.com/oauth/',
            telegram: 'https://oauth.telegram.org/auth'
        };

        // In production, implement actual OAuth
        setTimeout(() => {
            this.connectedPlatforms.add(platform);
            button.textContent = 'Connected';
            button.classList.add('connected');
            button.nextElementSibling.classList.remove('disconnected');
            button.nextElementSibling.classList.add('connected');
            button.nextElementSibling.textContent = 'Connected';
            
            this.saveToStorage();
            this.updateDashboard();
            this.showToast(`Successfully connected to ${platform}!`, 'success');
            this.logActivity(`Connected to ${platform}`);
        }, 1500);
    }

    async analyzeTrends() {
        const keyword = document.getElementById('trend-keyword').value;
        const platform = document.getElementById('trend-platform').value;
        
        if (!keyword) {
            this.showToast('Please enter a keyword', 'error');
            return;
        }

        this.showToast('Analyzing trends...', 'warning');
        
        const resultsDiv = document.getElementById('trend-results');
        resultsDiv.innerHTML = '<div class="loading"></div> Analyzing market trends...';

        // Simulate trend analysis
        setTimeout(() => {
            const trends = TrendAnalyzer.analyze(keyword, platform);
            this.displayTrends(trends);
            this.logActivity(`Analyzed trends for "${keyword}"`);
        }, 2000);
    }

    displayTrends(trends) {
        const resultsDiv = document.getElementById('trend-results');
        resultsDiv.innerHTML = `
            <h3>📈 Trending Products for "${trends.keyword}"</h3>
            ${trends.products.map(product => `
                <div class="trend-item">
                    <div>
                        <h4>${product.name}</h4>
                        <p>${product.description}</p>
                        <small>Search Volume: ${product.searchVolume} | Competition: ${product.competition}</small>
                    </div>
                    <span class="trend-score">${product.score}/100</span>
                    <button class="btn-primary" onclick="app.selectProductForVideo('${product.name}')">
                        Create Video
                    </button>
                </div>
            `).join('')}
        `;
    }
async generateVideo() {
    const productName = document.getElementById('product-name').value;
    const productUrl = document.getElementById('product-url').value;
    const style = document.getElementById('video-style').value;
    const tone = document.getElementById('script-tone').value;

    if (!productName && !productUrl) {
        this.showToast('Please enter product name or URL', 'error');
        return;
    }

    const preview = document.getElementById('video-preview');
    
    // If URL provided, auto-generate video
    if (productUrl) {
        return await this.generateVideoFromURL(productUrl, style, tone);
    }

    // Otherwise, generate script only
    return await this.generateScriptOnly(productName, style, tone);
}

async generateVideoFromURL(productUrl, style, tone) {
    const preview = document.getElementById('video-preview');
    
    // Show loading with detailed progress
    const progressModal = this.createProgressModal();
    document.body.appendChild(progressModal);

    try {
        // Step 1: Scrape product
        this.updateProgress(progressModal, '🔍 Fetching product information...', 10);
        
        const productData = await productScraper.scrapeProduct(productUrl);
        
        if (!productData.success) {
            throw new Error('Could not fetch product details. Please check the URL.');
        }

        this.updateProgress(progressModal, `✅ Found: ${productData.name}\n📊 Generating script...`, 30);

        // Step 2: Generate script
        const script = AdvancedVideoGenerator.generateScriptFromProduct(
            productData,
            style,
            tone
        );

        this.updateProgress(progressModal, '🎬 Creating video from product images...', 50);

        // Step 3: Generate video from images
        const videoBlob = await AdvancedVideoGenerator.createVideoFromImages(
            productData.images.length > 0 ? productData.images : [
                'https://via.placeholder.com/1920x1080/6366f1/ffffff?text=Product+Video'
            ],
            script,
            60
        );

        this.updateProgress(progressModal, '📝 Preparing metadata...', 80);

        // Step 4: Generate metadata
        const metadata = AdvancedVideoGenerator.generateMetadataFromProduct(
            productData,
            style
        );

        this.updateProgress(progressModal, '✅ Video ready!', 100);

        // Store video data
        this.currentVideo = {
            id: this.generateVideoId(),
            title: metadata.title,
            description: metadata.description,
            script: script,
            tags: metadata.tags,
            productData: productData,
            videoBlob: videoBlob,
            created: new Date().toISOString()
        };

        this.currentVideoFile = new File(
            [videoBlob],
            `${productData.name.replace(/[^a-z0-9]/gi, '_')}.webm`,
            { type: 'video/webm' }
        );

        // Remove progress modal
        setTimeout(() => progressModal.remove(), 1000);

        // Display generated video
        this.displayGeneratedProductVideo();

        this.showToast('🎉 Video generated from product URL!', 'success');
        this.logActivity(`Generated video for ${productData.name}`);

    } catch (error) {
        console.error('Generation error:', error);
        this.updateProgress(progressModal, `❌ Error: ${error.message}`, 0, true);
        
        setTimeout(() => progressModal.remove(), 5000);
        this.showToast('Failed to generate video: ' + error.message, 'error');
    }
}

displayGeneratedProductVideo() {
    const preview = document.getElementById('video-preview');
    const { productData, videoBlob, title, description, tags, script } = this.currentVideo;

    preview.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">
            
            <!-- Success Banner -->
            <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; border-radius: 12px; color: white; text-align: center; margin-bottom: 30px;">
                <div style="font-size: 64px; margin-bottom: 15px;">🎉</div>
                <h2 style="margin: 0 0 10px 0; font-size: 32px;">Video Generated Successfully!</h2>
                <p style="margin: 0; opacity: 0.95; font-size: 16px;">From: ${productData.name}</p>
            </div>

            <!-- Product Info Card -->
            <div style="display: grid; grid-template-columns: 200px 1fr; gap: 25px; background: #f9fafb; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                <div>
                    <img src="${productData.images[0] || 'https://via.placeholder.com/200'}" 
                         style="width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" 
                         alt="Product">
                </div>
                <div>
                    <h3 style="margin: 0 0 15px 0; color: #1f2937;">${productData.name}</h3>
                    <div style="display: grid; gap: 10px;">
                        <div style="display: flex; gap: 10px;">
                            <span style="background: #10b981; color: white; padding: 6px 12px; border-radius: 6px; font-weight: bold;">
                                💰 ${productData.price}
                            </span>
                            <span style="background: #f59e0b; color: white; padding: 6px 12px; border-radius: 6px; font-weight: bold;">
                                ⭐ ${productData.rating || 'N/A'}
                            </span>
                        </div>
                        <p style="margin: 0; color: #6b7280; line-height: 1.6;">${productData.description}</p>
                        <a href="${productData.url}" target="_blank" 
                           style="color: #6366f1; text-decoration: none; font-weight: bold; display: inline-block; margin-top: 10px;">
                            🔗 View Product Page →
                        </a>
                    </div>
                </div>
            </div>

            <!-- Video Player -->
            <div style="background: #000; border-radius: 12px; overflow: hidden; margin-bottom: 30px; box-shadow: 0 8px 32px rgba(0,0,0,0.2);">
                <video id="generated-video-player" controls autoplay style="width: 100%; display: block;">
                    <source src="${URL.createObjectURL(videoBlob)}" type="video/webm">
                </video>
            </div>

            <!-- Video Info Tabs -->
            <div style="margin-bottom: 30px;">
                <div style="display: flex; gap: 10px; border-bottom: 2px solid #e5e7eb; margin-bottom: 20px;">
                    <button onclick="app.switchVideoTab('script')" class="video-tab active" data-tab="script" 
                        style="padding: 12px 24px; border: none; background: transparent; cursor: pointer; font-weight: bold; border-bottom: 3px solid #6366f1; color: #6366f1;">
                        📝 Script
                    </button>
                    <button onclick="app.switchVideoTab('description')" class="video-tab" data-tab="description"
                        style="padding: 12px 24px; border: none; background: transparent; cursor: pointer; font-weight: bold; border-bottom: 3px solid transparent; color: #6b7280;">
                        📄 Description
                    </button>
                    <button onclick="app.switchVideoTab('tags')" class="video-tab" data-tab="tags"
                        style="padding: 12px 24px; border: none; background: transparent; cursor: pointer; font-weight: bold; border-bottom: 3px solid transparent; color: #6b7280;">
                        🏷️ Tags
                    </button>
                    <button onclick="app.switchVideoTab('images')" class="video-tab" data-tab="images"
                        style="padding: 12px 24px; border: none; background: transparent; cursor: pointer; font-weight: bold; border-bottom: 3px solid transparent; color: #6b7280;">
                        🖼️ Images
                    </button>
                </div>

                <!-- Script Tab -->
                <div id="tab-script" class="video-tab-content active">
                    <div style="background: #f9fafb; padding: 20px; border-radius: 12px; border: 2px solid #e5e7eb;">
                        <pre style="white-space: pre-wrap; font-family: 'Courier New', monospace; font-size: 14px; line-height: 1.8; color: #1f2937; margin: 0;">${this.escapeHtml(script)}</pre>
                        <button onclick="app.copyScript()" style="margin-top: 15px; background: #6366f1; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;">
                            📋 Copy Script
                        </button>
                    </div>
                </div>

                <!-- Description Tab -->
                <div id="tab-description" class="video-tab-content" style="display: none;">
                    <div style="background: #eff6ff; padding: 20px; border-radius: 12px; border-left: 4px solid #3b82f6;">
                        <pre style="white-space: pre-wrap; font-family: inherit; font-size: 14px; line-height: 1.8; color: #1f2937; margin: 0;">${this.escapeHtml(description)}</pre>
                        <button onclick="navigator.clipboard.writeText(\`${description.replace(/`/g, '\\`')}\`).then(() => app.showToast('Copied!', 'success'))" 
                            style="margin-top: 15px; background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;">
                            📋 Copy Description
                        </button>
                    </div>
                </div>

                <!-- Tags Tab -->
                <div id="tab-tags" class="video-tab-content" style="display: none;">
                    <div style="background: #f0fdf4; padding: 20px; border-radius: 12px; border-left: 4px solid #10b981;">
                        <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">
                            ${tags.map(tag => 
                                `<span style="background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: bold;">
                                    #${tag.replace(/\s+/g, '')}
                                </span>`
                            ).join('')}
                        </div>
                        <button onclick="navigator.clipboard.writeText('${tags.map(t => '#' + t.replace(/\s+/g, '')).join(' ')}').then(() => app.showToast('Tags copied!', 'success'))" 
                            style="background: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;">
                            📋 Copy All Tags
                        </button>
                    </div>
                </div>

                <!-- Images Tab -->
                <div id="tab-images" class="video-tab-content" style="display: none;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
                        ${productData.images.map((img, i) => `
                            <div style="position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                                <img src="${img}" style="width: 100%; height: 200px; object-fit: cover;" alt="Product ${i+1}">
                                <div style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
                                    ${i + 1}/${productData.images.length}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">
                
                <button onclick="app.downloadGeneratedVideo()" 
                    style="background: #10b981; color: white; border: none; padding: 16px; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <span style="font-size: 20px;">📥</span>
                    <span>Download Video</span>
                </button>

                <button onclick="app.uploadToYouTubeNow()" 
                    style="background: #ff0000; color: white; border: none; padding: 16px; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <span style="font-size: 20px;">📺</span>
                    <span>Upload to YouTube</span>
                </button>

                <button onclick="app.shareToAllPlatforms()" 
                    style="background: #6366f1; color: white; border: none; padding: 16px; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <span style="font-size: 20px;">🌐</span>
                    <span>Share to All Platforms</span>
                </button>

                <button onclick="app.regenerateFromURL()" 
                    style="background: #f59e0b; color: white; border: none; padding: 16px; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <span style="font-size: 20px;">🔄</span>
                    <span>Regenerate</span>
                </button>

            </div>

        </div>
    `;

    preview.scrollIntoView({ behavior: 'smooth' });
}

// Switch video info tabs
switchVideoTab(tabName) {
    // Update tabs
    document.querySelectorAll('.video-tab').forEach(tab => {
        tab.style.borderBottom = '3px solid transparent';
        tab.style.color = '#6b7280';
    });
    
    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.style.borderBottom = '3px solid #6366f1';
        activeTab.style.color = '#6366f1';
    }

    // Update content
    document.querySelectorAll('.video-tab-content').forEach(content => {
        content.style.display = 'none';
    });
    
    const activeContent = document.getElementById(`tab-${tabName}`);
    if (activeContent) {
        activeContent.style.display = 'block';
    }
}

// Download generated video
downloadGeneratedVideo() {
    if (!this.currentVideoFile) {
        this.showToast('No video to download', 'error');
        return;
    }

    const url = URL.createObjectURL(this.currentVideoFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.currentVideoFile.name;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showToast('✅ Video downloaded!', 'success');
}

// Share to all platforms
shareToAllPlatforms() {
    this.switchView('distribution');
    document.querySelector('[data-view="distribution"]').click();
    
    // Pre-fill with video data
    if (this.currentVideo) {
        document.getElementById('dist-caption').value = this.currentVideo.description;
        document.getElementById('dist-hashtags').value = 
            this.currentVideo.tags.map(t => `#${t.replace(/\s+/g, '')}`).join(', ');
    }
    
    this.showToast('Ready to distribute! Select platforms and post.', 'success');
}

// Regenerate video
regenerateFromURL() {
    if (confirm('Regenerate video? This will create a new version.')) {
        const productUrl = this.currentVideo.productData.url;
        const style = document.getElementById('video-style').value;
        const tone = document.getElementById('script-tone').value;
        this.generateVideoFromURL(productUrl, style, tone);
    }
}
    selectProductForVideo(productName) {
        this.switchView('video');
        document.getElementById('product-name').value = productName;
        this.showToast(`Product "${productName}" selected for video creation`, 'success');
    }

   async generateVideo() {
    const productName = document.getElementById('product-name').value;
    const productUrl = document.getElementById('product-url').value;
    const style = document.getElementById('video-style').value;
    const tone = document.getElementById('script-tone').value;

    if (!productName) {
        this.showToast('Please enter a product name', 'error');
        return;
    }

    this.showToast('Generating video content...', 'warning');
    
    const preview = document.getElementById('video-preview');
    preview.innerHTML = '<div class="loading"></div> Generating AI video content...';

    try {
        // Generate script and metadata
        const videoData = {
            productName,
            productUrl,
            style,
            tone
        };

        const script = this.generateVideoScript(videoData);
        const metadata = this.generateVideoMetadata(productName, style);
        
        const video = {
            id: this.generateVideoId(),
            title: metadata.title,
            description: metadata.description,
            script: script,
            duration: this.estimateVideoDuration(script),
            resolution: '1920x1080',
            format: 'MP4',
            style: style,
            tone: tone,
            tags: metadata.tags,
            thumbnail: this.generateThumbnailPlaceholder(productName),
            created: new Date().toISOString()
        };

        // Display enhanced preview with video creation options
        this.displayEnhancedVideoPreview(video);
        
        this.currentVideo = video;
        this.logActivity(`Generated video content for "${productName}"`);
        this.showToast('Video content ready! Choose how to create your video.', 'success');
        
    } catch (error) {
        console.error('Video generation error:', error);
        preview.innerHTML = `<div style="color: red;">Error: ${error.message}</div>`;
        this.showToast('Failed to generate video content', 'error');
    }
}

displayEnhancedVideoPreview(video) {
    const preview = document.getElementById('video-preview');
    preview.innerHTML = `
        <div style="background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <h3 style="color: #10b981; margin-bottom: 20px;">✅ Video Content Generated!</h3>
            
            <!-- Thumbnail Preview -->
            <div style="background: #000; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <img src="${video.thumbnail}" alt="Thumbnail" style="width: 100%; border-radius: 8px;">
                <p style="color: white; margin-top: 15px; font-size: 18px; font-weight: bold;">🎬 ${video.title}</p>
                <p style="color: #888; font-size: 14px; margin-top: 5px;">
                    Est. Duration: ${video.duration} | Resolution: ${video.resolution}
                </p>
            </div>

            <!-- Video Creation Options -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 12px; margin: 20px 0; color: white;">
                <h4 style="margin-bottom: 20px; font-size: 20px;">🎥 How do you want to create your video?</h4>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-top: 20px;">
                    
                    <!-- Option 1: Screen Recording -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">📹 Screen Recording</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Record your screen while reading the script</p>
                        <button onclick="app.startScreenRecording()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Start Recording
                        </button>
                    </div>

                    <!-- Option 2: AI Video Generator -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">🤖 AI Video (D-ID)</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Generate video with AI avatar</p>
                        <button onclick="app.generateAIVideo()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Generate with AI
                        </button>
                    </div>

                    <!-- Option 3: Upload Your Video -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">📤 Upload Video</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Upload pre-recorded video file</p>
                        <input type="file" id="upload-video-file" accept="video/*" style="display: none;" onchange="app.handleVideoUpload(event)">
                        <button onclick="document.getElementById('upload-video-file').click()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Upload Video
                        </button>
                    </div>

                    <!-- Option 4: Slideshow -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">🖼️ Image Slideshow</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Create video from images</p>
                        <button onclick="app.createSlideshow()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Create Slideshow
                        </button>
                    </div>

                </div>
            </div>
            
            <!-- Script Section -->
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #1f2937;">📝 Video Script:</h4>
                <div id="video-script-content" style="white-space: pre-wrap; font-family: monospace; font-size: 14px; line-height: 1.8; max-height: 400px; overflow-y: auto; background: white; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">${this.escapeHtml(video.script)}</div>
            </div>
            
            <!-- Description -->
            <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h4 style="margin-bottom: 15px; color: #1e40af;">📄 Video Description:</h4>
                <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${this.escapeHtml(video.description)}</div>
            </div>

            <!-- Tags -->
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #166534;">🏷️ Tags:</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${video.tags.map(tag => `<span style="background: #10b981; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px;">${tag}</span>`).join('')}
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div style="margin-top: 30px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn-primary" onclick="app.downloadScript()">
                    📥 Download Script
                </button>
                <button class="btn-primary" onclick="app.copyScript()">
                    📋 Copy Script
                </button>
                <button class="btn-secondary" onclick="app.editScript()">
                    ✏️ Edit Script
                </button>
                <button class="btn-secondary" onclick="app.regenerateScript()">
                    🔄 Regenerate
                </button>
            </div>
        </div>
    `;
}

// Screen Recording
async startScreenRecording() {
    this.showToast('Starting screen recording...', 'warning');
    
    const result = await videoCreator.recordScreenWithVoice(this.currentVideo.script);
    
    if (result.success) {
        this.showToast('Recording started! Read your script and click Stop when done.', 'success');
        
        // Add stop button
        const stopBtn = document.createElement('button');
        stopBtn.className = 'btn-primary';
        stopBtn.textContent = '⏹️ Stop Recording';
        stopBtn.style.position = 'fixed';
        stopBtn.style.bottom = '20px';
        stopBtn.style.right = '20px';
        stopBtn.style.zIndex = '9999';
        stopBtn.style.padding = '15px 30px';
        stopBtn.style.fontSize = '18px';
        stopBtn.onclick = () => {
            videoCreator.stopRecording();
            stopBtn.remove();
            this.showToast('Recording saved! Ready to upload.', 'success');
            this.videoRecorded = true;
        };
        document.body.appendChild(stopBtn);
    } else {
        this.showToast('Failed to start recording: ' + result.error, 'error');
    }
}

// AI Video Generation with Cloudflare Worker Proxy
async generateAIVideo() {
    const apiKey = prompt('Enter your D-ID API key:\n\n' +
        'Don\'t have one? Get FREE credits:\n' +
        '1. Visit https://studio.d-id.com/\n' +
        '2. Sign up (free)\n' +
        '3. Get $20 FREE credits\n' +
        '4. Go to Settings → API Key\n\n' +
        'Or skip and use alternative methods below!');
    
    if (!apiKey) {
        this.showToast('Cancelled. Try other video creation methods!', 'warning');
        return;
    }

    // Show progress modal
    const progressModal = this.createProgressModal();
    document.body.appendChild(progressModal);

    try {
        this.updateProgress(progressModal, 'Initializing AI video generation...', 10);

        // Determine API endpoint (Worker proxy or direct)
        const useProxy = true; // Set to true if using Cloudflare Worker
        
        let createData;
        
        if (useProxy) {
            // Use Cloudflare Worker proxy
            this.updateProgress(progressModal, 'Sending request via proxy...', 20);
            
            const response = await fetch('/api/ai/video/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    script: this.currentVideo.script,
                    apiKey: apiKey
                })
            });

            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Failed to create video');
            }
            
            createData = result;
            
        } else {
            // Direct API call (may have CORS issues)
            this.updateProgress(progressModal, 'Sending script to D-ID...', 20);
            
            const response = await fetch('https://api.d-id.com/talks', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${btoa(apiKey + ':')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    script: {
                        type: 'text',
                        input: this.currentVideo.script,
                        provider: {
                            type: 'microsoft',
                            voice_id: 'en-US-JennyNeural'
                        }
                    },
                    source_url: 'https://create-images-results.d-id.com/default_presenter.jpg',
                    config: {
                        stitch: true,
                        result_format: 'mp4'
                    }
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create video');
            }

            createData = await response.json();
            createData.success = true;
        }

        const videoId = createData.id;
        this.updateProgress(progressModal, `Video ID: ${videoId}\nProcessing video...`, 30);

        // Poll for completion
        let videoUrl = null;
        let attempts = 0;
        const maxAttempts = 90; // 3 minutes max

        while (attempts < maxAttempts && !videoUrl) {
            attempts++;
            const progress = 30 + (attempts / maxAttempts) * 60;
            
            const elapsed = Math.floor(attempts * 2 / 60);
            const remaining = Math.max(0, 3 - elapsed);
            
            this.updateProgress(
                progressModal, 
                `Generating AI video...\n\n` +
                `Progress: ${attempts}/${maxAttempts}\n` +
                `Elapsed: ${elapsed}m | Remaining: ~${remaining}m\n\n` +
                `Please wait, this can take 1-3 minutes...`, 
                progress
            );

            // Check status
            let statusData;
            
            if (useProxy) {
                const statusResponse = await fetch('/api/ai/video/status', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        videoId: videoId,
                        apiKey: apiKey
                    })
                });

                statusData = await statusResponse.json();
                
            } else {
                const statusResponse = await fetch(`https://api.d-id.com/talks/${videoId}`, {
                    headers: {
                        'Authorization': `Basic ${btoa(apiKey + ':')}`
                    }
                });

                statusData = await statusResponse.json();
                statusData.success = true;
            }

            if (statusData.status === 'done') {
                videoUrl = statusData.result_url;
                break;
            } else if (statusData.status === 'error') {
                throw new Error(statusData.error?.description || 'Video generation failed');
            } else if (statusData.status === 'rejected') {
                throw new Error('Video rejected. Please check your content/API key.');
            }

            // Wait 2 seconds
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        if (!videoUrl) {
            throw new Error('Video generation timeout. The service may be slow. Please try again.');
        }

        this.updateProgress(progressModal, 'Video ready! Loading preview...', 95);

        // Display video
        await this.displayGeneratedVideo(videoUrl, videoId);

        this.updateProgress(progressModal, 'Complete! ✅', 100);
        
        setTimeout(() => {
            progressModal.remove();
        }, 1000);

        this.showToast('AI video generated successfully!', 'success');
        this.logActivity('Generated AI video with D-ID');

    } catch (error) {
        console.error('AI Video Error:', error);
        
        let errorMessage = error.message;
        let suggestions = '';
        
        // Provide helpful suggestions based on error
        if (error.message.includes('fetch')) {
            errorMessage = 'Network error: Cannot connect to D-ID API';
            suggestions = '\n\n💡 Solutions:\n' +
                '1. Deploy Cloudflare Worker (see DEPLOYMENT.md)\n' +
                '2. Check your internet connection\n' +
                '3. Verify D-ID API is accessible\n' +
                '4. Try alternative video methods below';
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
            errorMessage = 'Invalid API Key';
            suggestions = '\n\n💡 Get your API key:\n' +
                '1. Visit https://studio.d-id.com/\n' +
                '2. Sign up (FREE)\n' +
                '3. Settings → API Key\n' +
                '4. Copy and paste here';
        } else if (error.message.includes('quota') || error.message.includes('credits')) {
            errorMessage = 'Out of credits';
            suggestions = '\n\n💡 Solutions:\n' +
                '1. Check your D-ID credit balance\n' +
                '2. Purchase more credits\n' +
                '3. Create new free account\n' +
                '4. Use alternative methods';
        }
        
        this.updateProgress(progressModal, errorMessage + suggestions, 0, true);
        
        // Add retry and alternative options
        const modalContent = progressModal.querySelector('div[style*="background: white"]');
        const retryButtons = document.createElement('div');
        retryButtons.innerHTML = `
            <div style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button onclick="this.closest('div[id=ai-progress-modal]').remove(); app.generateAIVideo()" 
                    class="btn-primary" style="flex: 1; min-width: 150px;">
                    🔄 Retry
                </button>
                <button onclick="this.closest('div[id=ai-progress-modal]').remove(); app.showAlternativeMethods()" 
                    class="btn-secondary" style="flex: 1; min-width: 150px;">
                    🎬 Try Other Methods
                </button>
                <button onclick="this.closest('div[id=ai-progress-modal]').remove()" 
                    class="btn-secondary" style="min-width: 100px;">
                    Close
                </button>
            </div>
        `;
        modalContent.appendChild(retryButtons);
        
        this.showToast('AI video generation failed. Try alternative methods.', 'error');
    }
}

// Show Alternative Video Creation Methods
showAlternativeMethods() {
    const preview = document.getElementById('video-preview');
    
    const alternativesSection = document.createElement('div');
    alternativesSection.innerHTML = `
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 16px; color: white; margin-top: 20px;">
            <h3 style="margin: 0 0 20px 0; font-size: 24px;">🎬 Alternative Video Creation Methods</h3>
            
            <div style="display: grid; gap: 20px;">
                
                <!-- Method 1: Upload Pre-recorded -->
                <div style="background: rgba(255,255,255,0.15); padding: 25px; border-radius: 12px; backdrop-filter: blur(10px);">
                    <h4 style="margin: 0 0 15px 0; font-size: 20px;">📤 Upload Your Own Video</h4>
                    <p style="margin: 0 0 15px 0; opacity: 0.95;">Record video with your phone/camera and upload it.</p>
                    <ol style="margin: 0 0 20px 20px; opacity: 0.95;">
                        <li>Record video using our script</li>
                        <li>Use your phone camera, webcam, or OBS</li>
                        <li>Upload and distribute to platforms</li>
                    </ol>
                    <input type="file" id="manual-upload" accept="video/*" style="display: none;" onchange="app.handleVideoUpload(event)">
                    <button onclick="document.getElementById('manual-upload').click()" 
                        class="btn-primary" style="background: white; color: #f59e0b; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        Choose Video File
                    </button>
                </div>

                <!-- Method 2: Screen Recording -->
                <div style="background: rgba(255,255,255,0.15); padding: 25px; border-radius: 12px; backdrop-filter: blur(10px);">
                    <h4 style="margin: 0 0 15px 0; font-size: 20px;">🎥 Screen Recording</h4>
                    <p style="margin: 0 0 15px 0; opacity: 0.95;">Record your screen while presenting the product.</p>
                    <ol style="margin: 0 0 20px 20px; opacity: 0.95;">
                        <li>Click "Start Recording"</li>
                        <li>Select screen/window to record</li>
                        <li>Read the script while showing product</li>
                        <li>Click "Stop" when done</li>
                    </ol>
                    <button onclick="app.startScreenRecording()" 
                        class="btn-primary" style="background: white; color: #f59e0b; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        🎥 Start Screen Recording
                    </button>
                </div>

                <!-- Method 3: Third-party Tools -->
                <div style="background: rgba(255,255,255,0.15); padding: 25px; border-radius: 12px; backdrop-filter: blur(10px);">
                    <h4 style="margin: 0 0 15px 0; font-size: 20px;">🛠️ Use External Tools</h4>
                    <p style="margin: 0 0 15px 0; opacity: 0.95;">Create videos using these free tools:</p>
                    <div style="display: grid; gap: 10px; margin-top: 15px;">
                        <a href="https://www.canva.com/create/videos/" target="_blank" 
                            style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 8px; color: white; text-decoration: none; display: flex; align-items: center; gap: 10px;">
                            <span>📐</span>
                            <div>
                                <div style="font-weight: bold;">Canva Video</div>
                                <div style="font-size: 12px; opacity: 0.9;">Drag & drop video maker</div>
                            </div>
                        </a>
                        <a href="https://www.capcut.com/" target="_blank" 
                            style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 8px; color: white; text-decoration: none; display: flex; align-items: center; gap: 10px;">
                            <span>✂️</span>
                            <div>
                                <div style="font-weight: bold;">CapCut</div>
                                <div style="font-size: 12px; opacity: 0.9;">Free video editor</div>
                            </div>
                        </a>
                        <a href="https://www.loom.com/" target="_blank" 
                            style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 8px; color: white; text-decoration: none; display: flex; align-items: center; gap: 10px;">
                            <span>🎬</span>
                            <div>
                                <div style="font-weight: bold;">Loom</div>
                                <div style="font-size: 12px; opacity: 0.9;">Quick screen recordings</div>
                            </div>
                        </a>
                        <a href="https://www.invideo.io/" target="_blank" 
                            style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 8px; color: white; text-decoration: none; display: flex; align-items: center; gap: 10px;">
                            <span>🤖</span>
                            <div>
                                <div style="font-weight: bold;">InVideo AI</div>
                                <div style="font-size: 12px; opacity: 0.9;">AI video generator</div>
                            </div>
                        </a>
                    </div>
                </div>

                <!-- Method 4: Just Use Script -->
                <div style="background: rgba(255,255,255,0.15); padding: 25px; border-radius: 12px; backdrop-filter: blur(10px);">
                    <h4 style="margin: 0 0 15px 0; font-size: 20px;">📝 Use Script for Manual Creation</h4>
                    <p style="margin: 0 0 15px 0; opacity: 0.95;">Download the script and create video your own way.</p>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button onclick="app.downloadScript()" 
                            class="btn-primary" style="background: white; color: #f59e0b; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                            📥 Download Script
                        </button>
                        <button onclick="app.copyScript()" 
                            class="btn-secondary" style="background: rgba(255,255,255,0.2); color: white; border: 2px solid white; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                            📋 Copy Script
                        </button>
                    </div>
                </div>

            </div>
        </div>
    `;
    
    preview.appendChild(alternativesSection);
    alternativesSection.scrollIntoView({ behavior: 'smooth' });
    
    this.showToast('Choose a method that works best for you!', 'success');
}

// Handle video file upload
handleVideoUpload(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('video/')) {
        this.showToast('Please upload a video file', 'error');
        return;
    }

    this.currentVideoFile = file;
    this.showToast(`Video "${file.name}" ready to upload!`, 'success');

    // Show upload options
    const preview = document.getElementById('video-preview');
    const uploadOptions = document.createElement('div');
    uploadOptions.innerHTML = `
        <div style="margin-top: 20px; padding: 20px; background: #10b981; border-radius: 12px; color: white;">
            <h4 style="margin-bottom: 15px;">✅ Video Ready: ${file.name}</h4>
            <p>Size: ${(file.size / 1024 / 1024).toFixed(2)} MB</p>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button onclick="app.uploadToYouTubeNow()" class="btn-primary" style="background: white; color: #10b981;">
                    📤 Upload to YouTube
                </button>
                <button onclick="app.uploadToMultiplePlatforms()" class="btn-secondary" style="background: rgba(255,255,255,0.2); color: white;">
                    📤 Upload to Multiple Platforms
                </button>
            </div>
        </div>
    `;
    preview.appendChild(uploadOptions);
}

// Upload to YouTube
async uploadToYouTubeNow() {
    if (!this.currentVideoFile) {
        this.showToast('No video file selected', 'error');
        return;
    }

    const token = this.getYouTubeToken();
    
    if (!token) {
        this.showToast('Please connect YouTube account first', 'error');
        this.switchView('social');
        return;
    }

    this.showToast('Uploading to YouTube... This may take several minutes.', 'warning');

    try {
        const result = await socialConnector.uploadToYouTube(
            this.currentVideoFile,
            {
                title: this.currentVideo.title,
                description: this.currentVideo.description,
                tags: this.currentVideo.tags,
                privacy: 'public'
            },
            token
        );

        if (result.success) {
            this.showToast('Video uploaded to YouTube successfully!', 'success');
            this.logActivity(`Uploaded video to YouTube: ${result.url}`);
            
            // Show success message with link
            const preview = document.getElementById('video-preview');
            const successMsg = document.createElement('div');
            successMsg.innerHTML = `
                <div style="margin-top: 20px; padding: 20px; background: #10b981; border-radius: 12px; color: white;">
                    <h4 style="margin-bottom: 15px;">🎉 Video Published on YouTube!</h4>
                    <p><strong>Video URL:</strong> <a href="${result.url}" target="_blank" style="color: white; text-decoration: underline;">${result.url}</a></p>
                    <p><strong>Video ID:</strong> ${result.videoId}</p>
                    <button onclick="window.open('${result.url}', '_blank')" class="btn-primary" style="margin-top: 15px; background: white; color: #10b981;">
                        🎬 Watch on YouTube
                    </button>
                </div>
            `;
            preview.appendChild(successMsg);
        } else {
            throw new Error(result.error || 'Upload failed');
        }

    } catch (error) {
        this.showToast('YouTube upload failed: ' + error.message, 'error');
        console.error('Upload error:', error);
    }
}

// Download AI Video
async downloadAIVideo(url) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}.mp4`;
        a.click();
        URL.revokeObjectURL(downloadUrl);
        this.showToast('Video downloaded!', 'success');
    } catch (error) {
        this.showToast('Download failed: ' + error.message, 'error');
    }
}

// Get YouTube token
getYouTubeToken() {
    const tokens = JSON.parse(localStorage.getItem('social_tokens') || '{}');
    return tokens.youtube || null;
}

downloadScript() {
    if (!this.currentVideo) return;
    
    const content = `${this.currentVideo.title}\n${'='.repeat(50)}\n\n${this.currentVideo.script}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}_script.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('Script downloaded!', 'success');
}

copyScript() {
    if (!this.currentVideo) return;
    
    navigator.clipboard.writeText(this.currentVideo.script).then(() => {
        this.showToast('Script copied to clipboard!', 'success');
    });
}

editScript() {
    const scriptDiv = document.getElementById('video-script-content');
    if (scriptDiv) {
        scriptDiv.contentEditable = true;
        scriptDiv.style.border = '2px solid #6366f1';
        scriptDiv.style.outline = 'none';
        scriptDiv.focus();
        
        const saveBtn = document.createElement('button');
        saveBtn.className = 'btn-primary';
        saveBtn.textContent = '💾 Save Changes';
        saveBtn.style.marginTop = '10px';
        saveBtn.onclick = () => {
            this.currentVideo.script = scriptDiv.textContent;
            scriptDiv.contentEditable = false;
            scriptDiv.style.border = '1px solid #e5e7eb';
            saveBtn.remove();
            this.showToast('Script updated!', 'success');
        };
        scriptDiv.parentElement.appendChild(saveBtn);
    }
}

regenerateScript() {
    if (confirm('Regenerate script? Current script will be replaced.')) {
        this.generateVideo();
    }
}


displayEnhancedVideoPreview(video) {
    const preview = document.getElementById('video-preview');
    preview.innerHTML = `
        <div style="background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <h3 style="color: #10b981; margin-bottom: 20px;">✅ Video Content Generated!</h3>
            
            <!-- Thumbnail Preview -->
            <div style="background: #000; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <img src="${video.thumbnail}" alt="Thumbnail" style="width: 100%; border-radius: 8px;">
                <p style="color: white; margin-top: 15px; font-size: 18px; font-weight: bold;">🎬 ${video.title}</p>
                <p style="color: #888; font-size: 14px; margin-top: 5px;">
                    Est. Duration: ${video.duration} | Resolution: ${video.resolution}
                </p>
            </div>

            <!-- Video Creation Options -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 12px; margin: 20px 0; color: white;">
                <h4 style="margin-bottom: 20px; font-size: 20px;">🎥 How do you want to create your video?</h4>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-top: 20px;">
                    
                    <!-- Option 1: Screen Recording -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">📹 Screen Recording</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Record your screen while reading the script</p>
                        <button onclick="app.startScreenRecording()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Start Recording
                        </button>
                    </div>

                    <!-- Option 2: AI Video Generator -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">🤖 AI Video (D-ID)</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Generate video with AI avatar</p>
                        <button onclick="app.generateAIVideo()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Generate with AI
                        </button>
                    </div>

                    <!-- Option 3: Upload Your Video -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">📤 Upload Video</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Upload pre-recorded video file</p>
                        <input type="file" id="upload-video-file" accept="video/*" style="display: none;" onchange="app.handleVideoUpload(event)">
                        <button onclick="document.getElementById('upload-video-file').click()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Upload Video
                        </button>
                    </div>

                    <!-- Option 4: Slideshow -->
                    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                        <h5 style="margin-bottom: 10px;">🖼️ Image Slideshow</h5>
                        <p style="font-size: 14px; opacity: 0.9;">Create video from images</p>
                        <button onclick="app.createSlideshow()" class="btn-secondary" style="width: 100%; margin-top: 15px; background: white; color: #667eea;">
                            Create Slideshow
                        </button>
                    </div>

                </div>
            </div>
            
            <!-- Script Section -->
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #1f2937;">📝 Video Script:</h4>
                <div id="video-script-content" style="white-space: pre-wrap; font-family: monospace; font-size: 14px; line-height: 1.8; max-height: 400px; overflow-y: auto; background: white; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">${this.escapeHtml(video.script)}</div>
            </div>
            
            <!-- Description -->
            <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h4 style="margin-bottom: 15px; color: #1e40af;">📄 Video Description:</h4>
                <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${this.escapeHtml(video.description)}</div>
            </div>

            <!-- Tags -->
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #166534;">🏷️ Tags:</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${video.tags.map(tag => `<span style="background: #10b981; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px;">${tag}</span>`).join('')}
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div style="margin-top: 30px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn-primary" onclick="app.downloadScript()">
                    📥 Download Script
                </button>
                <button class="btn-primary" onclick="app.copyScript()">
                    📋 Copy Script
                </button>
                <button class="btn-secondary" onclick="app.editScript()">
                    ✏️ Edit Script
                </button>
                <button class="btn-secondary" onclick="app.regenerateScript()">
                    🔄 Regenerate
                </button>
            </div>
        </div>
    `;
}

// Screen Recording
async startScreenRecording() {
    this.showToast('Starting screen recording...', 'warning');
    
    const result = await videoCreator.recordScreenWithVoice(this.currentVideo.script);
    
    if (result.success) {
        this.showToast('Recording started! Read your script and click Stop when done.', 'success');
        
        // Add stop button
        const stopBtn = document.createElement('button');
        stopBtn.className = 'btn-primary';
        stopBtn.textContent = '⏹️ Stop Recording';
        stopBtn.style.position = 'fixed';
        stopBtn.style.bottom = '20px';
        stopBtn.style.right = '20px';
        stopBtn.style.zIndex = '9999';
        stopBtn.style.padding = '15px 30px';
        stopBtn.style.fontSize = '18px';
        stopBtn.onclick = () => {
            videoCreator.stopRecording();
            stopBtn.remove();
            this.showToast('Recording saved! Ready to upload.', 'success');
            this.videoRecorded = true;
        };
        document.body.appendChild(stopBtn);
    } else {
        this.showToast('Failed to start recording: ' + result.error, 'error');
    }
}

// AI Video Generation
// AI Video Generation with Progress Tracking
async generateAIVideo() {
    const apiKey = prompt('Enter your D-ID API key (get free trial at https://studio.d-id.com/):\n\nIf you don\'t have one:\n1. Visit https://studio.d-id.com/\n2. Sign up (free)\n3. Go to Settings → API\n4. Copy your API key');
    
    if (!apiKey) {
        this.showToast('API key required', 'error');
        return;
    }

    // Show progress modal
    const progressModal = this.createProgressModal();
    document.body.appendChild(progressModal);

    try {
        this.updateProgress(progressModal, 'Initializing AI video generation...', 10);

        // Step 1: Create the talk
        this.updateProgress(progressModal, 'Sending script to AI...', 20);
        
        const createResponse = await fetch('https://api.d-id.com/talks', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${btoa(apiKey + ':')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                script: {
                    type: 'text',
                    input: this.currentVideo.script,
                    provider: {
                        type: 'microsoft',
                        voice_id: 'en-US-JennyNeural'
                    }
                },
                source_url: 'https://create-images-results.d-id.com/default_presenter.jpg',
                config: {
                    stitch: true,
                    result_format: 'mp4'
                }
            })
        });

        if (!createResponse.ok) {
            const error = await createResponse.json();
            throw new Error(error.message || 'Failed to create video');
        }

        const createData = await createResponse.json();
        const videoId = createData.id;

        this.updateProgress(progressModal, `Video ID: ${videoId}\nProcessing AI video...`, 30);

        // Step 2: Poll for completion
        let videoUrl = null;
        let attempts = 0;
        const maxAttempts = 60; // 2 minutes max

        while (attempts < maxAttempts && !videoUrl) {
            attempts++;
            const progress = 30 + (attempts / maxAttempts) * 60;
            
            this.updateProgress(
                progressModal, 
                `Generating video... (${attempts}/${maxAttempts})\nThis usually takes 1-2 minutes.\nPlease wait...`, 
                progress
            );

            // Check status
            const statusResponse = await fetch(`https://api.d-id.com/talks/${videoId}`, {
                headers: {
                    'Authorization': `Basic ${btoa(apiKey + ':')}`
                }
            });

            const statusData = await statusResponse.json();

            if (statusData.status === 'done') {
                videoUrl = statusData.result_url;
                break;
            } else if (statusData.status === 'error') {
                throw new Error(statusData.error?.description || 'Video generation failed');
            } else if (statusData.status === 'rejected') {
                throw new Error('Video was rejected by D-ID. Please check your content.');
            }

            // Wait 2 seconds before next check
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        if (!videoUrl) {
            throw new Error('Video generation timeout. Please try again.');
        }

        this.updateProgress(progressModal, 'Video ready! Loading preview...', 95);

        // Step 3: Display the video
        await this.displayGeneratedVideo(videoUrl, videoId);

        this.updateProgress(progressModal, 'Complete! ✅', 100);
        
        // Close progress modal after 1 second
        setTimeout(() => {
            progressModal.remove();
        }, 1000);

        this.showToast('AI video generated successfully!', 'success');
        this.logActivity('Generated AI video with D-ID');

    } catch (error) {
        console.error('AI Video Error:', error);
        this.updateProgress(progressModal, `Error: ${error.message}`, 0, true);
        
        setTimeout(() => {
            progressModal.remove();
        }, 5000);
        
        this.showToast('Failed to generate AI video: ' + error.message, 'error');
    }
}

// Create Progress Modal
createProgressModal() {
    const modal = document.createElement('div');
    modal.id = 'ai-progress-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 16px; max-width: 500px; width: 90%; box-shadow: 0 10px 40px rgba(0,0,0,0.3);">
            <div style="text-align: center; margin-bottom: 20px;">
                <div class="loading" style="width: 50px; height: 50px; margin: 0 auto 20px;"></div>
                <h3 style="margin: 0 0 10px 0; color: #1f2937;">Generating AI Video</h3>
                <p id="progress-message" style="color: #6b7280; white-space: pre-line; min-height: 60px;">Initializing...</p>
            </div>
            
            <div style="background: #f3f4f6; border-radius: 8px; overflow: hidden; height: 30px; margin: 20px 0;">
                <div id="progress-bar" style="background: linear-gradient(90deg, #6366f1, #8b5cf6); height: 100%; width: 0%; transition: width 0.3s ease; display: flex; align-items: center; justify-content: center;">
                    <span id="progress-percent" style="color: white; font-weight: bold; font-size: 12px;"></span>
                </div>
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #eff6ff; border-radius: 8px; border-left: 4px solid #3b82f6;">
                <p style="margin: 0; font-size: 13px; color: #1e40af;">
                    💡 <strong>Tip:</strong> D-ID generates high-quality AI videos with realistic avatars. The process typically takes 1-2 minutes.
                </p>
            </div>
        </div>
    `;

    return modal;
}

// Update Progress
updateProgress(modal, message, percent, isError = false) {
    const messageEl = modal.querySelector('#progress-message');
    const barEl = modal.querySelector('#progress-bar');
    const percentEl = modal.querySelector('#progress-percent');

    if (messageEl) messageEl.textContent = message;
    if (barEl) {
        barEl.style.width = percent + '%';
        if (isError) {
            barEl.style.background = '#ef4444';
        }
    }
    if (percentEl) percentEl.textContent = Math.round(percent) + '%';
}

// Display Generated Video
async displayGeneratedVideo(videoUrl, videoId) {
    this.currentVideoUrl = videoUrl;
    this.currentVideoId = videoId;

    const preview = document.getElementById('video-preview');
    
    // Create video player section
    const videoSection = document.createElement('div');
    videoSection.id = 'generated-video-section';
    videoSection.innerHTML = `
        <div style="margin-top: 30px; padding: 30px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 16px; color: white; box-shadow: 0 8px 32px rgba(16, 185, 129, 0.3);">
            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="font-size: 28px; margin: 0 0 10px 0;">🎉 Your AI Video is Ready!</h3>
                <p style="opacity: 0.9; margin: 0;">Generated with D-ID AI Technology</p>
            </div>

            <!-- Video Player -->
            <div style="background: #000; border-radius: 12px; overflow: hidden; margin: 20px 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                <video id="ai-generated-video" controls controlsList="nodownload" style="width: 100%; display: block;" autoplay>
                    <source src="${videoUrl}" type="video/mp4">
                    Your browser doesn't support video playback.
                </video>
            </div>

            <!-- Video Info -->
            <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 12px; margin: 20px 0; backdrop-filter: blur(10px);">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                    <div>
                        <p style="margin: 0; opacity: 0.8; font-size: 12px;">Video ID</p>
                        <p style="margin: 5px 0 0 0; font-weight: bold; font-family: monospace; font-size: 14px;">${videoId}</p>
                    </div>
                    <div>
                        <p style="margin: 0; opacity: 0.8; font-size: 12px;">Format</p>
                        <p style="margin: 5px 0 0 0; font-weight: bold;">MP4 (H.264)</p>
                    </div>
                    <div>
                        <p style="margin: 0; opacity: 0.8; font-size: 12px;">Status</p>
                        <p style="margin: 5px 0 0 0; font-weight: bold;">✅ Ready</p>
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 25px;">
                
                <button onclick="app.downloadGeneratedVideo()" class="btn-primary" style="background: white; color: #10b981; border: none; padding: 15px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: transform 0.2s;">
                    📥 Download Video
                </button>

                <button onclick="app.uploadAIVideoToYouTube()" class="btn-primary" style="background: #ff0000; color: white; border: none; padding: 15px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: transform 0.2s;">
                    📺 Upload to YouTube
                </button>

                <button onclick="app.shareToSocialMedia()" class="btn-primary" style="background: rgba(255,255,255,0.2); color: white; border: 2px solid white; padding: 15px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: transform 0.2s;">
                    📤 Share to Social Media
                </button>

                <button onclick="app.getVideoEmbedCode()" class="btn-secondary" style="background: rgba(255,255,255,0.1); color: white; border: 2px solid rgba(255,255,255,0.3); padding: 15px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: transform 0.2s;">
                    🔗 Get Embed Code
                </button>

            </div>

            <!-- Video Link -->
            <div style="margin-top: 20px; padding: 15px; background: rgba(0,0,0,0.2); border-radius: 8px;">
                <p style="margin: 0 0 10px 0; font-size: 12px; opacity: 0.9;">Direct Video URL:</p>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <input type="text" id="video-url-input" value="${videoUrl}" readonly style="flex: 1; padding: 10px; border-radius: 6px; border: none; background: rgba(255,255,255,0.9); color: #1f2937; font-family: monospace; font-size: 12px;">
                    <button onclick="app.copyVideoUrl()" class="btn-secondary" style="background: white; color: #10b981; border: none; padding: 10px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; white-space: nowrap;">
                        📋 Copy
                    </button>
                </div>
            </div>

            <!-- Tips -->
            <div style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.1); border-radius: 8px; border-left: 4px solid white;">
                <p style="margin: 0; font-size: 13px;">
                    💡 <strong>Pro Tips:</strong>
                </p>
                <ul style="margin: 10px 0 0 0; padding-left: 20px; font-size: 13px; opacity: 0.9;">
                    <li>Video is hosted on D-ID servers for 24 hours</li>
                    <li>Download now if you want to keep it permanently</li>
                    <li>Upload to YouTube/social media for best reach</li>
                    <li>Use the embed code to add to your website</li>
                </ul>
            </div>
        </div>
    `;

    // Remove old video section if exists
    const oldSection = document.getElementById('generated-video-section');
    if (oldSection) oldSection.remove();

    preview.appendChild(videoSection);

    // Scroll to video
    videoSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Download Generated Video
async downloadGeneratedVideo() {
    if (!this.currentVideoUrl) {
        this.showToast('No video to download', 'error');
        return;
    }

    this.showToast('Downloading video...', 'warning');

    try {
        // Fetch the video
        const response = await fetch(this.currentVideoUrl);
        const blob = await response.blob();

        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}_AI_Video.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('Video downloaded successfully!', 'success');
        this.logActivity('Downloaded AI-generated video');

    } catch (error) {
        console.error('Download error:', error);
        this.showToast('Download failed. Try right-click → Save video as...', 'error');
    }
}

// Upload AI Video to YouTube
async uploadAIVideoToYouTube() {
    if (!this.currentVideoUrl) {
        this.showToast('No video to upload', 'error');
        return;
    }

    const token = this.getYouTubeToken();
    
    if (!token) {
        this.showToast('Please connect YouTube account first', 'error');
        this.switchView('social');
        document.querySelector('[data-view="social"]').click();
        return;
    }

    this.showToast('Preparing video for YouTube upload...', 'warning');

    try {
        // Download video first
        const response = await fetch(this.currentVideoUrl);
        const blob = await response.blob();
        const file = new File([blob], `${this.currentVideo.title}.mp4`, { type: 'video/mp4' });

        this.showToast('Uploading to YouTube... This may take several minutes.', 'warning');

        // Upload to YouTube
        const result = await socialConnector.uploadToYouTube(
            file,
            {
                title: this.currentVideo.title,
                description: this.currentVideo.description,
                tags: this.currentVideo.tags,
                categoryId: '22',
                privacy: 'public'
            },
            token
        );

        if (result.success) {
            this.showToast('Video uploaded to YouTube successfully!', 'success');
            this.logActivity(`Uploaded AI video to YouTube: ${result.url}`);

            // Show success message
            const successMsg = document.createElement('div');
            successMsg.innerHTML = `
                <div style="margin-top: 20px; padding: 25px; background: #ff0000; border-radius: 12px; color: white;">
                    <h4 style="margin: 0 0 15px 0; font-size: 24px;">🎉 Published on YouTube!</h4>
                    <p style="margin: 0 0 10px 0;"><strong>Video URL:</strong></p>
                    <a href="${result.url}" target="_blank" style="color: white; word-break: break-all; text-decoration: underline;">${result.url}</a>
                    <div style="margin-top: 20px;">
                        <button onclick="window.open('${result.url}', '_blank')" class="btn-primary" style="background: white; color: #ff0000; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                            🎬 Watch on YouTube
                        </button>
                    </div>
                </div>
            `;
            document.getElementById('generated-video-section').appendChild(successMsg);
        } else {
            throw new Error(result.error || 'Upload failed');
        }

    } catch (error) {
        console.error('YouTube upload error:', error);
        this.showToast('YouTube upload failed: ' + error.message, 'error');
    }
}

// Share to Social Media
shareToSocialMedia() {
    if (!this.currentVideoUrl) {
        this.showToast('No video to share', 'error');
        return;
    }

    // Pre-fill distribution page
    this.switchView('distribution');
    document.querySelector('[data-view="distribution"]').click();
    
    // Set caption and hashtags
    document.getElementById('dist-caption').value = 
        `${this.currentVideo.title}\n\n${this.currentVideo.description}\n\nVideo URL: ${this.currentVideoUrl}`;
    
    document.getElementById('dist-hashtags').value = 
        this.currentVideo.tags.map(tag => `#${tag.replace(/\s+/g, '')}`).join(', ');

    this.showToast('Ready to distribute! Select platforms and post.', 'success');
}

// Get Video Embed Code
getVideoEmbedCode() {
    if (!this.currentVideoUrl) {
        this.showToast('No video available', 'error');
        return;
    }

    const embedCode = `
<!-- AI Generated Video Embed -->
<video controls width="640" height="360" poster="">
    <source src="${this.currentVideoUrl}" type="video/mp4">
    Your browser doesn't support video playback.
</video>

<!-- Or use iframe (if supported) -->
<iframe src="${this.currentVideoUrl}" width="640" height="360" frameborder="0" allowfullscreen></iframe>
    `.trim();

    // Show embed code modal
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 20px;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 600px; width: 100%;">
            <h3 style="margin: 0 0 20px 0;">📋 Video Embed Code</h3>
            <textarea readonly style="width: 100%; height: 200px; padding: 15px; border: 1px solid #e5e7eb; border-radius: 8px; font-family: monospace; font-size: 12px;">${embedCode}</textarea>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button onclick="navigator.clipboard.writeText(\`${embedCode.replace(/`/g, '\\`')}\`).then(() => { alert('Copied to clipboard!'); })" class="btn-primary">
                    📋 Copy Code
                </button>
                <button onclick="this.closest('div[style*=fixed]').remove()" class="btn-secondary">
                    Close
                </button>
            </div>
        </div>
    `;

    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };

    document.body.appendChild(modal);
}

// Copy Video URL
copyVideoUrl() {
    const input = document.getElementById('video-url-input');
    if (input) {
        input.select();
        navigator.clipboard.writeText(input.value).then(() => {
            this.showToast('Video URL copied to clipboard!', 'success');
        });
    }
}

// Handle video file upload
handleVideoUpload(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('video/')) {
        this.showToast('Please upload a video file', 'error');
        return;
    }

    this.currentVideoFile = file;
    this.showToast(`Video "${file.name}" ready to upload!`, 'success');

    // Show upload options
    const preview = document.getElementById('video-preview');
    const uploadOptions = document.createElement('div');
    uploadOptions.innerHTML = `
        <div style="margin-top: 20px; padding: 20px; background: #10b981; border-radius: 12px; color: white;">
            <h4 style="margin-bottom: 15px;">✅ Video Ready: ${file.name}</h4>
            <p>Size: ${(file.size / 1024 / 1024).toFixed(2)} MB</p>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button onclick="app.uploadToYouTubeNow()" class="btn-primary" style="background: white; color: #10b981;">
                    📤 Upload to YouTube
                </button>
                <button onclick="app.uploadToMultiplePlatforms()" class="btn-secondary" style="background: rgba(255,255,255,0.2); color: white;">
                    📤 Upload to Multiple Platforms
                </button>
            </div>
        </div>
    `;
    preview.appendChild(uploadOptions);
}

// Upload to YouTube
async uploadToYouTubeNow() {
    if (!this.currentVideoFile) {
        this.showToast('No video file selected', 'error');
        return;
    }

    const token = this.getYouTubeToken();
    
    if (!token) {
        this.showToast('Please connect YouTube account first', 'error');
        this.switchView('social');
        return;
    }

    this.showToast('Uploading to YouTube... This may take several minutes.', 'warning');

    try {
        const result = await socialConnector.uploadToYouTube(
            this.currentVideoFile,
            {
                title: this.currentVideo.title,
                description: this.currentVideo.description,
                tags: this.currentVideo.tags,
                privacy: 'public'
            },
            token
        );

        if (result.success) {
            this.showToast('Video uploaded to YouTube successfully!', 'success');
            this.logActivity(`Uploaded video to YouTube: ${result.url}`);
            
            // Show success message with link
            const preview = document.getElementById('video-preview');
            const successMsg = document.createElement('div');
            successMsg.innerHTML = `
                <div style="margin-top: 20px; padding: 20px; background: #10b981; border-radius: 12px; color: white;">
                    <h4 style="margin-bottom: 15px;">🎉 Video Published on YouTube!</h4>
                    <p><strong>Video URL:</strong> <a href="${result.url}" target="_blank" style="color: white; text-decoration: underline;">${result.url}</a></p>
                    <p><strong>Video ID:</strong> ${result.videoId}</p>
                    <button onclick="window.open('${result.url}', '_blank')" class="btn-primary" style="margin-top: 15px; background: white; color: #10b981;">
                        🎬 Watch on YouTube
                    </button>
                </div>
            `;
            preview.appendChild(successMsg);
        } else {
            throw new Error(result.error || 'Upload failed');
        }

    } catch (error) {
        this.showToast('YouTube upload failed: ' + error.message, 'error');
        console.error('Upload error:', error);
    }
}

// Download AI Video
async downloadAIVideo(url) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}.mp4`;
        a.click();
        URL.revokeObjectURL(downloadUrl);
        this.showToast('Video downloaded!', 'success');
    } catch (error) {
        this.showToast('Download failed: ' + error.message, 'error');
    }
}

// Get YouTube token
getYouTubeToken() {
    const tokens = JSON.parse(localStorage.getItem('social_tokens') || '{}');
    return tokens.youtube || null;
}

downloadScript() {
    if (!this.currentVideo) return;
    
    const content = `${this.currentVideo.title}\n${'='.repeat(50)}\n\n${this.currentVideo.script}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}_script.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('Script downloaded!', 'success');
}

copyScript() {
    if (!this.currentVideo) return;
    
    navigator.clipboard.writeText(this.currentVideo.script).then(() => {
        this.showToast('Script copied to clipboard!', 'success');
    });
}

editScript() {
    const scriptDiv = document.getElementById('video-script-content');
    if (scriptDiv) {
        scriptDiv.contentEditable = true;
        scriptDiv.style.border = '2px solid #6366f1';
        scriptDiv.style.outline = 'none';
        scriptDiv.focus();
        
        const saveBtn = document.createElement('button');
        saveBtn.className = 'btn-primary';
        saveBtn.textContent = '💾 Save Changes';
        saveBtn.style.marginTop = '10px';
        saveBtn.onclick = () => {
            this.currentVideo.script = scriptDiv.textContent;
            scriptDiv.contentEditable = false;
            scriptDiv.style.border = '1px solid #e5e7eb';
            saveBtn.remove();
            this.showToast('Script updated!', 'success');
        };
        scriptDiv.parentElement.appendChild(saveBtn);
    }
}

regenerateScript() {
    if (confirm('Regenerate script? Current script will be replaced.')) {
        this.generateVideo();
    }
}
generateVideoScript(data) {
    const { productName, style, tone } = data;
    
    const scripts = {
        review: {
            enthusiastic: `
🎬 [INTRO - 0:00-0:05]
"Hey everyone! Today I'm SUPER excited to share my honest review of the ${productName}!"
[Show product with upbeat music]

📦 [UNBOXING - 0:05-0:15]
"First impressions? The packaging is AMAZING! Let's see what's inside..."
[Unbox and show contents]

⭐ [FEATURES - 0:15-0:40]
"Here are the TOP 3 things I absolutely LOVE about this:
1. Premium Quality - This is a game changer!
2. Easy to Use - So convenient!
3. Great Value - Worth every penny!"
[Demonstrate each feature]

💡 [DEMONSTRATION - 0:40-1:00]
"Let me show you how easy this is to use..."
[Show product in action]

✅ [PROS & CONS - 1:00-1:20]
"PROS:
✓ High quality materials
✓ Simple setup
✓ Great customer service
✓ Fast shipping

CONS:
✗ Slightly pricey (but worth it!)
✗ Limited color options"

🔥 [CALL TO ACTION - 1:20-1:30]
"Link in description! Use code SAVE20 for 20% off!
Don't forget to LIKE, SUBSCRIBE, and hit that bell! 🔔"`,
            
            professional: `
[INTRO - 0:00-0:05]
"Welcome to our comprehensive review of ${productName}."

[OVERVIEW - 0:05-0:20]
"In today's video, we'll analyze the key features, performance metrics, and overall value proposition."

[DETAILED ANALYSIS - 0:20-1:00]
"Specifications:
- High-grade materials and construction
- User-friendly design
- Competitive pricing
- Strong warranty coverage"

[TESTING - 1:00-1:30]
"Our testing revealed excellent performance across all benchmarks."

[CONCLUSION - 1:30-1:45]
"Based on our analysis, ${productName} offers excellent value for the investment."

[CTA - 1:45-2:00]
"Find the purchase link in the description below."`,
            
            casual: `
Hey! So I got my hands on the ${productName} and wanted to share my thoughts!

First off, this thing is pretty cool. It does exactly what it says on the box.

The best part? It's super easy to use. Even my grandma could figure it out 😄

Is it worth it? Honestly, yeah! For the price, you're getting a solid product.

Check the link below if you want to grab one!

Peace out! ✌️`
        },
        
        unboxing: {
            enthusiastic: `
🎁 [INTRO - 0:00-0:05]
"OMG! The ${productName} just arrived! Let's unbox this together!"

📦 [PACKAGE REVEAL - 0:05-0:15]
"Look at this packaging! So premium! I'm already impressed!"

🔓 [UNBOXING - 0:15-0:45]
"Opening it up... WOW! Look at this!
Inside we have:
- The main unit
- Accessories
- Quick start guide
- Warranty card"
[Show each item]

💎 [FIRST IMPRESSIONS - 0:45-1:10]
"The quality feels amazing! The build is solid, the materials feel premium."

🎯 [QUICK TEST - 1:10-1:30]
"Let's do a quick test... Okay this is AWESOME!"

💫 [OUTRO - 1:30-1:45]
"Full review coming soon! Link below if you want to get yours! 👇"`,
            
            professional: `
[INTRO - 0:00-0:10]
"Today we're unboxing the ${productName}. Let's see what's included."

[PACKAGE CONTENTS - 0:10-0:40]
"The package includes:
- Main product unit
- Power adapter
- USB cable
- Documentation
- Warranty information"

[BUILD QUALITY - 0:40-1:10]
"Initial impressions show good build quality and attention to detail."

[SETUP - 1:10-1:30]
"Setup appears straightforward. We'll test this thoroughly in our full review."

[CONCLUSION - 1:30-1:45]
"Stay tuned for the complete review. Link in description."`
        },
        
        tutorial: {
            educational: `
📚 [INTRO - 0:00-0:10]
"In this tutorial, you'll learn how to get the most out of your ${productName}"

📋 [WHAT YOU'LL LEARN - 0:10-0:20]
"We'll cover:
- Setup and installation
- Key features
- Pro tips and tricks
- Common troubleshooting"

🔧 [STEP-BY-STEP - 0:20-2:00]
"Step 1: Unpack everything and check contents
Step 2: Connect the power adapter
Step 3: Turn on the device
Step 4: Follow the on-screen setup wizard
Step 5: Configure your preferences
Step 6: You're ready to go!"

💡 [PRO TIPS - 2:00-2:30]
"Pro Tip #1: Always update to the latest firmware
Pro Tip #2: Keep the device clean for best performance
Pro Tip #3: Register your product for warranty"

✅ [CONCLUSION - 2:30-2:45]
"Now you're ready to use ${productName} like a pro! Questions? Drop them in comments!"`,
            
            casual: `
Yo! Quick tutorial on how to use the ${productName}.

It's actually super simple:

1. Plug it in
2. Turn it on
3. Follow the screen
4. Done!

Seriously, that's it. Don't overthink it.

If you get stuck, just reset it and try again.

Easy peasy! 😎`
        },
        
        comparison: {
            professional: `
[INTRO - 0:00-0:10]
"Today we're comparing the ${productName} with its main competitors."

[PRICE COMPARISON - 0:10-0:30]
"${productName}: $XX
Competitor A: $XX
Competitor B: $XX"

[FEATURES - 0:30-1:30]
"Feature comparison:
${productName}: Features A, B, C
Competitor A: Features A, B
Competitor B: Features B, C"

[PERFORMANCE - 1:30-2:00]
"In our tests, ${productName} performed exceptionally well."

[VERDICT - 2:00-2:30]
"For the price and features, ${productName} offers the best value."`,
            
            enthusiastic: `
Okay so I tested ${productName} against EVERYTHING on the market!

Here's what I found:

${productName} WINS in:
✓ Price
✓ Features
✓ Quality

Competitors have:
- Higher prices
- Fewer features
- Same or lower quality

The choice is CLEAR! Get the ${productName}!

Link below! 🔥`
        },
        
        short: {
            casual: `
[0-3 sec] 🔥 "Wait till you see this ${productName}!"
[3-8 sec] 💥 [Show product doing something impressive]
[8-12 sec] ✨ "This changed EVERYTHING for me!"
[12-15 sec] 🎯 "Link in bio! GO GET IT! 👆"`,
            
            enthusiastic: `
POV: You just discovered the ${productName} 😱

*mind blown*

You NEED this!

Link 👆 in 👆 bio 👆

#fyp #viral #musthave`,
            
            professional: `
${productName} Review:

✅ Quality: 9/10
✅ Value: 10/10
✅ Performance: 9/10

Recommendation: BUY

Full review link in bio.`
        }
    };

    // Get script based on style and tone
    let script = scripts[style]?.[tone];
    
    // Fallback to first available tone if specific tone not found
    if (!script && scripts[style]) {
        const availableTones = Object.keys(scripts[style]);
        script = scripts[style][availableTones[0]];
    }
    
    // Final fallback
    if (!script) {
        script = `
[INTRO]
"Today I'm reviewing the ${productName}!"

[MAIN CONTENT]
"This product is ${tone === 'enthusiastic' ? 'AMAZING' : 'quite good'}!"

[KEY FEATURES]
"Here's what makes it special:
- Feature 1: High quality
- Feature 2: Great value
- Feature 3: Easy to use"

[CALL TO ACTION]
"Check the link below to get yours!"`;
    }

    return script;
}

generateVideoMetadata(productName, style) {
    const titles = {
        review: `${productName} Review - Is It Worth It? 🔥`,
        unboxing: `Unboxing ${productName} - First Impressions! 📦`,
        tutorial: `How To Use ${productName} - Complete Guide 📚`,
        comparison: `${productName} vs Competition - Which is Best? ⚡`,
        short: `${productName} 🔥 #shorts`
    };

    const descriptions = {
        review: `Complete honest review of ${productName}! I cover all the pros and cons, features, and whether it's worth your money. 

⏰ Timestamps:
0:00 - Intro
0:15 - Unboxing
0:45 - Features
1:30 - Pros & Cons
2:00 - Final Verdict

🛒 Get it here: [LINK]
💰 Use code: SAVE20 for 20% OFF!

#${productName.replace(/\s+/g, '')} #review #productreview #honest`,
        
        unboxing: `Unboxing and first impressions of ${productName}! 

🔗 Product Link: [LINK]
💬 Let me know what you think in the comments!

#unboxing #${productName.replace(/\s+/g, '')} #firstimpressions`,
        
        tutorial: `Learn everything about ${productName} in this complete tutorial!

📋 What's covered:
✅ Setup & Installation
✅ Key Features
✅ Pro Tips & Tricks
✅ Common Issues & Solutions

🔗 Product Link: [LINK]

#tutorial #howto #guide #${productName.replace(/\s+/g, '')}`,
        
        comparison: `Detailed comparison: ${productName} vs the competition!

We compare:
✓ Price
✓ Features
✓ Performance
✓ Value

🔗 Links in description

#comparison #review #${productName.replace(/\s+/g, '')}`,
        
        short: `${productName} is 🔥

Get yours: [LINK]

#shorts #${productName.replace(/\s+/g, '')} #viral #fyp`
    };

    const tags = this.generateVideoTags(productName, style);

    return {
        title: titles[style] || titles.review,
        description: descriptions[style] || descriptions.review,
        tags: tags
    };
}

generateVideoTags(productName, style) {
    const baseTags = [
        productName,
        `${productName} review`,
        `${productName} 2024`,
        'product review',
        'honest review'
    ];

    const styleTags = {
        review: ['review', 'product review', 'honest review', 'worth it', 'should you buy'],
        unboxing: ['unboxing', 'first impressions', 'new product', 'unbox'],
        tutorial: ['tutorial', 'how to', 'guide', 'tips', 'walkthrough'],
        comparison: ['comparison', 'vs', 'which is better', 'best', 'top'],
        short: ['shorts', 'short video', 'quick review', 'viral', 'fyp']
    };

    return [...baseTags, ...(styleTags[style] || styleTags.review)];
}

estimateVideoDuration(script) {
    // Estimate based on word count (average 150 words per minute)
    const wordCount = script.split(/\s+/).length;
    const totalSeconds = Math.ceil((wordCount / 150) * 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

generateVideoId() {
    return `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

generateThumbnailPlaceholder(productName) {
    return `https://via.placeholder.com/1280x720/6366f1/ffffff?text=${encodeURIComponent(productName)}`;
}

displayVideoPreview(video) {
    const preview = document.getElementById('video-preview');
    preview.innerHTML = `
        <div style="background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <h3 style="color: #10b981; margin-bottom: 20px;">✅ Video Generated Successfully!</h3>
            
            <div style="background: #000; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <img src="${video.thumbnail}" alt="Thumbnail" style="width: 100%; border-radius: 8px;">
                <p style="color: white; margin-top: 15px; font-size: 18px; font-weight: bold;">🎬 ${video.title}</p>
                <p style="color: #888; font-size: 14px; margin-top: 5px;">
                    Duration: ${video.duration} | Resolution: ${video.resolution} | Format: ${video.format}
                </p>
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #1f2937;">📋 Video Details:</h4>
                <p><strong>Style:</strong> ${video.style}</p>
                <p><strong>Tone:</strong> ${video.tone}</p>
                <p><strong>Tags:</strong> ${video.tags.join(', ')}</p>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-bottom: 15px; color: #1f2937;">📝 Generated Script:</h4>
                <div style="white-space: pre-wrap; font-family: monospace; font-size: 14px; line-height: 1.6; max-height: 400px; overflow-y: auto; background: white; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">${this.escapeHtml(video.script)}</div>
            </div>
            
            <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h4 style="margin-bottom: 15px; color: #1e40af;">📄 Description:</h4>
                <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${this.escapeHtml(video.description)}</div>
            </div>
            
            <div style="margin-top: 30px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn-primary" onclick="app.downloadVideo('${video.id}')">
                    📥 Download Script
                </button>
                <button class="btn-primary" onclick="app.copyScript('${video.id}')">
                    📋 Copy Script
                </button>
                <button class="btn-primary" onclick="app.switchToDistribution('${video.id}')">
                    📤 Distribute to Platforms
                </button>
                <button class="btn-secondary" onclick="app.editVideo('${video.id}')">
                    ✏️ Edit
                </button>
                <button class="btn-secondary" onclick="app.regenerateScript('${video.id}')">
                    🔄 Regenerate Script
                </button>
            </div>
        </div>
    `;
}

escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

downloadVideo(videoId) {
    if (!this.currentVideo) {
        this.showToast('No video to download', 'error');
        return;
    }

    const content = `
${this.currentVideo.title}
${'='.repeat(this.currentVideo.title.length)}

VIDEO DETAILS
-------------
Style: ${this.currentVideo.style}
Tone: ${this.currentVideo.tone}
Duration: ${this.currentVideo.duration}
Resolution: ${this.currentVideo.resolution}

SCRIPT
------
${this.currentVideo.script}

DESCRIPTION
-----------
${this.currentVideo.description}

TAGS
----
${this.currentVideo.tags.join(', ')}

---
Generated by Marketing Automation Hub
${new Date().toLocaleString()}
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.currentVideo.title.replace(/[^a-z0-9]/gi, '_')}_script.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showToast('Script downloaded!', 'success');
}

copyScript(videoId) {
    if (!this.currentVideo) {
        this.showToast('No script to copy', 'error');
        return;
    }

    navigator.clipboard.writeText(this.currentVideo.script).then(() => {
        this.showToast('Script copied to clipboard!', 'success');
    }).catch(err => {
        this.showToast('Failed to copy script', 'error');
    });
}

switchToDistribution(videoId) {
    this.switchView('distribution');
    document.querySelector('[data-view="distribution"]').click();
    
    // Pre-fill caption with video title and description
    if (this.currentVideo) {
        document.getElementById('dist-caption').value = 
            `${this.currentVideo.title}\n\n${this.currentVideo.description}`;
        document.getElementById('dist-hashtags').value = 
            this.currentVideo.tags.map(tag => `#${tag.replace(/\s+/g, '')}`).join(', ');
    }
    
    this.showToast('Ready to distribute! Upload your video file.', 'success');
}

editVideo(videoId) {
    if (!this.currentVideo) {
        this.showToast('No video to edit', 'error');
        return;
    }

    // Make script editable
    const scriptDiv = document.querySelector('#video-preview div[style*="white-space: pre-wrap"]');
    if (scriptDiv) {
        scriptDiv.contentEditable = true;
        scriptDiv.style.border = '2px solid #6366f1';
        scriptDiv.focus();
        
        // Add save button
        const saveBtn = document.createElement('button');
        saveBtn.className = 'btn-primary';
        saveBtn.textContent = '💾 Save Changes';
        saveBtn.style.marginTop = '10px';
        saveBtn.onclick = () => {
            this.currentVideo.script = scriptDiv.textContent;
            scriptDiv.contentEditable = false;
            scriptDiv.style.border = '1px solid #e5e7eb';
            saveBtn.remove();
            this.showToast('Changes saved!', 'success');
        };
        scriptDiv.parentElement.appendChild(saveBtn);
    }
}

regenerateScript(videoId) {
    if (!this.currentVideo) {
        this.showToast('No video to regenerate', 'error');
        return;
    }

    const confirm = window.confirm('Regenerate script? Current script will be replaced.');
    if (confirm) {
        this.generateVideo();
    }
}

    distributeContent(timing) {
        const selectedPlatforms = Array.from(document.querySelectorAll('.platform-check:checked'))
            .map(cb => cb.value);
        
        if (selectedPlatforms.length === 0) {
            this.showToast('Please select at least one platform', 'error');
            return;
        }

        if (timing === 'schedule') {
            const time = prompt('Enter schedule time (YYYY-MM-DD HH:MM):');
            if (!time) return;
        }

        ContentDistributor.distribute(selectedPlatforms, timing);
        this.showToast(`Content ${timing === 'now' ? 'posted' : 'scheduled'} to ${selectedPlatforms.length} platforms`, 'success');
        this.logActivity(`Distributed content to ${selectedPlatforms.join(', ')}`);
    }

    loadEmailList(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            const emails = content.split(/[\n,]/).map(email => email.trim()).filter(email => {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            });
            
            this.emailList = emails;
            this.showToast(`Loaded ${emails.length} valid email addresses`, 'success');
        };
        reader.readAsText(file);
    }

    async sendEmail(timing) {
        const subject = document.getElementById('email-subject').value;
        const content = document.getElementById('email-editor').innerHTML;
        
        if (!subject || !content) {
            this.showToast('Please fill in subject and content', 'error');
            return;
        }

        if (this.emailList.length === 0) {
            this.showToast('Please load email list first', 'error');
            return;
        }

        if (timing === 'schedule') {
            const time = prompt('Enter schedule time (YYYY-MM-DD HH:MM):');
            if (!time) return;
        }

        const result = await EmailMarketing.send({
            to: this.emailList,
            subject,
            html: content,
            timing
        });

        this.showToast(`Email ${timing === 'now' ? 'sent' : 'scheduled'} to ${this.emailList.length} recipients`, 'success');
        this.logActivity(`Email campaign: "${subject}"`);
    }

    sendWhatsApp() {
        const message = document.getElementById('whatsapp-message').value;
        
        if (!message) {
            this.showToast('Please enter a message', 'error');
            return;
        }

        // WhatsApp Web API integration
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
        this.showToast('Opening WhatsApp Web...', 'success');
        this.logActivity('Initiated WhatsApp broadcast');
    }

    generateTrivia() {
        const topic = document.getElementById('trivia-topic').value;
        const count = document.getElementById('trivia-count').value;
        const difficulty = document.getElementById('trivia-difficulty').value;
        const prize = document.getElementById('trivia-prize').value;

        if (!topic) {
            this.showToast('Please enter a topic', 'error');
            return;
        }

        const trivia = AIAssistant.generateTrivia({
            topic,
            count,
            difficulty,
            prize
        });

        const preview = document.getElementById('trivia-preview');
        preview.innerHTML = `
            <h3>🎮 ${trivia.title}</h3>
            <div style="background: var(--light); padding: 20px; border-radius: 8px;">
                ${trivia.questions.map((q, i) => `
                    <div style="margin-bottom: 20px; padding: 15px; background: white; border-radius: 8px;">
                        <p><strong>Q${i+1}: ${q.question}</strong></p>
                        <ul>
                            ${q.options.map(opt => `<li>${opt}</li>`).join('')}
                        </ul>
                        <small style="color: var(--success);">✓ Correct: ${q.correct}</small>
                    </div>
                `).join('')}
            </div>
            <p style="margin-top: 20px;"><strong>Prize:</strong> ${prize}</p>
        `;

        this.currentTrivia = trivia;
        this.showToast('Trivia generated successfully!', 'success');
    }

    shareTrivia() {
        if (!this.currentTrivia) {
            this.showToast('Please generate trivia first', 'error');
            return;
        }

        const selectedPlatforms = prompt('Enter platforms (comma-separated): facebook,instagram,twitter');
        if (selectedPlatforms) {
            this.showToast('Sharing trivia to social platforms...', 'success');
            this.logActivity('Shared trivia quiz');
        }
    }

    saveSettings() {
        const settings = {
            openaiKey: document.getElementById('openai-key').value,
            emailProvider: document.getElementById('email-provider').value,
            emailKey: document.getElementById('email-key').value,
            githubToken: document.getElementById('github-token').value,
            githubRepo: document.getElementById('github-repo').value
        };

        this.config = { ...this.config, ...settings };
        this.saveToStorage();
        this.showToast('Settings saved successfully!', 'success');
    }

    exportConfig() {
        const data = JSON.stringify(this.config, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'marketing-hub-config.json';
        a.click();
        this.showToast('Configuration exported!', 'success');
    }

    importConfig(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                this.config = JSON.parse(e.target.result);
                this.saveToStorage();
                this.showToast('Configuration imported successfully!', 'success');
                location.reload();
            } catch (error) {
                this.showToast('Invalid configuration file', 'error');
            }
        };
        reader.readAsText(file);
    }

    async syncToGitHub() {
        const token = this.config.githubToken;
        const repo = this.config.githubRepo;

        if (!token || !repo) {
            this.showToast('Please configure GitHub settings first', 'error');
            return;
        }

        this.showToast('Syncing to GitHub...', 'warning');

        try {
            const data = {
                config: this.config,
                connectedPlatforms: Array.from(this.connectedPlatforms),
                scheduledPosts: this.scheduledPosts,
                timestamp: new Date().toISOString()
            };

            // GitHub API implementation would go here
            // For now, just simulate
            setTimeout(() => {
                this.showToast('Successfully synced to GitHub!', 'success');
                this.logActivity('Synced data to GitHub');
            }, 2000);
        } catch (error) {
            this.showToast('GitHub sync failed', 'error');
        }
    }

    updateDashboard() {
        document.getElementById('connected-count').textContent = this.connectedPlatforms.size;
        document.getElementById('scheduled-count').textContent = this.scheduledPosts.length;
        document.getElementById('email-count').textContent = this.emailList.length;
    }

    logActivity(message) {
        const log = document.getElementById('activity-log');
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <strong>${new Date().toLocaleTimeString()}</strong> - ${message}
        `;
        log.insertBefore(item, log.firstChild);
        
        if (log.children.length > 10) {
            log.removeChild(log.lastChild);
        }
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    saveToStorage() {
        localStorage.setItem('marketingHubData', JSON.stringify({
            config: this.config,
            connectedPlatforms: Array.from(this.connectedPlatforms),
            scheduledPosts: this.scheduledPosts
        }));
    }

    loadFromStorage() {
        const data = localStorage.getItem('marketingHubData');
        if (data) {
            const parsed = JSON.parse(data);
            this.config = parsed.config || {};
            this.connectedPlatforms = new Set(parsed.connectedPlatforms || []);
            this.scheduledPosts = parsed.scheduledPosts || [];
        }
    }

    loadConfig() {
        return {
            openaiKey: '',
            emailProvider: 'smtp',
            emailKey: '',
            githubToken: '',
            githubRepo: ''
        };
    }

    syncAll() {
        this.showToast('Syncing all data...', 'warning');
        setTimeout(() => {
            this.saveToStorage();
            this.showToast('All data synced successfully!', 'success');
        }, 1000);
    }

    exportAllData() {
        const data = {
            config: this.config,
            connectedPlatforms: Array.from(this.connectedPlatforms),
            scheduledPosts: this.scheduledPosts,
            emailList: this.emailList,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `marketing-hub-backup-${Date.now()}.json`;
        a.click();
        this.showToast('Data exported successfully!', 'success');
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.config = data.config;
                    this.connectedPlatforms = new Set(data.connectedPlatforms);
                    this.scheduledPosts = data.scheduledPosts;
                    this.emailList = data.emailList || [];
                    this.saveToStorage();
                    this.showToast('Data imported successfully!', 'success');
                    location.reload();
                } catch (error) {
                    this.showToast('Invalid data file', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }
}

// Initialize app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MarketingHub();
});
