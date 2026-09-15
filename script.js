const TEMPLATES = {
  fun: [
    { id: "spark", name: "Spark", blurb: "Warm cards, playful chips", swatch: "linear-gradient(135deg,#fed7aa,#fb923c)" },
    { id: "bold", name: "Night type", blurb: "Big headlines on dark", swatch: "linear-gradient(135deg,#111827,#34d399)" },
    { id: "neon", name: "Neon", blurb: "Glow tiles, extra fun", swatch: "linear-gradient(135deg,#3b0764,#67e8f9)" },
    { id: "gallery", name: "Studio", blurb: "Editorial, project-first", swatch: "linear-gradient(135deg,#fafaf9,#1c1917)" },
    { id: "terminal", name: "Terminal", blurb: "Console green on black", swatch: "linear-gradient(135deg,#020617,#22c55e)" },
    { id: "pastel", name: "Pastel", blurb: "Soft rounded, gentle color", swatch: "linear-gradient(135deg,#fbcfe8,#bfdbfe)" },
    { id: "bauhaus", name: "Bauhaus", blurb: "Bold shapes, primary colors", swatch: "linear-gradient(135deg,#ef4444,#2563eb)" },
    { id: "pop", name: "Pop", blurb: "Loud blocks, punchy type", swatch: "linear-gradient(135deg,#fde047,#f43f5e)" },
  ],
  simple: [
    { id: "classic", name: "Classic", blurb: "One column, traditional", swatch: "linear-gradient(135deg,#fff,#111)" },
    { id: "split", name: "Split", blurb: "Sidebar + body", swatch: "linear-gradient(90deg,#f4f4f5 40%,#fff 40%)" },
    { id: "compact", name: "Compact", blurb: "Dense, one-page feel", swatch: "linear-gradient(135deg,#e4e4e7,#fff)" },
    { id: "timeline", name: "Timeline", blurb: "Vertical history with dots", swatch: "linear-gradient(90deg,#0ea5e9 3px,#fff 3px)" },
    { id: "modern", name: "Modern", blurb: "Accent header, sans-serif", swatch: "linear-gradient(180deg,#0f172a 38%,#fff 38%)" },
    { id: "elegant", name: "Elegant", blurb: "Centered serif, refined", swatch: "linear-gradient(135deg,#fefce8,#a16207)" }
  ]
};

const SAMPLE = {
  fullName: "Maya Chen",
  headline: "Product designer",
  bio: "I design tools people actually want to use — research, interfaces, and the messy middle. Previously at Notion. Always drawing on trains.",
  photo: "",
  email: "maya@example.com",
  phone: "+1 (415) 555-0199",
  location: "Brooklyn, NY",
  linkedin: "https://linkedin.com/in/mayachen",
  github: "https://github.com/mayachen",
  website: "https://mayachen.design",
  other: "",
  skills: [
    { name: "Figma", level: 90 },
    { name: "User research", level: 85 },
    { name: "Prototyping", level: 80 },
    { name: "Design systems", level: 75 }
  ],
  projects: [
    {
      title: "Trail — trip planner",
      desc: "A collaborative itinerary app for groups who never agree on dinner.",
      link: "https://example.com/trail"
    },
    {
      title: "Palette kit",
      desc: "Open-source color tokens used by three product teams.",
      link: ""
    }
  ],
  experience: [
    {
      company: "Notion",
      role: "Product designer",
      start: "2022",
      end: "2025",
      desc: "Shipped onboarding and templates used by millions of workspaces."
    },
    {
      company: "Freelance",
      role: "Designer",
      start: "2020",
      end: "2022",
      desc: "Brand and product work for early-stage startups."
    }
  ],
  education: [
    { school: "RISD", degree: "BFA Graphic Design", start: "2016", end: "2020" }
  ]
};

const state = {
  mode: "fun",
  template: "spark"
};

const $ = (id) => document.getElementById(id);

function esc(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : String(str);
  return d.innerHTML;
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Downscale + re-encode an image so uploads stay small enough to store
// in localStorage and embed in the exported HTML.
async function compressImage(file, maxSide = 1280, quality = 0.82) {
  const dataUrl = await readAsDataUrl(file);
  if (!file.type.startsWith("image/")) return dataUrl;
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode failed"));
      el.src = dataUrl;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(img, 0, 0, w, h);
    // PNGs with transparency keep PNG; everything else becomes compact JPEG.
    const outType = file.type === "image/png" || file.type === "image/gif" ? "image/png" : "image/jpeg";
    return canvas.toDataURL(outType, quality);
  } catch (_) {
    return dataUrl;
  }
}

function skillRow(skill = { name: "", level: 70 }) {
  const el = document.createElement("div");
  el.className = "entry skill-row";
  el.innerHTML = `
    <input class="skill-name" placeholder="Skill" value="${esc(skill.name)}" />
    <input class="skill-level" type="number" min="1" max="100" placeholder="70" value="${esc(skill.level)}" title="How strong (1–100)" />
    <button type="button" class="btn-x" aria-label="Remove skill">✕</button>
  `;
  el.querySelector(".btn-x").addEventListener("click", () => { el.remove(); render(); save(); });
  el.querySelectorAll("input").forEach((i) => i.addEventListener("input", onFormChange));
  return el;
}

function projectRow(p = { title: "", desc: "", link: "", image: "", file: "" }) {
  const el = document.createElement("div");
  el.className = "entry";
  el.dataset.image = p.image || "";
  el.dataset.file = p.file || "";
  el.innerHTML = `
    <div class="entry-top"><span>project</span><button type="button" class="btn-x" aria-label="Remove">✕</button></div>
    <img class="work-thumb" alt="" ${p.image ? "" : "hidden"} />
    <input class="project-title" placeholder="Name" value="${esc(p.title || "")}" />
    <textarea class="project-desc" rows="2" placeholder="What it is">${esc(p.desc || "")}</textarea>
    <input class="project-link" placeholder="Link (optional)" value="${esc(p.link || "")}" />
    <div class="work-thumb-row">
      <input class="project-image-file sr-only" type="file" accept="image/*" />
      <button type="button" class="btn btn-ghost js-add-shot">Add image</button>
      <button type="button" class="btn btn-ghost js-clear-shot" ${p.image ? "" : "hidden"}>Remove image</button>
    </div>
  `;
  const thumb = el.querySelector(".work-thumb");
  if (p.image) thumb.src = p.image;
  el.querySelector(".btn-x").addEventListener("click", () => { el.remove(); render(); save(); });
  el.querySelector(".js-add-shot").addEventListener("click", () => el.querySelector(".project-image-file").click());
  el.querySelector(".project-image-file").addEventListener("change", async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const image = await compressImage(file);
    el.dataset.image = image;
    thumb.src = image;
    thumb.hidden = false;
    el.querySelector(".js-clear-shot").hidden = false;
    onFormChange();
  });
  el.querySelector(".js-clear-shot").addEventListener("click", () => {
    el.dataset.image = "";
    thumb.removeAttribute("src");
    thumb.hidden = true;
    el.querySelector(".js-clear-shot").hidden = true;
    onFormChange();
  });
  el.querySelectorAll("input, textarea").forEach((i) => {
    if (i.type !== "file") i.addEventListener("input", onFormChange);
  });
  return el;
}

