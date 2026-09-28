// Social Media Platform Connector
class SocialConnector {
    constructor() {
        this.platforms = {
            youtube: {
                name: 'YouTube',
                authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
                scopes: ['https://www.googleapis.com/auth/youtube.upload'],
                clientId: ''
            },
            facebook: {
                name: 'Facebook',
                authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
                scopes: ['pages_manage_posts', 'pages_read_engagement'],
                clientId: ''
            },
            instagram: {
                name: 'Instagram',
                authUrl: 'https://api.instagram.com/oauth/authorize',
                scopes: ['user_profile', 'user_media'],
                clientId: ''
            },
            twitter: {
                name: 'Twitter/X',
                authUrl: 'https://twitter.com/i/oauth2/authorize',
                scopes: ['tweet.read', 'tweet.write', 'users.read'],
                clientId: ''
            },
            tiktok: {
                name: 'TikTok',
                authUrl: 'https://www.tiktok.com/auth/authorize/',
                scopes: ['user.info.basic', 'video.upload'],
                clientId: ''
            },
            linkedin: {
                name: 'LinkedIn',
                authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
                scopes: ['w_member_social', 'r_liteprofile'],
                clientId: ''
            },
            pinterest: {
                name: 'Pinterest',
                authUrl: 'https://www.pinterest.com/oauth/',
                scopes: ['boards:read', 'pins:write'],
                clientId: ''
            },
            telegram: {
                name: 'Telegram',
                authUrl: 'https://oauth.telegram.org/auth',
                scopes: ['bot'],
                clientId: ''
            },
            reddit: {
                name: 'Reddit',
                authUrl: 'https://www.reddit.com/api/v1/authorize',
                scopes: ['submit', 'read'],
                clientId: ''
            },
            snapchat: {
                name: 'Snapchat',
                authUrl: 'https://accounts.snapchat.com/login/oauth2/authorize',
                scopes: ['snapchat-marketing-api'],
                clientId: ''
            }
        };
        
        this.tokens = {};
    }

