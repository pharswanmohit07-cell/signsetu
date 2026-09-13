import React, { useEffect, useRef, useState } from "react";

// Setu landing and product overview.

function useInView(threshold = 0.18) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.unobserve(el);
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const CAPABILITIES = [
  { title: "Real-Time Sign Recognition", copy: "Detects dynamic Indian Sign Language gestures and converts them into meaningful language with low latency.", hue: "#4fd1c5", icon: "M4 12h4l2-5 4 10 2-5h4" },
  { title: "Natural Voice Output", copy: "Transforms interpreted signs into clear, natural-sounding speech for seamless conversations.", hue: "#f2a65a", icon: "M5 10v4M9 7v10M13 4v16M17 8v8M21 10v4" },
  { title: "Multilingual Communication", copy: "Supports natural English, Hindi, and Hinglish voice output for more inclusive communication.", hue: "#5ec8f2", icon: "M4 5h16v11H9l-5 4V5ZM8 9h8M8 12h5" },
  { title: "Works With Your Meetings", copy: "Designed to work alongside popular video-conferencing platforms such as Google Meet, Zoom, and Microsoft Teams.", hue: "#9b8cff", icon: "M4 7h11v10H4zM15 10l5-3v10l-5-3" },
  { title: "Privacy-First Processing", copy: "Core gesture recognition can run locally on the device, reducing unnecessary transmission of sensitive camera data.", hue: "#8ee08a", icon: "M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3ZM9 12l2 2 4-4" },
  { title: "Fast, Seamless Interaction", copy: "Optimized for low-latency communication so conversations feel natural rather than delayed.", hue: "#4fd1c5", icon: "M13 2 4 14h7l-1 8 9-12h-7l1-8Z" },
];

const IMAGES = {
  hero: "/images/hero-signing.jpg",
  workflow: "/images/console-screenshot.jpg",
  team: "/images/team.jpg",
};

