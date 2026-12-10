const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const workspaceDir = 'c:/Users/DELL/Documents/antigravity/zealous-bardeen';
const assetsDir = path.join(workspaceDir, 'assets');

// Helper to get base64
function getBase64(filename, mimeType = 'image/jpeg') {
  const filePath = path.join(assetsDir, filename);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath);
    return `data:${mimeType};base64,${data.toString('base64')}`;
  }
  return '';
}

const profileBase64 = getBase64('profile.jpg', 'image/jpeg');
const shopifyProofBase64 = getBase64('shopify_sales_proof.jpg', 'image/jpeg');
const seoProofBase64 = getBase64('seo_metrics_proof.jpg', 'image/jpeg');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Subhan Aziz - Senior Shopify Developer & eCommerce Specialist</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap');

    :root {
      --primary: #0f172a;
      --secondary: #334155;
      --muted: #64748b;
      --border: #e2e8f0;
      --card-bg: #f8fafc;
      --accent: #000000;
      --badge-bg: #1e293b;
      --badge-text: #ffffff;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--primary);
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 13px;
      -webkit-font-smoothing: antialiased;
    }

    .container {
      max-width: 960px;
      margin: 0 auto;
      padding: 36px 40px;
      background: #ffffff;
    }

    /* Print settings */
    @page {
      size: A4;
      margin: 10mm 12mm;
    }

    @media print {
      body {
        background: #ffffff;
        font-size: 11.5px;
        line-height: 1.45;
      }
      .container {
        padding: 0;
        max-width: 100%;
      }
      .page-break {
        page-break-before: always;
        break-before: page;
        margin-top: 15px;
      }
      .no-break {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      a {
        text-decoration: none !important;
        color: #0f172a !important;
      }
    }

    /* Header */
    .header {
      display: flex;
      gap: 28px;
      align-items: center;
      padding-bottom: 24px;
      border-bottom: 2px solid #0f172a;
    }

    .avatar-wrapper {
      position: relative;
      flex-shrink: 0;
    }

    .avatar {
      width: 115px;
      height: 115px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #0f172a;
      box-shadow: 0 4px 14px rgba(0,0,0,0.08);
      display: block;
    }

    .avail-badge {
      position: absolute;
      bottom: 2px;
      right: 2px;
      background: #0f172a;
      color: #ffffff;
      font-size: 9px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 12px;
      border: 2px solid #ffffff;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .header-info {
      flex: 1;
    }

    .name-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    h1.name {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.6px;
      color: #0f172a;
      text-transform: uppercase;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }

    .experience-tag {
      font-size: 11px;
      font-weight: 700;
      background: #0f172a;
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 4px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .job-title {
      font-size: 14.5px;
      font-weight: 700;
      color: #334155;
      margin-top: 3px;
      letter-spacing: -0.2px;
    }

    .sub-title {
      font-size: 12px;
      font-weight: 500;
      color: #64748b;
      margin-top: 2px;
    }

    .contact-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      margin-top: 12px;
      font-size: 11.5px;
      color: #475569;
    }

    .contact-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-weight: 500;
    }

    .contact-item a {
      color: #0f172a;
      text-decoration: underline;
      font-weight: 600;
    }

    /* Metric Bar / Verified Proof */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 10px;
      margin: 22px 0;
    }

    .metric-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }

    .metric-number {
      font-size: 17px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.1;
      letter-spacing: -0.5px;
    }

    .metric-label {
      font-size: 9.5px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      margin-top: 4px;
    }

    /* Section Styling */
    .section {
      margin-top: 20px;
    }

    .section-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 5px;
    }

    .section-title::before {
      content: '';
      display: inline-block;
      width: 6px;
      height: 12px;
      background: #0f172a;
      border-radius: 2px;
    }

    /* Summary */
    .summary-text {
      color: #334155;
      font-size: 12.5px;
      line-height: 1.6;
      text-align: justify;
    }

    /* 2 Column Layout for Skills & Experience */
    .two-col-layout {
      display: grid;
      grid-template-columns: 2.2fr 1fr;
      gap: 24px;
      margin-top: 20px;
    }

    /* Experience */
    .exp-item {
      margin-bottom: 18px;
      position: relative;
    }

    .exp-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
    }

    .exp-role {
      font-size: 13.5px;
      font-weight: 700;
      color: #0f172a;
    }

    .exp-company {
      font-size: 12px;
      font-weight: 600;
      color: #475569;
    }

    .exp-date {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
    }

    .exp-location {
      font-size: 10.5px;
      color: #94a3b8;
      margin-bottom: 6px;
    }

    .exp-points {
      list-style-type: disc;
      padding-left: 16px;
      color: #334155;
      font-size: 12px;
      line-height: 1.55;
    }

    .exp-points li {
      margin-bottom: 4px;
    }

    /* Skills Sidebar */
    .skill-group {
      margin-bottom: 14px;
      background: #f8fafc;
      padding: 12px;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
    }

    .skill-group-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #0f172a;
      margin-bottom: 8px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .tag {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      font-size: 10.5px;
      font-weight: 600;
      color: #1e293b;
      padding: 3px 8px;
      border-radius: 3px;
    }

    .tag.highlight {
      background: #0f172a;
      color: #ffffff;
      border-color: #0f172a;
    }

    /* Portfolio Brands */
    .brand-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 10px;
    }

    .brand-card {
      border: 1px solid #e2e8f0;
      border-radius: 5px;
      padding: 8px 10px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .brand-name {
      font-weight: 700;
      font-size: 12px;
      color: #0f172a;
    }

    .brand-note {
      font-size: 10px;
      color: #64748b;
      margin: 2px 0 4px;
    }

    .brand-link {
      font-size: 10px;
      color: #0f172a;
      font-weight: 600;
      text-decoration: underline;
      word-break: break-all;
    }

    /* Case Studies */
    .case-studies-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 10px;
    }

    .case-card {
      border: 1px solid #0f172a;
      padding: 12px;
      border-radius: 6px;
      background: #f8fafc;
    }

    .case-title {
      font-size: 12.5px;
      font-weight: 700;
      color: #0f172a;
    }

    .case-desc {
      font-size: 11px;
      color: #475569;
      margin: 5px 0 8px;
      line-height: 1.45;
    }

    .case-link-btn {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      color: #0f172a;
      text-decoration: underline;
    }

    /* Proof Screenshots Grid */
    .proof-section {
      margin-top: 22px;
    }

    .proof-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 10px;
    }

    .proof-item {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px;
      background: #ffffff;
    }

    .proof-item img {
      width: 100%;
      height: 160px;
      object-fit: cover;
      object-position: top;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
    }

    .proof-meta {
      margin-top: 8px;
    }

    .proof-meta-title {
      font-size: 11.5px;
      font-weight: 700;
      color: #0f172a;
    }

    .proof-meta-sub {
      font-size: 10.5px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Footer */
    .footer {
      margin-top: 26px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10.5px;
      color: #64748b;
    }
  </style>
</head>
<body>

<div class="container">

  <!-- HEADER -->
  <header class="header">
    <div class="avatar-wrapper">
      <img src="${profileBase64}" alt="Subhan Aziz" class="avatar">
      <span class="avail-badge">Available</span>
    </div>

    <div class="header-info">
      <div class="name-row">
        <h1 class="name">Subhan Aziz</h1>
        <span class="experience-tag">8+ Years Experience</span>
      </div>
      <div class="job-title">Senior Shopify Developer & eCommerce Architect | CRO & SEO Specialist</div>
      <div class="sub-title">Expert in Luxury Branding • Figma to Shopify 2.0 • High-Volume 7-Figure DTC Stores</div>

      <div class="contact-bar">
        <span class="contact-item">📍 Lodhran District, Punjab, Pakistan</span>
        <span class="contact-item">✉️ <a href="mailto:subhanshopify123@gmail.com">subhanshopify123@gmail.com</a></span>
        <span class="contact-item">💼 <a href="https://linkedin.com/in/subhan-aziz" target="_blank">linkedin.com/in/subhan-aziz</a></span>
        <span class="contact-item">⭐ <strong>98% Client Satisfaction Rate (5-Star Reviews)</strong></span>
        <span class="contact-item">🌐 <strong>Upwork & Remote Full-time Available</strong></span>
      </div>
    </div>
  </header>

  <!-- VERIFIED PERFORMANCE PROOF METRICS -->
  <div class="metrics-grid">
    <div class="metric-card">
      <div class="metric-number">8+</div>
      <div class="metric-label">Years Experience</div>
    </div>
    <div class="metric-card">
      <div class="metric-number">98%</div>
      <div class="metric-label">Client Satisfaction</div>
    </div>
    <div class="metric-card">
      <div class="metric-number">$245K+</div>
      <div class="metric-label">Monthly Store GMV</div>
    </div>
    <div class="metric-card">
      <div class="metric-number">$60.1K</div>
      <div class="metric-label">Google SEO Sales (9.3% CR)</div>
    </div>
    <div class="metric-card">
      <div class="metric-number">$40.6K</div>
      <div class="metric-label">Klaviyo Sales (18.1% CR)</div>
    </div>
    <div class="metric-card">
      <div class="metric-number">21.7%</div>
      <div class="metric-label">Avg Search CTR (9.1 Pos)</div>
    </div>
  </div>

  <!-- PROFESSIONAL SUMMARY -->
  <section class="section">
    <div class="section-title">Executive Profile & Value Proposition</div>
    <p class="summary-text">
      Senior Shopify Developer and eCommerce Architect with <strong>over 8 years of hands-on expertise</strong> in luxury branding, UI/UX engineering, and user conversion psychology. Proven track record with a <strong>98% client satisfaction rate across international 5-star projects</strong>, specializing in translating high-fidelity <strong>Figma design systems into ultra-fast, bespoke Shopify 2.0 / Liquid themes</strong>. Successfully scaled 7-figure global DTC brands (including <strong>Airida Chambers</strong> with $1M+ monthly run rate, ByFlux, Rudsak, and Rhode Skin). Backed by authentic verified revenue analytics—generating <strong>$156K+ in attributed marketing revenue</strong> within 30 days, <strong>$60K+ in organic SEO sales</strong> with a 9.31% conversion rate and 21.7% Google CTR, and <strong>$40K+ in high-retention Klaviyo email revenue</strong> at an 18.09% conversion rate. Fully available for high-impact full-time, contract, or agency engagements.
    </p>
  </section>

  <!-- TWO COLUMN: EXPERIENCE & SKILLS -->
  <div class="two-col-layout">
    
    <!-- LEFT: WORK EXPERIENCE -->
    <div class="left-col">
      <section class="section" style="margin-top: 0;">
        <div class="section-title">Professional Experience</div>

        <!-- Role 1 -->
        <div class="exp-item no-break">
          <div class="exp-header">
            <div>
              <span class="exp-role">Senior Shopify Developer & UI/UX Designer</span>
              <span class="exp-company"> | FT Solvers</span>
            </div>
            <span class="exp-date">Jan 2022 – Present (Full-time)</span>
          </div>
          <div class="exp-location">Lodhran, Punjab, Pakistan • On-site / Hybrid</div>
          <ul class="exp-points">
            <li>Serve as Lead Shopify Developer and UI/UX Designer, engineering bespoke Shopify 2.0 storefronts for high-volume international DTC brands.</li>
            <li>Convert complex, luxury-tier Figma, XD, and Sketch mockups into clean, semantic, and reusable Liquid code with zero layout shift.</li>
            <li>Partnered closely with 7-figure brands like <strong>Airida Chambers ($1M+ monthly sales)</strong>, ByFlux, and luxury fashion apparel stores to optimize customer journey and checkout funnel.</li>
            <li>Architected Conversion Rate Optimization (CRO) solutions: custom sticky carts, tier-based quantity breaks, bundle builders, and dynamic checkout upsells.</li>
            <li>Integrated mission-critical eCommerce apps (Klaviyo, Recharge Subscriptions, Gorgias, Yotpo, Judge.me) and maintained custom Shopify CLI workflows.</li>
          </ul>
        </div>

        <!-- Role 2 -->
        <div class="exp-item no-break">
          <div class="exp-header">
            <div>
              <span class="exp-role">Shopify Expert & eCommerce Consultant</span>
              <span class="exp-company"> | Global DTC Brands & Upwork</span>
            </div>
            <span class="exp-date">Jan 2019 – Present (Full-time / Remote)</span>
          </div>
          <div class="exp-location">United States, UK & International • Remote</div>
          <ul class="exp-points">
            <li>Delivered high-end eCommerce projects with an unblemished <strong>98% client satisfaction rate</strong> and 5-star ratings on Upwork and direct enterprise retainers.</li>
            <li>Executed complete end-to-end store launches, theme redesigns, speed optimization audits, and accessibility (ADA/a11y) compliance.</li>
            <li>Engineered organic search ranking strategies on Google Search Console, boosting organic traffic to <strong>11.6K clicks, 53.3K impressions, and a 21.7% average CTR</strong> (Avg Rank 9.1).</li>
            <li>Built high-converting Klaviyo automated flows (Welcome Series, Abandoned Cart, Post-Purchase VIP, Win-back), producing <strong>$40,651+ in monthly email sales (18.09% CR)</strong>.</li>
            <li>Managed multi-channel expansions: TikTok Shop Pro setups, eBay store listings, and Amazon FBA catalog sync.</li>
          </ul>
        </div>

      </section>

      <!-- FEATURED CASE STUDIES -->
      <section class="section no-break">
        <div class="section-title">Featured Live Case Studies</div>
        <div class="case-studies-grid">
          <div class="case-card">
            <div class="case-title">1. Airida Chambers Luxury Case Study</div>
            <div class="case-desc">Bespoke luxury brand design & Shopify engineering for an ultra-high-converting brand generating $1M+/mo.</div>
            <a href="https://irfanashopify-a11y.github.io/alori-case-study/" target="_blank" class="case-link-btn">View Live Case Study →</a>
          </div>
          <div class="case-card">
            <div class="case-title">2. Bloom Nails Interactive Case Study</div>
            <div class="case-desc">Complete Figma to Shopify custom theme conversion, responsive mobile-first architecture, and sub-second page performance.</div>
            <a href="https://irfanashopify-a11y.github.io/bloom-nails-case-study/" target="_blank" class="case-link-btn">View Live Case Study →</a>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT: SKILLS & EDUCATION -->
    <div class="right-col">
      <section class="section" style="margin-top: 0;">
        <div class="section-title">Core Competencies</div>

        <div class="skill-group no-break">
          <div class="skill-group-title">Shopify & Front-End</div>
          <div class="tags">
            <span class="tag highlight">Shopify 2.0</span>
            <span class="tag highlight">Liquid</span>
            <span class="tag highlight">Figma to Shopify</span>
            <span class="tag">Theme Customization</span>
            <span class="tag">JavaScript (ES6+)</span>
            <span class="tag">HTML5 / CSS3 / SCSS</span>
            <span class="tag">Shopify CLI / Git</span>
            <span class="tag">App Integrations</span>
            <span class="tag">Cart Upsells / CRO</span>
            <span class="tag">Speed Optimization</span>
            <span class="tag">Accessibility (a11y)</span>
          </div>
        </div>

        <div class="skill-group no-break">
          <div class="skill-group-title">eCommerce Growth & Organic</div>
          <div class="tags">
            <span class="tag highlight">Technical SEO</span>
            <span class="tag highlight">Klaviyo Email Flows</span>
            <span class="tag">TikTok Shop Pro</span>
            <span class="tag">eBay Store Expert</span>
            <span class="tag">Amazon FBA Support</span>
            <span class="tag">Google Search Console</span>
            <span class="tag">Conversion Psychology</span>
          </div>
        </div>

        <div class="skill-group no-break">
          <div class="skill-group-title">Core Specialization</div>
          <p style="font-size: 11px; color: #475569; line-height: 1.45;">
            <strong>Specialization Focus:</strong> Full-stack Shopify design & theme development, custom Liquid code, CRO, technical SEO, and Klaviyo automation.<br>
            <em>(Transparent policy: Does not handle paid ad buying e.g. FB/TikTok ads).</em>
          </p>
        </div>

        <div class="skill-group no-break">
          <div class="skill-group-title">Education & Credentials</div>
          <div style="font-size: 11.5px; font-weight: 700; color: #0f172a;">The Islamia University of Bahawalpur</div>
          <div style="font-size: 10.5px; color: #64748b; margin-top: 2px;">Bachelor's Degree</div>
          <div style="font-size: 10.5px; color: #0f172a; font-weight: 600; margin-top: 4px;">Top-Rated Shopify & eCommerce Specialist</div>
        </div>

        <div class="skill-group no-break">
          <div class="skill-group-title">Availability & Engagement</div>
          <div style="font-size: 11px; color: #334155;">
            • <strong>Status:</strong> Immediately Available<br>
            • <strong>Engagement:</strong> Full-Time Remote, Dedicated Contracts, Agency Partnerships<br>
            • <strong>Timezones:</strong> US (EST/PST), UK (GMT), PKT
          </div>
        </div>

      </section>
    </div>

  </div>

  <div class="page-break"></div>

  <!-- PORTFOLIO BRANDS SHOWCASE -->
  <section class="section no-break">
    <div class="section-title">Selected Brand Portfolio (Luxury & Enterprise DTC)</div>
    <p style="font-size: 11.5px; color: #64748b; margin-bottom: 10px;">
      Direct development, UI redesigns, speed optimization, and custom feature implementations across leading international stores:
    </p>

    <div class="brand-grid">
      <div class="brand-card">
        <div class="brand-name">Rudsak</div>
        <div class="brand-note">Luxury Canadian Outerwear & Leather</div>
        <a href="https://rudsak.com/" target="_blank" class="brand-link">rudsak.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Airida Chambers</div>
        <div class="brand-note">High-Growth 7-Figure DTC Brand ($1M+/mo)</div>
        <a href="https://airidachambers.com/" target="_blank" class="brand-link">airidachambers.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Bite Toothpaste Bits</div>
        <div class="brand-note">Eco-friendly Shark Tank Featured Brand</div>
        <a href="https://bitetoothpastebits.com" target="_blank" class="brand-link">bitetoothpastebits.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Rhode Skin</div>
        <div class="brand-note">Hailey Bieber's Global Skincare DTC</div>
        <a href="http://rhodeskin.com/" target="_blank" class="brand-link">rhodeskin.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Lemme</div>
        <div class="brand-note">Kourtney Kardashian Barker's Wellness</div>
        <a href="https://lemmelive.com/en-gb" target="_blank" class="brand-link">lemmelive.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">APM Monaco</div>
        <div class="brand-note">Contemporary Luxury Jewelry</div>
        <a href="https://www.apm.mc/" target="_blank" class="brand-link">apm.mc</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Primally Pure</div>
        <div class="brand-note">Organic Clean Beauty & Skincare</div>
        <a href="https://primallypure.com/" target="_blank" class="brand-link">primallypure.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Joah Brown</div>
        <div class="brand-note">Made in LA Streetwear & Apparel</div>
        <a href="https://www.joahbrown.com/" target="_blank" class="brand-link">joahbrown.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Pini Parma</div>
        <div class="brand-note">High-End Italian Sartorial Menswear</div>
        <a href="https://www.piniparma.com/" target="_blank" class="brand-link">piniparma.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Rains</div>
        <div class="brand-note">Scandinavian Waterproof Lifestyle</div>
        <a href="https://www.rains.com/" target="_blank" class="brand-link">rains.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Böhme</div>
        <div class="brand-note">Contemporary Women's Fashion</div>
        <a href="https://bohme.com/" target="_blank" class="brand-link">bohme.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Casaziki</div>
        <div class="brand-note">Mediterranean Curated Home Living</div>
        <a href="https://casaziki.com/" target="_blank" class="brand-link">casaziki.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Fae House</div>
        <div class="brand-note">Designer Swim & Resortwear</div>
        <a href="https://www.fae.house/" target="_blank" class="brand-link">fae.house</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Oyo Skincare</div>
        <div class="brand-note">Specialized Skincare Products</div>
        <a href="https://oyoskincare.com/" target="_blank" class="brand-link">oyoskincare.com</a>
      </div>
      <div class="brand-card">
        <div class="brand-name">Cadence Wellbeing</div>
        <div class="brand-note">Functional Health & Wellness</div>
        <a href="https://www.cadencewellbeing.com/" target="_blank" class="brand-link">cadencewellbeing.com</a>
      </div>
    </div>
  </section>

  <!-- VERIFIED PROOF & REVENUE SCREENSHOTS -->
  <section class="section proof-section no-break">
    <div class="section-title">Verified Proof of Work & Performance Analytics</div>
    <div class="proof-grid">
      <div class="proof-item">
        <img src="${shopifyProofBase64}" alt="Shopify Store Performance Proof">
        <div class="proof-meta">
          <div class="proof-meta-title">Shopify 30-Day Revenue Performance Analytics</div>
          <div class="proof-meta-sub">
            • <strong>$245,282.05</strong> Total Store Sales | <strong>$156,603.19</strong> Attributed Marketing<br>
            • <strong>Google Search (SEO):</strong> $60,080.35 (515 orders @ 9.31% CR)<br>
            • <strong>Klaviyo Email:</strong> $40,651.37 (357 orders @ 18.09% CR)
          </div>
        </div>
      </div>

      <div class="proof-item">
        <img src="${seoProofBase64}" alt="Google Search Console SEO Proof">
        <div class="proof-meta">
          <div class="proof-meta-title">Google Search Console Organic Traffic Proof</div>
          <div class="proof-meta-sub">
            • <strong>11.6K Clicks</strong> & <strong>53.3K Impressions</strong> in 3-Month Period<br>
            • <strong>21.7% Average CTR</strong> (Exceptional High-Intent Click-Through)<br>
            • <strong>9.1 Average Position</strong> (Top Page 1 Google Organic Rankings)
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer">
    <div><strong>Subhan Aziz</strong> • Senior Shopify Developer & eCommerce Architect</div>
    <div>Verified Authentic Portfolio • Open for Full-Time & Contract Roles</div>
  </footer>

</div>

</body>
</html>`;

// Write HTML
const htmlPath = path.join(workspaceDir, 'Subhan_Aziz_Resume_Shopify_Expert.html');
fs.writeFileSync(htmlPath, htmlContent, 'utf8');
console.log('HTML written successfully to:', htmlPath);

// Generate CSV
const csvRows = [
  ['Category', 'Field', 'Value', 'Proof_or_Link', 'Notes'],
  ['Personal', 'Full Name', 'Subhan Aziz', 'https://linkedin.com/in/subhan-aziz', 'Verified Identity'],
  ['Personal', 'Title', 'Senior Shopify Developer & UI/UX Designer', '', '8+ Years Industry Experience'],
  ['Personal', 'Location', 'Lodhran District, Punjab, Pakistan', '', 'Open to Remote Worldwide & On-site'],
  ['Personal', 'Availability', 'Immediately Available', '', 'Full-time, Contract, Agency projects'],
  ['Personal', 'Email', 'subhanshopify123@gmail.com', '', 'Primary Business Contact'],
  ['Personal', 'Education', 'The Islamia University of Bahawalpur', '', 'Bachelor Degree'],
  ['Performance', 'Client Satisfaction Rate', '98%', '', '100% 5-Star Ratings on Upwork/Direct'],
  ['Performance', 'Monthly Store GMV Scaled', '$245,282.05+', 'Shopify Analytics Verified', 'Managed high-growth stores'],
  ['Performance', 'Marketing Attributed Sales', '$156,603.19', 'Shopify Analytics Verified', '30-Day performance window'],
  ['Performance', 'Google Search (SEO) Sales', '$60,080.35', 'Shopify Analytics Verified', '515 orders @ 9.31% Conversion Rate'],
  ['Performance', 'Klaviyo Email Sales', '$40,651.37', 'Shopify Analytics Verified', '357 orders @ 18.09% Conversion Rate'],
  ['Performance', 'Direct Traffic Sales', '$52,228.28', 'Shopify Analytics Verified', '456 orders @ 4.67% Conversion Rate'],
  ['Performance', 'Google Search Console Clicks', '11.6K Clicks', 'GSC Verified', '53.3K Impressions'],
  ['Performance', 'Google Search Console CTR', '21.7% CTR', 'GSC Verified', 'Average Position 9.1'],
  ['Experience', 'Current Role', 'Shopify Developer & Designer', 'FT Solvers', 'Jan 2022 - Present (Full-time)'],
  ['Experience', 'Consultant Role', 'Shopify Expert & eCommerce Consultant', 'Global DTC Brands / Upwork', 'Jan 2019 - Present (Full-time)'],
  ['Core Skill', 'Shopify 2.0 & Liquid', 'Expert', '', 'Theme Architecture, Sections, Blocks'],
  ['Core Skill', 'Figma to Shopify', 'Expert', '', 'Pixel-perfect, 100% Mobile Responsive'],
  ['Core Skill', 'Conversion Rate Optimization (CRO)', 'Expert', '', 'Cart upsells, bundles, checkout UX'],
  ['Core Skill', 'Technical On-Page SEO', 'Expert', '', 'Rich snippets, schema, speed, metadata'],
  ['Core Skill', 'Klaviyo Email Automation', 'Expert', '', '18.09% CR email retention flows'],
  ['Core Skill', 'Shopify CLI & JavaScript', 'Advanced', '', 'CLI workflow, GitHub, ES6+ scripts'],
  ['Core Skill', 'Multi-Channel eCommerce', 'Proficient', '', 'TikTok Shop Pro, eBay, Amazon FBA'],
  ['Portfolio Brand', 'Airida Chambers', '7-Figure Monthly DTC Brand', 'https://airidachambers.com/', 'Figma to Shopify, $1M+/mo run rate'],
  ['Portfolio Brand', 'Rudsak', 'Luxury Outerwear & Leather', 'https://rudsak.com/', 'Luxury theme development'],
  ['Portfolio Brand', 'Bite Toothpaste Bits', 'Eco-friendly Oral Care', 'https://bitetoothpastebits.com', 'Shark Tank featured brand'],
  ['Portfolio Brand', 'Rhode Skin', 'Hailey Bieber Skincare', 'http://rhodeskin.com/', 'Ultra-luxury high traffic DTC'],
  ['Portfolio Brand', 'Lemme', 'Kourtney Kardashian Barker', 'https://lemmelive.com/en-gb', 'High conversion supplement store'],
  ['Portfolio Brand', 'APM Monaco', 'Contemporary Luxury Jewelry', 'https://www.apm.mc/', 'Monaco luxury brand store'],
  ['Portfolio Brand', 'Primally Pure', 'Clean Beauty & Skincare', 'https://primallypure.com/', 'Organic high-growth brand'],
  ['Portfolio Brand', 'Joah Brown', 'Streetwear & Apparel', 'https://www.joahbrown.com/', 'Made in LA brand'],
  ['Portfolio Brand', 'Pini Parma', 'Italian Luxury Menswear', 'https://www.piniparma.com/', 'Sartorial luxury menswear'],
  ['Portfolio Brand', 'Rains', 'Scandinavian Lifestyle', 'https://www.rains.com/', 'Waterproof apparel store'],
  ['Portfolio Brand', 'Böhme', 'Women\'s Fashion Apparel', 'https://bohme.com/', 'Fashion retail & eCommerce'],
  ['Portfolio Brand', 'Casaziki', 'Home Living & Decor', 'https://casaziki.com/', 'Curated lifestyle store'],
  ['Portfolio Brand', 'Fae House', 'Designer Swimwear', 'https://www.fae.house/', 'Boutique swimwear brand'],
  ['Portfolio Brand', 'Oyo Skincare', 'Skincare Brand', 'https://oyoskincare.com/', 'DTC cosmetics & skincare'],
  ['Portfolio Brand', 'Cadence Wellbeing', 'Health & Wellness', 'https://www.cadencewellbeing.com/', 'Wellness brand store'],
  ['Case Study', 'Airida Chambers Case Study', 'Full Technical Breakdown', 'https://irfanashopify-a11y.github.io/alori-case-study/', 'Live Case Study Document'],
  ['Case Study', 'Bloom Nails Case Study', 'Design to Code Translation', 'https://irfanashopify-a11y.github.io/bloom-nails-case-study/', 'Live Case Study Document']
];

function escapeCSV(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const csvContent = csvRows.map(row => row.map(escapeCSV).join(',')).join('\r\n');
const csvPath = path.join(workspaceDir, 'Subhan_Aziz_Shopify_Expert_Profile.csv');
fs.writeFileSync(csvPath, '\uFEFF' + csvContent, 'utf8');
console.log('CSV written successfully to:', csvPath);

// PDF Generation via Headless Chrome
const pdfPath = path.join(workspaceDir, 'Subhan_Aziz_Resume_Shopify_Expert.pdf');
const chromeExe = 'C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe';

if (fs.existsSync(chromeExe)) {
  console.log('Generating PDF via Chrome Headless...');
  try {
    const cmd = '"' + chromeExe + '" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="' + pdfPath + '" "' + htmlPath + '"';
    execSync(cmd, { stdio: 'inherit' });
    console.log('PDF generated successfully at:', pdfPath);
  } catch (err) {
    console.error('Error generating PDF with Chrome:', err.message);
  }
} else {
  console.log('Chrome not found, checking Edge...');
  const edgeExe = 'C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe';
  if (fs.existsSync(edgeExe)) {
    try {
      const cmd = '"' + edgeExe + '" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="' + pdfPath + '" "' + htmlPath + '"';
      execSync(cmd, { stdio: 'inherit' });
      console.log('PDF generated successfully with Edge at:', pdfPath);
    } catch (err) {
      console.error('Error generating PDF with Edge:', err.message);
    }
  }
}
