const sidebar = document.querySelector('#sidebar');
const menuToggle = document.querySelector('.menu-toggle');

menuToggle.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
  menuToggle.textContent = isOpen ? '×' : '☰';
});

document.querySelectorAll('.accordion-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    button.closest('.nav-group').classList.toggle('open', !isOpen);
  });
});

document.querySelectorAll('.sidebar a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (link.closest('.subnav')) {
      link.closest('.nav-group').querySelector('.accordion-trigger').setAttribute('aria-expanded', 'true');
      link.closest('.nav-group').classList.add('open');
    }
    sidebar.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '메뉴 열기');
    menuToggle.textContent = '☰';
  });
});

const navLinks = [...document.querySelectorAll('.nav-link[data-section]')];
const sections = navLinks.map((link) => document.getElementById(link.dataset.section)).filter(Boolean);
const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.section === visible.target.id));
}, { rootMargin: '-15% 0px -65% 0px', threshold: [0, 0.1, 0.4] });
sections.forEach((section) => sectionObserver.observe(section));

// Verified PULSE items currently available in the local asset archive.
let contentItems = [
  { title: 'PULSE Concept Trailer', category: 'original', thumbnail: 'assets/pulse-concept-trailer-thumb.jpg', source: 'RESCENE Official YouTube', sourceUrl: 'https://www.youtube.com/watch?v=JCdkBe3d2b8', date: '2026-10-22', members: [] },
  { title: 'PULSE Concept Photo A · WONI', category: 'original', thumbnail: 'assets/pulse-woni-official.jpg', source: 'RESCENE Official Mnet Plus', sourceUrl: 'https://artist.mnetplus.world/main/stg/rescene-official/contents/6ad5d55f71a55b46a7487eb5', date: null, members: ['WONI'] },
  { title: 'PULSE Concept Photo A · LIV', category: 'original', thumbnail: 'assets/pulse-liv-official.jpg', source: 'RESCENE Official Mnet Plus', sourceUrl: 'https://artist.mnetplus.world/main/stg/rescene-official/contents/6ad5d5c471a55b46a7487eb9', date: null, members: ['LIV'] },
  { title: 'PULSE Concept Photo A · MINAMI', category: 'original', thumbnail: 'assets/pulse-minami-official.jpg', source: 'RESCENE Official Mnet Plus', sourceUrl: 'https://artist.mnetplus.world/main/stg/rescene-official/contents/6ad5d61471a55b46a7487ebd', date: null, members: ['MINAMI'] },
  { title: 'PULSE Concept Photo A · MAY', category: 'original', thumbnail: 'assets/pulse-may-official.jpg', source: 'RESCENE Official X', sourceUrl: 'https://x.com/RESCENEofficial/status/2112107234238898209', date: null, members: ['MAY'] },
  { title: 'PULSE Concept Photo A · ZENA', category: 'original', thumbnail: 'assets/pulse-zena-official.jpg', source: 'RESCENE Official X', sourceUrl: 'https://x.com/RESCENEofficial/status/2112107486152982850', date: null, members: ['ZENA'] }
];
const categoryNames = { 'music-show': '음악방송', original: '자체 콘텐츠', live: 'LIVE', external: '외부 콘텐츠', shorts: 'Shorts' };
const explorerSearch = document.querySelector('#content-search');
const memberFilter = document.querySelector('#member-filter');
const contentSort = document.querySelector('#content-sort');
const explorerStatus = document.querySelector('#explorer-status');
const explorerResults = document.querySelector('#explorer-results');
let activeCategory = 'all';

function renderContentExplorer() {
  const query = explorerSearch.value.trim().toLocaleLowerCase('ko');
  const member = memberFilter.value;
  const matches = contentItems.filter((item) => {
    const text = [item.title, item.source, categoryNames[item.category], ...item.members].filter(Boolean).join(' ').toLocaleLowerCase('ko');
    return (activeCategory === 'all' || item.category === activeCategory) && (!member || item.members.includes(member)) && (!query || text.includes(query));
  });
  const direction = contentSort.value === 'oldest' ? 1 : -1;
  matches.sort((a, b) => {
    if (!a.date && !b.date) return a.title.localeCompare(b.title);
    if (!a.date) return 1;
    if (!b.date) return -1;
    return direction * (Date.parse(a.date) - Date.parse(b.date));
  });
  explorerStatus.textContent = matches.length ? '표시 항목 ' + matches.length + '개' : '조건에 맞는 콘텐츠가 없습니다.';
  explorerResults.replaceChildren();
  matches.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'explorer-card';
    const visual = document.createElement('div');
    visual.className = 'explorer-card-visual';
    const image = document.createElement('img');
    image.src = item.thumbnail;
    image.alt = item.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      image.remove();
      const fallback = document.createElement('div');
      fallback.className = 'thumbnail-fallback';
      fallback.textContent = '이미지를 불러올 수 없습니다';
      visual.append(fallback);
    }, { once: true });
    visual.append(image);
    const details = document.createElement('div');
    details.className = 'explorer-card-details';
    const title = document.createElement('h3'); title.textContent = item.title;
    const meta = document.createElement('div'); meta.className = 'explorer-meta';
    [categoryNames[item.category], item.source, item.date, item.members.length ? item.members.join(', ') : ''].filter(Boolean).forEach((value) => {
      const span = document.createElement('span'); span.textContent = value; meta.append(span);
    });
    const source = document.createElement('a');
    source.href = item.sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = '공식 출처 ↗';
    source.setAttribute('aria-label', item.title + ' 공식 출처 열기');
    details.append(title, meta, source);
    card.append(visual, details); explorerResults.append(card);
  });
}

