// content.json -> index.html. Run: node build.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('content.json', 'utf8'));
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const words = (item) => esc([item.title, item.text, item.tech, item.file, item.topic, item.keywords].filter(Boolean).join(' ').toLowerCase().replaceAll('-', '').replaceAll('ё', 'е'));
const video = (id) => data.videos.find((v) => v.id === id);

for (const item of [...data.projects, ...data.videos]) {
  if (!existsSync(`img/${item.id}.webp`)) throw new Error(`Нет картинки img/${item.id}.webp`);
}

const links = (item) => {
  const all = [...item.links];
  const reel = video(item.video);
  if (reel) all.push(['Ролик', `https://www.instagram.com/${reel.reel}/`]);
  return `<p class="links">${all.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join('')}</p>`;
};
const command = (item) => item.command
  ? `<button class="command" type="button" data-copy="${esc(item.command)}"><code>${esc(item.command)}</code><span>копировать</span></button>` : '';

const project = (p, i) => `
<article class="project${i === 0 ? ' lead' : ''}" id="${p.id}" data-words="${words(p)}">
  <a class="shot" href="${esc(p.links[0][1])}" tabindex="-1" aria-hidden="true"><img src="img/${p.id}.webp" alt="" width="800" height="500"${i ? ' loading="lazy"' : ''}></a>
  <div class="body">
    <p class="meta"><b>${esc(p.badge)}</b> ${esc(p.tech)}</p>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.text)}</p>
    ${command(p)}${links(p)}
  </div>
</article>`;

const script = (s) => `
<article class="script" id="${s.id}" data-words="${words(s)}">
  <p class="file">${esc(s.file)}</p>
  <h3>${esc(s.title)}</h3>
  <p>${esc(s.text)}</p>
  ${command(s)}${links(s)}
</article>`;

const reel = (v) => `
<article class="video" data-words="${words(v)}" data-topic="${esc(v.topic)}">
  <a href="https://www.instagram.com/${v.reel}/"><img src="img/${v.id}.webp" alt="" width="360" height="480" loading="lazy"><h3>${esc(v.title)}</h3></a>
  ${v.code ? `<a class="code" href="#${v.code}">Есть код</a>` : ''}
</article>`;

const topics = [...new Set(data.videos.map((v) => v.topic))];

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Onyx Dev: проекты и код из роликов</title>
<meta name="description" content="Проекты, скрипты и ролики The Onyx Dev в одном месте.">
<meta property="og:title" content="The Onyx Dev">
<meta property="og:description" content="Проекты, скрипты и ролики в одном месте.">
<meta property="og:image" content="https://theonyxdev.github.io/img/og.jpg">
<meta property="og:url" content="https://theonyxdev.github.io/">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b0908">
<link rel="icon" href="img/icon.png">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="hero">
  <img class="dragon" src="img/dragon.webp" alt="" width="1000" height="1000" fetchpriority="high">
  <div class="wrap">
    <p class="brand"><i></i>The Onyx Dev</p>
    <h1>Видел в ролике?<br><em>Забирай.</em></h1>
    <label class="search"><span class="sr">Поиск</span><input id="q" type="search" placeholder="Wi-Fi, cookie, терминал" autocomplete="off"></label>
    <nav><a href="#projects">Проекты</a><a href="#scripts">Скрипты</a><a href="#videos">Видео</a></nav>
  </div>
</header>
<main class="wrap">
  <section id="projects"><h2>Проекты</h2><div class="projects">${data.projects.map(project).join('')}</div></section>
  <section id="scripts"><h2>Скрипты</h2><div class="scripts">${data.scripts.map(script).join('')}</div></section>
  <section id="videos"><h2>Видео</h2>
    <div class="topics" role="group" aria-label="Тема"><button type="button" aria-pressed="true" data-topic="">Все</button>${topics.map((t) => `<button type="button" aria-pressed="false" data-topic="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="videos">${data.videos.map(reel).join('')}</div>
  </section>
  <p id="empty" role="status" hidden>Такого пока нет. <a href="${data.instagram}">Спроси в Instagram</a></p>
</main>
<footer class="wrap"><a href="${data.instagram}">Instagram</a><a href="${data.github}">GitHub</a></footer>
<script src="app.js"></script>
</body>
</html>
`;
writeFileSync('index.html', html);
writeFileSync('404.html', '<!doctype html><meta charset="utf-8"><title>The Onyx Dev</title><meta http-equiv="refresh" content="0; url=/"><a href="/">На главную</a>');
console.log(`Готово: проектов ${data.projects.length}, скриптов ${data.scripts.length}, видео ${data.videos.length}`);
