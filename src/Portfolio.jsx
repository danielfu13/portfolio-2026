// Portfolio.jsx — Full React Portfolio
// Usage: Drop into a Vite/CRA project, add Google Fonts link to index.html,
// then: import Portfolio from './Portfolio'; and render <Portfolio />

import { useState, useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────
   GLOBAL STYLES (injected once via <style>)
───────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Mono:wght@300;400;500&family=Syne:wght@400;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink:    #0d0d0d;
    --paper:  #f5f0e8;
    --cream:  #ede7d9;
    --rust:   #c0392b;
    --gold:   #b8962e;
    --muted:  #7a7265;
    --border: rgba(13,13,13,0.12);
    --serif:  'Playfair Display', Georgia, serif;
    --mono:   'DM Mono', monospace;
    --sans:   'Syne', sans-serif;
  }

  html  { scroll-behavior: smooth; font-size: 16px; }
  body  { background: var(--paper); color: var(--ink); font-family: var(--mono); overflow-x: hidden; cursor: none; }

  /* noise grain */
  body::before {
    content: '';
    position: fixed; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    pointer-events: none; z-index: 9000; opacity: .5;
  }

  /* ── Cursor ── */
  #pf-cursor {
    position: fixed; width: 12px; height: 12px;
    background: var(--rust); border-radius: 50%;
    pointer-events: none; z-index: 9999;
    transform: translate(-50%, -50%);
    transition: width .2s, height .2s, background .2s;
    mix-blend-mode: multiply;
  }
  #pf-cursor-ring {
    position: fixed; width: 40px; height: 40px;
    border: 1.5px solid var(--rust); border-radius: 50%;
    pointer-events: none; z-index: 9998;
    transform: translate(-50%, -50%);
    transition: width .3s, height .3s, opacity .3s;
    opacity: .5;
  }

  /* ── Nav ── */
  .pf-nav {
    position: fixed; top: 0; left: 0; right: 0;
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.4rem 4rem; z-index: 100;
    transition: border-color .3s, background .3s;
  }
  .pf-nav.scrolled {
    background: rgba(245,240,232,.93);
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(12px);
  }
  .pf-nav-logo {
    font-family: var(--serif); font-size: 1.4rem; font-weight: 900;
    letter-spacing: -.03em; color: var(--ink); text-decoration: none; cursor: none;
  }
  .pf-nav-logo span { color: var(--rust); font-style: italic; }
  .pf-nav-links { display: flex; gap: 2.5rem; list-style: none; }
  .pf-nav-links a {
    font-family: var(--mono); font-size: .72rem; letter-spacing: .12em;
    text-transform: uppercase; color: var(--muted); text-decoration: none;
    position: relative; transition: color .2s; cursor: none;
  }
  .pf-nav-links a::after {
    content: ''; position: absolute; bottom: -3px; left: 0; right: 0;
    height: 1px; background: var(--rust); transform: scaleX(0); transition: transform .25s;
  }
  .pf-nav-links a:hover { color: var(--ink); }
  .pf-nav-links a:hover::after { transform: scaleX(1); }

  /* ── Shared section ── */
  .pf-section { min-height: 100vh; padding: 120px 4rem 80px; position: relative; }

  /* ── Shared btn ── */
  .pf-btn {
    font-family: var(--mono); font-size: .72rem; letter-spacing: .1em;
    text-transform: uppercase; text-decoration: none;
    padding: .95rem 2rem; border: 1.5px solid var(--ink);
    color: var(--ink); transition: color .3s;
    position: relative; overflow: hidden; cursor: none;
    background: transparent; display: inline-flex; align-items: center;
  }
  .pf-btn span { position: relative; z-index: 1; }
  .pf-btn::before {
    content: ''; position: absolute; inset: 0;
    background: var(--ink); transform: translateX(-101%); transition: transform .3s ease;
  }
  .pf-btn:hover { color: var(--paper); }
  .pf-btn:hover::before { transform: translateX(0); }
  .pf-btn-solid { background: var(--ink); color: var(--paper); }
  .pf-btn-solid::before { background: var(--rust); }

  /* ── Section label ── */
  .pf-sec-label {
    font-family: var(--mono); font-size: .66rem; letter-spacing: .22em;
    text-transform: uppercase; color: var(--rust); margin-bottom: .8rem;
    display: flex; align-items: center; gap: .8rem;
  }
  .pf-sec-label::before { content: ''; display: block; width: 26px; height: 1px; background: var(--rust); }

  /* ── Section title ── */
  .pf-sec-title {
    font-family: var(--serif); font-weight: 900;
    font-size: clamp(2.2rem, 3.5vw, 3.2rem);
    line-height: 1.05; letter-spacing: -.03em; margin-bottom: 1.8rem;
  }
  .pf-sec-title em { font-style: italic; color: var(--rust); }

  /* ── Reveal animation ── */
  .pf-reveal {
    opacity: 0; transform: translateY(30px);
    transition: opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1);
  }
  .pf-reveal.visible { opacity: 1; transform: translateY(0); }
  .pf-d1 { transition-delay: .1s; }
  .pf-d2 { transition-delay: .2s; }
  .pf-d3 { transition-delay: .3s; }
  .pf-d4 { transition-delay: .4s; }

  /* ── HOME ── */
  #home { display: flex; align-items: center; padding: 0; overflow: hidden; }
  .pf-home-grid {
    display: grid; grid-template-columns: 1fr 1fr;
    width: 100%; min-height: 100vh; align-items: center;
  }
  .pf-home-left {
    padding: 8rem 4rem;
    display: flex; flex-direction: column; gap: 2rem;
  }
  .pf-eyebrow {
    font-family: var(--mono); font-size: .7rem; letter-spacing: .2em;
    text-transform: uppercase; color: var(--rust);
    display: flex; align-items: center; gap: 1rem;
    animation: pfFadeUp .9s .2s both;
  }
  .pf-eyebrow::before { content: ''; display: block; width: 40px; height: 1px; background: var(--rust); }
  .pf-headline {
    font-family: var(--serif); font-weight: 900;
    font-size: clamp(3rem, 5.5vw, 5rem); line-height: 1.0; letter-spacing: -.03em;
    animation: pfFadeUp .9s .4s both;
  }
  .pf-headline em { font-style: italic; color: var(--rust); }
  .pf-sub {
    font-family: var(--mono); font-size: .88rem; line-height: 1.85;
    color: var(--muted); max-width: 420px;
    animation: pfFadeUp .9s .6s both;
  }
  .pf-home-cta { display: flex; gap: 1.2rem; flex-wrap: wrap; animation: pfFadeUp .9s .8s both; }
  .pf-home-right {
    background: var(--ink); height: 100vh;
    display: flex; align-items: center; justify-content: center;
    position: relative; overflow: hidden;
    animation: pfFadeIn 1.2s .3s both;
  }
  .pf-portrait {
    width: 360px; height: 460px;
    background: linear-gradient(145deg,#2a2a2a,#1a1a1a);
    position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }
  .pf-portrait-initials {
    font-family: var(--serif); font-size: 8rem; font-weight: 900;
    color: rgba(255,255,255,.06); user-select: none; letter-spacing: -.05em;
  }
  .pf-portrait-border { position: absolute; inset: 14px; border: 1px solid rgba(255,255,255,.07); }
  .pf-portrait-tag {
    position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%);
    font-family: var(--mono); font-size: .62rem; letter-spacing: .2em;
    text-transform: uppercase; color: rgba(255,255,255,.22); white-space: nowrap;
  }
  .pf-deco-line { position: absolute; top: 50%; right: -50px; width: 100px; height: 1px; background: var(--rust); }
  .pf-yr {
    position: absolute; top: 2rem; right: 1.5rem;
    font-family: var(--mono); font-size: .62rem;
    color: rgba(255,255,255,.18); letter-spacing: .1em;
    writing-mode: vertical-rl;
  }
  .pf-scroll-hint {
    position: absolute; bottom: 3rem; left: 4rem;
    font-family: var(--mono); font-size: .62rem; letter-spacing: .15em;
    text-transform: uppercase; color: var(--muted);
    display: flex; align-items: center; gap: .8rem;
    animation: pfFadeIn 1s 1.2s both;
  }
  .pf-scroll-line { width: 40px; height: 1px; background: var(--muted); animation: pfLineAnim 2s ease infinite alternate; }

  @keyframes pfLineAnim { from { width: 20px; } to { width: 60px; } }
  @keyframes pfFadeUp   { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pfFadeIn   { from { opacity: 0; } to { opacity: 1; } }

  /* ── ABOUT ── */
  #about { background: var(--cream); border-top: 1px solid var(--border); }
  .pf-about-inner {
    display: grid; grid-template-columns: 1fr 1.6fr;
    gap: 6rem; align-items: start; max-width: 1200px; margin: 0 auto;
  }
  .pf-about-left { position: sticky; top: 130px; }
  .pf-about-avatar {
    width: 100%; aspect-ratio: 3/4; background: var(--ink);
    margin-top: 1.5rem; position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }
  .pf-avatar-mono {
    font-family: var(--serif); font-size: 8rem; font-weight: 900;
    color: rgba(255,255,255,.05); user-select: none;
  }
  .pf-avatar-bdr { position: absolute; inset: 12px; border: 1px solid rgba(255,255,255,.07); }
  .pf-stats-grid {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 1px; margin-top: 1px; background: var(--border);
  }
  .pf-stat { background: var(--cream); padding: 1.1rem; }
  .pf-stat-num { font-family: var(--serif); font-size: 2rem; font-weight: 700; color: var(--rust); letter-spacing: -.03em; }
  .pf-stat-lbl { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
  .pf-about-text p { font-family: var(--mono); font-size: .86rem; line-height: 1.9; color: var(--muted); margin-bottom: 1.4rem; }
  .pf-about-text p strong { color: var(--ink); font-weight: 500; }
  .pf-values-grid {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 1px; background: var(--border); margin: 2rem 0;
    border: 1px solid var(--border);
  }
  .pf-value-item { background: var(--cream); padding: 1.4rem; transition: background .2s; cursor: none; }
  .pf-value-item:hover { background: var(--paper); }
  .pf-v-num  { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; color: var(--rust); margin-bottom: .4rem; }
  .pf-v-title { font-family: var(--serif); font-size: 1.05rem; font-weight: 700; margin-bottom: .3rem; }
  .pf-v-desc  { font-family: var(--mono); font-size: .73rem; line-height: 1.7; color: var(--muted); }

  /* ── PROJECTS ── */
  #projects { background: var(--paper); }
  .pf-proj-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    max-width: 1200px; margin: 0 auto 3rem;
  }
  .pf-proj-grid {
    display: grid; grid-template-columns: repeat(3,1fr);
    gap: 1px; background: var(--border); border: 1px solid var(--border);
    max-width: 1200px; margin: 0 auto;
  }
  .pf-proj-card {
    background: var(--paper); padding: 2.4rem;
    position: relative; overflow: hidden; transition: background .3s;
    display: flex; flex-direction: column; gap: .9rem; cursor: none;
  }
  .pf-proj-card::after {
    content: ''; position: absolute; bottom: 0; left: 0; right: 0;
    height: 3px; background: var(--rust);
    transform: scaleX(0); transform-origin: left; transition: transform .35s;
  }
  .pf-proj-card:hover { background: var(--cream); }
  .pf-proj-card:hover::after { transform: scaleX(1); }
  .pf-proj-card.featured { grid-column: span 2; }
  .pf-proj-card:hover .pf-thumb-shape { transform: rotate(90deg) scale(1.2); }
  .pf-proj-num  { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; color: var(--muted); }
  .pf-proj-thumb { width: 100%; aspect-ratio: 16/9; background: var(--ink); position: relative; overflow: hidden; }
  .pf-proj-card.featured .pf-proj-thumb { aspect-ratio: 21/9; }
  .pf-thumb-inner { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
  .pf-thumb-shape { border: 1px solid rgba(255,255,255,.1); transform: rotate(45deg); transition: transform .5s; }
  .pf-thumb-acc  { position: absolute; bottom: 0; left: 0; height: 3px; }
  .pf-tags       { display: flex; flex-wrap: wrap; gap: .35rem; }
  .pf-tag {
    font-family: var(--mono); font-size: .6rem; letter-spacing: .1em; text-transform: uppercase;
    padding: .28rem .65rem; border: 1px solid var(--border); color: var(--muted);
  }
  .pf-proj-name  { font-family: var(--serif); font-size: 1.2rem; font-weight: 700; letter-spacing: -.02em; line-height: 1.2; }
  .pf-proj-desc  { font-family: var(--mono); font-size: .76rem; line-height: 1.8; color: var(--muted); flex: 1; }
  .pf-proj-link  {
    font-family: var(--mono); font-size: .68rem; letter-spacing: .12em; text-transform: uppercase;
    color: var(--rust); text-decoration: none; display: flex; align-items: center;
    gap: .5rem; transition: gap .2s; cursor: none;
  }
  .pf-proj-link:hover { gap: 1rem; }

  /* ── SKILLS ── */
  #skills { background: var(--ink); color: var(--paper); }
  #skills .pf-sec-label { color: var(--rust); }
  #skills .pf-sec-label::before { background: var(--rust); }
  #skills .pf-sec-title { color: var(--paper); }
  #skills .pf-sec-title em { color: var(--rust); }
  .pf-skills-layout {
    display: grid; grid-template-columns: 1fr 2fr;
    gap: 6rem; max-width: 1200px; margin: 0 auto; align-items: start;
  }
  .pf-skills-intro p { font-family: var(--mono); font-size: .83rem; line-height: 1.9; color: rgba(245,240,232,.45); margin-top: 1.5rem; }
  .pf-skills-cats { display: flex; flex-direction: column; gap: 2.8rem; }
  .pf-skill-cat-title {
    font-family: var(--mono); font-size: .63rem; letter-spacing: .2em; text-transform: uppercase;
    color: var(--rust); margin-bottom: 1.3rem;
    padding-bottom: .7rem; border-bottom: 1px solid rgba(255,255,255,.07);
  }
  .pf-skill-list  { display: flex; flex-direction: column; gap: .9rem; }
  .pf-skill-item  { display: flex; flex-direction: column; gap: .35rem; }
  .pf-skill-meta  { display: flex; justify-content: space-between; align-items: baseline; }
  .pf-skill-name  { font-family: var(--serif); font-size: .95rem; color: var(--paper); }
  .pf-skill-pct   { font-family: var(--mono); font-size: .62rem; color: rgba(245,240,232,.3); letter-spacing: .1em; }
  .pf-skill-bar   { height: 2px; background: rgba(255,255,255,.07); position: relative; overflow: hidden; }
  .pf-skill-fill  { position: absolute; top: 0; left: 0; bottom: 0; background: var(--rust); width: 0; transition: width 1.2s cubic-bezier(.22,1,.36,1); }
  .pf-tools-grid {
    display: grid; grid-template-columns: repeat(4,1fr);
    gap: 1px; background: rgba(255,255,255,.06);
    border: 1px solid rgba(255,255,255,.06); margin-top: 1rem;
  }
  .pf-tool-item  { background: var(--ink); padding: 1.1rem; text-align: center; transition: background .2s; cursor: none; }
  .pf-tool-item:hover { background: rgba(255,255,255,.04); }
  .pf-tool-icon  { font-size: 1.4rem; margin-bottom: .4rem; display: block; }
  .pf-tool-name  { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; text-transform: uppercase; color: rgba(245,240,232,.35); }

  /* ── CONTACT ── */
  #contact { background: var(--cream); border-top: 1px solid var(--border); }
  .pf-contact-inner {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 6rem; max-width: 1200px; margin: 0 auto; align-items: start;
  }
  .pf-contact-tagline { font-family: var(--mono); font-size: .84rem; line-height: 1.9; color: var(--muted); margin-bottom: 2.5rem; }
  .pf-contact-methods { display: flex; flex-direction: column; }
  .pf-cmethod {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.3rem 0; border-bottom: 1px solid var(--border);
    text-decoration: none; color: var(--ink); transition: padding-left .2s; cursor: none;
  }
  .pf-cmethod:hover { padding-left: .8rem; }
  .pf-m-label { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); margin-bottom: .2rem; }
  .pf-m-value { font-family: var(--serif); font-size: .95rem; font-weight: 700; }
  .pf-m-arrow { font-size: 1rem; color: var(--rust); transition: transform .2s; display: inline-block; }
  .pf-cmethod:hover .pf-m-arrow { transform: translate(5px,-5px); }
  .pf-form { display: flex; flex-direction: column; gap: 1.3rem; }
  .pf-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  .pf-form-field { display: flex; flex-direction: column; gap: .45rem; }
  .pf-form-field label { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); }
  .pf-form-field input,
  .pf-form-field textarea {
    background: var(--paper); border: 1px solid var(--border);
    padding: .85rem 1rem; font-family: var(--mono); font-size: .83rem;
    color: var(--ink); outline: none; resize: none; transition: border-color .2s;
  }
  .pf-form-field input:focus,
  .pf-form-field textarea:focus { border-color: var(--rust); }
  .pf-form-field textarea { min-height: 130px; }
  .pf-form-btn {
    font-family: var(--mono); font-size: .72rem; letter-spacing: .12em;
    text-transform: uppercase; background: var(--ink); color: var(--paper);
    border: none; padding: 1rem 2rem; cursor: none;
    position: relative; overflow: hidden; transition: color .3s; align-self: flex-start;
  }
  .pf-form-btn::before {
    content: ''; position: absolute; inset: 0;
    background: var(--rust); transform: translateX(-101%); transition: transform .3s;
  }
  .pf-form-btn span { position: relative; z-index: 1; }
  .pf-form-btn:hover::before { transform: translateX(0); }

  /* ── FOOTER ── */
  .pf-footer {
    background: var(--ink); color: var(--paper);
    padding: 2.2rem 4rem; display: flex; align-items: center;
    justify-content: space-between; border-top: 1px solid rgba(255,255,255,.06);
  }
  .pf-f-logo { font-family: var(--serif); font-size: 1.1rem; font-weight: 900; letter-spacing: -.03em; }
  .pf-f-logo span { color: var(--rust); font-style: italic; }
  .pf-f-copy { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; color: rgba(245,240,232,.28); }
  .pf-f-socials { display: flex; gap: 1.5rem; }
  .pf-f-socials a {
    font-family: var(--mono); font-size: .62rem; letter-spacing: .12em;
    text-transform: uppercase; color: rgba(245,240,232,.32);
    text-decoration: none; transition: color .2s; cursor: none;
  }
  .pf-f-socials a:hover { color: var(--rust); }

  /* ── Responsive ── */
  @media (max-width: 900px) {
    .pf-nav               { padding: 1.1rem 1.5rem; }
    .pf-nav-links         { gap: 1.5rem; }
    .pf-nav-links a       { font-size: .65rem; }
    .pf-section           { padding: 90px 1.5rem 60px; }
    .pf-home-grid         { grid-template-columns: 1fr; }
    .pf-home-right        { display: none; }
    .pf-home-left         { padding: 6rem 1.5rem 3rem; }
    .pf-about-inner,
    .pf-skills-layout,
    .pf-contact-inner     { grid-template-columns: 1fr; gap: 2.5rem; }
    .pf-about-left        { position: static; }
    .pf-proj-grid         { grid-template-columns: 1fr; }
    .pf-proj-card.featured{ grid-column: span 1; }
    .pf-form-row          { grid-template-columns: 1fr; }
    .pf-footer            { flex-direction: column; gap: 1rem; text-align: center; }
  }
