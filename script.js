const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");
const navAnchors = [...document.querySelectorAll(".nav-link")];
const sections = navAnchors.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);

// ─── Theme ───────────────────────────────────────────────────────────────────
function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#080d18" : "#f4f7fc");
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The theme still works for this page view when storage is unavailable.
  }
}

try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.dataset.theme = savedTheme;
  }
} catch {
  // Keep the requested dark default when storage is unavailable.
}
themeToggle.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

// ─── Mobile Nav ──────────────────────────────────────────────────────────────
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isExpanded);
});

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
}

navAnchors.forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
document.addEventListener("click", (event) => {
  if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});

// ─── Scroll-spy & Reveal ─────────────────────────────────────────────────────
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });

  sections.forEach((section) => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

// ─── Project Filter ───────────────────────────────────────────────────────────
// Set dynamic project count
const projectCards = document.querySelectorAll(".project-card");
const countEl = document.querySelector("#project-count");
if (countEl) countEl.textContent = String(projectCards.length).padStart(2, "0");

const projectsGrid = document.querySelector(".projects-grid");

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    projectCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
    // Fix: collapse to 1-column when only 1 card is visible (e.g. "Ongoing")
    const visibleCount = [...projectCards].filter(c => !c.hidden).length;
    projectsGrid.style.gridTemplateColumns = visibleCount === 1 ? "minmax(0, 560px)" : "";
    projectsGrid.style.justifyContent = visibleCount === 1 ? "center" : "";
  });
});

// ─── Typing Animation ────────────────────────────────────────────────────────
// FIX: start by showing the first role fully, pause, then begin cycling
const roleText = document.querySelector("#role-text");
const roles = [
  "BS Computer Science Graduate | Software & Full-Stack Developer",
  "Desktop Software & Database Developer",
  "Building useful web apps, end to end",
];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  let roleIndex = 0;
  let characterIndex = roles[0].length; // Start fully typed
  let deleting = false;                 // FIX: start by pausing, not deleting

  function typeRole() {
    const currentRole = roles[roleIndex];
    roleText.textContent = currentRole.slice(0, characterIndex);

    if (!deleting && characterIndex === currentRole.length) {
      // Fully typed — pause, then start deleting
      deleting = true;
      window.setTimeout(typeRole, 1900);
      return;
    }
    if (deleting && characterIndex === 0) {
      // Fully deleted — advance to next role and start typing
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      window.setTimeout(typeRole, 260);
      return;
    }
    characterIndex += deleting ? -1 : 1;
    window.setTimeout(typeRole, deleting ? 24 : 38);
  }

  // Pause on the first role before starting the cycle
  window.setTimeout(typeRole, 1900);
}

// ─── Contact Form (Web3Forms) ─────────────────────────────────────────────────
const form = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");
const formFields = [...form.querySelectorAll("input:not([type=hidden]):not([type=checkbox]), textarea")];

function validateField(field) {
  const error = document.querySelector(`#${field.id}-error`);
  let message = "";
  if (field.validity.valueMissing) {
    message = "This field is required.";
  } else if (field.validity.typeMismatch) {
    message = "Enter a valid email address.";
  } else if (field.validity.tooShort) {
    message = `Please enter at least ${field.minLength} characters.`;
  }
  field.setAttribute("aria-invalid", String(Boolean(message)));
  field.setAttribute("aria-describedby", error.id);
  error.textContent = message;
  return !message;
}

