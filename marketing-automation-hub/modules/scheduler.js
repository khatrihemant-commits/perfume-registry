// Content Scheduler Module
class Scheduler {
    constructor() {
        this.scheduledPosts = [];
        this.scheduledEmails = [];
        this.timers = new Map();
        this.init();
    }

    static init() {
        this.loadScheduled();
        this.checkScheduled();
        
        // Check every minute
        setInterval(() => this.checkScheduled(), 60000);
    }

    // Add scheduled post
    static addScheduledPosts(posts) {
        this.scheduledPosts = this.scheduledPosts || [];
        posts.forEach(post => {
            this.scheduledPosts.push(post);
        });
        this.saveScheduled();
        this.schedulePost(posts[0]);
    }

    // Add scheduled email
    static addScheduledEmail(email) {
        this.scheduledEmails = this.scheduledEmails || [];
        this.scheduledEmails.push(email);
        this.saveScheduled();
        this.scheduleEmail(email);
    }

    // Schedule a post
    static schedulePost(post) {
        const now = new Date().getTime();
        const scheduledTime = new Date(post.scheduleTime).getTime();
        const delay = scheduledTime - now;

        if (delay > 0) {
            const timer = setTimeout(async () => {
                await this.executePost(post);
            }, delay);

            this.timers.set(post.id, timer);
        }
    }

    // Schedule an email
    static scheduleEmail(email) {
        const now = new Date().getTime();
        const scheduledTime = new Date(email.scheduleTime).getTime();
        const delay = scheduledTime - now;

        if (delay > 0) {
            const timer = setTimeout(async () => {
                await this.executeEmail(email);
            }, delay);

            this.timers.set(email.id, timer);
        }
    }

    // Execute scheduled post
    static async executePost(post) {
        try {
            const result = await socialConnector.postToMultiplePlatforms(
                [post.platform],
                post.content
            );

            post.status = 'published';
            post.publishedAt = new Date().toISOString();
            post.result = result;

            this.saveScheduled();
            this.notifyCompletion('post', post);
        } catch (error) {
            post.status = 'failed';
            post.error = error.message;
            this.saveScheduled();
            this.notifyError('post', post, error);
        }
    }

    // Execute scheduled email
    static async executeEmail(email) {
        try {
            const result = await EmailMarketing.send({
                to: email.to,
                subject: email.subject,
                html: email.html,
                timing: 'now'
            });

            email.status = 'sent';
            email.sentAt = new Date().toISOString();
            email.result = result;

            this.saveScheduled();
            this.notifyCompletion('email', email);
        } catch (error) {
            email.status = 'failed';
            email.error = error.message;
            this.saveScheduled();
            this.notifyError('email', email, error);
        }
    }

    // Check all scheduled items
    static checkScheduled() {
        const now = new Date();

        // Check posts
        if (this.scheduledPosts) {
            this.scheduledPosts.forEach(post => {
                if (post.status === 'scheduled' && new Date(post.scheduleTime) <= now) {
                    this.executePost(post);
                }
            });
        }

        // Check emails
        if (this.scheduledEmails) {
            this.scheduledEmails.forEach(email => {
                if (email.status === 'scheduled' && new Date(email.scheduleTime) <= now) {
                    this.executeEmail(email);
                }
            });
        }
    }

    // Cancel scheduled item
    static cancel(id, type) {
        if (this.timers.has(id)) {
            clearTimeout(this.timers.get(id));
            this.timers.delete(id);
        }

        if (type === 'post') {
            const post = this.scheduledPosts.find(p => p.id === id);
            if (post) {
                post.status = 'cancelled';
                this.saveScheduled();
            }
        } else if (type === 'email') {
            const email = this.scheduledEmails.find(e => e.id === id);
            if (email) {
                email.status = 'cancelled';
                this.saveScheduled();
            }
        }
    }

    // Reschedule item
    static reschedule(id, type, newTime) {
        this.cancel(id, type);

        if (type === 'post') {
            const post = this.scheduledPosts.find(p => p.id === id);
            if (post) {
                post.scheduleTime = newTime;
                post.status = 'scheduled';
                this.schedulePost(post);
                this.saveScheduled();
            }
        } else if (type === 'email') {
            const email = this.scheduledEmails.find(e => e.id === id);
            if (email) {
                email.scheduleTime = newTime;
                email.status = 'scheduled';
                this.scheduleEmail(email);
                this.saveScheduled();
            }
        }
    }

    // Get all scheduled items
    static getAllScheduled() {
        return {
            posts: this.scheduledPosts || [],
            emails: this.scheduledEmails || []
        };
    }

