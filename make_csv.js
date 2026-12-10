const fs = require('fs');

const rows = [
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
  ['Portfolio Brand', 'Böhme', 'Women Fashion Apparel', 'https://bohme.com/', 'Fashion retail & eCommerce'],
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
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const csvLines = rows.map(r => r.map(escapeCSV).join(',')).join('\r\n');
const targetPath = 'c:/Users/DELL/Documents/antigravity/zealous-bardeen/Subhan_Aziz_Shopify_Expert_Profile.csv';
fs.writeFileSync(targetPath, '\uFEFF' + csvLines, 'utf8');
console.log('CSV successfully generated at:', targetPath);