    // OAuth Flow
    initiateOAuth(platform, redirectUri) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Platform ${platform} not supported`);
        }

        const params = new URLSearchParams({
            client_id: config.clientId,
            redirect_uri: redirectUri,
            response_type: 'code',
            scope: config.scopes.join(' '),
            state: this.generateState()
        });

        const authUrl = `${config.authUrl}?${params.toString()}`;
        window.location.href = authUrl;
    }

    // Handle OAuth callback
    handleCallback(code, platform) {
        return new Promise((resolve, reject) => {
            // Exchange code for access token
            fetch('/api/oauth/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, platform })
            })
            .then(res => res.json())
            .then(data => {
                this.tokens[platform] = data.access_token;
                this.saveTokens();
                resolve(data);
            })
            .catch(reject);
        });
    }
// Enhanced YouTube Upload
async uploadToYouTube(videoFile, metadata, token) {
    try {
        // Step 1: Initialize upload
        const initResponse = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'X-Upload-Content-Type': videoFile.type,
                'X-Upload-Content-Length': videoFile.size
            },
            body: JSON.stringify({
                snippet: {
                    title: metadata.title,
                    description: metadata.description,
                    tags: metadata.tags,
                    categoryId: metadata.categoryId || '22' // People & Blogs
                },
                status: {
                    privacyStatus: metadata.privacy || 'public',
                    selfDeclaredMadeForKids: false
                }
            })
        });

        const uploadUrl = initResponse.headers.get('Location');

        // Step 2: Upload video file
        const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': videoFile.type
            },
            body: videoFile
        });

        const result = await uploadResponse.json();

        return {
            success: true,
            videoId: result.id,
            url: `https://youtube.com/watch?v=${result.id}`,
            result: result
        };

    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
    // Post to YouTube
    async postToYouTube(videoFile, metadata) {
        const token = this.tokens.youtube;
        if (!token) throw new Error('YouTube not connected');

        const formData = new FormData();
        formData.append('video', videoFile);
        formData.append('snippet', JSON.stringify({
            title: metadata.title,
            description: metadata.description,
            tags: metadata.tags,
            categoryId: metadata.category || '22'
        }));

        const response = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        return await response.json();
    }

    // Post to Facebook
    async postToFacebook(content) {
        const token = this.tokens.facebook;
        if (!token) throw new Error('Facebook not connected');

        const response = await fetch(`https://graph.facebook.com/v18.0/me/feed`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: content.text,
                link: content.link,
                access_token: token
            })
        });

        return await response.json();
    }

    // Post to Instagram
    async postToInstagram(imageUrl, caption) {
        const token = this.tokens.instagram;
        if (!token) throw new Error('Instagram not connected');

        // First create media container
        const containerResponse = await fetch(`https://graph.facebook.com/v18.0/me/media`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image_url: imageUrl,
                caption: caption,
                access_token: token
            })
        });

        const container = await containerResponse.json();

        // Then publish
        const publishResponse = await fetch(`https://graph.facebook.com/v18.0/me/media_publish`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                creation_id: container.id,
                access_token: token
            })
        });

        return await publishResponse.json();
    }

    // Post to Twitter/X
    async postToTwitter(content) {
        const token = this.tokens.twitter;
        if (!token) throw new Error('Twitter not connected');

        const response = await fetch('https://api.twitter.com/2/tweets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: content.text,
                media: content.media ? { media_ids: content.media } : undefined
            })
        });

        return await response.json();
    }

    // Post to TikTok
    async postToTikTok(videoFile, metadata) {
        const token = this.tokens.tiktok;
        if (!token) throw new Error('TikTok not connected');

        // TikTok requires direct upload
        const response = await fetch('https://open-api.tiktok.com/share/video/upload/', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                video: videoFile,
                description: metadata.description,
                privacy_level: metadata.privacy || 'PUBLIC_TO_EVERYONE'
            })
        });

        return await response.json();
    }

    // Post to LinkedIn
    async postToLinkedIn(content) {
        const token = this.tokens.linkedin;
        if (!token) throw new Error('LinkedIn not connected');

        const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'X-Restli-Protocol-Version': '2.0.0'
            },
            body: JSON.stringify({
                author: `urn:li:person:${content.personId}`,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: {
                            text: content.text
                        },
                        shareMediaCategory: 'NONE'
                    }
                },
                visibility: {
                    'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
                }
            })
        });

        return await response.json();
    }

    // Post to Pinterest
    async postToPinterest(imageUrl, metadata) {
        const token = this.tokens.pinterest;
        if (!token) throw new Error('Pinterest not connected');

        const response = await fetch('https://api.pinterest.com/v5/pins', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                board_id: metadata.boardId,
                media_source: {
                    source_type: 'image_url',
                    url: imageUrl
                },
                title: metadata.title,
                description: metadata.description,
                link: metadata.link
            })
        });

        return await response.json();
    }

    // Post to Telegram
    async postToTelegram(content) {
        const token = this.tokens.telegram;
        const chatId = content.chatId;
        
        if (!token) throw new Error('Telegram not connected');

        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: content.text,
                parse_mode: 'HTML'
            })
        });

        return await response.json();
    }

    // Post to Reddit
    async postToReddit(content) {
        const token = this.tokens.reddit;
        if (!token) throw new Error('Reddit not connected');

        const response = await fetch('https://oauth.reddit.com/api/submit', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                sr: content.subreddit,
                kind: content.kind || 'link',
                title: content.title,
                url: content.url,
                text: content.text
            })
        });

        return await response.json();
    }

    // Vimeo Upload
    async postToVimeo(videoFile, metadata) {
        // Vimeo uses a different upload process
        const response = await fetch('https://api.vimeo.com/me/videos', {
            method: 'POST',
            headers: {
                'Authorization': `bearer ${this.tokens.vimeo}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                upload: {
                    approach: 'tus',
                    size: videoFile.size
                },
                name: metadata.title,
                description: metadata.description
            })
        });

        return await response.json();
    }

    // Dailymotion Upload
    async postToDailymotion(videoFile, metadata) {
        const response = await fetch('https://api.dailymotion.com/file/upload', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.tokens.dailymotion}`
            },
            body: videoFile
        });

        return await response.json();
    }

    // Rumble Upload
    async postToRumble(videoFile, metadata) {
        // Rumble API implementation
        const formData = new FormData();
        formData.append('video', videoFile);
        formData.append('title', metadata.title);
        formData.append('description', metadata.description);

        const response = await fetch('https://rumble.com/api/v1/video.upload', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.tokens.rumble}`
            },
            body: formData
        });

        return await response.json();
    }

    // Generic multi-platform post
    async postToMultiplePlatforms(platforms, content) {
        const results = {};
        
        for (const platform of platforms) {
            try {
                switch(platform) {
                    case 'youtube':
                        results[platform] = await this.postToYouTube(content.video, content.metadata);
                        break;
                    case 'facebook':
                        results[platform] = await this.postToFacebook(content);
                        break;
                    case 'instagram':
                        results[platform] = await this.postToInstagram(content.imageUrl, content.caption);
                        break;
                    case 'twitter':
                        results[platform] = await this.postToTwitter(content);
                        break;
                    case 'tiktok':
                        results[platform] = await this.postToTikTok(content.video, content.metadata);
                        break;
                    case 'linkedin':
                        results[platform] = await this.postToLinkedIn(content);
                        break;
                    case 'pinterest':
                        results[platform] = await this.postToPinterest(content.imageUrl, content.metadata);
                        break;
                    case 'telegram':
                        results[platform] = await this.postToTelegram(content);
                        break;
                    case 'reddit':
                        results[platform] = await this.postToReddit(content);
                        break;
                }
                results[platform].success = true;
            } catch (error) {
                results[platform] = { success: false, error: error.message };
            }
        }

        return results;
    }

    // Utility functions
    generateState() {
        return Math.random().toString(36).substring(2, 15);
    }

    saveTokens() {
        localStorage.setItem('social_tokens', JSON.stringify(this.tokens));
    }

    loadTokens() {
        const tokens = localStorage.getItem('social_tokens');
        if (tokens) {
            this.tokens = JSON.parse(tokens);
        }
    }

    isConnected(platform) {
        return !!this.tokens[platform];
    }

    disconnect(platform) {
        delete this.tokens[platform];
        this.saveTokens();
    }
}

// Export instance
const socialConnector = new SocialConnector();