    // Get scheduled items for date
    static getScheduledForDate(date) {
        const dateStr = new Date(date).toDateString();
        
        const posts = (this.scheduledPosts || []).filter(post => {
            return new Date(post.scheduleTime).toDateString() === dateStr;
        });

        const emails = (this.scheduledEmails || []).filter(email => {
            return new Date(email.scheduleTime).toDateString() === dateStr;
        });

        return { posts, emails };
    }

    // Generate calendar view
    static generateCalendar(month, year) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const calendar = [];

        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const scheduled = this.getScheduledForDate(date);
            
            calendar.push({
                date: date.toISOString().split('T')[0],
                day: date.getDate(),
                dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'short' }),
                posts: scheduled.posts,
                emails: scheduled.emails,
                total: scheduled.posts.length + scheduled.emails.length
            });
        }

        return calendar;
    }

    // Recurring posts
    static createRecurring(post, frequency) {
        const frequencies = {
            daily: 1,
            weekly: 7,
            biweekly: 14,
            monthly: 30
        };

        const days = frequencies[frequency] || 7;
        const recurringPosts = [];

        for (let i = 0; i < 12; i++) { // Create 12 instances
            const newPost = { ...post };
            const scheduleDate = new Date(post.scheduleTime);
            scheduleDate.setDate(scheduleDate.getDate() + (days * i));
            newPost.scheduleTime = scheduleDate;
            newPost.id = `${post.id}_recurring_${i}`;
            recurringPosts.push(newPost);
        }

        this.addScheduledPosts(recurringPosts);
        return recurringPosts;
    }

    // Batch scheduling
    static batchSchedule(content, platforms, startDate, frequency = 'daily') {
        const posts = platforms.map((platform, index) => {
            const scheduleDate = new Date(startDate);
            
            if (frequency === 'staggered') {
                // Stagger by 1 hour
                scheduleDate.setHours(scheduleDate.getHours() + index);
            }

            return {
                id: `batch_${Date.now()}_${index}`,
                platform,
                content,
                scheduleTime: scheduleDate,
                status: 'scheduled'
            };
        });

        this.addScheduledPosts(posts);
        return posts;
    }

    // Save to localStorage
    static saveScheduled() {
        const data = {
            posts: this.scheduledPosts,
            emails: this.scheduledEmails
        };
        localStorage.setItem('scheduledContent', JSON.stringify(data));
    }

    // Load from localStorage
    static loadScheduled() {
        const data = JSON.parse(localStorage.getItem('scheduledContent') || '{}');
        this.scheduledPosts = data.posts || [];
        this.scheduledEmails = data.emails || [];

        // Re-schedule pending items
        this.scheduledPosts.forEach(post => {
            if (post.status === 'scheduled') {
                this.schedulePost(post);
            }
        });

        this.scheduledEmails.forEach(email => {
            if (email.status === 'scheduled') {
                this.scheduleEmail(email);
            }
        });
    }

    // Notifications
    static notifyCompletion(type, item) {
        console.log(`${type} completed:`, item);
        if (window.app) {
            window.app.showToast(
                `Scheduled ${type} published successfully!`,
                'success'
            );
            window.app.logActivity(`Published scheduled ${type}`);
        }
    }

    static notifyError(type, item, error) {
        console.error(`${type} failed:`, error);
        if (window.app) {
            window.app.showToast(
                `Scheduled ${type} failed: ${error.message}`,
                'error'
            );
        }
    }

    // Analytics
    static getAnalytics() {
        const total = this.scheduledPosts.length + this.scheduledEmails.length;
        const published = [...this.scheduledPosts, ...this.scheduledEmails]
            .filter(item => item.status === 'published' || item.status === 'sent').length;
        const pending = [...this.scheduledPosts, ...this.scheduledEmails]
            .filter(item => item.status === 'scheduled').length;
        const failed = [...this.scheduledPosts, ...this.scheduledEmails]
            .filter(item => item.status === 'failed').length;

        return {
            total,
            published,
            pending,
            failed,
            successRate: total > 0 ? ((published / total) * 100).toFixed(2) : 0
        };
    }

    // Export schedule
    static exportSchedule() {
        const schedule = this.getAllScheduled();
        const blob = new Blob([JSON.stringify(schedule, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `schedule-${Date.now()}.json`;
        a.click();
    }

    // Import schedule
    static importSchedule(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.posts) this.addScheduledPosts(data.posts);
                    if (data.emails) {
                        data.emails.forEach(email => this.addScheduledEmail(email));
                    }
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };
            reader.readAsText(file);
        });
    }
}

// Auto-initialize
Scheduler.init();
