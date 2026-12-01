/* =========================================================
   WINNER — shared layout (header, footer, CTA, helpers)
   <body data-page="home|internship|job|about" data-brand="none|hr|w96">
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Icons (inline SVG, Lucide-style) ---------- */
  const p = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    search: p('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    chevDown: p('<path d="m6 9 6 6 6-6"/>'),
    chevLeft: p('<path d="m15 18-6-6 6-6"/>'),
    chevRight: p('<path d="m9 18 6-6-6-6"/>'),
    menu: p('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    close: p('<path d="M18 6 6 18M6 6l12 12"/>'),
    phone: p('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    chat: p('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>'),
    mail: p('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z"/></svg>',
    like: p('<path d="M7 10v12"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2a3.1 3.1 0 0 1 3 3.9z"/>'),
    camera: p('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'),
    play: p('<polygon points="7 4 20 12 7 20 7 4" fill="currentColor"/>'),
    utensils: p('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>'),
    shield: p('<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>'),
    shieldCheck: p('<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'),
    home: p('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'),
    grad: p('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'),
    eye: p('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    globe: p('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    languages: p('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>'),
    coins: p('<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4M16.7 13.9l.7.7-2.8 2.8"/>'),
    users: p('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    award: p('<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>'),
    headset: p('<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>'),
    plane: p('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'),
    briefcase: p('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'),
    file: p('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 15l2 2 4-4"/>'),
    check: p('<path d="M20 6 9 17l-5-5"/>'),
    upload: p('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
    star: p('<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>'),
    arrowRight: p('<path d="M5 12h14M12 5l7 7-7 7"/>'),
    mapPin: p('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
    bell: p('<path d="M3 20h18M5 20a7 7 0 0 1 14 0M12 9V7M10 7h4"/>'),
    bed: p('<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>'),
    chefHat: p('<path d="M17 21a1 1 0 0 0 1-1v-5.4a1 1 0 0 1 .6-.9A4 4 0 0 0 16.3 6 4 4 0 0 0 12 3a4 4 0 0 0-4.3 3 4 4 0 0 0-2.3 7.7 1 1 0 0 1 .6.9V20a1 1 0 0 0 1 1zM6 17h12"/>'),
    wine: p('<path d="M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5z"/>'),
    tray: p('<path d="M2 18h20M4 18a8 8 0 0 1 16 0M12 10V8"/><circle cx="12" cy="7" r="1"/><path d="M20 22H4"/>'),
    calendar: p('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
    clock: p('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    moon: p('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'),
    wallet: p('<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>')
  };
  window.ICONS = ICONS;

  const CFG = window.WINNER_CONFIG || { contact: {} };
  const C = CFG.contact;
  const COUNTRIES = window.JOB_COUNTRIES || [];
  const body = document.body;
  const page = body.dataset.page || "";
  const brand = body.dataset.brand || "none";
  const params = new URLSearchParams(location.search);
  const pageFile = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  /* ที่อยู่บริษัท (js/config.js → contact.addresses) · ลงคำแปลอังกฤษให้ปุ่ม EN */
  const ADDR = C.addresses || {};
  window.WINNER_I18N?.add(Object.fromEntries(Object.values(ADDR).map((a) => [a.th, a.en])));

  /* ---------- ภาษา (TH / EN) ----------
     จำค่าที่เลือกไว้ใน browser · ตอนนี้เปลี่ยนรูปแบนเนอร์:
     .media[data-img-en] → ใช้ data-img-en แทน data-img · <img data-src-en> · [data-bg-en] (พื้นหลังเบลอ) */
  const LANG_KEY = "winner_lang";
  let lang = "th";
  try { if (localStorage.getItem(LANG_KEY) === "en") lang = "en"; } catch (_) { /* storage blocked */ }
  window.getLang = () => lang;
  function applyLangImages(root = document) {
    const en = lang === "en";
    root.querySelectorAll(".media[data-img-en]").forEach((el) => {
      if (!el.dataset.imgTh) el.dataset.imgTh = el.dataset.img;
      const want = en ? el.dataset.imgEn : el.dataset.imgTh;
      if (el.dataset.img === want) return;
      el.dataset.img = want;
      if (el.dataset.ready) { // โหลดรูปไปแล้ว → ล้างแล้วโหลดใหม่
        delete el.dataset.ready;
        el.classList.remove("has-img");
        el.style.removeProperty("--img");
        el.querySelectorAll(".img-hint, .sk").forEach((n) => n.remove());
        initMedia(el.parentNode);
      }
    });
    root.querySelectorAll("img[data-src-en]").forEach((img) => {
      if (!img.dataset.srcTh) img.dataset.srcTh = img.getAttribute("src");
      img.src = en ? img.dataset.srcEn : img.dataset.srcTh;
      if (img.dataset.altEn) {
        if (!img.dataset.altTh) img.dataset.altTh = img.alt;
        img.alt = en ? img.dataset.altEn : img.dataset.altTh;
      }
    });
    root.querySelectorAll("[data-bg-en]").forEach((el) => {
      if (!el.dataset.bgTh) el.dataset.bgTh = el.style.backgroundImage;
      el.style.backgroundImage = en ? `url("${el.dataset.bgEn}")` : el.dataset.bgTh;
    });
  }
  function setLang(next) {
    lang = next === "en" ? "en" : "th";
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) { /* storage blocked */ }
    document.querySelectorAll(".lang-switch button").forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
    applyLangImages();
    window.WINNER_I18N?.apply(lang); // แปลข้อความ (js/i18n-en.js)
  }
  const langSwitch = `
    <div class="lang-switch" role="group" aria-label="เลือกภาษา / Language">
      <button type="button" data-lang="th" class="${lang === "th" ? "on" : ""}" aria-pressed="${lang === "th"}">TH</button>
      <button type="button" data-lang="en" class="${lang === "en" ? "on" : ""}" aria-pressed="${lang === "en"}">EN</button>
    </div>`;

  const LOGOS = {
    hr: { src: "assets/logo-winner-hr.jpg", alt: "Winner HR International Co.,Ltd", home: "internship.html" },
    w96: { src: "assets/logo-winner96.jpg", alt: "Winner 96 Management Manpower Co.,Ltd", home: "job.html" }
  };
  const logo = LOGOS[brand];

  window.flagUrl = (code, w = 160) => `https://flagcdn.com/w${w}/${code}.png`;

  /* ---------- Header ---------- */
  function countryLinks() {
    const current = params.get("c");
    const items = COUNTRIES.map((c) =>
      c.active
        ? `<a href="job-country.html?c=${c.slug}" class="${current === c.slug ? "current" : ""}"><img class="flag" src="${flagUrl(c.flag, 40)}" alt="">${c.nameTh} <span style="color:var(--muted);font-size:12px">(${c.nameEn})</span></a>`
        : `<span class="disabled"><img class="flag" src="${flagUrl(c.flag, 40)}" alt="" style="opacity:.5">${c.nameTh} — เร็วๆ นี้</span>`
    ).join("");
    return `<div class="dd-label">เลือกประเทศ</div>${items}<hr><a href="job.html">ดูทุกประเทศ</a>`;
  }

  const searchForm = (cls) => `
    <form class="search ${cls}" role="search">
      <input type="search" name="q" placeholder="SEARCH..." aria-label="ค้นหา">
      <button type="submit" aria-label="ค้นหา">${ICONS.search}</button>
    </form>`;

  const header = `
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${logo ? logo.home : "index.html"}" aria-label="${logo ? logo.alt : "Winner"}">
        ${logo ? `<img src="${logo.src}" alt="${logo.alt}">` : ""}
      </a>
      <nav class="main-nav" id="main-nav" aria-label="เมนูหลัก">
        <a href="index.html" class="${page === "home" ? "active" : ""}">HOME</a>
        <a href="internship.html" class="${page === "internship" ? "active" : ""}">INTERNSHIP</a>
        <div class="nav-dropdown">
          <a href="job.html" class="nav-link ${page === "job" ? "active" : ""}" aria-haspopup="true">MANPOWER ${ICONS.chevDown.replace("<svg", '<svg class="chev"')}</a>
          <div class="dropdown-menu">${countryLinks()}</div>
        </div>
        <a href="about.html" class="${page === "about" ? "active" : ""}">ABOUT US</a>
        <a href="employers.html" class="nav-emp ${page === "employers" ? "active" : ""}"><span class="nav-emp-ic">${ICONS.briefcase}</span>EMPLOYERS</a>
        ${searchForm("search-mobile")}
      </nav>
      <div class="header-tools">${langSwitch}${searchForm("")}</div>
      <button class="nav-toggle" aria-label="เปิดเมนู" aria-controls="main-nav" aria-expanded="false">${ICONS.menu}</button>
    </div>
  </header>`;

  /* ---------- CTA band + Footer ---------- */
  /* ---------- Licence card (Winner 96 / Job pages only) ---------- */
  const LICENCE = {
    title: "บริษัทจัดหางานที่ได้รับอนุญาตถูกต้องตามกฎหมาย",
    desc: "Winner 96 Management Manpower Co.,Ltd ได้รับใบอนุญาตจัดหางานเพื่อไปทำงานต่างประเทศ ตรวจสอบข้อมูลบริษัทได้ก่อนตัดสินใจสมัครงาน",
    items: [
      { value: "ต.1299/2568", label: "ใบอนุญาตจัดหางานให้คนหางานเพื่อไปทำงานต่างประเทศ" },
      { value: "Accredited List", label: "Overseas Manpower Recruitment Agency" },
      { value: "W-12", label: "Organization · วันที่ 20260604" }
    ]
  };
  /* หน้านายจ้าง (ภาษาอังกฤษ) ใช้ข้อความใบอนุญาตภาษาอังกฤษ */
  if (page === "employers") Object.assign(LICENCE, {
    title: "Legally licensed recruitment agency",
    desc: "Winner 96 Management Manpower Co., Ltd. holds a license for the recruitment of personnel for overseas employment. You may verify the company's details before deciding to apply for a job.",
    link: "Post your job requirements →",
    items: [
      { value: "Tor 1299/2568", label: "License holder for overseas employment service" },
      LICENCE.items[1],
      { value: "W-12", label: "Organization · Date 20260604" }
    ]
  });
  const applyHref = page === "employers" ? "#post-job"
    : page === "job" && document.getElementById("country-page") ? "#apply" : "job.html#country-grid";
  const licenceCard = brand !== "w96" ? "" : `
  <section class="licence-section">
    <div class="container">
      <div class="licence-card">
        <span class="licence-check">${ICONS.check}</span>
        <div class="licence-text">
          <h2>${LICENCE.title}</h2>
          <p>${LICENCE.desc}</p>
          <a href="${applyHref}">${LICENCE.link || "สอบถาม / สมัครงานกับเรา →"}</a>
        </div>
        <div class="licence-items">
          ${LICENCE.items.map((i) => `<div class="licence-item"><b>${i.value}</b><span>${i.label}</span></div>`).join("")}
        </div>
      </div>
    </div>
  </section>`;

  /* Follow Us: หน้า Internship → เพจ Winner HR, หน้า Manpower → เพจ Manpower, หน้าอื่นแสดงทั้งสอง */
  const fbHr = `<a href="${C.facebookHr}" target="_blank" rel="noopener" aria-label="Facebook Winner HR International">${ICONS.facebook}<span>Winner HR</span></a>`;
  const fbMp = `<a href="${C.facebookManpower}" target="_blank" rel="noopener" aria-label="Facebook Winner 96 Manpower">${ICONS.facebook}<span>Manpower</span></a>`;
  const fbLinks = pageFile.startsWith("internship") ? fbHr
    : (pageFile.startsWith("job") || pageFile.startsWith("employers")) ? fbMp
    : fbHr + fbMp;

  const fSlot = document.getElementById("site-footer");
  // <div id="site-footer" data-footer="simple"> → ไม่แสดงการ์ดใบอนุญาตและแถบข้อความด้านบน
  const simpleFooter = fSlot?.dataset.footer === "simple";
  const footer = `${simpleFooter ? "" : `${licenceCard}
  <section class="cta-band">
    <div class="container">
      <span class="cta-kicker">Partnership Beyond Service</span>
      <h2>Your Partner in People &amp; Opportunities</h2>
      <p>พันธมิตรที่เชื่อมโยงคน ศักยภาพ และโอกาส สู่ความสำเร็จที่เติบโตไปด้วยกัน</p>
    </div>
  </section>`}
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">
        ${logo ? `<img src="${logo.src}" alt="${logo.alt}">` : ""}
        ${(brand === "hr" ? [ADDR.hr] : brand === "w96" ? [ADDR.w96] : [ADDR.hr, ADDR.w96]).filter(Boolean).map((a) => `
          <div class="footer-addr">${logo ? "" : `<div class="footer-name">${a.company}</div>`}<p>${a.th}</p></div>`).join("")}
      </div>
      <div class="footer-col">
        <h4>Programs</h4>
        <a href="job.html">Manpower</a>
        <a href="internship.html">Internships</a>
        <a href="job-country.html?c=taiwan#announcements">ดูแลผู้สูงอายุที่ไต้หวัน</a>
      </div>
      <div class="footer-col">
        <h4>Contact Us</h4>
        ${(C.phones || []).map((p) => `<a href="tel:${p.tel}">${ICONS.phone} ${p.name}: ${p.display}</a>`).join("")}
        <a href="mailto:${C.email}">${ICONS.mail} ${C.email}</a>
      </div>
      <div class="footer-col">
        <h4>Follow Us</h4>
        <div class="fb-follow">
          ${fbLinks}
        </div>
      </div>
    </div>
    <div class="copyright">© ${new Date().getFullYear()} Winner HR International Co.,Ltd. All Rights Reserved.</div>
  </footer>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <div class="visit-count" hidden aria-label="สถิติผู้เข้าชม"></div>`;

  const hSlot = document.getElementById("site-header");
  if (hSlot) hSlot.outerHTML = header;
  if (fSlot) fSlot.outerHTML = footer;

  /* ---------- Toast ---------- */
  let toastTimer;
  window.showToast = function (msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  };

  /* ---------- Mobile nav ---------- */
  const nav = document.getElementById("main-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.innerHTML = open ? ICONS.close : ICONS.menu;
      document.body.style.overflow = open ? "hidden" : "";
    });
  }
  document.querySelectorAll(".nav-dropdown > .nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (window.matchMedia("(max-width: 900px)").matches) {
        e.preventDefault();
        link.parentElement.classList.toggle("open");
      }
    });
  });

  /* ---------- Search ---------- */
  const ROUTES = [
    { keys: ["taiwan", "ไต้หวัน", "intern", "ฝึกงาน", "โรงแรม", "hotel", "f&b", "kitchen", "นักศึกษา"], url: "internship.html" },
    { keys: ["about", "เกี่ยวกับ", "ติดต่อ", "contact", "บริษัท"], url: "about.html" },
    { keys: ["job", "งาน", "สมัครงาน", "winner 96", "winner96", "ต่างประเทศ"], url: "job.html" }
  ];
  document.querySelectorAll("form.search").forEach((f) =>
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = (f.q.value || "").trim().toLowerCase();
      if (!q) return;
      const country = COUNTRIES.find((c) => c.active && (c.nameTh.includes(q) || c.nameEn.toLowerCase().includes(q) || c.slug.includes(q)));
      if (country) return (location.href = `job-country.html?c=${country.slug}`);
      for (const c of COUNTRIES) {
        const pos = (c.positions || []).find((x) => x.th.includes(q) || x.en.toLowerCase().includes(q));
        if (c.active && pos) return (location.href = `job-country.html?c=${c.slug}#positions`);
      }
      const r = ROUTES.find((r) => r.keys.some((k) => q.includes(k) || k.includes(q)));
      if (r) return (location.href = r.url);
      showToast(`ไม่พบผลลัพธ์สำหรับ “${f.q.value}”`);
    })
  );

  /* ---------- Media slots: load image if it exists, else keep designed fallback ---------- */
  window.initMedia = function (root = document) {
    root.querySelectorAll(".media[data-img]:not([data-ready])").forEach((el) => {
      el.dataset.ready = "1";
      const src = el.dataset.img;
      // Loading skeleton: แถบแสงวิ่งทับกรอบรูประหว่างโหลด → จางหายเมื่อโหลดเสร็จ (หรือไม่มีไฟล์)
      const sk = document.createElement("span");
      sk.className = "sk";
      sk.setAttribute("aria-hidden", "true");
      el.appendChild(sk);
      el.classList.add("is-loading");
      const done = () => {
        el.classList.remove("is-loading");
        setTimeout(() => sk.remove(), 450);
      };
      const img = new Image();
      img.onload = () => {
        // ใช้ URL เต็ม: url() ที่ผ่านตัวแปร CSS จะถูกอ่านเทียบกับโฟลเดอร์ css/ ทำให้หารูปไม่เจอ
        el.style.setProperty("--img", `url("${img.src}")`);
        el.classList.add("has-img");
        done();
      };
      img.onerror = done;
      img.src = src;
      if (CFG.showImageHints) {
        const hint = document.createElement("span");
        hint.className = "img-hint";
        hint.textContent = src.split("/").pop();
        el.appendChild(hint);
      }
    });
  };

  /* ---------- Reveal on scroll ---------- */
  window.initReveal = function (root = document) {
    const els = root.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
  };

  /* ---------- Fill [data-icon] placeholders ---------- */
  window.initIcons = function (root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      if (!el.innerHTML.trim()) el.innerHTML = ICONS[el.dataset.icon] || "";
    });
  };

  /* ---------- "Coming soon" links ---------- */
  document.addEventListener("click", (e) => {
    const soon = e.target.closest("[data-soon]");
    if (soon) {
      e.preventDefault();
      showToast("โปรแกรมนี้กำลังจะเปิดเร็วๆ นี้ — สอบถามเพิ่มเติมได้ที่ " + (C.phones?.[0]?.display || C.email));
    }
  });

  /* ---------- ปุ่มเปลี่ยนภาษา ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".lang-switch button");
    if (b) setLang(b.dataset.lang);
  });

  /* สถิติผู้เข้าชม (นับผ่าน Apps Script เดียวกับฟอร์ม) — นับ 1 ครั้งต่อหน้า ต่อการเปิดเว็บ 1 รอบ */
  function initVisitCount() {
    const el = document.querySelector(".visit-count");
    if (!el || !CFG.formEndpoint || !/^https:/.test(CFG.formEndpoint)) return;
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:"; // เครื่องพัฒนา: แสดงยอดแต่ไม่นับเพิ่ม
    // Netlify ตัด .html ออกจาก URL (/internship) → ใช้ชื่อไฟล์เต็มเป็น key เสมอ
    const base = pageFile.includes(".") ? pageFile : pageFile + ".html";
    const pageKey = base + (base === "job-country.html" ? location.search.toLowerCase().match(/^\?c=[a-z0-9-]+/)?.[0] || "" : "");
    const seenKey = "winner_seen_" + pageKey;
    let seen = false;
    try { seen = sessionStorage.getItem(seenKey) === "1"; sessionStorage.setItem(seenKey, "1"); } catch (e) {}
    const url = CFG.formEndpoint + "?hit=" + encodeURIComponent(pageKey) + (seen || local ? "&count=0" : "");
    fetch(url).then((r) => r.json()).then((d) => {
      if (!d || !d.ok || typeof d.views !== "number") return;
      const n = (v) => v.toLocaleString("en-US");
      el.innerHTML = `${ICONS.eye}<span>ผู้เข้าชมหน้านี้</span> <b>${n(d.views)}</b><span class="vc-sep">|</span><span>ทั้งเว็บไซต์</span> <b>${n(d.total)}</b>`;
      el.hidden = false;
    }).catch(() => {});
  }
  window.WINNER_I18N?.add({ "ผู้เข้าชมหน้านี้": "Page views", "ทั้งเว็บไซต์": "Site total" });

  document.addEventListener("DOMContentLoaded", () => {
    initIcons();
    applyLangImages();
    initMedia();
    initReveal();
    initVisitCount();
  });

  // เลือก EN ไว้ → แปลทันที (ข้อความที่สคริปต์สร้างทีหลังจะถูกแปลอัตโนมัติ)
  if (lang === "en") window.WINNER_I18N?.apply("en");
})();
