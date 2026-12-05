const galleries = window.exhibitionGalleries;
const main = document.querySelector('main');
const footNote = document.querySelector('#foot-note');
const homeLink = document.querySelector('.home-link');
const exhibitionTitle = '2026 행신고 디지털 창작 작품 전시회';
let previousGallery;

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content) node.textContent = content;
  return node;
}

function cover(gallery) {
  const image = element('img', 'cover');
  image.src = gallery.cover;
  image.alt = '';
  image.decoding = 'async';
  return image;
}

function englishLabel(gallery) {
  const label = element('span', 'gallery-en', gallery.english);
  label.lang = 'en';
  return label;
}

function galleryCard(gallery) {
  const card = element('a', 'gallery-card');
  card.href = '#' + gallery.id;
  card.style.setProperty('--room-color', gallery.color);
  const media = element('div', 'card-media');
  media.append(cover(gallery));
  const caption = element('div', 'card-caption');
  caption.append(
    englishLabel(gallery),
    element('h2', 'card-title', gallery.title),
    element('p', 'card-tagline', gallery.tagline),
  );
  card.setAttribute('aria-label', gallery.title.endsWith('전시관') ? gallery.title : gallery.title + ' 작품관');
  card.append(media, caption);
  return card;
}

function renderHome() {
  const intro = element('div', 'intro');
  intro.append(
    element('p', 'exhibition-title', exhibitionTitle),
    element('h1', 'hero-title', '상상에서 창작으로'),
  );
  const grid = element('nav', 'gallery-grid');
  grid.setAttribute('aria-label', '전시 작품관');
  grid.append(...galleries.map(galleryCard));
  main.className = 'home-view';
  main.replaceChildren(intro, grid);
  footNote.textContent = '카드를 터치해 작품관을 둘러보세요.';
  homeLink.setAttribute('aria-current', 'page');
  document.title = exhibitionTitle;
}

function workUrl(work) {
  if (!work.title?.trim() || !work.url?.trim()) return null;
  let url;
  try {
    url = new URL(work.url, document.baseURI);
  } catch {
    return null;
  }
  return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
}

function workCard(work) {
  const url = workUrl(work);
  if (!url) return null;

  const item = element('li', 'work');
  const link = element('a', 'work-link');
  link.href = url;
  if (work.thumbnail) {
    const thumbnail = element('img', 'work-thumbnail');
    thumbnail.src = work.thumbnail;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    link.append(thumbnail);
  }
  const caption = element('div', 'work-caption');
  caption.append(element('h3', 'work-title', work.title));
  if (work.author) caption.append(element('p', 'work-author', work.author));
  link.append(caption);
  item.append(link);
  return item;
}

function renderGallery(gallery) {
  const back = element('a', 'back-link', '전체 작품관');
  back.href = '#home';
  const intro = element('section', 'room-intro');
  intro.style.setProperty('--room-color', gallery.color);
  const copy = element('div', 'room-copy');
  copy.append(
    englishLabel(gallery),
    element('h1', 'room-title', gallery.title),
    element('p', 'room-tagline', gallery.tagline),
    element('p', 'room-description', gallery.description),
  );
  const media = element('div', 'room-media');
  media.append(cover(gallery), element('span', 'cover-label', '전시 예시 이미지'));
  intro.append(copy, media);
  const collection = element('section', 'collection');
  collection.setAttribute('aria-labelledby', 'collection-title');
  const heading = element('h2', 'collection-title', '전시 작품');
  heading.id = 'collection-title';
  collection.append(heading);
  const works = gallery.works.map(workCard).filter(Boolean);
  if (works.length) {
    const list = element('ul', 'works');
    list.append(...works);
    collection.append(list);
  } else {
    collection.append(element('p', 'empty', '작품을 준비 중입니다.'));
  }
  main.className = 'room-view';
  main.replaceChildren(back, intro, collection);
  footNote.textContent = exhibitionTitle;
  homeLink.removeAttribute('aria-current');
  document.title = gallery.title + ' | ' + exhibitionTitle;
}

function renderRoute(focusContent = false) {
  const gallery = galleries.find(item => '#' + item.id === location.hash);
  if (gallery) renderGallery(gallery);
  else renderHome();

  if (focusContent) {
    window.scrollTo(0, 0);
    const returnCard = previousGallery && main.querySelector('a[href="#' + previousGallery.id + '"]');
    (gallery ? main : returnCard || main).focus({ preventScroll: Boolean(gallery) });
  }
  previousGallery = gallery;
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', () => renderRoute(true));
renderRoute();
