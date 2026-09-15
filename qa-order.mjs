// Verify: every template renders sections in order
// PERSONAL INFO -> SUMMARY -> EXPERIENCE -> PROJECTS -> EDUCATION -> SKILLS
// and omits any empty section.
export default async function run(page, ui) {
  const ORDER = ["PERSONAL", "SUMMARY", "EXPERIENCE", "PROJECTS", "EDUCATION", "SKILLS"];
  const CLASS = {
    SUMMARY: /(summary|profile|about)/i,
    EXPERIENCE: /(experience|work|employment)/i,
    PROJECTS: /(project|selected work|things i made)/i,
    EDUCATION: /(education|school)/i,
    SKILLS: /skills/i
  };

  const results = [];

  for (const mode of ["fun", "simple"]) {
    await page.evaluate((m) => {
      document.querySelector(`.mode-btn[data-mode="${m}"]`).click();
    }, mode);
    await page.waitForTimeout(150);

    const ids = await page.$$eval("#template-grid .template-card", (btns) =>
      btns.map((b) => b.querySelector("strong")?.textContent)
    );

    const count = await page.$$eval("#template-grid .template-card", (b) => b.length);
    for (let i = 0; i < count; i++) {
      const label = await page.evaluate(
        async (idx) => {
          document.querySelectorAll("#template-grid .template-card")[idx].click();
          return document.querySelectorAll("#template-grid .template-card")[idx]
            .querySelector("strong").textContent;
        },
        i
      );
      await page.waitForTimeout(120);

      const info = await page.evaluate(() => {
        const doc = document.querySelector("#preview-stage .doc");
        if (!doc) return { error: "no doc" };
        const heads = [...doc.querySelectorAll("h1,h2,h3")].map((h) => ({
          tag: h.tagName,
          text: h.textContent.trim()
        }));
        const text = doc.innerText;
        return { heads, text };
      });

      // Determine which sections appear, and in what order, by scanning headings.
      const seq = [];
      for (const h of info.heads) {
        const t = h.text;
        let name = null;
        for (const key of ["SUMMARY", "EXPERIENCE", "PROJECTS", "EDUCATION", "SKILLS"]) {
          if (CLASS[key].test(t)) { name = key; break; }
        }
        if (name && (seq.length === 0 || seq[seq.length - 1] !== name)) seq.push(name);
      }

      // Check strictly increasing index in ORDER (allowing duplicates collapsed)
      let orderOk = true;
      let lastIdx = -1;
      for (const s of seq) {
        const idx = ORDER.indexOf(s);
        if (idx < lastIdx) { orderOk = false; break; }
        lastIdx = idx;
      }

      results.push({
        mode,
        template: label,
        seq: seq.join(" -> ") || "(none)",
        orderOk,
        hasHeadline: !!info.text.match(/Product designer|Frontend|Graphic|Marketing|Designer|Engineer|Manager/i)
      });
    }
  }

  // Optional check: clear everything except name and confirm no section headings remain.
  await page.evaluate(() => {
    document.querySelector("#clear-form").click();
  });
  await page.waitForTimeout(150);
  await page.evaluate(() => {
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("fullName", "Solo Person");
  });
  await page.waitForTimeout(250);
  const minimal = await page.evaluate(() => {
    const doc = document.querySelector("#preview-stage .doc");
    if (!doc) return { error: "no doc" };
    const heads = [...doc.querySelectorAll("h2")].map((h) => h.textContent.trim());
    return { heads, text: doc.innerText };
  });

  return { results, minimal };
}
