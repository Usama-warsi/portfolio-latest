// Copy from codrammer.com and the CV at cv.codrammer.com (experience, education, skills).

/** Started working professionally on 15 Nov 2022; all "years of experience" text comes from this. */
export const CAREER_START = new Date(2022, 10, 15);
const fullYears = (() => {
  const now = new Date();
  let y = now.getFullYear() - CAREER_START.getFullYear();
  if (now < new Date(now.getFullYear(), CAREER_START.getMonth(), CAREER_START.getDate())) y--;
  return y;
})();
const yearsText = `${fullYears}+ years`;

export const profile = {
  brand: "codrammer",
  firstName: "Usama",
  lastName: "Shaheen",
  roles: ["Full Stack Developer", "Senior Developer at Fly Web Solutions", "Shopify & WordPress Developer", "PHP / Laravel Developer"],
  intro:
    `A Full Stack Developer with ${yearsText} of experience and 20+ client projects across Shopify, WordPress, Laravel and React.`,
  tagline: "Codrammer is a fusion of code and program — clean code plus smart problem-solving.",
  // one motivational line per weekday (index = Date.getDay(), Sunday first), shown above his head
  quotes: [
    "Rest is part of the work. Recharge, then build something great.",
    "New week, clean slate. Write the first line and keep going.",
    "Small commits every day add up to big projects.",
    "Every bug you fix makes you a better developer.",
    "Clean code today saves hours tomorrow.",
    "Ship it, learn from it, and make it better.",
    "Keep learning: curiosity is a developer's superpower.",
  ],
  email: "usamashaheen10799@gmail.com",
  whatsapp: { label: "+92 314 6552416", href: "https://wa.me/923146552416" },
  location: "Karachi, Pakistan",
  availability: "Open for freelance projects",
  cvUrl: "https://cv.codrammer.com/", // online CV (has its own "Download PDF" button)
  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Contact", href: "#contact" },
  ],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-usama-shaheen-0a75a492/" },
    { label: "Facebook", href: "https://www.facebook.com/usamashaheen1999/" },
    { label: "Instagram", href: "https://www.instagram.com/u_samashaheen/" },
  ],
};

export const about = {
  headline: "A Full-Stack Developer who turns ideas into",
  highlight: "real, working products.",
  text: "Senior Developer at Fly Web Solutions, building WordPress, WooCommerce, Shopify and PHP projects for clients in the US, Canada and beyond. As a freelancer I own Shopify development for Bushnell Golf and Foresight Sports, from a custom Shopify app to AI automations on Cloudflare Workers. I focus on fast, secure, well-tracked websites that bring business results.",
  focus: ["Shopify & E-commerce", "WordPress & WooCommerce", "Full Stack Web Apps", "AI Automation"],
  stats: [
    { value: `${fullYears}+ Years`, label: "Professional Experience", icon: "code", tone: "blue" },
    { value: "20+", label: "Projects Completed", icon: "briefcase", tone: "green" },
    { value: "Clients", label: "Worldwide", icon: "heart", tone: "red" },
    { value: "Always Learning", label: "New Technologies", icon: "grad", tone: "purple" },
  ],
} as const;

