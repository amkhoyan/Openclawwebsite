// TrendHub Main JavaScript

const TRENDS_RSS_URL = 'https://trends.google.com/trending/rss?geo=US';
const CACHE_DURATION = 3600000; // 1 hour

let trendsCache = null;
let lastFetch = null;

// Fetch Google Trends RSS
async function fetchTrends() {
    if (trendsCache && lastFetch && (Date.now() - lastFetch) < CACHE_DURATION) {
        return trendsCache;
    }
    
    try {
        const response = await fetch(TRENDS_RSS_URL);
        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        
        const items = xml.querySelectorAll('item');
        const trends = [];
        
        items.forEach((item, index) => {
            const title = item.querySelector('title')?.textContent || '';
            const approxTraffic = item.querySelector('ht\\:approx_traffic, approx_traffic')?.textContent || '';
            const pubDate = item.querySelector('pubDate')?.textContent || '';
            
            // Get news items
            const newsItems = item.querySelectorAll('ht\\:news_item, news_item');
            const news = [];
            newsItems.forEach(newsItem => {
                news.push({
                    title: newsItem.querySelector('ht\\:news_item_title, news_item_title')?.textContent || '',
                    url: newsItem.querySelector('ht\\:news_item_url, news_item_url')?.textContent || '',
                    source: newsItem.querySelector('ht\\:news_item_source, news_item_source')?.textContent || ''
                });
            });
            
            trends.push({
                title,
                traffic: approxTraffic,
                date: pubDate,
                news
            });
        });
        
        trendsCache = trends;
        lastFetch = Date.now();
        return trends;
    } catch (error) {
        console.error('Error fetching trends:', error);
        return [];
    }
}

// Render trending content
async function renderTrending() {
    const container = document.getElementById('trendingContent');
    
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading trending topics...</div>';
    
    const trends = await fetchTrends();
    
    if (trends.length === 0) {
        container.innerHTML = '<p>Unable to load trends at this time.</p>';
        return;
    }
    
    // Update last update time
    const lastUpdate = document.getElementById('lastUpdate');
    if (lastUpdate) {
        lastUpdate.textContent = new Date().toLocaleTimeString();
    }
    
    // Render as category cards
    const categories = [
        { name: '🔥 Trending', icon: '📈', trends: trends.slice(0, 5) },
        { name: '💼 Business', icon: '💰', trends: trends.filter(t => 
            t.title.toLowerCase().includes('stock') || 
            t.title.toLowerCase().includes('market') ||
            t.title.toLowerCase().includes('economy') ||
            t.title.toLowerCase().includes('business')
          ).slice(0, 5) || trends.slice(2, 7) },
        { name: '⚽ Sports', icon: '🏆', trends: trends.filter(t =>
            t.title.toLowerCase().includes('sport') ||
            t.title.toLowerCase().includes('football') ||
            t.title.toLowerCase().includes('olympic')
          ).slice(0, 5) || trends.slice(5, 10) },
        { name: '🎬 Entertainment', icon: '🎭', trends: trends.filter(t =>
            t.title.toLowerCase().includes('movie') ||
            t.title.toLowerCase().includes('music') ||
            t.title.toLowerCase().includes('celebrity')
          ).slice(0, 5) || trends.slice(1, 6) },
        { name: '🔬 Science', icon: '🧪', trends: trends.filter(t =>
            t.title.toLowerCase().includes('science') ||
            t.title.toLowerCase().includes('space') ||
            t.title.toLowerCase().includes('research')
          ).slice(0, 5) || trends.slice(3, 8) }
    ];
    
    container.innerHTML = categories.map(cat => `
        <article class="trend-card">
            <div class="card-header">
                <h2>${cat.icon} ${cat.name}</h2>
            </div>
            <div class="card-body">
                ${cat.trends.map((trend, i) => `
                    <div class="trend-item">
                        <h3><a href="pages/topic.html?q=${encodeURIComponent(trend.title)}">${i + 1}. ${trend.title}</a></h3>
                        <p class="trend-meta">${trend.traffic} searches • ${formatDate(trend.date)}</p>
                    </div>
                `).join('')}
            </div>
        </article>
    `).join('');
}

// Render section page
async function renderSection(sectionName, sectionTitle) {
    const container = document.getElementById('sectionContent');
    
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading...</div>';
    
    const trends = await fetchTrends();
    
    // Filter trends based on section
    const sectionTrends = trends.filter(t => {
        const keywords = {
            tech: ['tech', 'apple', 'google', 'microsoft', 'ai', 'software', 'app', 'phone', 'computer'],
            finance: ['stock', 'market', 'economy', 'business', 'money', 'crypto', 'bitcoin', 'finance'],
            sports: ['sport', 'football', 'soccer', 'basketball', 'olympic', 'athlete', 'game', 'match'],
            entertainment: ['movie', 'music', 'celebrity', 'actor', 'show', 'tv', 'hollywood'],
            science: ['science', 'space', 'research', 'discovery', 'study', 'health', 'medical']
        };
        
        const keywordsList = keywords[sectionName] || [];
        const title = t.title.toLowerCase();
        
        if (keywordsList.length === 0) return true;
        return keywordsList.some(k => title.includes(k));
    }).slice(0, 15);
    
    if (sectionTrends.length === 0) {
        container.innerHTML = '<p>No trending topics found in this category.</p>';
        return;
    }
    
    container.innerHTML = sectionTrends.map((trend, i) => `
        <div class="trend-item">
            <h3>${i + 1}. ${trend.title}</h3>
            <p class="trend-meta">${trend.traffic} searches</p>
        </div>
    `).join('');
}

// Topic page
async function renderTopicPage() {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    
    if (!query) return;
    
    document.getElementById('topicTitle').textContent = query;
    document.title = `${query} - TrendHub`;
}

// Format date
function formatDate(dateStr) {
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString();
    } catch {
        return 'Recently';
    }
}

// Mobile menu toggle
function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('active');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderTrending();
    renderTopicPage();
});
