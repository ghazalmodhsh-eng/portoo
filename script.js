/* ════════════════════════════════════════════════════════════
   OMAR K. — PORTFOLIO / script.js
   GSAP + ScrollTrigger + Lenis  ·  60fps · no lag
   ════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const hasGSAP = typeof window.gsap !== "undefined";
  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ────────────────────────────────────────────────
     0. CLOCK + YEAR (independent of GSAP)
  ───────────────────────────────────────────────── */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const clockMenu = $("#menuClock");
  const clockFoot = $("#footerClock");
  function tick() {
    const t = new Date().toLocaleTimeString("en-GB", { hour12: false });
    if (clockMenu) clockMenu.textContent = t;
    if (clockFoot) clockFoot.textContent = t.slice(0, 5);
  }
  tick(); setInterval(tick, 1000);

  /* ────────────────────────────────────────────────
     1. PLUGIN REGISTRATION
  ───────────────────────────────────────────────── */
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    if (typeof ScrollToPlugin !== "undefined") gsap.registerPlugin(ScrollToPlugin);
    if (typeof CustomEase !== "undefined") {
      CustomEase.create("heroOut", "M0,0 C0.16,1 0.3,1 1,1");
      CustomEase.create("smooth",  "M0,0 C0.4,0 0.1,1 1,1");
      CustomEase.create("soft",    "M0,0 C0.3,0.1 0.25,1 1,1");
    }
  }
  const EASE      = hasGSAP ? (typeof CustomEase !== "undefined" ? "heroOut" : "expo.out") : "linear";
  const EASE_SOFT = hasGSAP ? (typeof CustomEase !== "undefined" ? "soft" : "power2.out") : "linear";

  /* ────────────────────────────────────────────────
     2. TEXT SPLITTING (word-safe for Arabic)
  ───────────────────────────────────────────────── */
  function splitWords(el) {
    if (!el || el.dataset.splitDone) return [];
    const nodes = Array.from(el.childNodes);
    el.textContent = "";
    const frag = document.createDocumentFragment();
    nodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w"; w.textContent = part;
          frag.appendChild(w);
        });
      } else {
        const w = document.createElement("span");
        w.className = "w"; w.appendChild(node);
        frag.appendChild(w);
      }
    });
    el.appendChild(frag);
    el.dataset.splitDone = "1";
    return $$(".w", el);
  }

  $$("[data-split]").forEach(splitWords);

  /* ────────────────────────────────────────────────
     3. LENIS SMOOTH SCROLL  (wired into gsap ticker)
  ───────────────────────────────────────────────── */
  let lenis = null;
  if (typeof Lenis !== "undefined" && !REDUCED) {
    lenis = new Lenis({
      duration: 1.05,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      infinite: false
    });
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  const goTo = (target) => {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.15 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* anchor links */
  $$("[data-link]").forEach(a => {
    a.addEventListener("click", e => {
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      if (menuOpen) closeMenu().then(() => setTimeout(() => goTo(href), 60));
      else goTo(href);
    });
  });

  /* ────────────────────────────────────────────────
     4. CUSTOM CURSOR  (quickTo = zero latency)
  ───────────────────────────────────────────────── */
  const dot = $("#cursorDot"), ring = $("#cursorRing"), label = $("#cursorLabel");
  if (dot && ring && hasGSAP && window.matchMedia("(hover:hover)").matches) {
    const dx = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3.out" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3.out" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });

    window.addEventListener("mousemove", e => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    }, { passive: true });

    /* grow on interactive elements */
    $$("a, button, [data-magnetic], input, textarea").forEach(el => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-link"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-link"));
    });

    /* labelled cursor zones */
    $$("[data-cursor]").forEach(el => {
      const txt = el.getAttribute("data-cursor");
      el.addEventListener("mouseenter", () => {
        if (label) label.textContent = txt;
        ring.classList.add("is-active");
      });
      el.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
    });

    document.addEventListener("mouseleave", () => gsap.to([dot, ring], { opacity: 0, duration: .3 }));
    document.addEventListener("mouseenter", () => gsap.to([dot, ring], { opacity: 1, duration: .3 }));
  }

  /* ────────────────────────────────────────────────
     5. MAGNETIC ELEMENTS
  ───────────────────────────────────────────────── */
  if (hasGSAP && window.matchMedia("(hover:hover)").matches) {
    $$("[data-magnetic]").forEach(el => {
      const strength = 0.38;
      const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ────────────────────────────────────────────────
     6. MENU  (open / close timeline)
  ───────────────────────────────────────────────── */
  const burger = $("#burger"), menu = $("#menu");
  let menuOpen = false, menuTl = null;

  if (hasGSAP && menu && burger) {
    const links = $$(".menu__link", menu);
    const asides = $$(".menu__aside-block, .menu__social", menu);

    /* visibility is handled by the .is-open class in CSS */
    menuTl = gsap.timeline({ paused: true, defaults: { ease: EASE } })
      .to(".menu__bg", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: EASE })
      .from(links, { yPercent: 118, opacity: 0, duration: 0.75, stagger: 0.055 }, "-=0.45")
      .from(asides, { y: 28, opacity: 0, duration: 0.6, stagger: 0.08 }, "-=0.5");

    window.openMenu = function () {
      menuOpen = true;
      burger.classList.add("is-open");
      burger.setAttribute("aria-expanded", "true");
      document.body.classList.add("is-locked");
      if (lenis) lenis.stop();
      menu.classList.add("is-open");
      menuTl.timeScale(1).play();
    };
    window.closeMenu = function () {
      menuOpen = false;
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      return new Promise(res => {
        menuTl.timeScale(1.8).reverse().eventCallback("onReverseComplete", () => {
          menu.classList.remove("is-open");
          document.body.classList.remove("is-locked");
          if (lenis) lenis.start();
          res();
        });
      });
    };

    burger.addEventListener("click", () => (menuOpen ? window.closeMenu() : window.openMenu()));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && menuOpen) window.closeMenu(); });
  }

  /* ────────────────────────────────────────────────
     7. PRELOADER  →  HERO INTRO
  ───────────────────────────────────────────────── */
  const pre = $("#preloader");
  function heroIntro() {
    if (!hasGSAP) return;
    /* elements carrying the CSS [data-reveal] state must be unlocked FIRST,
       otherwise the "from" tweens would animate back to opacity:0 */
    gsap.set("#hero [data-reveal]", { opacity: 1, y: 0 });
    gsap.set("#hero .hero__scroll", { opacity: 1, x: 0 });

    const tl = gsap.timeline({ defaults: { ease: EASE } });

    const heroWords = $$("#hero [data-split] .w");
    tl.from(heroWords, { yPercent: 115, duration: 1.1, stagger: 0.05 }, 0)
      .from("#hero .chip", { y: 26, opacity: 0, duration: 0.8, stagger: 0.09 }, 0.15)
      .from("#hero .hero__desc", { y: 34, opacity: 0, duration: 0.9 }, 0.55)
      .from("#hero .btn", { y: 22, opacity: 0, duration: 0.8, stagger: 0.09 }, 0.65)
      .from("#hero .hero__portrait", { clipPath: "inset(0% 0% 0% 100%)", duration: 1.15 }, 0.25)
      .from("#hero .hero__img", { scale: 1.4, duration: 1.6, ease: EASE }, 0.25)
      .from("#hero .hero__marquee", { yPercent: 100, opacity: 0, duration: 0.9 }, 0.7)
      .from("#hero .hero__scroll", { opacity: 0, x: 20, duration: 0.8 }, 0.85)
      .from("#hero .hero__portrait-tag", { opacity: 0, duration: 0.6 }, 1.1);

    if (ScrollTrigger) ScrollTrigger.refresh();
  }

  if (pre && hasGSAP) {
    if (lenis) lenis.stop();
    document.body.classList.add("is-locked");

    const count = $("#preCount"), fill = $("#preFill"), status = $("#preStatus");
    const words = $$("#preWords span");
    const states = [
      [0,  "جاري تهيئة التجربة"],
      [26, "تحميل الأصول البصرية"],
      [54, "ضبط الحركة · 60fps"],
      [82, "تجهيز ScrollTrigger"],
      [100,"جاهز"]
    ];

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.timeline({ onComplete: () => { pre.style.display = "none"; } })
          .to(".preloader__inner, .preloader__words", { y: -30, opacity: 0, duration: .5, ease: EASE }, 0)
          .to(".preloader__count", { y: -60, opacity: 0, duration: .6, ease: EASE }, 0)
          .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05, ease: EASE }, 0.1)
          .add(() => {
            document.body.classList.remove("is-locked");
            if (lenis) lenis.start();
            heroIntro();
          }, 0.75);
      }
    });

    const prog = { v: 0 };
    tl.to(words, { opacity: 1, y: 0, stagger: 0.09, duration: .5, startAt: { y: 14, opacity: 0 } }, 0)
      .to(prog, {
        v: 100, duration: REDUCED ? 0.2 : 2.3, ease: "power2.inOut",
        onUpdate() {
          const v = Math.round(prog.v);
          if (count) count.textContent = v;
          if (fill) gsap.set(fill, { scaleX: v / 100 });
          for (let i = states.length - 1; i >= 0; i--) {
            if (v >= states[i][0]) { if (status) status.textContent = states[i][1]; break; }
          }
        }
      }, 0);
  } else {
    setTimeout(heroIntro, 200);
    if (pre) pre.style.display = "none";
  }

  /* ────────────────────────────────────────────────
     8. MARQUEES  (seamless + scroll-velocity aware)
  ───────────────────────────────────────────────── */
  const marquees = [];
  function buildMarquee(sel, speed, dir) {
    const root = $(sel);
    if (!root || !hasGSAP) return;
    const track = $(".marquee__track", root);
    if (!track) return;
    /* duplicate content (always in pairs → identical halves) for a seamless loop */
    if (!track.dataset.cloned) {
      const base = track.innerHTML;
      let copies = 1, guard = 0;
      while (track.scrollWidth < window.innerWidth * 1.5 && guard++ < 6) {
        track.innerHTML += base + base;
        copies += 2;
      }
      if (copies === 1) { track.innerHTML += base; copies = 2; }
      track.dataset.cloned = String(copies);
    }
    const tw = gsap.to(track, {
      xPercent: dir * -50, duration: speed, ease: "none", repeat: -1
    });
    marquees.push({ tw, base: dir });
  }

  /* make sure a cloned pair of tracks is wide enough for the viewport */
  function widenTracks(tracks) {
    tracks.forEach(track => {
      if (track.dataset.widened) return;
      const base = track.innerHTML;
      let guard = 0;
      while (track.scrollWidth < window.innerWidth && guard++ < 6) track.innerHTML += base;
      track.dataset.widened = "1";
    });
  }

  if (hasGSAP) {
    buildMarquee("#heroMarquee", 22, 1);
    const bigTracks = $$("#bigMarquee .marquee__track");
    if (bigTracks.length) {
      widenTracks(bigTracks);
      const tw = gsap.to(bigTracks, { xPercent: -100, duration: 26, ease: "none", repeat: -1 });
      marquees.push({ tw, base: 1 });
    }
  }

  /* direction + speed react to scroll velocity (debounced reset) */
  if (hasGSAP && marquees.length) {
    let resetTimer = null;
    ScrollTrigger.create({
      trigger: document.body, start: 0, end: "max",
      onUpdate(self) {
        const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2600);
        if (Math.abs(v) < 0.02) return;
        const dir = self.direction || 1;
        marquees.forEach(m => {
          gsap.to(m.tw, {
            timeScale: (dir > 0 ? m.base : -m.base) * (1 + Math.abs(v) * 2.4),
            duration: 0.4, overwrite: "auto"
          });
        });
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          marquees.forEach(m => gsap.to(m.tw, { timeScale: m.base, duration: 1, overwrite: "auto" }));
        }, 380);
      }
    });
  }

  /* ────────────────────────────────────────────────
     9. GENERIC REVEALS
  ───────────────────────────────────────────────── */
  if (hasGSAP) {
    ScrollTrigger.batch("[data-reveal]:not(#hero [data-reveal])", {
      start: "top 88%",
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.08, overwrite: true })
    });

    /* section titles — word by word */
    $$("[data-split]").forEach(el => {
      if (el.closest("#hero")) return;
      const words = $$(".w", el);
      if (!words.length) return;
      gsap.set(words, { yPercent: 115 });
      gsap.to(words, {
        yPercent: 0, duration: 1.05, ease: EASE, stagger: 0.045,
        scrollTrigger: { trigger: el, start: "top 86%" },
        onComplete: () => el.classList.add("is-done")
      });
    });

    /* masked line wrappers */
    $$(".section-head__title, .work__title, .contact__title").forEach(el => {
      gsap.set(el, { overflow: "hidden", paddingBottom: "0.08em" });
    });

    /* parallax layers */
    $$("[data-parallax]").forEach(el => {
      const amt = parseFloat(el.dataset.parallax) || 0;
      gsap.to(el, {
        yPercent: amt, ease: "none",
        scrollTrigger: { trigger: el.closest("section") || el, start: "top bottom", end: "bottom top", scrub: 0.8 }
      });
    });

    /* image inner zoom on scroll */
    $$(".about__img").forEach(img => {
      gsap.fromTo(img, { scale: 1.18 }, {
        scale: 1.0, ease: "none",
        scrollTrigger: { trigger: ".about__frame", start: "top bottom", end: "bottom top", scrub: 1 }
      });
    });

    /* timeline steps */
    gsap.from(".step", {
      y: 60, opacity: 0, duration: 1, ease: EASE, stagger: 0.14,
      scrollTrigger: { trigger: "#timeline", start: "top 80%" }
    });

    /* voices cards */
    gsap.from(".voice", {
      y: 70, opacity: 0, rotate: 2, duration: 1, ease: EASE, stagger: 0.1,
      scrollTrigger: { trigger: ".voices", start: "top 82%" }
    });

    /* counters */
    $$(".counter").forEach(el => {
      const to = parseFloat(el.dataset.to) || 0;
      const o = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 92%", once: true,
        onEnter: () => gsap.to(o, {
          v: to, duration: 2, ease: "power2.out",
          onUpdate: () => { el.textContent = Math.round(o.v); }
        })
      });
    });

    /* scroll progress bar */
    ScrollTrigger.create({
      trigger: document.body, start: 0, end: "max",
      onUpdate: self => gsap.set("#scrollProgress", { scaleX: self.progress })
    });

    /* header state */
    const header = $("#siteHeader");
    if (header) {
      ScrollTrigger.create({
        trigger: document.body, start: 0, end: "max",
        onUpdate(self) {
          header.classList.toggle("is-stuck", self.scroll() > 60);
          if (Math.abs(self.getVelocity()) > 3) {
            header.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 420);
          }
        }
      });
    }

    /* hero glow follow (subtle) */
    const glowA = $(".hero__glow--a"), glowB = $(".hero__glow--b");
    if (glowA && glowB && window.matchMedia("(hover:hover)").matches && !REDUCED) {
      const ax = gsap.quickTo(glowA, "x", { duration: 1.4, ease: "power3.out" });
      const ay = gsap.quickTo(glowA, "y", { duration: 1.4, ease: "power3.out" });
      const bx = gsap.quickTo(glowB, "x", { duration: 1.8, ease: "power3.out" });
      const by = gsap.quickTo(glowB, "y", { duration: 1.8, ease: "power3.out" });
      $("#hero").addEventListener("mousemove", e => {
        const nx = (e.clientX / window.innerWidth - 0.5);
        const ny = (e.clientY / window.innerHeight - 0.5);
        ax(-nx * 90); ay(-ny * 70); bx(nx * 120); by(ny * 90);
      }, { passive: true });
    }
  }

  /* ────────────────────────────────────────────────
     10. HORIZONTAL WORK SECTION (pinned)
  ───────────────────────────────────────────────── */
  if (hasGSAP) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const track = $("#workTrack"), pin = $("#workPin");
      if (!track || !pin) return;
      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);

      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: "none",
        scrollTrigger: {
          trigger: ".work",
          start: "top top",
          end: () => "+=" + (getDist() + window.innerHeight * 0.4),
          pin: pin,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      });

      /* subtle skew driven by scroll velocity */
      const proxy = { skew: 0 };
      const skewSet = gsap.quickSetter(track, "skewX", "deg");
      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate(self) {
          const skew = gsap.utils.clamp(-6, 6, self.getVelocity() / -400);
          if (Math.abs(skew) > Math.abs(proxy.skew)) {
            proxy.skew = skew;
            gsap.to(proxy, {
              skew: 0, duration: 0.9, ease: "power3.out", overwrite: true,
              onUpdate: () => skewSet(proxy.skew)
            });
          }
        }
      });

      /* per-project parallax on its image */
      $$(".project__media img").forEach(img => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6, ease: "none",
          scrollTrigger: {
            trigger: img.closest(".project"),
            containerAnimation: tween,
            start: "left right", end: "right left",
            scrub: true
          }
        });
      });

      return () => { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); };
    });

    /* voices — horizontal rail driven by vertical scroll */
    mm.add("(min-width: 601px)", () => {
      const rail = $("#voicesRail");
      if (!rail) return;
      rail.style.direction = "ltr";
      $$(".voice", rail).forEach(v => v.style.direction = "rtl");
      const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth + 60);
      const tw = gsap.to(rail, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: ".voices", start: "top 70%", end: () => "+=" + dist(),
          scrub: 0.6, invalidateOnRefresh: true
        }
      });
      return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); };
    });
  }

  /* ────────────────────────────────────────────────
     11. CARD TILT (services)
  ───────────────────────────────────────────────── */
  if (hasGSAP && window.matchMedia("(hover:hover)").matches) {
    $$("[data-tilt]").forEach(card => {
      const rx = gsap.quickTo(card, "rotationX", { duration: .6, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: .6, ease: "power3.out" });
      gsap.set(card, { transformPerspective: 900, transformStyle: "preserve-3d" });
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        rx(-py * 8); ry(px * 10);
      });
      card.addEventListener("mouseleave", () => { rx(0); ry(0); });
    });
  }

  /* ────────────────────────────────────────────────
     12. FINAL REFRESH
  ───────────────────────────────────────────────── */
  if (hasGSAP) {
    window.addEventListener("load", () => ScrollTrigger.refresh());
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    /* fonts often change metrics → refresh once loaded */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }
})();
