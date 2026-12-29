(() => {
  const idleTime = 30_000;
  const slideTime = 7_000;
  const dialog = document.querySelector('.showcase');
  const image = dialog.querySelector('.showcase-image');
  const label = dialog.querySelector('.showcase-label');
  const title = dialog.querySelector('.showcase-title');
  const credit = dialog.querySelector('.showcase-credit');

  const works = window.exhibitionGalleries.flatMap(gallery => gallery.works
    .filter(work => work.thumbnail && work.title?.trim())
    .map(work => ({
      image: work.guide || work.thumbnail,
      label: gallery.title,
      title: work.guideLabel?'농구 캐릭터 MBTI':work.title,
      credit: work.author+'  ·  '+work.category,
    })));
  const slides=[];
  const queues=window.exhibitionGalleries.map(g=>works.filter(w=>w.label===g.title));
  while(queues.some(row=>row.length)) {
    for(const row of queues)if(row.length)slides.push(row.shift());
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
