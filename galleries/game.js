/* 각 파일의 works 배열이 해당 작품관의 전시 데이터를 소유합니다. */
(window.exhibitionGalleries ??= []).push({
  id: 'game',
  title: '게임',
  english: 'GAME STUDIO',
  tagline: '상상을 플레이하다',
  description: '학생들이 직접 만든 다양한 게임을 만나보는 작품관입니다.',
  cover: 'images/game-gallery.jpg',
  color: '#a0e7c7',
  // 작품마다 title(작품명), author(표시 이름), thumbnail(이미지 경로), url(실행 페이지 주소)을 지정합니다.
  works: [],
});
