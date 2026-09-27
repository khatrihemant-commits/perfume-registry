// Content Distribution Manager
class ContentDistributor {
    static async distribute(platforms, content, timing = 'now') {
        const results = {
            scheduled: timing !== 'now',
            platforms: {},
            timestamp: new Date().toISOString()
        };

        if (timing === 'now') {
            return await this.distributeNow(platforms, content);
        } else {
            return await this.scheduleDistribution(platforms, content, timing);
        }
    }

    static async distributeNow(platforms, content) {
        const promises = platforms.map(async (platform) => {
            try {
                const result = await socialConnector.postToMultiplePlatforms([platform], content);
                return { platform, success: true, result };
            } catch (error) {
                return { platform, success: false, error: error.message };
            }
        });

        const results = await Promise.allSettled(promises);
        return this.formatResults(results);
    }

    static async scheduleDistribution(platforms, content, scheduleTime) {
        const scheduledPosts = platforms.map(platform => ({
            platform,
            content,
            scheduleTime: new Date(scheduleTime),
            status: 'scheduled',
            id: this.generatePostId()
        }));

        // Save to scheduler
        Scheduler.addScheduledPosts(scheduledPosts);

        return {
            success: true,
            scheduled: scheduledPosts.length,
            scheduleTime,
            posts: scheduledPosts
        };
    }

    static formatResults(results) {
        return results.map(result => {
            if (result.status === 'fulfilled') {
                return result.value;
            } else {
                return { success: false, error: result.reason };
            }
        });
    }

    static generatePostId() {
        return `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Optimize content for each platform
    static optimizeForPlatform(content, platform) {
        const optimizations = {
            youtube: {
                maxTitleLength: 100,
                maxDescriptionLength: 5000,
                recommendedTags: 15,
                aspect: '16:9'
            },
            instagram: {
                maxCaptionLength: 2200,
                maxHashtags: 30,
                aspect: '1:1 or 4:5'
            },
            twitter: {
                maxTextLength: 280,
                maxHashtags: 2,
                aspect: '16:9'
            },
            tiktok: {
                maxCaptionLength: 150,
                maxHashtags: 5,
                aspect: '9:16',
                maxDuration: 60
            },
            linkedin: {
                maxTextLength: 3000,
                tone: 'professional',
                aspect: '1.91:1'
            },
            facebook: {
                maxTextLength: 63206,
                recommendedTextLength: 400,
                aspect: '16:9'
            }
        };

        const rules = optimizations[platform];
        if (!rules) return content;

        // Apply optimizations
        let optimized = { ...content };

        if (rules.maxTextLength && optimized.text) {
            optimized.text = optimized.text.substring(0, rules.maxTextLength);
        }

        if (rules.maxHashtags && optimized.hashtags) {
            optimized.hashtags = optimized.hashtags.slice(0, rules.maxHashtags);
        }

        return optimized;
    }

    // Best time to post for each platform
    static getBestPostingTime(platform, timezone = 'UTC') {
        const bestTimes = {
            youtube: ['14:00', '18:00', '20:00'],
            instagram: ['11:00', '13:00', '19:00'],
            facebook: ['13:00', '15:00', '19:00'],
            twitter: ['12:00', '17:00', '18:00'],
            tiktok: ['18:00', '19:00', '21:00'],
            linkedin: ['08:00', '12:00', '17:00'],
            pinterest: ['20:00', '21:00', '23:00']
        };

        return bestTimes[platform] || ['12:00'];
    }

    // Content calendar
    static generateContentCalendar(days = 30) {
        const calendar = [];
        const today = new Date();

        for (let i = 0; i < days; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);

            calendar.push({
                date: date.toISOString().split('T')[0],
                slots: [
                    { time: '09:00', platform: 'linkedin', type: 'professional' },
                    { time: '13:00', platform: 'facebook', type: 'engagement' },
                    { time: '18:00', platform: 'instagram', type: 'visual' },
                    { time: '19:00', platform: 'tiktok', type: 'short' },
                    { time: '20:00', platform: 'youtube', type: 'video' }
                ]
            });
        }

        return calendar;
    }

    // Analytics and tracking
    static trackPerformance(postId, platform) {
        return {
            postId,
            platform,
            metrics: {
                views: 0,
                likes: 0,
                comments: 0,
                shares: 0,
                clicks: 0,
                reach: 0,
                engagement: 0
            },
            updated: new Date().toISOString()
        };
    }
}