export const skills = {
  title: "Skills That Build",
  highlight: "Real Products",
  text: "Technologies and tools I use to design, develop and deploy modern web experiences.",
  // logos shown in the compact section
  highlights: ["Shopify", "WordPress", "WooCommerce", "PHP", "Laravel", "React", "Next.js", "Flutter", "Cloudflare", "n8n"],
  // full list (codrammer.com "Professional Skills"), shown in the resume drawer
  groups: [
    {
      title: "Frontend Development",
      items: [["HTML / CSS / JavaScript", 100], ["React.js", 95], ["Next.js", 80], ["Nuxt.js", 60], ["Flutter / Dart", 70]],
    },
    {
      title: "Backend Development",
      items: [["PHP Core", 100], ["Laravel", 100], ["CodeIgniter", 90], ["Node.js", 70], ["REST APIs", 95], ["Python", 50], [".NET / C#", 40]],
    },
    {
      title: "CMS & E-commerce",
      items: [["Shopify / Liquid", 95], ["Shopify Apps", 80], ["WordPress Theme Customization", 90], ["Plugin Development", 80], ["WooCommerce", 90], ["Elementor", 90], ["Wix", 70], ["Custom E-commerce Platform", 90]],
    },
    {
      title: "DevOps & Server Management",
      items: [["Linux Administration", 70], ["Cloud Hosting (AWS / Google)", 95], ["DNS Management", 100]],
    },
    {
      title: "Security & Optimization",
      items: [["SSL Integration", 100], ["Cloudflare Setup", 100], ["IP Blacklist Checks", 80]],
    },
    {
      title: "Tools & Platforms",
      items: [["Git / GitHub / GitLab", 100], ["cPanel / WHM / CyberPanel", 100], ["MySQL / PostgreSQL / MS SQL", 100], ["Docker", 70], ["Android Development", 80]],
    },
    {
      title: "AI, Automation & Analytics",
      items: [["Cloudflare Workers", 90], ["n8n Workflows", 85], ["LLM / AI Models", 85], ["PostHog / GTM Tracking", 85], ["Pusher", 70]],
    },
  ] as { title: string; items: [string, number][] }[],
  experienceIntro: `${yearsText[0].toUpperCase()}${yearsText.slice(1)} of professional experience since Nov 2022.`,
  // newest first
  experience: [
    {
      years: "Jan 2026 – Present",
      role: "Senior Developer",
      company: "Fly Web Solutions",
      detail: "WordPress • WooCommerce • Shopify • PHP • Liquid • Elementor • GTM",
      current: true,
      text: "Building and maintaining WordPress, WooCommerce and Shopify sites for international clients, including the US and Canada. Developing custom themes, landing pages and e-commerce features with PHP, Liquid, Elementor and JavaScript, setting up analytics, Google Tag Manager tracking and marketing integrations, and improving speed, SEO, security and mobile responsiveness.",
    },
    {
      years: "Nov 2022 – Present",
      role: "Freelance Full Stack Developer",
      company: "Self-Employed (Upwork, Fiverr & direct clients)",
      detail: "Shopify Apps • Web Pixels • PostHog • Cloudflare Workers • AI • SEO",
      current: true,
      text: "Completed 20+ projects for international clients. Since March 2026, owning Shopify development for Bushnell Golf and its sister brand Foresight Sports: Shopify Web Pixels for custom analytics with PostHog and AudioHook, a custom Shopify app for internal needs, a Liquid shipping progress bar fix, a Shogun FAQ accordion, AI automations on Cloudflare Workers, and SEO and product lifecycle work (redirects, archive pages for discontinued models, meta titles and descriptions).",
    },
    {
      years: "Sep 2025 – Dec 2025",
      role: "PHP Web Developer",
      company: "Beyond Bitz (Contract)",
      detail: "Laravel • Zoho APIs • Payments • REST APIs",
      text: "Developed and optimized backend functionality with PHP and Laravel. Integrated Zoho APIs and automated business workflows, and built secure payment integrations and reusable REST APIs.",
    },
    {
      years: "Jan 2024 – Dec 2024",
      role: "WordPress Developer",
      company: "Enfluenco",
      detail: "Custom theme & plugins • SEO • Security • Performance",
      text: "Developed and maintained the official WordPress website with custom theme and plugin changes, and improved its SEO, security and overall performance.",
    },
    {
      years: "Sep 2023 – Nov 2024",
      role: "Full Stack Developer",
      company: "Sky Guru",
      detail: ".NET 4.5 • Shopify • Wix • 20+ client sites",
      text: "Worked on client projects using .NET Framework 4.5, Shopify and Wix, improving performance, UX and SEO for 20+ client websites.",
    },
    {
      years: "Nov 2022 – Aug 2025",
      role: "Junior Full Stack Developer",
      company: "Grand Insight",
      detail: "WordPress • Laravel • Wix • Custom APIs • CRM automation",
      text: "Developed WordPress, Laravel and Wix projects for clients, built custom APIs and automated CRM data flows. Promoted from Data Entry to Developer, then to Junior Full Stack Developer.",
    },
  ] as { years: string; role: string; company: string; detail: string; text: string; current?: boolean }[],
  educationIntro: "Formal education and certifications that shaped my skills.",
  // newest first (codrammer.com)
  education: [
    {
      years: "Certified",
      title: "HackerRank Certifications",
      school: "HackerRank (verified skill certificates)",
      text: "Software Engineer, React, Node.js, JavaScript, SQL (Advanced), Java and CSS.",
    },
    {
      years: "2025 – Present",
      title: "BS Computer Science (BSCS)",
      school: "Virtual University of Pakistan",
      text: "BSCS program with a strong foundation in computer science principles, software development, and modern technologies.",
      current: true,
    },
    {
      years: "2021 – 2023",
      title: "ACCP Diploma in Software Engineering",
      school: "Aptech Pakistan",
      text: "Completed a comprehensive 3-year diploma program focused on modern software development technologies including PHP, JavaScript frameworks (React, Next.js), database management, cloud computing, and DevOps.",
    },
    {
      years: "2019 – 2020",
      title: "Intermediate in Business Studies (I.Com)",
      school: "Aisha Bawany Government College No. 2, Karachi",
      text: "Studied core subjects in commerce, including accounting, business mathematics, and economics, while independently pursuing skills in IT and web development alongside formal education.",
    },
    {
      years: "2017 – 2018",
      title: "SSC – Computer Science",
      school: "Sunrise Children Academy School, Karachi",
      text: "Completed matriculation with a focus on computer science, where foundational programming and IT concepts were introduced, sparking early interest in software development.",
    },
  ] as { years: string; title: string; school: string; text: string; current?: boolean }[],
};

