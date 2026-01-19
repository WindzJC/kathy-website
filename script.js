// script.js

// ✅ EDIT ONLY THIS OBJECT PER CLIENT
const SITE = {
  author: {
    name: "Kathy Hill",
    shortTagline: "Christian poet & faith-based storyteller",
    subtitleLine: "Publishes as ShTruth Poetry",
    location: "New Jersey, USA",
    longBio:
      "ShTruth Poetry is a Christian author from New Jersey who writes to encourage people of all ages and to share the gospel of Jesus Christ. Her work is faith-based, rooted in Scripture, and focused on helping others face fear, build self-love, and push through personal obstacles.\n\nShe’s been writing since childhood and views writing as both a personal outlet and a ministry—turning lived experiences into reflections and stories meant to strengthen and uplift readers.",
    headshotUrl: "", // none found (fallback will show)
    brandMark: "ST",
  },
  featured: {
    title: "Who Said the Mirror Wasn't Gonna Face Me?",
    subtitle:
      "Well, You May Not Understand That Some People Have a Lot of Things Going on with Themselves…",
    description:
      "Faith-based reflections and stories drawn from personal experiences—written to help readers face obstacles and grow.",
    cardBlurb: "Faith-forward reflections on courage, growth, and self-love.",
    isbns: ["1532055749", "9781532055744", "1532055757", "9781532055751"],
    buyUrl: "https://www.amazon.com/Said-Mirror-Wasnt-Gonna-Face/dp/1532055749",
    coverUrl: "https://prodimage.images-bn.com/pimages/9781532055751_p0_v2_s90x140.jpg",
  },
  books: [
    {
      title: "Who Said the Mirror Wasn't Gonna Face Me?",
      subtitle:
        "Well, You May Not Understand That Some People Have a Lot of Things Going on with Themselves…",
      publisher: "iUniverse",
      year: "2018",
      pages: "64",
      isbns: ["1532055749", "9781532055744", "1532055757", "9781532055751"],
      buyUrl: "https://www.amazon.com/Said-Mirror-Wasnt-Gonna-Face/dp/1532055749",
      coverUrl: "https://prodimage.images-bn.com/pimages/9781532055751_p0_v2_s90x140.jpg",
      featured: true,
    },
    {
      title: "Did You Hear Him Calling? Did You Hear Jesus Calling?",
      subtitle: "",
      publisher: "iUniverse",
      year: "2014",
      pages: "104",
      isbns: ["1491752343", "9781491752340", "1491752351", "9781491752357"],
      buyUrl:
        "https://www.barnesandnoble.com/w/did-you-hear-him-calling-did-you-hear-jesus-calling-shtruth-poetry/1120674950",
      coverUrl: "https://prodimage.images-bn.com/pimages/9781491752357_p0_v4_s90x140.jpg",
    },
  ],
  media: { youtube: "" }, // URL or ID or ""
  contact: {
    email: "shtruthpoetry25@yahoo.com",
    bookingUrl: "", // none found
  },
};

// ---------------------------
// Helpers
// ---------------------------
const $ = (sel, root = document) => root.querySelector(sel);

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