`;

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const STATS = [
  { num: "5+", lbl: "Years exp." },
  { num: "40+", lbl: "Projects" },
  { num: "18", lbl: "Clients" },
  { num: "3", lbl: "Awards" },
];

const VALUES = [
  { n: "01", title: "Clarity first",    desc: "Clean code, clear thinking, honest communication with every client." },
  { n: "02", title: "Detail obsessed",  desc: "Craft lives in the details others overlook — micro-interactions, spacing, edge cases." },
  { n: "03", title: "Always shipping",  desc: "Perfect is the enemy of good. I move quickly and iterate in the open." },
  { n: "04", title: "Human-centred",    desc: "Technology is a tool. People and their problems are always the focus." },
];

const PROJECTS = [
  {
    num: "01 — Featured", featured: true,
    name: "Vesper — SaaS Platform",
    tags: ["React", "Node.js", "PostgreSQL", "Stripe"],
    desc: "A full-stack subscription management platform for indie creators. Handles billing, analytics, and subscriber communication in a single elegant interface.",
    link: "Case Study", accent: "#c0392b", accentW: "40%",
  },
  {
    num: "02",
    name: "Folio Magazine",
    tags: ["Next.js", "Sanity CMS"],
    desc: "Editorial website for a design publication. Headless CMS architecture with dynamic layouts and custom typography system.",
    link: "View Live", accent: "#b8962e", accentW: "60%",
  },
  {
    num: "03",
    name: "Tract — Habit Tracker",
    tags: ["React Native", "Firebase"],
    desc: "Cross-platform mobile app for building streaks and tracking personal growth metrics with rich data visualisations.",
    link: "App Store", accent: "#c0392b", accentW: "30%", round: true,
  },
  {
    num: "04",
    name: "Prism — 3D Configurator",
    tags: ["Three.js", "WebGL"],
    desc: "Interactive product configurator for a furniture brand. Real-time material and colour switching with AR preview.",
    link: "View Live", accent: "#2a5cff", accentW: "50%",
  },
  {
    num: "05",
    name: "Aurae — AI Writing Tool",
    tags: ["Python", "FastAPI", "ML"],
    desc: "LLM-powered writing assistant with a custom tone analyser and content brief generator. Integrated with popular CMS platforms.",
    link: "Case Study", accent: "#b8962e", accentW: "80%",
  },
];

const SKILL_CATS = [
  {
    title: "Frontend",
    skills: [
      { name: "React / Next.js", pct: 95 },
      { name: "TypeScript",      pct: 90 },
      { name: "CSS / Animation", pct: 92 },
      { name: "Three.js / WebGL",pct: 70 },
    ],
  },
  {
    title: "Backend",
    skills: [
      { name: "Node.js / Express",    pct: 88 },
      { name: "Python / FastAPI",     pct: 78 },
      { name: "PostgreSQL / Prisma",  pct: 85 },
      { name: "GraphQL",              pct: 75 },
    ],
  },
  {
    title: "Design & Other",
    skills: [
      { name: "Figma / Prototyping", pct: 86 },
      { name: "Docker / CI/CD",      pct: 72 },
    ],
  },
];

const TOOLS = [
  { icon: "⚛️", name: "React"    },
  { icon: "▲",  name: "Next.js"  },
  { icon: "🎨", name: "Figma"    },
  { icon: "🐘", name: "Postgres" },
  { icon: "🐳", name: "Docker"   },
  { icon: "🌐", name: "WebGL"    },
  { icon: "🔥", name: "Firebase" },
  { icon: "☁️", name: "AWS"      },
];

const CONTACT_METHODS = [
  { lbl: "Email",       val: "hello@alexmercer.dev",        href: "mailto:hello@alexmercer.dev" },
  { lbl: "LinkedIn",    val: "linkedin.com/in/alexmercer",  href: "#" },
  { lbl: "GitHub",      val: "github.com/alexmercer",       href: "#" },
  { lbl: "Twitter / X", val: "@alexmercerdev",              href: "#" },
];

/* ─────────────────────────────────────────
   HOOKS
───────────────────────────────────────── */
/** Attach IntersectionObserver to every .pf-reveal inside a container */
function useReveal(containerRef) {
  useEffect(() => {
    const root = containerRef?.current ?? document;
    const els = root.querySelectorAll(".pf-reveal");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  });
}

/* ─────────────────────────────────────────
   COMPONENTS
───────────────────────────────────────── */

// ── Custom Cursor ────────────────────────
function Cursor() {
  useEffect(() => {
    const cur  = document.getElementById("pf-cursor");
    const ring = document.getElementById("pf-cursor-ring");
    if (!cur || !ring) return;
    let mx = 0, my = 0, rx = 0, ry = 0;
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      cur.style.left = mx + "px"; cur.style.top = my + "px";
    };
    document.addEventListener("mousemove", onMove);
    let rafId;
    const tick = () => {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      rafId = requestAnimationFrame(tick);
    };
    tick();
    const big = () => {
      cur.style.width = "6px"; cur.style.height = "6px";
      ring.style.width = "60px"; ring.style.height = "60px"; ring.style.opacity = "1";
    };
    const small = () => {
      cur.style.width = "12px"; cur.style.height = "12px";
      ring.style.width = "40px"; ring.style.height = "40px"; ring.style.opacity = ".5";
    };
    const targets = document.querySelectorAll("a,button,.pf-proj-card,.pf-tool-item,.pf-value-item,.pf-cmethod");
    targets.forEach((el) => { el.addEventListener("mouseenter", big); el.addEventListener("mouseleave", small); });
    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);
  return (
    <>
      <div id="pf-cursor" />
      <div id="pf-cursor-ring" />
    </>
  );
}

// ── Nav ──────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handle);
    return () => window.removeEventListener("scroll", handle);
  }, []);
  const links = ["home", "about", "projects", "skills", "contact"];
  return (
    <nav className={`pf-nav${scrolled ? " scrolled" : ""}`}>
      <a href="#home" className="pf-nav-logo">Alex<span>.</span></a>
      <ul className="pf-nav-links">
        {links.map((l) => (
          <li key={l}>
            <a href={`#${l}`}>{l.charAt(0).toUpperCase() + l.slice(1)}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ── Home ─────────────────────────────────
