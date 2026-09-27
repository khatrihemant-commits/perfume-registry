// Email Marketing Module
class EmailMarketing {
    constructor() {
        this.provider = 'smtp'; // smtp, sendgrid, mailgun, resend
        this.apiKey = '';
        this.fromEmail = '';
        this.fromName = '';
        this.campaigns = [];
    }

    // Send email campaign
    static async send(options) {
        const { to, subject, html, timing } = options;

        if (timing === 'schedule') {
            return await this.scheduleEmail(options);
        }

        // Get provider settings
        const settings = this.getSettings();

        try {
            switch (settings.provider) {
                case 'sendgrid':
                    return await this.sendWithSendGrid(to, subject, html, settings);
                case 'mailgun':
                    return await this.sendWithMailgun(to, subject, html, settings);
                case 'resend':
                    return await this.sendWithResend(to, subject, html, settings);
                case 'smtp':
                default:
                    return await this.sendWithSMTP(to, subject, html, settings);
            }
        } catch (error) {
            console.error('Email send error:', error);
            return { success: false, error: error.message };
        }
    }

    // SendGrid Integration
    static async sendWithSendGrid(to, subject, html, settings) {
        const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${settings.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                personalizations: to.map(email => ({ to: [{ email }] })),
                from: {
                    email: settings.fromEmail,
                    name: settings.fromName
                },
                subject: subject,
                content: [{
                    type: 'text/html',
                    value: html
                }]
            })
        });

        const result = await response.json();
        return { success: response.ok, result };
    }

    // Mailgun Integration
    static async sendWithMailgun(to, subject, html, settings) {
        const domain = settings.mailgunDomain;
        const formData = new FormData();
        formData.append('from', `${settings.fromName} <${settings.fromEmail}>`);
        formData.append('to', to.join(','));
        formData.append('subject', subject);
        formData.append('html', html);

        const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${btoa(`api:${settings.apiKey}`)}`
            },
            body: formData
        });

        const result = await response.json();
        return { success: response.ok, result };
    }

    // Resend Integration
    static async sendWithResend(to, subject, html, settings) {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${settings.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: `${settings.fromName} <${settings.fromEmail}>`,
                to: to,
                subject: subject,
                html: html
            })
        });

        const result = await response.json();
        return { success: response.ok, result };
    }

    // SMTP (via Cloudflare Worker)
    static async sendWithSMTP(to, subject, html, settings) {
        // This needs to be proxied through Cloudflare Worker
        const response = await fetch('/api/email/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                to,
                subject,
                html,
                settings
            })
        });

        const result = await response.json();
        return result;
    }

    // Email Templates
    static getTemplate(type, data) {
        const templates = {
            product: this.productTemplate(data),
            newsletter: this.newsletterTemplate(data),
            announcement: this.announcementTemplate(data),
            welcome: this.welcomeTemplate(data),
            promotional: this.promotionalTemplate(data)
        };

        return templates[type] || templates.product;
    }

    static productTemplate(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.subject}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .content {
            background: #ffffff;
            padding: 30px;
            border: 1px solid #e5e7eb;
        }
        .product-image {
            width: 100%;
            max-width: 500px;
            height: auto;
            border-radius: 8px;
            margin: 20px 0;
        }
        .cta-button {
            display: inline-block;
            background: #6366f1;
            color: white;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            margin: 20px 0;
        }
        .features {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .feature-item {
            margin: 10px 0;
            padding-left: 25px;
            position: relative;
        }
        .feature-item:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #10b981;
            font-weight: bold;
        }
        .footer {
            background: #f9fafb;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            border-radius: 0 0 10px 10px;
        }
        .discount-badge {
            background: #ef4444;
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            display: inline-block;
            font-weight: bold;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${data.productName || 'Amazing Product'}</h1>
        <p>${data.tagline || 'Limited Time Offer!'}</p>
    </div>
    
    <div class="content">
        ${data.discountCode ? `<div class="discount-badge">🔥 ${data.discount}% OFF with code: ${data.discountCode}</div>` : ''}
        
        ${data.productImage ? `<img src="${data.productImage}" alt="${data.productName}" class="product-image">` : ''}
        
        <h2>Why You'll Love This</h2>
        <p>${data.description || 'This product will change your life!'}</p>
        
        <div class="features">
            <h3>Key Features:</h3>
            ${(data.features || ['Premium Quality', 'Fast Shipping', 'Money-Back Guarantee']).map(feature => 
                `<div class="feature-item">${feature}</div>`
            ).join('')}
        </div>
        
        <div style="text-align: center;">
            <a href="${data.productUrl || '#'}" class="cta-button">
                Shop Now →
            </a>
        </div>
        
        ${data.urgency ? `<p style="color: #ef4444; text-align: center; font-weight: bold;">⏰ ${data.urgency}</p>` : ''}
        
        <p style="margin-top: 30px;">
            ${data.additionalText || 'Thanks for being an amazing customer!'}
        </p>
    </div>
    
    <div class="footer">
        <p>You're receiving this email because you subscribed to our mailing list.</p>
        <p><a href="{unsubscribe_url}" style="color: #6b7280;">Unsubscribe</a> | <a href="{preferences_url}" style="color: #6b7280;">Update Preferences</a></p>
        <p>${data.companyName || 'Your Company'} | ${data.companyAddress || ''}</p>
    </div>
</body>
</html>
        `;
    }

    static newsletterTemplate(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.subject}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            background: #f3f4f6;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: #1f2937;
            color: white;
            padding: 40px 30px;
            text-align: center;
        }
        .content {
            padding: 30px;
        }
        .article {
            margin: 30px 0;
            padding-bottom: 30px;
            border-bottom: 1px solid #e5e7eb;
        }
        .article:last-child {
            border-bottom: none;
        }
        .article h2 {
            color: #1f2937;
            margin-bottom: 10px;
        }
        .article img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin: 15px 0;
        }
        .read-more {
            color: #6366f1;
            text-decoration: none;
            font-weight: bold;
        }
        .footer {
            background: #f9fafb;
            padding: 30px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📰 ${data.newsletterName || 'Weekly Newsletter'}</h1>
            <p>${data.date || new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        
        <div class="content">
            <p>Hi there! 👋</p>
            <p>${data.intro || 'Here\'s what\'s new this week:'}</p>
            
            ${(data.articles || []).map(article => `
                <div class="article">
                    <h2>${article.title}</h2>
                    ${article.image ? `<img src="${article.image}" alt="${article.title}">` : ''}
                    <p>${article.excerpt}</p>
                    <a href="${article.url}" class="read-more">Read More →</a>
                </div>
            `).join('')}
        </div>
        
        <div class="footer">
            <p>© ${new Date().getFullYear()} ${data.companyName || 'Your Company'}. All rights reserved.</p>
            <p><a href="{unsubscribe_url}">Unsubscribe</a></p>
        </div>
    </div>
</body>
</html>
        `;
    }

    static promotionalTemplate(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.subject}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background: #000;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .hero {
            text-align: center;
            padding: 60px 30px;
            color: white;
        }
        .hero h1 {
            font-size: 48px;
            margin: 0;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .discount {
            font-size: 72px;
            font-weight: bold;
            margin: 20px 0;
            text-shadow: 3px 3px 6px rgba(0,0,0,0.3);
        }
        .code-box {
            background: white;
            color: #333;
            padding: 20px 40px;
            display: inline-block;
            border-radius: 10px;
            font-size: 24px;
            font-weight: bold;
            letter-spacing: 3px;
            margin: 20px 0;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        .cta {
            background: #fff;
            color: #667eea;
            padding: 20px 50px;
            text-decoration: none;
            border-radius: 50px;
            font-size: 20px;
            font-weight: bold;
            display: inline-block;
            margin: 20px 0;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        }
        .timer {
            background: rgba(255,255,255,0.2);
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        .content {
            background: white;
            padding: 40px 30px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="hero">
            <h1>🔥 ${data.title || 'FLASH SALE'} 🔥</h1>
            <div class="discount">${data.discount || '50'}% OFF</div>
            <p style="font-size: 20px;">${data.subtitle || 'Limited Time Only!'}</p>
            
            ${data.countdown ? `
            <div class="timer">
                <p style="margin: 0; font-size: 18px;">⏰ Offer Ends In:</p>
                <p style="margin: 10px 0; font-size: 32px; font-weight: bold;">${data.countdown}</p>
            </div>
            ` : ''}
            
            ${data.code ? `
            <div>
                <p style="margin: 10px 0;">Use Code:</p>
                <div class="code-box">${data.code}</div>
            </div>
            ` : ''}
            
            <a href="${data.url || '#'}" class="cta">Shop Now →</a>
        </div>
        
        <div class="content">
            ${data.content || '<p>Don\'t miss out on this incredible offer!</p>'}
            
            <p style="text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px;">
                <a href="{unsubscribe_url}">Unsubscribe</a>
            </p>
        </div>
    </div>
</body>
</html>
        `;
    }

    static announcementTemplate(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.subject}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.8;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background: #f3f4f6;
        }
        .container {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: #6366f1;
            color: white;
            padding: 40px 30px;
            text-align: center;
        }
        .content {
            padding: 40px 30px;
        }
        .highlight {
            background: #fef3c7;
            padding: 20px;
            border-left: 4px solid #f59e0b;
            margin: 20px 0;
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📢 ${data.title || 'Important Announcement'}</h1>
        </div>
        <div class="content">
            ${data.content || '<p>We have some exciting news to share with you!</p>'}
            
            ${data.highlight ? `
            <div class="highlight">
                <strong>Important:</strong> ${data.highlight}
            </div>
            ` : ''}
            
            ${data.cta ? `
            <div style="text-align: center; margin: 30px 0;">
                <a href="${data.ctaUrl}" style="background: #6366f1; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; display: inline-block;">
                    ${data.cta}
                </a>
            </div>
            ` : ''}
        </div>
    </div>
</body>
</html>
        `;
    }

    static welcomeTemplate(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome!</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            background: #f3f4f6;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
            padding: 50px 30px;
            text-align: center;
        }
        .emoji {
            font-size: 64px;
            margin-bottom: 20px;
        }
        .content {
            padding: 40px 30px;
        }
        .step {
            padding: 20px;
            margin: 15px 0;
            background: #f9fafb;
            border-radius: 8px;
            border-left: 4px solid #6366f1;
        }
        .step-number {
            display: inline-block;
            width: 30px;
            height: 30px;
            background: #6366f1;
            color: white;
            text-align: center;
            line-height: 30px;
            border-radius: 50%;
            margin-right: 10px;
            font-weight: bold;
        }
        .cta {
            background: #6366f1;
            color: white;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 8px;
            display: inline-block;
            margin: 20px 0;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="emoji">🎉</div>
            <h1>Welcome to ${data.companyName || 'Our Community'}!</h1>
            <p>We're so excited to have you here</p>
        </div>
        
        <div class="content">
            <p>Hi ${data.firstName || 'there'},</p>
            <p>Thank you for joining us! You've just taken the first step towards ${data.benefit || 'something amazing'}.</p>
            
            <h2>Here's what to do next:</h2>
            
            <div class="step">
                <span class="step-number">1</span>
                <strong>Complete Your Profile</strong>
                <p>Tell us more about yourself to get personalized recommendations.</p>
            </div>
            
            <div class="step">
                <span class="step-number">2</span>
                <strong>Explore Our Products</strong>
                <p>Check out our latest and most popular items.</p>
            </div>
            
            <div class="step">
                <span class="step-number">3</span>
                <strong>Get Your Welcome Bonus</strong>
                <p>Use code <strong>${data.welcomeCode || 'WELCOME20'}</strong> for 20% off your first purchase!</p>
            </div>
            
            <div style="text-align: center;">
                <a href="${data.ctaUrl || '#'}" class="cta">Get Started →</a>
            </div>
            
            <p>If you have any questions, feel free to reply to this email. We're here to help!</p>
            
            <p>Best regards,<br>The ${data.companyName || 'Team'}</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    // Schedule email
    static async scheduleEmail(options) {
        const { to, subject, html, scheduleTime } = options;
        
        const scheduledEmail = {
            id: this.generateEmailId(),
            to,
            subject,
            html,
            scheduleTime: new Date(scheduleTime),
            status: 'scheduled',
            created: new Date().toISOString()
        };

        // Save to scheduler
        Scheduler.addScheduledEmail(scheduledEmail);

        return {
            success: true,
            scheduled: true,
            emailId: scheduledEmail.id,
            scheduleTime: scheduledEmail.scheduleTime
        };
    }

    // Email validation
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Parse email list from CSV
    static parseCSV(csvContent) {
        const lines = csvContent.split('\n');
        const emails = [];

        lines.forEach(line => {
            const email = line.trim().split(',')[0].trim();
            if (this.validateEmail(email)) {
                emails.push(email);
            }
        });

        return emails;
    }

    // Generate email ID
    static generateEmailId() {
        return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Get settings from config
    static getSettings() {
        const config = JSON.parse(localStorage.getItem('marketingHubData') || '{}').config || {};
        return {
            provider: config.emailProvider || 'smtp',
            apiKey: config.emailKey || '',
            fromEmail: config.fromEmail || 'noreply@example.com',
            fromName: config.fromName || 'Marketing Hub',
            mailgunDomain: config.mailgunDomain || ''
        };
    }

    // Track email opens
    static trackOpen(emailId) {
        // Add tracking pixel
        return `<img src="https://your-domain.com/api/track/open/${emailId}" width="1" height="1" style="display:none">`;
    }

    // Track link clicks
    static trackLinks(html, emailId) {
        return html.replace(
            /href="([^"]+)"/g,
            `href="https://your-domain.com/api/track/click/${emailId}?url=$1"`
        );
    }

    // A/B Testing
    static createABTest(variantA, variantB, splitPercent = 50) {
        return {
            id: this.generateEmailId(),
            variantA,
            variantB,
            splitPercent,
            results: {
                A: { sent: 0, opened: 0, clicked: 0 },
                B: { sent: 0, opened: 0, clicked: 0 }
            }
        };
    }

    // Email personalization
    static personalize(template, data) {
        let personalized = template;
        
        Object.keys(data).forEach(key => {
            const regex = new RegExp(`{${key}}`, 'g');
            personalized = personalized.replace(regex, data[key]);
        });

        return personalized;
    }
}