// Transparent SVG so your CSS gradient placeholder shows through.
const TRANSPARENT_SVG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2" viewBox="0 0 2 2">
      <rect width="2" height="2" fill="transparent"/>
    </svg>`
  );

function setText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = value ?? "";
}

function setHref(id, href) {
  const el = document.getElementById(id);
  if (!el) return;

  const ok = !!(href && String(href).trim());
  if (ok) {
    el.href = href;
    el.removeAttribute("aria-disabled");
    el.tabIndex = 0;
    return;
  }

  el.href = "#";
  el.setAttribute("aria-disabled", "true");
  el.tabIndex = -1;
}

function escapeText(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderBio(container, text) {
  if (!container) return;
  container.innerHTML = "";

  const chunks = String(text ?? "")
    .split(/\n{2,}/g)
    .map((s) => s.trim())
    .filter(Boolean);

  if (!chunks.length) return;

  chunks.forEach((para) => {
    const p = document.createElement("p");
    p.innerHTML = escapeText(para).replace(/\n/g, "<br />");
    container.appendChild(p);
  });
}

function renderIsbnLines(container, isbns, { prefix = "" } = {}) {
  if (!container) return;
  container.innerHTML = "";

  const list = Array.isArray(isbns) ? isbns.filter(Boolean) : [];
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "book-meta";
    p.textContent = "—";
    container.appendChild(p);
    return;
  }

  list.forEach((line, idx) => {
    const p = document.createElement("p");
    p.className = "book-meta";
    p.textContent = idx === 0 && prefix ? `${prefix}${line}` : line;
    container.appendChild(p);
  });
}

function applyImageFallback(img) {
  if (!img) return;

  const doFallback = () => {
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";
    img.src = TRANSPARENT_SVG; // CSS handles the visible placeholder
  };

  img.addEventListener("error", doFallback);

  // If empty URL or already broken
  if (!img.getAttribute("src")) doFallback();
  if (img.complete && img.naturalWidth === 0) doFallback();
}

function parseYouTube(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return "";

  // Plain ID
  if (!raw.includes("http") && /^[a-zA-Z0-9_-]{6,}$/.test(raw)) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return url.pathname.replace("/", "").trim();
    }

    if (host.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v) return v;

      const parts = url.pathname.split("/").filter(Boolean);
      const embedIdx = parts.indexOf("embed");
      if (embedIdx !== -1 && parts[embedIdx + 1]) return parts[embedIdx + 1];

      const shortsIdx = parts.indexOf("shorts");
      if (shortsIdx !== -1 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];
    }
  } catch {
    // ignore
  }

  const vParam = raw.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  return vParam ? vParam[1] : "";
}

// ---------------------------
// Populate meta
// ---------------------------
function populateMeta() {
  const title = `${SITE.author?.name || "Author"} | Official Site`;
  const desc =
    SITE.featured?.description ||
    SITE.author?.shortTagline ||
    "Premium author website.";
  const ogImg = SITE.featured?.coverUrl || "";

  document.title = title;

  const metaDesc = document.getElementById("meta-description");
  if (metaDesc) metaDesc.setAttribute("content", desc);

  const ogTitle = document.getElementById("og-title");
  const ogDesc = document.getElementById("og-description");
  const ogImage = document.getElementById("og-image");
  const twTitle = document.getElementById("tw-title");
  const twDesc = document.getElementById("tw-description");
  const twImage = document.getElementById("tw-image");

  if (ogTitle) ogTitle.setAttribute("content", title);
  if (ogDesc) ogDesc.setAttribute("content", desc);
  if (ogImage) ogImage.setAttribute("content", ogImg);

  if (twTitle) twTitle.setAttribute("content", title);
  if (twDesc) twDesc.setAttribute("content", desc);
  if (twImage) twImage.setAttribute("content", ogImg);
}

// ---------------------------
// Populate sections
// ---------------------------
function populateHeader() {
  setText("brandMark", SITE.author?.brandMark || (SITE.author?.name || "A").slice(0, 2));
  setText("brandName", SITE.author?.name || "Author");
  setText("brandSub", SITE.author?.subtitleLine || "");

  const headerBuy = $("#headerBuyBtn");
  if (headerBuy) {
    headerBuy.textContent = SITE.featured?.title ? `Buy ${SITE.featured.title}` : "Buy";
    setHref("headerBuyBtn", SITE.featured?.buyUrl || "");
    headerBuy.setAttribute(
      "aria-label",
      SITE.featured?.title ? `Buy ${SITE.featured.title}` : "Buy featured book"
    );
    headerBuy.target = "_blank";
    headerBuy.rel = "noopener";
  }
}

function populateHero() {
  setText("heroTitle", SITE.featured?.title || "Featured Title");
  setText("heroTagline", SITE.author?.shortTagline || "");
  setText("heroDescription", SITE.featured?.description || "");
  setText("heroSubtitle", `Subtitle: ${SITE.featured?.subtitle || "—"}`);
  setText("heroLocation", SITE.author?.location || "");

  const cover = $("#heroCover");
  if (cover) {
    cover.src = SITE.featured?.coverUrl || "";
    cover.alt = SITE.featured?.title ? `${SITE.featured.title} book cover` : "Book cover";
    applyImageFallback(cover);
  }

  setText("heroCardTitle", SITE.featured?.title || "");
  setText("heroCardBlurb", SITE.featured?.cardBlurb || "");

  renderIsbnLines($("#heroIsbns"), SITE.featured?.isbns || []);

  const heroBuy = $("#heroBuyBtn");
  setHref("heroBuyBtn", SITE.featured?.buyUrl || "");
  if (heroBuy) {
    heroBuy.textContent = SITE.featured?.buyUrl ? "Buy" : "Buy (coming soon)";
    heroBuy.target = "_blank";
    heroBuy.rel = "noopener";
  }
}

function createBookCard(book) {
  const article = document.createElement("article");
  article.className = "book-card" + (book.featured ? " featured" : "");

  const imgWrap = document.createElement("div");
  imgWrap.className = "media-img";

  const img = document.createElement("img");
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.setAttribute("data-fallback", "1");
  img.src = book.coverUrl || "";
  img.alt = book.title ? `${book.title} cover` : "Book cover";
  applyImageFallback(img);

  imgWrap.appendChild(img);

  const content = document.createElement("div");
  content.className = "book-content";

  const h3 = document.createElement("h3");
  h3.textContent = book.title || "Untitled";

  const subtitle = document.createElement("p");
  subtitle.className = "book-meta";
  subtitle.textContent = `Subtitle: ${book.subtitle || "—"}`;

  const pubLine = document.createElement("p");
  pubLine.className = "book-meta";
  const parts = [];
  if (book.publisher) parts.push(book.publisher);
  if (book.year) parts.push(book.year);
  if (book.pages) parts.push(`${book.pages} pages`);
  pubLine.textContent = parts.filter(Boolean).join(" - ") || "Publisher: —";

  const isbn = document.createElement("p");
  isbn.className = "book-meta";
  const isbnList = Array.isArray(book.isbns) ? book.isbns.filter(Boolean) : [];
  isbn.textContent = isbnList.length ? `ISBNs: ${isbnList.join(", ")}` : "ISBNs: —";

  content.appendChild(h3);
  content.appendChild(subtitle);
  content.appendChild(pubLine);
  content.appendChild(isbn);

  if (book.buyUrl && String(book.buyUrl).trim()) {
    const a = document.createElement("a");
    a.className = "text-link";
    a.href = book.buyUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Buy link";
    a.setAttribute("aria-label", book.title ? `Buy ${book.title}` : "Buy book");
    content.appendChild(a);
  } else {
    const span = document.createElement("span");
    span.className = "text-link muted";
    span.textContent = "Buy link: Coming soon";
    content.appendChild(span);
  }

  article.appendChild(imgWrap);
  article.appendChild(content);
  return article;
}

function populateBooks() {
  const track = $("#bookTrack");
  if (!track) return;
  track.innerHTML = "";

  const books = Array.isArray(SITE.books) ? SITE.books : [];
  books.forEach((b) => track.appendChild(createBookCard(b)));
}

function populateMedia() {
  const shell = $("#mediaShell");
  const fallback = $("#mediaFallback");
  if (!shell) return;

  const id = parseYouTube(SITE.media?.youtube || "");
  if (!id) {
    if (fallback) fallback.textContent = "Trailer coming soon.";
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}`;
  iframe.title = "Book trailer";
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;

  shell.appendChild(iframe);
  if (fallback) fallback.remove();
}

