"use strict";
const $ = (id) => document.getElementById(id);
let data,
  lang = "en",
  observer,
  dark = false,
  languageSaved = false;
try {
  dark = localStorage.getItem("portfolio-dark") === "true";
} catch {}
try {
  const saved = localStorage.getItem("portfolio-lang");
  languageSaved = saved === "ar" || saved === "en";
  if (languageSaved) lang = saved;
} catch {}
const t = {
  ar: {
    work: "أعمال مختارة",
    services: "الخدمات",
    about: "من أنا",
    contact: "تواصل",
    see: "استكشف أعمالي ↗",
    talk: "تواصل معي ↗",
    visit: "زيارة المشروع ↗",
    concept: "تصميم توضيحي",
    back: "العودة للأعلى ↑",
    empty: "وسائل التواصل ستُضاف قريبًا.",
    learn: "اكتشف المزيد ↗",
    browse: "استكشف الموقع ↓",
  },
  en: {
    work: "Selected work",
    services: "Services",
    about: "About",
    contact: "Contact",
    see: "Explore my work ↗",
    talk: "Get in touch ↗",
    visit: "Visit project ↗",
    concept: "Concept mockup",
    back: "Back to top ↑",
    empty: "Contact details coming soon.",
    learn: "Discover more ↗",
    browse: "Explore the site ↓",
  },
};
const val = (v) =>
  typeof v === "string" ? v : v?.[lang] || v?.en || v?.ar || "";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
function url(v) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
function img(v) {
  if (typeof v !== "string") return "";
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) return v;
  if (/^\.\/assets\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp|svg)$/i.test(v))
    return /\.svg$/i.test(v) ? v + "?v=9" : v;
  return url(v);
}
function link(text, href, cls = "btn", external = true) {
  const a = el("a", cls, text);
  a.href = href;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}
const color = (v, f) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : f);
const clamp = (v, l, h, d) =>
  Number.isFinite(Number(v)) ? Math.max(l, Math.min(h, Number(v))) : d;
