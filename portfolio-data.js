/**
 * ============================================================================
 * SUBHAN AZIZ — PORTFOLIO DATA (SubhanShopifyExpert)
 * ============================================================================
 * Includes all 15 Shopify Design Stores + 2 CRO Stores + 5 Core Disciplines
 * (Shopify, TikTok Shop, SEO, eBay, CRO).
 * ============================================================================
 */

window.DEFAULT_PORTFOLIO_DATA = {
  profile: {
    name: "Subhan Aziz",
    brandHandle: "SubhanShopifyExpert",
    initials: "SA",
    title: "Senior Shopify Developer, CRO & Multi-Channel eCommerce Specialist",
    eyebrow: "Available for Select DTC & Agency Partnerships",
    heroHeadline: "Websites &amp; Stores that turn <em>traffic</em> into 7-figure revenue.",
    heroSubtext:
      "8+ years of specialized experience across Shopify 2.0, Conversion Rate Optimization (CRO), Technical SEO, TikTok Shop, and eBay — scaling monthly GMV past $245,282+.",
    location: "Lodhran District, Punjab, Pakistan · Remote Worldwide",
    email: "subhanshopify123@gmail.com",
    linkedin: "https://linkedin.com/in/subhan-aziz",
    resumePdf: "Subhan_Aziz_Resume_Shopify_Expert.pdf",
    avatar: "assets/profile.jpg",
    availability: "Immediately Available — Full-time, Contract & Agency",
    stats: [
      { value: "$245,282+", label: "Monthly Store GMV Scaled", source: "Shopify Analytics Verified" },
      { value: "98%", label: "Client Satisfaction Rate", source: "100% 5-Star Ratings" },
      { value: "18.09%", label: "Klaviyo Email Conv. Rate", source: "$40,651+ / 30d Attributed" },
      { value: "21.7%", label: "Google Search CTR", source: "11.6K Clicks · Avg Pos 9.1" }
    ]
  },

  expertiseFields: [
    {
      id: "exp-shopify",
      index: "01",
      name: "Shopify 2.0 & Liquid",
      tagline: "Custom Themes, Figma-to-Shopify & 7-Figure Builds",
      summary:
        "Pixel-perfect Shopify 2.0 architecture, modular Liquid sections, metafields, and ultra-fast mobile storefronts for luxury & DTC brands.",
      metrics: ["15+ Flagship Stores", "$245K+/mo GMV", "100% Responsive"],
      link: "shopify.html",
      cta: "Explore 17 Shopify Stores"
    },
    {
      id: "exp-cro",
      index: "02",
      name: "CRO (Conversion Rate Optimization)",
      tagline: "High-AOV Cart Drawers, Bundles & Checkout UX",
      summary:
        "Data-driven PDP redesigns, slide-out cart upsells, bundle builders, and frictionless checkout flows engineered to lift conversion rates.",
      metrics: ["Kiki Textiles", "Bloom Nails Co.", "Up to 9.31% CR"],
      link: "shopify.html?filter=CRO",
      cta: "View CRO Stores & Audits"
    },
    {
      id: "exp-seo",
      index: "03",
      name: "Technical & On-Page SEO",
      tagline: "Rich Snippets, Schema, Core Web Vitals & Organic Scale",
      summary:
        "JSON-LD structured data, clean URL/collection architecture, metadata automation, and speed optimization that drives high-intent organic sales.",
      metrics: ["11.6K GSC Clicks", "21.7% Avg CTR", "$60K+ SEO Sales/30d"],
      link: "expertise.html#seo",
      cta: "View SEO Proof"
    },
    {
      id: "exp-tiktok",
      index: "04",
      name: "TikTok Shop Pro",
      tagline: "Shop Setup, Shopify Sync & Viral Product Scaling",
      summary:
        "End-to-end TikTok Shop Seller Center setup, catalog synchronization with Shopify, listing optimization, and creator/affiliate readiness.",
      metrics: ["Full Catalog Sync", "Order Automation", "Omnichannel Scale"],
      link: "expertise.html#tiktok",
      cta: "View TikTok Shop Stack"
    },
    {
      id: "exp-ebay",
      index: "05",
      name: "eBay eCommerce",
      tagline: "Store Management, SEO Listings & Multi-Channel Sync",
      summary:
        "High-converting eBay storefront setup, keyword-rich item specifics, inventory synchronization, and marketplace growth operations.",
      metrics: ["Marketplace SEO", "Inventory Sync", "Multi-Channel"],
      link: "expertise.html#ebay",
      cta: "View eBay Capabilities"
    }
  ],

  brands: [
    // ==================== CRO STORES ====================
    {
      id: "cro-kiki",
      name: "Kiki Textiles",
      discipline: "CRO",
      category: "CRO & Optimization",
      role: "CRO Specialist · Conversion & AOV Lift",
      summary:
        "Conversion Rate Optimization focused on PDP clarity, mobile thumb-zone UX, and high-converting cart & merchandising flows.",
      url: "https://www.kikitextiles.com/",
      tag: "CRO Store",
      accent: "#0EA5E9"
    },
    {
      id: "cro-bloom",
      name: "Bloom Nails Co.",
      discipline: "CRO",
      category: "CRO & Optimization",
      role: "CRO & Design-to-Code",
      summary:
        "Conversion-focused storefront optimization, interactive product merchandising, and mobile checkout friction removal.",
      url: "https://bloomnailsco.com/",
      tag: "CRO Store",
      accent: "#3B82F6"
    },

    // ==================== DESIGN STORES (15) ====================
    {
      id: "des-rudsak",
      name: "Rudsak",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design & Theme Development",
      summary: "Luxury outerwear & leather storefront with editorial merchandising and high-traffic performance.",
      url: "https://rudsak.com/",
      tag: "Design · Luxury",
      accent: "#2563EB"
    },
    {
      id: "des-bite",
      name: "Bite Toothpaste Bits",
      discipline: "Design",
      category: "Health & Wellness",
      role: "Shopify Design & Subscription UX",
      summary: "Shark Tank featured eco-friendly oral care brand with clean storytelling and subscription-first UX.",
      url: "https://bitetoothpastebits.com",
      tag: "Design · Shark Tank",
      accent: "#0EA5E9"
    },
    {
      id: "des-fae",
      name: "Fae House",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design & Storefront",
      summary: "Boutique designer swimwear storefront with editorial campaign layouts and smooth mobile shopping.",
      url: "https://www.fae.house/",
      tag: "Design · Swimwear",
      accent: "#3B82F6"
    },
    {
      id: "des-primally",
      name: "Primally Pure",
      discipline: "Design",
      category: "Beauty & Skincare",
      role: "Shopify Design & Routine UX",
      summary: "Clean organic beauty & skincare store built for high-growth DTC retention and routine discovery.",
      url: "https://primallypure.com/",
      tag: "Design · Clean Beauty",
      accent: "#0284C7"
    },
    {
      id: "des-joah",
      name: "Joah Brown",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design & Apparel UX",
      summary: "Made in LA minimal luxury streetwear storefront with seamless collection filtering.",
      url: "https://www.joahbrown.com/",
      tag: "Design · Streetwear",
      accent: "#2563EB"
    },
    {
      id: "des-oyo",
      name: "Oyo Skincare",
      discipline: "Design",
      category: "Beauty & Skincare",
      role: "Shopify Design & Cosmetics",
      summary: "DTC cosmetics & skincare storefront focused on visual clarity, trust signals, and mobile speed.",
      url: "https://oyoskincare.com/",
      tag: "Design · Skincare",
      accent: "#0EA5E9"
    },
    {
      id: "des-alori",
      name: "Alori Life (Airida Chambers)",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Figma to Shopify · 7-Figure DTC",
      summary: "Luxury DTC storefront engineered from Figma to Shopify 2.0, scaling past $1M+/mo run rate.",
      url: "http://alorilife.com",
      tag: "Design · $1M+/mo",
      accent: "#1D4ED8"
    },
    {
      id: "des-pini",
      name: "Pini Parma",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design · Italian Menswear",
      summary: "Sartorial Italian luxury menswear eCommerce experience with tailored sizing & lookbook UX.",
      url: "https://www.piniparma.com/",
      tag: "Design · Menswear",
      accent: "#3B82F6"
    },
    {
      id: "des-apm",
      name: "APM Monaco",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design · Luxury Jewelry",
      summary: "Contemporary Monaco luxury jewelry storefront with refined product discovery and editorial lookbooks.",
      url: "https://www.apm.mc/",
      tag: "Design · Jewelry",
      accent: "#0284C7"
    },
    {
      id: "des-lemme",
      name: "Lemme",
      discipline: "Design",
      category: "Health & Wellness",
      role: "Shopify Design · High Conversion",
      summary: "Kourtney Kardashian Barker's supplement storefront with bundle-first merchandising and fast mobile UX.",
      url: "https://lemmelive.com/en-gb",
      tag: "Design · Wellness",
      accent: "#2563EB"
    },
    {
      id: "des-bohme",
      name: "Böhme",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design · Fashion Retail",
      summary: "High-catalog women's fashion retail & eCommerce optimization for mobile shoppers.",
      url: "https://bohme.com/",
      tag: "Design · Fashion",
      accent: "#0EA5E9"
    },
    {
      id: "des-rains",
      name: "Rains",
      discipline: "Design",
      category: "Luxury & Fashion",
      role: "Shopify Design · Scandinavian Minimal",
      summary: "Waterproof outerwear & lifestyle brand featuring crisp Scandinavian minimalist UI.",
      url: "https://www.rains.com/",
      tag: "Design · Lifestyle",
      accent: "#1D4ED8"
    },
    {
      id: "des-rhode",
      name: "Rhode Skin",
      discipline: "Design",
      category: "Beauty & Skincare",
      role: "Shopify Design · Ultra-Luxury DTC",
      summary: "Hailey Bieber's ultra-luxury high-traffic skincare storefront built for rapid product drops.",
      url: "http://rhodeskin.com/",
      tag: "Design · Ultra-Luxury",
      accent: "#3B82F6"
    },
    {
      id: "des-cadence",
      name: "Cadence Wellbeing",
      discipline: "Design",
      category: "Health & Wellness",
      role: "Shopify Design · Wellness",
      summary: "Modern health & wellness storefront engineered for subscription retention and education.",
      url: "https://www.cadencewellbeing.com/",
      tag: "Design · Wellness",
      accent: "#0284C7"
    },
    {
      id: "des-casaziki",
      name: "Casaziki",
      discipline: "Design",
      category: "Lifestyle & Home",
      role: "Shopify Design · Home & Decor",
      summary: "Curated lifestyle & interior decor storefront with rich visual merchandising.",
      url: "https://casaziki.com/",
      tag: "Design · Home Decor",
      accent: "#2563EB"
    }
  ],

  caseStudies: [
    {
      id: "cs-airida",
      type: "Case Study",
      title: "Airida Chambers — Technical Breakdown",
      client: "Airida Chambers",
      summary:
        "Full technical breakdown of scaling a luxury DTC brand past $1M+/month run rate from Figma to Shopify 2.0.",
      url: "https://irfanashopify-a11y.github.io/alori-case-study/",
      cta: "Read Live Case Study"
    },
    {
      id: "cs-bloom",
      type: "Case Study",
      title: "Bloom Nails — Design to Code Translation",
      client: "Bloom Nails",
      summary:
        "Pixel-perfect Figma-to-Liquid execution with custom interactive product sections and mobile-first CRO.",
      url: "https://irfanashopify-a11y.github.io/bloom-nails-case-study/",
      cta: "Read Live Case Study"
    },
    {
      id: "cs-sailing-mockups",
      type: "Interactive Mockup",
      title: "Sailing Atypic — 3 Interactive Storefront Concepts",
      client: "Sailing Atypic",
      summary:
        "Live interactive HTML mockups showcasing three distinct luxury redesign directions for client review.",
      url: "Sailing_Atypic_Interactive_Mockups.html",
      cta: "Open Interactive Mockups"
    },
    {
      id: "cs-sailing-audit",
      type: "Website Audit",
      title: "Sailing Atypic — Website Audit & Growth Proposal",
      client: "Sailing Atypic",
      summary:
        "Comprehensive UX, CRO, and technical SEO audit identifying conversion leaks and a prioritized roadmap.",
      url: "audit_report.html",
      cta: "View Audit Report"
    },
    {
      id: "cs-nuria-audit",
      type: "Growth Audit",
      title: "Nuria Beauty — Growth Audit & Proposal",
      client: "Nuria Beauty",
      summary:
        "Deep-dive eCommerce growth audit covering retention, PDP conversion optimization, and merchandising.",
      url: "nuria_beauty_report.html",
      cta: "View Growth Audit"
    }
  ],

  proofGallery: [
    {
      id: "proof-shopify",
      title: "Shopify Analytics — $245,282+ Monthly GMV",
      caption:
        "$156,603.19 marketing attributed sales (30d), $60,080.35 Google SEO sales (9.31% CR), and $40,651.37 Klaviyo email sales (18.09% CR).",
      image: "assets/shopify_sales_proof.jpg",
      badge: "Shopify Verified"
    },
    {
      id: "proof-seo",
      title: "Google Search Console — 11.6K Clicks & 21.7% CTR",
      caption:
        "53.3K organic impressions with 21.7% average CTR and 9.1 average position driven by technical on-page SEO.",
      image: "assets/seo_metrics_proof.jpg",
      badge: "GSC Verified"
    },
    {
      id: "proof-linkedin",
      title: "8+ Years Industry Experience",
      caption:
        "Shopify Developer & Designer at FT Solvers (Jan 2022–Present) & Global DTC Consultant (Jan 2019–Present).",
      image: "assets/linkedin_experience.png",
      badge: "Career Track"
    }
  ]
};
