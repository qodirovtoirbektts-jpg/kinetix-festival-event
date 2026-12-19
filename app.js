/**
 * SADO FEST 2027 — Event & Festival Platform
 * Interactive Lineup, Live Badge Generator & Countdown
 */

const LINEUP = [
  {
    id: 1,
    name: "TUN SADOSI",
    day: "day1",
    stage: "mainstage",
    stageLabel: "Katta sahna",
    time: "22:00 - 00:00",
    genre: "Elektron musiqa",
    bio: "Juma kechasining asosiy chiqishi. Yangi albomdagi qoʻshiqlar birinchi marta jonli ijroda.",
    image: "./assets/images/speaker-portrait.jpg"
  },
  {
    id: 2,
    name: "QORA DENGIZ",
    day: "day1",
    stage: "arena",
    stageLabel: "Arena",
    time: "19:30 - 21:00",
    genre: "Rok",
    bio: "Toshkentning eng eski rok guruhlaridan biri — 15 yillik tarixdagi qoʻshiqlari bilan.",
    image: "./assets/images/festival-hero.jpg"
  },
  {
    id: 3,
    name: "JASUR MIRZAYEV",
    day: "day2",
    stage: "dome",
    stageLabel: "Maʼruza zali",
    time: "14:00 - 15:30",
    genre: "Suhbat: ovoz yozish",
    bio: "Ovoz muhandisi. Studiyada albom qanday yozilishi va uyda musiqa yozishni qayerdan boshlash haqida suhbat.",
    image: "./assets/images/speaker-portrait.jpg"
  },
  {
    id: 4,
    name: "ZAMIN",
    day: "day2",
    stage: "mainstage",
    stageLabel: "Katta sahna",
    time: "23:00 - 02:00",
    genre: "Elektro-folk",
    bio: "Doira, gʻijjak va elektron ritm — xalq kuylari yangi ijroda.",
    image: "./assets/images/festival-hero.jpg"
  },
  {
    id: 5,
    name: "SABO TRIO",
    day: "day3",
    stage: "lounge",
    stageLabel: "Bogʻ sahnasi",
    time: "17:00 - 19:00",
    genre: "Akustik",
    bio: "Kun botishida bogʻ sahnasida gitara, rubob va ovoz. Oilalar bilan kelishga mos.",
    image: "./assets/images/festival-hero.jpg"
  },
  {
    id: 6,
    name: "TOSHKENT KAMER ORKESTRI",
    day: "day3",
    stage: "mainstage",
    stageLabel: "Katta sahna",
    time: "21:30 - 00:30",
    genre: "Yakunlovchi konsert",
    bio: "Festivalning yakunlovchi konserti: kino musiqasi va mashhur kuylar orkestr ijrosida.",
    image: "./assets/images/speaker-portrait.jpg"
  }
];

// State
let selectedDay = 'day1';
let selectedStage = 'all';
let userSchedule = new Set([1, 4]);

let currentTier = {
  name: "VIP CHIPTA",
  price: "1 200 000 soʻm",
  badgeColor: "#ff2a70"
};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCountdown();
  renderLineup();
  initLineupFilters();
  initBadgeGenerator();
  initVenueMap();
  initModals();
});

// Theme Management
function initTheme() {
  const saved = localStorage.getItem('kinetix_theme') || 'dark';
  setTheme(saved);

  document.querySelectorAll('.theme-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme-set');
      setTheme(theme);
    });
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('kinetix_theme', theme);

  document.querySelectorAll('.theme-opt-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-theme-set') === theme);
  });
}

// Live Countdown
function initCountdown() {
  // Festival boshlanishi: 2027-yil 21-may
  const targetDate = new Date("2027-05-21T18:00:00").getTime();

  function update() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    if (diff <= 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMinutes');
    const sEl = document.getElementById('cdSeconds');

    if (dEl) dEl.textContent = String(days).padStart(2, '0');
    if (hEl) hEl.textContent = String(hours).padStart(2, '0');
    if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
    if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
  }

  setInterval(update, 1000);
  update();
}

