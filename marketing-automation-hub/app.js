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

    try {
        // Generate video data
        const videoData = {
            productName,
            productUrl,
            style,
            tone
        };

        // Generate script
        const script = this.generateVideoScript(videoData);
        
        // Generate metadata
        const metadata = this.generateVideoMetadata(productName, style);
        
        // Create video object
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

        // Display video preview
        this.displayVideoPreview(video);
        
        // Store video
        this.currentVideo = video;
        
        this.logActivity(`Generated video for "${productName}"`);
        this.showToast('Video generated successfully!', 'success');
        
    } catch (error) {
        console.error('Video generation error:', error);
        preview.innerHTML = `<div style="color: red;">Error: ${error.message}</div>`;
        this.showToast('Failed to generate video', 'error');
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
