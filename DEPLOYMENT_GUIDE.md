# Vercel Deployment Guide
## Chris Cafe Application

---

## 📋 Pre-Deployment Checklist

### 1. Security Preparation
- [ ] **Rotate Supabase credentials** - Generate new anon key from Supabase dashboard
- [ ] **Remove credentials from git history** (if previously committed)
- [ ] **Set strong admin password** - Use a secure password generator
- [ ] **Test .gitignore** - Ensure `.env.local` won't be committed
- [ ] **Backup current database** - Export Supabase data before deployment

### 2. Code Preparation
- [ ] **Remove console.log statements** from production code
- [ ] **Test all features** locally with production-like environment
- [ ] **Verify security implementations** work correctly
- [ ] **Check for hardcoded values** that should be environment variables
- [ ] **Update dependencies** - Run `npm update`

### 3. Repository Preparation
```bash
# Ensure .gitignore is properly configured
git status
# Should show .env.local as ignored

# Commit all changes
git add .
git commit -m "Security improvements and production readiness"

# Push to GitHub
git push origin main
```

---

## 🚀 Vercel Deployment Steps

### Step 1: Create Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub account
3. Verify email address

### Step 2: Import Project
1. Click "Add New Project"
2. Select your GitHub repository
3. Vercel will automatically detect Next.js
4. Configure project settings:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Step 3: Configure Environment Variables

In Vercel Dashboard > Project Settings > Environment Variables:

**Production Environment:**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
NEXT_PUBLIC_ADMIN_PASSWORD=your-secure-admin-password
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

**Preview Environment (optional):**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
NEXT_PUBLIC_ADMIN_PASSWORD=your-secure-admin-password
NEXT_PUBLIC_APP_URL=https://your-preview-domain.vercel.app
```

**Development Environment (optional):**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
NEXT_PUBLIC_ADMIN_PASSWORD=your-secure-admin-password
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 4: Deploy
1. Click "Deploy" button
2. Wait for build to complete (usually 1-2 minutes)
3. Vercel will provide a deployment URL
4. Test the deployed application

### Step 5: Configure Custom Domain (Optional)
1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Wait for SSL certificate to be issued

---

## 🔐 Environment Variable Management

### Best Practices

**1. Never Commit Credentials**
```bash
# .gitignore should include:
.env.local
.env*.local
.env
```

**2. Use Different Credentials per Environment**
- Development: Use test Supabase project
- Preview: Use staging Supabase project
- Production: Use production Supabase project

**3. Secure Password Generation**
```bash
# Generate secure password
openssl rand -base64 32
# Or use: https://passwordsgenerator.net/
```

**4. Regular Credential Rotation**
- Rotate Supabase keys every 90 days
- Rotate admin passwords regularly
- Update Vercel environment variables immediately

### Environment Variable Structure

**Local Development (.env.local):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://dev-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dev-anon-key
NEXT_PUBLIC_ADMIN_PASSWORD=dev-password
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Production (Vercel Dashboard):**
- Add variables in Project Settings > Environment Variables
- Select appropriate environment (Production, Preview, Development)
- Vercel encrypts and manages secrets securely

---

## 🔄 CI/CD Pipeline

### Automatic Deployments

Vercel provides automatic CI/CD:

**Main Branch:**
- Every push to `main` triggers production deployment
- Automatic build and deployment
- Zero-downtime deployments

**Pull Requests:**
- Every PR creates a preview deployment
- Unique URL for testing
- Automatic cleanup after PR merge

**Branch Deployments:**
- Each branch can have its own deployment
- Useful for feature testing
- Manual or automatic deployment

### Deployment Workflow

```mermaid
git checkout -b feature/new-feature
# Make changes
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
# Vercel automatically creates preview deployment
# Test preview deployment
# Create PR to main
# Merge PR
# Vercel automatically deploys to production
```

---

## 📊 Monitoring & Analytics

### Vercel Analytics (Built-in)
1. Go to Project Settings > Analytics
2. Enable Vercel Analytics
3. Add to project:
```bash
npm install @vercel/analytics
```

4. Add to layout:
```javascript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Error Tracking (Sentry)
1. Create Sentry account
2. Install Sentry:
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

3. Configure in `sentry.client.config.js` and `sentry.server.config.js`

