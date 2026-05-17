import { useState, useEffect, useRef } from "react";

/* ─── GLOBAL STYLES (injected once) ─────────────────────────── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@300;400&display=swap');

  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  html { scroll-behavior:smooth; }

  :root {
    --bg: #07070c;
    --surface: #0e0e17;
    --card: #12121e;
    --border: rgba(255,255,255,0.06);
    --border-h: rgba(255,255,255,0.13);
    --text: #eeecf5;
    --muted: #7a788f;
    --soft: #b0aec8;
    --accent: #c9a97a;
    --accent2: #8b78d4;
    --teal: #4ec9a8;
    --glow: rgba(201,169,122,0.12);
  }

  body {
    font-family:'Syne',sans-serif;
    background:var(--bg);
    color:var(--text);
    overflow-x:hidden;
    cursor:none;
  }

  /* custom cursor */
  #cursor {
    width:10px; height:10px; border-radius:50%;
    background:var(--accent);
    position:fixed; top:0; left:0; z-index:9999;
    pointer-events:none;
    transition:transform 0.15s ease, width 0.2s, height 0.2s, background 0.2s;
    mix-blend-mode:difference;
  }
  #cursor-ring {
    width:36px; height:36px; border-radius:50%;
    border:1px solid rgba(201,169,122,0.4);
    position:fixed; top:0; left:0; z-index:9998;
    pointer-events:none;
    transition:all 0.08s ease;
  }

  /* scrollbar */
  ::-webkit-scrollbar { width:3px; }
  ::-webkit-scrollbar-track { background:var(--bg); }
  ::-webkit-scrollbar-thumb { background:var(--accent); border-radius:2px; }

  /* noise overlay */
  body::before {
    content:''; position:fixed; inset:0; z-index:0; pointer-events:none;
    background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
    opacity:0.35;
  }

  /* fade-in animation */
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(28px); }
    to { opacity:1; transform:translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity:0; } to { opacity:1; }
  }
  @keyframes slideRight {
    from { width:0; } to { width:100%; }
  }
  @keyframes float {
    0%,100% { transform:translateY(0); }
    50% { transform:translateY(-8px); }
  }
  @keyframes spin-slow {
    from { transform:rotate(0deg); } to { transform:rotate(360deg); }
  }
  @keyframes pulse-ring {
    0% { transform:scale(1); opacity:0.4; }
    100% { transform:scale(1.6); opacity:0; }
  }

  .reveal { opacity:0; transform:translateY(30px); transition:opacity 0.7s ease, transform 0.7s ease; }
  .reveal.visible { opacity:1; transform:translateY(0); }

  /* nav */
  nav {
    position:fixed; top:0; left:0; right:0; z-index:500;
    padding:1.1rem 3rem;
    display:flex; align-items:center; justify-content:space-between;
    background:rgba(7,7,12,0.8);
    backdrop-filter:blur(20px);
    border-bottom:1px solid var(--border);
  }
  .nav-logo {
    font-family:'Cormorant Garamond',serif;
    font-size:1.3rem; font-weight:300;
    letter-spacing:0.12em;
    color:var(--accent);
    text-decoration:none;
    text-transform:uppercase;
  }
  .nav-links { display:flex; gap:2.5rem; list-style:none; }
  .nav-links a {
    font-size:0.72rem; font-weight:600; letter-spacing:0.15em;
    text-transform:uppercase; color:var(--muted);
    text-decoration:none; transition:color 0.2s;
    position:relative;
  }
  .nav-links a::after {
    content:''; position:absolute; bottom:-3px; left:0;
    width:0; height:1px; background:var(--accent);
    transition:width 0.3s ease;
  }
  .nav-links a:hover { color:var(--accent); }
  .nav-links a:hover::after { width:100%; }

  /* sections */
  section { position:relative; z-index:1; }

  /* hero */
  .hero {
    min-height:100vh; display:flex; flex-direction:column;
    justify-content:center; padding:0 3rem;
    max-width:1100px; margin:0 auto; padding-top:6rem;
  }
  .hero-eyebrow {
    display:flex; align-items:center; gap:0.75rem;
    margin-bottom:2rem;
    animation:fadeIn 1s ease both;
  }
  .hero-eyebrow-line {
    width:32px; height:1px; background:var(--teal);
  }
  .hero-eyebrow-text {
    font-family:'JetBrains Mono',monospace;
    font-size:0.72rem; letter-spacing:0.2em;
    color:var(--teal); text-transform:uppercase;
  }
  .hero-name {
    font-family:'Cormorant Garamond',serif;
    font-size:clamp(3.5rem,9vw,7.5rem);
    font-weight:300; line-height:0.95;
    letter-spacing:-0.01em;
    margin-bottom:0.5rem;
    animation:fadeUp 0.9s 0.1s ease both;
  }
  .hero-name-last {
    font-style:italic;
    color:var(--accent);
    display:block;
  }
  .hero-title {
    font-size:clamp(0.85rem,2vw,1.1rem);
    font-weight:500; letter-spacing:0.18em;
    text-transform:uppercase; color:var(--muted);
    margin-bottom:2.5rem;
    animation:fadeUp 0.9s 0.25s ease both;
  }
  .hero-desc {
    font-size:1.05rem; color:var(--soft);
    max-width:500px; line-height:1.85;
    margin-bottom:3rem;
    font-family:'Cormorant Garamond',serif;
    font-weight:300; font-size:1.25rem;
    animation:fadeUp 0.9s 0.4s ease both;
  }
  .hero-desc strong { color:var(--text); font-weight:600; }
  .hero-btns {
    display:flex; gap:1rem; flex-wrap:wrap;
    animation:fadeUp 0.9s 0.55s ease both;
  }
  .btn {
    display:inline-flex; align-items:center; gap:0.5rem;
    padding:0.85rem 1.75rem; border-radius:2px;
    font-size:0.72rem; font-weight:700; letter-spacing:0.15em;
    text-transform:uppercase; text-decoration:none;
    transition:all 0.25s; cursor:none;
  }
  .btn-gold {
    background:var(--accent); color:#07070c;
  }
  .btn-gold:hover { background:#e0be92; transform:translateY(-1px); box-shadow:0 8px 24px rgba(201,169,122,0.3); }
  .btn-ghost {
    background:transparent; color:var(--soft);
    border:1px solid var(--border-h);
  }
  .btn-ghost:hover { border-color:var(--accent); color:var(--accent); }

  .hero-scroll-hint {
    position:absolute; bottom:3rem; left:3rem;
    display:flex; align-items:center; gap:0.75rem;
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; letter-spacing:0.2em;
    color:var(--muted); text-transform:uppercase;
    animation:fadeIn 1.5s 1s ease both;
  }
  .hero-scroll-line {
    width:40px; height:1px;
    background:linear-gradient(to right, var(--muted), transparent);
    animation:slideRight 1.5s 1.5s ease both; width:0;
  }

  /* floating badge */
  .hero-badge {
    position:absolute; right:3rem; top:50%;
    transform:translateY(-50%);
    width:120px; height:120px;
    animation:spin-slow 20s linear infinite, fadeIn 1s 0.8s ease both;
  }
  .hero-badge-inner {
    width:100%; height:100%; border-radius:50%;
    border:1px solid rgba(201,169,122,0.2);
    display:flex; align-items:center; justify-content:center;
    font-family:'JetBrains Mono',monospace;
    font-size:0.5rem; letter-spacing:0.18em;
    color:var(--accent); text-transform:uppercase;
    position:relative;
  }
  .hero-badge svg {
    position:absolute; inset:0;
    animation:spin-slow 20s linear infinite;
  }

  /* section common */
  .section-wrap {
    max-width:1100px; margin:0 auto;
    padding:7rem 3rem;
  }
  .section-header { margin-bottom:4rem; }
  .section-num {
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; color:var(--accent);
    letter-spacing:0.2em; margin-bottom:0.5rem;
  }
  .section-title {
    font-family:'Cormorant Garamond',serif;
    font-size:clamp(2.2rem,5vw,3.5rem);
    font-weight:300; color:var(--text);
    line-height:1.1;
  }
  .section-title em { font-style:italic; color:var(--accent); }
  .section-rule {
    margin-top:1.5rem;
    height:1px; background:var(--border);
    position:relative;
  }
  .section-rule::before {
    content:''; position:absolute; left:0; top:0;
    height:1px; width:60px; background:var(--accent);
  }

  /* about */
  .about-grid {
    display:grid; grid-template-columns:3fr 2fr; gap:5rem; align-items:start;
  }
  .about-text { color:var(--soft); line-height:1.9; }
  .about-text p + p { margin-top:1.25rem; }
  .about-text strong { color:var(--text); font-weight:600; }
  .about-text p {
    font-family:'Cormorant Garamond',serif;
    font-size:1.15rem; font-weight:300;
  }
  .stats-col { display:flex; flex-direction:column; gap:1px; }
  .stat-item {
    padding:1.5rem;
    border:1px solid var(--border);
    background:var(--card);
    transition:border-color 0.2s, background 0.2s;
  }
  .stat-item:hover { border-color:var(--accent); background:var(--surface); }
  .stat-num {
    font-family:'Cormorant Garamond',serif;
    font-size:3rem; font-weight:300; color:var(--accent);
    line-height:1;
  }
  .stat-label {
    font-size:0.7rem; letter-spacing:0.15em;
    text-transform:uppercase; color:var(--muted);
    margin-top:0.3rem;
  }

  /* skills */
  .skills-grid {
    display:grid; grid-template-columns:repeat(auto-fit, minmax(220px,1fr));
    gap:1px; border:1px solid var(--border);
  }
  .skill-group {
    padding:2rem; background:var(--card);
    border-right:1px solid var(--border);
    transition:background 0.2s;
  }
  .skill-group:hover { background:var(--surface); }
  .skill-group:last-child { border-right:none; }
  .skill-cat {
    font-family:'JetBrains Mono',monospace;
    font-size:0.6rem; letter-spacing:0.2em;
    text-transform:uppercase; color:var(--teal);
    margin-bottom:1.25rem;
  }
  .skill-tags { display:flex; flex-wrap:wrap; gap:0.4rem; }
  .skill-tag {
    font-size:0.72rem; padding:0.3rem 0.7rem;
    border:1px solid var(--border-h); color:var(--soft);
    border-radius:1px; letter-spacing:0.05em;
    transition:border-color 0.2s, color 0.2s;
  }
  .skill-tag:hover { border-color:var(--accent); color:var(--accent); }

  /* projects */
  .projects-list { display:flex; flex-direction:column; gap:1px; }
  .proj-card {
    display:grid; grid-template-columns:auto 1fr auto;
    gap:2rem; align-items:start;
    padding:2.5rem;
    background:var(--card); border:1px solid var(--border);
    text-decoration:none; color:inherit;
    transition:background 0.25s, border-color 0.25s;
    position:relative; overflow:hidden;
  }
  .proj-card::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:0; background:var(--accent);
    transition:width 0.3s ease;
  }
  .proj-card:hover { background:var(--surface); border-color:var(--border-h); }
  .proj-card:hover::before { width:2px; }
  .proj-num {
    font-family:'JetBrains Mono',monospace;
    font-size:0.7rem; color:var(--muted);
    letter-spacing:0.15em; padding-top:0.15rem;
  }
  .proj-badge {
    display:inline-flex; align-items:center;
    font-family:'JetBrains Mono',monospace;
    font-size:0.6rem; letter-spacing:0.15em;
    text-transform:uppercase; padding:0.2rem 0.6rem;
    border-radius:1px; margin-bottom:0.75rem;
  }
  .badge-ai { background:rgba(78,201,168,0.1); color:var(--teal); border:1px solid rgba(78,201,168,0.25); }
  .badge-web { background:rgba(201,169,122,0.1); color:var(--accent); border:1px solid rgba(201,169,122,0.25); }
  .badge-data { background:rgba(139,120,212,0.1); color:var(--accent2); border:1px solid rgba(139,120,212,0.25); }
  .proj-title {
    font-family:'Cormorant Garamond',serif;
    font-size:1.5rem; font-weight:400; color:var(--text);
    margin-bottom:0.5rem; line-height:1.2;
  }
  .proj-desc { font-size:0.875rem; color:var(--muted); line-height:1.8; margin-bottom:1rem; }
  .proj-tech { display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:1rem; }
  .tech-pill {
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; padding:0.2rem 0.6rem;
    background:rgba(255,255,255,0.03); border:1px solid var(--border);
    color:var(--muted); border-radius:1px; letter-spacing:0.05em;
  }
  .proj-links { display:flex; gap:1rem; }
  .proj-link {
    font-size:0.72rem; font-weight:600; letter-spacing:0.1em;
    text-transform:uppercase; color:var(--accent);
    text-decoration:none; display:flex; align-items:center; gap:0.3rem;
    transition:color 0.2s;
  }
  .proj-link:hover { color:var(--text); }
  .proj-arrow {
    font-size:1.5rem; color:var(--border-h);
    align-self:center; transition:transform 0.2s, color 0.2s;
  }
  .proj-card:hover .proj-arrow { transform:translateX(6px); color:var(--accent); }
  .proj-featured-dot {
    position:absolute; top:1.5rem; right:1.5rem;
    width:6px; height:6px; border-radius:50%;
    background:var(--teal);
    animation:float 3s ease-in-out infinite;
  }
  .proj-featured-dot::after {
    content:''; position:absolute; inset:-4px; border-radius:50%;
    border:1px solid rgba(78,201,168,0.3);
    animation:pulse-ring 2s ease-out infinite;
  }

  /* experience */
  .exp-timeline { position:relative; }
  .exp-timeline::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:1px; background:var(--border);
  }
  .exp-item {
    padding:2.5rem 0 2.5rem 3rem;
    position:relative; border-bottom:1px solid var(--border);
  }
  .exp-item:last-child { border-bottom:none; }
  .exp-dot {
    position:absolute; left:-4px; top:2.8rem;
    width:9px; height:9px; border-radius:50%;
    background:var(--accent); border:2px solid var(--bg);
  }
  .exp-role {
    font-family:'Cormorant Garamond',serif;
    font-size:1.4rem; font-weight:400; color:var(--text);
    margin-bottom:0.25rem;
  }
  .exp-company { font-size:0.8rem; font-weight:600; letter-spacing:0.1em; text-transform:uppercase; color:var(--teal); margin-bottom:0.25rem; }
  .exp-date {
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; color:var(--muted); letter-spacing:0.1em; margin-bottom:1rem;
  }
  .exp-desc { color:var(--muted); font-size:0.875rem; line-height:1.8; }
  .exp-desc li { list-style:none; padding-left:1rem; position:relative; margin-bottom:0.4rem; }
  .exp-desc li::before { content:'—'; position:absolute; left:0; color:var(--accent); }

  /* certs */
  .certs-grid {
    display:grid; grid-template-columns:repeat(auto-fit, minmax(230px,1fr));
    gap:1px; background:var(--border);
  }
  .cert-card {
    padding:2rem; background:var(--card);
    transition:background 0.2s;
  }
  .cert-card:hover { background:var(--surface); }
  .cert-issuer {
    font-family:'JetBrains Mono',monospace;
    font-size:0.6rem; letter-spacing:0.2em;
    text-transform:uppercase; color:var(--accent);
    margin-bottom:0.5rem;
  }
  .cert-name { font-size:0.95rem; font-weight:600; color:var(--text); margin-bottom:0.25rem; }
  .cert-date { font-family:'JetBrains Mono',monospace; font-size:0.65rem; color:var(--muted); letter-spacing:0.1em; }

  /* contact */
  .contact-box {
    border:1px solid var(--border); padding:5rem;
    text-align:center; position:relative; overflow:hidden;
  }
  .contact-box::before {
    content:''; position:absolute; inset:0;
    background:radial-gradient(ellipse at center, rgba(201,169,122,0.04) 0%, transparent 70%);
    pointer-events:none;
  }
  .contact-availability {
    display:inline-flex; align-items:center; gap:0.5rem;
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; letter-spacing:0.2em; text-transform:uppercase;
    color:var(--teal); margin-bottom:2rem;
  }
  .avail-dot { width:6px; height:6px; border-radius:50%; background:var(--teal); animation:float 2s ease-in-out infinite; }
  .contact-headline {
    font-family:'Cormorant Garamond',serif;
    font-size:clamp(2.5rem,6vw,4.5rem); font-weight:300;
    color:var(--text); margin-bottom:1rem; line-height:1;
  }
  .contact-headline em { font-style:italic; color:var(--accent); }
  .contact-sub {
    font-family:'Cormorant Garamond',serif;
    font-size:1.2rem; font-weight:300;
    color:var(--muted); margin-bottom:3rem;
  }
  .contact-btns { display:flex; justify-content:center; gap:1rem; flex-wrap:wrap; }
  .contact-email {
    font-family:'JetBrains Mono',monospace;
    font-size:0.7rem; letter-spacing:0.1em; color:var(--muted);
    margin-top:2rem;
  }

  /* footer */
  footer {
    border-top:1px solid var(--border);
    padding:2rem 3rem;
    display:flex; justify-content:space-between; align-items:center;
    position:relative; z-index:1;
    font-family:'JetBrains Mono',monospace;
    font-size:0.65rem; letter-spacing:0.1em; color:var(--muted);
  }

  /* mobile */
  @media(max-width:768px) {
    nav { padding:1rem 1.5rem; }
    .nav-links { gap:1.5rem; }
    .nav-links li:nth-child(n+4) { display:none; }
    .hero { padding:5rem 1.5rem 3rem; }
    .hero-badge { display:none; }
    .section-wrap { padding:5rem 1.5rem; }
    .about-grid { grid-template-columns:1fr; gap:3rem; }
    .proj-card { grid-template-columns:1fr; }
    .proj-num { display:none; }
    .proj-arrow { display:none; }
    .contact-box { padding:3rem 1.5rem; }
    footer { flex-direction:column; gap:0.5rem; text-align:center; }
    #cursor, #cursor-ring { display:none; }
    body { cursor:auto; }
    .btn, .proj-link, .nav-links a { cursor:auto; }
  }