function theme() {
  const base = data.design || {},
    d = dark
      ? {
          ...base,
          background: "#1d1314",
          surface: "#2c1b1d",
          text: "#f9eee5",
          muted: "#d2b4aa",
          accent: "#e35a62",
          secondary: "#f49a8d",
        }
      : base,
    s = document.documentElement.style;
  document.body.classList.toggle("dark", dark);
  $("themeToggle").textContent = dark ? "☀" : "☾";
  $("themeToggle").hidden = base.themeToggle === false;

  $("portraitArt").classList.toggle("round", base.portraitMode === "round");
  $("portraitArt").classList.toggle("no-scene", base.showScene === false);
  for (const [key, field, def] of [
    ["--bg", "background", "#090b15"],
    ["--panel", "surface", "#111526"],
    ["--ink", "text", "#f5f4ff"],
    ["--muted", "muted", "#a9aec7"],
    ["--accent", "accent", "#a9a0ff"],
    ["--secondary", "secondary", "#53e5ff"],
  ])
    s.setProperty(key, color(d[field], def));
  for (const [key, field, min, max, def] of [
    ["--width", "width", 900, 1600, 1320],
    ["--space", "spacing", 35, 150, 100],
    ["--radius", "radius", 0, 48, 24],
    ["--h1", "headline", 48, 180, 155],
  ])
    s.setProperty(key, clamp(d[field], min, max, def) + "px");
  s.setProperty(
    "--font",
    d.font === "serif"
      ? "Georgia,'Times New Roman',serif"
      : d.font === "sans"
        ? "Arial,Helvetica,sans-serif"
        : "system-ui,Arial,sans-serif",
  );
  document.body.classList.toggle("no-motion", d.motion === false);
  document.body.classList.toggle("motion", d.motion !== false && !navigator.connection?.saveData);
  document.body.dataset.ambient =
    base.backgroundMotion === "off"
      ? "off"
      : base.backgroundMotion === "lines"
        ? "lines"
        : "aurora";
  s.setProperty(
    "--ambient-strength",
    String(clamp(base.backgroundIntensity, 0, 100, 65) / 100),
  );
  s.setProperty(
    "--ambient-period",
    String(24 / clamp(base.backgroundSpeed, 0.25, 2, 0.8)) + "s",
  );
  $("strip").hidden = d.marquee === false;
  $("hero").hidden = d.hero === false;
  const portrait = $("portraitArt");
  portrait.dataset.shape = base.shape || "sphere";
  portrait.classList.toggle("stars", base.stars === true);
  portrait.style.setProperty(
    "--scene-period",
    16 / clamp(base.speed, 0.2, 2, 0.65) + "s",
  );
  $("themeToggle").setAttribute(
    "aria-label",
    dark ? tr("الوضع الفاتح", "Light theme") : tr("الوضع الداكن", "Dark theme"),
  );
  $("themeToggle").setAttribute("aria-pressed", String(dark));
}
function socials() {
  const l = [];
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || ""))
    l.push(["Email", "mailto:" + data.email]);
  if (/^\+?\d{8,15}$/.test(data.whatsapp || ""))
    l.push(["WhatsApp", "https://wa.me/" + data.whatsapp.replace(/\D/g, "")]);
  for (const [k, label] of Object.entries({
    instagram: "Instagram",
    facebook: "Facebook",
    linkedin: "LinkedIn",
    behance: "Behance",
    tiktok: "TikTok",
  })) {
    const v = url(data.socials?.[k]);
    if (v) l.push([label, v]);
  }
  return l;
}
function grid(cols, cls = "") {
  const g = el("div", "grid " + cls);
  g.style.setProperty("--cols", String(clamp(cols, 1, 6, 2)));
  g.classList.toggle("one-col", Number(cols) === 1);
  return g;
}
function media(v, alt, cls = "") {
  const src = img(v);
  if (!src) return null;
  const i = el("img", cls);
  i.alt = alt || "";
  i.loading = "lazy";
  i.decoding = "async";
  if(src === "./assets/portrait-900.webp"){
    i.sizes=$("photo").sizes;
    i.srcset=$("photo").srcset;
  }
  i.src = src;
  i.referrerPolicy = "no-referrer";
  i.addEventListener(
    "error",
    () => {
      i.hidden = true;
    },
    { once: true },
  );
  return i;
}
function project(p) {
  const card = el("article", "tile tilt"),
    v = el("div", "visual " + (p.style === "hardware" ? "hardware" : "")),
    i = media(p.image, val(p.title));
  if (i) {
    v.append(i);
    if (p.concept === true) v.append(el("small", "", t[lang].concept));
  } else {
    const m = el("div", "mock"),
      n = el("div", "mocknav"),
      h = el("div", "mockhero"),
      products = el("div", "mockproducts");
    n.append(el("b", "", "STOREFRONT"), el("span", "", "MENU"));
    h.append(
      el(
        "b",
        "",
        p.style === "hardware" ? "Make it yours." : "The art of fragrance.",
      ),
      el("div", "bottle"),
    );
    for (let j = 0; j < 3; j++) products.append(el("i"));
    m.append(n, h, products);
    v.append(m, el("small", "", t[lang].concept));
  }
  const d = el("div", "details");
  d.append(
    el("span", "tag", p.category || ""),
    el("h3", "", val(p.title)),
    el("p", "", val(p.description)),
  );
  if (url(p.url)) d.append(link(t[lang].visit, url(p.url), ""));
  const zoom = el("button", "project-zoom");
  zoom.type = "button";
  zoom.setAttribute(
    "aria-label",
    tr("تفاصيل المشروع: ", "Project details: ") + val(p.title),
  );
  zoom.append(v);
  zoom.onclick = () => openProject(p, v);
  const details = el(
    "button",
    "project-details",
    tr("تفاصيل المشروع", "Project details"),
  );
  details.onclick = () => openProject(p, v);
  d.append(details);
  card.append(zoom, d);
  return card;
}
function openProject(p, visual) {
  const modal = $("projectModal"),
    body = $("modalBody"),
    close = el("button", "roundbtn modal-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", tr("إغلاق", "Close"));
  close.onclick = () => modal.close();
  const image = media(p.image, val(p.title), "modal-image");
  body.replaceChildren(
    close,
    image || visual.cloneNode(true),
    el("div", "tag", p.category || ""),
    el("h2", "modal-title", val(p.title)),
    el("p", "modal-description", val(p.description)),
  );
  body.querySelector("h2").id = "modalTitle";
  if (url(p.url)) body.append(link(t[lang].visit, url(p.url), "btn primary"));
  if (typeof modal.showModal === "function") modal.showModal();
  else if (url(p.url)) location.href = url(p.url);
}
const ar = () => lang === "ar";
const tr = (a, b) => (ar() ? a : b);
function shortName(s) {
  return (
    val(s.navTitle) ||
    {
      about: tr("عني", "About"),
      services: tr("الخدمات", "Services"),
      clients: tr("العملاء", "Clients"),
      work: tr("أعمالي", "Works"),
      contact: tr("تواصل", "Contact"),
    }[s.type] ||
    val(s.title) ||
    s.type
  );
}
function toolGrid(s) {
  const g = el(
    "div",
    "toolgrid" + (s.type === "clients" ? " clientsgrid" : ""),
  );
  g.style.setProperty("--cols", clamp(s.columns, 1, 6, 5));
  for (const item of s.items || []) {
    const u = url(item.url),
      c = u ? link("", u, "toolcard") : el("div", "toolcard"),
      m = media(item.image, val(item.title));
    c.append(
      m ||
        el(
          "div",
          s.type === "clients" ? "clientmark" : "toolmark",
          item.value || val(item.title),
        ),
      el("small", "", val(item.title)),
    );
    g.append(c);
  }
  return g;
}
function brandGrid(s) {
  const c = el("div", "brandchips");
  for (const p of s.items || []) {
    const a = url(p.url)
        ? link("", url(p.url), "brandchip")
        : el("span", "brandchip"),
      m = media(p.image, "");
    if (m) a.append(m);
    a.append(el("span", "", val(p.title)));
    c.append(a);
  }
  return c;
}
function workGrid(s) {
  const wrap = el("div", "projectgallery"),
    f = el("div", "filterbar"),
    g = grid(s.columns, "projects"),
    list = data.projects || [],
    cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
  function show(cat) {
    g.replaceChildren();
    list
      .filter((p) => !cat || p.category === cat)
      .forEach((p) => g.append(project(p)));
    for (const b of f.children) {
      const active = b.dataset.cat === cat;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    }

  }
  for (const cat of ["", ...cats]) {
    const b = el("button", "filterbtn", cat || tr("الكل", "All"));
    b.type = "button";
    b.dataset.cat = cat;
    b.onclick = () => show(cat);
    f.append(b);
  }
  if (cats.length > 1 && s.filters !== false) wrap.append(f);
  wrap.append(g);
  show("");
  return wrap;
}
function metricsGrid(s) {
  const g = grid(s.columns || 3),
    nums = [
      [
        (data.projects || []).length,
        tr("مشاريع معروضة", "Featured projects"),
        "◇",
      ],
      [(data.services || []).length, tr("خدمات متاحة", "Services"), "✳"],
      [2, tr("لغات الموقع", "Site languages"), "◎"],
    ];
  for (const [n, l, icon] of nums) {
    const c = el("div", "tile stat"),
      v = el("strong", "", String(n));
    v.dataset.count = String(n);
    c.append(el("span", "metricicon", icon), v, el("span", "", l));
    g.append(c);
  }
  return g;
}
function reviewSlider(s) {
  const wrap = el("div", "reviewlayout"),
    items = s.items || [];
  let current = 0;
  if (!items.length)
    return el("p", "sub", tr("لم تُضف تقييمات بعد.", "No reviews added yet."));
  function show() {
    const item = items[current],
      art = el("div", "reviewart"),
      copy = el("div", "reviewcopy"),
      m = media(item.image, val(item.title));
    art.append(m || el("div", "clientmark", val(item.title)));
    copy.append(
      el("h3", "", val(item.title)),
      el("p", "sub", val(item.role) || tr("عميل", "Client")),
    );
    const rating = Number(item.rating);
    if (rating >= 1 && rating <= 5)
      copy.append(
        el(
          "div",
          "reviewstars",
          "★".repeat(Math.round(rating)) + " " + rating.toFixed(1),
        ),
      );
    copy.append(el("p", "reviewtext", val(item.description)));
    const nav = el("div", "reviewnav");
    for (const [step, label] of [
      [-1, "‹"],
      [1, "›"],
    ]) {
      const b = el("button", "roundbtn", label);
      b.type = "button";
      b.setAttribute(
        "aria-label",
        step === 1 ? tr("التالي", "Next") : tr("السابق", "Previous"),
      );
      b.onclick = () => {
        current = (current + step + items.length) % items.length;
        show();
      };
      nav.append(b);
    }
    nav.append(
      el(
        "span",
        "sub",
        String(current + 1).padStart(2, "0") +
          " / " +
          String(items.length).padStart(2, "0"),
      ),
    );
    copy.append(nav);
    wrap.replaceChildren(art, copy);
  }
  show();
  return wrap;
}
function contactForm() {
  const wrap = el("div", "contactgrid"),
    f = el("form", "contactform"),
    info = el("div", "contactinfo");
  function field(label, type, name, required) {
    const l = el("label", "", label),
      input = el(
        type === "textarea"
          ? "textarea"
          : type === "select"
            ? "select"
            : "input",
      );
    input.name = name;
    input.required = required;
    if (type !== "textarea" && type !== "select") input.type = type;
    if (type === "select") {
      for (const v of [
        tr("اختر الخدمة", "Select a service"),
        ...(data.services || []).map(val),
      ]) {
        const o = el("option", "", v);
        o.value = input.options.length ? v : "";
        input.append(o);
      }
    }
    l.append(input);
    return l;
  }
  const row = el("div", "formrow");
  row.append(
    field(tr("الاسم", "Your name"), "text", "name", true),
    field(tr("البريد الإلكتروني", "Email"), "email", "email", true),
  );
  f.append(
    row,
    field(tr("الخدمة المطلوبة", "Service"), "select", "service", false),
    field(tr("تفاصيل المشروع", "Project details"), "textarea", "message", true),
  );
  const ways = socials(),
    email = ways.find((x) => x[0] === "Email"),
    wa = ways.find((x) => x[0] === "WhatsApp"),
    method = el("select");
  method.name = "method";
  for (const [v, l] of [
    ...(email ? [["email", tr("فتح تطبيق البريد", "Open email app")]] : []),
    ...(wa ? [["wa", "WhatsApp"]] : []),
    ["copy", tr("نسخ الرسالة", "Copy inquiry")],
  ]) {
    const o = el("option", "", l);
    o.value = v;
    method.append(o);
  }
  const ml = el("label", "", tr("طريقة التواصل", "Contact method"));
  ml.append(method);
  f.append(ml);
  const submit = el("button", "btn primary", tr("متابعة ↗", "Continue ↗"));
  submit.type = "submit";
  f.append(submit);
  const note = el(
    "p",
    "formnote",
    tr(
      "لن تُرسل البيانات تلقائيًا؛ اختر وسيلة التواصل أو انسخ الرسالة.",
      "Nothing is submitted automatically. Choose a contact method or copy your inquiry.",
    ),
  );
  note.setAttribute("role", "status");
  f.append(note);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const d = new FormData(f),
      msg = [
        tr("الاسم: ", "Name: ") + d.get("name"),
        "Email: " + d.get("email"),
        tr("الخدمة: ", "Service: ") + (d.get("service") || "—"),
        String(d.get("message")),
      ].join("\n");
    if (d.get("method") === "email" && email) {
      location.href =
        email[1] +
        "?subject=" +
        encodeURIComponent(tr("استفسار عن مشروع", "Project inquiry")) +
        "&body=" +
        encodeURIComponent(msg);
    } else if (d.get("method") === "wa" && wa) {
      window.open(
        wa[1] + "?text=" + encodeURIComponent(msg),
        "_blank",
        "noopener,noreferrer",
      );
    } else {
      try {
        await navigator.clipboard.writeText(msg);
        note.textContent = tr("تم نسخ رسالتك.", "Inquiry copied.");
      } catch {
        note.textContent = msg;
        note.style.whiteSpace = "pre-wrap";
      }
    }
  };
  const intro = el("div", "contactintro");
  intro.append(
    el("h3", "", tr("خلّينا نتكلم عن فكرتك", "Let's talk about your idea")),
    el(
      "p",
      "",
      tr(
        "اختر وسيلة التواصل المناسبة لك.",
        "Choose the contact method that suits you.",
      ),
    ),
  );
  info.append(intro);
  for (const [label, href] of ways) {
    const box = el("div", "infobox");
    box.append(
      el("b", "", label),
      link(
        label === "Email"
          ? data.email
          : label === "WhatsApp"
            ? data.whatsapp
            : tr("فتح الحساب ↗", "Open profile ↗"),
        href,
        "",
      ),
    );
    if (label === "Email") {
      const copy = el("button", "copy", tr("نسخ البريد", "Copy email"));
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(data.email);
          copy.textContent = tr("تم النسخ", "Copied");
        } catch {
          copy.textContent = data.email;
        }
      };
      box.append(copy);
    }
    info.append(box);
  }
  if (!ways.length) {
    const box = el("div", "infobox");
    box.append(
      el("b", "", tr("وسائل التواصل", "Contact channels")),
      el("span", "", t[lang].empty),
    );
    info.append(box);
  }
  wrap.append(f, info);
  return wrap;
}
function renderFooter(sections, contact) {
  const shell = $("footerShell");
  shell.replaceChildren();
  shell.hidden = data.design?.footer === false;
  const c = el("div", "footerCTA");
  c.append(
    el("p", "", tr("جاهز للبدء؟", "Ready to start?")),
    el(
      "h2",
      "",
      val(data.footer?.title) ||
        tr("خلّينا نبني حاجة مختلفة.", "Let's build something different."),
    ),
    el("p", "", val(data.footer?.subtitle)),
  );
  const actions = el("div", "actions");
  if (contact)
    actions.append(
      link(tr("ابدأ مشروعك ↗", "Start a project ↗"), contact, "btn", false),
    );
  const ways = socials();
  if (ways.length)
    actions.append(link(tr("تواصل معي", "Say hello"), ways[0][1], "btn"));
  if (actions.children.length) c.append(actions);
  const cols = el("div", "footerCols"),
    a = el("div"),
    b = el("div"),
    d = el("div");
  a.append(el("div", "footLogo", "MS."), el("p", "footDesc", val(data.role)));
  const social = el("div", "brandchips");
  for (const [label, href] of ways)
    social.append(link(label, href, "brandchip"));
  a.append(social);
  b.append(el("div", "footTitle", tr("تصفح الموقع", "Browse")));
  const nav = el("div", "footlinks");
  sections.forEach((s, i) => {
    if (s.nav !== false)
      nav.append(link(shortName(s), "#block-" + i, "", false));
  });
  b.append(nav);
  d.append(el("div", "footTitle", tr("تواصل معي", "Get in touch")));
  const contacts = el("div", "footlinks");
  for (const [label, href] of ways)
    contacts.append(
      link(
        label === "Email"
          ? data.email
          : label === "WhatsApp"
            ? data.whatsapp
            : label,
        href,
        "",
      ),
    );
  if (!ways.length) contacts.append(el("span", "", t[lang].empty));
  contacts.append(link(t[lang].back, "#top", "", false));
  d.append(contacts);
  cols.append(a, b, d);
  shell.append(c, cols);
  $("floatContact").hidden = !contact;
  $("floatContact").href = contact || "#top";
  $("floatContact").setAttribute("aria-label", t[lang].contact);
}

