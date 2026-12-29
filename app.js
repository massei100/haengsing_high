function attachGuide(work,figure,info) {
  const open=element('button','guide-open',work.guideLabel||'게임 소개 포스터 보기');
  open.type='button';
  open.setAttribute('aria-haspopup','dialog');
  const dialog=element('dialog','guide-modal');
  dialog.setAttribute('aria-label',work.guideLabel||work.title+' 소개 포스터');
  const bar=element('div','guide-bar');
  const zoom=element('button','guide-tool','확대');
  const close=element('button','guide-tool','닫기 ×');
  zoom.type=close.type='button';
  const title=element('strong','guide-title',work.guideLabel||work.title);
  bar.append(title,zoom,close);
  const sheet=element('div','guide-page');
  const print=element('img','guide-image');
  print.alt=work.guideLabel||work.title+' · 학생이 만든 작품 소개';
  sheet.append(print);
  dialog.append(bar,sheet);
  function reset(){
    sheet.classList.remove('large');
    zoom.textContent='확대';
    zoom.setAttribute('aria-pressed','false');
    sheet.scrollTo(0,0);
  }
  open.onclick=()=>{
    if(!print.src)print.src=work.guide;
    dialog.showModal();
    reset();
  };
  zoom.onclick=()=>{
    if(sheet.classList.contains('large')){reset();return}
    sheet.classList.add('large');
    zoom.textContent='화면에 맞추기';
    zoom.setAttribute('aria-pressed','true');
  };
  print.onclick=()=>zoom.click();
  close.onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  info.append(open,dialog);
}
function mountPuzzle(work,figure,info) {
  const action=element('button','launch','게임 시작');
  action.type='button';
  action.onclick=()=>{
    
    const run=element('iframe','piece-asset puzzle');
    run.title=work.title;
    run.setAttribute('sandbox','allow-scripts');
    run.srcdoc=work.play;
    figure.replaceChildren(run);
    action.textContent='소개로 돌아가기';
    action.onclick=()=>renderWork(galleries.find(g=>g.id==='game'),Number(location.hash.split('/')[1])-1);
    run.focus();
  };
  info.append(action);
}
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
  media.append(themeArt(gallery));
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
    element('h1', 'hero-title', '상상에서'),
  );
  intro.querySelector('h1').append(element('span','hero-end','창작으로'));
  intro.append(element('p','ai-credit','학생들이 인공지능(AI)을 활용해 만든 작품입니다.'));
  const grid = element('nav', 'gallery-grid');
  grid.setAttribute('aria-label', '전시 작품관');
  grid.append(intro,...galleries.map(galleryCard));
  main.className = 'home-view';
  main.replaceChildren(grid);
  footNote.textContent = '카드를 터치해 작품관을 둘러보세요.';
  homeLink.setAttribute('aria-current', 'page');
  document.title = exhibitionTitle;
}

