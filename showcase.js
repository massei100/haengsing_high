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
      credit: work.author,
    })));
  const slides = works.length ? works : window.exhibitionGalleries.map(gallery => ({
    image: gallery.cover,
    label: '전시 예시 이미지',
    title: gallery.title,
    credit: gallery.tagline,
  }));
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
    if (dialog.open || document.hidden || !slides.length) return;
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
  scheduleIdle();
})();