formFields.forEach((field) => {
  field.addEventListener("input", () => {
    if (field.hasAttribute("aria-invalid")) validateField(field);
    feedback.textContent = "";
    feedback.classList.remove("error-feedback");
  });
  field.addEventListener("blur", () => {
    if (field.value.trim() || field.hasAttribute("aria-invalid")) validateField(field);
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const isValid = formFields.map(validateField).every(Boolean);
  if (!isValid) {
    feedback.textContent = "Please fix the highlighted fields and try again.";
    feedback.classList.add("error-feedback");
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const submitButton = form.querySelector(".submit-button");
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  feedback.textContent = "";
  feedback.classList.remove("error-feedback");

  const accessKey = form.querySelector('[name="access_key"]').value;

  // If no real key is set yet, fall back gracefully to mailto
  if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
    const senderName  = form.elements.name.value.trim();
    const senderEmail = form.elements.email.value.trim();
    const subject     = form.elements.subject.value.trim();
    const message     = form.elements.message.value.trim();
    feedback.textContent = `Thanks, ${senderName}! Your email app will open with your message ready to send.`;
    const mailto = `mailto:madnanch2016@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${senderName} <${senderEmail}>\n\n${message}`)}`;
    window.setTimeout(() => {
      window.location.href = mailto;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send Message <i data-lucide="arrow-right" aria-hidden="true"></i>';
      if (window.lucide) window.lucide.createIcons();
    }, 300);
    return;
  }

  try {
    const formData = new FormData(form);
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: formData,
    });
    const result = await response.json();

    if (result.success) {
      feedback.textContent = `Thanks, ${form.elements.name.value.trim()}! Your message was sent — I'll be in touch soon.`;
      feedback.classList.remove("error-feedback");
      form.reset();
      formFields.forEach((f) => { f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby"); });
    } else {
      throw new Error(result.message || "Submission failed.");
    }
  } catch (err) {
    feedback.textContent = "Something went wrong. Please email me directly at madnanch2016@gmail.com.";
    feedback.classList.add("error-feedback");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send Message <i data-lucide="arrow-right" aria-hidden="true"></i>';
    if (window.lucide) window.lucide.createIcons();
  }
});

// ─── Footer year ─────────────────────────────────────────────────────────────
document.querySelector("#current-year").textContent = new Date().getFullYear();

// ─── Case Study Modal ────────────────────────────────────────────────────────
const caseStudies = {
  unitrisol: {
    type: "WEB & DESKTOP SUITE",
    status: "COMPLETED",
    progress: false,
    title: "Unitrisol Marketing Combo Pack",
    summary: "Multi-channel marketing automation suite combining a live web platform with a desktop campaign dashboard for WhatsApp, SMS, email, and Google Maps business data collection.",
    images: [
      { src: "assets/projects/unitrisol-web.jpg", alt: "Unitrisol web landing page" },
      { src: "assets/projects/unitrisol-app.jpg", alt: "Unitrisol desktop Campaign Dashboard" },
    ],
    challenge: "Small businesses and marketers often juggle separate tools for WhatsApp, SMS, email outreach, and lead discovery, leading to fragmented contact lists and manual tracking.",
    solution: "Built a unified desktop campaign hub backed by local SQLite storage for CRM contacts, usage/package limits, and delivery logs, paired with an InsForge backend for licensing and web delivery at unitrisol.com.",
    highlights: [
      "Unified Campaign Dashboard tracking CRM contacts, total sent, and channel failures",
      "Dedicated senders for WhatsApp, SMS, Email, and Google Maps Lead Generator",
      "Usage & package limit monitoring with Enterprise license validation and light/dark mode",
    ],
    tags: ["JavaScript", "InsForge", "SQLite", "Automation", "Desktop & Web"],
    liveUrl: "https://unitrisol.com",
  },
  jobiskills: {
    type: "WEB PLATFORM · AI",
    status: "IN PROGRESS",
    progress: true,
    title: "Jobi Skills",
    summary: "AI-powered online learning and career development platform connecting students, trainers, and employers—launching soon at jobiskills.com.",
    images: [
      { src: "assets/projects/jobiskills.jpg", alt: "Jobi Skills platform brand logo", isLogo: true },
    ],
    challenge: "Learners often complete courses without clear pathways to practical assessment, verified credentials, or direct employer visibility.",
    solution: "Designing an integrated platform that unifies skill-based courses, practical assignments, assessments, AI-powered learning tools, digital certifications, and the JobiZone talent pool and job marketplace.",
    highlights: [
      "Three-sided ecosystem connecting students, trainers, and employers",
      "AI-powered learning tools, practical assignments, and skill assessments",
      "Digital certifications integrated with the JobiZone talent pool & job marketplace",
    ],
    tags: ["AI Learning", "Job Marketplace", "JobiZone", "Certifications", "Full-Stack"],
    note: "Launching soon at jobiskills.com",
  },
  freepropdf: {
    type: "WEB APP",
    status: "COMPLETED",
    progress: false,
    title: "Free Pro PDF Tools",
    summary: "Browser-based PDF utility platform for fast, private document processing without uploading files to external servers.",
    images: [
      { src: "assets/projects/freepropdf.jpg", alt: "Free Pro PDF Tools live web interface" },
    ],
    challenge: "Many online PDF tools require slow server uploads, account sign-ups, or file-size paywalls for simple tasks like merging or splitting documents.",
    solution: "Engineered a responsive browser-based interface at freepropdftools.com that handles document operations client-side so files stay private on the user's device.",
    highlights: [
      "100% browser-based processing with no cloud file uploads required",
      "Clean tool workflows for merging, splitting, compressing, and converting PDFs",
      "Responsive layout built for quick access on desktop and mobile browsers",
    ],
    tags: ["JavaScript", "HTML5", "CSS3", "Client-Side PDF", "Responsive UI"],
    liveUrl: "https://freepropdftools.com",
  },
  testprep: {
    type: "DESKTOP APP",
    status: "COMPLETED",
    progress: false,
    title: "TestPrep Pro",
    summary: "Desktop exam preparation and assessment application with structured question banks, mock tests, and progress analytics.",
    images: [
      { src: "assets/projects/testprep.jpg", alt: "TestPrep Pro desktop dashboard" },
    ],
    challenge: "Students preparing for competitive or academic exams need a distraction-free environment with structured mock tests and clear feedback on weak subjects.",
    solution: "Developed a desktop assessment suite featuring a centralized dashboard, question bank management, timed practice/mock modes, import/export utilities, and visual performance tracking.",
    highlights: [
      "Dashboard displaying tests completed, average accuracy, and study time",
      "Performance-over-time trend chart and Subject Mastery breakdown",
      "Question Bank, Mock Tests, Taxonomy Admin, and Import/Export tools",
    ],
    tags: ["Python", "Desktop UI", "Assessment", "Analytics"],
    note: "Desktop Application",
  },
  cloth: {
    type: "DESKTOP APP",
    status: "COMPLETED",
    progress: false,
    title: "Cloth Management System",
    summary: "Retail point-of-sale, inventory tracking, billing, and customer management desktop software built for clothing stores.",
    images: [],
    challenge: "Local retail stores often rely on manual registers that make stock counts, customer balances, and daily sales reconciliation slow and error-prone.",
    solution: "Built a Python Tkinter desktop application backed by a relational SQLite database to manage stock levels, generate customer bills, and summarize daily store activity.",
    highlights: [
      "Structured SQLite schema for products, stock quantities, invoices, and customers",
      "Fast billing workflow paired with real-time inventory updates",
      "Daily store overview for sales, orders, and stock monitoring",
    ],
    tags: ["Python", "Tkinter", "SQLite", "Retail POS"],
    note: "Desktop Application",
  },
  unitasia: {
    type: "DESKTOP · VIDEO",
    status: "IN PROGRESS",
    progress: true,
    title: "Unitasia Screen Recorder & Video Editor",
    summary: "Unified desktop studio under active development to combine smooth screen capture with built-in timeline video editing.",
    images: [],
    challenge: "Creators and educators frequently switch between separate recording and editing apps just to trim, annotate, and export quick tutorials.",
    solution: "Architecting an all-in-one desktop workflow that captures screen sessions cleanly and feeds them directly into an integrated editing timeline.",
    highlights: [
      "Integrated screen capture and timeline editing in one desktop interface",
      "Streamlined capture-to-export workflow for tutorials and demos",
      "Currently under active development",
    ],
    tags: ["Screen Capture", "Video Editing", "Desktop"],
    note: "Currently in development",
  },
};

const caseModal = document.querySelector("#case-modal");
const caseTitle = document.querySelector("#case-title");
const caseType = document.querySelector("#case-type");
const caseStatus = document.querySelector("#case-status");
const caseSummary = document.querySelector("#case-summary");
const caseMedia = document.querySelector("#case-media");
const caseChallenge = document.querySelector("#case-challenge");
const caseSolution = document.querySelector("#case-solution");
const caseHighlights = document.querySelector("#case-highlights");
const caseTags = document.querySelector("#case-tags");
const caseCta = document.querySelector("#case-cta");
let lastCaseTrigger = null;

function openCaseModal(key, trigger) {
  const data = caseStudies[key];
  if (!data || !caseModal) return;
  lastCaseTrigger = trigger || null;

  caseType.textContent = data.type;
  caseStatus.className = `project-status${data.progress ? " status-progress" : ""}`;
  caseStatus.innerHTML = `<span class="${data.progress ? "progress-pulse" : "status-dot"}"></span> ${data.status}`;
  caseTitle.textContent = data.title;
  caseSummary.textContent = data.summary;
  caseChallenge.textContent = data.challenge;
  caseSolution.textContent = data.solution;

  caseMedia.innerHTML = "";
  caseMedia.className = `case-media${data.images.length > 1 ? " two-up" : ""}`;
  caseMedia.hidden = data.images.length === 0;
  data.images.forEach((img) => {
    const el = document.createElement("img");
    el.src = img.src;
    el.alt = img.alt;
    el.loading = "lazy";
    if (img.isLogo) el.className = "case-logo";
    caseMedia.appendChild(el);
  });

  caseHighlights.innerHTML = "";
  data.highlights.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    caseHighlights.appendChild(li);
  });

  caseTags.innerHTML = "";
  data.tags.forEach((tag) => {
    const span = document.createElement("span");
    span.textContent = tag;
    caseTags.appendChild(span);
  });

  caseCta.innerHTML = "";
  if (data.liveUrl) {
    const a = document.createElement("a");
    a.className = "button button-primary";
    a.href = data.liveUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.innerHTML = 'Visit Live Site <i data-lucide="arrow-up-right" aria-hidden="true"></i>';
    caseCta.appendChild(a);
  } else if (data.note) {
    const span = document.createElement("span");
    span.className = "project-note";
    span.textContent = data.note;
    caseCta.appendChild(span);
  }

  caseModal.hidden = false;
  document.body.style.overflow = "hidden";
  if (window.lucide) window.lucide.createIcons();
  caseModal.querySelector(".case-close").focus();
}

function closeCaseModal() {
  if (!caseModal || caseModal.hidden) return;
  caseModal.hidden = true;
  document.body.style.overflow = "";
  if (lastCaseTrigger) {
    lastCaseTrigger.focus();
    lastCaseTrigger = null;
  }
}

document.querySelectorAll(".project-case-btn").forEach((btn) => {
  btn.addEventListener("click", () => openCaseModal(btn.dataset.case, btn));
});

if (caseModal) {
  caseModal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeCaseModal);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCaseModal();
  });
}

// ─── Lucide Icons ────────────────────────────────────────────────────────────
if (window.lucide) {
  window.lucide.createIcons();
} else {
  window.addEventListener("load", () => window.lucide?.createIcons());
}