function expRow(e = { company: "", role: "", start: "", end: "", desc: "" }) {
  const el = document.createElement("div");
  el.className = "entry";
  el.innerHTML = `
    <div class="entry-top"><span>role</span><button type="button" class="btn-x" aria-label="Remove">✕</button></div>
    <input class="exp-company" placeholder="Company" value="${esc(e.company)}" />
    <input class="exp-role" placeholder="Title" value="${esc(e.role)}" />
    <div class="mini-2">
      <input class="exp-start" placeholder="Start" value="${esc(e.start)}" />
      <input class="exp-end" placeholder="End / Present" value="${esc(e.end)}" />
    </div>
    <textarea class="exp-desc" rows="2" placeholder="What you did">${esc(e.desc)}</textarea>
  `;
  el.querySelector(".btn-x").addEventListener("click", () => { el.remove(); render(); save(); });
  el.querySelectorAll("input, textarea").forEach((i) => i.addEventListener("input", onFormChange));
  return el;
}

function eduRow(e = { school: "", degree: "", start: "", end: "" }) {
  const el = document.createElement("div");
  el.className = "entry";
  el.innerHTML = `
    <div class="entry-top"><span>school</span><button type="button" class="btn-x" aria-label="Remove">✕</button></div>
    <input class="edu-school" placeholder="School" value="${esc(e.school)}" />
    <input class="edu-degree" placeholder="Degree / focus" value="${esc(e.degree)}" />
    <div class="mini-2">
      <input class="edu-start" placeholder="Start" value="${esc(e.start)}" />
      <input class="edu-end" placeholder="End" value="${esc(e.end)}" />
    </div>
  `;
  el.querySelector(".btn-x").addEventListener("click", () => { el.remove(); render(); save(); });
  el.querySelectorAll("input").forEach((i) => i.addEventListener("input", onFormChange));
  return el;
}

function readForm() {
  const skills = [...document.querySelectorAll("#skills-list .entry")].map((row) => ({
    name: row.querySelector(".skill-name").value.trim(),
    level: Math.min(100, Math.max(1, Number(row.querySelector(".skill-level").value) || 70))
  })).filter((s) => s.name);
  const projects = [...document.querySelectorAll("#projects-list .entry")].map((row) => ({
    title: row.querySelector(".project-title").value.trim(),
    desc: row.querySelector(".project-desc").value.trim(),
    link: row.querySelector(".project-link").value.trim(),
    image: row.dataset.image || "",
    file: row.dataset.file || ""
  })).filter((p) => p.title || p.image);
  const experience = [...document.querySelectorAll("#experience-list .entry")].map((row) => ({
    company: row.querySelector(".exp-company").value.trim(),
    role: row.querySelector(".exp-role").value.trim(),
    start: row.querySelector(".exp-start").value.trim(),
    end: row.querySelector(".exp-end").value.trim(),
    desc: row.querySelector(".exp-desc").value.trim()
  })).filter((e) => e.company || e.role);
  const education = [...document.querySelectorAll("#education-list .entry")].map((row) => ({
    school: row.querySelector(".edu-school").value.trim(),
    degree: row.querySelector(".edu-degree").value.trim(),
    start: row.querySelector(".edu-start").value.trim(),
    end: row.querySelector(".edu-end").value.trim()
  })).filter((e) => e.school);
  return {
    fullName: $("fullName").value.trim(),
    headline: $("headline").value.trim(),
    bio: $("bio").value.trim(),
    photo: $("photo").value.trim(),
    email: $("email").value.trim(),
    phone: $("phone").value.trim(),
    location: $("location").value.trim(),
    linkedin: $("linkedin").value.trim(),
    github: $("github").value.trim(),
    website: $("website").value.trim(),
    other: $("other").value.trim(),
    skills, projects, experience, education
  };
}

function avatarUrl(data) {
  if (data.photo) return data.photo;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(data.fullName || "You")}&background=ea580c&color=fff&size=200`;
}

function metaLine(data) {
  const bits = [];
  if (data.email) bits.push(`<a href="mailto:${esc(data.email)}">${esc(data.email)}</a>`);
  if (data.phone) bits.push(esc(data.phone));
  if (data.location) bits.push(esc(data.location));
  return bits.join(" · ");
}

function socials(data) {
  const items = [
    [data.linkedin, "in"],
    [data.github, "gh"],
    [data.website, "www"],
    [data.other, "link"]
  ].filter(([url]) => url);
  return items.map(([url, label]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`).join("");
}

function dates(a, b) {
  if (!a && !b) return "";
  return `${esc(a)}${a && b ? " — " : ""}${esc(b)}`;
}

function workImg(p) {
  return p.image ? `<img class="work-img" src="${esc(p.image)}" alt="${esc(p.title || "Project")}" />` : "";
}

function buildSpark(d) {
  const skills = d.skills.map((s) => `
    <span class="chip">${esc(s.name)}<span class="bar"><i style="width:${s.level}%"></i></span></span>`).join("");
  const projects = d.projects.map((p) => `
    <div class="card">${workImg(p)}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">See it →</a>` : ""}</div>`).join("");
  const exp = d.experience.map((e) => `
    <div class="card"><h3>${esc(e.role)} · ${esc(e.company)}</h3>
    <div class="when">${dates(e.start, e.end)}</div><p>${esc(e.desc)}</p></div>`).join("");
  const edu = d.education.map((e) => `
    <div class="card"><h3>${esc(e.school)}</h3><p>${esc(e.degree)}</p>
    <div class="when">${dates(e.start, e.end)}</div></div>`).join("");
  return `<article class="doc doc-spark">
    <div class="hero-block">
      <img class="avatar" src="${esc(avatarUrl(d))}" alt="" />
      <h1>${esc(d.fullName)}</h1>
      ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
      ${d.bio ? `<h2>Summary</h2><p class="bio">${esc(d.bio)}</p>` : ""}
      ${metaLine(d) ? `<div class="meta">${metaLine(d)}</div>` : ""}
      ${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}
    </div>
    ${exp ? `<h2>Experience</h2><div class="cards">${exp}</div>` : ""}
    ${projects ? `<h2>Things I made</h2><div class="cards">${projects}</div>` : ""}
    ${edu ? `<h2>School</h2><div class="cards">${edu}</div>` : ""}
    ${skills ? `<h2>Skills</h2><div>${skills}</div>` : ""}
  </article>`;
}

function buildBold(d) {
  const projectsLeft = d.projects.length ? `<h2>Projects</h2>${d.projects.map((p) => `<div class="item">${workImg(p)}<h3>${esc(p.title)}</h3><p class="muted">${esc(p.desc)}</p>
      ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Open</a>` : ""}</div>`).join("")}` : "";
  const left = `
    ${d.bio ? `<h2>Summary</h2><p class="muted">${esc(d.bio)}</p>` : ""}
    ${d.experience.length ? `<h2>Experience</h2>${d.experience.map((e) => `<div class="item"><h3>${esc(e.role)}</h3><p>${esc(e.company)} · ${dates(e.start, e.end)}</p><p class="muted">${esc(e.desc)}</p></div>`).join("")}` : ""}
    ${projectsLeft}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<div class="item"><h3>${esc(e.school)}</h3><p class="muted">${esc(e.degree)} · ${dates(e.start, e.end)}</p></div>`).join("")}` : ""}
  `;
  const right = `
    ${metaLine(d) ? `<p class="muted">${metaLine(d)}</p>` : ""}
    ${socials(d) ? `<div class="socials" style="margin:10px 0">${socials(d)}</div>` : ""}
    ${d.skills.length ? `<h2>Skills</h2><div class="tags">${d.skills.map((s) => `<span>${esc(s.name)}</span>`).join("")}</div>` : ""}
  `;
  return `<article class="doc doc-bold">
       <p class="kicker">portfolio</p>
       <h1>${esc(d.fullName)}</h1>
       ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
       <div class="split">
         <div>${left}</div>
         <div>${right}</div>
       </div>
    </article>`;
}