function workCard(work,index) {
  const item=element('li','work');
  const link=element('a','work-link');
  link.href=location.hash+'/'+(index+1);
  const thumbnail=element('img','work-thumbnail');
  thumbnail.loading='lazy';
  thumbnail.decoding='async';
  thumbnail.src=work.thumbnail;
  thumbnail.alt='';
  const caption=element('div','work-caption');
  caption.append(element('h2','work-title',work.title),element('p','work-author',work.author+'  ·  '+work.category));
  link.append(thumbnail,caption);
  if(work.guide)link.append(element('span','work-guide',work.guideLabel?'MBTI 성격표':work.kind==='link'?'포스터':'작품 소개'));
  item.append(link);
  return item;
}
function backTo(hash,label) {
  const back=element('a','back-link',label);
  back.href=hash;
  return back;
}
function renderGallery(gallery) {
  const intro=element('div','exhibit-header');
  const name=element('div','exhibit-name');
  name.append(englishLabel(gallery),element('h1','room-title',gallery.title));
  intro.append(name,element('p','room-tagline',gallery.tagline));
  const list=element('ul','works');
  list.classList.toggle('game-room',gallery.id==='game');
  intro.lastChild.textContent=gallery.tagline+' · '+gallery.works.length+'개 작품';
  const sectionStart=gallery.works.findIndex(work=>work.section);
  if(sectionStart>0){
    const count=gallery.works.length-sectionStart;
    intro.lastChild.textContent=gallery.tagline+' · '+gallery.works.length+'개 작품';
    const group=gallery.works[sectionStart].section;
    const note=element('li','material-heading');
    note.append(element('h2','material-title',group+' · '+count),
                element('p','material-intro',gallery.id==='game'?'캐릭터의 모습과 기술을 담은 기획안입니다.':'그림을 확대해 유형별 특징을 비교해 보세요.'));
    const cards=gallery.works.map(workCard);
    cards.splice(sectionStart,0,note);
    list.append(...cards);
  }else{
    list.append(...gallery.works.map(workCard));
  }
  main.className='room-view';
  main.style.setProperty('--room-color',gallery.color);
  main.replaceChildren(backTo('#home','‹  전체 작품관'),intro,list);
  footNote.textContent='작품을 선택하면 크게 볼 수 있어요.';
  homeLink.removeAttribute('aria-current');
  document.title=gallery.title+' | '+exhibitionTitle;
}
function penguinPoster(work) {
  const poster=element('button','penguin-poster');
  poster.type='button';
  poster.setAttribute('aria-label',work.title+' 애니메이션 다시 보기');
  poster.style.backgroundImage='url("'+work.poster+'")';
  const copy=element('span','copy');
  const title=element('span','poster-title');
  title.append(element('span','jump','펭귄'),element('span','dash','대시'));
  copy.append(element('span','eyebrow','ICE RUN ADVENTURE'),title);
  const keys=element('span','keys');
  keys.append(element('b','','화면 터치'),element('i','','또는'),element('b','','SPACE'),' → ',element('strong','','점프!'));
  poster.append(copy,element('span','goal','얼음 가시를 넘어 결승선까지!'),keys);
  poster.addEventListener('click',()=>{
    for(const animation of poster.getAnimations({subtree:true})){
      animation.currentTime=0;
      animation.play();
    }
  });
  return poster;
}
function renderWork(gallery,index) {
  const work=gallery.works[index];
  const toolbar=element('div','piece-nav');
  const previous=backTo('#'+gallery.id+'/'+((index+gallery.works.length-1)%gallery.works.length+1),'‹  이전');
  const next=backTo('#'+gallery.id+'/'+((index+1)%gallery.works.length+1),'다음  ›');
  toolbar.append(backTo('#'+gallery.id,'‹  '+gallery.title),previous,element('span','piece-position',(index+1)+' / '+gallery.works.length),next);
  const stage=element('section','piece-stage');
  const figure=element('div','piece-media');
  const info=element('div','piece-info');
  info.append(element('p','piece-category',work.author+'  ·  '+work.category),element('h1','piece-title',work.title));
  if(work.poster){
    figure.classList.add('poster-stage');
    figure.append(penguinPoster(work));
  }else if(work.kind==='video'){
    const video=element('video','piece-asset');
    video.controls=true;
    video.playsInline=true;
    video.loop=true;
    video.muted=true;
    video.poster=work.thumbnail;
    video.src=work.url;
    video.setAttribute('aria-label',work.title);
    figure.append(video);
    video.play().catch(()=>{video.controls=true});
    info.append(element('p','piece-note','소리는 재생 화면에서 켤 수 있어요.'));
  } else {
    const image=element('img','piece-asset');
    image.src=work.kind==='image'?work.url:work.thumbnail;
    image.alt=work.title;
    figure.append(image);
    if(work.kind==='image'){
      const zoom=element('button','launch','확대해서 보기');
      zoom.type='button';
      function toggleZoom(){
        const on=figure.classList.toggle('zoomed');
        zoom.textContent=on?'화면에 맞추기':'확대해서 보기';
        zoom.setAttribute('aria-pressed',String(on));
        if(!on)figure.scrollTo(0,0);
      }
      image.addEventListener('click',toggleZoom);
      zoom.addEventListener('click',toggleZoom);
      info.append(zoom);
    }
  }
  if(work.guide)attachGuide(work,figure,info);
  if(work.play)mountPuzzle(work,figure,info);
  if(work.kind==='link'){
      const action=work.presentation?'소개 보기':gallery.id==='game'?'게임 시작':'웹앱 열기';
      const launch=element('a','launch',action+' ↗');
      launch.href=work.url;
      launch.target='_blank';
      launch.rel='noopener noreferrer';
      info.append(launch,element('p','piece-note','새 탭에서 열립니다. 관람을 마치면 탭을 닫아 돌아오세요.'));
      if(work.poster){
        const replay=element('button','poster-replay','↻  다시 보기');
        replay.type='button';
        replay.onclick=()=>figure.querySelector('.penguin-poster').click();
        info.insertBefore(replay,launch);
      }
  }
  stage.append(figure,info);
  main.className='piece-view';
  main.style.setProperty('--room-color',gallery.color);
  main.replaceChildren(toolbar,stage);
  homeLink.removeAttribute('aria-current');
  footNote.textContent=exhibitionTitle;
  document.title=work.title+' | '+gallery.title;
}
function renderRoute(focusContent=false){
  main.querySelector('dialog[open]')?.close();
  const [id,part]=location.hash.slice(1).split('/');
  const gallery=galleries.find(g=>g.id===id);
  const index=Number(part)-1;
  const player=main.querySelector('video');
  if(player)player.pause();
  if(gallery&&Number.isInteger(index)&&gallery.works[index])renderWork(gallery,index);
  else if(gallery)renderGallery(gallery);
  else renderHome();
  if(focusContent){
    window.scrollTo(0,0);
    const target=previousGallery&&main.querySelector('a[href="#'+previousGallery.id+'"]');
    (gallery?main:target||main).focus({preventScroll:true});
  }
  previousGallery=gallery;
}
homeLink.href='#home';
document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]')||event.target.matches('video'))return;
  if(event.key==='Escape')location.hash=location.hash.split('/')[0]===location.hash?'home':location.hash.split('/')[0];
  if(main.className==='piece-view'&&['ArrowRight','ArrowLeft'].includes(event.key)){
    const links=main.querySelectorAll('.piece-nav a');
    links[event.key==='ArrowRight'?2:1].click();
  }
});

