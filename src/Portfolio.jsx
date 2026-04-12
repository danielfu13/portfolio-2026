import { useState, useEffect, useRef, useCallback } from "react";

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Mono:wght@300;400;500&family=Syne:wght@400;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ink:    #0a1628;
    --paper:  #eef3fa;
    --cream:  #dde8f5;
    --blue:   #1a6fc4;
    --lblue:  #3b9edd;
    --muted:  #5a7a9a;
    --border: rgba(10,22,40,0.14);
    --serif:  'Playfair Display', Georgia, serif;
    --mono:   'DM Mono', monospace;
    --sans:   'Syne', sans-serif;
  }
  html { scroll-behavior: smooth; font-size: 16px; }
  body { background: var(--paper); color: var(--ink); font-family: var(--mono); overflow-x: hidden; cursor: none; }
  body::before {
    content: ''; position: fixed; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
    pointer-events: none; z-index: 9000; opacity: .5;
  }

  #pf-cursor { position: fixed; width: 12px; height: 12px; background: var(--blue); border-radius: 50%; pointer-events: none; z-index: 9999; transform: translate(-50%,-50%); transition: width .2s, height .2s; mix-blend-mode: multiply; }
  #pf-cursor-ring { position: fixed; width: 40px; height: 40px; border: 1.5px solid var(--blue); border-radius: 50%; pointer-events: none; z-index: 9998; transform: translate(-50%,-50%); transition: width .3s, height .3s, opacity .3s; opacity: .5; }

  /* NAV */
  .pf-nav { position: fixed; top: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; padding: 1.4rem 4rem; z-index: 100; transition: border-color .3s, background .3s; }
  .pf-nav.scrolled { background: rgba(238,243,250,.93); border-bottom: 1px solid var(--border); backdrop-filter: blur(12px); }
  .pf-nav-logo { font-family: var(--serif); font-size: 1.4rem; font-weight: 900; letter-spacing: -.03em; color: var(--ink); text-decoration: none; cursor: none; }
  .pf-nav-logo span { color: var(--blue); font-style: italic; }
  .pf-nav-links { display: flex; gap: 2.5rem; list-style: none; }
  .pf-nav-links a { font-family: var(--mono); font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); text-decoration: none; position: relative; transition: color .2s; cursor: none; }
  .pf-nav-links a::after { content: ''; position: absolute; bottom: -3px; left: 0; right: 0; height: 1px; background: var(--blue); transform: scaleX(0); transition: transform .25s; }
  .pf-nav-links a:hover { color: var(--ink); }
  .pf-nav-links a:hover::after { transform: scaleX(1); }

  .pf-section { min-height: 100vh; padding: 120px 4rem 80px; position: relative; }

  /* BUTTON */
  .pf-btn { font-family: var(--mono); font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; text-decoration: none; padding: .95rem 2rem; border: 1.5px solid var(--ink); color: var(--ink); transition: color .3s; position: relative; overflow: hidden; cursor: none; background: transparent; display: inline-flex; align-items: center; }
  .pf-btn span { position: relative; z-index: 1; }
  .pf-btn::before { content: ''; position: absolute; inset: 0; background: var(--ink); transform: translateX(-101%); transition: transform .3s ease; }
  .pf-btn:hover { color: var(--paper); }
  .pf-btn:hover::before { transform: translateX(0); }
  .pf-btn-solid { background: var(--ink); color: var(--paper); }
  .pf-btn-solid::before { background: var(--blue); }

  /* LABELS */
  .pf-sec-label { font-family: var(--mono); font-size: .66rem; letter-spacing: .22em; text-transform: uppercase; color: var(--blue); margin-bottom: .8rem; display: flex; align-items: center; gap: .8rem; }
  .pf-sec-label::before { content: ''; display: block; width: 26px; height: 1px; background: var(--blue); }
  .pf-sec-title { font-family: var(--serif); font-weight: 900; font-size: clamp(2.2rem,3.5vw,3.2rem); line-height: 1.05; letter-spacing: -.03em; margin-bottom: 1.8rem; }
  .pf-sec-title em { font-style: italic; color: var(--blue); }

  /* REVEAL */
  .pf-reveal { opacity: 0; transform: translateY(30px); transition: opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1); }
  .pf-reveal.visible { opacity: 1; transform: translateY(0); }
  .pf-d1{transition-delay:.1s} .pf-d2{transition-delay:.2s} .pf-d3{transition-delay:.3s} .pf-d4{transition-delay:.4s}

  /* HOME */
  #home { display: flex; align-items: center; padding: 0; overflow: hidden; }
  .pf-home-grid { display: grid; grid-template-columns: 1fr 1fr; width: 100%; min-height: 100vh; align-items: center; }
  .pf-home-left { padding: 8rem 4rem; display: flex; flex-direction: column; gap: 2rem; }
  .pf-eyebrow { font-family: var(--mono); font-size: .7rem; letter-spacing: .2em; text-transform: uppercase; color: var(--blue); display: flex; align-items: center; gap: 1rem; animation: pfFadeUp .9s .2s both; }
  .pf-eyebrow::before { content: ''; display: block; width: 40px; height: 1px; background: var(--blue); }
  .pf-headline { font-family: var(--serif); font-weight: 900; font-size: clamp(3rem,5.5vw,5rem); line-height: 1.0; letter-spacing: -.03em; animation: pfFadeUp .9s .4s both; }
  .pf-headline em { font-style: italic; color: var(--blue); }
  .pf-sub { font-family: var(--mono); font-size: .88rem; line-height: 1.85; color: var(--muted); max-width: 440px; animation: pfFadeUp .9s .6s both; }
  .pf-home-cta { display: flex; gap: 1.2rem; flex-wrap: wrap; animation: pfFadeUp .9s .8s both; }
  .pf-home-right { background: var(--ink); height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; animation: pfFadeIn 1.2s .3s both; }
  .pf-portrait { width: 360px; height: 460px; background: linear-gradient(145deg,#0d2144,#071428); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .pf-portrait-initials { font-family: var(--serif); font-size: 8rem; font-weight: 900; color: rgba(255,255,255,.06); user-select: none; letter-spacing: -.05em; }
  .pf-portrait-border { position: absolute; inset: 14px; border: 1px solid rgba(58,158,221,.15); }
  .pf-portrait-tag { position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%); font-family: var(--mono); font-size: .62rem; letter-spacing: .2em; text-transform: uppercase; color: rgba(58,158,221,.4); white-space: nowrap; }
  .pf-deco-line { position: absolute; top: 50%; right: -50px; width: 100px; height: 1px; background: var(--blue); }
  .pf-yr { position: absolute; top: 2rem; right: 1.5rem; font-family: var(--mono); font-size: .62rem; color: rgba(58,158,221,.25); letter-spacing: .1em; writing-mode: vertical-rl; }
  .pf-scroll-hint { position: absolute; bottom: 3rem; left: 4rem; font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); display: flex; align-items: center; gap: .8rem; animation: pfFadeIn 1s 1.2s both; }
  .pf-scroll-line { width: 40px; height: 1px; background: var(--muted); animation: pfLineAnim 2s ease infinite alternate; }

  @keyframes pfLineAnim { from{width:20px} to{width:60px} }
  @keyframes pfFadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pfFadeIn { from{opacity:0} to{opacity:1} }

  /* ABOUT */
  #about { background: var(--cream); border-top: 1px solid var(--border); }
  .pf-about-inner { display: grid; grid-template-columns: 1fr 1.6fr; gap: 6rem; align-items: start; max-width: 1200px; margin: 0 auto; }
  .pf-about-left { position: sticky; top: 130px; }
  .pf-about-avatar { width: 100%; aspect-ratio: 3/4; background: var(--ink); margin-top: 1.5rem; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .pf-avatar-mono { font-family: var(--serif); font-size: 8rem; font-weight: 900; color: rgba(58,158,221,.08); user-select: none; }
  .pf-avatar-bdr { position: absolute; inset: 12px; border: 1px solid rgba(58,158,221,.12); }
  .pf-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; margin-top: 1px; background: var(--border); }
  .pf-stat { background: var(--cream); padding: 1.1rem; }
  .pf-stat-num { font-family: var(--serif); font-size: 2rem; font-weight: 700; color: var(--blue); letter-spacing: -.03em; }
  .pf-stat-lbl { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
  .pf-about-text p { font-family: var(--mono); font-size: .86rem; line-height: 1.9; color: var(--muted); margin-bottom: 1.4rem; }
  .pf-about-text p strong { color: var(--ink); font-weight: 500; }
  .pf-values-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--border); margin: 2rem 0; border: 1px solid var(--border); }
  .pf-value-item { background: var(--cream); padding: 1.4rem; transition: background .2s; cursor: none; }
  .pf-value-item:hover { background: var(--paper); }
  .pf-v-num { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; color: var(--blue); margin-bottom: .4rem; }
  .pf-v-title { font-family: var(--serif); font-size: 1.05rem; font-weight: 700; margin-bottom: .3rem; }
  .pf-v-desc { font-family: var(--mono); font-size: .73rem; line-height: 1.7; color: var(--muted); }
  .pf-edu-list { display: flex; flex-direction: column; gap: 1px; background: var(--border); border: 1px solid var(--border); margin-top: 1rem; }
  .pf-edu-item { background: var(--cream); padding: 1.2rem 1.4rem; transition: background .2s; cursor: none; }
  .pf-edu-item:hover { background: var(--paper); }
  .pf-edu-school { font-family: var(--serif); font-size: 1rem; font-weight: 700; }
  .pf-edu-degree { font-family: var(--mono); font-size: .75rem; color: var(--muted); margin-top: .2rem; line-height: 1.5; }
  .pf-edu-date { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; color: var(--blue); margin-top: .3rem; }

  /* PROJECTS */
  #projects { background: var(--paper); }
  .pf-proj-header { display: flex; align-items: flex-end; justify-content: space-between; max-width: 1200px; margin: 0 auto 3rem; }
  .pf-proj-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); max-width: 1200px; margin: 0 auto; }
  .pf-proj-card { background: var(--paper); padding: 0; position: relative; overflow: hidden; transition: background .3s; display: flex; flex-direction: column; cursor: none; }
  .pf-proj-card::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: var(--blue); transform: scaleX(0); transform-origin: left; transition: transform .35s; }
  .pf-proj-card:hover { background: var(--cream); }
  .pf-proj-card:hover::after { transform: scaleX(1); }
  .pf-proj-card.featured { grid-column: span 2; }
  .pf-proj-thumb { width: 100%; overflow: hidden; background: var(--ink); position: relative; flex-shrink: 0; }
  .pf-proj-thumb svg { display: block; width: 100%; }
  .pf-proj-body { padding: 1.8rem 2rem; display: flex; flex-direction: column; gap: .8rem; flex: 1; }
  .pf-proj-num { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; color: var(--muted); }
  .pf-tags { display: flex; flex-wrap: wrap; gap: .35rem; }
  .pf-tag { font-family: var(--mono); font-size: .6rem; letter-spacing: .1em; text-transform: uppercase; padding: .28rem .65rem; border: 1px solid var(--border); color: var(--muted); }
  .pf-proj-name { font-family: var(--serif); font-size: 1.15rem; font-weight: 700; letter-spacing: -.02em; line-height: 1.2; }
  .pf-proj-desc { font-family: var(--mono); font-size: .76rem; line-height: 1.8; color: var(--muted); flex: 1; }
  .pf-proj-link { font-family: var(--mono); font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--blue); text-decoration: none; display: flex; align-items: center; gap: .5rem; transition: gap .2s; cursor: none; margin-top: .4rem; }
  .pf-proj-link:hover { gap: 1rem; }

  /* SKILLS */
  #skills { background: var(--ink); color: var(--paper); }
  #skills .pf-sec-label { color: var(--lblue); }
  #skills .pf-sec-label::before { background: var(--lblue); }
  #skills .pf-sec-title { color: var(--paper); }
  #skills .pf-sec-title em { color: var(--lblue); }
  .pf-skills-layout { display: grid; grid-template-columns: 1fr 2fr; gap: 6rem; max-width: 1200px; margin: 0 auto; align-items: start; }
  .pf-skills-intro p { font-family: var(--mono); font-size: .83rem; line-height: 1.9; color: rgba(238,243,250,.45); margin-top: 1.5rem; }
  .pf-skills-cats { display: flex; flex-direction: column; gap: 2.8rem; }
  .pf-skill-cat-title { font-family: var(--mono); font-size: .63rem; letter-spacing: .2em; text-transform: uppercase; color: var(--lblue); margin-bottom: 1.3rem; padding-bottom: .7rem; border-bottom: 1px solid rgba(58,158,221,.15); }
  .pf-skill-list { display: flex; flex-direction: column; gap: .9rem; }
  .pf-skill-item { display: flex; flex-direction: column; gap: .35rem; }
  .pf-skill-meta { display: flex; justify-content: space-between; align-items: baseline; }
  .pf-skill-name { font-family: var(--serif); font-size: .95rem; color: var(--paper); }
  .pf-skill-pct { font-family: var(--mono); font-size: .62rem; color: rgba(238,243,250,.3); letter-spacing: .1em; }
  .pf-skill-bar { height: 2px; background: rgba(255,255,255,.07); position: relative; overflow: hidden; }
  .pf-skill-fill { position: absolute; top: 0; left: 0; bottom: 0; background: var(--blue); width: 0; transition: width 1.2s cubic-bezier(.22,1,.36,1); }
  .pf-tools-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; background: rgba(58,158,221,.1); border: 1px solid rgba(58,158,221,.1); margin-top: 1rem; }
  .pf-tool-item { background: var(--ink); padding: 1.1rem; text-align: center; transition: background .2s; cursor: none; }
  .pf-tool-item:hover { background: rgba(58,158,221,.06); }
  .pf-tool-icon { font-size: 1.4rem; margin-bottom: .4rem; display: block; }
  .pf-tool-name { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; text-transform: uppercase; color: rgba(238,243,250,.35); }

  /* CONTACT */
  #contact { background: var(--cream); border-top: 1px solid var(--border); }
  .pf-contact-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 6rem; max-width: 1200px; margin: 0 auto; align-items: start; }
  .pf-contact-tagline { font-family: var(--mono); font-size: .84rem; line-height: 1.9; color: var(--muted); margin-bottom: 2.5rem; }
  .pf-contact-methods { display: flex; flex-direction: column; }
  .pf-cmethod { display: flex; align-items: center; justify-content: space-between; padding: 1.3rem 0; border-bottom: 1px solid var(--border); text-decoration: none; color: var(--ink); transition: padding-left .2s; cursor: none; }
  .pf-cmethod:hover { padding-left: .8rem; }
  .pf-m-label { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); margin-bottom: .2rem; }
  .pf-m-value { font-family: var(--serif); font-size: .95rem; font-weight: 700; }
  .pf-m-arrow { font-size: 1rem; color: var(--blue); transition: transform .2s; display: inline-block; }
  .pf-cmethod:hover .pf-m-arrow { transform: translate(5px,-5px); }
  .pf-form { display: flex; flex-direction: column; gap: 1.3rem; }
  .pf-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  .pf-form-field { display: flex; flex-direction: column; gap: .45rem; }
  .pf-form-field label { font-family: var(--mono); font-size: .62rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); }
  .pf-form-field input, .pf-form-field textarea { background: var(--paper); border: 1px solid var(--border); padding: .85rem 1rem; font-family: var(--mono); font-size: .83rem; color: var(--ink); outline: none; resize: none; transition: border-color .2s; }
  .pf-form-field input:focus, .pf-form-field textarea:focus { border-color: var(--blue); }
  .pf-form-field textarea { min-height: 130px; }
  .pf-form-btn { font-family: var(--mono); font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; background: var(--ink); color: var(--paper); border: none; padding: 1rem 2rem; cursor: none; position: relative; overflow: hidden; transition: color .3s; align-self: flex-start; }
  .pf-form-btn::before { content: ''; position: absolute; inset: 0; background: var(--blue); transform: translateX(-101%); transition: transform .3s; }
  .pf-form-btn span { position: relative; z-index: 1; }
  .pf-form-btn:hover::before { transform: translateX(0); }

  /* FOOTER */
  .pf-footer { background: var(--ink); color: var(--paper); padding: 2.2rem 4rem; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(58,158,221,.1); }
  .pf-f-logo { font-family: var(--serif); font-size: 1.1rem; font-weight: 900; letter-spacing: -.03em; }
  .pf-f-logo span { color: var(--lblue); font-style: italic; }
  .pf-f-copy { font-family: var(--mono); font-size: .62rem; letter-spacing: .1em; color: rgba(238,243,250,.28); }
  .pf-f-socials { display: flex; gap: 1.5rem; }
  .pf-f-socials a { font-family: var(--mono); font-size: .62rem; letter-spacing: .12em; text-transform: uppercase; color: rgba(238,243,250,.32); text-decoration: none; transition: color .2s; cursor: none; }
  .pf-f-socials a:hover { color: var(--lblue); }

  @media (max-width: 900px) {
    .pf-nav { padding: 1.1rem 1.5rem; }
    .pf-nav-links { gap: 1.5rem; }
    .pf-nav-links a { font-size: .65rem; }
    .pf-section { padding: 90px 1.5rem 60px; }
    .pf-home-grid { grid-template-columns: 1fr; }
    .pf-home-right { display: none; }
    .pf-home-left { padding: 6rem 1.5rem 3rem; }
    .pf-about-inner, .pf-skills-layout, .pf-contact-inner { grid-template-columns: 1fr; gap: 2.5rem; }
    .pf-about-left { position: static; }
    .pf-proj-grid { grid-template-columns: 1fr; }
    .pf-proj-card.featured { grid-column: span 1; }
    .pf-form-row { grid-template-columns: 1fr; }
    .pf-footer { flex-direction: column; gap: 1rem; text-align: center; }
  }