`;

/* ─── DATA ───────────────────────────────────────────────────── */
const PROJECTS = [
  {
    num: "01", badge: "badge-ai", badgeText: "AI · Computer Vision", featured: true,
    title: "Brain Tumor Detection",
    desc: "End-to-end AI system that analyses MRI scans to detect brain tumors using a convolutional neural network. Trained on medical imaging data, deployed publicly on Streamlit — accessible by anyone worldwide.",
    tech: ["Python", "TensorFlow/Keras", "CNN", "OpenCV", "Streamlit"],
    links: [
      { label: "Live Demo", href: "https://brain-tumor-detection-9rxzuithvz6mag36rlpsaf.streamlit.app/" },
      { label: "GitHub", href: "https://github.com/Faizachaudhary-fsc/Brain-Tumor-Detection" },
      { label: "Colab", href: "https://colab.research.google.com/drive/19glCsZ6CfnrY_NqEsFGBFaRKKzR_tQHd?usp=sharing" },
    ],
  },
  {
    num: "02", badge: "badge-ai", badgeText: "AI · MLOps",
    title: "Handwritten Digit Recognition",
    desc: "A neural network system for classifying handwritten digits, built with MLOps practices for reproducibility, versioning, and deployment readiness.",
    tech: ["Python", "TensorFlow", "Keras", "MLOps"],
    links: [
      { label: "Notebook", href: "https://colab.research.google.com/drive/1OfrQf0tFeQ5WdP_rmb6DVPIt8g8thMiK?usp=sharing" },
      { label: "GitHub", href: "https://github.com/Faizachaudhary-fsc/mlopsProj1" },
    ],
  },
  {
    num: "03", badge: "badge-web", badgeText: "Web · Frontend",
    title: "Metro Shoes Website Clone",
    desc: "Pixel-accurate, fully responsive recreation of the Metro Shoes e-commerce platform. Built to demonstrate production-level React skills with modern component architecture.",
    tech: ["React.js", "Tailwind CSS", "JavaScript", "HTML/CSS"],
    links: [{ label: "Demo on LinkedIn", href: "#" }],
  },
  {
    num: "04", badge: "badge-data", badgeText: "Data Science",
    title: "EDA & Power BI Dashboard",
    desc: "Comprehensive exploratory data analysis and interactive Power BI dashboard surfacing business-ready insights from raw datasets using statistical visualisation.",
    tech: ["Python", "Pandas", "Matplotlib", "Seaborn", "Power BI"],
    links: [{ label: "Notebook", href: "https://colab.research.google.com/drive/1B0FIPBmgxrYPGZebhRGuA-EQfWYGr9GB?usp=sharing" }],
  },
  {
    num: "05", badge: "badge-ai", badgeText: "AI · Image Processing",
    title: "Digital Image Processing",
    desc: "Applied digital image processing: filtering, edge detection, segmentation, and geometric transformations on real image datasets with Python and OpenCV.",
    tech: ["Python", "OpenCV", "NumPy", "Pillow"],
    links: [{ label: "GitHub", href: "https://github.com/Faizachaudhary-fsc/digital-image-processing-project" }],
  },
];

const SKILLS = [
  { cat: "Languages", tags: ["Python", "JavaScript", "C++", "Java", "C"] },
  { cat: "Web", tags: ["React.js", "Tailwind CSS", "HTML/CSS", "Streamlit"] },
  { cat: "AI & ML", tags: ["TensorFlow", "Keras", "Scikit-learn", "OpenCV", "NLTK", "CNN", "Computer Vision"] },
  { cat: "Data Science", tags: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Power BI", "WEKA"] },
];

const CERTS = [
  { issuer: "NAVTTC", name: "Artificial Intelligence", date: "Jul 2024 – Dec 2024" },
  { issuer: "NAVTTC", name: "Data Science & Machine Learning", date: "Jul 2024 – Dec 2024" },
  { issuer: "NAVTTC", name: "Blockchain Development", date: "Jul 2024 – Dec 2024" },
  { issuer: "DigiSkills.pk", name: "Freelancing & Digital Marketing", date: "Completed" },
];

/* ─── HOOKS ──────────────────────────────────────────────────── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.12 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

/* ─── COMPONENTS ─────────────────────────────────────────────── */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav style={{ boxShadow: scrolled ? "0 0 40px rgba(0,0,0,0.6)" : "none" }}>
      <a href="#hero" className="nav-logo">F · S · C</a>
      <ul className="nav-links">
        {["About", "Skills", "Projects", "Experience", "Contact"].map(l => (
          <li key={l}><a href={`#${l.toLowerCase()}`}>{l}</a></li>
        ))}
      </ul>
    </nav>
  );
}

