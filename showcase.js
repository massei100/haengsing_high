(() => {
  const idleTime = 30_000;
  const slideTime = 8_000;
  const dialog = document.querySelector('.showcase');
  const image = dialog.querySelector('.showcase-image');
  const label = dialog.querySelector('.showcase-label');
  const title = dialog.querySelector('.showcase-title');
  const credit = dialog.querySelector('.showcase-credit');

  const works = window.exhibitionGalleries.flatMap(gallery => gallery.works
    .filter(work => work.thumbnail && work.title?.trim())
    .map(work => ({
      image: work.thumbnail,
      label: gallery.title,
      title: work.title,
      credit: work.author+'  ·  '+work.category,
    })));
  // 게임과 나머지 네 작품관을 번갈아 보여 주고 모든 작품을 한 번씩 소개한다.
  const rooms = window.exhibitionGalleries;
  const gameTitle = rooms.find(g => g.id === 'game').title;
  const games = works.filter(work => work.label === gameTitle);
  const otherRooms = rooms.filter(g => g.id !== 'game').map(g => works.filter(w => w.label === g.title));
  const slides = [];
  while (games.length || otherRooms.some(room => room.length)) {
    for (const room of otherRooms) {
      if (games.length) slides.push(games.shift());
      if (room.length) slides.push(room.shift());
    }
  }
  if (!slides.length) {
    slides.push(...rooms.map(g => ({image:g.cover,label:'전시 예시 이미지',title:g.title,credit:g.tagline})));
  }
  let index = 0;
  let idleTimer;
  let slideTimer;

  function showSlide() {
    const slide = slides[index];
    image.src = slide.image;
    label.textContent = slide.label;
    title.textContent = slide.title;
    credit.textContent = slide.credit ?? '';
    credit.hidden = !slide.credit;
  }

  function scheduleSlide() {
    clearTimeout(slideTimer);
    if (!dialog.open || document.hidden || slides.length < 2) return;
    slideTimer = setTimeout(() => {
      index = (index + 1) % slides.length;
      showSlide();
      scheduleSlide();
    }, slideTime);
  }

  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (dialog.open || document.hidden || !slides.length || document.querySelector('main.piece-view')) return;
    idleTimer = setTimeout(() => {
      showSlide();
      dialog.showModal();
      scheduleSlide();
    }, idleTime);
  }

  dialog.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    clearTimeout(slideTimer);
    index = (index + 1) % slides.length;
    if (location.hash !== '#home') history.replaceState(history.state, '', '#home');
    renderRoute();
    document.querySelector('main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    scheduleIdle();
  });
  for (const event of ['pointerdown', 'keydown', 'wheel']) {
    document.addEventListener(event, scheduleIdle, { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    scheduleIdle();
    scheduleSlide();
  });
  window.addEventListener('hashchange', scheduleIdle);
  document.addEventListener('themechanged',scheduleIdle);
  scheduleIdle();
})();