function Home() {
  return (
    <section id="home">
      <div className="pf-home-grid">
        <div className="pf-home-left">
          <div className="pf-eyebrow">Available for work</div>
          <h1 className="pf-headline">
            Design<br />meets<br /><em>function.</em>
          </h1>
          <p className="pf-sub">
            I'm Alex Mercer — a full-stack developer &amp; creative technologist crafting digital
            experiences that are both beautiful and purposeful.
          </p>
          <div className="pf-home-cta">
            <a href="#projects" className="pf-btn pf-btn-solid"><span>View Work</span></a>
            <a href="#contact"  className="pf-btn"><span>Let's Talk</span></a>
          </div>
        </div>
        <div className="pf-home-right">
          <div className="pf-portrait">
            <div className="pf-portrait-initials">AM</div>
            <div className="pf-portrait-border" />
            <div className="pf-portrait-tag">Full-Stack Developer</div>
          </div>
          <div className="pf-deco-line" />
          <div className="pf-yr">© 2026</div>
        </div>
      </div>
      <div className="pf-scroll-hint">
        <div className="pf-scroll-line" />
        Scroll to explore
      </div>
    </section>
  );
}

// ── About ────────────────────────────────
function About() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="about" className="pf-section" ref={ref}>
      <div className="pf-about-inner">
        {/* LEFT */}
        <div className="pf-about-left">
          <div className="pf-sec-label pf-reveal">About me</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">
            Crafting<br /><em>stories</em><br />in code.
          </h2>
          <div className="pf-about-avatar pf-reveal pf-d2">
            <div className="pf-avatar-mono">AM</div>
            <div className="pf-avatar-bdr" />
          </div>
          <div className="pf-stats-grid">
            {STATS.map((s, i) => (
              <div key={i} className={`pf-stat pf-reveal pf-d${i + 1}`}>
                <div className="pf-stat-num">{s.num}</div>
                <div className="pf-stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div className="pf-about-text">
          <div className="pf-sec-label pf-reveal" style={{ marginTop: "80px" }}>Who I am</div>
          <p className="pf-reveal pf-d1">
            I'm a <strong>full-stack developer</strong> based in Toronto with a deep passion for the
            intersection of design and technology. I believe the best digital products emerge when both
            disciplines are treated with equal respect and rigor.
          </p>
          <p className="pf-reveal pf-d2">
            My work spans <strong>web applications, interactive experiences, and design systems</strong>.
            I specialise in React ecosystems, Node.js backends, and crafting interfaces that feel
            considered at every pixel.
          </p>
          <p className="pf-reveal pf-d3">
            Before going independent, I spent three years at a product studio building for startups in
            fintech, health, and e-commerce. That breadth taught me to <strong>think in systems</strong>
            {" "}— designing components that scale, architectures that endure.
          </p>
          <div className="pf-values-grid pf-reveal pf-d2">
            {VALUES.map((v, i) => (
              <div key={i} className="pf-value-item">
                <div className="pf-v-num">{v.n}</div>
                <div className="pf-v-title">{v.title}</div>
                <div className="pf-v-desc">{v.desc}</div>
              </div>
            ))}
          </div>
          <a href="#contact" className="pf-btn pf-reveal pf-d3"><span>Work with me</span></a>
        </div>
      </div>
    </section>
  );
}

// ── Projects ─────────────────────────────
function Projects() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="projects" className="pf-section" ref={ref}>
      <div className="pf-proj-header">
        <div>
          <div className="pf-sec-label pf-reveal">Selected work</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">Things<br />I've <em>built.</em></h2>
        </div>
        <a href="#" className="pf-btn pf-reveal" style={{ alignSelf: "flex-end" }}><span>All Projects</span></a>
      </div>
      <div className="pf-proj-grid">
        {PROJECTS.map((p, i) => (
          <div
            key={i}
            className={`pf-proj-card pf-reveal pf-d${(i % 4) + 1}${p.featured ? " featured" : ""}`}
          >
            <div className="pf-proj-num">{p.num}</div>
            <div className="pf-proj-thumb">
              <div className="pf-thumb-inner">
                <div
                  className="pf-thumb-shape"
                  style={{
                    width:  p.featured ? "90px" : "65px",
                    height: p.featured ? "90px" : "65px",
                    borderRadius: p.round ? "50%" : undefined,
                  }}
                />
              </div>
              <div className="pf-thumb-acc" style={{ width: p.accentW, background: p.accent }} />
            </div>
            <div className="pf-tags">
              {p.tags.map((t, j) => <span key={j} className="pf-tag">{t}</span>)}
            </div>
            <div className="pf-proj-name">{p.name}</div>
            <div className="pf-proj-desc">{p.desc}</div>
            <a href="#" className="pf-proj-link">{p.link} →</a>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── SkillBar ─────────────────────────────
function SkillBar({ pct }) {
  const barRef = useRef(null);
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setAnimated(true); },
      { threshold: 0.4 }
    );
    if (barRef.current) obs.observe(barRef.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="pf-skill-bar" ref={barRef}>
      <div className="pf-skill-fill" style={{ width: animated ? `${pct}%` : "0" }} />
    </div>
  );
}

// ── Skills ───────────────────────────────
function Skills() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="skills" className="pf-section" ref={ref}>
      <div className="pf-skills-layout">
        {/* LEFT */}
        <div className="pf-skills-intro">
          <div className="pf-sec-label pf-reveal">Expertise</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">
            What I<br />bring to<br />the <em>table.</em>
          </h2>
          <p className="pf-reveal pf-d2">
            Five years of focused practice across the full stack — from Figma frames to database
            schemas. I work best at the seam between design and engineering.
          </p>
        </div>

        {/* RIGHT */}
        <div className="pf-skills-cats">
          {SKILL_CATS.map((cat, i) => (
            <div key={i} className={`pf-reveal pf-d${i + 1}`}>
              <div className="pf-skill-cat-title">{cat.title}</div>
              <div className="pf-skill-list">
                {cat.skills.map((s, j) => (
                  <div key={j} className="pf-skill-item">
                    <div className="pf-skill-meta">
                      <span className="pf-skill-name">{s.name}</span>
                      <span className="pf-skill-pct">{s.pct}%</span>
                    </div>
                    <SkillBar pct={s.pct} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="pf-tools-grid pf-reveal pf-d4">
            {TOOLS.map((t, i) => (
              <div key={i} className="pf-tool-item">
                <span className="pf-tool-icon">{t.icon}</span>
                <div className="pf-tool-name">{t.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Contact ──────────────────────────────
function Contact() {
  const ref = useRef(null);
  useReveal(ref);
  const [sent, setSent] = useState(false);
  const handleSend = useCallback(() => {
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  }, []);

  return (
    <section id="contact" className="pf-section" ref={ref}>
      <div className="pf-contact-inner">
        {/* LEFT */}
        <div>
          <div className="pf-sec-label pf-reveal">Get in touch</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">
            Let's build<br />something<br /><em>together.</em>
          </h2>
          <p className="pf-contact-tagline pf-reveal pf-d2">
            Open to freelance projects, full-time roles, and interesting collaborations.
            If you have an idea, I want to hear it.
          </p>
          <div className="pf-contact-methods pf-reveal pf-d3">
            {CONTACT_METHODS.map((m, i) => (
              <a key={i} href={m.href} className="pf-cmethod">
                <div>
                  <div className="pf-m-label">{m.lbl}</div>
                  <div className="pf-m-value">{m.val}</div>
                </div>
                <span className="pf-m-arrow">↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* RIGHT — Form */}
        <div className="pf-form pf-reveal pf-d2">
          <div className="pf-form-row">
            <div className="pf-form-field">
              <label>First Name</label>
              <input type="text" placeholder="Jane" />
            </div>
            <div className="pf-form-field">
              <label>Last Name</label>
              <input type="text" placeholder="Doe" />
            </div>
          </div>
          <div className="pf-form-field">
            <label>Email</label>
            <input type="email" placeholder="jane@company.com" />
          </div>
          <div className="pf-form-field">
            <label>Subject</label>
            <input type="text" placeholder="Project Inquiry" />
          </div>
          <div className="pf-form-field">
            <label>Message</label>
            <textarea placeholder="Tell me about your project, timeline, and budget…" />
          </div>
          <button
            className="pf-form-btn"
            onClick={handleSend}
            style={sent ? { background: "var(--rust)" } : {}}
          >
            <span>{sent ? "Message Sent ✓" : "Send Message →"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

// ── Footer ───────────────────────────────
function Footer() {
  return (
    <footer className="pf-footer">
      <div className="pf-f-logo">Alex<span>.</span></div>
      <div className="pf-f-copy">© 2026 Alex Mercer — All rights reserved</div>
      <div className="pf-f-socials">
        {["Twitter", "GitHub", "LinkedIn", "Dribbble"].map((s) => (
          <a key={s} href="#">{s}</a>
        ))}
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────
   ROOT COMPONENT
───────────────────────────────────────── */
export default function Portfolio() {
  // Inject global styles once
  useEffect(() => {
    const id = "pf-global-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => document.getElementById(id)?.remove();
  }, []);

  return (
    <>
      <Cursor />
      <Nav />
      <Home />
      <About />
      <Projects />
      <Skills />
      <Contact />
      <Footer />
    </>
  );
}