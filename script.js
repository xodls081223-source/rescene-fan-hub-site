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
const contentItems = [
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
const scheduleUI = {
  home: document.querySelector('#home-schedule-items'),
  count: document.querySelector('#schedule-count'),
  monthLabel: document.querySelector('#schedule-month-label'),
  calendar: document.querySelector('#schedule-calendar'),
  list: document.querySelector('#schedule-list'),
  detail: document.querySelector('#schedule-detail'),
  type: document.querySelector('#schedule-type'),
  period: document.querySelector('#schedule-period')
};
let officialSchedule = [];
let scheduleView = 'calendar';
let selectedScheduleDate = null;
const todaySeoul = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const scheduleMonth = new Date(Number(todaySeoul.slice(0, 4)), Number(todaySeoul.slice(5, 7)) - 1, 1);

function scheduleDateLabel(iso, options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('ko-KR', options).format(new Date(iso + 'T12:00:00+09:00'));
}
function scheduleTime(event) { return event.startTime ? event.startTime + ' KST' : ''; }
function scheduleIsUndated(event) { return event.dateStatus === 'unconfirmed' || !event.date; }
function scheduleCompare(a, b) {
  const date = (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31');
  return date || (a.startTime || '99:99').localeCompare(b.startTime || '99:99') || a.title.localeCompare(b.title, 'ko');
}
function getFilteredSchedule() {
  const type = scheduleUI.type.value;
  const period = scheduleUI.period.value;
  return officialSchedule.filter((event) => {
    if (type !== 'all' && event.type !== type) return false;
    if (period === 'undated') return scheduleIsUndated(event);
    if (scheduleIsUndated(event)) return false;
    if (period === 'past') return event.date < todaySeoul;
    if (period === 'upcoming') return event.date >= todaySeoul;
    return true;
  }).sort(scheduleCompare);
}
function createScheduleMeta(event) {
  const meta = document.createElement('div'); meta.className = 'schedule-event-meta';
  [event.date ? scheduleDateLabel(event.date) : '날짜 미정', scheduleTime(event), event.type, event.venue].filter(Boolean).forEach((value) => {
    const span = document.createElement('span'); span.textContent = value; meta.append(span);
  });
  return meta;
}
function showScheduleDetail(event) {
  scheduleUI.detail.replaceChildren();
  const card = document.createElement('article'); card.className = 'schedule-detail-card';
  const eyebrow = document.createElement('div'); eyebrow.className = 'eyebrow'; eyebrow.textContent = event.type;
  const title = document.createElement('h3'); title.textContent = event.title;
  card.append(eyebrow, title, createScheduleMeta(event));
  if (event.sourceUrl && /^https:\/\//i.test(event.sourceUrl)) {
    const source = document.createElement('a'); source.href = event.sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = '공식 출처 열기 ↗'; card.append(source);
  }
  scheduleUI.detail.append(card);
}
function scheduleEventButton(event) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'schedule-event-chip'; button.textContent = event.title;
  button.addEventListener('click', (e) => { e.stopPropagation(); selectedScheduleDate = event.date; showScheduleDetail(event); });
  return button;
}
function renderScheduleCalendar(events) {
  scheduleUI.calendar.replaceChildren();
  const year = scheduleMonth.getFullYear(), month = scheduleMonth.getMonth();
  scheduleUI.monthLabel.textContent = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long' }).format(scheduleMonth);
  const weekdays = ['월', '화', '수', '목', '금', '토', '일'];
  weekdays.forEach((day) => { const label = document.createElement('div'); label.className = 'schedule-weekday'; label.textContent = day; scheduleUI.calendar.append(label); });
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstWeekday; i++) { const blank = document.createElement('div'); blank.className = 'schedule-day is-blank'; scheduleUI.calendar.append(blank); }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cell = document.createElement('div'); cell.className = 'schedule-day';
    if (iso === todaySeoul) cell.classList.add('is-today');
    if (iso === selectedScheduleDate) cell.classList.add('is-selected');
    const dateButton = document.createElement('button'); dateButton.type = 'button'; dateButton.className = 'schedule-day-number'; dateButton.textContent = String(day); dateButton.setAttribute('aria-label', scheduleDateLabel(iso));
    cell.append(dateButton);
    const daily = events.filter((event) => event.date === iso);
    if (daily.length) {
      const markers = document.createElement('div'); markers.className = 'schedule-day-events';
      daily.slice(0, 2).forEach((event) => markers.append(scheduleEventButton(event)));
      if (daily.length > 2) { const more = document.createElement('span'); more.className = 'schedule-more'; more.textContent = '+' + (daily.length - 2); markers.append(more); }
      cell.append(markers);
    }
    dateButton.addEventListener('click', () => {
      selectedScheduleDate = iso;
      const onDate = daily;
      if (onDate.length === 1) showScheduleDetail(onDate[0]);
      else if (onDate.length > 1) {
        scheduleUI.detail.replaceChildren();
        const group = document.createElement('div'); group.className = 'schedule-date-detail';
        const heading = document.createElement('h3'); heading.textContent = scheduleDateLabel(iso) + ' 일정'; group.append(heading);
        onDate.forEach((event) => { const button = scheduleEventButton(event); button.classList.add('schedule-detail-event'); group.append(button); });
        scheduleUI.detail.append(group);
      }
      else { scheduleUI.detail.innerHTML = '<div class="schedule-detail-empty">선택한 날짜에 등록된 공식 일정이 없습니다.</div>'; }
      renderScheduleCalendar(events);
    });
    scheduleUI.calendar.append(cell);
  }
  const remainder = (firstWeekday + daysInMonth) % 7;
  if (remainder) for (let i = remainder; i < 7; i++) { const blank = document.createElement('div'); blank.className = 'schedule-day is-blank'; scheduleUI.calendar.append(blank); }
}
function renderScheduleList(events, heading = '') {
  scheduleUI.list.replaceChildren();
  if (heading) { const h = document.createElement('h3'); h.className = 'schedule-list-heading'; h.textContent = heading; scheduleUI.list.append(h); }
  if (!events.length) { const empty = document.createElement('p'); empty.className = 'schedule-list-empty'; empty.textContent = '이 조건에 해당하는 공식 일정이 없습니다.'; scheduleUI.list.append(empty); return; }
  events.forEach((event) => {
    const row = document.createElement('button'); row.type = 'button'; row.className = 'schedule-list-row';
    const date = document.createElement('span'); date.className = 'schedule-list-date'; date.textContent = event.date ? scheduleDateLabel(event.date, { month: 'short', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }) : '날짜 미정';
    const info = document.createElement('span'); info.className = 'schedule-list-info';
    const title = document.createElement('strong'); title.textContent = event.title;
    info.append(title, createScheduleMeta(event)); row.append(date, info);
    row.addEventListener('click', () => showScheduleDetail(event)); scheduleUI.list.append(row);
  });
}
function renderSchedule() {
  if (!scheduleUI.home) return;
  const events = getFilteredSchedule();
  const period = scheduleUI.period.value;
  const dateFiltered = events.filter((event) => event.date);
  const undated = officialSchedule.filter((event) => scheduleIsUndated(event) && (scheduleUI.type.value === 'all' || event.type === scheduleUI.type.value)).sort(scheduleCompare);
  scheduleUI.count.textContent = `${events.length}개 일정`;
  if (period === 'undated') {
    scheduleUI.monthLabel.textContent = '날짜 미정 일정';
    scheduleUI.calendar.hidden = true; scheduleUI.list.hidden = false;
    renderScheduleList(undated);
  } else if (scheduleView === 'calendar') {
    scheduleUI.calendar.hidden = false; scheduleUI.list.hidden = true; renderScheduleCalendar(dateFiltered);
  } else {
    scheduleUI.calendar.hidden = true; scheduleUI.list.hidden = false; renderScheduleList(events);
  }
  if (!scheduleUI.detail.children.length) scheduleUI.detail.innerHTML = '<div class="schedule-detail-empty">일정을 선택하면 확인된 상세 정보와 공식 출처가 표시됩니다.</div>';
  document.querySelectorAll('[data-schedule-view]').forEach((button) => {
    const active = button.dataset.scheduleView === scheduleView; button.setAttribute('aria-pressed', String(active)); button.classList.toggle('active', active);
  });
  renderHomeSchedule();
}
function renderHomeSchedule() {
  const today = officialSchedule.filter((event) => event.date === todaySeoul).sort(scheduleCompare);
  const upcoming = officialSchedule.filter((event) => event.date && event.date > todaySeoul).sort(scheduleCompare).slice(0, 2);
  const undated = officialSchedule.filter(scheduleIsUndated).sort(scheduleCompare);
  scheduleUI.home.replaceChildren();
  const columns = [
    { label: 'TODAY', events: today, empty: '오늘 등록된 일정이 없습니다.' },
    { label: 'UP NEXT', events: upcoming, empty: '다가오는 확정 일정이 없습니다.' },
    { label: 'DATE TO BE CONFIRMED', events: undated, empty: '날짜 미정 일정이 없습니다.' }
  ];
  columns.forEach((column) => {
    const block = document.createElement('div'); block.className = 'home-schedule-block';
    const label = document.createElement('span'); label.className = 'home-schedule-label'; label.textContent = column.label; block.append(label);
    if (column.events.length) column.events.forEach((event) => {
      const item = document.createElement('button'); item.type = 'button'; item.className = 'home-schedule-event';
      const title = document.createElement('strong'); title.textContent = event.title;
      const meta = document.createElement('small'); meta.textContent = [event.date ? scheduleDateLabel(event.date, { month:'short', day:'numeric', timeZone:'Asia/Seoul' }) : '날짜 미정', scheduleTime(event), event.type].filter(Boolean).join(' · ');
      item.append(title, meta); item.addEventListener('click', () => {
        scheduleUI.type.value = 'all';
        if (scheduleIsUndated(event)) { scheduleUI.period.value = 'undated'; scheduleView = 'list'; }
        else { scheduleUI.period.value = 'upcoming'; scheduleView = 'calendar'; scheduleMonth.setFullYear(Number(event.date.slice(0, 4)), Number(event.date.slice(5, 7)) - 1, 1); selectedScheduleDate = event.date; }
        renderSchedule(); showScheduleDetail(event); document.querySelector('#schedule').scrollIntoView({ behavior: 'smooth' });
      }); block.append(item);
    }); else { const empty = document.createElement('p'); empty.textContent = column.empty; block.append(empty); }
    scheduleUI.home.append(block);
  });
}
async function loadOfficialSchedule() {
  try {
    const response = await fetch('data/schedule.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const payload = await response.json();
    const entries = Array.isArray(payload) ? payload : payload.events;
    if (!Array.isArray(entries)) throw new Error('schedule.json must contain an events array');
    officialSchedule = entries.map((event) => {
      if (!event || typeof event !== 'object') return null;
      const validDate = event.date === null || (typeof event.date === 'string' && event.date.length === 10 && !Number.isNaN(Date.parse(event.date + 'T00:00:00Z')) && new Date(event.date + 'T00:00:00Z').toISOString().slice(0, 10) === event.date);
      const validTime = event.startTime === null || (typeof event.startTime === 'string' && /^\d{2}:\d{2}$/.test(event.startTime) && Number(event.startTime.slice(0, 2)) < 24 && Number(event.startTime.slice(3)) < 60);
      let validSource = false;
      try { validSource = new URL(event.sourceUrl).protocol === 'https:'; } catch {}
      if (typeof event.id !== 'string' || typeof event.title !== 'string' || !scheduleTypes.has(event.type) || !validDate || !validTime || !validSource || (event.venue !== null && typeof event.venue !== 'string')) return null;
      return { ...event, dateStatus: event.date ? 'confirmed' : 'unconfirmed' };
    }).filter(Boolean);
    if (officialSchedule.length !== entries.length) console.warn('Some invalid schedule entries were skipped.');
    renderSchedule();
  } catch (error) {
    console.error('Could not load official schedule JSON:', error);
    scheduleUI.count.textContent = '일정을 불러오지 못했습니다';
    scheduleUI.home.replaceChildren();
    const message = document.createElement('p'); message.className = 'schedule-list-empty'; message.textContent = '일정 데이터에 연결할 수 없습니다. 잠시 후 다시 확인해 주세요.'; scheduleUI.home.append(message);
    scheduleUI.calendar.hidden = true; scheduleUI.list.hidden = false; renderScheduleList([]);
  }
}
document.querySelector('#schedule-prev').addEventListener('click', () => { scheduleMonth.setMonth(scheduleMonth.getMonth() - 1); selectedScheduleDate = null; scheduleUI.detail.replaceChildren(); renderSchedule(); });
document.querySelector('#schedule-next').addEventListener('click', () => { scheduleMonth.setMonth(scheduleMonth.getMonth() + 1); selectedScheduleDate = null; scheduleUI.detail.replaceChildren(); renderSchedule(); });
document.querySelector('#schedule-today').addEventListener('click', () => { scheduleMonth.setFullYear(Number(todaySeoul.slice(0,4)), Number(todaySeoul.slice(5,7)) - 1, 1); selectedScheduleDate = todaySeoul; renderSchedule(); });
document.querySelectorAll('[data-schedule-view]').forEach((button) => button.addEventListener('click', () => { scheduleView = button.dataset.scheduleView; renderSchedule(); }));
scheduleUI.type.addEventListener('change', renderSchedule); scheduleUI.period.addEventListener('change', renderSchedule);
loadOfficialSchedule();

// The collector stores headline metadata and links readers to the publisher's article.
const newsUI = {
  list: document.querySelector('#news-list'), home: document.querySelector('#home-latest-list'),
  keyword: document.querySelector('#news-keyword'), publisher: document.querySelector('#news-publisher'),
  period: document.querySelector('#news-period'), updated: document.querySelector('#news-updated'),
  navCount: document.querySelector('.nav-link[data-section="news"] .nav-count')
};
const NEWS_DATA_URL = 'https://raw.githubusercontent.com/xodls081223-source/rescene-fan-hub-news-data/main/news.json';
let newsArticles = [];

function normalizeNewsArticles(records) {
  const byIdentity = new Map();
  records.forEach((article) => {
    if (!article || typeof article.title !== 'string' || typeof article.publisher !== 'string') return;
    let url;
    try { url = new URL(article.url); } catch { return; }
    if (!['http:', 'https:'].includes(url.protocol)) return;
    const canonical = `${url.origin}${url.pathname.replace(/\/$/, '')}${url.search}`;
    const titleKey = article.title.trim().toLocaleLowerCase('ko').replace(/[^\p{L}\p{N}]+/gu, '');
    const day = typeof article.publishedAt === 'string' ? article.publishedAt.slice(0, 10) : '';
    const identity = canonical || `${article.publisher.toLocaleLowerCase('ko')}|${day}|${titleKey}`;
    if (byIdentity.has(identity)) return;
    byIdentity.set(identity, { ...article, url: url.href });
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
  if (typeof article.imageUrl === 'string') {
    try {
      if (new URL(article.imageUrl).protocol === 'https:') {
        card.classList.add('has-news-image');
        const image = document.createElement('img');
        image.className = compact ? 'home-news-image' : 'news-item-image';
        image.src = article.imageUrl;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => image.remove(), { once: true });
        card.append(image);
      }
    } catch {}
  }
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

function renderNews() {
  const query = newsUI.keyword.value.trim().toLocaleLowerCase('ko');
  const publisher = newsUI.publisher.value;
  const days = Number(newsUI.period.value) || 0;
  const cutoff = days ? Date.now() - days * 86400000 : 0;
  const filtered = newsArticles.filter((article) => {
    const text = [article.title, article.publisher, ...(article.matchedKeywords || [])].join(' ').toLocaleLowerCase('ko');
    const time = article.publishedAt ? Date.parse(article.publishedAt) : 0;
    return (!query || text.includes(query)) && (!publisher || article.publisher === publisher) && (!cutoff || (time && time >= cutoff));
  });
  newsUI.list.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('div');
    empty.className = 'news-empty';
    const index = document.createElement('span'); index.className = 'news-empty-index'; index.textContent = `FIELD NOTES / ${String(newsArticles.length).padStart(2, '0')}`;
    const title = document.createElement('p'); title.textContent = '조건에 맞는 뉴스가 없습니다.';
    const detail = document.createElement('span'); detail.textContent = '새 소식이 수집되면 제목과 원문 링크를 이곳에 표시합니다.';
    empty.append(index, title, detail); newsUI.list.append(empty);
  } else {
    filtered.forEach((article) => newsUI.list.append(makeNewsCard(article)));
  }
  newsUI.home.replaceChildren();
  if (!newsArticles.length) {
    const empty = document.createElement('p'); empty.className = 'news-loading';
    empty.textContent = '수집된 뉴스가 없습니다. 새 피드 확인 후 여기에 표시됩니다.';
    newsUI.home.append(empty);
  } else {
    newsArticles.slice(0, 4).forEach((article) => newsUI.home.append(makeNewsCard(article, true)));
  }
}

async function loadNews() {
  try {
    const remoteUrl = new URL(NEWS_DATA_URL);
    remoteUrl.searchParams.set('v', String(Date.now()));
    const response = await fetch(remoteUrl, { cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    newsArticles = normalizeNewsArticles(Array.isArray(data.articles) ? data.articles : []);
    const publishers = [...new Set(newsArticles.map((article) => article.publisher).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
    publishers.forEach((name) => {
      const option = document.createElement('option'); option.value = name; option.textContent = name; newsUI.publisher.append(option);
    });
    if (newsUI.navCount) newsUI.navCount.textContent = String(newsArticles.length).padStart(2, '0');
    newsUI.updated.textContent = data.updatedAt ? `마지막 업데이트 · ${formatNewsTimestamp(data.updatedAt)} KST` : '자동 수집 · 6시간 간격';
    renderNews();
  } catch (error) {
    newsArticles = [];
    for (const container of [newsUI.list, newsUI.home]) {
      container.replaceChildren();
      const message = document.createElement('p'); message.className = 'news-loading';
      message.textContent = '온라인 뉴스 데이터에 연결할 수 없습니다. 잠시 후 다시 확인해 주세요.';
      container.append(message);
    }
    newsUI.updated.textContent = '뉴스 데이터 로드 실패';
    console.warn('Could not load data/news.json', error);
  }
}

newsUI.keyword.addEventListener('input', renderNews);
newsUI.publisher.addEventListener('change', renderNews);
newsUI.period.addEventListener('change', renderNews);
loadNews();
window.setInterval(loadNews, 15 * 60 * 1000);