function buildNeon(d) {
  const tiles = [];
  d.experience.forEach((e) => tiles.push(`<div class="tile"><h2>Work</h2><h3>${esc(e.role)}</h3><p>${esc(e.company)} · ${dates(e.start, e.end)}</p><p>${esc(e.desc)}</p></div>`));
  d.projects.forEach((p) => tiles.push(`<div class="tile"><h2>Project</h2>${workImg(p)}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Launch</a>` : ""}</div>`));
  d.education.forEach((e) => tiles.push(`<div class="tile"><h2>School</h2><p><strong>${esc(e.school)}</strong><br>${esc(e.degree)}</p></div>`));
  if (d.skills.length) tiles.push(`<div class="tile"><h2>Skills</h2><div class="pills">${d.skills.map((s) => `<span>${esc(s.name)}</span>`).join("")}</div></div>`);
  return `<article class="doc doc-neon">
    <h1>${esc(d.fullName)}</h1>
    ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
    ${d.bio ? `<p>${esc(d.bio)}</p>` : ""}
    <p style="margin:12px 0;font-size:0.9rem">${metaLine(d)} ${socials(d)}</p>
    <div class="grid" style="margin-top:20px">${tiles.join("")}</div>
  </article>`;
}

function buildGallery(d) {
  const projects = d.projects.length ? `<h2>Selected work</h2><div class="projects">${d.projects.map((p) => `
    <div class="proj">${workImg(p)}<h3>${esc(p.title)}</h3><p class="sans">${esc(p.desc)}</p>
    ${p.link ? `<p class="sans"><a href="${esc(p.link)}" target="_blank" rel="noopener">View</a></p>` : ""}</div>`).join("")}</div>` : "";
  return `<article class="doc doc-gallery">
    <header>
      <div>
        <h1>${esc(d.fullName)}</h1>
        ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
      </div>
      ${metaLine(d) ? `<p class="sans">${metaLine(d)}</p>` : ""}
    </header>
    ${d.bio ? `<h2>Summary</h2><p class="sans">${esc(d.bio)}</p>` : ""}
    ${d.experience.length ? `<h2>Experience</h2>${d.experience.map((e) => `<p><strong>${esc(e.role)}</strong>, ${esc(e.company)} — ${dates(e.start, e.end)}<br><span class="sans">${esc(e.desc)}</span></p>`).join("")}` : ""}
    ${projects ? `<h2>Selected work</h2><div class="projects">${projects}</div>` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p>${esc(e.school)} — ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><p class="sans">${d.skills.map((s) => s.name).join(" · ")}</p>` : ""}
  </article>`;
}

function buildClassic(d) {
  return `<article class="doc doc-classic">
    <h1>${esc(d.fullName)}</h1>
    ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
    ${metaLine(d) ? `<p class="line">${metaLine(d)}</p>` : ""}
    ${d.bio ? `<h2>Summary</h2><p>${esc(d.bio)}</p>` : ""}
    ${d.experience.length ? `<h2>Experience</h2>${d.experience.map((e) => `
      <div class="job"><strong>${esc(e.role)}, ${esc(e.company)}</strong><span>${dates(e.start, e.end)}</span>
      <p>${esc(e.desc)}</p></div>`).join("")}` : ""}
    ${d.projects.length ? `<h2>Projects</h2>${d.projects.map((p) => `
      <div class="job">${workImg(p)}<strong>${esc(p.title)}</strong><span></span><p>${esc(p.desc)}${p.link ? ` — <a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link)}</a>` : ""}</p></div>`).join("")}` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `
      <div class="job"><strong>${esc(e.school)}</strong><span>${dates(e.start, e.end)}</span><p>${esc(e.degree)}</p></div>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><div class="skills">${d.skills.map((s) => `<span>${esc(s.name)}</span>`).join("")}</div>` : ""}
  </article>`;
}

function buildSplit(d) {
  return `<article class="doc doc-split">
       <aside class="side">
         <h1>${esc(d.fullName)}</h1>
         ${d.headline ? `<p>${esc(d.headline)}</p>` : ""}
         ${metaLine(d) ? `<h2>Contact</h2><p>${metaLine(d).replace(/ · /g, "<br>")}</p>` : ""}
       </aside>
       <div class="main">
         ${d.bio ? `<h2>Summary</h2><p>${esc(d.bio)}</p>` : ""}
         ${d.experience.length ? `<h2>Experience</h2>${d.experience.map((e) => `<div class="item"><strong>${esc(e.role)}</strong> — ${esc(e.company)}
           <div class="when">${dates(e.start, e.end)}</div><p>${esc(e.desc)}</p></div>`).join("")}` : ""}
         ${d.projects.length ? `<h2>Projects</h2>${d.projects.map((p) => `<div class="item">${workImg(p)}<strong>${esc(p.title)}</strong><p>${esc(p.desc)}</p></div>`).join("")}` : ""}
         ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p><strong>${esc(e.school)}</strong><br>${esc(e.degree)}<br>${dates(e.start, e.end)}</p>`).join("")}` : ""}
         ${d.skills.length ? `<h2>Skills</h2>${d.skills.map((s) => `<p>${esc(s.name)}</p>`).join("")}` : ""}
       </div>
    </article>`;
}

