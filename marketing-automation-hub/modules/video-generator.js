// Auto Video Generator from Product URL
class VideoGenerator {
    constructor() {
        this.currentVideo = null;
    }

    async generateFromURL(productUrl, style, tone, duration) {
        try {
            // Step 1: Extract product info
            const productData = await this.scrapeProduct(productUrl);

            // Step 2: Generate script
            const script = this.generateScript(productData, style, tone);

            // Step 3: Generate metadata
            const metadata = this.generateMetadata(productData, style);

            // Step 4: Create actual video
            const videoBlob = await this.createVideoWithCanvas(productData, script, duration);

            return {
                success: true,
                videoBlob,
                script,
                metadata,
                productData
            };

        } catch (error) {
            console.error('Video generation error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async scrapeProduct(url) {
        // Simulated product data (replace with real scraper in production)
        await this.delay(1000);

        const urlLower = url.toLowerCase();
        let platform = 'Generic Store';

        if (urlLower.includes('amazon')) platform = 'Amazon';
        else if (urlLower.includes('aliexpress')) platform = 'AliExpress';
        else if (urlLower.includes('ebay')) platform = 'eBay';
        else if (urlLower.includes('etsy')) platform = 'Etsy';
        else if (urlLower.includes('walmart')) platform = 'Walmart';

        // Extract ASIN or product ID from URL if possible
        const asinMatch = url.match(/\/dp\/([A-Z0-9]{10})/);
        const productId = asinMatch ? asinMatch[1] : 'SAMPLE123';

        return {
            id: productId,
            name: `Premium ${platform} Product`,
            price: '$49.99',
            originalPrice: '$79.99',
            discount: '37% OFF',
            rating: '4.5 out of 5 stars',
            reviews: '2,543',
            platform: platform,
            images: [
                `https://picsum.photos/1920/1080?random=1&text=${encodeURIComponent(platform + ' Product 1')}`,
                `https://picsum.photos/1920/1080?random=2&text=${encodeURIComponent(platform + ' Product 2')}`,
                `https://picsum.photos/1920/1080?random=3&text=${encodeURIComponent(platform + ' Product 3')}`,
                `https://picsum.photos/1920/1080?random=4&text=${encodeURIComponent(platform + ' Product 4')}`
            ],
            description: `High-quality product from ${platform}. Features premium materials, excellent craftsmanship, and outstanding customer satisfaction. Perfect for everyday use and special occasions.`,
            features: [
                '✓ Premium Quality Materials',
                '✓ Durable Construction',
                '✓ Easy to Use',
                '✓ Great Value for Money',
                '✓ Fast & Free Shipping',
                '✓ 30-Day Money Back Guarantee'
            ],
            url: url
        };
    }

    generateScript(product, style, tone) {
        const scripts = {
            review: {
                enthusiastic: `🎬 OPENING (0:00-0:05)
"Hey everyone! Today I'm SO EXCITED to review the ${product.name}!"

💰 PRICE & VALUE (0:05-0:15)
"This is currently ${product.price} - down from ${product.originalPrice}! That's ${product.discount}! 
With ${product.rating} from ${product.reviews} customers, you KNOW it's legit!"

✨ FEATURES (0:15-0:45)
"Let me tell you why this is AMAZING:
${product.features.join('\n')}

🎯 DETAILS (0:45-1:00)
"${product.description}"

🔥 CALL TO ACTION (1:00-1:10)
"Link in description! Don't miss this deal! Hit LIKE and SUBSCRIBE! 🔔"`,

                professional: `INTRODUCTION (0:00-0:10)
"Welcome to our comprehensive review of ${product.name}."

OVERVIEW (0:10-0:25)
"Currently priced at ${product.price}, reduced from ${product.originalPrice}.
Customer rating: ${product.rating} based on ${product.reviews} verified reviews."

FEATURE ANALYSIS (0:25-0:55)
${product.features.join('\n')}

PRODUCT DESCRIPTION (0:55-1:10)
"${product.description}"

CONCLUSION (1:10-1:20)
"Based on our analysis, this represents solid value. Link in description."`,

                casual: `Hey! Check out this ${product.name}!

Price: ${product.price} (was ${product.originalPrice})
Rating: ${product.rating}

Why it's cool:
${product.features.join('\n')}

${product.description}

Link below if you want one! ✌️`
            },
            unboxing: {
                enthusiastic: `🎁 INTRO (0:00-0:05)
"OMG! The ${product.name} just arrived!"

📦 UNBOXING (0:05-0:30)
"At ${product.price}, the packaging is PREMIUM! Let's see inside..."

${product.features.join('\n')}

💎 FIRST LOOK (0:30-0:50)
"${product.description}"

🎉 VERDICT (0:50-1:00)
"Full review coming soon! Link below! 🔥"`
            },
            short: {
                casual: `[0-3s] "${product.name}! 😱"
[3-8s] "${product.price}! ${product.discount}!"
[8-12s] "${product.rating} ⭐"
[12-15s] "Link in bio! 👆"`
            }
        };

        return scripts[style]?.[tone] || scripts.review.enthusiastic;
    }

    generateMetadata(product, style) {
        return {
            title: `${product.name} Review - Worth ${product.price}? ${product.discount} 🔥`,
            description: `Complete honest review of ${product.name}!

💰 Current Price: ${product.price} (${product.discount})
⭐ Rating: ${product.rating}
📦 Reviews: ${product.reviews}
🏪 Platform: ${product.platform}

${product.description}

Features:
${product.features.join('\n')}

🔗 Product Link: ${product.url}

⏰ Timestamps:
0:00 - Introduction
0:15 - Price & Value
0:30 - Features
0:50 - Final Verdict

💬 Comment your thoughts below!
👍 Like if this helped!
🔔 Subscribe for more reviews!

#productreview #${product.name.replace(/\s+/g, '')} #${product.platform.toLowerCase()} #worthit #2024 #${style}

Disclaimer: Product links may be affiliate links.`,

            tags: [
                product.name,
                `${product.name} review`,
                `${product.name} 2024`,
                'product review',
                product.platform,
                style,
                'honest review',
                'worth it',
                'unboxing',
                'best products',
                product.discount
            ]
        };
    }

    async createVideoWithCanvas(product, script, duration) {
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d');

        const stream = canvas.captureStream(30); // 30 FPS
        const mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 5000000
        });

        const chunks = [];
        mediaRecorder.ondataavailable = e => {
            if (e.data.size > 0) chunks.push(e.data);
        };

        return new Promise(async (resolve) => {
            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                resolve(blob);
            };

            mediaRecorder.start();

            // Load images
            const images = await Promise.all(
                product.images.map(src => this.loadImage(src))
            );

            const durationMs = parseInt(duration) * 1000;
            const msPerImage = durationMs / images.length;
            const framesPerImage = Math.floor(msPerImage / (1000 / 30));

            // Animate
            for (let imgIndex = 0; imgIndex < images.length; imgIndex++) {
                const img = images[imgIndex];

                for (let frame = 0; frame < framesPerImage; frame++) {
                    // Clear canvas
                    ctx.fillStyle = '#000';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);

                    // Draw image (cover mode)
                    const scale = Math.max(
                        canvas.width / img.width,
                        canvas.height / img.height
                    );
                    const x = (canvas.width - img.width * scale) / 2;
                    const y = (canvas.height - img.height * scale) / 2;

                    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

                    // Add text overlay
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                    ctx.fillRect(0, canvas.height - 200, canvas.width, 200);

                    // Product name
                    ctx.fillStyle = '#fff';
                    ctx.font = 'bold 60px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText(product.name, canvas.width / 2, canvas.height - 130);

                    // Price
                    ctx.font = 'bold 50px Arial';
                    ctx.fillStyle = '#10b981';
                    ctx.fillText(product.price, canvas.width / 2 - 150, canvas.height - 60);

                    // Discount
                    ctx.font = 'bold 40px Arial';
                    ctx.fillStyle = '#f59e0b';
                    ctx.fillText(product.discount, canvas.width / 2 + 150, canvas.height - 60);

                    // Rating
                    ctx.font = '35px Arial';
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillText(`⭐ ${product.rating}`, canvas.width / 2, canvas.height - 15);

                    // Image counter
                    ctx.font = 'bold 30px Arial';
                    ctx.fillStyle = '#fff';
                    ctx.fillText(`${imgIndex + 1}/${images.length}`, 100, canvas.height - 90);

                    await this.delay(1000 / 30); // 30 FPS
                }
            }

            mediaRecorder.stop();
        });
    }

    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => {
                // Fallback to colored placeholder
                const canvas = document.createElement('canvas');
                canvas.width = 1920;
                canvas.height = 1080;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#6366f1';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 80px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('Product Image', canvas.width / 2, canvas.height / 2);
                canvas.toBlob(blob => {
                    const url = URL.createObjectURL(blob);
                    const fallbackImg = new Image();
                    fallbackImg.onload = () => resolve(fallbackImg);
                    fallbackImg.src = url;
                });
            };
            img.src = src;
        });
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

const videoGenerator = new VideoGenerator();
