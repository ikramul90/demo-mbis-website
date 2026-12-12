'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Editable content ===== */
const UPLOADS = 'https://mbis-edu.com/uploads/gallery/media/';
const SLIDES = [
  '1760418515-85565644868eddad354772!WhatsApp%20Image%202025-10-14%20at%2000.00.44_ede2197e.jpg',
  '1768399278-11654308106967a1ae7ccd1!8cf3ccc1-216f-4b23-8dac-3893749d0f54.jpg',
  '1768399279-17073934546967a1af6d8b7!bad4f56e-28f1-478f-b88a-2f1381ab24ca.jpg',
  '1768399279-8166438876967a1af1b6d5!a205857f-30c4-4313-ae0f-f7796a3f8280%20(1).jpg',
  '1768399278-3900000236967a1aef0c87!86b91df7-2032-4b8c-938a-e091304e69dd.jpg',
  '1778593407-15547273036a032e7fce916!IMG20260512130833.jpg.jpeg',
  '1778581431-291207466a02ffb7f20a7!FB_IMG_1778579359218.jpg',
  '1778581372-14526249106a02ff7c40c09!FB_IMG_1778579335095.jpg',
  '1778581346-399077866a02ff6268d22!FB_IMG_1778579387151.jpg',
  '1795435872_7857604409.jpeg',
  '1795435873_5743206888.jpeg'
];
// Add the support team here: { name, role, phone: '8801XXXXXXXXX' }
const SUPPORT = [{ name: 'Support Team', role: 'School office', phone: '8801927333310' }];

/* ===== Notices: copy the ticker into the footer, then loop it ===== */
const track = $('[data-ticker]');
$('[data-notices]').innerHTML = track.innerHTML;
if (!reduceMotion) {
  $$('li', track).forEach(li => {
    const copy = li.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $('a', copy).tabIndex = -1;
    track.append(copy);
  });
}

/* ===== Mobile menu + dropdown ===== */
const menu = $('#menu');
const toggle = $('.nav__toggle');
const sub = $('.has-sub');
const subBtn = $('button', sub);
const setOpen = (el, btn, open) => {
  el.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', String(open));
};
toggle.addEventListener('click', () => setOpen(menu, toggle, !menu.classList.contains('is-open')));
subBtn.addEventListener('click', () => setOpen(sub, subBtn, !sub.classList.contains('is-open')));
document.addEventListener('click', e => { if (!sub.contains(e.target)) setOpen(sub, subBtn, false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  setOpen(sub, subBtn, false);
  setOpen(menu, toggle, false);
  if (sub.contains(document.activeElement)) document.activeElement.blur();
});

if ($('.slider')) {
/* ===== Slider ===== */
const slider = $('.slider');
const holder = $('[data-slides]');
SLIDES.forEach((file, i) => {
  const img = new Image();
  img.alt = `School photo ${i + 1}`;
  img.dataset.src = UPLOADS + file;
  holder.append(img);
});
const slides = $$('img', holder);
let index = 0, timer = null, paused = reduceMotion;

const load = i => { const img = slides[i]; if (!img.src) img.src = img.dataset.src; };
function show(i) {
  index = (i + slides.length) % slides.length;
  load(index);
  load((index + 1) % slides.length); // preload the next one only
  slides.forEach((s, n) => {
    s.classList.toggle('is-active', n === index);
    s.setAttribute('aria-hidden', String(n !== index));
  });
  $('[data-count]').textContent = `${index + 1} / ${slides.length}`;
}
function play() {
  clearInterval(timer);
  if (!paused) timer = setInterval(() => show(index + 1), 5000);
}
const pauseBtn = $('.slider__pause');
const labelPause = () => { pauseBtn.textContent = paused ? 'Play' : 'Pause'; };
pauseBtn.addEventListener('click', () => { paused = !paused; labelPause(); play(); });
$('.slider__arrow--prev').addEventListener('click', () => { show(index - 1); play(); });
$('.slider__arrow--next').addEventListener('click', () => { show(index + 1); play(); });
slider.addEventListener('mouseenter', () => clearInterval(timer));
slider.addEventListener('mouseleave', play);
let startX = 0;
slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
slider.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) { show(index + (dx < 0 ? 1 : -1)); play(); }
}, { passive: true });
show(0); labelPause(); play();
}