function buildCompact(d) {
  return `<article class="doc doc-compact">
    <div class="head">
      <div><h1>${esc(d.fullName)}</h1>${d.headline ? `<p>${esc(d.headline)}</p>` : ""}</div>
      ${metaLine(d) ? `<p>${metaLine(d)}</p>` : ""}
    </div>
    ${d.bio ? `<h2>Summary</h2><p>${esc(d.bio)}</p>` : ""}
    ${d.experience.length ? `<h2>Experience</h2>${d.experience.map((e) => `<div class="item row"><div><strong>${esc(e.role)}</strong>, ${esc(e.company)} — ${esc(e.desc)}</div><span>${dates(e.start, e.end)}</span></div>`).join("")}` : ""}
    ${d.projects.length ? `<h2>Projects</h2>${d.projects.map((p) => `<div>${workImg(p)}<p><strong>${esc(p.title)}</strong> — ${esc(p.desc)}</p></div>`).join("")}` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p>${esc(e.school)}, ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><p>${d.skills.map((s) => esc(s.name)).join(" · ")}</p>` : ""}
  </article>`;
}

function buildTerminal(d) {
  const lines = [];
  // Personal info
  if (d.fullName || d.headline) lines.push(`<p class="cmd">$ whoami</p><p class="out">${esc(d.fullName)}${d.headline ? ` — ${esc(d.headline)}` : ""}</p>`);
  if (metaLine(d) || socials(d)) lines.push(`<p class="cmd">$ contact</p><p class="out">${metaLine(d)} ${socials(d)}</p>`);
  // Summary
  if (d.bio) lines.push(`<p class="cmd">$ cat about.txt</p><p class="out">${esc(d.bio)}</p>`);
  // Experience
  if (d.experience.length) lines.push(`<p class="cmd">$ cat experience.log</p>${d.experience.map((e) => `<p class="out">[${dates(e.start, e.end)}] ${esc(e.role)} @ ${esc(e.company)} — ${esc(e.desc)}</p>`).join("")}`);
  // Projects
  if (d.projects.length) lines.push(`<p class="cmd">$ ls projects/</p>${d.projects.map((p) => `<div class="file">${workImg(p)}<p class="out">${esc(p.title)} — ${esc(p.desc)}${p.link ? ` <a href="${esc(p.link)}" target="_blank" rel="noopener">[link]</a>` : ""}</p></div>`).join("")}`);
  // Education
  if (d.education.length) lines.push(`<p class="cmd">$ cat education.log</p>${d.education.map((e) => `<p class="out">${esc(e.school)} — ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}`);
  // Skills
  if (d.skills.length) lines.push(`<p class="cmd">$ ls skills/</p><p class="out">${d.skills.map((s) => esc(s.name)).join("  ")}</p>`);
  return `<article class="doc doc-terminal">
    <div class="term-bar"><span></span><span></span><span></span><em>${esc((d.fullName || "user").toLowerCase().replace(/\s+/g, "-"))}@craftfolio</em></div>
    <div class="term-body">${lines.join("")}<p class="out">$ <span class="cursor">&#9608;</span></p></div>
 </article>`;
}

function buildPastel(d) {
  const skills = d.skills.map((s) => `<span class="chip">${esc(s.name)}</span>`).join("");
  const projects = d.projects.map((p) => `
    <div class="card">${workImg(p)}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">take a look</a>` : ""}</div>`).join("");
  const exp = d.experience.map((e) => `
    <div class="card"><h3>${esc(e.role)}</h3><p class="when">${esc(e.company)}${e.company ? " · " : ""}${dates(e.start, e.end)}</p><p>${esc(e.desc)}</p></div>`).join("");
  return `<article class="doc doc-pastel">
    <div class="blob b1"></div><div class="blob b2"></div>
    <header>
      <img class="avatar" src="${esc(avatarUrl(d))}" alt="" />
      <div><h1>${esc(d.fullName)}</h1>${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}</div>
    </header>
    ${d.bio ? `<h2>Summary</h2><p class="bio">${esc(d.bio)}</p>` : ""}
    ${metaLine(d) ? `<p class="meta">${metaLine(d)}</p>` : ""}${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}
    ${d.experience.length ? `<h2>Experience</h2><div class="cards">${exp}</div>` : ""}
    ${d.projects.length ? `<h2>Projects</h2><div class="cards">${projects}</div>` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p>${esc(e.school)} — ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><div>${skills}</div>` : ""}
 </article>`;
}

function buildBauhaus(d) {
  const skills = d.skills.map((s) => `<span class="block">${esc(s.name)}</span>`).join("");
  const projects = d.projects.map((p, i) => `
    <div class="tile c${(i % 3) + 1}">${workImg(p)}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">view</a>` : ""}</div>`).join("");
  const exp = d.experience.map((e) => `
    <div class="row"><div><strong>${esc(e.role)}</strong><span class="co">${esc(e.company)}</span></div>
    <span class="when">${dates(e.start, e.end)}</span><p>${esc(e.desc)}</p></div>`).join("");
  return `<article class="doc doc-bauhaus">
    <div class="shape circle"></div><div class="shape square"></div><div class="shape tri"></div>
    <h1>${esc(d.fullName)}</h1>
    ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
    ${d.bio ? `<h2>Summary</h2><p class="bio">${esc(d.bio)}</p>` : ""}
    ${metaLine(d) ? `<p class="meta">${metaLine(d)}</p>` : ""}${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}
    ${d.experience.length ? `<h2>Experience</h2><div class="rows">${exp}</div>` : ""}
    ${d.projects.length ? `<h2>Work</h2><div class="grid">${projects}</div>` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p>${esc(e.school)} — ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><div class="blocks">${skills}</div>` : ""}
 </article>`;
}

function buildPop(d) {
  const skills = d.skills.map((s) => `<span class="pop-chip">${esc(s.name)}</span>`).join("");
  const projects = d.projects.map((p, i) => `
    <div class="pop-card c${(i % 2) + 1}">${workImg(p)}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">open</a>` : ""}</div>`).join("");
  const exp = d.experience.map((e) => `
    <div class="pop-row"><h3>${esc(e.role)} · ${esc(e.company)}</h3><span>${dates(e.start, e.end)}</span><p>${esc(e.desc)}</p></div>`).join("");
  return `<article class="doc doc-pop">
    <header>
      <h1>${esc(d.fullName)}</h1>
      ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
    </header>
    ${d.bio ? `<h2>Summary</h2><p class="bio">${esc(d.bio)}</p>` : ""}
    ${metaLine(d) ? `<p class="meta">${metaLine(d)}</p>` : ""}${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}
    ${d.experience.length ? `<h2>Experience</h2><div class="pop-rows">${exp}</div>` : ""}
    ${d.projects.length ? `<h2>Projects</h2><div class="pop-grid">${projects}</div>` : ""}
    ${d.education.length ? `<h2>Education</h2>${d.education.map((e) => `<p>${esc(e.school)} — ${esc(e.degree)} (${dates(e.start, e.end)})</p>`).join("")}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><div class="chips">${skills}</div>` : ""}
 </article>`;
}

function buildTimeline(d) {
  const stage = (title, items) => items.length ? `<div class="stage"><h2>${title}</h2><div class="track">${items.join("")}</div></div>` : "";
  const exp = d.experience.map((e) => `<div class="node"><span class="dot"></span><strong>${esc(e.role)}</strong> — ${esc(e.company)}
    <div class="when">${dates(e.start, e.end)}</div><p>${esc(e.desc)}</p></div>`);
  const edu = d.education.map((e) => `<div class="node"><span class="dot"></span><strong>${esc(e.school)}</strong>
    <div class="when">${dates(e.start, e.end)}</div><p>${esc(e.degree)}</p></div>`);
  const proj = d.projects.map((p) => `<div class="node"><span class="dot"></span><strong>${esc(p.title)}</strong>
    <p>${esc(p.desc)}${p.link ? ` — <a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link)}</a>` : ""}</p></div>`);
  return `<article class="doc doc-timeline">
    <h1>${esc(d.fullName)}</h1>
    ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
    ${metaLine(d) ? `<p class="line">${metaLine(d)}</p>` : ""}
    ${d.bio ? `<h2>Summary</h2><p>${esc(d.bio)}</p>` : ""}
    ${stage("Experience", exp)}
    ${stage("Projects", proj)}
    ${stage("Education", edu)}
    ${d.skills.length ? `<h2>Skills</h2><p class="line">${d.skills.map((s) => esc(s.name)).join(" · ")}</p>` : ""}
 </article>`;
}

function buildModern(d) {
  const exp = d.experience.map((e) => `
    <div class="item"><div class="item-head"><strong>${esc(e.role)}</strong><span>${esc(e.company)}</span><em>${dates(e.start, e.end)}</em></div><p>${esc(e.desc)}</p></div>`).join("");
  const proj = d.projects.map((p) => `
    <div class="item">${workImg(p)}<div class="item-head"><strong>${esc(p.title)}</strong>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">link</a>` : ""}</div><p>${esc(p.desc)}</p></div>`).join("");
  const edu = d.education.map((e) => `
    <div class="item"><div class="item-head"><strong>${esc(e.school)}</strong><em>${dates(e.start, e.end)}</em></div><p>${esc(e.degree)}</p></div>`).join("");
  return `<article class="doc doc-modern">
    <header>
      <div><h1>${esc(d.fullName)}</h1>${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}</div>
      <div class="contact">${metaLine(d)}${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}</div>
    </header>
    <div class="body">
      ${d.bio ? `<h2>Summary</h2><p>${esc(d.bio)}</p>` : ""}
      ${d.experience.length ? `<h2>Experience</h2>${exp}` : ""}
      ${proj ? `<h2>Projects</h2>${proj}` : ""}
      ${edu ? `<h2>Education</h2>${edu}` : ""}
      ${d.skills.length ? `<h2>Skills</h2><div class="chips">${d.skills.map((s) => `<span>${esc(s.name)}</span>`).join("")}</div>` : ""}
    </div>
 </article>`;
}

function buildElegant(d) {
  const exp = d.experience.map((e) => `
    <div class="item"><h3>${esc(e.role)}</h3><p class="org">${esc(e.company)}</p><p class="when">${dates(e.start, e.end)}</p><p class="desc">${esc(e.desc)}</p></div>`).join("");
  const proj = d.projects.map((p) => `
    <div class="item">${workImg(p)}<h3>${esc(p.title)}</h3><p class="desc">${esc(p.desc)}${p.link ? ` <a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link)}</a>` : ""}</p></div>`).join("");
  const edu = d.education.map((e) => `<div class="item"><h3>${esc(e.school)}</h3><p class="org">${esc(e.degree)}</p><p class="when">${dates(e.start, e.end)}</p></div>`).join("");
  return `<article class="doc doc-elegant">
    <header>
      <h1>${esc(d.fullName)}</h1>
      ${d.headline ? `<p class="role">${esc(d.headline)}</p>` : ""}
      <p class="rule"></p>
      ${metaLine(d) ? `<p class="meta">${metaLine(d)}</p>` : ""}${socials(d) ? `<div class="socials">${socials(d)}</div>` : ""}
    </header>
    ${d.bio ? `<h2>Summary</h2><p class="desc">${esc(d.bio)}</p>` : ""}
    ${d.experience.length ? `<h2>Experience</h2>${exp}` : ""}
    ${proj ? `<h2>Selected work</h2>${proj}` : ""}
    ${edu ? `<h2>Education</h2>${edu}` : ""}
    ${d.skills.length ? `<h2>Skills</h2><p class="desc">${d.skills.map((s) => esc(s.name)).join(" · ")}</p>` : ""}
 </article>`;
}

