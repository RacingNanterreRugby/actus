// Rassemble les articles (un fichier par actu) en un seul actus.json lu par le site.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
mkdirSync('_site', { recursive: true });
const liste = (v) => Array.isArray(v) ? v : (v ? [v] : []);
const actus = readdirSync('articles').filter(f => f.endsWith('.json')).map(f => {
  const a = JSON.parse(readFileSync('articles/' + f, 'utf8'));
  const paragraphes = String(a.texte || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const premier = paragraphes[0] || '';
  const resume = premier.length > 180 ? premier.slice(0, premier.lastIndexOf(' ', 170)) + '…' : premier;
  return {
    id: f.replace(/\.json$/, ''),
    titre: a.titre, date: String(a.date || '').slice(0, 10), tag: a.rubrique || 'Vie du club',
    photo: a.photo, resume, texte: paragraphes.slice(resume === premier ? 1 : 0),
    photos: [a.photo, ...liste(a.galerie)].filter(Boolean).map(src => ({ src })),
  };
}).filter(a => a.titre && a.date).sort((a, b) => b.date.localeCompare(a.date));
writeFileSync('_site/actus.json', JSON.stringify(actus, null, 2));
if (existsSync('photos')) cpSync('photos', '_site/photos', { recursive: true });
console.log(actus.length + ' actu(s) publiée(s)');
