# Deployment Guide

## Building for Production

```bash
npm run build
```

The production-ready files will be generated in the `dist/spa` directory.

## Deployment Options

### 1. Netlify (Recommended)

#### Via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the project
npm run build

# Deploy
netlify deploy --prod --dir=dist/spa
```

#### Via Netlify UI

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Netlify](https://netlify.com) and sign in
3. Click "New site from Git"
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/spa`
6. Click "Deploy site"

### 2. Vercel

#### Via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Build the project
npm run build

# Deploy
vercel --prod
```

#### Via Vercel UI

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Vercel](https://vercel.com) and sign in
3. Click "New Project"
4. Import your repository
5. Configure:
   - **Framework Preset**: Other
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/spa`
6. Click "Deploy"

### 3. GitHub Pages

1. Update `quasar.config.js`:

```javascript
build: {
  publicPath: '/repository-name/', // Replace with your repo name
  // ... other settings
}
```

2. Build and deploy:

```bash
npm run build

# Install gh-pages
npm install -g gh-pages

# Deploy to GitHub Pages
gh-pages -d dist/spa
```

3. Enable GitHub Pages in repository settings:
   - Go to Settings → Pages
   - Select `gh-pages` branch
   - Save

### 4. AWS S3 + CloudFront

```bash
# Build the project
npm run build

# Install AWS CLI
# Upload to S3
aws s3 sync dist/spa s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

### 5. Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
firebase init hosting

# Select:
# - Public directory: dist/spa
# - Configure as SPA: Yes
# - Set up automatic builds: No

# Build and deploy
npm run build
firebase deploy
```

### 6. DigitalOcean App Platform

1. Push code to GitHub
2. Create new App on DigitalOcean
3. Connect repository
4. Configure:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/spa`
5. Deploy

### 7. Nginx (Self-hosted)

1. Build the project:
```bash
npm run build
```

2. Copy files to web server:
```bash
scp -r dist/spa/* user@server:/var/www/html/
```

3. Configure Nginx:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

4. Restart Nginx:
```bash
sudo systemctl restart nginx
```

## Environment Variables

If you need to configure environment variables for production:

1. Create `.env.production`:
```env
VITE_API_BASE_URL=https://earthquake.usgs.gov/earthquakes/feed/v1.0
```

2. Access in code:
```typescript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
```

## Post-Deployment Checklist

- [ ] Test the application on multiple browsers
- [ ] Test on mobile devices
- [ ] Verify API calls are working
- [ ] Check that filters persist across page reloads
- [ ] Test the refresh functionality
- [ ] Verify all routes work correctly
- [ ] Check console for errors
- [ ] Test responsiveness on different screen sizes
- [ ] Verify all charts render correctly
- [ ] Test map functionality and markers

## Performance Optimization

### Enable Gzip Compression

Most hosting providers enable this by default. If not, add to your server configuration.

### Enable Caching

Configure cache headers for static assets:

```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Use CDN

For better global performance, use a CDN like:
- Cloudflare
- AWS CloudFront
- Fastly

### PWA (Optional)

To enable PWA mode:

```bash
quasar mode add pwa
```

Update `quasar.config.js` and rebuild.

## Monitoring

### Error Tracking

Integrate error tracking services:
- Sentry
- LogRocket
- Rollbar

Example with Sentry:

```bash
npm install @sentry/vue
```

```typescript
// src/main.ts
import * as Sentry from "@sentry/vue";

Sentry.init({
  app,
  dsn: "YOUR_SENTRY_DSN",
  integrations: [
    new Sentry.BrowserTracing(),
  ],
  tracesSampleRate: 1.0,
});
```

### Analytics

Add Google Analytics or similar:

```html
<!-- Add to index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Continuous Deployment

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'

    - name: Install dependencies
      run: npm ci

    - name: Build
      run: npm run build

    - name: Deploy to Netlify
      uses: netlify/actions/cli@master
      with:
        args: deploy --prod --dir=dist/spa
      env:
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

## Troubleshooting

### Blank Page After Deployment

Check:
- Browser console for errors
- Network tab for failed API calls
- Correct `publicPath` in `quasar.config.js`
- Index.html is in the root of dist/spa

### API CORS Issues

The USGS API supports CORS, but if you have issues:
- Check browser console
- Verify API endpoint is correct
- Test API directly in browser

### Routing Issues (404 on Refresh)

Configure your hosting provider for SPA:
- All routes should serve `index.html`
- Use hash mode if server config not possible

## Security Considerations

- The app doesn't store sensitive data
- All API calls are read-only
- No authentication required
- Consider adding CSP headers for extra security

## Support

For deployment issues:
- Check Quasar documentation
- Check hosting provider documentation
- Open an issue in the repository
