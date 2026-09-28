// Product Information Scraper & Video Generator
class ProductScraper {
    constructor() {
        this.corsProxy = 'https://api.allorigins.win/raw?url=';
    }

    // Scrape product information from URL
    async scrapeProduct(url) {
        try {
            // Detect platform
            const platform = this.detectPlatform(url);
            
            let productData;
            
            switch(platform) {
                case 'amazon':
                    productData = await this.scrapeAmazon(url);
                    break;
                case 'aliexpress':
                    productData = await this.scrapeAliExpress(url);
                    break;
                case 'ebay':
                    productData = await this.scrapeEbay(url);
                    break;
                case 'etsy':
                    productData = await this.scrapeEtsy(url);
                    break;
                default:
                    productData = await this.scrapeGeneric(url);
            }

            return {
                success: true,
                platform,
                ...productData
            };

        } catch (error) {
            console.error('Scraping error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Detect which platform the URL is from
    detectPlatform(url) {
        const urlLower = url.toLowerCase();
        
        if (urlLower.includes('amazon.')) return 'amazon';
        if (urlLower.includes('aliexpress.')) return 'aliexpress';
        if (urlLower.includes('ebay.')) return 'ebay';
        if (urlLower.includes('etsy.')) return 'etsy';
        if (urlLower.includes('walmart.')) return 'walmart';
        if (urlLower.includes('shopify.')) return 'shopify';
        
        return 'generic';
    }

    // Scrape Amazon product
    async scrapeAmazon(url) {
        try {
            // Use CORS proxy
            const response = await fetch(this.corsProxy + encodeURIComponent(url));
            const html = await response.text();
            
            // Parse HTML
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // Extract product information
            const productName = doc.querySelector('#productTitle')?.textContent.trim() ||
                              doc.querySelector('h1')?.textContent.trim() ||
                              'Amazon Product';

            const price = doc.querySelector('.a-price .a-offscreen')?.textContent.trim() ||
                         doc.querySelector('#priceblock_ourprice')?.textContent.trim() ||
                         doc.querySelector('.a-price-whole')?.textContent.trim() ||
                         'Check price';

            const rating = doc.querySelector('.a-icon-star .a-icon-alt')?.textContent.trim() ||
                          doc.querySelector('[data-hook="rating-out-of-text"]')?.textContent.trim() ||
                          '4.5 out of 5 stars';

            const reviews = doc.querySelector('#acrCustomerReviewText')?.textContent.trim() ||
                           '1,000+ reviews';

            // Get images
            const images = [];
            doc.querySelectorAll('#altImages img, #imageBlock img').forEach(img => {
                if (img.src && !img.src.includes('transparent-pixel')) {
                    images.push(img.src.replace('._SS40_', '._SS400_'));
                }
            });

            // Get description
            const description = doc.querySelector('#feature-bullets')?.textContent.trim() ||
                              doc.querySelector('#productDescription')?.textContent.trim() ||
                              'High-quality product from Amazon';

            // Get features
            const features = [];
            doc.querySelectorAll('#feature-bullets li, .a-unordered-list li').forEach(li => {
                const text = li.textContent.trim();
                if (text && text.length > 10) {
                    features.push(text);
                }
            });

            return {
                name: productName,
                price: price,
                rating: rating,
                reviews: reviews,
                images: images.slice(0, 5),
                description: description.substring(0, 500),
                features: features.slice(0, 5),
                url: url
            };

        } catch (error) {
            console.error('Amazon scraping error:', error);
            // Return fallback data
            return this.getFallbackData(url);
        }
    }

    // Scrape AliExpress product
    async scrapeAliExpress(url) {
        try {
            const response = await fetch(this.corsProxy + encodeURIComponent(url));
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            const productName = doc.querySelector('h1')?.textContent.trim() || 'AliExpress Product';
            const price = doc.querySelector('.product-price-value')?.textContent.trim() || 'Check price';
            const images = [];
            
            doc.querySelectorAll('.images-view-item img').forEach(img => {
                if (img.src) images.push(img.src);
            });

            return {
                name: productName,
                price: price,
                images: images.slice(0, 5),
                description: 'Quality product from AliExpress',
                features: ['Fast shipping', 'Buyer protection', 'Great value'],
                url: url
            };

        } catch (error) {
            return this.getFallbackData(url);
        }
    }

    // Generic scraper for any website
    async scrapeGeneric(url) {
        try {
            const response = await fetch(this.corsProxy + encodeURIComponent(url));
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // Try to find product name
            const productName = doc.querySelector('h1')?.textContent.trim() ||
                              doc.querySelector('.product-title')?.textContent.trim() ||
                              doc.querySelector('[itemprop="name"]')?.textContent.trim() ||
                              'Product';

            // Try to find price
            const price = doc.querySelector('[itemprop="price"]')?.textContent.trim() ||
                         doc.querySelector('.price')?.textContent.trim() ||
                         'Check website for price';

            // Try to find images
            const images = [];
            doc.querySelectorAll('img[src*="product"], img[src*="cdn"], .product-image img').forEach(img => {
                if (img.src && !img.src.includes('logo')) {
                    images.push(img.src);
                }
            });

            // Try to find description
            const description = doc.querySelector('[itemprop="description"]')?.textContent.trim() ||
                              doc.querySelector('.description')?.textContent.trim() ||
                              doc.querySelector('meta[name="description"]')?.content ||
                              'Quality product';

            return {
                name: productName,
                price: price,
                images: images.slice(0, 5),
                description: description.substring(0, 500),
                features: ['High quality', 'Fast delivery', 'Customer satisfaction guaranteed'],
                url: url
            };

        } catch (error) {
            return this.getFallbackData(url);
        }
    }

    // Fallback data when scraping fails
    getFallbackData(url) {
        const urlObj = new URL(url);
        const domain = urlObj.hostname.replace('www.', '');
        
        return {
            name: `Product from ${domain}`,
            price: 'Visit website for pricing',
            rating: 'Check reviews online',
            images: ['https://via.placeholder.com/800x600/6366f1/ffffff?text=Product+Image'],
            description: `Quality product available at ${domain}. Click the link to learn more and see full details.`,
            features: [
                'High quality materials',
                'Fast shipping available',
                'Secure checkout',
                'Customer support included',
                'Money-back guarantee'
            ],
            url: url
        };
    }

    // Scrape multiple product URLs
    async scrapeMultiple(urls) {
        const results = await Promise.all(
            urls.map(url => this.scrapeProduct(url))
        );
        return results;
    }
}

const productScraper = new ProductScraper();