const builders = {
  spark: buildSpark,
  bold: buildBold,
  neon: buildNeon,
  gallery: buildGallery,
  terminal: buildTerminal,
  pastel: buildPastel,
  bauhaus: buildBauhaus,
  pop: buildPop,
  classic: buildClassic,
  split: buildSplit,
  compact: buildCompact,
  timeline: buildTimeline,
  modern: buildModern,
  elegant: buildElegant
};

function render() {
  const data = readForm();
  const stage = $("preview-stage");
  const hasAnything = data.fullName || data.headline || data.bio || data.photo || data.email || data.phone ||
    data.location || data.linkedin || data.github || data.website || data.other ||
    data.skills.length || data.projects.length || data.experience.length || data.education.length;
  if (!hasAnything) {
    stage.innerHTML = `<div class="empty"><p>Fill in any section — the page shows up here. Everything is optional.</p></div>`;
    return;
  }
  const fn = builders[state.template] || buildSpark;
  stage.innerHTML = fn(data);
}

let t;
function onFormChange() {
  clearTimeout(t);
  t = setTimeout(() => { render(); save(); }, 120);
}

function toast(msg) {
  document.querySelectorAll(".toast").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function paintTemplates() {
  const grid = $("template-grid");
  const heading = $("template-heading");
  heading.textContent = state.mode === "fun" ? "Portfolio looks" : "Resume looks";
  grid.innerHTML = "";
  TEMPLATES[state.mode].forEach((tpl) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `template-card${tpl.id === state.template ? " is-on" : ""}`;
    btn.innerHTML = `<div class="swatch" style="background:${tpl.swatch}"></div><strong>${tpl.name}</strong><span>${tpl.blurb}</span>`;
    btn.addEventListener("click", () => {
      state.template = tpl.id;
      paintTemplates();
      render();
      save();
    });
    grid.appendChild(btn);
  });
}

function fillBasics(obj) {
  ["fullName", "headline", "bio", "photo", "email", "phone", "location", "linkedin", "github", "website", "other"].forEach((k) => {
    if ($(k)) $(k).value = obj[k] || "";
  });
}

function fillLists(data) {
  const skills = $("skills-list");
  const projects = $("projects-list");
  const experience = $("experience-list");
  const education = $("education-list");
  skills.replaceChildren(...(data.skills?.length ? data.skills : [{ name: "", level: 70 }]).map(skillRow));
  projects.replaceChildren(...(data.projects?.length ? data.projects : [{}]).map(projectRow));
  experience.replaceChildren(...(data.experience?.length ? data.experience : [{}]).map(expRow));
  education.replaceChildren(...(data.education?.length ? data.education : [{}]).map(eduRow));
}

function applyData(data) {
  fillBasics(data);
  fillLists(data);
  render();
  save();
}

function save() {
  const payload = { mode: state.mode, template: state.template, data: readForm() };
  try { localStorage.setItem("craftfolio-draft", JSON.stringify(payload)); } catch (_) {}
}

function load() {
  try {
    const raw = localStorage.getItem("craftfolio-draft");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (parsed.mode) state.mode = parsed.mode;
    if (parsed.template) state.template = parsed.template;
    const allowed = TEMPLATES[state.mode].map((t) => t.id);
    if (!allowed.includes(state.template)) state.template = allowed[0];
    applyData(parsed.data || SAMPLE);
    return true;
  } catch (_) {
    return false;
  }
}

