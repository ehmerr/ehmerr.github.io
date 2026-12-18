// Everything the page shows, shaped from content.yaml. Edit content.yaml, not this file.
import c, { fill, str } from '../data/content.js';

const s = c.site || {};
const contact = c.contact || {};
const resume = c.resume || {};
const sec = c.sections || {};
const phone = str(contact.phone);

export const profile = {
  name: str(s.name),
  first: str(s.first) || str(s.name).split(' ')[0],
  role: str(s.role),
  company: str(s.company),
  track: str(s.track),
  tagline: str(s.tagline),
  summary: str(s.summary),
  city: str(s.city),
  location: str(s.location),
  timeZone: str(s.timeZone) || 'Asia/Kolkata',
  available: str(s.available),
  openTo: (s.openTo || []).map(str).join(', ').replace(/, ([^,]*)$/, ' and $1'),
  openWhere: str(s.openWhere),
  photo: s.photo ? `/${str(s.photo).replace(/^\//, '')}` : '',
  buttons: { work: 'See my work', contact: 'Get in touch', resume: 'Resume', ...(s.buttons || {}) },
  email: str(contact.email),
  phone,
  phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '',
  github: str(contact.github),
  linkedin: str(contact.linkedin),
  resume: {
    href: `/${str(resume.file).replace(/^\//, '')}`,
    preview: resume.preview ? `/${str(resume.preview).replace(/^\//, '')}` : '',
    format: str(resume.format),
    updated: str(resume.updated),
  },
};

const t = (k) => sec[k] || {};
export const text = {
  about: t('about'),
  services: t('services'),
  work: t('work'),
  experience: t('experience'),
  contact: {
    ...t('contact'),
    intro: fill(t('contact').intro, { openTo: profile.openTo, openWhere: profile.openWhere, city: profile.city }),
  },
  footer: t('footer'),
};

// Ids and labels for the numbered pill and the menus.
export const sections = [
  { id: 'top', label: 'home' },
  { id: 'about', label: str(text.about.nav) || 'about' },
  { id: 'services', label: str(text.services.nav) || 'what I do' },
  { id: 'work', label: str(text.work.nav) || 'work' },
  { id: 'experience', label: str(text.experience.nav) || 'experience' },
  { id: 'contact', label: str(text.contact.nav) || 'contact' },
].map((x, i) => ({ ...x, num: String(i + 1).padStart(2, '0') }));

export const jobs = (c.experience || []).map((j, i) => {
  const [role, company] = str(j.title).split(/\s+@\s+/);
  return {
    key: String(i),
    role: str(j.role) || role,
    company: str(j.company) || company || str(j.place),
    note: str(j.note),
    when: str(j.when),
    place: str(j.place),
    stats: (j.stats || []).map((x) => ({ value: str(x.value), label: str(x.label) })),
    tags: (j.tags || []).map(str),
    groups: (j.groups || []).map((g, k) => ({ key: String(k), heading: str(g.heading), points: (g.points || []).map(str) })),
  };
});

export const education = (c.education || []).map((e, i) => ({
  key: String(i),
  title: str(e.title),
  place: str(e.place),
  when: str(e.when),
  score: str(e.score),
}));

export const stack = ((c.about || {}).stack || []).map((x) => ({ name: str(x.name), icon: str(x.icon) }));

export const services = (c.services || []).map((x, i) => ({
  num: String(i + 1).padStart(2, '0'),
  title: str(x.title),
  value: str(x.value),
  label: str(x.label),
  text: str(x.text),
}));

const slug = (v) => str(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const projects = (c.projects || []).map((p) => ({
  id: slug(p.title),
  title: str(p.title),
  category: str(p.category),
  art: str(p.art),
  tagline: str(p.tagline),
  stack: (p.stack || []).map(str),
  points: (p.points || []).map(str),
}));

export const categories = [...new Set(projects.map((p) => p.category))];
