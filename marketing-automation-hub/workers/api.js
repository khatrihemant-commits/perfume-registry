// AI Assistant for Content Generation
class AIAssistant {
    static apiKey = '';
    static model = 'gpt-4';

    // Initialize with API key
    static init(apiKey) {
        this.apiKey = apiKey;
    }
export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname;

        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        try {
            // D-ID Video Generation Proxy
            if (path.startsWith('/api/ai/video/create')) {
                return await handleDIDCreate(request, env, corsHeaders);
            }

            if (path.startsWith('/api/ai/video/status')) {
                return await handleDIDStatus(request, env, corsHeaders);
            }

            // ... existing routes ...

            return new Response('Marketing Automation Hub API v1.0', {
                headers: { ...corsHeaders, 'Content-Type': 'text/plain' }
            });

        } catch (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }
    }
};

// D-ID Create Video
async function handleDIDCreate(request, env, corsHeaders) {
    try {
        const { script, apiKey } = await request.json();

        const response = await fetch('https://api.d-id.com/talks', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${btoa(apiKey + ':')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                script: {
                    type: 'text',
                    input: script,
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

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to create video');
        }

        return new Response(JSON.stringify({
            success: true,
            id: data.id,
            status: data.status
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({
            success: false,
            error: error.message
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}

// D-ID Check Status
async function handleDIDStatus(request, env, corsHeaders) {
    try {
        const { videoId, apiKey } = await request.json();

        const response = await fetch(`https://api.d-id.com/talks/${videoId}`, {
            headers: {
                'Authorization': `Basic ${btoa(apiKey + ':')}`
            }
        });

        const data = await response.json();

        return new Response(JSON.stringify({
            success: true,
            status: data.status,
            result_url: data.result_url,
            error: data.error
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({
            success: false,
            error: error.message
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}
    // Generate product description
    static async generateProductDescription(productName, keywords = []) {
        const prompt = `Write a compelling product description for "${productName}". 
        Keywords: ${keywords.join(', ')}
        
        Include:
        - Attention-grabbing headline
        - Key benefits (3-5 points)
        - Call to action
        
        Make it persuasive and SEO-optimized.`;

        return await this.callOpenAI(prompt);
    }

    // Generate social media captions
    static async generateCaptions(product, platform, tone = 'casual') {
        const prompts = {
            instagram: `Create 5 Instagram captions for "${product}". 
            Tone: ${tone}
            Include relevant emojis and hashtags.
            Max 2200 characters each.`,

            twitter: `Create 5 Twitter/X posts for "${product}".
            Tone: ${tone}
            Max 280 characters each.
            Include hashtags.`,

            facebook: `Create 3 Facebook posts for "${product}".
            Tone: ${tone}
            Make them engaging and shareable.`,

            linkedin: `Create 3 professional LinkedIn posts for "${product}".
            Tone: professional
            Focus on business value.`,

            tiktok: `Create 5 TikTok video ideas/captions for "${product}".
            Make them trendy and engaging.
            Include trending hashtags.`
        };

        const prompt = prompts[platform] || prompts.instagram;
        return await this.callOpenAI(prompt);
    }

    // Generate video script
    static async generateVideoScript(options) {
        const { productName, duration, style, tone, keyPoints } = options;

        const prompt = `Create a ${duration}-second ${style} video script for "${productName}".
        
        Tone: ${tone}
        Key points to cover: ${keyPoints?.join(', ') || 'features, benefits, call-to-action'}
        
        Format:
        [0:00-0:05] Hook/Intro
        [0:05-0:15] Problem/Setup
        [0:15-0:40] Solution/Features
        [0:40-0:55] Benefits/Results
        [0:55-1:00] Call to Action
        
        Include:
        - Engaging hook in first 3 seconds
        - Clear value proposition
        - Strong CTA
        - Visual cues for editor`;

        return await this.callOpenAI(prompt);
    }

    // Generate email subject lines
    static async generateSubjectLines(emailType, productName, count = 10) {
        const prompt = `Generate ${count} email subject lines for a ${emailType} email about "${productName}".
        
        Requirements:
        - High open rate potential
        - Under 50 characters
        - Create urgency or curiosity
        - No spam trigger words
        - Mix of styles (question, statement, benefit-focused)
        
        Return as numbered list.`;

        return await this.callOpenAI(prompt);
    }

    // Generate trivia questions
    static generateTrivia(options) {
        const { topic, count, difficulty, prize } = options;

        // For demo purposes, generate mock trivia
        // In production, use AI API
        const difficulties = {
            easy: {
                points: 10,
                timeLimit: 30
            },
            medium: {
                points: 20,
                timeLimit: 20
            },
            hard: {
                points: 30,
                timeLimit: 15
            }
        };

        const config = difficulties[difficulty] || difficulties.medium;

        const questions = [];
        for (let i = 0; i < count; i++) {
            questions.push({
                question: `Question ${i + 1} about ${topic}?`,
                options: [
                    'Option A',
                    'Option B',
                    'Option C',
                    'Option D'
                ],
                correct: 'Option A',
                points: config.points,
                timeLimit: config.timeLimit,
                explanation: `This is the correct answer because...`
            });
        }

        return {
            id: `trivia_${Date.now()}`,
            title: `${topic} Trivia Challenge`,
            description: `Test your knowledge about ${topic} and win ${prize}!`,
            questions,
            prize,
            difficulty,
            created: new Date().toISOString()
        };
    }

    // Generate trivia with AI
    static async generateTriviaWithAI(options) {
        const { topic, count, difficulty } = options;

        const prompt = `Create ${count} ${difficulty} trivia questions about ${topic}.
        
        For each question provide:
        1. The question
        2. Four multiple choice options (A, B, C, D)
        3. The correct answer
        4. A brief explanation
        
        Make questions engaging and educational.
        
        Return as JSON array:
        [
            {
                "question": "...",
                "options": ["A: ...", "B: ...", "C: ...", "D: ..."],
                "correct": "A",
                "explanation": "..."
            }
        ]`;

        const response = await this.callOpenAI(prompt);
        
        try {
            const questions = JSON.parse(response);
            return {
                id: `trivia_${Date.now()}`,
                title: `${topic} Trivia Challenge`,
                questions,
                difficulty,
                created: new Date().toISOString()
            };
        } catch (error) {
            console.error('Failed to parse trivia response:', error);
            return this.generateTrivia(options); // Fallback to mock data
        }
    }

    // Generate hashtags
    static async generateHashtags(content, platform, count = 30) {
        const prompt = `Generate ${count} relevant hashtags for this ${platform} post:
        
        "${content}"
        
        Include:
        - Trending hashtags
        - Niche-specific hashtags
        - Branded hashtags
        - Mix of popular and less competitive tags
        
        Return as comma-separated list.`;

        return await this.callOpenAI(prompt);
    }

    // Content idea generator
    static async generateContentIdeas(niche, platform, count = 10) {
        const prompt = `Generate ${count} viral content ideas for ${platform} in the ${niche} niche.
        
        For each idea provide:
        1. Title/Hook
        2. Brief description
        3. Content type (video, image, carousel, etc.)
        4. Estimated engagement potential
        
        Make them trending and shareable.`;

        return await this.callOpenAI(prompt);
    }

    // Optimize existing content
    static async optimizeContent(content, platform, goal = 'engagement') {
        const prompt = `Optimize this ${platform} content for ${goal}:
        
        Original:
        "${content}"
        
        Provide:
        1. Optimized version
        2. Improvements made
        3. Expected impact
        4. Additional suggestions`;

        return await this.callOpenAI(prompt);
    }

    // Generate product comparison
    static async generateComparison(product1, product2) {
        const prompt = `Create a detailed comparison between "${product1}" and "${product2}".
        
        Include:
        - Features comparison table
        - Pros and cons for each
        - Price comparison
        - Best use cases
        - Final recommendation
        
        Be objective and helpful.`;

        return await this.callOpenAI(prompt);
    }

    // Generate FAQ
    static async generateFAQ(productName, count = 10) {
        const prompt = `Generate ${count} frequently asked questions and answers for "${productName}".
        
        Cover:
        - Product features
        - Usage instructions
        - Shipping/Returns
        - Pricing
        - Technical specs
        
        Make answers clear and helpful.`;

        return await this.callOpenAI(prompt);
    }

    // Sentiment analysis
    static async analyzeSentiment(text) {
        const prompt = `Analyze the sentiment of this text:
        
        "${text}"
        
        Provide:
        1. Overall sentiment (positive/negative/neutral)
        2. Sentiment score (0-100)
        3. Key emotional indicators
        4. Suggestions for improvement if negative
        
        Return as JSON.`;

        return await this.callOpenAI(prompt);
    }

    // Content calendar generator
    static async generateContentCalendar(niche, days = 30) {
        const prompt = `Create a ${days}-day content calendar for ${niche}.
        
        For each day provide:
        1. Content type
        2. Topic/Title
        3. Platform
        4. Best posting time
        5. Key message
        
        Balance different content types and maintain consistency.`;

        return await this.callOpenAI(prompt);
    }

    // Call OpenAI API
    static async callOpenAI(prompt, options = {}) {
        if (!this.apiKey) {
            // Return mock response if no API key
            return this.getMockResponse(prompt);
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: options.model || this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert marketing and content creation assistant. Provide creative, engaging, and effective marketing content.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: options.temperature || 0.7,
                    max_tokens: options.maxTokens || 2000
                })
            });

            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error.message);
            }

            return data.choices[0].message.content;
        } catch (error) {
            console.error('OpenAI API Error:', error);
            return this.getMockResponse(prompt);
        }
    }

    // Mock response for demo/testing
    static getMockResponse(prompt) {
        if (prompt.includes('subject line')) {
            return `1. 🔥 Don't Miss Out: 50% OFF Everything!
2. Last Chance: Your Exclusive Offer Expires Tonight
3. You Won't Believe This Deal...
4. [URGENT] Your Cart is About to Expire
5. We've Got Something Special for You 🎁
6. This is Why Everyone's Talking About [Product]
7. Quick Question: Are You Still Interested?
8. Your VIP Access is Ready
9. Breaking: New Arrival Alert! 
10. Open This Before It's Gone...`;
        }

        if (prompt.includes('hashtag')) {
            return `#viral #trending #fyp #foryou #explore #marketing #digitalmarketing #contentcreator #smallbusiness #entrepreneur #success #motivation #businessowner #marketingtips #socialmedia #instagram #tiktok #growth #brand #startup #hustlehard #bossbabe #girlboss #onlinebusiness #workfromhome #lifestyle #goals #inspiration #productivity #mindset`;
        }

        if (prompt.includes('caption')) {
            return `Caption 1:
🔥 This is a game-changer! Just tried [product] and I'm OBSESSED! 

Who else needs this in their life? 🙋‍♀️

Link in bio! 👆

#product #musthave #gamechanger #obsessed

---

Caption 2:
POV: You just discovered the perfect [product] 😍

Trust me, you NEED this! ✨

Grab yours before they're gone! 

#pov #viral #trending #needthis

---

Caption 3:
Stop scrolling! 🛑

If you don't have this yet, what are you even doing? 

Click the link and thank me later 💕

#stopdrop #linkinbio #trustme`;
        }

        if (prompt.includes('video script')) {
            return `[0:00-0:03] 🎬 HOOK
"Wait, you're still doing it the old way?"
[Show confused face, camera zooms in]

[0:03-0:08] 💥 PROBLEM
"I used to struggle with [problem] every single day..."
[Show frustration montage]

[0:08-0:20] ✨ SOLUTION
"Until I discovered THIS!"
[Reveal product with dramatic music]
"The [Product Name] changed EVERYTHING!"

[0:20-0:40] 📋 FEATURES
"Here's what makes it incredible:
✅ [Feature 1] - No more [pain point]!
✅ [Feature 2] - Saves you hours!
✅ [Feature 3] - Works like magic!"
[Show product in action]

[0:40-0:55] 🎯 RESULTS
"After just one week, I noticed:
• [Benefit 1]
• [Benefit 2]  
• [Benefit 3]"
[Show before/after]

[0:55-1:00] 🔥 CTA
"Link in bio! Use code SAVE20 for 20% OFF!
But hurry - this deal won't last! ⏰"
[Point to link, enthusiastic energy]`;
        }

        if (prompt.includes('trivia')) {
            return JSON.stringify([
                {
                    question: "What is the most important factor in digital marketing?",
                    options: [
                        "A: Understanding your audience",
                        "B: Having a big budget",
                        "C: Posting every day",
                        "D: Using all platforms"
                    ],
                    correct: "A",
                    explanation: "Understanding your target audience is crucial because it allows you to create content that resonates with them and drives better results."
                },
                {
                    question: "What does SEO stand for?",
                    options: [
                        "A: Social Engine Optimization",
                        "B: Search Engine Optimization",
                        "C: Sales Engagement Online",
                        "D: Systematic Email Outreach"
                    ],
                    correct: "B",
                    explanation: "SEO stands for Search Engine Optimization, which is the practice of optimizing content to rank higher in search engine results."
                }
            ]);
        }

        return `This is a mock response. To get AI-generated content, please add your OpenAI API key in Settings.

However, here's a helpful template you can use:

[Your content would appear here with AI-generated suggestions, ideas, and optimizations]

Key Benefits:
✅ Save time with AI automation
✅ Generate unlimited content ideas
✅ Optimize for maximum engagement
✅ Multi-platform compatibility

Get started by adding your API key! 🚀`;
    }

    // Image generation (DALL-E)
    static async generateImage(prompt, size = '1024x1024') {
        if (!this.apiKey) {
            return { url: 'https://via.placeholder.com/1024x1024?text=Add+API+Key+for+AI+Images' };
        }

        try {
            const response = await fetch('https://api.openai.com/v1/images/generations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    prompt: prompt,
                    n: 1,
                    size: size
                })
            });

            const data = await response.json();
            return data.data[0];
        } catch (error) {
            console.error('DALL-E Error:', error);
            return { url: 'https://via.placeholder.com/1024x1024?text=Image+Generation+Failed' };
        }
    }

    // Translate content
    static async translate(text, targetLanguage) {
        const prompt = `Translate this text to ${targetLanguage}:
        
        "${text}"
        
        Maintain the tone and marketing appeal.`;

        return await this.callOpenAI(prompt);
    }

    // Check for plagiarism/originality
    static async checkOriginality(content) {
        const prompt = `Analyze this content for originality and suggest improvements:
        
        "${content}"
        
        Provide:
        1. Originality score (0-100)
        2. Similar common phrases
        3. Unique value proposition
        4. Suggestions to make it more unique`;

        return await this.callOpenAI(prompt);
    }

    // Generate call-to-action phrases
    static async generateCTA(goal, tone = 'urgent') {
        const prompt = `Generate 10 compelling call-to-action phrases for ${goal}.
        
        Tone: ${tone}
        
        Make them:
        - Action-oriented
        - Urgency-driven
        - Conversion-focused
        - Brief and punchy`;

        return await this.callOpenAI(prompt);
    }

    // Competitor analysis
    static async analyzeCompetitor(competitorName, niche) {
        const prompt = `Analyze ${competitorName} in the ${niche} industry.
        
        Provide:
        1. Their key strengths
        2. Potential weaknesses
        3. Content strategy insights
        4. Opportunities for differentiation
        5. Recommended counter-strategies`;

        return await this.callOpenAI(prompt);
    }
}