document.querySelectorAll('.category-filter').forEach((button) => button.addEventListener('click', () => {
  activeCategory = button.dataset.category;
  document.querySelectorAll('.category-filter').forEach((item) => {
    const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active));
  });
  renderContentExplorer();
}));
explorerSearch.addEventListener('input', renderContentExplorer);
memberFilter.addEventListener('change', renderContentExplorer);
contentSort.addEventListener('change', renderContentExplorer);
document.querySelector('#explorer-reset').addEventListener('click', () => {
  explorerSearch.value = ''; memberFilter.value = ''; contentSort.value = 'newest';
  activeCategory = 'all';
  document.querySelectorAll('.category-filter').forEach((button) => {
    const active = button.dataset.category === 'all'; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
  renderContentExplorer();
});
renderContentExplorer();

const platformFilters = document.querySelectorAll('.platform-filter');
let activeMediaPlatform = 'all';
function mediaCardPlatform(card) {
  if (card.dataset.platform) return card.dataset.platform;
  const host = new URL(card.href).hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtube.com' || host === 'youtu.be') return 'youtube';
  if (host === 'music.youtube.com') return 'youtube-music';
  if (host === 'tiktok.com') return 'tiktok';
  if (host === 'instagram.com') return 'instagram';
  if (host === 'x.com' || host === 'twitter.com') return 'x';
  if (host === 'spotify.com' || host.endsWith('.spotify.com')) return 'spotify';
  return '';
}
function renderMediaArchive(items) {
  const mediaGrid = document.querySelector('#media-grid');
  const mediaItems = items.filter((item) => item.surfaces.includes('media-archive'));
  mediaGrid.replaceChildren();
  if (!mediaItems.length) {
    showMediaArchiveEmpty('아직 등록된 미디어가 없습니다.');
    return;
  }
  mediaItems.forEach((item) => {
    const card = document.createElement('a');
    card.className = 'media-card';
    card.href = item.sourceUrl;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.dataset.platform = item.platform;
    card.hidden = activeMediaPlatform !== 'all' && activeMediaPlatform !== item.platform;
    const image = document.createElement('img');
    image.src = item.thumbnail;
    image.alt = item.altText || item.title;
    image.loading = 'lazy';
    const play = document.createElement('span');
    play.className = 'play';
    play.textContent = item.mediaType === 'video' ? '▶' : '↗';
    const label = document.createElement('span');
    label.className = 'media-label';
    label.textContent = item.mediaLabel || item.title;
    card.append(image, play, label);
    mediaGrid.append(card);
  });
  applyMediaArchiveFilter();
}
function showMediaArchiveEmpty(message) {
  const mediaGrid = document.querySelector('#media-grid');
  let status = mediaGrid.querySelector('.media-empty');
  if (!status) {
    status = document.createElement('div');
    status.className = 'media-empty';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    mediaGrid.append(status);
  }
  status.textContent = message;
}
function applyMediaArchiveFilter() {
  const cards = [...document.querySelectorAll('.editorial-media .media-card')];
  cards.forEach((card) => {
    card.hidden = activeMediaPlatform !== 'all' && mediaCardPlatform(card) !== activeMediaPlatform;
  });
  if (!cards.some((card) => !card.hidden)) {
    showMediaArchiveEmpty(cards.length ? '선택한 플랫폼의 미디어가 없습니다.' : '아직 등록된 미디어가 없습니다.');
  } else {
    document.querySelector('#media-grid .media-empty')?.remove();
  }
}
platformFilters.forEach((button) => button.addEventListener('click', () => {
  activeMediaPlatform = button.dataset.platform;
  platformFilters.forEach((item) => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  applyMediaArchiveFilter();
}));

// Keep the inline records as a file:// preview fallback; HTTP previews use the normalized JSON file.
fetch('data/media-archive.json')
  .then((response) => {
    if (!response.ok) throw new Error('Media archive data unavailable');
    return response.json();
  })
  .then((archive) => {
    const memberNames = new Map(archive.members.map((member) => [member.id, member.name]));
    contentItems = archive.items.filter((item) => item.surfaces.includes('content-explorer')).map((item) => ({
      ...item,
      date: item.publishedAt,
      members: item.memberIds.map((memberId) => memberNames.get(memberId)).filter(Boolean)
    }));
    renderContentExplorer();
    renderMediaArchive(archive.items);
  })
  .catch(() => showMediaArchiveEmpty('미디어를 불러오지 못했습니다.'));

const overlay = document.querySelector('.search-overlay');
const searchInput = document.querySelector('#search-input');
const searchPanel = document.querySelector('.search-panel');
const results = document.createElement('div');
results.className = 'search-results';
searchPanel.append(results);

function closeSearch() {
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  searchInput.value = '';
  results.replaceChildren();
}

document.querySelector('.search-button').addEventListener('click', () => {
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  searchInput.focus();
});
document.querySelector('.search-close').addEventListener('click', closeSearch);
overlay.addEventListener('click', (event) => { if (event.target === overlay) closeSearch(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeSearch(); });

function runSearch() {
  const query = searchInput.value.trim().toLocaleLowerCase('ko');
  results.replaceChildren();
  if (!query) return;
  const matches = [...document.querySelectorAll('main section[id], main article, main .mini-section')]
    .filter((element) => element.innerText.toLocaleLowerCase('ko').includes(query));
  if (!matches.length) {
    const empty = document.createElement('div');
    empty.className = 'no-results';
    empty.textContent = '일치하는 항목이 없습니다. 다른 검색어를 입력해 주세요.';
    results.append(empty);
    return;
  }
  matches.slice(0, 6).forEach((element) => {
    const target = element.closest('section[id]') || element;
    const link = document.createElement('a');
    link.href = `#${target.id || 'news'}`;
    link.textContent = (element.querySelector('h2, h3, strong')?.textContent || element.innerText.split('\n').find(Boolean) || '아카이브 항목').trim();
    link.addEventListener('click', closeSearch);
    results.append(link);
  });
}
searchInput.addEventListener('input', runSearch);
document.querySelector('.search-submit').addEventListener('click', runSearch);
searchInput.addEventListener('keydown', (event) => { if (event.key === 'Enter') runSearch(); });
const scheduleTypes = new Set(['MUSIC SHOW', 'LIVE', 'CONTENT', 'EVENT', 'RELEASE']);
const scheduleCategoryTypes = {
  MUSIC_SHOW: 'MUSIC SHOW', BROADCAST: 'CONTENT', RADIO: 'CONTENT', AWARDS: 'LIVE',
  FANSIGN: 'EVENT', VIDEO_CALL: 'EVENT', FANMEETING: 'EVENT', CONCERT: 'LIVE',
  FESTIVAL: 'LIVE', RELEASE: 'RELEASE', TEASER: 'CONTENT', CONTENT: 'CONTENT',
  MEMBER: 'CONTENT', BRAND: 'CONTENT', POPUP: 'EVENT', OTHER: 'EVENT'
};
const scheduleCategoryLabels = {
  MUSIC_SHOW: '음악방송', BROADCAST: '방송·예능', RADIO: '라디오', AWARDS: '시상식',
  FANSIGN: '팬사인회', VIDEO_CALL: '영상통화', FANMEETING: '팬미팅', CONCERT: '콘서트',
  FESTIVAL: '페스티벌', RELEASE: '컴백·발매', TEASER: '티저·화보', CONTENT: '자체 콘텐츠',
  MEMBER: '멤버 일정', BRAND: '브랜드·화보', POPUP: '팝업·프로모션', OTHER: '기타'
};
const scheduleMembers = new Set(['WONI', 'LIV', 'MINAMI', 'MAY', 'ZENA']);
const scheduleUI = {
  section: document.querySelector('#schedule'),
  dashboard: document.querySelector('.schedule-dashboard'),
  toolbar: document.querySelector('.schedule-toolbar'),
  filters: document.querySelector('.schedule-filters'),
  monthNote: document.querySelector('#schedule-month-note'),
  home: document.querySelector('#home-schedule-items'),
  count: document.querySelector('#schedule-count'),
  monthLabel: document.querySelector('#schedule-month-label'),
  calendar: document.querySelector('#schedule-calendar'),
  list: document.querySelector('#schedule-list'),
  detail: document.querySelector('#schedule-detail'),
  type: document.querySelector('#schedule-type'),
  member: document.querySelector('#schedule-member'),
  updated: document.querySelector('#schedule-updated'),
  period: document.querySelector('#schedule-period')
};
let officialSchedule = [];
let scheduleStatus = 'loading';
let scheduleUpdatedAt = null;
let scheduleView = 'calendar';
let selectedScheduleDate = null;
let selectedScheduleId = null;
let scheduleRequestId = 0;
let scheduleErrorDetail = '';
const todaySeoul = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const scheduleMonth = new Date(Number(todaySeoul.slice(0, 4)), Number(todaySeoul.slice(5, 7)) - 1, 1);

function isSafeHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}
function scheduleDateLabel(iso, options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('ko-KR', options).format(new Date(iso + 'T12:00:00+09:00'));
}
function scheduleMonthKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; }
function scheduleMonthLabel(date) { return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long' }).format(date); }
function formatScheduleTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '확인 시각 미기록' : new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Seoul' }).format(date);
}
function scheduleTime(event) {
  if (!event.startTime) return '';
  return event.endTime ? `${event.startTime}–${event.endTime} KST` : `${event.startTime} KST`;
}
function scheduleIsUndated(event) { return event.dateStatus === 'unconfirmed' || !event.date; }
function scheduleCompare(a, b) {
  const date = (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31');
  return date || (a.startTime || '99:99').localeCompare(b.startTime || '99:99') || a.title.localeCompare(b.title, 'ko');
}
function getFilteredSchedule() {
  const category = scheduleUI.type.value;
  const member = scheduleUI.member?.value || 'all';
  const period = scheduleUI.period.value;
  return officialSchedule.filter((event) => {
    if (category !== 'all' && event.category !== category) return false;
    if (member !== 'all' && !event.members.includes(member)) return false;
    if (period === 'undated') return scheduleIsUndated(event);
    if (scheduleIsUndated(event)) return false;
    if (period === 'today') return event.date === todaySeoul;
    if (period === 'past') return event.date < todaySeoul;
    if (period === 'upcoming') return event.date >= todaySeoul;
    return true;
  }).sort(scheduleCompare);
}
function createScheduleMeta(event) {
  const meta = document.createElement('div'); meta.className = 'schedule-event-meta';
  [event.date ? scheduleDateLabel(event.date) : '날짜 미정', scheduleTime(event), scheduleCategoryLabels[event.category], event.type, event.venue].filter(Boolean).forEach((value) => {
    const span = document.createElement('span'); span.textContent = value; meta.append(span);
  });
  return meta;
}
function resetScheduleSelection() {
  selectedScheduleDate = null;
  selectedScheduleId = null;
  if (scheduleUI.detail) scheduleUI.detail.replaceChildren();
}
function showScheduleDetail(event) {
  scheduleUI.detail.replaceChildren();
  const card = document.createElement('article');
  card.className = 'schedule-detail-card';
  card.dataset.eventId = event.id;

  const top = document.createElement('div'); top.className = 'schedule-detail-top';
  const eyebrow = document.createElement('div'); eyebrow.className = 'eyebrow'; eyebrow.textContent = event.type;
  const badge = document.createElement('span');
  const confirmed = Boolean(event.date) && event.dateStatus === 'confirmed';
  badge.className = 'schedule-badge ' + (confirmed ? 'is-confirmed' : 'is-tentative');
  badge.textContent = confirmed ? '날짜 확정' : (event.date ? '날짜 미확정' : '날짜 미정');
  top.append(eyebrow, badge);

  const title = document.createElement('h3'); title.textContent = event.title;
  const description = typeof event.description === 'string' ? event.description.trim() : '';

  const facts = document.createElement('dl'); facts.className = 'schedule-detail-facts';
  const rows = [
    ['날짜', event.date ? scheduleDateLabel(event.date, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }) : '미정'],
    ['시간', scheduleTime(event) || '미정'],
    ['일정 구분', scheduleCategoryLabels[event.category]],
    ['레거시 유형', event.type],
    ['장소', event.venue || '미정']
  ];
  if (event.status && event.status !== 'confirmed') {
    rows.push(['상태', ({ tentative: '예정', canceled: '취소', postponed: '연기' })[event.status] || event.status]);
  }
  rows.push(['마지막 확인', event.lastVerifiedAt ? formatScheduleTimestamp(event.lastVerifiedAt) + ' KST' : '확인 시각 미기록']);
  rows.forEach(([label, value]) => {
    const fact = document.createElement('div'); fact.className = 'schedule-fact';
    const term = document.createElement('dt'); term.textContent = label;
    const detail = document.createElement('dd'); detail.textContent = value;
    if (value === '미정') detail.classList.add('is-unconfirmed');
    fact.append(term, detail); facts.append(fact);
  });
  card.append(top, title);
  if (description) {
    const paragraph = document.createElement('p'); paragraph.className = 'schedule-detail-description';
    paragraph.textContent = description;
    card.append(paragraph);
  }
  card.append(facts);
  if (isSafeHttpsUrl(event.sourceUrl)) {
    const footer = document.createElement('div'); footer.className = 'schedule-detail-footer';
    const host = document.createElement('span'); host.className = 'schedule-detail-source';
    host.textContent = new URL(event.sourceUrl).hostname.replace(/^www\./, '');
    const source = document.createElement('a');
    source.href = event.sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer';
    source.textContent = '공식 출처에서 확인하기 ↗';
    source.setAttribute('aria-label', event.title + ' 공식 출처 새 탭에서 열기');
    footer.append(host, source); card.append(footer);
  }
  scheduleUI.detail.append(card);
}
function showScheduleDateDetail(iso, events) {
  scheduleUI.detail.replaceChildren();
  const group = document.createElement('div'); group.className = 'schedule-date-detail';
  const heading = document.createElement('h3');
  heading.textContent = scheduleDateLabel(iso, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }) + ' 일정';
  group.append(heading);
  events.forEach((event) => { const button = scheduleEventButton(event); button.classList.add('schedule-detail-event'); group.append(button); });
  scheduleUI.detail.append(group);
}
function showScheduleDateEmpty() {
  scheduleUI.detail.replaceChildren();
  const empty = document.createElement('div'); empty.className = 'schedule-detail-empty';
  empty.textContent = '선택한 날짜에 등록된 공식 일정이 없습니다.';
  scheduleUI.detail.append(empty);
}
function showScheduleDetailPlaceholder() {
  if (scheduleUI.detail.children.length) return;
  const empty = document.createElement('div'); empty.className = 'schedule-detail-empty';
  empty.textContent = '일정을 선택하면 날짜, 시간, 장소와 공식 출처가 이곳에 표시됩니다.';
  scheduleUI.detail.append(empty);
}
function scheduleEventButton(event) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'schedule-event-chip';
  button.textContent = event.title; button.title = event.title;
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedScheduleDate = event.date || null;
    selectedScheduleId = event.id;
    renderSchedule();
    showScheduleDetail(event);
  });
  return button;
}
function renderScheduleCalendar(events) {
  scheduleUI.calendar.replaceChildren();
  const year = scheduleMonth.getFullYear(), month = scheduleMonth.getMonth();
  scheduleUI.monthLabel.textContent = scheduleMonthLabel(scheduleMonth);
  const weekdays = ['월', '화', '수', '목', '금', '토', '일'];
  weekdays.forEach((day) => { const label = document.createElement('div'); label.className = 'schedule-weekday'; label.textContent = day; scheduleUI.calendar.append(label); });
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstWeekday; i++) { const blank = document.createElement('div'); blank.className = 'schedule-day is-blank'; blank.setAttribute('aria-hidden', 'true'); scheduleUI.calendar.append(blank); }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cell = document.createElement('div'); cell.className = 'schedule-day'; cell.dataset.date = iso;
    if (iso === todaySeoul) cell.classList.add('is-today');
    if (iso === selectedScheduleDate) cell.classList.add('is-selected');
    const daily = events.filter((event) => event.date === iso);
    if (daily.length) cell.classList.add('has-events');
    const dateButton = document.createElement('button');
    dateButton.type = 'button'; dateButton.className = 'schedule-day-number'; dateButton.textContent = String(day);
    dateButton.setAttribute('aria-label', scheduleDateLabel(iso, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }) + (daily.length ? `, 일정 ${daily.length}개` : ', 일정 없음'));
    cell.append(dateButton);
    if (daily.length) {
      const markers = document.createElement('div'); markers.className = 'schedule-day-events';
      daily.slice(0, 2).forEach((event) => markers.append(scheduleEventButton(event)));
      if (daily.length > 2) { const more = document.createElement('span'); more.className = 'schedule-more'; more.textContent = '+' + (daily.length - 2); markers.append(more); }
      cell.append(markers);
    }
    dateButton.addEventListener('click', () => {
      selectedScheduleDate = iso;
      selectedScheduleId = daily.length === 1 ? daily[0].id : null;
      renderScheduleCalendar(events);
      if (daily.length === 1) showScheduleDetail(daily[0]);
      else if (daily.length > 1) showScheduleDateDetail(iso, daily);
      else showScheduleDateEmpty();
    });
    scheduleUI.calendar.append(cell);
  }
  const remainder = (firstWeekday + daysInMonth) % 7;
  if (remainder) for (let i = remainder; i < 7; i++) { const blank = document.createElement('div'); blank.className = 'schedule-day is-blank'; blank.setAttribute('aria-hidden', 'true'); scheduleUI.calendar.append(blank); }
}
function renderScheduleList(events, heading = '') {
  scheduleUI.list.replaceChildren();
  if (heading) { const h = document.createElement('h3'); h.className = 'schedule-list-heading'; h.textContent = heading; scheduleUI.list.append(h); }
  if (!events.length) {
    const empty = document.createElement('p'); empty.className = 'schedule-list-empty';
    empty.textContent = '이 조건에 해당하는 공식 일정이 없습니다.';
    scheduleUI.list.append(empty); return;
  }
  events.forEach((event) => {
    const row = document.createElement('button'); row.type = 'button'; row.className = 'schedule-list-row';
    row.dataset.eventId = event.id;
    if (event.id === selectedScheduleId) row.classList.add('is-selected');
    const date = document.createElement('span'); date.className = 'schedule-list-date';
    date.textContent = event.date ? scheduleDateLabel(event.date, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }) : '날짜 미정';
    const info = document.createElement('span'); info.className = 'schedule-list-info';
    const title = document.createElement('strong'); title.textContent = event.title;
    info.append(title, createScheduleMeta(event)); row.append(date, info);
    row.addEventListener('click', () => {
      selectedScheduleDate = event.date || null;
      selectedScheduleId = event.id;
      renderSchedule();
      showScheduleDetail(event);
    });
    scheduleUI.list.append(row);
  });
}
function scheduleStatePanel(kind, title, detail, actionLabel = '') {
  const panel = document.createElement('div');
  panel.className = 'schedule-state is-' + kind;
  panel.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  const mark = document.createElement('span'); mark.className = 'schedule-state-mark'; mark.setAttribute('aria-hidden', 'true');
  mark.textContent = kind === 'error' ? '!' : (kind === 'loading' ? '◌' : '✳');
  const copy = document.createElement('div');
  const strong = document.createElement('strong'); strong.textContent = title;
  const note = document.createElement('span'); note.textContent = detail;
  copy.append(strong, note);
  panel.append(mark, copy);
  if (actionLabel) {
    const action = document.createElement('button'); action.type = 'button'; action.className = 'schedule-state-action'; action.textContent = actionLabel;
    action.addEventListener('click', () => loadOfficialSchedule());
    panel.append(action);
  }
  return panel;
}
function setScheduleStateView(kind, title, detail, actionLabel = '') {
  scheduleUI.dashboard.querySelectorAll('.schedule-state').forEach((node) => node.remove());
  if (scheduleUI.toolbar) scheduleUI.toolbar.hidden = true;
  if (scheduleUI.filters) scheduleUI.filters.hidden = true;
  if (scheduleUI.monthNote) scheduleUI.monthNote.hidden = true;
  scheduleUI.calendar.hidden = true;
  scheduleUI.list.hidden = true;
  scheduleUI.detail.hidden = true;
  scheduleUI.detail.replaceChildren();
  scheduleUI.calendar.before(scheduleStatePanel(kind, title, detail, actionLabel));
}
function clearScheduleStateView() {
  scheduleUI.dashboard.querySelectorAll('.schedule-state').forEach((node) => node.remove());
  if (scheduleUI.toolbar) scheduleUI.toolbar.hidden = false;
  if (scheduleUI.filters) scheduleUI.filters.hidden = false;
  scheduleUI.detail.hidden = false;
}
function nearestScheduleMonth(events, from) {
  const dated = events.filter((event) => event.date && event.dateStatus === 'confirmed').sort(scheduleCompare);
  if (!dated.length) return null;
  const fromKey = scheduleMonthKey(from);
  const target = dated.find((event) => event.date.slice(0, 7) >= fromKey) || dated[dated.length - 1];
  return new Date(Number(target.date.slice(0, 4)), Number(target.date.slice(5, 7)) - 1, 1);
}
function updateScheduleMonthNote(monthEvents, datedEvents, filteredCount) {
  const note = scheduleUI.monthNote;
  if (!note) return;
  note.replaceChildren();
  if (monthEvents.length) { note.hidden = true; return; }
  if (filteredCount === 0) {
    const none = document.createElement('span');
    none.textContent = '선택한 조건에 맞는 일정이 없습니다. 일정 구분이나 기간을 바꿔 다시 확인해 주세요.';
    note.append(none); note.hidden = false; return;
  }
  const text = document.createElement('span');
  text.textContent = `${scheduleMonthLabel(scheduleMonth)}에는 등록된 일정이 없습니다.`;
  note.append(text);
  const target = nearestScheduleMonth(datedEvents, scheduleMonth);
  if (target) {
    const jump = document.createElement('button'); jump.type = 'button'; jump.className = 'schedule-month-jump';
    jump.textContent = `${scheduleMonthLabel(target)} 일정 보기 →`;
    jump.addEventListener('click', () => {
      scheduleMonth.setFullYear(target.getFullYear(), target.getMonth(), 1);
      resetScheduleSelection();
      renderSchedule();
    });
    note.append(jump);
  }
  note.hidden = false;
}
function renderHomeSchedule() {
  if (!scheduleUI.home) return;
  scheduleUI.home.replaceChildren();
  if (scheduleStatus === 'loading') {
    const message = document.createElement('p'); message.className = 'schedule-loading';
    message.textContent = '공식 일정을 불러오는 중입니다.';
    scheduleUI.home.append(message); return;
  }
  if (scheduleStatus === 'error') {
    const filePreview = window.location.protocol === 'file:';
    const wrap = document.createElement('div'); wrap.className = 'home-schedule-state is-error'; wrap.setAttribute('role', 'alert');
    const message = document.createElement('p');
    message.textContent = filePreview ? '공식 일정은 로컬 HTTP 서버로 실행해야 불러올 수 있습니다.' : '공식 일정 데이터에 연결할 수 없습니다.';
    wrap.append(message);
    if (!filePreview) {
      const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'home-schedule-retry'; retry.textContent = '다시 불러오기';
      retry.addEventListener('click', () => loadOfficialSchedule());
      wrap.append(retry);
    }
    scheduleUI.home.append(wrap); return;
  }
  if (!officialSchedule.length) {
    const wrap = document.createElement('div'); wrap.className = 'home-schedule-state is-empty';
    const message = document.createElement('p'); message.textContent = '등록된 공식 일정이 아직 없습니다.';
    const note = document.createElement('small'); note.textContent = '공식 출처가 확인된 일정이 준비되면 날짜순으로 이곳에 표시됩니다.';
    wrap.append(message, note); scheduleUI.home.append(wrap); return;
  }
  const today = officialSchedule.filter((event) => event.date === todaySeoul).sort(scheduleCompare);
  const upcoming = officialSchedule.filter((event) => event.date && event.date > todaySeoul).sort(scheduleCompare).slice(0, 2);
  const undated = officialSchedule.filter(scheduleIsUndated).sort(scheduleCompare);
  const columns = [
    { label: 'TODAY', events: today, empty: '오늘 등록된 일정이 없습니다.' },
    { label: 'UP NEXT', events: upcoming, empty: '다가오는 확정 일정이 없습니다.' },
    { label: 'DATE TO BE CONFIRMED', events: undated, empty: '날짜 미정 일정이 없습니다.' }
  ];
  columns.forEach((column) => {
    const block = document.createElement('div'); block.className = 'home-schedule-block';
    const label = document.createElement('span'); label.className = 'home-schedule-label'; label.textContent = column.label; block.append(label);
    if (column.events.length) column.events.forEach((event) => {
      const item = document.createElement('button'); item.type = 'button'; item.className = 'home-schedule-event'; item.title = event.title;
      const title = document.createElement('strong'); title.textContent = event.title;
      const meta = document.createElement('small');
      meta.textContent = [event.date ? scheduleDateLabel(event.date, { month: 'short', day: 'numeric', timeZone: 'Asia/Seoul' }) : '날짜 미정', scheduleTime(event), event.type].filter(Boolean).join(' · ');
      item.append(title, meta);
      item.addEventListener('click', () => {
        scheduleUI.type.value = 'all';
        if (scheduleUI.member) scheduleUI.member.value = 'all';
        if (scheduleIsUndated(event)) {
          scheduleUI.period.value = 'undated'; scheduleView = 'list';
          selectedScheduleDate = null; selectedScheduleId = event.id;
        } else {
          scheduleUI.period.value = 'all'; scheduleView = 'calendar';
          scheduleMonth.setFullYear(Number(event.date.slice(0, 4)), Number(event.date.slice(5, 7)) - 1, 1);
          selectedScheduleDate = event.date; selectedScheduleId = event.id;
        }
        scheduleUI.detail.replaceChildren();
        renderSchedule();
        showScheduleDetail(event);
        scheduleUI.section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      block.append(item);
    }); else { const empty = document.createElement('p'); empty.textContent = column.empty; block.append(empty); }
    scheduleUI.home.append(block);
  });
}
function renderSchedule() {
  if (!scheduleUI.home || !scheduleUI.calendar) return;
  renderHomeSchedule();
  if (scheduleStatus === 'loading') {
    scheduleUI.dashboard.dataset.state = 'loading';
    scheduleUI.count.textContent = '불러오는 중';
    setScheduleStateView('loading', '공식 일정을 불러오는 중입니다.', 'data/schedule.json에서 확인된 일정을 정리하고 있습니다.');
    return;
  }
  if (scheduleStatus === 'error') {
    const filePreview = window.location.protocol === 'file:';
    scheduleUI.dashboard.dataset.state = 'error';
    scheduleUI.count.textContent = '불러오기 실패';
    setScheduleStateView('error', '일정 데이터를 불러오지 못했습니다.', scheduleErrorDetail || 'data/schedule.json에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.', filePreview ? '' : '다시 불러오기');
    return;
  }
  if (!officialSchedule.length) {
    scheduleUI.dashboard.dataset.state = 'empty';
    scheduleUI.count.textContent = '0개 일정';
    setScheduleStateView('empty', '등록된 공식 일정이 아직 없습니다.', '공식 출처가 확인된 일정이 준비되면 날짜순으로 이곳에 표시됩니다.');
    return;
  }

  clearScheduleStateView();
  scheduleUI.dashboard.dataset.state = 'ready';
  if (scheduleUI.updated) scheduleUI.updated.textContent = scheduleUpdatedAt ? `데이터 갱신 · ${formatScheduleTimestamp(scheduleUpdatedAt)} KST` : '데이터 갱신 시각 미기록';
  const events = getFilteredSchedule();
  const type = scheduleUI.type.value, period = scheduleUI.period.value;
  const total = officialSchedule.length;
  scheduleUI.count.textContent = events.length === total ? `${total}개 일정` : `${events.length}개 일정 · 전체 ${total}개`;
  document.querySelectorAll('[data-schedule-view]').forEach((button) => {
    const active = button.dataset.scheduleView === scheduleView;
    button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('active', active);
  });

  if (period === 'undated') {
    scheduleUI.monthLabel.textContent = '날짜 미정 일정';
    scheduleUI.calendar.hidden = true; scheduleUI.list.hidden = false;
    if (scheduleUI.monthNote) scheduleUI.monthNote.hidden = true;
    renderScheduleList(events, '날짜 미정 일정');
  } else if (scheduleView === 'calendar') {
    scheduleUI.calendar.hidden = false; scheduleUI.list.hidden = true;
    const datedEvents = events.filter((event) => event.date && event.dateStatus === 'confirmed');
    renderScheduleCalendar(datedEvents);
    const monthKey = scheduleMonthKey(scheduleMonth);
    const monthEvents = datedEvents.filter((event) => event.date.slice(0, 7) === monthKey);
    updateScheduleMonthNote(monthEvents, datedEvents, events.length);
  } else {
    scheduleUI.calendar.hidden = true; scheduleUI.list.hidden = false;
    scheduleUI.monthLabel.textContent = scheduleMonthLabel(scheduleMonth);
    if (scheduleUI.monthNote) scheduleUI.monthNote.hidden = true;
    renderScheduleList(events);
  }
  showScheduleDetailPlaceholder();
}
function normalizeScheduleEvent(event) {
  if (!event || typeof event !== 'object') return null;
  const validDate = event.date === null || (typeof event.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(event.date) && !Number.isNaN(Date.parse(event.date + 'T00:00:00Z')) && new Date(event.date + 'T00:00:00Z').toISOString().slice(0, 10) === event.date);
  const validDateStatus = event.dateStatus === 'confirmed' || event.dateStatus === 'unconfirmed';
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  const validTime = event.startTime === null || (typeof event.startTime === 'string' && timePattern.test(event.startTime));
  const endTime = event.endTime === undefined ? null : event.endTime;
  const validEndTime = endTime === null || (typeof endTime === 'string' && timePattern.test(endTime) && typeof event.startTime === 'string' && endTime > event.startTime);
  const validDescription = event.description === undefined || event.description === null || typeof event.description === 'string';
  const validCategory = typeof event.category === 'string' && Object.hasOwn(scheduleCategoryTypes, event.category);
  const validMembers = Array.isArray(event.members) && event.members.every((member) => scheduleMembers.has(member)) && new Set(event.members).size === event.members.length;
  const validStatus = ['confirmed', 'tentative', 'canceled', 'postponed'].includes(event.status);
  const validVerifiedAt = event.lastVerifiedAt === null || (typeof event.lastVerifiedAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(event.lastVerifiedAt) && !Number.isNaN(Date.parse(event.lastVerifiedAt)));
  if (typeof event.id !== 'string' || !event.id.trim() || typeof event.title !== 'string' || !event.title.trim() || !validCategory || !scheduleTypes.has(event.type) || scheduleCategoryTypes[event.category] !== event.type || !validMembers || !validStatus || !validDate || !validDateStatus || !validTime || !validEndTime || !validDescription || !validVerifiedAt || !isSafeHttpsUrl(event.sourceUrl) || (event.venue !== null && typeof event.venue !== 'string')) return null;
  return {
    id: event.id.trim(), date: event.date,
    dateStatus: event.date ? (event.dateStatus === 'unconfirmed' ? 'unconfirmed' : 'confirmed') : 'unconfirmed',
    startTime: event.startTime, endTime, title: event.title.trim(), type: event.type,
    category: event.category, members: event.members, status: event.status,
    venue: event.venue ? event.venue.trim() : null, sourceUrl: event.sourceUrl,
    description: typeof event.description === 'string' ? event.description : null,
    lastVerifiedAt: event.lastVerifiedAt
  };
}
function scheduleLoadError(detail, cause) {
  const error = new Error(cause ? detail + ' (' + (cause.message || cause) + ')' : detail);
  error.scheduleDetail = detail;
  if (cause) error.cause = cause;
  return error;
}
async function loadOfficialSchedule() {
  const requestId = ++scheduleRequestId;
  const requestUrl = new URL('data/schedule.json', document.baseURI).href;
  scheduleStatus = 'loading';
  scheduleErrorDetail = '';
  renderSchedule();
  // file:// pages cannot read data/schedule.json directly; data-backed features require the local HTTP server documented in README.md.
  if (window.location.protocol === 'file:') {
    console.warn('SCHEDULE requires http(s). Start the local server with: bun scripts/serve.mjs (or node scripts/serve.mjs).', requestUrl);
    scheduleErrorDetail = 'file:// 환경에서는 data/schedule.json을 읽을 수 없습니다. README.md의 로컬 HTTP 서버 실행 방법(bun scripts/serve.mjs 또는 node scripts/serve.mjs)으로 페이지를 열어 주세요.';
    officialSchedule = [];
    scheduleStatus = 'error';
    resetScheduleSelection();
    renderSchedule();
    return;
  }
  try {
    let response;
    try {
      response = await fetch('data/schedule.json', { cache: 'no-store', headers: { Accept: 'application/json' } });
    } catch (error) {
      throw scheduleLoadError('data/schedule.json 요청에 실패했습니다. 네트워크 연결을 확인해 주세요.', error);
    }
    if (!response.ok) throw scheduleLoadError(`data/schedule.json 응답 오류(HTTP ${response.status})가 발생했습니다. 잠시 후 다시 시도해 주세요.`);
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw scheduleLoadError('data/schedule.json 응답을 JSON으로 해석하지 못했습니다. 파일 형식을 확인해 주세요.', error);
    }
    const entries = Array.isArray(payload) ? payload : payload && payload.events;
    if (!Array.isArray(entries)) throw scheduleLoadError('data/schedule.json에 일정을 담은 events 배열이 없습니다.');
    if (requestId !== scheduleRequestId) return;
    scheduleUpdatedAt = typeof payload?.updatedAt === 'string' ? payload.updatedAt : null;
    officialSchedule = entries.map(normalizeScheduleEvent).filter(Boolean);
    if (officialSchedule.length !== entries.length) console.warn('Some invalid schedule entries were skipped.');
    scheduleStatus = 'ready';
    const dated = officialSchedule.filter((event) => event.date && event.dateStatus === 'confirmed');
    const monthsWithEvents = new Set(dated.map((event) => event.date.slice(0, 7)));
    if (dated.length && !monthsWithEvents.has(scheduleMonthKey(scheduleMonth))) {
      const target = nearestScheduleMonth(dated, new Date(Number(todaySeoul.slice(0, 4)), Number(todaySeoul.slice(5, 7)) - 1, 1));
      if (target) scheduleMonth.setFullYear(target.getFullYear(), target.getMonth(), 1);
    }
    resetScheduleSelection();
    renderSchedule();
  } catch (error) {
    if (requestId !== scheduleRequestId) return;
    scheduleErrorDetail = error && error.scheduleDetail ? error.scheduleDetail : 'data/schedule.json에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.';
    console.error('Could not load official schedule JSON:', requestUrl, error);
    officialSchedule = [];
    scheduleStatus = 'error';
    resetScheduleSelection();
    renderSchedule();
  }
}
document.querySelector('#schedule-prev').addEventListener('click', () => { scheduleMonth.setMonth(scheduleMonth.getMonth() - 1); resetScheduleSelection(); renderSchedule(); });
document.querySelector('#schedule-next').addEventListener('click', () => { scheduleMonth.setMonth(scheduleMonth.getMonth() + 1); resetScheduleSelection(); renderSchedule(); });
document.querySelector('#schedule-today').addEventListener('click', () => {
  scheduleMonth.setFullYear(Number(todaySeoul.slice(0, 4)), Number(todaySeoul.slice(5, 7)) - 1, 1);
  resetScheduleSelection();
  selectedScheduleDate = todaySeoul;
  renderSchedule();
});
document.querySelectorAll('[data-schedule-view]').forEach((button) => button.addEventListener('click', () => { scheduleView = button.dataset.scheduleView; resetScheduleSelection(); renderSchedule(); }));
scheduleUI.type.addEventListener('change', () => { resetScheduleSelection(); renderSchedule(); });
scheduleUI.member?.addEventListener('change', () => { resetScheduleSelection(); renderSchedule(); });
scheduleUI.period.addEventListener('change', () => { resetScheduleSelection(); renderSchedule(); });
loadOfficialSchedule();

// The collector stores headline metadata and links readers to the publisher's article.
const newsUI = {
  list: document.querySelector('#news-list'), home: document.querySelector('#home-latest-list'),
  keyword: document.querySelector('#news-keyword'), publisher: document.querySelector('#news-publisher'),
  period: document.querySelector('#news-period'), updated: document.querySelector('#news-updated'),
  refresh: document.querySelector('#news-refresh'),
  navCount: document.querySelector('.nav-link[data-section="news"] .nav-count')
};
const NEWS_DATA_URL = 'data/public-news.json';
const NEWS_REFRESH_MS = 15 * 60 * 1000;
let newsArticles = [];
let newsStatus = 'loading';
let newsRefreshing = false;
let newsUpdatedAt = null;
let newsRequestId = 0;

// Only the four public fields leave this function; extra payload fields are ignored.
function normalizeNewsArticles(records) {
  const byIdentity = new Map();
  records.forEach((article) => {
    if (!article || typeof article.title !== 'string' || typeof article.publisher !== 'string' || typeof article.url !== 'string') return;
    const title = article.title.trim();
    const publisher = article.publisher.trim();
    if (!title || !publisher) return;
    let url;
    try { url = new URL(article.url); } catch { return; }
    if (url.protocol !== 'https:') return;
    const canonical = `${url.origin}${url.pathname.replace(/\/$/, '')}${url.search}`;
    if (byIdentity.has(canonical)) return;
    const publishedAt = typeof article.publishedAt === 'string' && article.publishedAt.trim() ? article.publishedAt.trim() : null;
    byIdentity.set(canonical, { title, publisher, publishedAt, url: url.href });
  });
  return [...byIdentity.values()].sort((a, b) => {
    const dateA = Date.parse(a.publishedAt || '');
    const dateB = Date.parse(b.publishedAt || '');
    if (!Number.isFinite(dateA) && !Number.isFinite(dateB)) return 0;
    if (!Number.isFinite(dateA)) return 1;
    if (!Number.isFinite(dateB)) return -1;
    return dateB - dateA;
  });
}

function formatNewsDate(value) {
  if (!value) return '날짜 미확인';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '날짜 미확인';
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' }).format(date);
}
function formatNewsTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '업데이트 시각 미확인';
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' }).format(date);
}
function makeNewsCard(article, compact = false) {
  const card = document.createElement('article');
  card.className = compact ? 'home-news-item' : 'news-item';
  const meta = document.createElement('div');
  meta.className = 'news-item-meta';
  const publisher = document.createElement('span');
  publisher.className = 'news-publisher-name';
  publisher.textContent = article.publisher || '출처 미상';
  const date = document.createElement('time');
  date.textContent = formatNewsDate(article.publishedAt);
  if (article.publishedAt && !Number.isNaN(new Date(article.publishedAt).getTime())) date.dateTime = article.publishedAt;
  meta.append(publisher, date);
  const title = document.createElement('a');
  title.className = 'news-item-title';
  title.href = article.url;
  title.target = '_blank';
  title.rel = 'noopener noreferrer';
  title.textContent = article.title;
  title.setAttribute('aria-label', `${article.title} — ${article.publisher || '원문'} 새 탭에서 열기`);
  card.append(meta, title);
  return card;
}
function newsMessage(className, text) {
  const message = document.createElement('p'); message.className = className; message.textContent = text; return message;
}
function newsEmptyBlock(indexText, titleText, detailText, extraClass = '') {
  const block = document.createElement('div');
  block.className = 'news-empty' + (extraClass ? ' ' + extraClass : '');
  const index = document.createElement('span'); index.className = 'news-empty-index'; index.textContent = indexText;
  const title = document.createElement('p'); title.textContent = titleText;
  const detail = document.createElement('span'); detail.textContent = detailText;
  block.append(index, title, detail);
  if (extraClass === 'news-empty-real' || extraClass === 'news-empty-home') {
    const sourceLink = document.createElement('a');
    sourceLink.className = 'news-source-link';
    sourceLink.href = 'https://www.allkpop.com/hub/group/rescene';
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'allkpop RESCENE 보도 페이지 열기 ↗';
    block.append(sourceLink);
  }
  return block;
}
function newsErrorBlock(scope) {
  const block = document.createElement('div');
  block.className = 'news-error news-error-' + scope;
  block.setAttribute('role', 'alert');
  const index = document.createElement('span'); index.className = 'news-empty-index'; index.textContent = 'CONNECTION / ERROR';
  const title = document.createElement('p');
  title.textContent = scope === 'home' ? '최신 뉴스를 불러오지 못했습니다.' : '뉴스 데이터를 불러오지 못했습니다.';
  const detail = document.createElement('span');
  detail.textContent = 'data/public-news.json에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.';
  const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'news-retry'; retry.textContent = '다시 시도';
  retry.addEventListener('click', () => loadNews());
  block.append(index, title, detail, retry);
  return block;
}
function syncNewsPublisherOptions() {
  const select = newsUI.publisher;
  if (!select) return;
  const previous = select.value;
  const publishers = [...new Set(newsArticles.map((article) => article.publisher))].sort((a, b) => a.localeCompare(b, 'ko'));
  select.replaceChildren();
  const all = document.createElement('option'); all.value = ''; all.textContent = '모든 언론사';
  select.append(all);
  publishers.forEach((name) => { const option = document.createElement('option'); option.value = name; option.textContent = name; select.append(option); });
  select.value = publishers.includes(previous) ? previous : '';
}
function renderNewsFooter() {
  if (newsUI.updated) {
    if (newsStatus === 'loading') {
      newsUI.updated.textContent = '뉴스 피드를 확인하는 중…';
    } else if (newsStatus === 'error') {
      newsUI.updated.textContent = '업데이트 실패 · 연결을 확인한 뒤 다시 시도해 주세요.';
    } else if (newsRefreshing) {
      newsUI.updated.textContent = '새로고침 중… 잠시만 기다려 주세요.';
    } else if (newsUpdatedAt) {
      newsUI.updated.textContent = `마지막 업데이트 ${formatNewsTimestamp(newsUpdatedAt)} KST · 15분마다 자동 갱신`;
    } else {
      newsUI.updated.textContent = '업데이트 기록 없음 · 15분마다 자동 갱신';
    }
  }
  if (newsUI.refresh) {
    const busy = newsStatus === 'loading' || newsRefreshing;
    newsUI.refresh.disabled = busy;
    newsUI.refresh.setAttribute('aria-busy', String(busy));
    newsUI.refresh.textContent = busy ? '불러오는 중…' : '새로고침 ↻';
  }
}
function renderHomeNews() {
  if (!newsUI.home) return;
  newsUI.home.replaceChildren();
  if (newsStatus === 'loading') { newsUI.home.append(newsMessage('news-loading', '최신 뉴스를 불러오는 중입니다.')); return; }
  if (newsStatus === 'error') { newsUI.home.append(newsErrorBlock('home')); return; }
  if (!newsArticles.length) {
    newsUI.home.append(newsEmptyBlock('FIELD NOTES / 00', '자동으로 표시할 수 있는 공개 뉴스 피드가 없습니다.', '언론사의 원문 페이지에서 RESCENE 관련 보도를 확인할 수 있습니다.', 'news-empty-home'));
    return;
  }
  newsArticles.slice(0, 4).forEach((article) => newsUI.home.append(makeNewsCard(article, true)));
}
function renderNews() {
  if (!newsUI.list) return;
  syncNewsPublisherOptions();
  const total = newsArticles.length;
  const query = newsUI.keyword.value.trim().toLocaleLowerCase('ko');
  const publisher = newsUI.publisher.value;
  const days = Number(newsUI.period.value) || 0;
  const cutoff = days ? Date.now() - days * 86400000 : 0;
  const filtered = newsArticles.filter((article) => {
    const text = [article.title, article.publisher].join(' ').toLocaleLowerCase('ko');
    const time = article.publishedAt ? Date.parse(article.publishedAt) : NaN;
    return (!query || text.includes(query)) && (!publisher || article.publisher === publisher) && (!cutoff || (Number.isFinite(time) && time >= cutoff));
  });

  newsUI.list.replaceChildren();
  if (newsStatus === 'loading') {
    newsUI.list.append(newsMessage('news-loading', '뉴스를 불러오는 중입니다.'));
  } else if (newsStatus === 'error') {
    newsUI.list.append(newsErrorBlock('list'));
  } else if (!total) {
    newsUI.list.append(newsEmptyBlock('FIELD NOTES / 00', '자동으로 표시할 수 있는 공개 뉴스 피드가 없습니다.', '허가된 피드가 제공되면 제목과 언론사, 날짜, 원문 링크를 이곳에 표시합니다.', 'news-empty-real'));
  } else if (!filtered.length) {
    newsUI.list.append(newsEmptyBlock(`FILTERED / 00 · TOTAL ${String(total).padStart(2, '0')}`, '조건에 맞는 뉴스가 없습니다.', '검색어나 언론사·기간 필터를 바꿔 다시 확인해 주세요.', 'news-empty-filter'));
  } else {
    filtered.forEach((article) => newsUI.list.append(makeNewsCard(article)));
  }
  renderHomeNews();
  renderNewsFooter();
  if (newsUI.navCount) newsUI.navCount.textContent = newsStatus === 'ready' ? String(total).padStart(2, '0') : '--';
}
async function loadNews() {
  const requestId = ++newsRequestId;
  if (newsStatus === 'loading') {
    renderNews();
  } else if (newsStatus === 'error') {
    newsStatus = 'loading';
    renderNews();
  } else {
    newsRefreshing = true;
    renderNewsFooter();
  }
  try {
    const remoteUrl = new URL(NEWS_DATA_URL, document.baseURI);
    remoteUrl.searchParams.set('v', String(Date.now()));
    const response = await fetch(remoteUrl, { cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== 'object' || !Array.isArray(data.articles)) throw new Error('public-news.json must contain an articles array');
    if (requestId !== newsRequestId) return;
    newsArticles = normalizeNewsArticles(data.articles);
    if (data.articles.length !== newsArticles.length) console.warn('Some invalid or duplicate news entries were skipped.');
    newsUpdatedAt = typeof data.updatedAt === 'string' && data.updatedAt.trim() ? data.updatedAt.trim() : null;
    newsStatus = 'ready';
    newsRefreshing = false;
    renderNews();
  } catch (error) {
    if (requestId !== newsRequestId) return;
    console.warn('Could not load public news feed:', NEWS_DATA_URL, error);
    newsArticles = [];
    newsUpdatedAt = null;
    newsStatus = 'error';
    newsRefreshing = false;
    renderNews();
  }
}
newsUI.keyword.addEventListener('input', renderNews);
newsUI.publisher.addEventListener('change', renderNews);
newsUI.period.addEventListener('change', renderNews);
if (newsUI.refresh) newsUI.refresh.addEventListener('click', () => loadNews());
renderNews();
loadNews();
window.setInterval(() => { loadNews(); }, NEWS_REFRESH_MS);
