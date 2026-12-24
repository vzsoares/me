import { certifications, education, experience, languages, skills } from "@/content/experience";
import { resume } from "@/content/resume";
import { formatMonth, presentLabel, site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { htmlLang } from "@/i18n/config";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function strip(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function link(url: string, label = strip(url)): string {
  const href = /^(https?|mailto|tel):/.test(url) ? url : `https://${url}`;
  return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

function section(title: string, body: string): string {
  return `<section><h2>${escapeHtml(title)}</h2>${body}</section>`;
}

/**
 * One-page A4 resume. Deterministic for a given content set (no dates or randomness), so the
 * rendered HTML hash can tell when the committed PDFs are stale.
 */
export function renderResume(locale: Locale, fontCss = ""): string {
  const h = resume.headings;
  const e = escapeHtml;

  const jobs = experience
    .flatMap((company) => company.roles.map((role) => ({ company, role })))
    .map(({ company, role }) => {
      const period = `${formatMonth(role.start, locale)} – ${role.end ? formatMonth(role.end, locale) : presentLabel[locale]}`;
      const bullets = role.bullets[locale].map((b) => `<li>${e(b)}</li>`).join("");
      return `<div class="job"><div class="row"><p><strong>${e(role.title[locale])}</strong> · ${e(company.name)}</p><p class="meta">${e(period)}</p></div><ul>${bullets}</ul></div>`;
    })
    .join("");

  const projects = resume.projects
    .map(
      (p) =>
        `<p><strong>${e(p.name)}</strong> · ${link(p.url[locale])}<br>${e(p.line[locale])}</p>`,
    )
    .join("");

  const skillRows = skills
    .map((g) => `<p><strong>${e(g.group[locale])}:</strong> ${e(g.items.join(", "))}</p>`)
    .join("");

  const certs = certifications
    .map(
      (c) =>
        `<li>${e(c.name)} <span class="meta">${e(c.issuer)}, ${e(formatMonth(c.date, locale))}</span></li>`,
    )
    .join("");

  const school = education
    .map(
      (s) =>
        `<p><strong>${e(s.degree[locale])}</strong> · ${e(s.school)} <span class="meta">${e(s.status[locale])}</span></p>`,
    )
    .join("");

  const langs = languages
    .map((l) => `${e(l.name[locale])} <span class="meta">(${e(l.level[locale])})</span>`)
    .join(" · ");

  return `<!doctype html>
<html lang="${htmlLang[locale]}">
<head>
<meta charset="utf-8">
<title>${e(resume.documentTitle[locale])}</title>
<style>
${fontCss}
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; padding: 9.5mm 14mm 8.5mm; font-family: "Geist", Arial, sans-serif; color: #141414; font-size: 8.4pt; line-height: 1.38; }
a { color: inherit; text-decoration: none; border-bottom: 0.5pt solid #c9c4ba; }
p { margin: 0; }
header { display: flex; justify-content: space-between; align-items: flex-end; gap: 12pt; padding-bottom: 8pt; border-bottom: 1.2pt solid #141414; }
h1 { margin: 0; font-size: 23pt; font-weight: 600; letter-spacing: -0.03em; line-height: 1; }
.title { margin-top: 5pt; font-family: "Geist Mono", monospace; font-size: 8pt; letter-spacing: 0.12em; text-transform: uppercase; color: #b4520f; }
.contacts { text-align: right; font-family: "Geist Mono", monospace; font-size: 7.3pt; line-height: 1.55; color: #3d3b37; }
h2 { margin: 9pt 0 4pt; font-family: "Geist Mono", monospace; font-size: 7.6pt; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: #b4520f; }
.b2b { color: #b4520f; }
.meta { color: #5d5a54; font-size: 7.6pt; white-space: nowrap; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 8pt; }
.job + .job { margin-top: 6pt; }
ul { margin: 2pt 0 0; padding-left: 11pt; }
li { margin: 1.2pt 0; }
li::marker { color: #b4520f; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16pt; }
.stack p + p, section > p + p { margin-top: 2.5pt; }
</style>
</head>
<body>
<header>
  <div>
    <h1>${e(site.name)}</h1>
    <p class="title">${e(resume.title[locale])}</p>
  </div>
  <div class="contacts">
    <p>${e(resume.portfolio[locale])}: ${link(`${site.url}/${locale}/`, strip(site.url))}</p>
    <p>${link(`mailto:${site.email}`, site.email)} · ${link(resume.phone.href, resume.phone.label)}</p>
    <p>${link(site.links.linkedin)} · ${link(site.links.github)}</p>
    <p>${e(resume.location[locale])}</p>
    <p class="b2b">${e(resume.b2b[locale])}</p>
  </div>
</header>
${section(h.summary[locale], `<p>${e(resume.summary[locale])}</p>`)}
${section(h.experience[locale], jobs)}
${section(h.projects[locale], projects)}
${section(h.skills[locale], `<div class="stack">${skillRows}</div>`)}
<div class="cols">
${section(h.certifications[locale], `<ul>${certs}</ul>`)}
<div>
${section(h.education[locale], school)}
${section(h.languages[locale], `<p>${langs}</p>`)}
</div>
</div>
</body>
</html>`;
}