function populateAbout() {
  setText("aboutTitle", SITE.author?.name || "Author");
  setText("aboutTagline", SITE.author?.shortTagline || "");
  setText("aboutLocation", SITE.author?.location ? `Location: ${SITE.author.location}` : "");

  renderBio($("#aboutBio"), SITE.author?.longBio || "");

  const headshot = $("#headshot");
  if (headshot) {
    headshot.src = SITE.author?.headshotUrl || "";
    headshot.alt = SITE.author?.name ? `${SITE.author.name} headshot` : "Author headshot";
    applyImageFallback(headshot);
  }
}

function populateContact() {
  const email = SITE.contact?.email || "";
  const emailEl = $("#contactEmail");
  if (emailEl) {
    emailEl.textContent = email;
    emailEl.href = email ? `mailto:${email}` : "#";
    if (!email) {
      emailEl.setAttribute("aria-disabled", "true");
      emailEl.tabIndex = -1;
    }
  }

  const booking = SITE.contact?.bookingUrl || "";
  const bookingEl = $("#contactBooking");
  if (bookingEl) {
    if (booking && String(booking).trim()) {
      bookingEl.href = booking;
      bookingEl.style.display = "";
      bookingEl.removeAttribute("aria-disabled");
      bookingEl.tabIndex = 0;
      bookingEl.target = "_blank";
      bookingEl.rel = "noopener";
    } else {
      bookingEl.style.display = "none";
    }
  }
}

function populateFooter() {
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  setText("footerName", SITE.author?.name || "Author");
  setText("footerLocation", SITE.author?.location || "");
}

// ---------------------------
// Carousel
// ---------------------------
function initCarousel() {
  const carousel = $(".carousel");
  if (!carousel) return;

  const viewport = $(".carousel-viewport", carousel);
  const track = $(".book-track", carousel);
  const prevBtn = $(".carousel-btn.prev", carousel);
  const nextBtn = $(".carousel-btn.next", carousel);

  if (!viewport || !track || !prevBtn || !nextBtn) return;

  const getStep = () => {
    const card = track.querySelector(".book-card");
    if (!card) return viewport.clientWidth;
    const cardWidth = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap || "0");
    return cardWidth + gap;
  };

  const updateButtons = () => {
    const maxScrollLeft = viewport.scrollWidth - viewport.clientWidth - 1;
    prevBtn.disabled = viewport.scrollLeft <= 0;
    nextBtn.disabled = viewport.scrollLeft >= maxScrollLeft;
  };

  prevBtn.addEventListener("click", () => {
    viewport.scrollBy({ left: -getStep(), behavior: scrollBehavior() });
  });

  nextBtn.addEventListener("click", () => {
    viewport.scrollBy({ left: getStep(), behavior: scrollBehavior() });
  });

  viewport.addEventListener("scroll", () => window.requestAnimationFrame(updateButtons));
  window.addEventListener("resize", updateButtons);

  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      viewport.scrollBy({ left: -getStep(), behavior: scrollBehavior() });
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      viewport.scrollBy({ left: getStep(), behavior: scrollBehavior() });
    }
  });

  updateButtons();
}

// ---------------------------
// Boot
// ---------------------------
(function init() {
  populateMeta();
  populateHeader();
  populateHero();
  populateBooks();
  populateMedia();
  populateAbout();
  populateContact();
  populateFooter();

  // apply fallback behavior for any img that has data-fallback
  document.querySelectorAll("img[data-fallback]").forEach(applyImageFallback);

  initCarousel();
})();