function scrollState() {
  if (!$("nav")) return;
  const links = [...$("nav").querySelectorAll("a")];
  document.body.classList.toggle("scrolled", scrollY > 12);
  let active = links[0];
  for (const a of links.slice(1)) {
    const id = a.getAttribute("href").slice(1),
      node = $(id);
    if (node && node.getBoundingClientRect().top < innerHeight * 0.38)
      active = a;
  }
  links.forEach((a) => {
    a.classList.toggle("active", a === active);
    if (a === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  $("floatTop").hidden = scrollY < 500;
}
function heading(s, i) {
  const h = el("div", "sectionhead"),
    a = el("div");
  a.append(el("h2", "", val(s.title) || t[lang][s.type] || ""));
  h.append(a);
  if (val(s.subtitle)) h.append(el("p", "sub", val(s.subtitle)));
  return h;
}
function build(s, i) {
  const section = el("section", "reveal");
  section.id = "block-" + i;
  if (s.id === "process") section.classList.add("process");
  if (s.align === "center" || s.type === "contact" || s.type === "cta")
    section.classList.add("center");
  if (/^#[0-9a-f]{6}$/i.test(s.background || "")) {
    section.style.background = s.background;
    section.classList.add("section-color");
  }
  if (Number(s.padding) > 0)
    section.style.paddingBlock = clamp(s.padding, 20, 180, 80) + "px";
  if (s.type === "contact") section.classList.add("contactsection");
  const box = s.type === "cta" ? el("div", "contactwrap") : section;
  box.append(heading(s, i));
  if (s.type === "work") {
    box.append(workGrid(s));
  } else if (s.type === "tools" || s.type === "clients") {
    box.append(toolGrid(s));
  } else if (s.type === "brands") {
    box.append(brandGrid(s));
  } else if (s.type === "metrics") {
    box.append(metricsGrid(s));
  } else if (s.type === "reviews") {
    box.append(reviewSlider(s));
  } else if (s.type === "services") {
    const g = grid(s.columns);
    (data.services || []).forEach((v, n) => {
      const c = el("article", "tile service tilt"),
        index = el("span", "", String(n + 1).padStart(2, "0"));
      index.append(el("b", "", "↗"));
      const art = el("div", "serviceart s" + ((n % 4) + 1));
      const m = media(v.image, val(v));
      if (m) art.classList.add("has-art");
      art.append(
        m ||
          el(
            "strong",
            "",
            v.art ||
              ["SHOPIFY", "EASY ORDERS", "BRAND / UI", "WEB / DEV"][n % 4],
          ),
      );
      c.append(art, index, el("b", "", val(v)));
      if (val(v.description))
        c.append(el("p", "servicedesc", val(v.description)));
      if (url(v.url)) c.append(link(t[lang].learn, url(v.url), "servicelink"));
      else if (data.whatsapp)
        c.append(
          link(
            tr("اطلب الخدمة ↗", "Discuss service ↗"),
            socials().find((x) => x[0] === "WhatsApp")?.[1] ||
              "mailto:" + data.email,
            "servicelink",
          ),
        );
      g.append(c);
    });
    box.append(g);
  } else if (s.type === "about") {
    const c = el("div", "aboutcontent");
    const portrait = el("div", "aboutportrait"),
      p = media(data.photo, val(data.name));
    portrait.append(p || el("b", "", "MS."));
    const copy = el("div", "aboutcopy");
    copy.append(
      el("div", "identity", val(data.name)),
      el("p", "prose", val(data.about)),
    );
    c.append(portrait, copy);
    box.append(c);
  } else if (s.type === "contact") {
    box.append(contactForm());
  } else if (s.type === "text" || s.type === "cta") {
    const p = el("p", "prose customtext", val(s.body));
    if (s.align === "center" || s.type === "cta") p.style.marginInline = "auto";
    box.append(p);
    if (url(s.url)) {
      const a = el("div", "actions");
      a.append(link(val(s.button) || t[lang].learn, url(s.url), "btn primary"));
      box.append(a);
    }
  } else if (["cards", "gallery", "stats"].includes(s.type)) {
    const g = grid(s.columns);
    for (const item of s.items || []) {
      const c = el("article", s.type === "stats" ? "tile stat" : "tile tilt");
      if (s.type === "stats") {
        c.append(
          el("strong", "", item.value || ""),
          el("span", "", val(item.title)),
        );
      } else {
        const m = media(item.image, val(item.title), "galleryimage");
        if (m) c.append(m);
        const body = el("div", "details");
        if (val(item.title)) body.append(el("h3", "", val(item.title)));
        if (val(item.description))
          body.append(el("p", "", val(item.description)));
        if (url(item.url)) body.append(link(t[lang].learn, url(item.url), ""));
        if (body.children.length) c.append(body);
      }
      g.append(c);
    }
    box.append(g);
  }
  if (box !== section) section.append(box);
  return section;
}
function animateCounters() {
  if (
    navigator.connection?.saveData || data.design?.motion === false ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  )
    return;
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if(e.target.id==="strip"){
          e.target.classList.toggle("in-view",e.isIntersecting);
          return;
        }
        if (!e.isIntersecting) return;
        observer.unobserve(e.target);
        if(!e.target.hasAttribute("data-count")){
          e.target.classList.add("enter");
          return;
        }
        const n = Number(e.target.dataset.count) || 0,
          start = performance.now();
        function step(t) {
          if (!e.target.isConnected) return;
          const f = Math.min(1, (t - start) / 650);
          e.target.textContent = String(
            Math.round(n * (1 - Math.pow(1 - f, 3))),
          );
          if (f < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }),
    { threshold: 0.4 },
  );
  document.querySelectorAll("#strip, .sectionhead, [data-count]").forEach((n) => observer.observe(n));
}
function animation() {
  observer?.disconnect();
  animateCounters();
}
function render() {
  if (!data) return;
  if (
    !languageSaved &&
    (data.design?.defaultLanguage === "ar" ||
      data.design?.defaultLanguage === "en")
  )
    lang = data.design.defaultLanguage;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("lang").textContent = lang === "ar" ? "EN" : "عربي";
  for (const key of ["role", "bio"]) $(key).textContent = val(data[key]);
  $("heroName").textContent = val(data.name);
  $("headline").textContent = val(data.design?.heroLeft) || val(data.headline);
  const right = val(data.design?.heroRight) || val(data.headline),
    split = right.split(" ");
  $("heroRight").replaceChildren();
  if (split.length > 2) {
    const n = Math.max(1, Math.floor(split.length * 0.58));
    $("heroRight").append(
      document.createTextNode(split.slice(0, n).join(" ") + " "),
      el("span", "em", split.slice(n).join(" ")),
    );
  } else $("heroRight").textContent = right;
  $("heroExtra").textContent = val(data.design?.heroExtra);
  const logo = media(data.logo, "MS");
  $("logo").replaceChildren(logo || document.createTextNode("MS"));
  const cv = url(data.cv);
  $("cv").hidden = !cv;
  if (cv) {
    $("cv").href = cv;
    $("cv").textContent = lang === "ar" ? "↓ السيرة الذاتية" : "↓ Download CV";
  }
  $("socialrail").replaceChildren();
  const icons = {
    Email: "✉",
    WhatsApp: "WA",
    Instagram: "IG",
    Facebook: "f",
    LinkedIn: "in",
    Behance: "Bē",
    TikTok: "♪",
  };
  for (const [label, href] of socials()) {
    const a = link(icons[label] || label, href, "");
    a.setAttribute("aria-label", label);
    a.title = label;
    $("socialrail").append(a);
  }
  $("socialrail").hidden = !$("socialrail").children.length;
  $("brand").textContent = val(data.name);
  document.title = val(data.name) + " — " + val(data.role);
  $("copyright").textContent =
    "© " + new Date().getFullYear() + " " + val(data.name);
  $("backtop").textContent = t[lang].back;
  const photo = img(data.photo);
  $("heroMark").hidden = !!photo;
  $("photo").hidden = !photo;
  if (photo) {
    $("photo").fetchPriority = "high";
    $("photo").decoding = "async";
    $("photo").onerror = () => {
      $("photo").hidden = true;
      $("heroMark").hidden = false;
    };
    if (photo === "./assets/portrait-900.webp")
      $("photo").srcset =
        "./assets/portrait-480.webp 480w, ./assets/portrait-900.webp 900w";
    else $("photo").removeAttribute("srcset");
    $("photo").src = photo;
    $("photo").alt = val(data.name);
  } else $("photo").removeAttribute("src");
  $("nav").replaceChildren();
  $("nav").append(
    link(lang === "ar" ? "الرئيسية" : "Home", "#top", "active", false),
  );
  $("sections").replaceChildren();
  $("heroActions").replaceChildren();
  const sections = (data.sections || []).filter(
    (s) =>
      s.enabled !== false &&
      (!["clients", "reviews"].includes(s.type) || (s.items || []).length),
  );
  let work = "",
    contact = "";
  sections.forEach((s, i) => {
    const node = build(s, i);
    $("sections").append(node);
    if (s.nav !== false)
      $("nav").append(link(shortName(s), "#" + node.id, "", false));
    if (s.type === "work" && !work) work = "#" + node.id;
    if (s.type === "contact" && !contact) contact = "#" + node.id;
  });
  if (work)
    $("heroActions").append(link(t[lang].see, work, "btn primary", false));
  else if (sections.length)
    $("heroActions").append(
      link(t[lang].browse, "#block-0", "btn primary", false),
    );
  if (contact)
    $("heroActions").append(
      link(
        t[lang].talk,
        socials().find((x) => x[0] === "WhatsApp")?.[1] || contact,
        "btn",
        false,
      ),
    );
  $("marquee").replaceChildren();
  const words = (
    data.design?.ribbon ||
    "SHOPIFY • EASY ORDERS • DESIGN SYSTEMS • DIGITAL COMMERCE • HTML / CSS / JS • CREATIVE DEVELOPMENT"
  )
    .split("•")
    .map((x) => x.trim())
    .filter(Boolean);
  for (let k = 0; k < 2; k++)
    for (const w of words) {
      const s = el("span", "", w + "  ");
      s.append(el("b", "", "✦"));
      $("marquee").append(s);
    }

  renderFooter(sections, contact);
  theme();
  closeMenu();
  menu.textContent = tr("القائمة", "Menu");
  $("skipContent").textContent = tr("انتقل للمحتوى", "Skip to content");
  $("heroScroll").setAttribute(
    "aria-label",
    tr("القسم التالي", "Next section"),
  );
  $("heroScroll").href = sections.length ? "#block-0" : "#top";
  document.body.classList.add("ready");
  animation();
  scrollState();
  $("status").hidden = true;
  finishIntro();
}
$("themeToggle").onclick = () => {
  dark = !dark;
  try {
    localStorage.setItem("portfolio-dark", String(dark));
  } catch {}
  if (data) theme();
};
$("lang").onclick = () => {
  const form = document.querySelector(".contactform");
  const draft = form ? new FormData(form) : null;
  const serviceIndex = form?.elements.service.selectedIndex;
  lang = lang === "ar" ? "en" : "ar";
  languageSaved = true;
  try {
    localStorage.setItem("portfolio-lang", lang);
  } catch {}
  render();
  const updated = document.querySelector(".contactform");
  if (updated && draft) {
    for (const key of ["name", "email", "message", "method"])
      updated.elements[key].value = draft.get(key) || "";
    updated.elements.service.selectedIndex = serviceIndex;
  }
};
$("floatTop").onclick = () =>
  window.scrollTo({
    top: 0,
    behavior: data?.design?.motion === false ? "auto" : "smooth",
  });
let scrollFrame = 0,
  lastNav = 0;
window.addEventListener(
  "scroll",
  () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const now = performance.now();
      if (now - lastNav > 100) {
        scrollState();
        lastNav = now;
      }
      const d = document.documentElement;
      $("progress").style.transform =
        "scaleX(" +
        Math.max(
          0,
          Math.min(1, d.scrollTop / (d.scrollHeight - d.clientHeight || 1)),
        ) +
        ")";
    });
  },
  { passive: true },
);
const preview =
  new URLSearchParams(location.search).get("preview") === "1" &&
  window.parent !== window;
