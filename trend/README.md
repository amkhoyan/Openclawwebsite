# TrendHub - Automated Trend Website

A fully automated website that fetches Google Trends and generates SEO-optimized pages.

## Quick Start

### 1. Deploy to Netlify

1. Push this folder to GitHub
2. Connect repo to Netlify
3. Netlify auto-detects static site
4. Your site is live!

### 2. Set Up Cron Job (for auto-updates)

Run the generator every hour:

```bash
# Add to crontab
crontab -e

# Add this line (runs every hour)
0 * * * * cd /path/to/trendhub && node generate.js >> /var/log/trendhub.log 2>&1
```

### 3. Add Google AdSense

Replace `ca-pub-XXXXXXXXXXXXXXXX` with your AdSense publisher ID in:
- `index.html`
- `pages/template.html`

### 4. Custom Domain (Optional)

1. Buy domain from Namecheap/GoDaddy
2. Add to Netlify domain settings
3. Update DNS as instructed

## File Structure

```
trendhub/
├── index.html          # Main page
├── generate.js         # Auto-generator script
├── css/
│   └── style.css       # Modern responsive styles
├── js/
│   └── main.js        # Client-side trends fetching
└── pages/
    ├── template.html   # Section page template
    ├── tech.html      # Tech trends
    ├── finance.html   # Finance trends
    ├── sports.html    # Sports trends
    ├── entertainment.html
    ├── science.html
    └── health.html
```

## Features

✅ Auto-fetches Google Trends hourly
✅ SEO-optimized with Schema.org
✅ AdSense ready
✅ Mobile responsive
✅ Fast static HTML
✅ Auto-generates topic pages
✅ Multi-category sections

## Monetization

### Google AdSense
1. Apply at adsense.google.com
2. Get your publisher ID
3. Replace in HTML files

### Revenue Potential
- Tech section: $5-20 RPM (revenue per 1000 views)
- Finance section: $10-50 RPM
- General traffic: $1-10 RPM

## Customization

### Change Colors
Edit `css/style.css`:
```css
:root {
    --primary: #1a1a2e;
    --accent: #e94560;
}
```

### Add New Section
1. Copy `pages/template.html`
2. Rename and update content
3. Add link to navbar

## Cron Job Setup

### Option 1: System Crontab
```bash
crontab -e
# Add:
0 * * * * cd /path/to/trendhub && node generate.js >> /var/log/trendhub.log 2>&1
```

### Option 2: GitHub Actions
Create `.github/workflows/update.yml`:
```yaml
name: Update Trends
on:
  schedule:
    - cron: '0 * * * *'
jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run generator
        run: node generate.js
      - name: Commit changes
        run: |
 user.name          git config "Auto"
          git add .
          git commit -m "Auto-update trends"
          git push
```

## License

MIT - Build, monetize, profit! 🚀