// Render Lineup
function renderLineup() {
  const container = document.getElementById('lineupGrid');
  if (!container) return;

  const filtered = LINEUP.filter(item => {
    const matchDay = selectedDay === 'all' || item.day === selectedDay;
    const matchStage = selectedStage === 'all' || item.stage === selectedStage;
    return matchDay && matchStage;
  });

  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem;">
        <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">No performances found</h3>
        <p style="color: var(--text-muted);">Try selecting another stage or festival day.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(art => {
    const inSchedule = userSchedule.has(art.id);
    const card = document.createElement('div');
    card.className = 'artist-card';

    card.innerHTML = `
      <div class="artist-card-media">
        <img src="${art.image}" alt="${art.name}">
        <span class="artist-stage-badge">${art.stageLabel}</span>
        <span class="artist-time-tag">${art.time}</span>
      </div>
      <div class="artist-card-body">
        <div class="artist-genre-pill">${art.genre}</div>
        <h3 class="artist-name">${art.name}</h3>
        <p class="artist-bio-brief">${art.bio}</p>
        <div class="artist-card-footer">
          <button class="btn-brutal btn-sm-brutal schedule-toggle-btn ${inSchedule ? 'btn-pink' : 'btn-lime'}" data-id="${art.id}">
            ${inSchedule ? '✔ Rejamda' : '+ Rejamga qoʻshish'}
          </button>
          <button class="btn-brutal btn-ghost-brutal btn-sm-brutal" onclick="showToast('${art.name}: qisqa parcha tez orada')">
            Play Teaser
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  // Schedule toggle event
  container.querySelectorAll('.schedule-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'), 10);
      if (userSchedule.has(id)) {
        userSchedule.delete(id);
        showToast("Rejangizdan olib tashlandi");
      } else {
        userSchedule.add(id);
        showToast("Rejangizga qoʻshildi");
      }
      renderLineup();
      updateScheduleCount();
    });
  });
}

function updateScheduleCount() {
  const badge = document.getElementById('scheduleCountBadge');
  if (badge) badge.textContent = `${userSchedule.size} ta saqlangan`;
}

// Lineup Filters
function initLineupFilters() {
  // Days
  document.querySelectorAll('.day-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedDay = btn.getAttribute('data-day');
      renderLineup();
    });
  });

  // Stages
  document.querySelectorAll('.stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stage-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedStage = btn.getAttribute('data-stage');
      renderLineup();
    });
  });
}

// Live Hologram Pass & Badge Generator
function initBadgeGenerator() {
  const nameInput = document.getElementById('passNameInput');
  const orgInput = document.getElementById('passOrgInput');

  const displayName = document.getElementById('passCardName');
  const displayOrg = document.getElementById('passCardOrg');
  const displayTier = document.getElementById('passCardTier');
  const displayId = document.getElementById('passCardId');

  function updateBadge() {
    const name = nameInput.value.trim() || "DILNOZA KARIMOVA";
    const org = orgInput.value.trim() || "TOSHKENT";

    if (displayName) displayName.textContent = name.toUpperCase();
    if (displayOrg) displayOrg.textContent = org.toUpperCase();
    if (displayTier) {
      displayTier.textContent = currentTier.name;
      displayTier.style.background = currentTier.badgeColor;
    }
    if (displayId) {
      displayId.textContent = `KTX-26-${Math.abs(hashString(name)) % 90000 + 10000}`;
    }
  }

  if (nameInput) nameInput.addEventListener('input', updateBadge);
  if (orgInput) orgInput.addEventListener('input', updateBadge);

  // Tier cards
  document.querySelectorAll('.tier-option-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.tier-option-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      const tierName = card.getAttribute('data-tier-name');
      const tierPrice = card.getAttribute('data-tier-price');
      const tierColor = card.getAttribute('data-tier-color');

      currentTier = { name: tierName, price: tierPrice, badgeColor: tierColor };
      updateBadge();
      showToast(`Tanlangan chipta: ${tierName} (${tierPrice})`);
    });
  });

  updateBadge();
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

// Venue Map Interaction
function initVenueMap() {
  document.querySelectorAll('.zone-box').forEach(zone => {
    zone.addEventListener('click', () => {
      const name = zone.getAttribute('data-zone-name');
      const cap = zone.getAttribute('data-zone-cap');
      const sound = zone.getAttribute('data-zone-sound');

      showToast(`${name}: ${cap}, ${sound}`);
    });
  });
}

// Modals
function initModals() {
  const modal = document.getElementById('checkoutModal');
  document.querySelectorAll('.modal-close-cross, .event-modal-backdrop').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) closeModals();
    });
  });

  const form = document.getElementById('ticketCheckoutForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModals();
      showToast(`Chipta tayyor: ${currentTier.name}. SMS orqali yuboriladi.`);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });
}

function openCheckoutModal(tier = null) {
  const modal = document.getElementById('checkoutModal');
  if (tier) {
    const summary = document.getElementById('modalTierSummary');
    if (summary) summary.textContent = `${tier} — ${currentTier.price}`;
  }
  if (modal) modal.classList.add('open');
}

function closeModals() {
  document.querySelectorAll('.event-modal-backdrop').forEach(m => m.classList.remove('open'));
}

// Toast
function showToast(msg) {
  let t = document.querySelector('.event-toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'event-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}