export default function SetuLanding({ onLaunch }) {
  const [heroIn, setHeroIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rootRef = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => setHeroIn(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let animationFrame = 0;
    let isAnimating = false;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    const animatePointer = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      root.style.setProperty("--mouse-x", `${currentX.toFixed(2)}px`);
      root.style.setProperty("--mouse-y", `${currentY.toFixed(2)}px`);
      if (Math.abs(targetX - currentX) < 0.01 && Math.abs(targetY - currentY) < 0.01) {
        currentX = targetX;
        currentY = targetY;
        isAnimating = false;
        return;
      }
      animationFrame = requestAnimationFrame(animatePointer);
    };

    const requestPointerAnimation = () => {
      if (!isAnimating) {
        isAnimating = true;
        animationFrame = requestAnimationFrame(animatePointer);
      }
    };

    const handlePointerMove = (event) => {
      targetX = (event.clientX - window.innerWidth / 2) * 0.012;
      targetY = (event.clientY - window.innerHeight / 2) * 0.008;
      requestPointerAnimation();
    };

    const resetPointer = () => {
      targetX = 0;
      targetY = 0;
      requestPointerAnimation();
    };

    const updateScrollProgress = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
      root.style.setProperty("--scroll-progress", `${progress}%`);
    };

    root.addEventListener("pointermove", handlePointerMove);
    root.addEventListener("pointerleave", resetPointer);
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerleave", resetPointer);
      window.removeEventListener("scroll", updateScrollProgress);
    };
  }, []);

  const scrollToHow = () => {
    document.getElementById("how-voice")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  return (
    <div className="landing-root performance-mode" ref={rootRef}>
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .landing-root {
          --bg: #12151b;
          --bg-2: #0d0f14;
          --panel: #1a1e26;
          --panel-2: #1f2430;
          --line: #262b35;
          --text: #eceef2;
          --muted: #8a93a3;
          --signal: #4fd1c5;
          --signal-dim: #2c5f5b;
          --voice: #f2a65a;
          --violet: #9b8cff;
          --coral: #ff6f91;
          --sky: #5ec8f2;

          background: var(--bg);
          color: var(--text);
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          overflow-x: clip;
          position: relative;
        }
        .landing-root * { box-sizing: border-box; }

        /* soft color-wash blobs used behind hero + section breaks */
        .glow { position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none; z-index: 0; }
        .glow-1 { width: 520px; height: 520px; top: -180px; right: -120px; background: radial-gradient(circle, rgba(155,140,255,0.35), transparent 70%); }
        .glow-2 { width: 420px; height: 420px; top: 120px; left: -160px; background: radial-gradient(circle, rgba(79,209,197,0.28), transparent 70%); }
        .glow-3 { width: 380px; height: 380px; bottom: -140px; right: 10%; background: radial-gradient(circle, rgba(242,166,90,0.14), transparent 70%); }

        .img-frame {
          position: relative; border-radius: 16px; overflow: hidden;
          background: linear-gradient(135deg, var(--violet), var(--signal) 45%, var(--voice) 100%);
        }
        .img-frame img { width: 100%; height: 100%; object-fit: cover; display: block; position: relative; z-index: 1; }
        .img-frame .img-caption {
          position: absolute; left: 14px; bottom: 12px; z-index: 2;
          font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; color: rgba(255,255,255,0.9);
          background: rgba(10,14,18,0.35); padding: 4px 9px; border-radius: 20px;
        }
        .display { font-family: 'Space Grotesk', sans-serif; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        .wrap { max-width: 1120px; margin: 0 auto; padding: 0 32px; }

        .reveal { opacity: 0; transform: translateY(22px); transition: opacity 0.7s ease, transform 0.7s ease; }
        .reveal.in { opacity: 1; transform: translateY(0); }

        /* ── nav ─────────────────────────────────────────────── */
        .nav {
          position: sticky; top: 0; z-index: 20;
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 32px; background: rgba(18,21,27,0.82); backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--line);
        }
        .nav-brand { display: flex; align-items: center; gap: 10px; }
        .brand-mark {
          width: 30px; height: 30px; border-radius: 8px;
          background: linear-gradient(135deg, var(--signal), var(--signal-dim));
          display: flex; align-items: center; justify-content: center;
          font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 14px; color: #0a1210;
        }
        .nav-brand span { font-family: 'Space Grotesk', sans-serif; font-weight: 600; font-size: 16px; }
        .nav-links { display: flex; align-items: center; gap: 28px; }
        .nav-links a { color: var(--muted); text-decoration: none; font-size: 13.5px; cursor: pointer; }
        .nav-links a:hover, .nav-links a:focus-visible { color: var(--text); }
        .nav-toggle { display: none; padding: 8px; border: 1px solid var(--line); border-radius: 8px; background: transparent; color: var(--text); font: inherit; font-size: 18px; line-height: 1; cursor: pointer; }
        .nav-cta {
          font-family: 'Inter', sans-serif; font-weight: 600; font-size: 13px;
          padding: 9px 16px; border-radius: 7px; border: 1px solid var(--signal);
          background: rgba(79,209,197,0.1); color: var(--signal); cursor: pointer;
        }

        /* ── hero ────────────────────────────────────────────── */
        .hero { position: relative; padding: 100px 32px 90px; overflow: hidden; }
        .hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 40px; align-items: center; max-width: 1120px; margin: 0 auto; }
        .eyebrow { color: var(--signal); font-size: 12.5px; margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
        .eyebrow .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--signal); animation: pulse 1.6s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
        .hero h1 {
          font-family: 'Space Grotesk', sans-serif; font-weight: 700;
          font-size: 46px; line-height: 1.12; margin: 0 0 18px; letter-spacing: -0.5px;
        }
        .hero p.sub { color: var(--muted); font-size: 16.5px; line-height: 1.6; max-width: 470px; margin: 0 0 30px; }
        .hero-actions { display: flex; gap: 14px; align-items: center; }
        .btn-primary {
          font-family: 'Inter', sans-serif; font-weight: 600; font-size: 14.5px;
          padding: 13px 22px; border-radius: 8px; border: none; cursor: pointer;
          background: linear-gradient(120deg, var(--signal), var(--sky) 55%, var(--violet));
          color: #0a1210;
        }
        .btn-ghost {
          font-family: 'Inter', sans-serif; font-weight: 500; font-size: 14px;
          padding: 13px 20px; border-radius: 8px; cursor: pointer;
          background: transparent; color: var(--text); border: 1px solid var(--line);
        }

        /* hero visual: animated signal path */
        .hero-visual { position: relative; height: 340px; }
        .signal-svg { width: 100%; height: 100%; }
        .signal-path { fill: none; stroke: var(--signal-dim); stroke-width: 1.5; }
        .signal-path.moving { stroke: var(--signal); stroke-dasharray: 6 10; animation: dash 3.2s linear infinite; }
        @keyframes dash { to { stroke-dashoffset: -160; } }
        .signal-node { fill: var(--bg); stroke: var(--signal); stroke-width: 1.5; }
        .signal-node-dot { fill: var(--signal); }
        .signal-node-label { fill: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; }

        /* ── stat strip ──────────────────────────────────────── */
        .stat-strip { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 66px 32px; background: linear-gradient(100deg, var(--bg-2), #111824); }
        .stat-grid { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 70px; align-items: center; }
        .stat-copy h2 { max-width: 540px; margin: 0 0 14px; font-family: 'Space Grotesk', sans-serif; font-size: 31px; line-height: 1.12; font-weight: 600; }
        .stat-copy p { color: var(--muted); font-size: 15px; line-height: 1.65; max-width: 470px; margin: 0; }
        .stat-pair { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .stat { padding-left: 20px; border-left: 1px solid var(--line); text-align: left; }
        .stat .num { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 38px; color: var(--signal); }
        .stat .num.voice { color: var(--voice); }
        .stat .lbl { color: var(--muted); font-size: 12.5px; line-height: 1.45; margin-top: 4px; }

        /* ── how it works ────────────────────────────────────── */
        .how { padding: 110px 32px; }
        .section-head { max-width: 620px; margin: 0 0 64px; }
        .section-eyebrow { color: var(--signal); font-family: 'IBM Plex Mono', monospace; font-size: 12px; margin-bottom: 10px; }
        .section-head h2 { font-family: 'Space Grotesk', sans-serif; font-size: 32px; margin: 0; font-weight: 600; letter-spacing: -0.3px; }

        .step-row { display: grid; grid-template-columns: 90px 1fr; gap: 30px; padding: 36px 0; border-top: 1px solid var(--line); }
        .step-row:last-child { border-bottom: 1px solid var(--line); }
        .step-n { font-family: 'Space Grotesk', sans-serif; font-size: 30px; color: var(--signal-dim); font-weight: 600; }
        .step-body h3 { font-family: 'Space Grotesk', sans-serif; font-size: 21px; margin: 0 0 8px; font-weight: 600; }
        .step-body p { color: var(--muted); font-size: 14.5px; line-height: 1.65; max-width: 560px; margin: 0 0 12px; }
        .step-tag {
          display: inline-block; font-family: 'IBM Plex Mono', monospace; font-size: 11px;
          color: var(--signal); background: rgba(79,209,197,0.08); border: 1px solid rgba(79,209,197,0.25);
          padding: 4px 10px; border-radius: 20px;
        }

        /* ── capabilities ────────────────────────────────────── */
        .capabilities { padding: 112px 32px; background: var(--bg-2); }
        .capabilities .section-head { max-width: 700px; margin-bottom: 42px; }
        .capabilities .section-head h2 { max-width: 650px; line-height: 1.12; }
        .capabilities .section-head p { color: var(--muted); font-size: 15px; line-height: 1.7; max-width: 620px; margin: 16px 0 0; }
        .cap-grid { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .cap-cell { position: relative; min-height: 225px; padding: 28px 26px; border: 1px solid var(--line); border-radius: 14px; background: linear-gradient(145deg, rgba(31,36,48,0.9), rgba(26,30,38,0.72)); transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease; }
        .cap-cell:hover { border-color: color-mix(in srgb, var(--cap-accent) 60%, var(--line)); box-shadow: 0 16px 34px rgba(0,0,0,0.22), 0 0 24px color-mix(in srgb, var(--cap-accent) 12%, transparent); transform: translateY(-4px); }
        .cap-cell h4 { font-family: 'Space Grotesk', sans-serif; font-size: 17px; line-height: 1.25; margin: 0 0 10px; font-weight: 600; }
        .cap-cell p { color: var(--muted); font-size: 13.5px; line-height: 1.65; margin: 0; }
        .cap-mark { width: 38px; height: 38px; border: 1px solid color-mix(in srgb, var(--cap-accent) 42%, var(--line)); border-radius: 10px; margin-bottom: 25px; display: flex; align-items: center; justify-content: center; color: var(--cap-accent); background: color-mix(in srgb, var(--cap-accent) 9%, transparent); transition: transform 180ms ease, background 180ms ease; }
        .cap-cell:hover .cap-mark { background: color-mix(in srgb, var(--cap-accent) 15%, transparent); transform: translateY(-2px); }
        .cap-mark svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.5; }

        /* ── product workflow ───────────────────────────────── */
        .workflow { position: relative; padding: 120px 32px 112px; overflow: hidden; isolation: isolate; background: linear-gradient(115deg, var(--bg) 0%, #121b27 45%, #171526 100%); background-size: 180% 180%; animation: ambient-shift 22s ease-in-out infinite alternate; }
        .workflow::before { position: absolute; inset: 0; z-index: -2; background: radial-gradient(circle at 14% 36%, rgba(79,209,197,0.12), transparent 22rem), radial-gradient(circle at 52% 42%, rgba(94,200,242,0.08), transparent 24rem), radial-gradient(circle at 88% 54%, rgba(155,140,255,0.1), transparent 23rem); content: ''; pointer-events: none; }
        .workflow::after { position: absolute; inset: 0; z-index: -1; opacity: 0.2; background-image: radial-gradient(circle, rgba(255,255,255,0.7) 0 1px, transparent 1.5px), radial-gradient(circle, rgba(79,209,197,0.7) 0 1px, transparent 1.5px); background-position: 12% 26%, 76% 62%; background-size: 190px 170px, 230px 210px; animation: particle-drift 28s linear infinite; content: ''; pointer-events: none; }
        .workflow-inner { max-width: 1120px; margin: 0 auto; }
        .workflow-head { max-width: 680px; margin-bottom: 60px; }
        .workflow-head h2 { font-family: 'Space Grotesk', sans-serif; font-size: 38px; line-height: 1.08; margin: 0 0 16px; font-weight: 600; letter-spacing: -0.5px; }
        .workflow-head p { max-width: 630px; color: var(--muted); font-size: 15.5px; line-height: 1.7; margin: 0; }
        .workflow-grid { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .workflow-grid::before { position: absolute; top: 116px; right: 13%; left: 13%; height: 1px; background: linear-gradient(90deg, var(--signal), var(--sky), var(--violet), var(--voice)); opacity: 0.55; content: ''; }
        .workflow-stage { position: relative; z-index: 1; min-height: 390px; padding: 24px; border: 1px solid rgba(138,147,163,0.2); border-radius: 16px; background: linear-gradient(145deg, rgba(34,40,52,0.82), rgba(26,30,38,0.68)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.035), 0 18px 50px rgba(0,0,0,0.16); transition: transform 300ms ease, border-color 300ms ease, box-shadow 300ms ease, background 300ms ease; }
        .workflow-stage:hover { border-color: rgba(79,209,197,0.52); background: linear-gradient(145deg, rgba(39,48,61,0.9), rgba(27,32,41,0.76)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 24px 60px rgba(0,0,0,0.28), 0 0 28px rgba(79,209,197,0.08); transform: translateY(-5px); }
        .workflow-number { display: block; color: var(--signal); font-family: 'Space Grotesk', sans-serif; font-size: 32px; line-height: 1; margin-bottom: 22px; opacity: 0.8; }
        .workflow-art { position: relative; height: 150px; margin-bottom: 24px; overflow: hidden; border: 1px solid rgba(138,147,163,0.2); border-radius: 12px; background: #10141b; }
        .workflow-art img { width: 100%; height: 100%; object-fit: cover; opacity: 0.72; }
        .camera-frame-lines { position: absolute; inset: 18px; border: 1px solid rgba(79,209,197,0.62); }
        .camera-frame-lines::before, .camera-frame-lines::after { position: absolute; width: 22px; height: 22px; border-color: var(--signal); border-style: solid; content: ''; }
        .camera-frame-lines::before { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
        .camera-frame-lines::after { right: -1px; bottom: -1px; border-width: 0 2px 2px 0; }
        .tracking-dots { position: absolute; inset: 0; background: radial-gradient(circle at 36% 45%, var(--signal) 0 2px, transparent 3px), radial-gradient(circle at 53% 36%, var(--signal) 0 2px, transparent 3px), radial-gradient(circle at 65% 53%, var(--signal) 0 2px, transparent 3px), radial-gradient(circle at 48% 72%, var(--signal) 0 2px, transparent 3px); animation: tracking 2.4s ease-in-out infinite; }
        .understand-art { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 13px; color: var(--text); }
        .understand-art span { padding: 8px 12px; border: 1px solid rgba(94,200,242,0.35); border-radius: 6px; background: rgba(94,200,242,0.08); font-family: 'IBM Plex Mono', monospace; font-size: 11px; }
        .understand-art span:last-child { border-color: rgba(155,140,255,0.42); background: rgba(155,140,255,0.1); font-family: 'Space Grotesk', sans-serif; font-size: 14px; }
        .understand-art i { width: 1px; height: 18px; background: linear-gradient(var(--sky), var(--violet)); }
        .speak-art { display: flex; align-items: center; justify-content: center; gap: 4px; background: radial-gradient(circle, rgba(242,166,90,0.13), transparent 65%), #10141b; }
        .speak-art::before { position: absolute; width: 40px; height: 40px; border: 1px solid var(--voice); border-radius: 50%; content: ''; opacity: 0.75; }
        .speak-art i { position: relative; z-index: 1; width: 3px; border-radius: 3px; background: var(--voice); animation: voice-wave 1.2s ease-in-out infinite alternate; }
        .speak-art i:nth-child(1) { height: 15px; animation-delay: -0.4s; }.speak-art i:nth-child(2) { height: 30px; animation-delay: -0.2s; }.speak-art i:nth-child(3) { height: 46px; }.speak-art i:nth-child(4) { height: 25px; animation-delay: -0.3s; }.speak-art i:nth-child(5) { height: 13px; animation-delay: -0.5s; }
        .workflow-stage h3 { font-family: 'Space Grotesk', sans-serif; font-size: 21px; margin: 0 0 8px; font-weight: 600; }
        .workflow-stage p { color: var(--muted); font-size: 13.5px; line-height: 1.6; margin: 0; }
        .communication-flow { position: relative; margin-top: 56px; padding: 38px 34px 30px; overflow: hidden; border: 1px solid rgba(138,147,163,0.24); border-radius: 22px; background: linear-gradient(135deg, rgba(26,30,38,0.92), rgba(19,23,32,0.78)); box-shadow: 0 24px 70px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04); }
        .communication-flow::before { position: absolute; inset: -40% 22% 45%; background: radial-gradient(circle, rgba(79,209,197,0.12), transparent 65%); content: ''; pointer-events: none; }
        .communication-flow::after { position: absolute; right: 12%; bottom: -55%; left: 38%; height: 100%; background: radial-gradient(circle, rgba(155,140,255,0.1), transparent 65%); content: ''; pointer-events: none; }
        .flow-stages { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 42px 1.15fr 42px 1.8fr 42px 1fr; align-items: center; gap: 10px; }
        .flow-stage { min-width: 0; padding: 8px 4px; text-align: center; transition: transform 200ms ease; }
        .flow-stage:hover { transform: translateY(-4px); }
        .flow-stage-number { display: block; margin-bottom: 15px; color: var(--signal); font-family: 'IBM Plex Mono', monospace; font-size: 11px; }
        .flow-stage h3 { margin: 16px 0 6px; color: var(--text); font-family: 'Space Grotesk', sans-serif; font-size: 16px; font-weight: 600; }
        .flow-stage-label { color: var(--muted); font-size: 11.5px; line-height: 1.45; }
        .flow-icon { position: relative; display: grid; width: 88px; height: 88px; margin: 0 auto; place-items: center; border: 1px solid rgba(79,209,197,0.35); border-radius: 22px; background: rgba(79,209,197,0.06); color: var(--signal); transition: transform 300ms ease, box-shadow 300ms ease; }
        .flow-stage:hover .flow-icon { transform: scale(1.06); }
        .flow-icon svg { width: 40px; height: 40px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.2; }
        .flow-stage:first-child .flow-icon::after { position: absolute; inset: 8px; border: 1px solid currentColor; border-radius: 18px; content: ''; opacity: 0; animation: hand-pulse 2.8s ease-out infinite; }
        .flow-stage:first-child .flow-icon::before { position: absolute; inset: 18px; background: radial-gradient(circle at 30% 35%, currentColor 0 2px, transparent 3px), radial-gradient(circle at 70% 55%, currentColor 0 2px, transparent 3px), radial-gradient(circle at 45% 78%, currentColor 0 2px, transparent 3px); content: ''; opacity: 0; animation: tracking-flicker 2.8s ease-in-out infinite; }
        .flow-stage:nth-child(3) .flow-icon { border-color: rgba(155,140,255,0.4); background: rgba(155,140,255,0.07); color: var(--violet); }
        .flow-stage:nth-child(7) .flow-icon { border-color: rgba(242,166,90,0.4); background: rgba(242,166,90,0.07); color: var(--voice); }
        .flow-connector { position: relative; height: 1px; background: linear-gradient(90deg, rgba(79,209,197,0.2), rgba(155,140,255,0.65), rgba(242,166,90,0.2)); transform: scaleX(0); transform-origin: left; }
        .reveal.in .flow-connector { animation: connector-draw 900ms 700ms ease-out forwards; }
        .flow-connector::after { position: absolute; top: 50%; left: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--signal); box-shadow: 0 0 12px var(--signal); content: ''; transform: translateY(-50%); animation: flow-particle 2.8s linear infinite; }
        .flow-connector:nth-of-type(4)::after { animation-delay: 0.9s; }
        .flow-connector:nth-of-type(6)::after { animation-delay: 1.8s; background: var(--violet); box-shadow: 0 0 12px var(--violet); }
        .landmark-icon { position: relative; width: 54px; height: 54px; margin: 0 auto; }
        .landmark-icon span { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: currentColor; box-shadow: 0 0 9px currentColor; }
        .landmark-icon span:nth-child(1) { top: 7px; left: 24px; }.landmark-icon span:nth-child(2) { top: 21px; left: 11px; }.landmark-icon span:nth-child(3) { top: 21px; right: 10px; }.landmark-icon span:nth-child(4) { bottom: 9px; left: 17px; }.landmark-icon span:nth-child(5) { right: 17px; bottom: 9px; }
        .landmark-icon::before, .landmark-icon::after { position: absolute; top: 25px; left: 14px; width: 29px; height: 1px; background: currentColor; content: ''; transform: rotate(30deg); opacity: 0.62; }.landmark-icon::after { transform: rotate(-30deg); }
        .translate-stage { min-width: 0; }
        .translate-card { display: flex; min-height: 150px; flex-direction: column; justify-content: center; padding: 18px 20px; border: 1px solid rgba(155,140,255,0.34); border-radius: 12px; background: linear-gradient(145deg, rgba(155,140,255,0.1), rgba(79,209,197,0.04)); text-align: left; }
        .translate-label { display: block; margin-bottom: 7px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 10px; letter-spacing: 0.02em; }
        .translate-raw { color: #b2bdc8; font-family: 'IBM Plex Mono', monospace; font-size: 12px; line-height: 1.5; animation: phrase-in 3.6s ease-in-out infinite; }
        .translate-line { position: relative; display: block; width: 100%; height: 10px; margin: 10px 0 11px; background: linear-gradient(90deg, transparent, var(--violet), transparent); opacity: 0.65; }
        .translate-line::after { position: absolute; top: 50%; left: 0; width: 5px; height: 5px; border-radius: 50%; background: var(--signal); box-shadow: 0 0 10px var(--signal); content: ''; transform: translateY(-50%); animation: translate-particle 1.8s linear infinite; }
        .translate-natural { position: relative; display: inline-block; color: #fff; font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 500; line-height: 1.25; animation: sentence-shimmer 3.6s ease-in-out infinite; }
        .voice-visual { display: flex; align-items: center; justify-content: center; gap: 3px; height: 54px; color: var(--voice); }
        .voice-visual::before { width: 25px; height: 25px; margin-right: 5px; border: 1px solid currentColor; border-radius: 50%; content: ''; opacity: 0.8; }
        .voice-visual i { display: block; width: 3px; border-radius: 3px; background: currentColor; animation: voice-wave 1.1s ease-in-out infinite alternate; }
        .voice-visual i:nth-child(2) { height: 15px; }.voice-visual i:nth-child(3) { height: 31px; animation-delay: -.25s; }.voice-visual i:nth-child(4) { height: 43px; animation-delay: -.1s; }.voice-visual i:nth-child(5) { height: 24px; animation-delay: -.35s; }.voice-visual i:nth-child(6) { height: 12px; }
        .flow-caption { position: relative; z-index: 1; margin: 34px 0 0; color: var(--muted); font-family: 'Space Grotesk', sans-serif; font-size: 14px; text-align: center; }
        .flow-caption strong { color: var(--text); font-weight: 500; }
        .reveal.in .flow-stage { animation: flow-stage-in 520ms ease both, active-stage 9.6s 1s ease-in-out infinite; }
        @keyframes flow-particle { from { left: -4px; opacity: 0; } 15% { opacity: 1; } to { left: calc(100% + 4px); opacity: 0; } }
        @keyframes connector-draw-vertical { to { transform: scaleY(1); } }
        @keyframes connector-draw { to { transform: scaleX(1); } }
        @keyframes ambient-shift { to { background-position: 100% 80%; } }
        @keyframes particle-drift { to { background-position: 22% 34%, 68% 52%; } }
        @keyframes hand-pulse { 0% { transform: scale(0.7); opacity: 0.65; } 70%, 100% { transform: scale(1.3); opacity: 0; } }
        @keyframes tracking-flicker { 0%, 68%, 100% { opacity: 0; } 72%, 88% { opacity: 0.65; } }
        @keyframes phrase-in { 0%, 12% { opacity: 0.48; transform: translateY(3px); } 26%, 82% { opacity: 1; transform: translateY(0); } 94%, 100% { opacity: 0.48; transform: translateY(-2px); } }
        @keyframes sentence-shimmer { 0%, 28% { text-shadow: 0 0 0 transparent; } 42% { text-shadow: 0 0 16px rgba(155,140,255,0.55); } 58%, 100% { text-shadow: 0 0 0 transparent; } }
        @keyframes active-stage { 0%, 20% { box-shadow: inset 0 1px 0 rgba(255,255,255,0.035), 0 18px 50px rgba(0,0,0,0.16); } 9%, 15% { box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 20px 52px rgba(0,0,0,0.22), 0 0 24px rgba(79,209,197,0.12); } 100% { box-shadow: inset 0 1px 0 rgba(255,255,255,0.035), 0 18px 50px rgba(0,0,0,0.16); } }
        .reveal.in .flow-stage:nth-child(1) { animation-delay: 80ms, 1s; }.reveal.in .flow-stage:nth-child(3) { animation-delay: 220ms, 3.4s; }.reveal.in .flow-stage:nth-child(5) { animation-delay: 360ms, 5.8s; }.reveal.in .flow-stage:nth-child(7) { animation-delay: 500ms, 8.2s; }
        @media (prefers-reduced-motion: reduce) { .workflow, .workflow::after, .tracking-dots, .flow-connector::after, .flow-stage:first-child .flow-icon::after, .flow-stage:first-child .flow-icon::before, .translate-raw, .translate-natural, .voice-visual i, .reveal.in .flow-stage { animation: none; } .reveal.in .flow-connector { transform: scaleX(1); } }
        @keyframes translate-particle { from { left: 0; opacity: 0; } 20% { opacity: 1; } to { left: calc(100% - 5px); opacity: 0; } }
        @keyframes flow-stage-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes tracking { 50% { transform: translate(5px, -4px); opacity: 0.5; } }
        @keyframes voice-wave { to { transform: scaleY(0.45); opacity: 0.58; } }
        @keyframes flow-particle-vertical { from { top: -4px; opacity: 0; } 15% { opacity: 1; } to { top: calc(100% + 4px); opacity: 0; } }

        .experience { position: relative; padding: 112px 32px; overflow: hidden; background: radial-gradient(circle at 68% 50%, rgba(79,209,197,0.08), transparent 24rem), radial-gradient(circle at 93% 54%, rgba(155,140,255,0.08), transparent 21rem), var(--bg); }
        .experience-inner { max-width: 1120px; margin: 0 auto; }
        .experience-layout { display: grid; grid-template-columns: 0.8fr 1.2fr; gap: 62px; align-items: center; }
        .experience-copy h2, .trust-copy h2, .language-copy h2 { font-family: 'Space Grotesk', sans-serif; font-size: 34px; line-height: 1.1; margin: 0 0 15px; font-weight: 600; }
        .experience-copy p, .trust-copy p, .language-copy p { color: var(--muted); font-size: 15px; line-height: 1.7; margin: 0; }
        .experience-copy .section-eyebrow { margin-bottom: 14px; }
        .experience-note { display: block; margin-top: 20px; color: #a4aebb; font-family: 'IBM Plex Mono', monospace; font-size: 11px; line-height: 1.6; }
        .experience-preview { position: relative; padding: 12px; border: 1px solid rgba(138,147,163,0.28); border-radius: 20px; background: linear-gradient(145deg, rgba(35,43,56,0.9), rgba(20,25,34,0.86)); box-shadow: 0 25px 70px rgba(0,0,0,0.3), 0 0 54px rgba(79,209,197,0.06); transition: transform 350ms ease, box-shadow 350ms ease; }
        .experience-preview:hover { box-shadow: 0 30px 78px rgba(0,0,0,0.36), 0 0 62px rgba(79,209,197,0.1); transform: translateY(-4px) rotateX(1deg) rotateY(-1deg); }
        .meeting-window { position: relative; min-height: 365px; overflow: hidden; border: 1px solid rgba(138,147,163,0.16); border-radius: 12px; background: #0f141b; }
        .meeting-topbar { display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 15px; border-bottom: 1px solid rgba(138,147,163,0.16); background: #171e28; color: #b7c1cd; font-size: 11px; }
        .meeting-dots { display: flex; gap: 5px; }.meeting-dots i { width: 6px; height: 6px; border-radius: 50%; background: #53616e; }.meeting-dots i:first-child { background: var(--signal); }
        .meeting-body { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 220px; min-height: 275px; }
        .participant-space { position: relative; display: grid; place-items: center; overflow: hidden; background: radial-gradient(ellipse at 50% 100%, #293a45 0, #17232e 42%, #11171f 75%); }
        .participant-space::before { position: absolute; width: 150px; height: 150px; border: 1px solid rgba(79,209,197,0.14); border-radius: 50%; box-shadow: 0 0 0 28px rgba(79,209,197,0.03); content: ''; }
        .participant-silhouette { position: relative; width: 98px; height: 145px; opacity: 0.4; }.participant-silhouette::before { position: absolute; top: 4px; left: 34px; width: 31px; height: 31px; border-radius: 50%; background: #8299a1; content: ''; }.participant-silhouette::after { position: absolute; bottom: 0; left: 8px; width: 82px; height: 101px; border-radius: 48% 48% 8px 8px; background: linear-gradient(130deg, #7d949d, #405965); content: ''; }
        .participant-label { position: absolute; bottom: 13px; left: 15px; color: #aab7c1; font-family: 'IBM Plex Mono', monospace; font-size: 10px; }
        .setu-panel { position: relative; padding: 20px 17px; border-left: 1px solid rgba(79,209,197,0.2); background: linear-gradient(160deg, rgba(22,35,42,0.97), rgba(20,25,35,0.98)); animation: panel-arrive 900ms 260ms ease both; }
        .setu-panel::before { position: absolute; top: 0; right: 0; left: 0; height: 2px; background: linear-gradient(90deg, var(--signal), var(--violet)); content: ''; }
        .setu-panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 29px; }.setu-panel-header strong { color: var(--signal); font-family: 'Space Grotesk', sans-serif; font-size: 14px; letter-spacing: 0.08em; }.setu-panel-header span { width: 6px; height: 6px; border-radius: 50%; background: var(--signal); box-shadow: 0 0 10px var(--signal); }
        .setu-listening { color: #aebbc6; font-size: 11px; }.setu-listening b { display: block; margin-top: 4px; color: var(--text); font-weight: 500; }
        .detected-line { margin-top: 26px; color: #80909b; font-family: 'IBM Plex Mono', monospace; font-size: 10px; line-height: 1.5; }.detected-line span { display: block; margin-top: 5px; color: #b6c2cc; }
        .setu-sentence { margin: 22px 0 0; color: #fff; font-family: 'Space Grotesk', sans-serif; font-size: 19px; line-height: 1.17; text-shadow: 0 0 18px rgba(155,140,255,0.22); animation: sentence-settle 1.8s 700ms ease both; }
        .setu-speaking { display: flex; align-items: center; gap: 7px; margin-top: 22px; color: var(--voice); font-size: 10px; }.setu-speaking i { width: 6px; height: 6px; border-radius: 50%; background: var(--voice); box-shadow: 0 0 10px var(--voice); animation: voice-dot 2s ease-in-out infinite; }
        .setu-wave { display: flex; align-items: center; gap: 2px; height: 22px; margin-top: 10px; }.setu-wave i { width: 2px; border-radius: 2px; background: var(--voice); animation: mini-wave 1s ease-in-out infinite alternate; }.setu-wave i:nth-child(1) { height: 8px; }.setu-wave i:nth-child(2) { height: 15px; animation-delay: -.2s; }.setu-wave i:nth-child(3) { height: 21px; animation-delay: -.4s; }.setu-wave i:nth-child(4) { height: 13px; animation-delay: -.1s; }.setu-wave i:nth-child(5) { height: 7px; animation-delay: -.3s; }
        .meeting-controls { display: flex; align-items: center; justify-content: space-between; min-height: 49px; padding: 0 14px; border-top: 1px solid rgba(138,147,163,0.16); background: #151c25; color: #9da9b5; font-family: 'IBM Plex Mono', monospace; font-size: 10px; }.meeting-controls span { display: flex; align-items: center; gap: 6px; }.meeting-controls b { color: var(--signal); font-weight: 400; }.meeting-controls .mic { color: var(--voice); }
        @keyframes panel-arrive { from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); } } @keyframes sentence-settle { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: translateY(0); } } @keyframes voice-dot { 50% { opacity: .45; transform: scale(.7); } } @keyframes mini-wave { to { transform: scaleY(.45); opacity: .55; } }
        .platforms { padding: 86px 32px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: var(--bg-2); }
        .platforms-inner { max-width: 1120px; margin: 0 auto; display: flex; align-items: end; justify-content: space-between; gap: 40px; }
        .platforms h2 { max-width: 470px; margin: 0; font-family: 'Space Grotesk', sans-serif; font-size: 30px; line-height: 1.12; font-weight: 600; }
        .platforms p { max-width: 420px; margin: 12px 0 0; color: var(--muted); font-size: 14px; line-height: 1.6; }
        .platform-list { display: flex; gap: 10px; }
        .platform-list span { padding: 13px 15px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); color: #c6ced8; font-family: 'Space Grotesk', sans-serif; font-size: 13px; }
        .trust { padding: 112px 32px; background: linear-gradient(115deg, #111923, var(--bg)); }
        .trust-layout { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .privacy-visual { position: relative; min-height: 260px; display: flex; align-items: center; justify-content: center; }
        .privacy-ring { position: absolute; width: 210px; height: 210px; border: 1px solid rgba(79,209,197,0.24); border-radius: 50%; box-shadow: 0 0 0 28px rgba(79,209,197,0.035), 0 0 0 56px rgba(79,209,197,0.02); }
        .privacy-lock { position: relative; z-index: 1; display: grid; width: 74px; height: 74px; place-items: center; border: 1px solid var(--signal); border-radius: 20px; background: rgba(79,209,197,0.1); color: var(--signal); }
        .privacy-lock svg { width: 32px; height: 32px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.5; }
        .privacy-path { position: absolute; top: 50%; left: 8%; width: 84%; height: 1px; background: linear-gradient(90deg, transparent, var(--signal), transparent); opacity: 0.5; }
        .privacy-caption { position: absolute; bottom: 0; color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 10px; }
        .language { padding: 112px 32px; background: var(--bg-2); }
        .language-layout { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: 0.75fr 1.25fr; gap: 80px; align-items: center; }
        .language-card { min-height: 215px; display: grid; place-items: center; padding: 28px; border: 1px solid var(--line); border-radius: 16px; background: radial-gradient(circle at 50% 10%, rgba(155,140,255,0.12), transparent 60%), var(--panel); text-align: center; }
        .language-card p { margin: 0; color: var(--text); font-family: 'Space Grotesk', sans-serif; font-size: 26px; line-height: 1.2; }
        .language-card small { display: block; margin-top: 12px; color: var(--signal); font-family: 'IBM Plex Mono', monospace; font-size: 11px; }
        .language-sentence { animation: language-switch 9s ease-in-out infinite; }
        @keyframes language-switch { 0%, 28% { opacity: 1; transform: translateY(0); } 33%, 38% { opacity: 0; transform: translateY(7px); } 43%, 61% { opacity: 1; transform: translateY(0); } 66%, 71% { opacity: 0; transform: translateY(7px); } 76%, 94% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .language-sentence, .setu-panel, .setu-sentence, .setu-speaking i, .setu-wave i { animation: none; } }

        /* ── final cta ───────────────────────────────────────── */
        .final-cta { padding: 120px 32px; text-align: center; }
        .final-cta h2 { font-family: 'Space Grotesk', sans-serif; font-size: 34px; margin: 0 0 16px; font-weight: 600; }
        .final-cta p { color: var(--muted); font-size: 15.5px; margin: 0 0 32px; }

        footer { border-top: 1px solid var(--line); padding: 26px 32px; }
        .footer-row { max-width: 1120px; margin: 0 auto; display: flex; justify-content: space-between; color: var(--muted); font-size: 12px; font-family: 'IBM Plex Mono', monospace; }

        @media (max-width: 860px) {
          .hero-grid { grid-template-columns: 1fr; }
          .hero-visual { height: 220px; }
          .stat-grid { grid-template-columns: 1fr; }
          .stat-pair { max-width: 520px; }
          .cap-grid { grid-template-columns: 1fr; }
          .workflow-grid { grid-template-columns: 1fr; }
          .workflow-grid::before { top: 8%; right: auto; bottom: 8%; left: 34px; width: 1px; height: auto; background: linear-gradient(var(--signal), var(--sky), var(--violet), var(--voice)); }
          .workflow-stage { min-height: 0; padding: 22px; }
          .workflow-art { height: 180px; }
          .communication-flow { padding: 28px 18px; }
          .flow-stages { grid-template-columns: 1fr; gap: 0; }
          .flow-connector { width: 1px; height: 34px; margin: 0 auto; background: linear-gradient(var(--signal), var(--violet)); }
          .flow-connector { transform: scaleY(0); transform-origin: top; }
          .reveal.in .flow-connector { animation-name: connector-draw-vertical; }
          .flow-connector::after { top: -4px; left: 50%; animation-name: flow-particle-vertical; }
          .flow-stage { padding: 12px 4px; }
          .flow-caption { margin-top: 24px; }
          @media (prefers-reduced-motion: reduce) { .reveal.in .flow-connector { transform: scaleY(1); } }
          .step-row { grid-template-columns: 1fr; }
          .experience-layout, .trust-layout, .language-layout { grid-template-columns: 1fr; gap: 42px; }
          .platforms-inner { align-items: flex-start; flex-direction: column; }
          .platform-list { flex-wrap: wrap; }
        }

        @media (max-width: 560px) {
          .hero, .how, .capabilities, .workflow, .experience, .trust, .language { padding-right: 20px; padding-left: 20px; }
          .stat-strip { padding-right: 20px; padding-left: 20px; }
          .stat-pair { grid-template-columns: 1fr; gap: 17px; }
          .stat { padding-left: 14px; }
          .experience-preview { padding: 9px; }
          .meeting-body { grid-template-columns: 1fr; }
          .participant-space { min-height: 150px; }
          .setu-panel { min-height: 290px; border-top: 1px solid rgba(79,209,197,0.2); border-left: 0; }
          .meeting-controls { gap: 8px; font-size: 9px; }
          .platform-list span { flex: 1 1 130px; text-align: center; }
          .footer-row { align-items: flex-start !important; flex-direction: column; gap: 12px; }
        }
        @media (max-width: 720px) {
          .nav { position: sticky; padding: 14px 20px; }
          .nav-toggle { display: block; }
          .nav-links { position: absolute; top: calc(100% + 1px); right: 20px; left: 20px; display: none; flex-direction: column; align-items: stretch; gap: 0; padding: 8px; border: 1px solid var(--line); border-radius: 12px; background: rgba(18,21,27,0.97); box-shadow: 0 18px 40px rgba(0,0,0,0.3); }
          .nav-links.is-open { display: flex; }
          .nav-links a { padding: 13px 12px; border-bottom: 1px solid rgba(38,43,53,0.75); }
          .nav-links a:last-child { border-bottom: 0; }
          .nav-cta { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .nav-links { transition: none; } }

        /* sharpen the first viewport and give tablet layouts more room to breathe */
        .landing-root { background: radial-gradient(circle at 78% 4%, rgba(94,200,242,0.08), transparent 28rem), var(--bg); }
        .landing-root > .hero,
        .landing-root > .stat-strip,
        .landing-root > .capabilities,
        .landing-root > .workflow,
        .landing-root > .experience,
        .landing-root > .platforms,
        .landing-root > .trust,
        .landing-root > .language,
        .landing-root > .final-cta { content-visibility: auto; contain-intrinsic-size: 700px; }
        .workflow { background-size: 100% 100%; animation: none; contain: paint; }
        .workflow::after { opacity: 0.1; animation: none; }
        .reveal.in .flow-stage { animation-name: flow-stage-in; }
        .flow-connector::after { animation: none; opacity: 0.7; }
        .landing-root { --mouse-x: 0px; --mouse-y: 0px; --scroll-progress: 0%; scroll-behavior: smooth; }
        .landing-root::after { position: fixed; top: 0; left: 0; z-index: 30; width: var(--scroll-progress); height: 2px; background: linear-gradient(90deg, var(--signal), var(--sky), var(--violet)); box-shadow: 0 0 14px rgba(79,209,197,0.5); content: ''; pointer-events: none; }
        .scroll-progress { position: fixed; top: 2px; right: 0; left: 0; z-index: 29; height: 1px; background: rgba(138,147,163,0.12); pointer-events: none; }
        .scroll-progress span { display: block; width: var(--scroll-progress); height: 100%; background: rgba(255,255,255,0.18); }
        .nav { box-shadow: 0 8px 30px rgba(0,0,0,0.12); }
        .nav-links a { position: relative; transition: color 180ms ease; }
        .nav-links a::after { position: absolute; right: 0; bottom: -8px; left: 0; height: 1px; background: var(--signal); content: ''; opacity: 0; transform: scaleX(0); transition: opacity 180ms ease, transform 180ms ease; }
        .nav-links a:hover::after, .nav-links a:focus-visible::after { opacity: 1; transform: scaleX(1); }
        .hero { padding-top: 84px; }
        .hero-grid { gap: clamp(36px, 6vw, 84px); }
        .hero h1 { max-width: 560px; font-size: clamp(42px, 5vw, 66px); letter-spacing: -1.6px; }
        .hero p.sub { max-width: 500px; }
        .hero-visual { min-height: 390px; height: clamp(390px, 42vw, 500px); padding: 16px; border: 1px solid rgba(138,147,163,0.28); border-radius: 22px; background: linear-gradient(145deg, rgba(35,43,56,0.88), rgba(20,25,34,0.78)); box-shadow: 0 26px 70px rgba(0,0,0,0.3), 0 0 50px rgba(79,209,197,0.07); transform: translate3d(var(--mouse-x), var(--mouse-y), 0); transition: transform 120ms ease-out; will-change: transform; }
        .hero-visual .img-frame { border-radius: 14px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1); }
        .hero-visual .img-frame::after { position: absolute; inset: 0; z-index: 2; background: linear-gradient(180deg, rgba(10,14,18,0.04), transparent 48%, rgba(10,14,18,0.55)); content: ''; pointer-events: none; }
        .hero-visual .img-caption { z-index: 3; padding: 6px 10px; border: 1px solid rgba(79,209,197,0.3); border-radius: 6px; background: rgba(10,14,18,0.62); color: var(--signal); }
        .hero-visual .signal-svg { z-index: 4; }
        .btn-primary, .btn-ghost, .nav-cta { transition: transform 180ms ease, border-color 180ms ease, background 180ms ease, box-shadow 180ms ease; }
        .btn-primary:hover, .nav-cta:hover { box-shadow: 0 10px 28px rgba(79,209,197,0.18); transform: translateY(-2px); }
        .btn-ghost:hover { border-color: rgba(79,209,197,0.5); background: rgba(79,209,197,0.06); transform: translateY(-2px); }
        .stat-strip { position: relative; }
        .stat-strip::before { position: absolute; top: -1px; left: 0; width: 22%; height: 2px; background: linear-gradient(90deg, var(--signal), transparent); content: ''; }

        @media (max-width: 980px) and (min-width: 721px) {
          .wrap, .hero-grid, .stat-grid, .workflow-inner, .experience-inner, .platforms-inner, .trust-layout, .language-layout { max-width: 900px; }
          .hero { padding-top: 68px; padding-bottom: 70px; }
          .hero-grid { gap: 32px; }
          .hero h1 { font-size: 52px; }
          .hero-visual { min-height: 330px; height: 330px; }
          .cap-grid { grid-template-columns: repeat(2, 1fr); }
          .workflow-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; }
          .workflow-stage { padding: 18px; }
          .workflow-art { height: 135px; }
          .workflow-stage h3 { font-size: 18px; }
        }

        @media (max-width: 560px) {
          .hero { padding-top: 56px; padding-bottom: 62px; }
          .hero h1 { font-size: clamp(39px, 12vw, 52px); letter-spacing: -1px; }
          .hero-actions { align-items: stretch; flex-direction: column; }
          .btn-primary, .btn-ghost { width: 100%; }
          .hero-visual { min-height: 280px; height: 76vw; padding: 9px; border-radius: 16px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .landing-root { scroll-behavior: auto; }
          .hero-visual { transform: none; transition: none; }
        }

        .landing-root.performance-mode .glow { display: none; }
        .landing-root.performance-mode * { animation: none !important; transition: none !important; }
        .landing-root.performance-mode .reveal { opacity: 1; transform: none; }
        .landing-root.performance-mode .hero-visual { transform: none; }
        .landing-root.performance-mode .workflow::before,
        .landing-root.performance-mode .workflow::after,
        .landing-root.performance-mode .communication-flow::before,
        .landing-root.performance-mode .communication-flow::after { display: none; }
        .landing-root.performance-mode .workflow-stage,
        .landing-root.performance-mode .communication-flow { background: var(--panel); box-shadow: none; }
        .landing-root.performance-mode .workflow-stage:hover,
        .landing-root.performance-mode .flow-stage:hover { transform: none; }
        .landing-root.performance-mode .flow-connector::after { display: none; }
        @keyframes workflow-beat {
          0%, 8%, 100% { opacity: 0.62; transform: translateY(0); }
          12%, 24% { opacity: 1; transform: translateY(-3px); }
          28% { opacity: 0.62; transform: translateY(0); }
        }
        .landing-root.performance-mode .workflow-stage {
          animation: workflow-beat 14s ease-in-out infinite !important;
          will-change: opacity, transform;
        }
        .landing-root.performance-mode .workflow-grid > .reveal:nth-child(1) .workflow-stage { animation-delay: 0s !important; }
        .landing-root.performance-mode .workflow-grid > .reveal:nth-child(2) .workflow-stage { animation-delay: -4.66s !important; }
        .landing-root.performance-mode .workflow-grid > .reveal:nth-child(3) .workflow-stage { animation-delay: -9.33s !important; }
        .landing-root.performance-mode .flow-stage {
          animation: workflow-beat 14s ease-in-out infinite !important;
          will-change: opacity, transform;
        }
        .landing-root.performance-mode .flow-stages > .flow-stage:nth-of-type(1) { animation-delay: 0s !important; }
        .landing-root.performance-mode .flow-stages > .flow-stage:nth-of-type(3) { animation-delay: -3.5s !important; }
        .landing-root.performance-mode .flow-stages > .flow-stage:nth-of-type(5) { animation-delay: -7s !important; }
        .landing-root.performance-mode .flow-stages > .flow-stage:nth-of-type(7) { animation-delay: -10.5s !important; }
      `}</style>

      <div className="glow glow-1" />
      <div className="glow glow-2" />
      <div className="glow glow-3" />

      {/* nav */}
      <div className="nav">
        <div className="nav-brand">
          <div className="brand-mark">S</div>
          <span>Setu</span>
        </div>
        <div className="nav-links">
          <a href="#how-voice" onClick={scrollToHow}>How it works</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#experience">Experience</a>
          <a href="#trust">Trust</a>
        </div>
        <button className="nav-cta" onClick={onLaunch}>Start communicating</button>
        <button className="nav-toggle" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? "×" : "☰"}</button>
      </div>

      {/* hero */}
      <div className="hero">
        <div className="hero-grid">
          <div className={`reveal ${heroIn ? "in" : ""}`}>
            <div className="eyebrow mono"><span className="dot" />SIGN-TO-VOICE COMMUNICATION</div>
            <h1>Sign language,<br />spoken instantly.</h1>
            <p className="sub">Setu turns Indian Sign Language into natural, spoken communication for the video calls you already use.</p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={onLaunch}>Start communicating</button>
              <button className="btn-ghost" onClick={scrollToHow}>See how it works</button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="img-frame" style={{ width: "100%", height: "100%" }}>
              <img src={IMAGES.hero} alt="A person signing to their camera" />
              <span className="img-caption">Live sign capture</span>
            </div>
            <svg className="signal-svg" viewBox="0 0 400 340" style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
              <path className="signal-path moving" d="M40 60 C 120 60, 100 170, 200 170 S 280 280, 360 280" />
              {[
                { x: 40, y: 60, l: "CAPTURE" },
                { x: 200, y: 170, l: "REFINE" },
                { x: 360, y: 280, l: "SPEAK" },
              ].map((p, i) => (
                <g key={i}>
                  <circle className="signal-node" cx={p.x} cy={p.y} r="7" />
                  <circle className="signal-node-dot" cx={p.x} cy={p.y} r="2.4" />
                  <text className="signal-node-label" x={p.x - 28} y={p.y + 26}>{p.l}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* stat strip */}
      <div className="stat-strip">
        <div className="stat-grid">
          <div className="stat-copy">
            <h2>Communication should never depend on who can hear a voice.</h2>
            <p>Setu helps signed conversations move naturally into shared spaces, giving people a direct way to participate in the video calls they already rely on.</p>
          </div>
          <div className="stat-pair">
            <div className="stat">
              <div className="num">18M+</div>
              <div className="lbl">Indian Sign Language users in India</div>
            </div>
            <div className="stat">
              <div className="num voice">&lt;250ms</div>
              <div className="lbl">Target end-to-end responsiveness</div>
            </div>
          </div>
        </div>
      </div>

      {/* capabilities */}
      <div className="capabilities" id="capabilities">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div className="section-eyebrow">CAPABILITIES</div>
              <h2>Built for real conversations. Designed for everyday communication.</h2>
              <p>Setu brings Indian Sign Language closer to natural, real-time voice communication across the platforms people already use.</p>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <div className="cap-grid">
            {CAPABILITIES.map((c) => (
              <div className="cap-cell" key={c.title} style={{ "--cap-accent": c.hue }}>
                <div className="cap-mark">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={c.icon} /></svg>
                </div>
                <h4>{c.title}</h4>
                <p>{c.copy}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <section className="workflow" id="how-voice">
        <div className="workflow-inner">
          <Reveal>
            <div className="workflow-head">
              <div className="section-eyebrow">HOW SETU WORKS</div>
              <h2>From Sign to Voice, Naturally.</h2>
              <p>Setu transforms Indian Sign Language into natural spoken communication in real time — helping conversations flow without an interpreter in the middle.</p>
            </div>
          </Reveal>

          <div className="workflow-grid">
            <Reveal delay={80}>
              <article className="workflow-stage">
                <span className="workflow-number">01</span>
                <div className="workflow-art">
                  <img src={IMAGES.hero} alt="A person using Indian Sign Language in front of a camera" loading="lazy" decoding="async" />
                  <span className="camera-frame-lines" />
                  <span className="tracking-dots" />
                </div>
                <h3>Sign</h3>
                <p>Express naturally. Setu sees the movement of your hands, face, and posture as you sign.</p>
              </article>
            </Reveal>

            <Reveal delay={160}>
              <article className="workflow-stage">
                <span className="workflow-number">02</span>
                <div className="workflow-art understand-art">
                  <span>Me station go now</span><i /><span>I need to go to the station now.</span>
                </div>
                <h3>Understand</h3>
                <p>AI interprets your meaning and shapes it into a clear, natural sentence.</p>
              </article>
            </Reveal>

            <Reveal delay={240}>
              <article className="workflow-stage">
                <span className="workflow-number">03</span>
                <div className="workflow-art speak-art" aria-label="Animated voice waveform">
                  {[1, 2, 3, 4, 5].map((bar) => <i key={bar} />)}
                </div>
                <h3>Speak</h3>
                <p>Your message reaches the room as natural voice, ready for the video meeting.</p>
              </article>
            </Reveal>
          </div>

          <Reveal delay={300}>
            <div className="communication-flow" aria-label="Setu communication flow">
              <div className="flow-stages">
                <div className="flow-stage">
                  <span className="flow-stage-number">01</span>
                  <div className="flow-icon">
                    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 30c-3-2-4-6-2-9l5-8c1-2 4-1 4 1v7l4-9c1-2 4-1 4 1l-2 9 3-6c1-2 4-1 4 1l-3 8 2-3c1-2 4 0 3 2l-4 7c-3 5-9 7-15 4l-3-2Z" /></svg>
                  </div>
                  <h3>Sign</h3>
                  <div className="flow-stage-label">Indian Sign Language</div>
                </div>

                <div className="flow-connector" aria-hidden="true" />

                <div className="flow-stage">
                  <span className="flow-stage-number">02</span>
                  <div className="flow-icon">
                    <div className="landmark-icon" aria-hidden="true"><span /><span /><span /><span /><span /></div>
                  </div>
                  <h3>Understand</h3>
                  <div className="flow-stage-label">AI understands your gesture</div>
                </div>

                <div className="flow-connector" aria-hidden="true" />

                <div className="flow-stage">
                  <span className="flow-stage-number">03</span>
                  <div className="translate-card">
                    <span className="translate-label">ISL interpretation</span>
                    <span className="translate-raw">“Me station go now”</span>
                    <span className="translate-line" aria-hidden="true" />
                    <span className="translate-label">Natural language</span>
                    <span className="translate-natural">“I need to go to the station now.”</span>
                  </div>
                  <h3>Translate</h3>
                  <div className="flow-stage-label">Meaning shaped into natural language</div>
                </div>

                <div className="flow-connector" aria-hidden="true" />

                <div className="flow-stage">
                  <span className="flow-stage-number">04</span>
                  <div className="flow-icon voice-visual" aria-hidden="true"><i /><i /><i /><i /><i /></div>
                  <h3>Speak</h3>
                  <div className="flow-stage-label">Natural voice output</div>
                </div>
              </div>
              <p className="flow-caption"><strong>One gesture. One clear voice.</strong></p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="experience" id="experience">
        <div className="experience-inner">
          <div className="experience-layout">
            <Reveal>
              <div className="experience-copy">
                <div className="section-eyebrow">THE SETU EXPERIENCE</div>
                <h2>Communication that stays in the conversation.</h2>
                <p>Setu turns signed communication into natural voice while you stay focused on the people in the room—not on the technology.</p>
                <span className="experience-note">Designed for Google Meet, Zoom, and everyday video communication.</span>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="experience-preview">
                <div className="meeting-window">
                  <div className="meeting-topbar"><span>Video meeting</span><span className="meeting-dots"><i /><i /><i /></span></div>
                  <div className="meeting-body">
                    <div className="participant-space">
                      <div className="participant-silhouette" aria-hidden="true" />
                      <span className="participant-label">Participant</span>
                    </div>
                    <aside className="setu-panel" aria-label="Setu meeting companion">
                      <div className="setu-panel-header"><strong>SETU</strong><span /></div>
                      <div className="setu-listening">Listening<b>Sign detected</b></div>
                      <div className="detected-line">Detected:<span>“Me station go now”</span></div>
                      <p className="setu-sentence">I need to go to the station now.</p>
                      <div className="setu-wave" aria-label="Voice waveform"><i /><i /><i /><i /><i /></div>
                      <div className="setu-speaking"><i /> Voice active</div>
                    </aside>
                  </div>
                  <div className="meeting-controls"><span className="mic">◉ Mic</span><span>Camera</span><span><b>●</b> Setu active</span></div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="platforms">
        <div className="platforms-inner">
          <Reveal>
            <div>
              <div className="section-eyebrow">MEETINGS</div>
              <h2>Works alongside the meetings you already use.</h2>
              <p>Designed to sit naturally beside popular video-conferencing platforms. No official partnership is implied.</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="platform-list" aria-label="Supported meeting platforms"><span>Google Meet</span><span>Zoom</span><span>Microsoft Teams</span></div>
          </Reveal>
        </div>
      </section>

      <section className="trust" id="trust">
        <div className="trust-layout">
          <Reveal>
            <div className="privacy-visual" aria-hidden="true">
              <div className="privacy-ring" /><div className="privacy-path" />
              <div className="privacy-lock"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M9 15h.01M12 15h.01M15 15h.01" /></svg></div>
              <span className="privacy-caption">camera → local recognition → conversation</span>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="trust-copy">
              <div className="section-eyebrow">PRIVACY</div>
              <h2>Communication should stay yours.</h2>
              <p>Where supported, core gesture recognition can run locally on the device, helping reduce unnecessary transmission of sensitive camera data.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="language">
        <div className="language-layout">
          <Reveal>
            <div className="language-copy">
              <div className="section-eyebrow">YOUR VOICE, YOUR LANGUAGE</div>
              <h2>One gesture. More ways to be heard.</h2>
              <p>Choose the voice that fits the people and place you are speaking with.</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="language-card">
              <div>
                <p className="language-sentence">I need to go to the station now.</p>
                <small>English · Hindi · Hinglish</small>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* final cta */}
      <div className="final-cta">
        <Reveal>
          <h2 className="display">Give every conversation a voice.</h2>
          <p>Free to try. Works with the video call software you already use.</p>
          <button className="btn-primary" onClick={onLaunch}>Start communicating</button>
        </Reveal>
      </div>

      <footer>
        <div className="footer-row" style={{ alignItems: "center" }}>
          <span>SETU · SIGN-TO-VOICE</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="img-frame" style={{ width: 26, height: 26, borderRadius: "50%" }}>
              <img src={IMAGES.team} alt="Team BTC" loading="lazy" decoding="async" />
            </div>
            <span>Built by Team BTC</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