`;

// ── SVG THUMBNAILS ─────────────────────────────────────────────────────────────

const ThumbCafeApp = () => (
  <svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="240" fill="#071428"/>
    <rect x="0" y="0" width="600" height="4" fill="#1a6fc4"/>
    <rect x="20" y="20" width="560" height="200" rx="4" fill="#0d2144" stroke="rgba(58,158,221,0.1)" strokeWidth="1"/>
    <circle cx="40" cy="36" r="5" fill="#1a6fc4" opacity=".7"/>
    <circle cx="56" cy="36" r="5" fill="#3b9edd" opacity=".7"/>
    <circle cx="72" cy="36" r="5" fill="#2ecc71" opacity=".4"/>
    <rect x="90" y="28" width="380" height="16" rx="8" fill="rgba(58,158,221,0.07)"/>
    <rect x="36" y="56" width="80" height="140" rx="3" fill="rgba(26,111,196,.15)"/>
    <rect x="42" y="64" width="68" height="10" rx="2" fill="#1a6fc4" opacity=".5"/>
    <rect x="42" y="80" width="55" height="8" rx="2" fill="rgba(255,255,255,.12)"/>
    <rect x="42" y="94" width="60" height="8" rx="2" fill="rgba(255,255,255,.08)"/>
    <rect x="42" y="108" width="50" height="8" rx="2" fill="rgba(255,255,255,.08)"/>
    <rect x="42" y="122" width="62" height="8" rx="2" fill="rgba(255,255,255,.08)"/>
    <rect x="132" y="56" width="100" height="90" rx="3" fill="rgba(255,255,255,.03)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="140" y="64" width="84" height="44" rx="2" fill="rgba(58,158,221,.07)"/>
    <circle cx="182" cy="86" r="14" fill="#3b9edd" opacity=".2"/>
    <rect x="140" y="114" width="55" height="7" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="140" y="126" width="35" height="6" rx="2" fill="#1a6fc4" opacity=".6"/>
    <rect x="248" y="56" width="100" height="90" rx="3" fill="rgba(255,255,255,.03)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="256" y="64" width="84" height="44" rx="2" fill="rgba(58,158,221,.07)"/>
    <circle cx="298" cy="86" r="14" fill="#1a6fc4" opacity=".25"/>
    <rect x="256" y="114" width="55" height="7" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="256" y="126" width="35" height="6" rx="2" fill="#1a6fc4" opacity=".6"/>
    <rect x="364" y="56" width="100" height="90" rx="3" fill="rgba(255,255,255,.03)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="372" y="64" width="84" height="44" rx="2" fill="rgba(58,158,221,.07)"/>
    <circle cx="414" cy="86" r="14" fill="#2a7a9a" opacity=".3"/>
    <rect x="372" y="114" width="55" height="7" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="372" y="126" width="35" height="6" rx="2" fill="#1a6fc4" opacity=".6"/>
    <rect x="478" y="56" width="86" height="140" rx="3" fill="rgba(26,111,196,.1)" stroke="rgba(26,111,196,.2)" strokeWidth="1"/>
    <rect x="486" y="64" width="50" height="7" rx="2" fill="#1a6fc4" opacity=".7"/>
    <rect x="486" y="78" width="70" height="1" fill="rgba(255,255,255,.08)"/>
    <rect x="486" y="86" width="60" height="6" rx="2" fill="rgba(255,255,255,.15)"/>
    <rect x="486" y="98" width="60" height="6" rx="2" fill="rgba(255,255,255,.1)"/>
    <rect x="486" y="110" width="60" height="6" rx="2" fill="rgba(255,255,255,.1)"/>
    <rect x="486" y="130" width="70" height="1" fill="rgba(255,255,255,.08)"/>
    <rect x="486" y="138" width="40" height="7" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="486" y="164" width="70" height="20" rx="3" fill="#1a6fc4" opacity=".8"/>
    <rect x="500" y="171" width="42" height="6" rx="2" fill="rgba(255,255,255,.6)"/>
    <rect x="490" y="154" width="25" height="7" rx="2" fill="#6772e5" opacity=".6"/>
  </svg>
);

const ThumbWebScraper = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="200" fill="#0d1117"/>
    <rect x="0" y="0" width="600" height="3" fill="#3b9edd"/>
    <rect x="20" y="16" width="560" height="168" rx="4" fill="#0a1628" stroke="rgba(58,158,221,0.08)" strokeWidth="1"/>
    <rect x="20" y="16" width="560" height="28" rx="4" fill="#0d2144"/>
    <circle cx="40" cy="30" r="5" fill="#ff5f56" opacity=".7"/>
    <circle cx="56" cy="30" r="5" fill="#ffbd2e" opacity=".7"/>
    <circle cx="72" cy="30" r="5" fill="#27c93f" opacity=".4"/>
    <text x="280" y="34" textAnchor="middle" fill="rgba(58,158,221,.4)" fontSize="9" fontFamily="monospace">python scraper.py</text>
    <text x="36" y="62" fill="#27c93f" fontSize="10" fontFamily="monospace">$ python scraper.py --target nba --output mongo</text>
    <text x="36" y="78" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="monospace">  Initializing Selenium WebDriver...</text>
    <text x="36" y="94" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="monospace">  Fetching player stats [</text>
    <rect x="196" y="84" width="80" height="10" rx="2" fill="#3b9edd" opacity=".2"/>
    <rect x="196" y="84" width="60" height="10" rx="2" fill="#3b9edd" opacity=".5"/>
    <text x="282" y="94" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="monospace">] 75%</text>
    <text x="36" y="110" fill="#3b9edd" fontSize="10" fontFamily="monospace">  ✓ Scraped 450 player records</text>
    <text x="36" y="126" fill="#3b9edd" fontSize="10" fontFamily="monospace">  ✓ Scraped 30 team records</text>
    <text x="36" y="142" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="monospace">  Loading to MongoDB Atlas...</text>
    <text x="36" y="158" fill="#27c93f" fontSize="10" fontFamily="monospace">  ✓ Done. Inserted 480 documents.</text>
    <rect x="490" y="158" width="72" height="18" rx="3" fill="#0db7ed" opacity=".2" stroke="#0db7ed" strokeWidth="1" strokeOpacity=".4"/>
    <text x="526" y="171" textAnchor="middle" fill="#0db7ed" fontSize="9" fontFamily="monospace">🐳 Docker</text>
    <rect x="410" y="158" width="72" height="18" rx="3" fill="#3b9edd" opacity=".15" stroke="#3b9edd" strokeWidth="1" strokeOpacity=".4"/>
    <text x="446" y="171" textAnchor="middle" fill="#3b9edd" fontSize="9" fontFamily="monospace">☁️ AWS</text>
  </svg>
);

const ThumbEcommerce = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="200" fill="#071428"/>
    <rect x="0" y="0" width="600" height="3" fill="#1a6fc4"/>
    <rect x="20" y="20" width="170" height="34" rx="3" fill="rgba(39,201,63,.1)" stroke="rgba(39,201,63,.3)" strokeWidth="1"/>
    <text x="32" y="32" fill="#27c93f" fontSize="9" fontFamily="monospace">GET</text>
    <text x="60" y="32" fill="rgba(255,255,255,.6)" fontSize="9" fontFamily="monospace">/api/products</text>
    <text x="32" y="47" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">Returns all products + tags</text>
    <rect x="20" y="62" width="170" height="34" rx="3" fill="rgba(58,158,221,.1)" stroke="rgba(58,158,221,.3)" strokeWidth="1"/>
    <text x="32" y="74" fill="#3b9edd" fontSize="9" fontFamily="monospace">POST</text>
    <text x="64" y="74" fill="rgba(255,255,255,.6)" fontSize="9" fontFamily="monospace">/api/products</text>
    <text x="32" y="89" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">Create product w/ tags</text>
    <rect x="20" y="104" width="170" height="34" rx="3" fill="rgba(26,111,196,.12)" stroke="rgba(26,111,196,.3)" strokeWidth="1"/>
    <text x="32" y="116" fill="#1a6fc4" fontSize="9" fontFamily="monospace">PUT</text>
    <text x="60" y="116" fill="rgba(255,255,255,.6)" fontSize="9" fontFamily="monospace">/api/products/:id</text>
    <text x="32" y="131" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">Update product by id</text>
    <rect x="20" y="146" width="170" height="34" rx="3" fill="rgba(255,80,80,.08)" stroke="rgba(255,80,80,.2)" strokeWidth="1"/>
    <text x="32" y="158" fill="#ff5555" fontSize="9" fontFamily="monospace">DELETE</text>
    <text x="74" y="158" fill="rgba(255,255,255,.6)" fontSize="9" fontFamily="monospace">/api/products/:id</text>
    <text x="32" y="173" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">Remove product</text>
    <rect x="206" y="20" width="374" height="160" rx="3" fill="#0a1628" stroke="rgba(58,158,221,.08)" strokeWidth="1"/>
    <rect x="206" y="20" width="374" height="22" rx="3" fill="#0d2144"/>
    <text x="222" y="35" fill="rgba(58,158,221,.5)" fontSize="9" fontFamily="monospace">Response — 200 OK</text>
    <text x="222" y="58" fill="rgba(255,255,255,.3)" fontSize="9" fontFamily="monospace">{"{"}</text>
    <text x="234" y="72" fill="#79c0ff" fontSize="9" fontFamily="monospace">"id":</text>
    <text x="264" y="72" fill="#a5d6ff" fontSize="9" fontFamily="monospace">1,</text>
    <text x="234" y="86" fill="#79c0ff" fontSize="9" fontFamily="monospace">"product_name":</text>
    <text x="330" y="86" fill="#a8d5a2" fontSize="9" fontFamily="monospace">"Plain T-Shirt",</text>
    <text x="234" y="100" fill="#79c0ff" fontSize="9" fontFamily="monospace">"price":</text>
    <text x="282" y="100" fill="#3b9edd" fontSize="9" fontFamily="monospace">14.99,</text>
    <text x="234" y="114" fill="#79c0ff" fontSize="9" fontFamily="monospace">"stock":</text>
    <text x="280" y="114" fill="#3b9edd" fontSize="9" fontFamily="monospace">14,</text>
    <text x="234" y="128" fill="#79c0ff" fontSize="9" fontFamily="monospace">"tags":</text>
    <text x="272" y="128" fill="#a8d5a2" fontSize="9" fontFamily="monospace">["cotton","basics"]</text>
    <text x="222" y="142" fill="rgba(255,255,255,.3)" fontSize="9" fontFamily="monospace">{"}"}</text>
    <text x="222" y="168" fill="rgba(255,255,255,.2)" fontSize="8" fontFamily="monospace">Sequelize ORM · MySQL · Express.js</text>
  </svg>
);

const ThumbEmployeeTracker = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="200" fill="#071428"/>
    <rect x="0" y="0" width="600" height="3" fill="#3b9edd"/>
    <rect x="20" y="16" width="560" height="168" rx="4" fill="#0a1628" stroke="rgba(58,158,221,0.08)" strokeWidth="1"/>
    <rect x="20" y="16" width="560" height="26" rx="4" fill="#0d2144"/>
    <circle cx="38" cy="29" r="5" fill="#ff5f56" opacity=".7"/>
    <circle cx="54" cy="29" r="5" fill="#ffbd2e" opacity=".7"/>
    <circle cx="70" cy="29" r="5" fill="#27c93f" opacity=".4"/>
    <text x="290" y="33" textAnchor="middle" fill="rgba(58,158,221,.35)" fontSize="9" fontFamily="monospace">Employee Tracker — npm start</text>
    <text x="36" y="58" fill="#3b9edd" fontSize="10" fontFamily="monospace">? What would you like to do?</text>
    <rect x="36" y="66" width="300" height="14" rx="2" fill="rgba(26,111,196,.1)" stroke="rgba(26,111,196,.3)" strokeWidth="1"/>
    <text x="44" y="77" fill="#3b9edd" fontSize="9" fontFamily="monospace">❯ View All Employees</text>
    <text x="44" y="92" fill="rgba(255,255,255,.35)" fontSize="9" fontFamily="monospace">  View All Roles</text>
    <text x="44" y="106" fill="rgba(255,255,255,.35)" fontSize="9" fontFamily="monospace">  View All Departments</text>
    <text x="44" y="120" fill="rgba(255,255,255,.35)" fontSize="9" fontFamily="monospace">  Add Employee</text>
    <text x="44" y="134" fill="rgba(255,255,255,.35)" fontSize="9" fontFamily="monospace">  Update Employee Role</text>
    <rect x="360" y="48" width="200" height="128" rx="3" fill="rgba(58,158,221,.03)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="360" y="48" width="200" height="18" fill="rgba(58,158,221,.07)"/>
    <text x="370" y="61" fill="rgba(58,158,221,.6)" fontSize="8" fontFamily="monospace">ID  Name        Role</text>
    <line x1="360" y1="66" x2="560" y2="66" stroke="rgba(58,158,221,.08)" strokeWidth="1"/>
    <text x="370" y="78" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">1   John D.     Engineer</text>
    <text x="370" y="92" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">2   Sarah M.    Manager</text>
    <text x="370" y="106" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">3   Alex K.     Designer</text>
    <text x="370" y="120" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">4   Dan F.      Dev Lead</text>
    <text x="370" y="134" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="monospace">5   Lisa T.     Analyst</text>
    <text x="370" y="166" fill="rgba(58,158,221,.3)" fontSize="8" fontFamily="monospace">Node.js · Inquirer · MySQL</text>
  </svg>
);

const ThumbTechBlog = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="200" fill="#071428"/>
    <rect x="0" y="0" width="600" height="3" fill="#1a6fc4"/>
    <rect x="20" y="16" width="560" height="168" rx="4" fill="#0a1628" stroke="rgba(58,158,221,0.1)" strokeWidth="1"/>
    <rect x="20" y="16" width="560" height="26" rx="4" fill="#0d2144"/>
    <circle cx="38" cy="29" r="5" fill="#ff5f56" opacity=".7"/>
    <circle cx="54" cy="29" r="5" fill="#ffbd2e" opacity=".7"/>
    <circle cx="70" cy="29" r="5" fill="#27c93f" opacity=".4"/>
    <text x="290" y="33" textAnchor="middle" fill="rgba(58,158,221,.35)" fontSize="9" fontFamily="monospace">Tech Blog — MVC</text>
    {/* header bar */}
    <rect x="30" y="52" width="540" height="28" rx="2" fill="rgba(26,111,196,.12)" stroke="rgba(26,111,196,.15)" strokeWidth="1"/>
    <text x="44" y="71" fill="#3b9edd" fontSize="11" fontFamily="monospace" fontWeight="bold">⚡ Tech Blog</text>
    <rect x="460" y="58" width="50" height="14" rx="2" fill="#1a6fc4" opacity=".7"/>
    <text x="485" y="69" textAnchor="middle" fill="rgba(255,255,255,.7)" fontSize="8" fontFamily="monospace">Login</text>
    <rect x="516" y="58" width="46" height="14" rx="2" fill="rgba(58,158,221,.2)" stroke="rgba(58,158,221,.3)" strokeWidth="1"/>
    <text x="539" y="69" textAnchor="middle" fill="#3b9edd" fontSize="8" fontFamily="monospace">Sign Up</text>
    {/* post cards */}
    <rect x="30" y="88" width="250" height="84" rx="3" fill="rgba(58,158,221,.04)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="40" y="96" width="140" height="9" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="40" y="110" width="220" height="6" rx="2" fill="rgba(255,255,255,.08)"/>
    <rect x="40" y="120" width="200" height="6" rx="2" fill="rgba(255,255,255,.06)"/>
    <rect x="40" y="130" width="180" height="6" rx="2" fill="rgba(255,255,255,.06)"/>
    <rect x="40" y="148" width="50" height="14" rx="2" fill="#1a6fc4" opacity=".6"/>
    <text x="65" y="159" textAnchor="middle" fill="rgba(255,255,255,.6)" fontSize="7" fontFamily="monospace">Comment</text>
    <rect x="292" y="88" width="250" height="84" rx="3" fill="rgba(58,158,221,.04)" stroke="rgba(58,158,221,.1)" strokeWidth="1"/>
    <rect x="302" y="96" width="160" height="9" rx="2" fill="rgba(255,255,255,.2)"/>
    <rect x="302" y="110" width="220" height="6" rx="2" fill="rgba(255,255,255,.08)"/>
    <rect x="302" y="120" width="200" height="6" rx="2" fill="rgba(255,255,255,.06)"/>
    <rect x="302" y="130" width="180" height="6" rx="2" fill="rgba(255,255,255,.06)"/>
    <rect x="302" y="148" width="50" height="14" rx="2" fill="#1a6fc4" opacity=".6"/>
    <text x="327" y="159" textAnchor="middle" fill="rgba(255,255,255,.6)" fontSize="7" fontFamily="monospace">Comment</text>
    <text x="290" y="185" textAnchor="middle" fill="rgba(58,158,221,.3)" fontSize="8" fontFamily="monospace">Handlebars.js · Sequelize · Express-Session · Bcrypt</text>
  </svg>
);

// ── DATA ──────────────────────────────────────────────────────────────────────

const STATS = [
  { num:"5+",  lbl:"Years coding"  },
  { num:"5",   lbl:"Projects"      },
  { num:"3",   lbl:"Degrees/Certs" },
  { num:"2",   lbl:"Roles held"    },
];

const VALUES = [
  { n:"01", title:"Full-Stack Focus",  desc:"Comfortable across the entire stack — from React UIs to Node.js APIs and MongoDB databases." },
  { n:"02", title:"Problem Solver",    desc:"Experienced in high-pressure IT environments requiring fast, clear thinking under load." },
  { n:"03", title:"Always Learning",   desc:"Currently completing an Honours B.Tech in Software Development at Seneca Polytechnic." },
  { n:"04", title:"Impact Driven",     desc:"Built real-world tools used in production — from web scrapers to full ordering platforms." },
];

const EDUCATION = [
  { school:"Seneca Polytechnic",     degree:"Honours Bachelor of Technology — Software Development",             date:"January 2023 — August 2026"      },
  { school:"University of Toronto",  degree:"Full-Stack Coding Bootcamp Certificate — Continuing Studies",             date:"May 2022 — August 2022"      },
  { school:"University of Waterloo", degree:"Bachelor of Arts — Honours Recreation & Leisure, Major Sports Business",  date:"September 2017 — April 2022" },
];

const PROJECTS = [
  {
    num:"01 — Featured", featured:true,
    name:"Cafe Ordering Application",
    tags:["React","Node.js","MongoDB","Express","Stripe","Tailwind CSS","PDFKit"],
    desc:"Full-stack cafe ordering platform with category-based menu, real-time cart, secure auth, order history, reward points, Stripe payments, and automated PDF email receipts via Nodemailer.",
    href:"https://github.com/CAPSTONE-2025/Group_08_CafeApp",
    Thumb: ThumbCafeApp,
  },
  {
    num:"02", featured:false,
    name:"NBA Web Scraper",
    tags:["Python","Selenium","urllib","MongoDB","Docker","AWS"],
    desc:"Scrapes NBA player and team stats from the official NBA website using urllib and Selenium. Cleans data with regex, loads into MongoDB via pymongo, packaged with Docker and deployed on AWS.",
    href:"https://github.com/1llen/Python-Web-Scraper",
    Thumb: ThumbWebScraper,
  },
  {
    num:"03", featured:false,
    name:"E-Commerce Back End",
    tags:["Node.js","Express","Sequelize","MySQL"],
    desc:"RESTful back end for an e-commerce site built with Express.js and Sequelize ORM. Full CRUD routes for products, categories, and tags with a relational MySQL database.",
    href:"https://github.com/danielfu13/cave-frog",
    Thumb: ThumbEcommerce,
  },
  {
    num:"04", featured:false,
    name:"Employee Tracker",
    tags:["Node.js","Inquirer","MySQL"],
    desc:"CLI-based employee management system using Node.js, Inquirer, and MySQL. Allows non-developers to view and manage employees, roles, and departments through an interactive terminal prompt.",
    href:"https://github.com/danielfu13/mangopie99",
    Thumb: ThumbEmployeeTracker,
  },
  {
    num:"05", featured:false,
    name:"MVC Tech Blog",
    tags:["Node.js","Express","Handlebars.js","Sequelize","MySQL","Bcrypt"],
    desc:"CMS-style tech blog platform where developers can publish posts and comment on others. Built with the MVC paradigm using Handlebars.js templating, Sequelize ORM, and express-session for authentication.",
    href:"https://github.com/danielfu13/robot-ducky",
    Thumb: ThumbTechBlog,
  },
];

const SKILL_CATS = [
  { title:"Frontend", skills:[
    { name:"React / Next.js",         pct:88 },
    { name:"HTML5 / CSS / Tailwind",  pct:90 },
    { name:"JavaScript / jQuery",     pct:85 },
    { name:"Bootstrap",               pct:82 },
  ]},
  { title:"Backend", skills:[
    { name:"Node.js / Express",    pct:85 },
    { name:"Python",               pct:80 },
    { name:"MongoDB / Mongoose",   pct:83 },
    { name:"SQL / Sequelize",      pct:75 },
  ]},
  { title:"Tools & DevOps", skills:[
    { name:"Docker / AWS",         pct:70 },
    { name:"Selenium / Scraping",  pct:78 },
    { name:"Stripe / Payments",    pct:72 },
    { name:"WordPress / SEO",      pct:76 },
  ]},
];

const TOOLS = [
  { icon:"⚛️", name:"React"      },
  { icon:"🟨", name:"JavaScript" },
  { icon:"🐍", name:"Python"     },
  { icon:"🍃", name:"MongoDB"    },
  { icon:"🐳", name:"Docker"     },
  { icon:"☁️", name:"AWS"        },
  { icon:"💳", name:"Stripe"     },
  { icon:"🔬", name:"Selenium"   },
];

const CONTACT_METHODS = [
  { lbl:"Email",    val:"dan.fu123@hotmail.com",                href:"mailto:dan.fu123@hotmail.com",                          external:false },
  { lbl:"LinkedIn", val:"linkedin.com/in/daniel-fu-065a30237",  href:"https://www.linkedin.com/in/daniel-fu-065a30237/",      external:true  },
  { lbl:"GitHub",   val:"github.com/danielfu13",                href:"https://github.com/danielfu13",                         external:true  },
];

// ── HOOKS ─────────────────────────────────────────────────────────────────────

function useReveal(containerRef) {
  useEffect(() => {
    const root = containerRef?.current ?? document;
    const els  = root.querySelectorAll(".pf-reveal");
    const obs  = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold:0.1 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  });
}

// ── COMPONENTS ────────────────────────────────────────────────────────────────

function Cursor() {
  useEffect(() => {
    const cur  = document.getElementById("pf-cursor");
    const ring = document.getElementById("pf-cursor-ring");
    if (!cur || !ring) return;
    let mx=0, my=0, rx=0, ry=0;
    const onMove = (e) => { mx=e.clientX; my=e.clientY; cur.style.left=mx+"px"; cur.style.top=my+"px"; };
    document.addEventListener("mousemove", onMove);
    let rafId;
    const tick = () => { rx+=(mx-rx)*.12; ry+=(my-ry)*.12; ring.style.left=rx+"px"; ring.style.top=ry+"px"; rafId=requestAnimationFrame(tick); };
    tick();
    const big   = () => { cur.style.width="6px";  cur.style.height="6px";  ring.style.width="60px"; ring.style.height="60px"; ring.style.opacity="1"; };
    const small = () => { cur.style.width="12px"; cur.style.height="12px"; ring.style.width="40px"; ring.style.height="40px"; ring.style.opacity=".5"; };
    document.querySelectorAll("a,button,.pf-proj-card,.pf-tool-item,.pf-value-item,.pf-edu-item")
      .forEach((el) => { el.addEventListener("mouseenter",big); el.addEventListener("mouseleave",small); });
    return () => { document.removeEventListener("mousemove",onMove); cancelAnimationFrame(rafId); };
  }, []);
  return <><div id="pf-cursor"/><div id="pf-cursor-ring"/></>;
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav className={scrolled ? "pf-nav scrolled" : "pf-nav"}>
      <a href="#home" className="pf-nav-logo">Daniel<span>.</span></a>
      <ul className="pf-nav-links">
        {["home","about","projects","skills","contact"].map((l) => (
          <li key={l}><a href={"#"+l}>{l.charAt(0).toUpperCase()+l.slice(1)}</a></li>
        ))}
      </ul>
    </nav>
  );
}

function Home() {
  return (
    <section id="home">
      <div className="pf-home-grid">
        <div className="pf-home-left">
          <div className="pf-eyebrow">Open to opportunities · Markham, ON</div>
          <h1 className="pf-headline">Full-Stack<br/>Developer<br/><em>&amp; Builder.</em></h1>
<p className="pf-sub">Hi, I&apos;m Daniel Fu — a software developer building end-to-end web applications with React, Node.js, Python, and MongoDB. Completed my B.Tech in Software Development at Seneca Polytechnic.</p>          <div className="pf-home-cta">
            <a href="#projects" className="pf-btn pf-btn-solid"><span>View Projects</span></a>
            <a href="#contact" className="pf-btn"><span>Get In Touch</span></a>
          </div>
        </div>
        <div className="pf-home-right">
          <div className="pf-portrait">
            <div className="pf-portrait-initials">DF</div>
            <div className="pf-portrait-border"/>
            <div className="pf-portrait-tag">Software Developer</div>
          </div>
          <div className="pf-deco-line"/>
          <div className="pf-yr">© 2026</div>
        </div>
      </div>
      <div className="pf-scroll-hint"><div className="pf-scroll-line"/>Scroll to explore</div>
    </section>
  );
}

function About() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="about" className="pf-section" ref={ref}>
      <div className="pf-about-inner">
        <div className="pf-about-left">
          <div className="pf-sec-label pf-reveal">About me</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">Code that<br/><em>ships</em><br/>&amp; scales.</h2>
          <div className="pf-about-avatar pf-reveal pf-d2">
            <div className="pf-avatar-mono">DF</div>
            <div className="pf-avatar-bdr"/>
          </div>
          <div className="pf-stats-grid">
            {STATS.map((s,i) => (
              <div key={i} className={"pf-stat pf-reveal pf-d"+(i+1)}>
                <div className="pf-stat-num">{s.num}</div>
                <div className="pf-stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="pf-about-text">
          <div className="pf-sec-label pf-reveal" style={{marginTop:"80px"}}>Who I am</div>
          <p className="pf-reveal pf-d1">I&apos;m a <strong>full-stack software developer</strong> based in Markham, Ontario, currently completing an Honours Bachelor of Technology in Software Development at Seneca Polytechnic. I also hold a Full-Stack Coding Bootcamp Certificate from the University of Toronto.</p>
          <p className="pf-reveal pf-d2">I&apos;ve built production-ready applications including a <strong>full-stack cafe ordering platform</strong> with Stripe payments and automated PDF email receipts, and a <strong>Python-powered NBA web scraper</strong> packaged in Docker and deployed on AWS.</p>
          <p className="pf-reveal pf-d3">I currently work as a <strong>Website Developer Coordinator at York Region Educational Services</strong>, managing WordPress CMS, Google Ads, SEO strategy, and Google Analytics — bridging technical execution with real business impact.</p>
          <div className="pf-values-grid pf-reveal pf-d2">
            {VALUES.map((v,i) => (
              <div key={i} className="pf-value-item">
                <div className="pf-v-num">{v.n}</div>
                <div className="pf-v-title">{v.title}</div>
                <div className="pf-v-desc">{v.desc}</div>
              </div>
            ))}
          </div>
          <div className="pf-sec-label pf-reveal" style={{marginTop:"2.5rem"}}>Education</div>
          <div className="pf-edu-list pf-reveal pf-d1">
            {EDUCATION.map((e,i) => (
              <div key={i} className="pf-edu-item">
                <div className="pf-edu-school">{e.school}</div>
                <div className="pf-edu-degree">{e.degree}</div>
                <div className="pf-edu-date">{e.date}</div>
              </div>
            ))}
          </div>
          <a href="#contact" className="pf-btn pf-reveal pf-d3" style={{marginTop:"2.5rem"}}><span>Work with me</span></a>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="projects" className="pf-section" ref={ref}>
      <div className="pf-proj-header">
        <div>
          <div className="pf-sec-label pf-reveal">Selected work</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">Things<br/>I&apos;ve <em>built.</em></h2>
        </div>
        <a href="https://github.com/danielfu13" target="_blank" rel="noreferrer" className="pf-btn pf-reveal" style={{alignSelf:"flex-end"}}>
          <span>GitHub →</span>
        </a>
      </div>
      <div className="pf-proj-grid">
        {PROJECTS.map((p,i) => (
          <div key={i} className={"pf-proj-card pf-reveal pf-d"+((i%4)+1)+(p.featured?" featured":"")}>
            <div className="pf-proj-thumb"><p.Thumb/></div>
            <div className="pf-proj-body">
              <div className="pf-proj-num">{p.num}</div>
              <div className="pf-proj-name">{p.name}</div>
              <div className="pf-tags">
                {p.tags.map((t,j) => <span key={j} className="pf-tag">{t}</span>)}
              </div>
              <div className="pf-proj-desc">{p.desc}</div>
              <a href={p.href} target="_blank" rel="noreferrer" className="pf-proj-link">View on GitHub →</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SkillBar({ pct }) {
  const barRef = useRef(null);
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => { if(entry.isIntersecting) setAnimated(true); }, {threshold:0.4});
    if(barRef.current) obs.observe(barRef.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="pf-skill-bar" ref={barRef}>
      <div className="pf-skill-fill" style={{width: animated ? pct+"%" : "0"}}/>
    </div>
  );
}

function Skills() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="skills" className="pf-section" ref={ref}>
      <div className="pf-skills-layout">
        <div className="pf-skills-intro">
          <div className="pf-sec-label pf-reveal">Expertise</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">What I<br/>bring to<br/>the <em>table.</em></h2>
          <p className="pf-reveal pf-d2">Full-stack skills honed across bootcamps, a software development degree, and real-world production work — fluent from the UI layer all the way down to cloud deployment.</p>
        </div>
        <div className="pf-skills-cats">
          {SKILL_CATS.map((cat,i) => (
            <div key={i} className={"pf-reveal pf-d"+(i+1)}>
              <div className="pf-skill-cat-title">{cat.title}</div>
              <div className="pf-skill-list">
                {cat.skills.map((s,j) => (
                  <div key={j} className="pf-skill-item">
                    <div className="pf-skill-meta">
                      <span className="pf-skill-name">{s.name}</span>
                      <span className="pf-skill-pct">{s.pct}%</span>
                    </div>
                    <SkillBar pct={s.pct}/>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="pf-tools-grid pf-reveal pf-d4">
            {TOOLS.map((t,i) => (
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

function Contact() {
  const ref = useRef(null);
  useReveal(ref);
  const [sent, setSent] = useState(false);
  const handleSend = useCallback(() => { setSent(true); setTimeout(()=>setSent(false),3000); }, []);
  return (
    <section id="contact" className="pf-section" ref={ref}>
      <div className="pf-contact-inner">
        <div>
          <div className="pf-sec-label pf-reveal">Get in touch</div>
          <h2 className="pf-sec-title pf-reveal pf-d1">Let&apos;s build<br/>something<br/><em>together.</em></h2>
          <p className="pf-contact-tagline pf-reveal pf-d2">Open to full-time roles, freelance projects, and interesting collaborations. Based in Markham, ON — available remotely or anywhere in the GTA.</p>
          <div className="pf-contact-methods pf-reveal pf-d3">
            {CONTACT_METHODS.map((m,i) => (
              <a key={i} href={m.href} className="pf-cmethod" target={m.external?"_blank":"_self"} rel={m.external?"noreferrer":undefined}>
                <div>
                  <div className="pf-m-label">{m.lbl}</div>
                  <div className="pf-m-value">{m.val}</div>
                </div>
                <span className="pf-m-arrow">↗</span>
              </a>
            ))}
          </div>
        </div>
        <div className="pf-form pf-reveal pf-d2">
          <div className="pf-form-row">
            <div className="pf-form-field"><label>First Name</label><input type="text" placeholder="Jane"/></div>
            <div className="pf-form-field"><label>Last Name</label><input type="text" placeholder="Doe"/></div>
          </div>
          <div className="pf-form-field"><label>Email</label><input type="email" placeholder="jane@company.com"/></div>
          <div className="pf-form-field"><label>Subject</label><input type="text" placeholder="Job Opportunity / Project Inquiry"/></div>
          <div className="pf-form-field"><label>Message</label><textarea placeholder="Tell me about the role or project…"/></div>
          <button className="pf-form-btn" onClick={handleSend} style={sent?{background:"var(--blue)"}:{}}>
            <span>{sent?"Message Sent ✓":"Send Message →"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="pf-footer">
      <div className="pf-f-logo">Daniel<span>.</span></div>
      <div className="pf-f-copy">© 2026 Daniel Fu — Markham, ON</div>
      <div className="pf-f-socials">
        <a href="https://github.com/danielfu13" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/daniel-fu-065a30237/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="mailto:dan.fu123@hotmail.com">Email</a>
      </div>
    </footer>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────

export default function Portfolio() {
  useEffect(() => {
    const id = "pf-global-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id; style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => { const el = document.getElementById(id); if(el) el.remove(); };
  }, []);
  return (
    <>
      <Cursor/>
      <Nav/>
      <Home/>
      <About/>
      <Projects/>
      <Skills/>
      <Contact/>
      <Footer/>
    </>
  );
}