let received = false;
let introStarted = false;
function finishIntro() {
  const intro = $("loader");
  if (introStarted || !data) return;
  introStarted = true;
  const settings = data.design || {};
  const duration = Math.min(
    matchMedia("(max-width:720px)").matches ? 850 : 4000,
    clamp(settings.introDuration, 0, 4, 2) * 1000,
  );
  if (
    preview || navigator.connection?.saveData ||
    !duration ||
    !settings.introEnabled ||
    settings.motion === false ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  try {
    if (sessionStorage.getItem("ms-intro")) return;
    sessionStorage.setItem("ms-intro", "1");
  } catch {
    return;
  }
  if(matchMedia("(max-width: 720px), (pointer: coarse)").matches){
    $("heroName").classList.add("name-enter");
    return;
  }
  const close = () => {
    intro.hidden = true;
  };
  $("skip").textContent = tr("تخطَّ", "Skip");
  $("skip").onclick = close;
  intro.style.animationDuration = duration + "ms";
  intro.hidden = false;
  setTimeout(close, duration);
}
const menu = $("menu");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  $("nav").classList.remove("open");
}
menu.onclick = () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  $("nav").classList.toggle("open", open);
};
$("nav").addEventListener("click", closeMenu);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".header")) closeMenu();
});
matchMedia("(max-width:720px)").addEventListener("change", closeMenu);
$("projectModal").addEventListener("click", (e) => {
  if (e.target === $("projectModal")) $("projectModal").close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("visibilitychange", () =>
  document.body.classList.toggle("idle", document.hidden),
);
if (window.IntersectionObserver)
  new IntersectionObserver(([entry]) =>
    document.body.classList.toggle("away", !entry.isIntersecting),
  ).observe($("hero"));
if (preview)
  window.addEventListener("message", (e) => {
    if (
      e.origin !== location.origin ||
      e.source !== window.parent ||
      e.data?.type !== "portfolio-preview" ||
      !e.data.content?.name
    )
      return;
    received = true;
    data = e.data.content;
    render();
  });
async function loadContent() {
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), 4500);
  return fetch("./content.json", {
    cache: "no-cache",
    signal: controller.signal,
  })
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .then((d) => {
      if (!received) {
        if (!d?.name || !Array.isArray(d.sections)) throw Error();
        data = d;
        render();
      }
    })
    .catch(() => {
      if (received) return;
      const retry = el("button", "retry", "إعادة المحاولة / Retry");
      retry.onclick = () => {
        retry.disabled = true;
        loadContent();
      };
      $("status").replaceChildren(
        document.createTextNode(
          "تعذّر تحميل كل الأقسام. / Some sections could not load. ",
        ),
        retry,
      );
      $("status").hidden = false;
    })
    .finally(() => clearTimeout(deadline));
}
loadContent();