### Uptime Monitoring
- Use [UptimeRobot](https://uptimerobot.com/) (free)
- Monitor your Vercel deployment URL
- Set up alerts for downtime

---

## 🛠️ Troubleshooting

### Common Issues

**1. Build Failures**
```bash
# Check build logs in Vercel dashboard
# Common causes:
# - Missing environment variables
# - Dependency conflicts
# - TypeScript errors
```

**2. Environment Variables Not Working**
```bash
# Ensure variables are set in correct environment
# Check variable names match exactly (case-sensitive)
# Restart deployment after adding variables
```

**3. Supabase Connection Issues**
```bash
# Verify NEXT_PUBLIC_SUPABASE_URL is correct
# Check Supabase project is active
# Verify anon key is valid
# Check CORS settings in Supabase
```

**4. Authentication Issues**
```bash
# Verify NEXT_PUBLIC_ADMIN_PASSWORD is set
# Check password matches exactly
# Clear browser cache and cookies
```

### Getting Help

**Vercel Documentation:**
- https://vercel.com/docs
- https://vercel.com/docs/concepts/projects/environment-variables

**Next.js Deployment:**
- https://nextjs.org/docs/deployment

**Supabase Deployment:**
- https://supabase.com/docs/guides/platform/deployment

---

## 📈 Post-Deployment Tasks

### 1. Verify Functionality
- [ ] Test main page loads correctly
- [ ] Test admin portal authentication
- [ ] Test menu item CRUD operations
- [ ] Test settings updates
- [ ] Test QR code generation
- [ ] Test responsive design on mobile

### 2. Monitor Performance
- [ ] Check Vercel Analytics for page load times
- [ ] Monitor Core Web Vitals
- [ ] Check for console errors
- [ ] Test with slow network connections

### 3. Security Verification
- [ ] Test security headers (https://securityheaders.com/)
- [ ] Verify HTTPS is enforced
- [ ] Test rate limiting
- [ ] Verify admin authentication works
- [ ] Check for exposed credentials

### 4. Set Up Monitoring
- [ ] Configure error tracking (Sentry)
- [ ] Set up uptime monitoring
- [ ] Configure alerts for failures
- [ ] Set up log aggregation

### 5. Documentation
- [ ] Update README with deployment URL
- [ ] Document environment variables
- [ ] Create runbook for common issues
- [ ] Document backup/restore procedures

---

## 🔄 Update & Maintenance

### Regular Updates

**Weekly:**
- Check for dependency updates: `npm outdated`
- Review security advisories
- Monitor error logs
- Check uptime monitoring

**Monthly:**
- Update dependencies: `npm update`
- Review and rotate credentials
- Test backup/restore procedures
- Review analytics

**Quarterly:**
- Security audit review
- Performance optimization review
- Dependency security audit
- Disaster recovery testing

### Deployment Updates

**To Deploy Updates:**
```bash
# Make changes locally
git add .
git commit -m "Update description"
git push origin main

# Vercel automatically deploys
# Monitor deployment in Vercel dashboard
# Test production deployment
```

**Rollback if Needed:**
1. Go to Vercel dashboard
2. Select Deployments
3. Find previous successful deployment
4. Click "Promote to Production"

---

## 🎯 Success Metrics

### Performance Targets
- First Contentful Paint (FCP): < 1.8s
- Largest Contentful Paint (LCP): < 2.5s
- Time to Interactive (TTI): < 3.8s
- Cumulative Layout Shift (CLS): < 0.1

### Security Targets
- 100% HTTPS traffic
- No exposed credentials
- All security headers configured
- Rate limiting active
- Authentication working

### Availability Targets
- 99.9% uptime
- < 5 minute recovery time
- Automatic failover
- Regular backups

---

## 📞 Support Resources

**Vercel Support:**
- Documentation: https://vercel.com/docs
- Status Page: https://www.vercel-status.com/
- Support: https://vercel.com/support

**Next.js Support:**
- Documentation: https://nextjs.org/docs
- GitHub: https://github.com/vercel/next.js
- Discord: https://discord.gg/nextjs

**Supabase Support:**
- Documentation: https://supabase.com/docs
- GitHub: https://github.com/supabase/supabase
- Discord: https://discord.gg/supabase

---

## ✅ Deployment Summary

After completing this guide, your application will be:
- ✅ Securely deployed on Vercel
- ✅ Protected with security headers
- ✅ Configured with proper environment variables
- ✅ Monitored with analytics and error tracking
- ✅ Ready for production traffic
- ✅ Set up for continuous deployment

**Next Steps:**
1. Complete pre-deployment checklist
2. Follow deployment steps
3. Verify functionality
4. Set up monitoring
5. Document procedures
6. Regular maintenance

---

## 🚨 Emergency Procedures

### Site Down
1. Check Vercel status page
2. Review deployment logs
3. Check error tracking
4. Rollback to previous deployment if needed
5. Contact Vercel support if issue persists

### Security Incident
1. Rotate all credentials immediately
2. Review audit logs
3. Check for unauthorized access
4. Update dependencies
5. Notify stakeholders
6. Document incident

### Data Loss
1. Restore from Supabase backup
2. Review what caused loss
3. Implement preventive measures
4. Update backup procedures
5. Test restore process

---

**Last Updated:** June 9, 2026
**Version:** 1.0