document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus()});
window.addEventListener('hashchange',()=>renderRoute(true));

const themes = [
  {id:'pixel',label:'픽셀 아케이드',colors:['#ffd76c','#8ae7ff','#ffaad8','#98f5e3','#d3bdff']},
  {id:'paper',label:'종이 공방',colors:['#174cb1','#943418','#145d54','#9f2820','#174cb1']},
  {id:'metal',label:'크롬 스튜디오',colors:['#ceff42','#ceff42','#ceff42','#ceff42','#ceff42']},
  {id:'clay',label:'클레이 팝',colors:['#673b8a','#1e6262','#305896','#87424e','#78431d']},
  {id:'ink',label:'블랙 잉크',colors:Array(5).fill('#ffdc68')}
];
const chooser = document.querySelector('.theme-choices');
let activeTheme;
let toggleReady=false;
function themeArt(gallery) {
  const order = galleries.indexOf(gallery);
  const windowBox = element('div','art-window');
  const sheet = element('img','art-source');
  sheet.src = themeImages[activeTheme.id];
  sheet.alt = '';
  sheet.draggable = false;
  sheet.style.setProperty('--col', order%2);
  sheet.style.setProperty('--row', Math.floor(order/2));
  windowBox.append(sheet);
  return windowBox;
}
function useTheme(index) {
  activeTheme = themes[index];
  document.documentElement.dataset.skin = activeTheme.id;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  galleries.forEach((g,j) => {g.color = activeTheme.colors[j]});
  Array.from(chooser.children).forEach((btn,n)=>btn.setAttribute('aria-pressed', String(n===index)));
  const hash = location.hash.slice(1).split('/')[0];
  const open = galleries.find(g=>g.id===hash);
  if (open) main.style.setProperty('--room-color',open.color);
  if (toggleReady){ renderRoute(); document.dispatchEvent(new Event('themechanged')); }
}
themes.forEach((theme,index)=>{
  const button=element('button','theme-btn');
  button.type='button';button.setAttribute('aria-label',theme.label);
  button.append(element('span','theme-num','0'+(index+1)),element('span','full-label',theme.label),element('span','short-label',['픽셀','종이','크롬','클레이','잉크'][index]));
  button.addEventListener('click',()=>useTheme(index));
  chooser.append(button);
});
const chosenStyle = new URLSearchParams(location.search).get('style') || 'ink';
useTheme(Math.max(0,themes.findIndex(item=>item.id===chosenStyle)));


toggleReady=true;
renderRoute();
