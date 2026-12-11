/* =====================================================================
   script.js — Arjun Kerodi Portfolio (vanilla JavaScript, no libraries)
   Features:
     1. Mobile hamburger menu
     2. Sticky-header shadow + active nav link while scrolling
     3. Typing animation for roles
     4. Scroll-reveal animations (IntersectionObserver)
     5. Back-to-top button
     6. Dark / light theme toggle (remembered in localStorage)
     7. Contact form -> mailto: link (no backend required)
     8. Profile photo fallback + footer year
   ===================================================================== */
(function () {
  "use strict";

  /* Small helper so the code below reads cleanly */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- 1. Mobile hamburger menu ---------- */
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");

  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  navToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));

  // Close the menu after choosing a link, or when pressing Escape
  $$(".nav-link").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  /* ---------- 2. Header border + active nav link ---------- */
  const header = $(".site-header");
  const backToTop = $("#backToTop");
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    backToTop.classList.toggle("show", y > 500);   // feature 5
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the nav link of whichever section is in the middle of the screen
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("active", isActive);
          if (isActive) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- 3. Typing animation ---------- */
  const typedEl = $("#typed");
  const roles = ["AI/ML Engineer", "Full-Stack Developer", "Cloud Enthusiast"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typedEl && !reduceMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    function tick() {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      typedEl.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 90;
      if (!deleting && charIndex === word.length) {
        delay = 1800;                 // pause on the full word
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;             // move to the next role
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 350;
      }
      setTimeout(tick, delay);
    }
    setTimeout(tick, 1800);
  }

  /* ---------- 4. Scroll-reveal ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);   // animate only once
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- 6. Theme toggle ---------- */
  const root = document.documentElement;
  const themeBtn = $("#themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeBtn.innerHTML = isDark
      ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  applyTheme(root.getAttribute("data-theme") || "dark");

  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked: ignore */ }
  });

  /* ---------- 7. Contact form -> mailto ----------
     S3 can't run server code, so we build a mailto: URL from the
     fields and let the visitor's email app send the message. */
  const form = $("#contactForm");
  const status = $("#formStatus");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // Note: form.name would return the form's own name, so use ids
    const nameEl = $("#name"), emailEl = $("#email"), msgEl = $("#message");
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const message = msgEl.value.trim();

    // Basic validation with visible + announced feedback
    [nameEl, emailEl, msgEl].forEach((f) => f.classList.toggle("invalid", !f.value.trim()));
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailEl.classList.toggle("invalid", !emailOk);

    if (!name || !emailOk || !message) {
      status.textContent = "Please fill in your name, a valid email and a message.";
      status.classList.add("error");
      return;
    }

    const subject = encodeURIComponent("Portfolio enquiry from " + name);
    const body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
    window.location.href = "mailto:arjunkerodi06@gmail.com?subject=" + subject + "&body=" + body;

    status.classList.remove("error");
    status.textContent = "Opening your email app…";
    form.reset();
  });

  /* ---------- 8. Profile photo fallback + footer year ---------- */
  const img = $("#profileImg");
  const showFallback = () => img.closest(".about-photo").classList.add("no-photo");
  if (img) {
    img.addEventListener("error", showFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();  // already failed before JS ran
  }

  $("#year").textContent = new Date().getFullYear();
})();