function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    const move = (e) => {
      if (dot.current) {
        dot.current.style.left = e.clientX - 5 + "px";
        dot.current.style.top = e.clientY - 5 + "px";
      }
      if (ring.current) {
        setTimeout(() => {
          ring.current.style.left = e.clientX - 18 + "px";
          ring.current.style.top = e.clientY - 18 + "px";
        }, 60);
      }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <>
      <div id="cursor" ref={dot} />
      <div id="cursor-ring" ref={ring} />
    </>
  );
}

function Hero() {
  return (
    <section id="hero" style={{ position: "relative" }}>
      <div className="hero">
        <div className="hero-eyebrow">
          <div className="hero-eyebrow-line" />
          <span className="hero-eyebrow-text">Available for Opportunities · 2026</span>
        </div>
        <h1 className="hero-name">
          Faiza Shakeel
          <em className="hero-name-last">Chaudhary</em>
        </h1>
        <p className="hero-title">AI Developer &amp; Full-Stack Engineer</p>
        <p className="hero-desc">
          Final-year CS student at <strong>Quaid-e-Azam University</strong> (CGPA 3.7).
          I build end-to-end AI systems — from MRI-scanning neural networks to responsive React apps.
        </p>
        <div className="hero-btns">
          <a href="mailto:faizashakeelchaudhary333@gmail.com" className="btn btn-gold">Get In Touch</a>
          <a href="https://github.com/Faizachaudhary-fsc" target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
          <a href="#" className="btn btn-ghost">Download CV</a>
        </div>
        <div className="hero-scroll-hint">
          <div className="hero-scroll-line" />
          <span>Scroll to explore</span>
        </div>
      </div>

      {/* rotating badge */}
      <div className="hero-badge" style={{ right: "8%", top: "50%", position: "absolute" }}>
        <div className="hero-badge-inner">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path id="circle-text" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" fill="none"/>
            <text fontSize="9.5" fill="rgba(201,169,122,0.7)" letterSpacing="3.5" fontFamily="JetBrains Mono,monospace">
              <textPath href="#circle-text">AI DEVELOPER · REACT · PYTHON · ML ·</textPath>
            </text>
          </svg>
          <span style={{ fontSize: "0.5rem", letterSpacing: "0.3em", color: "var(--accent)", textAlign: "center", lineHeight: 1.4 }}>
            OPEN<br/>TO<br/>WORK
          </span>
        </div>
      </div>

      {/* background orb */}
      <div style={{
        position: "absolute", top: "20%", right: "15%",
        width: "400px", height: "400px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(201,169,122,0.06) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
        animation: "float 8s ease-in-out infinite"
      }} />
    </section>
  );
}