/* ===== Help center, back to top, year ===== */
const help = $('.help');
$('.fab__help').addEventListener('click', () => help.showModal());
help.addEventListener('click', e => { if (e.target === help) help.close(); });
$('[data-support]').innerHTML = SUPPORT.map(p =>
  `<li><strong>${p.name}</strong> · ${p.role}<br><a href="tel:+${p.phone}">Call</a> · <a href="https://wa.me/${p.phone}">WhatsApp</a></li>`
).join('');

const topBtn = $('.fab__top');
addEventListener('scroll', () => { topBtn.hidden = scrollY < 600; }, { passive: true });
topBtn.addEventListener('click', () => scrollTo({ top: 0 }));
$('[data-year]').textContent = new Date().getFullYear();

/* ===== Inner pages ===== */
const query = new URLSearchParams(window.PREVIEW_QUERY ?? location.search);
const data = id => { const el = document.getElementById(id); return el && JSON.parse(el.textContent); };
const setTitle = text => $$('[data-title]').forEach(el => { el.textContent = text; });

$$('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));

/* Forms: design preview only. Connect these to your server before launch. */
$$('form[data-demo]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const status = $('.status', form);
  status.textContent = 'Design preview: the form is filled in correctly, but nothing was sent.';
  status.hidden = false;
}));

/* Admission: fill guardian details from the father or mother fields */
$$('input[name="guardian_is"]').forEach(r => r.addEventListener('change', () => {
  const key = r.value.toLowerCase(), other = key === 'other';
  $('#guardian_name').value = other ? '' : $(`#${key}_name`).value;
  $('#guardian_phone').value = other ? '' : $(`#${key}_phone`).value;
  $('#guardian_relation').value = other ? '' : r.value;
}));

/* Search filter (news, teachers) */
const filter = $('[data-filter]');
if (filter) filter.addEventListener('input', () => {
  const q = filter.value.trim().toLowerCase();
  let found = 0;
  $$('[data-item]').forEach(item => {
    item.hidden = !item.textContent.toLowerCase().includes(q);
    if (!item.hidden) found++;
  });
  $('[data-none]').hidden = found > 0;
});

/* News pagination */
$$('[data-to]').forEach(btn => btn.addEventListener('click', () => {
  const n = btn.dataset.to;
  $$('[data-page]').forEach(p => { p.hidden = p.dataset.page !== n; });
  $$('[data-to]').forEach(b => {
    const on = b === btn;
    b.className = `btn btn--${on ? 'primary' : 'outline'}`;
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('[data-showing]').textContent = n === '1' ? 'Showing 1 to 12 of 24' : 'Showing 13 to 24 of 24';
}));

/* Album + lightbox: album.html?a=gallery */
const albums = data('albums');
if (albums) {
  const [name, text, files] = albums.albums[query.get('a')] || albums.albums.gallery;
  setTitle(name);
  $('[data-album-text]').textContent = text;
  const box = $('.lightbox');
  let current = 0;
  const view = i => {
    current = (i + files.length) % files.length;
    $('img', box).src = albums.base + files[current];
    $('img', box).alt = `${name}, photo ${current + 1}`;
  };
  files.forEach((file, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tile';
    b.innerHTML = `<img src="${albums.base + file}" alt="${name}, photo ${i + 1}" loading="lazy">`;
    b.addEventListener('click', () => { view(i); box.showModal(); });
    $('[data-album]').append(b);
  });
  $$('[data-step]', box).forEach(b => b.addEventListener('click', () => view(current + Number(b.dataset.step))));
}

/* Notice detail: notice.html?n=0 */
const news = data('news');
if (news) {
  const [day, title] = news[Number(query.get('n'))] || news[0];
  $('[data-notice-title]').textContent = title;
  $('[data-notice-date]').textContent = day ? `${day} November 2026` : '';
}

/* Teacher profile: teacher.html?id=7 */
const teachers = data('teachers');
if (teachers) {
  const [name, role, email, photo] = teachers[query.get('id')] || Object.values(teachers)[0];
  setTitle(name);
  $('[data-t-name]').textContent = name;
  $('[data-t-role]').textContent = role;
  Object.assign($('[data-t-img]'), { src: photo, alt: name });
  Object.assign($('[data-t-mail]'), { href: `mailto:${email}`, textContent: email });
}
