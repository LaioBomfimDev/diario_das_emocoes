// Gera site/privacidade.html e site/termos.html a partir de src/legal.ts
// Uso: npm run legal   (Node 22.18+)
import { writeFileSync } from 'node:fs';
import { PRIVACY, TERMS } from '../src/legal.ts';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (d, other) => `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)} · Diário das Emoções</title><link rel="icon" href="/favicon.png">
<style>
body{margin:0;font:16px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2b2b2d;background:#fff}
main{max-width:760px;margin:0 auto;padding:28px 20px 60px}
.top{text-align:center;font-family:Georgia,serif;font-size:20px}.bar{height:5px;margin:10px 0 28px;background:linear-gradient(90deg,#717273 0 42%,#B4965E 42%)}
h1{font-family:Georgia,serif;font-size:30px;line-height:1.15;margin:0 0 6px}h2{font-family:Georgia,serif;font-size:19px;margin:28px 0 8px}
.upd{color:#6b6c6f;font-size:14px}.intro{font-weight:600}a{color:#8F6C00}
footer{margin-top:40px;background:#BF9000;color:#fff;text-align:center;padding:10px;font-size:14px;border-radius:6px}
</style></head><body><main>
<div class="top"><a href="/" style="color:inherit;text-decoration:none">Reability | Reabilitação Neurológica</a></div><div class="bar"></div>
<h1>${esc(d.title)}</h1><p class="upd">Diário das Emoções · última atualização: ${esc(d.updated)}</p>
<p class="intro">${esc(d.intro)}</p>
${d.sections.map(s => `<h2>${esc(s.h)}</h2>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}`).join('\n')}
<p><a href="${other.href}">${esc(other.label)}</a></p>
<footer>R. Simões Filho, 350 - Boa Vista, Catu - BA, 48110-000</footer>
</main></body></html>`;

writeFileSync(new URL('../site/privacidade.html', import.meta.url), page(PRIVACY, { href: '/termos', label: 'Ler os Termos de Uso' }));
writeFileSync(new URL('../site/termos.html', import.meta.url), page(TERMS, { href: '/privacidade', label: 'Ler a Política de Privacidade' }));
console.log('Páginas legais geradas em site/');