export const projects = [
  {
    title: "Bushnell Golf",
    type: "Shopify Development",
    year: "2026",
    text: "Migrated and launched Bushnell Golf's Shopify store with a custom theme, product and support pages, workflow automation and custom app development.",
    image: "/projects/bushnell-golf-screenshot.webp", // Actual storefront capture; presented in a tilted browser frame.
    liveUrl: "https://www.bushnellgolf.com/",
    // shown in the full-screen project popup
    highlights: [
      "Migrated the store to Shopify and launched it",
      "Custom theme development",
      "Product pages and collections",
      "Support pages and more",
      "Workflow automation",
      "Custom app development",
    ],
    tech: ["Shopify", "Theme development", "Automation", "Custom apps"],
  },
  {
    title: "Fabiha Shaheen",
    type: "Artist Portfolio",
    year: "Sep 2026",
    text: "Built a visual artist's portfolio with React and Next.js, presenting selected artworks, artistic practice, recognition and commission services. Launched in September 2026 and hosted on Cloudflare Workers.",
    image: "/projects/fabiha-shaheen-screenshot.webp",
    liveUrl: "https://fabihashaheen.art/",
    highlights: [
      "Portfolio development with React and Next.js",
      "Selected artworks and individual work details",
      "Artist profile and artistic practice",
      "Recognition and exhibition highlights",
      "Commission services and contact links",
      "Deployment and hosting on Cloudflare Workers",
    ],
    tech: ["React", "Next.js", "Cloudflare Workers"],
  },
  {
    title: "Enfluenco",
    type: "WordPress Development",
    year: "Nov 2025",
    text: "Built a WordPress website for a digital marketing agency, showcasing advertising services, influencer campaigns, client testimonials and contact enquiries.",
    image: "/projects/enfluenco-screenshot.webp",
    liveUrl: "https://enfluenco.com/",
    highlights: [
      "WordPress website development",
      "Google Ads, Facebook Ads and influencer marketing services",
      "Campaign portfolio and brand collaborations",
      "Client testimonials and agency profile",
      "Contact enquiry form",
    ],
    tech: ["WordPress"],
  },
  {
    title: "SEO Site Checker",
    type: "Laravel Development",
    year: "",
    text: "Built a Laravel-powered SEO audit tool that analyzes website URLs and generates actionable reports covering metadata, headings, images, performance and technical SEO.",
    image: "/projects/seo-site-checker-screenshot.webp",
    liveUrl: "https://seositechecker.pro/",
    highlights: [
      "Real-time on-page SEO audits for public URLs",
      "Metadata, heading structure and image optimization checks",
      "Sitemap, robots.txt, schema and social metadata validation",
      "Mobile-friendliness and page speed insights",
      "Exportable and shareable audit reports",
      "Custom parsers, third-party APIs and background queues",
      "Cloud Linux deployment with Apache and MySQL",
    ],
    tech: ["Laravel", "PHP", "Blade", "Bootstrap", "MySQL", "cURL", "Linux", "Apache"],
  },
  {
    "title": "BYO Real Estate",
    "type": "Laravel Development",
    "year": "",
    "text": "Built a Laravel property platform for browsing homes for sale or rent, filtering listings and contacting agents directly.",
    "image": "/projects/byo-real-estate-screenshot.webp",
    "liveUrl": "https://byorealestate.com/",
    "highlights": [
      "Property search and filters by location, type and price",
      "Listing pages with images, pricing and specifications",
      "Agent enquiries through forms and click-to-call",
      "Admin management of listings, images and enquiries",
      "Responsive layout and SEO-friendly URLs"
    ],
    "tech": [
      "Laravel",
      "PHP",
      "Blade",
      "Bootstrap",
      "MySQL",
      "Hostinger"
    ]
  },
  {
    "title": "Clean & Bin",
    "type": "WordPress Development",
    "year": "",
    "text": "Built a WordPress service website for garbage pickup and bin cleaning, with recurring subscriptions, online bookings and payments.",
    "image": "/projects/clean-bin-screenshot.webp",
    "liveUrl": "https://cleanandbin.com/",
    "highlights": [
      "Weekly, bi-weekly and monthly service subscriptions",
      "Online bookings and appointment scheduling",
      "WooCommerce checkout with Stripe and PayPal",
      "Custom contact and quote forms",
      "Admin management of service orders and customers"
    ],
    "tech": [
      "WordPress",
      "WooCommerce",
      "Elementor",
      "Stripe",
      "PayPal"
    ]
  },
  {
    "title": "Oradent",
    "type": "Shopify Development",
    "year": "",
    "text": "Created a Shopify oral-care store with product-focused pages, mobile shopping, reviews and secure checkout.",
    "image": "/projects/oradent-screenshot.webp",
    "liveUrl": "https://oradent.com.au/",
    "highlights": [
      "Customized Shopify theme for oral-care products",
      "Detailed product images and benefits",
      "Mobile-friendly shopping and checkout",
      "Shopify Payments and PayPal integration",
      "Product reviews, email capture and abandoned cart recovery"
    ],
    "tech": [
      "Shopify",
      "Theme development",
      "Shopify Payments",
      "PayPal"
    ]
  },
  {
    "title": "CEUSpace",
    "type": "CodeIgniter Development",
    "year": "",
    "text": "Built a CodeIgniter learning platform for professional courses, student progress, assessments and automated certificates.",
    "image": "/projects/ceuspace-screenshot.webp",
    "liveUrl": "https://ceuspace.com/",
    "highlights": [
      "Course creation and curriculum management",
      "Video lessons and downloadable resources",
      "Student registration and progress tracking",
      "Auto-graded quizzes and PDF certificates",
      "Admin content management and user access control",
      "Stripe and PayPal payments with email notifications"
    ],
    "tech": [
      "CodeIgniter",
      "PHP",
      "Bootstrap",
      "jQuery",
      "MySQL",
      "Stripe",
      "PayPal"
    ]
  },
  {
    "title": "Interior Mojo",
    "type": "Shopify Development",
    "year": "",
    "text": "Created a Shopify home decor store with curated collections, lifestyle product pages, category filtering and secure checkout.",
    "image": "/projects/interior-mojo-screenshot.webp",
    "liveUrl": "https://interiormojollc.com/",
    "highlights": [
      "Customized Shopify theme and lifestyle product pages",
      "Product filtering by room, style and color",
      "Shopify cart and secure checkout",
      "Responsive mobile storefront",
      "Email marketing, promotional banners, reviews and analytics"
    ],
    "tech": [
      "Shopify",
      "Theme development",
      "Shopify Payments",
      "Stripe"
    ]
  },
] as {
  title: string;
  type: string;
  year: string;
  text: string;
  image: string;
  liveUrl: string;
  highlights: string[];
  tech: string[];
}[];

export const contact = {
  title: "Let's",
  highlight: "Work",
  rest: "Together",
  text: "Have a project in mind or just want to say hello? Feel free to reach out — I'd love to hear from you.",
};