function About() {
  return (
    <section id="about" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="section-wrap">
        <div className="section-header reveal">
          <p className="section-num">// 01</p>
          <h2 className="section-title">About <em>Me</em></h2>
          <div className="section-rule" />
        </div>
        <div className="about-grid reveal">
          <div className="about-text">
            <p>
              I am a final-year BS Computer Science student specialising in{" "}
              <strong>Artificial Intelligence, Computer Vision, and Full-Stack Web Development</strong>.
              I love turning research-grade ideas into tools that real people can use.
            </p>
            <p style={{ marginTop: "1.25rem" }}>
              My flagship project — a <strong>Brain Tumor Detection AI</strong> — is live on Streamlit,
              accessible publicly, and built end-to-end by me. I also hold a{" "}
              <strong>NAVTTC certification</strong> covering AI, Data Science, ML, and Blockchain.
            </p>
            <p style={{ marginTop: "1.25rem" }}>
              When I am not training models, I am building responsive interfaces with{" "}
              <strong>React.js and Tailwind CSS</strong>. I have hands-on internship experience
              and I am actively seeking junior AI/developer roles or research opportunities.
            </p>
          </div>
          <div className="stats-col reveal">
            {[
              { num: "3.7", label: "CGPA / 4.0" },
              { num: "4+", label: "Deployed Projects" },
              { num: "2026", label: "Graduating" },
              { num: "4", label: "Certifications" },
            ].map(s => (
              <div key={s.label} className="stat-item">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills">
      <div className="section-wrap">
        <div className="section-header reveal">
          <p className="section-num">// 02</p>
          <h2 className="section-title">Skills &amp; <em>Tools</em></h2>
          <div className="section-rule" />
        </div>
        <div className="skills-grid reveal">
          {SKILLS.map(g => (
            <div key={g.cat} className="skill-group">
              <div className="skill-cat">{g.cat}</div>
              <div className="skill-tags">
                {g.tags.map(t => <span key={t} className="skill-tag">{t}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="section-wrap">
        <div className="section-header reveal">
          <p className="section-num">// 03</p>
          <h2 className="section-title">Selected <em>Work</em></h2>
          <div className="section-rule" />
        </div>
        <div className="projects-list">
          {PROJECTS.map((p, i) => (
            <div
              key={p.num}
              className={`proj-card reveal`}
              style={{ animationDelay: `${i * 0.07}s` }}
              onClick={() => p.links[0]?.href !== "#" && window.open(p.links[0].href, "_blank")}
            >
              {p.featured && <div className="proj-featured-dot" />}
              <span className="proj-num">{p.num}</span>
              <div>
                <span className={`proj-badge ${p.badge}`}>{p.badgeText}</span>
                <h3 className="proj-title">{p.title}</h3>
                <p className="proj-desc">{p.desc}</p>
                <div className="proj-tech">
                  {p.tech.map(t => <span key={t} className="tech-pill">{t}</span>)}
                </div>
                <div className="proj-links">
                  {p.links.map(l => (
                    <a key={l.label} href={l.href} target="_blank" rel="noreferrer"
                       className="proj-link"
                       onClick={e => e.stopPropagation()}>
                      ↗ {l.label}
                    </a>
                  ))}
                </div>
              </div>
              <span className="proj-arrow">→</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience">
      <div className="section-wrap">
        <div className="section-header reveal">
          <p className="section-num">// 04</p>
          <h2 className="section-title">Experience &amp; <em>Education</em></h2>
          <div className="section-rule" />
        </div>
        <div className="exp-timeline reveal">
          <div className="exp-item">
            <div className="exp-dot" />
            <div className="exp-role">Web Developer Intern</div>
            <div className="exp-company">Devzz Tech Solutions</div>
            <div className="exp-date">JUN 2025 – AUG 2025 · REMOTE</div>
            <ul className="exp-desc">
              <li>Built and enhanced responsive web components using React.js and Tailwind CSS in a collaborative remote environment.</li>
              <li>Contributed to UI/UX improvements, ensuring cross-device compatibility and modern design standards.</li>
            </ul>
          </div>
          <div className="exp-item">
            <div className="exp-dot" style={{ background: "var(--accent2)" }} />
            <div className="exp-role">Bachelor of Science — Computer Science</div>
            <div className="exp-company">Quaid-e-Azam University, Islamabad</div>
            <div className="exp-date">2022 – 2026 · CGPA 3.7 / 4.0</div>
            <ul className="exp-desc">
              <li>Specialising in Artificial Intelligence, Computer Vision, and Software Engineering.</li>
              <li>Key coursework: Machine Learning, Deep Learning, Data Structures, Computer Networks, Database Systems.</li>
            </ul>
          </div>
        </div>

        <div style={{ marginTop: "5rem" }}>
          <p className="section-num" style={{ marginBottom: "2rem" }}>// Certifications</p>
          <div className="certs-grid reveal">
            {CERTS.map(c => (
              <div key={c.name} className="cert-card">
                <div className="cert-issuer">{c.issuer}</div>
                <div className="cert-name">{c.name}</div>
                <div className="cert-date">{c.date}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
      <div className="section-wrap">
        <div className="contact-box reveal">
          <div className="contact-availability">
            <div className="avail-dot" />
            Open to opportunities · 2026
          </div>
          <h2 className="contact-headline">
            Let's build<br/><em>something great</em>
          </h2>
          <p className="contact-sub">
            Seeking junior AI developer, ML, or frontend roles. Ready to make an impact.
          </p>
          <div className="contact-btns">
            <a href="mailto:faizashakeelchaudhary333@gmail.com" className="btn btn-gold">Send Email</a>
            <a href="https://www.linkedin.com/in/faiza-shakeel-chaudhary-1066bb318" target="_blank" rel="noreferrer" className="btn btn-ghost">LinkedIn</a>
            <a href="https://github.com/Faizachaudhary-fsc" target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
          </div>
          <p className="contact-email">faizashakeelchaudhary333@gmail.com</p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <span>© 2026 Faiza Shakeel Chaudhary</span>
      <span>Islamabad, Pakistan</span>
    </footer>
  );
}

/* ─── APP ────────────────────────────────────────────────────── */
export default function App() {
  useReveal();
  return (
    <>
      <style>{css}</style>
      <Cursor />
      <Nav />
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Contact />
      <Footer />
    </>
  );
}
