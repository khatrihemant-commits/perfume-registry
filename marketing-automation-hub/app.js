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

        this.showToast('Generating video...', 'warning');
        
        const preview = document.getElementById('video-preview');
        preview.innerHTML = '<div class="loading"></div> Generating AI video...';

        // Simulate video generation
        setTimeout(() => {
            const videoData = VideoGenerator.create({
                productName,
                productUrl,
                style,
                tone
            });
            
            preview.innerHTML = `
                <h3>✅ Video Generated Successfully!</h3>
                <div style="background: #000; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p style="color: white;">🎬 ${videoData.title}</p>
                    <p style="color: #888; font-size: 14px;">Duration: ${videoData.duration} | Resolution: ${videoData.resolution}</p>
                </div>
                <h4>Generated Script:</h4>
                <div style="background: var(--light); padding: 15px; border-radius: 8px;">
                    ${videoData.script}
                </div>
                <div style="margin-top: 20px; display: flex; gap: 10px;">
                    <button class="btn-primary" onclick="app.downloadVideo('${videoData.id}')">📥 Download</button>
                    <button class="btn-primary" onclick="app.distributeVideo('${videoData.id}')">📤 Distribute</button>
                </div>
            `;
            
            this.logActivity(`Generated video for "${productName}"`);
            this.showToast('Video generated successfully!', 'success');
        }, 3000);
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
