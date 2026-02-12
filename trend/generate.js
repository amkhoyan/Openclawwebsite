#!/usr/bin/env node
/**
 * TrendHub Auto-Generator
 * Fetches Google Trends and auto-generates pages
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const TRENDS_URL = 'https://trends.google.com/trending/rss?geo=US';
const OUTPUT_DIR = path.join(__dirname, '../pages');

// Fetch RSS feed
function fetchTrends() {
    return new Promise((resolve, reject) => {
        https.get(TRENDS_URL, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
}

// Parse RSS
function parseRSS(xmlData) {
    const trends = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    
    while ((match = itemRegex.exec(xmlData)) !== null) {
        const item = match[1];
        const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || 
                     item.match(/<title>(.*?)<\/title>/)?.[1] || '';
        
        trends.push({
            title,
            url: `topic.html?q=${encodeURIComponent(title)}`
        });
    }
    
    return trends;
}

// Generate page
function generatePage(title, trends) {
    const icon = getIconForCategory(title);
    const slug = title.toLowerCase().replace(/\s+/g, '-');
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Latest trending topics in ${title}. Updated hourly from Google Trends.">
    <title>${icon} ${title} - TrendHub</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="canonical" href="${slug}.html">
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <a href="../index.html" class="logo">🔥 TrendHub</a>
            <div class="nav-links">
                <a href="tech.html">Tech</a>
                <a href="finance.html">Finance</a>
                <a href="sports.html">Sports</a>
                <a href="entertainment.html">Entertainment</a>
                <a href="science.html">Science</a>
                <a href="health.html">Health</a>
            </div>
        </div>
    </nav>

    <header class="hero">
        <div class="container">
            <h1>${icon} ${title}</h1>
            <p class="subtitle">Latest trending topics • Updated ${new Date().toLocaleString()}</p>
        </div>
    </header>

    <main class="container">
        <div class="trending-grid">
            ${trends.map((t, i) => `
            <article class="trend-card">
                <div class="card-body">
                    <div class="trend-item">
                        <h3><a href="${t.url}">${i + 1}. ${t.title}</a></h3>
                    </div>
                </div>
            </article>
            `).join('')}
        </div>
    </main>

    <footer>
        <div class="container">
            <p>© 2026 TrendHub</p>
        </div>
    </footer>
</body>
</html>`;
    
    return { html, slug };
}

function getIconForCategory(category) {
    const icons = {
        'technology': '💻',
        'tech': '💻',
        'business': '💼',
        'finance': '💰',
        'sports': '⚽',
        'entertainment': '🎬',
        'science': '🔬',
        'health': '🏥'
    };
    
    return icons[category.toLowerCase()] || '📈';
}

// Main
async function main() {
    console.log('Fetching trends...');
    const xmlData = await fetchTrends();
    const trends = parseRSS(xmlData);
    
    console.log(`Found ${trends.length} trending topics`);
    
    // Generate index with all trends
    const indexContent = generateIndex(trends);
    fs.writeFileSync(path.join(OUTPUT_DIR, '../index.html'), indexContent);
    console.log('Updated index.html');
    
    // Generate topic pages
    trends.forEach(trend => {
        const slug = trend.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
        const content = generateTopicPage(trend.title);
        fs.writeFileSync(path.join(OUTPUT_DIR, `${slug}.html`), content);
    });
    
    console.log(`Generated ${trends.length} topic pages`);
}

function generateIndex(trends) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Discover what's trending worldwide. Updated hourly.">
    <title>TrendHub - What's Trending Now</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <a href="index.html" class="logo">🔥 TrendHub</a>
            <div class="nav-links">
                <a href="pages/tech.html">Tech</a>
                <a href="pages/finance.html">Finance</a>
                <a href="pages/sports.html">Sports</a>
                <a href="pages/entertainment.html">Entertainment</a>
                <a href="pages/science.html">Science</a>
            </div>
        </div>
    </nav>

    <header class="hero">
        <div class="container">
            <h1>🔥 Trending Now</h1>
            <p class="subtitle">${new Date().toLocaleString()}</p>
        </div>
    </header>

    <main class="container">
        <div class="trending-grid">
            ${trends.slice(0, 20).map((t, i) => `
            <article class="trend-card">
                <div class="card-body">
                    <div class="trend-item">
                        <h3><a href="pages/${t.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)}.html">${i + 1}. ${t.title}</a></h3>
                    </div>
                </div>
            </article>
            `).join('')}
        </div>
    </main>

    <footer>
        <div class="container">
            <p>© 2026 TrendHub</p>
        </div>
    </footer>
</body>
</html>`;
}

function generateTopicPage(title) {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - TrendHub</title>
    <link rel="stylesheet" href="../css/style.css">
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <a href="../index.html" class="logo">🔥 TrendHub</a>
        </div>
    </nav>

    <header class="hero">
        <div class="container">
            <h1>${title}</h1>
            <p class="subtitle">Trending topic on TrendHub</p>
        </div>
    </header>

    <main class="container">
        <p>This is an automated page for "${title}". In a full implementation, this would contain:</p>
        <ul>
            <li>AI-generated summary of why this is trending</li>
            <li>Related news articles</li>
            <li>Related trending topics</li>
            <li>Search volume data</li>
            <li>AdSense ad units</li>
        </ul>
    </main>

    <footer>
        <div class="container">
            <p>© 2026 TrendHub</p>
        </div>
    </footer>
</body>
</html>`;
}

main().catch(console.error);