function parsePrompt(text) {
  const raw = text.trim();
  const lower = raw.toLowerCase();
  const nameMatch = raw.match(/(?:i['’]?m|i am|my name is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i)
    || raw.match(/^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\s*,/);
  const name = nameMatch ? nameMatch[1].replace(/\s+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";
  const titleMatch = lower.match(/(?:a|an)\s+([a-z][a-z\s]{2,40}?(?:designer|developer|engineer|manager|writer|artist|analyst|researcher|marketer|founder|student|lead))/i);
  let headline = titleMatch ? titleMatch[1].trim() : "";
  headline = headline.replace(/^(a|an)\s+/i, "");
  const skillWords = ["python", "javascript", "typescript", "react", "figma", "photoshop", "illustrator", "research", "css", "html", "node", "sql", "aws", "branding", "marketing", "seo"];
  const skills = skillWords.filter((s) => lower.includes(s)).map((s) => ({ name: s[0].toUpperCase() + s.slice(1), level: 80 }));
  const extra = lower.match(/skills?:\s*([^.]+)/i);
  if (extra) {
    extra[1].split(/,| and /).map((x) => x.trim()).filter(Boolean).forEach((n) => {
      if (!skills.some((s) => s.name.toLowerCase() === n.toLowerCase())) skills.push({ name: n.replace(/\b\w/g, (c) => c.toUpperCase()), level: 75 });
    });
  }
  const projectMatch = raw.match(/(?:built|shipped|made|designed|created|launched)\s+(?:a |an |the )?([^.]+)/i);
  const companyMatch = raw.match(/(?:at|for)\s+([A-Z][A-Za-z0-9&.\s]{1,40}?)(?:\.|,|$)/);
  const schoolMatch = raw.match(/(?:studied at|from|graduated from|at)\s+([A-Z][A-Za-z\s]{1,40}?)(?:\.|,|$)/);
  const company = companyMatch ? companyMatch[1].trim() : "";
  const project = projectMatch ? projectMatch[1].trim() : "";
  return {
    fullName: name,
    headline: headline.replace(/\b\w/g, (c) => c.toUpperCase()),
    bio: raw,
    photo: "",
    email: name ? `${name.split(" ")[0].toLowerCase()}@example.com` : "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
    other: "",
    skills: skills.length ? skills : [{ name: "", level: 70 }],
    projects: project ? [{ title: project.replace(/\b\w/g, (c) => c.toUpperCase()), desc: "A project from your story.", link: "" }] : [{}],
    experience: company ? [{ company, role: headline || "Team member", start: "", end: "", desc: "" }] : [{}],
    education: schoolMatch ? [{ school: schoolMatch[1].trim(), degree: "", start: "", end: "" }] : [{}]
  };
}

function downloadHtml() {
  const data = readForm();
  if (!data.fullName) { toast("Add a name first"); return; }
  const css = [...document.styleSheets].reduce((acc, sheet) => {
    try {
      for (const rule of sheet.cssRules) {
        if (rule.cssText && (rule.cssText.includes(".doc") || rule.cssText.includes("@media print"))) acc += rule.cssText + "\n";
      }
    } catch (_) {}
    return acc;
  }, "");
  // Rules the exported file needs that live outside the .doc / @media print
  // selectors copied from the live stylesheet, plus sensible A4 pagination.
  const pageCss = `
@page { margin: 12mm; }
html, body { background: #fff; }
body > .doc { margin: 0 auto; max-width: none; border-radius: 0; box-shadow: none; }
@media print {
  .doc { box-shadow: none !important; border-radius: 0 !important; margin: 0 !important; min-height: 0 !important; }
  .doc { padding-top: 18px !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2, h3 { break-after: avoid; page-break-after: avoid; }
  p, li { orphans: 3; widows: 3; }
  .doc-spark .card, .doc-gallery .proj, .doc-bold .item, .doc-neon .tile,
  .doc-pastel .card, .doc-bauhaus .tile, .doc-bauhaus .row, .doc-pop .pop-card,
  .doc-pop .pop-row, .doc-timeline .node, .doc-modern .item, .doc-elegant .item,
  .doc-classic .job, .doc-split .side p, .doc-split .item, .doc-compact .item,
  .doc-terminal .file,
  .doc article > div:not([class]),
  .doc article > div > div:not([class]):not(.term-body) {
    break-inside: avoid; page-break-inside: avoid;
  }
  .doc-terminal .cmd { break-after: avoid; page-break-after: avoid; }
  .doc .work-img, .doc .avatar, .doc .work-thumb { break-inside: avoid; page-break-inside: avoid; }
  .doc-gallery .projects, .doc-neon .grid, .doc-bold .split,
  .doc-spark .cards, .doc-pastel .cards, .doc-modern .item-head {
    break-inside: avoid; page-break-inside: avoid;
  }
  .doc-split > .main > .item, .doc-split > .side > p {
    break-inside: avoid; page-break-inside: avoid;
  }
  h2 + .cards, h2 + .grid, h2 + .projects, h2 + .rows, h2 + .timeline,
  h2 + .tags, h2 + .chips { break-before: avoid; page-break-before: avoid; }
  .doc .work-img { max-height: 150px; height: auto; }
  .doc .avatar { width: 84px; height: 84px; }
}
`;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(data.fullName)}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;0,9..40,700&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,500&display=swap" rel="stylesheet"/>
<style>body{margin:0}${css}${pageCss}</style></head><body>${$("preview-stage").innerHTML}</body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${data.fullName.toLowerCase().replace(/\s+/g, "-")}-${state.mode === "fun" ? "portfolio" : "resume"}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Saved to your downloads folder");
}

function fullscreen() {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `<button type="button" class="overlay-close" aria-label="Close">✕</button>${$("preview-stage").innerHTML}`;
  const close = () => overlay.remove();
  overlay.querySelector(".overlay-close").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", function onEsc(e) {
    if (e.key === "Escape") { close(); document.removeEventListener("keydown", onEsc); }
  });
  document.body.appendChild(overlay);
}

/* —————————————————————————— imports —————————————————————————— */

function looksLikeHeadshot(name) {
  return /(portrait|headshot|head-?shot|avatar|profile|selfie|me\b)/i.test(name);
}

// Add an image as a brand-new project card, or drop it into an empty slot.
function addProjectImage(file, image, name) {
  const list = $("projects-list");
  const blank = [...list.querySelectorAll(".entry")].find((row) => {
    const title = row.querySelector(".project-title").value.trim();
    const desc = row.querySelector(".project-desc").value.trim();
    return !title && !desc && !row.dataset.image;
  });
  const title = (name || "").replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const row = blank || projectRow({ image, file: image, title });
  if (blank) {
    row.dataset.image = image;
    row.dataset.file = image;
    const t = row.querySelector(".project-title");
    if (!t.value && title) t.value = title;
    const thumb = row.querySelector(".work-thumb");
    thumb.src = image;
    thumb.hidden = false;
    row.querySelector(".js-clear-shot").hidden = false;
  } else {
    list.appendChild(row);
  }
}

function setPhotoFromImage(image) {
  if (!image) return;
  $("photo").value = image;
  const status = $("photo-status");
  if (status) status.textContent = "Photo added";
}

async function ingestImageFile(file) {
  const image = await compressImage(file);
  const name = file.name || "";
  if (looksLikeHeadshot(name)) {
    setPhotoFromImage(image);
    return "photo";
  }
  addProjectImage(file, image, name);
  return "project";
}

// Take a .json Craftfolio draft and apply it.
function ingestJsonText(text) {
  const parsed = JSON.parse(text);
  const data = parsed.data || parsed;
  if (parsed.mode) state.mode = parsed.mode;
  if (parsed.template) state.template = parsed.template;
  applyData(data);
}

// Fold a text/HTML resume into whatever fields we can recognise.
function ingestResumeText(text) {
  const parsed = parsePrompt(text);
  const current = readForm();
  // Only fill blanks so an import never wipes what the user already typed.
  const merged = { ...parsed };
  Object.keys(parsed).forEach((k) => {
    if (["skills", "projects", "experience", "education"].includes(k)) return;
    if (current[k]) merged[k] = current[k];
  });
  applyData(merged);
}

async function handleImportedFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  let projects = 0, photos = 0, drafts = 0, resumes = 0;
  for (const file of files) {
    const name = (file.name || "").toLowerCase();
    try {
      if (file.type.startsWith("image/")) {
        const what = await ingestImageFile(file);
        if (what === "photo") photos++; else projects++;
      } else if (name.endsWith(".json") || file.type === "application/json") {
        ingestJsonText(await file.text());
        drafts++;
      } else if (/\.(txt|md|html?)$/.test(name) || file.type.startsWith("text/")) {
        ingestResumeText(await file.text());
        resumes++;
      } else if (file.type === "application/pdf") {
        toast("PDFs can’t be read in-browser — add a screenshot instead");
      }
    } catch (_) {
      toast(`Couldn’t read ${file.name || "file"}`);
    }
  }
  render();
  save();
  const bits = [];
  if (projects) bits.push(`${projects} project image${projects > 1 ? "s" : ""}`);
  if (photos) bits.push("a profile photo");
  if (drafts) bits.push("a saved draft");
  if (resumes) bits.push("a resume");
  toast(bits.length ? `Imported ${bits.join(" + ")}` : "Nothing importable found");
  if (projects || photos) $("builder").scrollIntoView({ behavior: "smooth" });
}

function openFilePicker(input) {
  if (input) input.click();
}

function exportJson() {
  const payload = { mode: state.mode, template: state.template, data: readForm() };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const who = (payload.data.fullName || "craftfolio").toLowerCase().replace(/\s+/g, "-");
  a.download = `${who}-draft.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Draft saved as JSON");
}

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.mode = btn.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    const ids = TEMPLATES[state.mode].map((t) => t.id);
    if (!ids.includes(state.template)) state.template = ids[0];
    paintTemplates();
    render();
    save();
  });
});

$("add-skill").addEventListener("click", () => { $("skills-list").appendChild(skillRow()); });
$("add-project").addEventListener("click", () => { $("projects-list").appendChild(projectRow()); });
$("add-experience").addEventListener("click", () => { $("experience-list").appendChild(expRow()); });
$("add-education").addEventListener("click", () => { $("education-list").appendChild(eduRow()); });

$("cv-form").addEventListener("input", onFormChange);
$("load-sample").addEventListener("click", () => { applyData(SAMPLE); toast("Sample person loaded"); });
$("clear-form").addEventListener("click", () => {
  applyData({
    fullName: "", headline: "", bio: "", photo: "", email: "", phone: "", location: "",
    linkedin: "", github: "", website: "", other: "",
    skills: [{ name: "", level: 70 }], projects: [{}], experience: [{}], education: [{}]
  });
  toast("Cleared");
});
$("download-btn").addEventListener("click", downloadHtml);
$("print-btn").addEventListener("click", () => window.print());
$("fullscreen-btn").addEventListener("click", fullscreen);

// —— photo upload ——
$("upload-photo").addEventListener("click", () => openFilePicker($("photo-file")));
$("photo-file").addEventListener("change", async (ev) => {
  const file = ev.target.files?.[0];
  if (!file) return;
  setPhotoFromImage(await compressImage(file));
  onFormChange();
  ev.target.value = "";
});

// —— work-files import (from the Projects fieldset) ——
$("import-work").addEventListener("click", () => openFilePicker($("work-files")));
$("work-files").addEventListener("change", (ev) => {
  handleImportedFiles(ev.target.files);
  ev.target.value = "";
});

// —— dropzone + top-level importer ——
$("browse-import").addEventListener("click", () => openFilePicker($("import-files")));
$("import-files").addEventListener("change", (ev) => {
  handleImportedFiles(ev.target.files);
  ev.target.value = "";
});

const dropzone = $("dropzone");
dropzone.addEventListener("click", (ev) => {
  if (ev.target.closest("button")) return;
  openFilePicker($("import-files"));
});
dropzone.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openFilePicker($("import-files")); }
});
["dragenter", "dragover"].forEach((type) =>
  dropzone.addEventListener(type, (ev) => { ev.preventDefault(); dropzone.classList.add("is-over"); })
);
["dragleave", "dragend"].forEach((type) =>
  dropzone.addEventListener(type, () => dropzone.classList.remove("is-over"))
);
dropzone.addEventListener("drop", (ev) => {
  ev.preventDefault();
  dropzone.classList.remove("is-over");
  if (ev.dataTransfer?.files?.length) handleImportedFiles(ev.dataTransfer.files);
});

// Keep a page-wide drop from navigating away from the app.
["dragover", "drop"].forEach((type) =>
  document.addEventListener(type, (ev) => { if (!ev.target.closest("#dropzone")) ev.preventDefault(); })
);

// —— save draft as JSON ——
$("export-json").addEventListener("click", exportJson);

$("quick-fill").addEventListener("click", () => {
  const text = $("quick-prompt").value.trim();
  if (!text) { toast("Type a sentence about yourself"); return; }
  applyData(parsePrompt(text));
  toast("Filled from your description — tweak anything");
  $("builder").scrollIntoView({ behavior: "smooth" });
});
document.querySelectorAll("#prompt-chips button").forEach((chip) => {
  chip.addEventListener("click", () => {
    $("quick-prompt").value = chip.dataset.prompt;
    $("quick-fill").click();
  });
});

/* —————————————————————————— personality —————————————————————————— */

// Sparkle cursor trail — a little ✦ that fades where the pointer moves.
(function sparkleTrail() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let last = 0;
  const glyphs = ["✦", "✧", "·", "✳"];
  document.addEventListener("pointermove", (e) => {
    const now = Date.now();
    if (now - last < 90) return;
    last = now;
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    s.style.left = `${e.clientX}px`;
    s.style.top = `${e.clientY}px`;
    s.style.color = Math.random() > 0.5 ? "#ea580c" : "#0ea5e9";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 720);
  });
})();

// Confetti burst from a point on screen.
function burstConfetti(x, y) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ea580c", "#facc15", "#22c55e", "#3b82f6", "#ec4899", "#a855f7"];
  for (let i = 0; i < 26; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.background = colors[i % colors.length];
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 130;
    piece.style.setProperty("--cx", `${Math.cos(angle) * dist}px`);
    piece.style.setProperty("--cy", `${Math.sin(angle) * dist - 40}px`);
    piece.style.setProperty("--cr", `${Math.round(Math.random() * 720 - 360)}deg`);
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 950);
  }
}

// Loop a playful line of text in the hero typing bar.
(function typingBar() {
  const el = $("typing-text");
  if (!el) return;
  const lines = [
    "writing your bio for you…",
    "tuning the colors…",
    "tidying your skills…",
    "waxing lyrical about your projects…",
    "making it look like you ✦"
  ];
  let line = 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = lines[0]; return; }
  el.textContent = lines[0];
  setInterval(() => { line = (line + 1) % lines.length; el.textContent = lines[line]; }, 2600);
})();

// Ink-drop bloom when a field takes focus.
document.addEventListener("focusin", (e) => {
  if (e.target.matches(".editor input, .editor textarea, .hero-card textarea")) {
    e.target.classList.remove("ink-drop");
    void e.target.offsetWidth; // restart the animation
    e.target.classList.add("ink-drop");
  }
});

// Button bounce on the primary actions.
document.querySelectorAll("#quick-fill, #download-btn, #load-sample").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.remove("is-bounce");
    void btn.offsetWidth;
    btn.classList.add("is-bounce");
    const r = btn.getBoundingClientRect();
    burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
  });
});

/* —————————————————————————— Teejay —————————————————————————— */

// A local, rule-based buddy. Understands a handful of intents and edits
// the form directly — nothing leaves the browser.
function teejayReply(message) {
  const raw = message.trim();
  const lower = raw.toLowerCase();
  if (!raw) return "Say something and I’ll help.";

  // add skill
  const addSkill = lower.match(/add\s+(.+?)\s+to\s+my\s+skills?/i) || lower.match(/^add\s+skill[: ]+(.+)/i);
  if (addSkill) {
    const names = addSkill[1].split(/,|\band\b|\band /).map((s) => s.trim()).filter(Boolean);
    let added = 0;
    names.forEach((n) => {
      $("skills-list").appendChild(skillRow({ name: n.replace(/\b\w/g, (c) => c.toUpperCase()), level: 80 }));
      added++;
    });
    render(); save();
    return `Added ${added} skill${added > 1 ? "s" : ""}. Give them a strength score if you like.`;
  }

  // remove skill
  const rmSkill = lower.match(/remove\s+(.+?)\s+from\s+my\s+skills?/i);
  if (rmSkill) {
    const target = rmSkill[1].trim().toLowerCase();
    let removed = 0;
    document.querySelectorAll("#skills-list .entry").forEach((row) => {
      if (row.querySelector(".skill-name").value.trim().toLowerCase() === target) { row.remove(); removed++; }
    });
    render(); save();
    return removed ? `Removed ${rmSkill[1].trim()}.` : `I couldn’t find “${rmSkill[1].trim()}” in your skills.`;
  }

  // punchy bio
  if (/punchy bio|better bio|short bio|write my bio|rewrite.*bio/.test(lower)) {
    const d = readForm();
    const who = d.headline ? d.headline.toLowerCase() : "builder";
    const skill = d.skills[0]?.name;
    const bio = `${d.fullName || "I"} — ${who}${skill ? ` who lives in ${skill}` : ""}. I turn fuzzy ideas into things people can actually use, and I sweat the last 10% everyone else skips.`;
    $("bio").value = bio;
    render(); save();
    return "Here’s a punchier bio — tweak it to sound like you.";
  }

  // add project
  const addProj = lower.match(/add\s+(?:a\s+)?project[: ]+(.+)/i) || raw.match(/add\s+project\s+(.+)/i);
  if (addProj) {
    $("projects-list").appendChild(projectRow({ title: addProj[1].replace(/\b\w/g, (c) => c.toUpperCase()), desc: "", link: "" }));
    render(); save();
    return `Added “${addProj[1].trim()}”. Want a description and a link for it?`;
  }

  // headline
  const addTitle = lower.match(/(?:make me|set my|i'?m|i am)\s+(?:a|an)\s+(.+?)(?:\s+who|$|\.)/i);
  if (/headline|job title|my title/.test(lower) || addTitle) {
    const role = (addTitle ? addTitle[1] : raw.replace(/.*headline[: ]*/i, "")).trim();
    if (role) { $("headline").value = role.replace(/\b\w/g, (c) => c.toUpperCase()); render(); save(); return `Set your headline to “${role}”.`; }
  }

  // a fun line
  if (/joke|funny|cheer me on|motivat/.test(lower)) {
    const quips = [
      "Portfolios are just receipts for your curiosity. Keep the receipts.",
      "Nobody reads the whole thing. Everybody reads the first line. Make it count.",
      "Ship the draft. Perfect is a tab left open forever.",
      "You’re one good screenshot away from looking impressive."
    ];
    return quips[Math.floor(Math.random() * quips.length)];
  }

  // fill from a description
  if (/(^|\b)(i'?m|i am|my name is)\b/.test(lower) && raw.split(/\s+/).length > 4) {
    applyData(parsePrompt(raw));
    return "Nice — I filled in what I could from that. Check the fields and tweak.";
  }

  if (/help|what can you do|options/.test(lower)) {
    return "Try: “add React, CSS to my skills”, “remove React from my skills”, “give me a punchy bio”, “add project Trail”, or just describe yourself and I’ll fill the form.";
  }

  return "I’m a simple local buddy — try “add React to my skills”, “give me a punchy bio”, or “add project Coffee app”.";
}

(function chat() {
  const toggle = $("chat-toggle");
  const panel = $("chat-panel");
  const log = $("chat-log");
  const form = $("chat-form");
  if (!toggle || !panel || !log || !form) return;

  const push = (text, who) => {
    const el = document.createElement("div");
    el.className = `chat-msg is-${who}`;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  };

  toggle.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      if (!log.dataset.seeded) {
        push("Hey, I’m Teejay — your portfolio buddy. Want me to add a skill, punch up your bio, or drop in a project?", "teejay");
        log.dataset.seeded = "1";
      }
      $("chat-input").focus();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("chat-input");
    const text = input.value.trim();
    if (!text) return;
    push(text, "you");
    input.value = "";
    setTimeout(() => push(teejayReply(text), "teejay"), 320);
  });
})();

/* —————————————————————————— console easter egg —————————————————————————— */
console.log("%c✦ craftfolio", "font-size:16px;font-weight:700;color:#ea580c");
console.log("%cMade by hand. Curious? The whole thing is local — view source and poke around. Ask Teejay anything in the chat.", "color:#57534e");

if (!load()) applyData(SAMPLE);
paintTemplates();
render();
