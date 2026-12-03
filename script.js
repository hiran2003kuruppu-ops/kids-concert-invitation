/* ============================================================
   Advanced Kids' School Concert Interactive Invitation
   Colorful Grassy Meadow & Realistic Multi-Species Butterflies
   ============================================================ */
const DEFAULT_CONFIG = {
  school: "Cambridge Pre-School (CPS)",
  title: "Butterflies in Colours...",
  subtitle: "Cambridge Live in Concert 2026",
  date: "Sunday, December 13th, 2026",
  isoDateTime: "2026-12-13T13:30",
  time: "1:30 PM",
  doors: "",
  venue: "At Naiwala Saniro Theatre",
  address: "New Saniro Auditorium, Naiwala",
  mapUrl: "https://maps.app.goo.gl/4cMXUt1GPKvr6UE57?g_st=aw",
  highlights: "🦋 Butterflies in Colours, 🎤 Kids Choir & Singing, 🎸 Live Music & Dance, 🌟 Grand Finale",
  whatsapp: "",
  note: "Join us for a joyful afternoon of songs, music, and colourful performances by our talented little stars!"
};

const REAL_BUTTERFLY_SPECIES = [
  {
    name: "monarch",
    foreOuter: "#f97316",
    foreInner: "#fbbf24",
    hindOuter: "#ea580c",
    hindInner: "#fde047",
    border: "#111827",
    spot: "#fffbeb",
    eyeRing: "#fed7aa",
    swallowtail: false
  },
  {
    name: "morpho",
    foreOuter: "#2563eb",
    foreInner: "#7dd3fc",
    hindOuter: "#4338ca",
    hindInner: "#38bdf8",
    border: "#0f172a",
    spot: "#f8fafc",
    eyeRing: "#bae6fd",
    swallowtail: false
  },
  {
    name: "swallowtail",
    foreOuter: "#eab308",
    foreInner: "#fef08a",
    hindOuter: "#ca8a04",
    hindInner: "#fef9c3",
    border: "#1c1917",
    spot: "#fef3c7",
    eyeRing: "#38bdf8",
    swallowtail: true
  },
  {
    name: "orchid",
    foreOuter: "#db2777",
    foreInner: "#f9a8d4",
    hindOuter: "#9333ea",
    hindInner: "#f472b6",
    border: "#1f1235",
    spot: "#fff1f2",
    eyeRing: "#fde047",
    swallowtail: false
  }
];

const state = {
  config: { ...DEFAULT_CONFIG },
  soundEnabled: true,
  isAnimating: false,
  isOpened: false,
  audioCtx: null,
  musicPlaying: false,
  musicTimer: null,
  musicStep: 0,
  particles: [],
  ripples: [],
  flyingButterflies: [],
  rafId: null,
  countdownTimer: null
};

/* ---------- DOM References ---------- */
const els = {
  canvas: document.getElementById("effectsCanvas"),
  starsLayer: document.getElementById("starsLayer"),
  ambientNotes: document.getElementById("ambientNotes"),
  grassBladesLayer: document.getElementById("grassBladesLayer"),
  meadowButterflies: document.getElementById("meadowButterflies"),
  soundToggle: document.getElementById("soundToggle"),
  soundIcon: document.getElementById("soundIcon"),
  customizeToggle: document.getElementById("customizeToggle"),
  windowScene: document.getElementById("windowScene"),
  windowParallax: document.getElementById("windowParallax"),
  windowFrame: document.getElementById("windowFrame"),
  heroButterflyBtn: document.getElementById("heroButterflyBtn"),
  butterflySwarm: document.getElementById("butterflySwarm"),
  invitationWrapper: document.getElementById("invitationWrapper"),
  cardButterflies: document.getElementById("cardButterflies"),
  cardSchoolName: document.getElementById("cardSchoolName"),
  cardConcertTitle: document.getElementById("cardConcertTitle"),
  cardSubtitle: document.getElementById("cardSubtitle"),
  cdDays: document.getElementById("cdDays"),
  cdHours: document.getElementById("cdHours"),
  cdMins: document.getElementById("cdMins"),
  cdSecs: document.getElementById("cdSecs"),
  cardDate: document.getElementById("cardDate"),
  cardTime: document.getElementById("cardTime"),
  cardDoors: document.getElementById("cardDoors"),
  cardVenue: document.getElementById("cardVenue"),
  cardAddress: document.getElementById("cardAddress"),
  programSection: document.getElementById("programSection"),
  programChips: document.getElementById("programChips"),
  cardNote: document.getElementById("cardNote"),
  rsvpBtn: document.getElementById("rsvpBtn"),
  calendarBtn: document.getElementById("calendarBtn"),
  mapBtn: document.getElementById("mapBtn"),
  shareBtn: document.getElementById("shareBtn"),
  replayBtn: document.getElementById("replayBtn"),
  scrollDownBtn: document.getElementById("scrollDownBtn"),
  rsvpModal: document.getElementById("rsvpModal"),
  closeRsvpBtn: document.getElementById("closeRsvpBtn"),
  rsvpForm: document.getElementById("rsvpForm"),
  rsvpEventName: document.getElementById("rsvpEventName"),
  rsvpParentName: document.getElementById("rsvpParentName"),
  rsvpStudentName: document.getElementById("rsvpStudentName"),
  rsvpSeats: document.getElementById("rsvpSeats"),
  customizeModal: document.getElementById("customizeModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  customizeForm: document.getElementById("customizeForm"),
  resetDefaultBtn: document.getElementById("resetDefaultBtn"),
  toast: document.getElementById("toast"),
  inputs: {
    school: document.getElementById("inputSchool"),
    title: document.getElementById("inputTitle"),
    subtitle: document.getElementById("inputSubtitle"),
    date: document.getElementById("inputDate"),
    isoDateTime: document.getElementById("inputIsoDateTime"),
    time: document.getElementById("inputTime"),
    doors: document.getElementById("inputDoors"),
    venue: document.getElementById("inputVenue"),
    address: document.getElementById("inputAddress"),
    mapUrl: document.getElementById("inputMapUrl"),
    highlights: document.getElementById("inputHighlights"),
    whatsapp: document.getElementById("inputWhatsapp"),
    note: document.getElementById("inputNote")
  }
};

const ctx = els.canvas.getContext("2d");

/* ---------- URL Config Encoding / Decoding ---------- */
function encodeConfig(cfg) {
  const json = JSON.stringify(cfg);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeConfig(token) {
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((token.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return { ...DEFAULT_CONFIG, ...JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function loadConfigFromURL() {
  const params = new URLSearchParams(window.location.search);
  const inviteToken = params.get("invite");
  if (inviteToken) {
    state.config = decodeConfig(inviteToken);
  }
  if (params.get("guest") === "1") {
    els.customizeToggle.classList.add("hidden-pill");
  }
}

function buildShareURL(cfg) {
  const url = new URL(window.location.href);
  url.searchParams.set("invite", encodeConfig(cfg));
  url.searchParams.set("guest", "1");
  return url.toString();
}

/* ---------- Render Invitation & Countdown ---------- */
function renderInvitation() {
  const c = state.config;
  els.cardSchoolName.textContent = c.school;
  els.cardConcertTitle.textContent = c.title;
  els.cardSubtitle.textContent = c.subtitle;
  els.rsvpEventName.textContent = `${c.title} at ${c.school}`;
  els.cardDate.textContent = c.date;
  els.cardTime.textContent = c.time;
  els.cardDoors.textContent = c.doors;
  els.cardDoors.style.display = c.doors ? "block" : "none";
  els.cardVenue.textContent = c.venue;
  els.cardAddress.textContent = c.address;
  els.cardAddress.style.display = c.address ? "block" : "none";
  els.cardNote.textContent = c.note;

  els.programChips.innerHTML = "";
  const items = String(c.highlights || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length > 0) {
    els.programSection.style.display = "block";
    items.forEach((item) => {
      const span = document.createElement("span");
      span.className = "program-chip";
      span.textContent = item;
      els.programChips.appendChild(span);
    });
  } else {
    els.programSection.style.display = "none";
  }

  document.title = `${c.title} | ${c.school}`;
  const mapQuery = encodeURIComponent([c.venue, c.address].filter(Boolean).join(", "));
  els.mapBtn.href = c.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  updateCountdown();
}

function updateCountdown() {
  const targetMs = new Date(state.config.isoDateTime || DEFAULT_CONFIG.isoDateTime).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const pad = (n) => String(n).padStart(2, "0");
  els.cdDays.textContent = pad(days);
  els.cdHours.textContent = pad(hours);
  els.cdMins.textContent = pad(mins);
  els.cdSecs.textContent = pad(secs);
}

/* ---------- Colorful Sky, Grassy Meadow & Wildflowers ---------- */
function createSkyAtmosphere() {
  for (let i = 0; i < 34; i++) {
    const star = document.createElement("span");
    star.className = "star";
    const size = (Math.random() * 2.5 + 1.5).toFixed(1);
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    star.style.top = `${(Math.random() * 62).toFixed(2)}%`;
    star.style.setProperty("--twinkle-dur", `${(Math.random() * 2.5 + 2).toFixed(2)}s`);
    star.style.setProperty("--twinkle-delay", `${(Math.random() * 3).toFixed(2)}s`);
    els.starsLayer.appendChild(star);
  }

  const symbols = ["♪", "♫", "♩", "✨", "🎵"];
  for (let i = 0; i < 12; i++) {
    const note = document.createElement("span");
    note.className = "float-note";
    note.textContent = symbols[i % symbols.length];
    note.style.left = `${(Math.random() * 94 + 3).toFixed(1)}%`;
    note.style.setProperty("--note-size", `${Math.round(Math.random() * 11 + 17)}px`);
    note.style.setProperty("--note-dur", `${(Math.random() * 6 + 10).toFixed(1)}s`);
    note.style.setProperty("--note-delay", `${(Math.random() * 9).toFixed(1)}s`);
    note.style.setProperty("--note-drift", `${Math.round((Math.random() - 0.5) * 80)}px`);
    els.ambientNotes.appendChild(note);
  }

  createGrassAndWildflowers();
}

function createGrassAndWildflowers() {
  const tuftCount = 28;
  const grassShades = ["#15803d", "#16a34a", "#22c55e", "#4ade80"];

  for (let i = 0; i < tuftCount; i++) {
    const tuft = document.createElement("div");
    tuft.className = "grass-tuft";
    const leftPct = (i / (tuftCount - 1)) * 98 + (Math.random() - 0.5) * 2.5;
    const bottomPx = Math.round(Math.random() * 36);
    const width = Math.round(32 + Math.random() * 22);
    const height = Math.round(42 + Math.random() * 36);
    const c1 = grassShades[i % grassShades.length];
    const c2 = grassShades[(i + 1) % grassShades.length];

    tuft.style.setProperty("--g-left", `${leftPct.toFixed(1)}%`);
    tuft.style.setProperty("--g-bottom", `${bottomPx}px`);
    tuft.style.setProperty("--g-dur", `${(2.8 + Math.random() * 2).toFixed(2)}s`);
    tuft.style.setProperty("--g-delay", `${(Math.random() * 2).toFixed(2)}s`);

    tuft.innerHTML = `
      <svg width="${width}" height="${height}" viewBox="0 0 50 60" aria-hidden="true">
        <path d="M24 60 Q14 34 6 12 Q18 28 26 60 Z" fill="${c1}" />
        <path d="M26 60 Q24 28 22 4 Q30 28 29 60 Z" fill="${c2}" />
        <path d="M28 60 Q36 34 45 14 Q36 36 31 60 Z" fill="${c1}" />
      </svg>
    `;
    els.grassBladesLayer.appendChild(tuft);
  }

  const flowers = ["🌼", "🌸", "🌺", "🌻", "🌷", "💐"];
  for (let i = 0; i < 16; i++) {
    const fl = document.createElement("span");
    fl.className = "meadow-flower";
    fl.textContent = flowers[i % flowers.length];
    fl.style.setProperty("--fl-left", `${(i * 6.2 + Math.random() * 3).toFixed(1)}%`);
    fl.style.setProperty("--fl-bottom", `${Math.round(8 + Math.random() * 54)}px`);
    fl.style.setProperty("--fl-size", `${Math.round(18 + Math.random() * 10)}px`);
    fl.style.setProperty("--fl-dur", `${(3 + Math.random() * 2).toFixed(2)}s`);
    fl.style.setProperty("--fl-delay", `${(Math.random() * 2).toFixed(2)}s`);
    els.grassBladesLayer.appendChild(fl);
  }
}

/* ---------- Realistic Multi-Species SVG Butterfly Factory ---------- */
function createRealisticButterflySVG(species, uniqueId) {
  const fId = `fg-${uniqueId}`;
  const hId = `hg-${uniqueId}`;
  const tailLeft = species.swallowtail
    ? `C52 108, 44 124, 38 128 C44 126, 56 112, 62 104`
    : ``;
  const tailRight = species.swallowtail
    ? `C88 108, 96 124, 102 128 C96 126, 84 112, 78 104`
    : ``;

  return `
    <svg viewBox="0 0 140 124" class="butterfly-svg" aria-hidden="true">
      <defs>
        <radialGradient id="${fId}" cx="40%" cy="40%" r="72%">
          <stop offset="0%" stop-color="${species.foreInner}" />
          <stop offset="68%" stop-color="${species.foreOuter}" />
          <stop offset="94%" stop-color="${species.border}" />
          <stop offset="100%" stop-color="${species.border}" />
        </radialGradient>
        <radialGradient id="${hId}" cx="45%" cy="35%" r="72%">
          <stop offset="0%" stop-color="${species.hindInner}" />
          <stop offset="70%" stop-color="${species.hindOuter}" />
          <stop offset="94%" stop-color="${species.border}" />
          <stop offset="100%" stop-color="${species.border}" />
        </radialGradient>
      </defs>

      <!-- Left Realistic Forewing & Hindwing -->
      <g class="wing wing-left">
        <path
          d="M68 54 C58 32, 32 10, 12 14 C5 16, 4 26, 8 34 C6 39, 8 46, 12 50 C10 56, 14 62, 20 64 C34 68, 54 64, 68 59 Z"
          fill="url(#${fId})"
          stroke="${species.border}"
          stroke-width="1.4"
        />
        <path
          d="M68 59 C52 63, 30 68, 22 77 C17 82, 19 89, 24 92 C23 98, 28 103, 35 104 ${tailLeft} C42 108, 50 107, 56 101 C62 93, 66 78, 68 66 Z"
          fill="url(#${hId})"
          stroke="${species.border}"
          stroke-width="1.4"
        />
        <!-- Natural Wing Veins -->
        <g stroke="rgba(17, 24, 39, 0.72)" stroke-width="0.95" fill="none" stroke-linecap="round">
          <path d="M66 56 C52 44, 32 29, 15 20" />
          <path d="M65 57 C47 50, 27 43, 10 40" />
          <path d="M66 58 C47 57, 28 56, 14 54" />
          <path d="M66 64 C52 72, 36 82, 26 89" />
          <path d="M66 66 C56 79, 44 92, 37 101" />
        </g>
        <!-- Marginal Pearls & Eyespot -->
        <g fill="${species.spot}" opacity="0.92">
          <circle cx="13" cy="21" r="1.4" />
          <circle cx="11" cy="30" r="1.3" />
          <circle cx="12" cy="40" r="1.3" />
          <circle cx="15" cy="51" r="1.3" />
          <circle cx="25" cy="85" r="1.3" />
          <circle cx="31" cy="96" r="1.3" />
          <circle cx="42" cy="102" r="1.3" />
        </g>
        <circle cx="35" cy="87" r="3" fill="${species.border}" stroke="${species.eyeRing}" stroke-width="0.9" />
        <circle cx="35" cy="87" r="1.1" fill="${species.spot}" />
      </g>

      <!-- Right Realistic Forewing & Hindwing -->
      <g class="wing wing-right">
        <path
          d="M72 54 C82 32, 108 10, 128 14 C135 16, 136 26, 132 34 C134 39, 132 46, 128 50 C130 56, 126 62, 120 64 C106 68, 86 64, 72 59 Z"
          fill="url(#${fId})"
          stroke="${species.border}"
          stroke-width="1.4"
        />
        <path
          d="M72 59 C88 63, 110 68, 118 77 C123 82, 121 89, 116 92 C117 98, 112 103, 105 104 ${tailRight} C98 108, 90 107, 84 101 C78 93, 74 78, 72 66 Z"
          fill="url(#${hId})"
          stroke="${species.border}"
          stroke-width="1.4"
        />
        <g stroke="rgba(17, 24, 39, 0.72)" stroke-width="0.95" fill="none" stroke-linecap="round">
          <path d="M74 56 C88 44, 108 29, 125 20" />
          <path d="M75 57 C93 50, 113 43, 130 40" />
          <path d="M74 58 C93 57, 112 56, 126 54" />
          <path d="M74 64 C88 72, 104 82, 114 89" />
          <path d="M74 66 C84 79, 96 92, 103 101" />
        </g>
        <g fill="${species.spot}" opacity="0.92">
          <circle cx="127" cy="21" r="1.4" />
          <circle cx="129" cy="30" r="1.3" />
          <circle cx="128" cy="40" r="1.3" />
          <circle cx="125" cy="51" r="1.3" />
          <circle cx="115" cy="85" r="1.3" />
          <circle cx="109" cy="96" r="1.3" />
          <circle cx="98" cy="102" r="1.3" />
        </g>
        <circle cx="105" cy="87" r="3" fill="${species.border}" stroke="${species.eyeRing}" stroke-width="0.9" />
        <circle cx="105" cy="87" r="1.1" fill="${species.spot}" />
      </g>

      <!-- Thorax, Segmented Abdomen & Clubbed Antennae -->
      <ellipse cx="70" cy="56" rx="3.8" ry="8" fill="#111827" />
      <ellipse cx="70" cy="74" rx="2.5" ry="12" fill="#1f2937" />
      <circle cx="70" cy="45" r="3.4" fill="#111827" />
      <path d="M68 42 C63 30, 54 25, 48 27" fill="none" stroke="#1f2937" stroke-width="1.3" stroke-linecap="round" />
      <path d="M72 42 C77 30, 86 25, 92 27" fill="none" stroke="#1f2937" stroke-width="1.3" stroke-linecap="round" />
      <circle cx="48" cy="27" r="1.4" fill="#111827" />
      <circle cx="92" cy="27" r="1.4" fill="#111827" />
    </svg>
  `;
}

function populateMeadowButterflies() {
  els.meadowButterflies.innerHTML = "";
  const roamers = [
    { x: "8vw", y: "74vh", size: 54, dx1: "55px", dy1: "-46px", dx2: "18px", dy2: "-82px", dx3: "80px", dy3: "-30px", dur: "11s", delay: "0s" },
    { x: "80vw", y: "70vh", size: 50, dx1: "-60px", dy1: "-40px", dx2: "-25px", dy2: "-85px", dx3: "-75px", dy3: "-25px", dur: "12s", delay: "1.4s" },
    { x: "18vw", y: "26vh", size: 44, dx1: "45px", dy1: "30px", dx2: "75px", dy2: "-20px", dx3: "25px", dy3: "-45px", dur: "13s", delay: "0.7s" },
    { x: "74vw", y: "24vh", size: 46, dx1: "-50px", dy1: "28px", dx2: "-80px", dy2: "-18px", dx3: "-30px", dy3: "-42px", dur: "10.5s", delay: "2.1s" },
    { x: "48vw", y: "81vh", size: 48, dx1: "-42px", dy1: "-36px", dx2: "45px", dy2: "-64px", dx3: "10px", dy3: "-22px", dur: "11.5s", delay: "0.9s" }
  ];

  roamers.forEach((r, idx) => {
    const el = document.createElement("div");
    el.className = "meadow-roamer";
    const species = REAL_BUTTERFLY_SPECIES[idx % REAL_BUTTERFLY_SPECIES.length];
    el.innerHTML = createRealisticButterflySVG(species, `meadow-${idx}`);
    el.style.setProperty("--mr-x", r.x);
    el.style.setProperty("--mr-y", r.y);
    el.style.setProperty("--mr-size", `${r.size}px`);
    el.style.setProperty("--mr-dx1", r.dx1);
    el.style.setProperty("--mr-dy1", r.dy1);
    el.style.setProperty("--mr-dx2", r.dx2);
    el.style.setProperty("--mr-dy2", r.dy2);
    el.style.setProperty("--mr-dx3", r.dx3);
    el.style.setProperty("--mr-dy3", r.dy3);
    el.style.setProperty("--mr-dur", r.dur);
    el.style.setProperty("--mr-delay", r.delay);
    el.style.setProperty("--mr-flap", `${(0.28 + idx * 0.04).toFixed(2)}s`);
    els.meadowButterflies.appendChild(el);
  });
}

/* ---------- High-DPI Canvas Particles & Trails ---------- */
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  els.canvas.width = Math.floor(window.innerWidth * dpr);
  els.canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function addSparkle(x, y, opts = {}) {
  const colors = ["#ffd166", "#ff6b9d", "#72efdd", "#ffffff", "#38bdf8", "#a78bfa"];
  state.particles.push({
    x,
    y,
    vx: opts.vx ?? (Math.random() - 0.5) * 2.2,
    vy: opts.vy ?? (Math.random() - 0.5) * 2.2 - 0.4,
    size: opts.size ?? Math.random() * 3.2 + 1.5,
    alpha: 1,
    decay: opts.decay ?? Math.random() * 0.02 + 0.018,
    color: opts.color || colors[Math.floor(Math.random() * colors.length)],
    kind: opts.kind || "sparkle",
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.16
  });
  startAnimationLoop();
}

function triggerTapExplosion(x, y) {
  state.ripples.push({ x, y, radius: 10, maxRadius: 210, alpha: 0.9 });
  startAnimationLoop();
  for (let i = 0; i < 48; i++) {
    const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.25;
    const speed = 2.2 + Math.random() * 5.6;
    addSparkle(x, y, {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      size: Math.random() * 4 + 2,
      decay: 0.014
    });
  }
}

function triggerConfettiBurst() {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.35;
  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6.5;
    addSparkle(cx + (Math.random() - 0.5) * 140, cy + (Math.random() - 0.5) * 60, {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
      size: Math.random() * 5 + 3.5,
      decay: 0.01,
      kind: "confetti"
    });
  }
}

/* ---------- Cubic Bézier Helper ---------- */
function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/* ---------- Animation Loop ---------- */
function startAnimationLoop() {
  if (state.rafId) return;

  const tick = (now) => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.radius += (r.maxRadius - r.radius) * 0.09 + 1.5;
      r.alpha -= 0.024;
      if (r.alpha <= 0) {
        state.ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 214, 102, ${r.alpha})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind === "confetti") {
        p.vy += 0.08;
        p.vx *= 0.99;
        p.rot += p.vRot;
      } else {
        p.vx *= 0.985;
        p.vy *= 0.985;
      }
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        state.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      if (p.kind === "confetti") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.globalAlpha = Math.max(0, p.alpha * 0.25);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = state.flyingButterflies.length - 1; i >= 0; i--) {
      const b = state.flyingButterflies[i];
      if (now < b.startTime) continue;

      const rawT = (now - b.startTime) / b.duration;
      if (rawT >= 1) {
        b.el.remove();
        state.flyingButterflies.splice(i, 1);
        continue;
      }

      const t = easeOutCubic(rawT);
      const pos = cubicBezier(b.p0, b.p1, b.p2, b.p3, t);
      const nextPos = cubicBezier(b.p0, b.p1, b.p2, b.p3, Math.min(1, t + 0.02));
      const angleRad = Math.atan2(nextPos.y - pos.y, nextPos.x - pos.x);
      const angleDeg = (angleRad * 180) / Math.PI + 90;

      const scale = b.startScale + (b.endScale - b.startScale) * Math.sin(Math.min(1, rawT * 1.15) * (Math.PI / 2));
      const opacity = rawT < 0.1 ? rawT / 0.1 : rawT > 0.78 ? (1 - rawT) / 0.22 : 1;

      b.el.style.opacity = Math.max(0, opacity).toFixed(3);
      b.el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(2)}) rotate(${angleDeg.toFixed(1)}deg)`;

      if (Math.random() < 0.55) {
        addSparkle(pos.x, pos.y, {
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9 + 0.3,
          size: Math.random() * 2.4 + 1.2,
          decay: 0.032,
          color: b.trailColor
        });
      }
    }

    if (
      state.ripples.length > 0 ||
      state.particles.length > 0 ||
      state.flyingButterflies.length > 0
    ) {
      state.rafId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      state.rafId = null;
    }
  };

  state.rafId = requestAnimationFrame(tick);
}

/* ---------- Web Audio Studio Kids' Music Box & Enchanted Chimes ---------- */
// Cheerful 64-step storybook kids' concert melody in C major (frequencies in Hz, 0 = rest)
const KIDS_MELODY = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 523.25,
  587.33, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
  783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25,
  698.46, 659.25, 587.33, 493.88, 523.25, 0, 392.0, 0,
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99,
  698.46, 783.99, 880.0, 698.46, 659.25, 587.33, 523.25, 0,
  659.25, 783.99, 880.0, 1046.5, 987.77, 880.0, 783.99, 659.25,
  587.33, 698.46, 659.25, 587.33, 523.25, 0, 523.25, 0
];
const KIDS_BASS = [
  261.63, 0, 392.0, 0, 220.0, 0, 329.63, 0,
  349.23, 0, 293.66, 0, 261.63, 0, 392.0, 0,
  261.63, 0, 329.63, 0, 220.0, 0, 261.63, 0,
  349.23, 0, 392.0, 0, 261.63, 0, 196.0, 0,
  261.63, 0, 392.0, 0, 349.23, 0, 261.63, 0,
  293.66, 0, 349.23, 0, 261.63, 0, 392.0, 0,
  220.0, 0, 349.23, 0, 392.0, 0, 329.63, 0,
  349.23, 0, 392.0, 0, 261.63, 0, 196.0, 0
];
const KIDS_CHORDS = {
  0: [261.63, 329.63, 392.0],
  8: [349.23, 440.0, 523.25],
  16: [261.63, 329.63, 392.0],
  24: [349.23, 392.0, 493.88],
  32: [261.63, 329.63, 392.0],
  40: [293.66, 349.23, 440.0],
  48: [220.0, 261.63, 329.63],
  56: [349.23, 392.0, 493.88]
};

let musicBus = null;

function ensureAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!state.audioCtx) {
    state.audioCtx = new AudioContext();
  }
  if (!musicBus && state.audioCtx) {
    const master = state.audioCtx.createGain();
    master.gain.value = 0.9;

    const filter = state.audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2600;

    // Gentle dreamy echo delay for warm concert-hall feel
    const delay = state.audioCtx.createDelay(0.5);
    delay.delayTime.value = 0.24;
    const delayGain = state.audioCtx.createGain();
    delayGain.gain.value = 0.2;

    filter.connect(master);
    filter.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(master);
    master.connect(state.audioCtx.destination);

    musicBus = filter;
  }
  return state.audioCtx;
}

function updateSoundButtonUI() {
  const labelEl = els.soundToggle.querySelector(".pill-label");
  if (!state.soundEnabled) {
    els.soundIcon.textContent = "🔇";
    if (labelEl) labelEl.textContent = "Muted";
    return;
  }
  els.soundIcon.textContent = "🔊";
  if (labelEl) {
    labelEl.textContent = state.musicPlaying ? "Music On" : "Tap for Music";
  }
}

function playMusicNote(freq, duration, volume, type, attack = 0.02) {
  if (!state.audioCtx || state.audioCtx.state !== "running" || !freq || !musicBus) return;
  const now = state.audioCtx.currentTime;
  const osc = state.audioCtx.createOscillator();
  const gain = state.audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(musicBus);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

function startKidsMusic() {
  if (!state.soundEnabled || state.musicPlaying) return;
  const audioCtx = ensureAudioContext();
  if (!audioCtx || audioCtx.state !== "running") return;

  state.musicPlaying = true;
  updateSoundButtonUI();

  const stepMs = 235;
  const playStep = () => {
    if (!state.soundEnabled || !state.musicPlaying) return;
    const idx = state.musicStep % KIDS_MELODY.length;
    const mel = KIDS_MELODY[idx];
    const bass = KIDS_BASS[idx];
    const chord = KIDS_CHORDS[idx];

    if (mel) {
      // Warm celesta/kalimba lead + gentle octave shimmer
      playMusicNote(mel, 0.48, 0.046, "sine", 0.018);
      playMusicNote(mel * 2, 0.24, 0.011, "triangle", 0.015);
    }
    if (bass) {
      playMusicNote(bass, 0.56, 0.028, "triangle", 0.025);
    }
    if (chord) {
      chord.forEach((f) => playMusicNote(f, 1.75, 0.014, "sine", 0.14));
    }
    state.musicStep = (state.musicStep + 1) % KIDS_MELODY.length;
  };

  playStep();
  state.musicTimer = setInterval(playStep, stepMs);
}

function stopKidsMusic() {
  state.musicPlaying = false;
  if (state.musicTimer) {
    clearInterval(state.musicTimer);
    state.musicTimer = null;
  }
  updateSoundButtonUI();
}

async function tryUnlockAndPlayMusic() {
  if (!state.soundEnabled) return;
  try {
    const audioCtx = ensureAudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
    if (audioCtx.state === "running") {
      startKidsMusic();
    }
  } catch {
    // Browser requires a direct user gesture before audio playback
  }
  updateSoundButtonUI();
}

function setupAutoplayMusic() {
  // Attempt immediate playback when the link opens
  tryUnlockAndPlayMusic();

  // If browser blocks autoplay until first tap, start automatically on first interaction anywhere
  const unlockOnGesture = () => {
    if (!state.soundEnabled) return;
    tryUnlockAndPlayMusic().then(() => {
      if (state.musicPlaying) {
        document.removeEventListener("pointerdown", unlockOnGesture);
        document.removeEventListener("keydown", unlockOnGesture);
      }
    });
  };
  document.addEventListener("pointerdown", unlockOnGesture, { passive: true });
  document.addEventListener("keydown", unlockOnGesture, { passive: true });
}

function playSound(kind) {
  if (!state.soundEnabled) return;
  const audioCtx = ensureAudioContext();
  if (!audioCtx) return;

  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    if (kind === "open") {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.085);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.085, now + idx * 0.085 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 1.05);
        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 1.1);
      });
    } else if (kind === "sparkle") {
      [880, 1174.66, 1567.98].forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.05, now + idx * 0.045 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.4);
        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.42);
      });
    }
  } catch {
    // Ignore restricted audio errors
  }
}

/* ---------- Spawn Curved-Flight Window Butterflies ---------- */
function spawnWindowButterflies() {
  els.butterflySwarm.innerHTML = "";
  state.flyingButterflies = [];

  const rect = els.windowFrame.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height * 0.48;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const baseTime = performance.now();
  const count = 30;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "swarm-butterfly";
    const species = REAL_BUTTERFLY_SPECIES[i % REAL_BUTTERFLY_SPECIES.length];
    el.innerHTML = createRealisticButterflySVG(species, `fly-${i}-${Date.now()}`);
    el.style.opacity = "0";
    el.style.setProperty("--flap-speed", `${(0.16 + Math.random() * 0.12).toFixed(2)}s`);
    els.butterflySwarm.appendChild(el);

    const p0 = {
      x: originX + (Math.random() - 0.5) * (rect.width * 0.34),
      y: originY + (Math.random() - 0.5) * (rect.height * 0.28)
    };

    const angle = -Math.PI * 0.96 + (i / (count - 1)) * Math.PI * 0.92 + (Math.random() - 0.5) * 0.22;
    const midDist = Math.min(vw, vh) * (0.25 + Math.random() * 0.25);
    const endDist = Math.max(vw, vh) * (0.62 + Math.random() * 0.36);

    const p1 = {
      x: p0.x + Math.cos(angle) * (midDist * 0.45) + (Math.random() - 0.5) * 70,
      y: p0.y + Math.sin(angle) * (midDist * 0.45) - 20
    };
    const p2 = {
      x: p0.x + Math.cos(angle + (Math.random() - 0.5) * 0.5) * midDist,
      y: p0.y + Math.sin(angle) * midDist - 40
    };
    const p3 = {
      x: p0.x + Math.cos(angle + (Math.random() - 0.5) * 0.35) * endDist,
      y: p0.y + Math.sin(angle) * endDist - 90
    };

    const delay = i < 15 ? i * 42 : 340 + (i - 15) * 48;

    state.flyingButterflies.push({
      el,
      p0,
      p1,
      p2,
      p3,
      startTime: baseTime + delay,
      duration: 1850 + Math.random() * 750,
      startScale: 0.24 + Math.random() * 0.14,
      endScale: 0.9 + Math.random() * 0.55,
      trailColor: species.foreInner
    });
  }
  startAnimationLoop();
}

/* ---------- Interactive Ambient Butterflies Around Card ---------- */
function populateCardButterflies() {
  els.cardButterflies.innerHTML = "";
  const placements = [
    { top: "-18px", left: "-8px", size: 52, rot: "-16deg", delay: "0s", flyX: "-55px" },
    { top: "14px", right: "-14px", size: 48, rot: "20deg", delay: "0.7s", flyX: "65px" },
    { bottom: "28%", left: "-18px", size: 42, rot: "-14deg", delay: "1.2s", flyX: "-65px" },
    { bottom: "-16px", right: "14px", size: 50, rot: "14deg", delay: "0.4s", flyX: "55px" }
  ];

  placements.forEach((pos, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ambient-card-butterfly";
    btn.setAttribute("aria-label", "Tap butterfly to make it flutter");
    btn.innerHTML = createRealisticButterflySVG(REAL_BUTTERFLY_SPECIES[idx % REAL_BUTTERFLY_SPECIES.length], `card-${idx}`);
    if (pos.top) btn.style.top = pos.top;
    if (pos.bottom) btn.style.bottom = pos.bottom;
    if (pos.left) btn.style.left = pos.left;
    if (pos.right) btn.style.right = pos.right;
    btn.style.setProperty("--cb-size", `${pos.size}px`);
    btn.style.setProperty("--cb-rot", pos.rot);
    btn.style.setProperty("--cb-delay", pos.delay);
    btn.style.setProperty("--cb-dur", `${3.6 + idx * 0.45}s`);
    btn.style.setProperty("--fly-away-x", pos.flyX);

    btn.addEventListener("click", () => {
      if (btn.classList.contains("fluttered")) return;
      const r = btn.getBoundingClientRect();
      playSound("sparkle");
      for (let i = 0; i < 14; i++) {
        addSparkle(r.left + r.width / 2, r.top + r.height / 2, {
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4 - 1
        });
      }
      btn.classList.add("fluttered");
      setTimeout(() => {
        btn.classList.remove("fluttered");
      }, 2400);
    });

    els.cardButterflies.appendChild(btn);
  });
}

/* ---------- Main Sequence Orchestration ---------- */
function openInvitationSequence() {
  if (state.isAnimating || state.isOpened) return;
  state.isAnimating = true;

  playSound("open");
  tryUnlockAndPlayMusic();

  const btnRect = els.heroButterflyBtn.getBoundingClientRect();
  triggerTapExplosion(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height * 0.34);

  els.meadowButterflies.classList.add("is-hidden");
  els.windowScene.classList.add("is-opening");

  setTimeout(() => {
    spawnWindowButterflies();
  }, 240);

  setTimeout(() => {
    document.body.classList.add("card-open");
    els.windowScene.classList.add("is-card-shown");
    els.invitationWrapper.classList.add("is-visible");
    els.invitationWrapper.setAttribute("aria-hidden", "false");
    populateCardButterflies();
    triggerConfettiBurst();
    state.isOpened = true;
    state.isAnimating = false;
    setTimeout(updateScrollDownVisibility, 320);
  }, 1850);
}

function replayIntro() {
  if (state.isAnimating) return;
  state.isOpened = false;
  document.body.classList.remove("card-open");
  els.scrollDownBtn.classList.remove("is-visible");
  els.invitationWrapper.classList.remove("is-visible");
  els.invitationWrapper.setAttribute("aria-hidden", "true");
  els.windowScene.classList.remove("is-card-shown");
  els.windowScene.classList.remove("is-opening");
  els.meadowButterflies.classList.remove("is-hidden");
  els.butterflySwarm.innerHTML = "";
  state.flyingButterflies = [];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateScrollDownVisibility() {
  if (!state.isOpened) {
    els.scrollDownBtn.classList.remove("is-visible");
    return;
  }
  const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
  els.scrollDownBtn.classList.toggle("is-visible", remaining > 44);
}

/* ---------- Parallax & Hero Sparkle Trail ---------- */
function setupParallaxAndTrails() {
  let lastTrail = 0;
  window.addEventListener("pointermove", (e) => {
    if (!state.isOpened && !state.isAnimating) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      els.windowParallax.style.setProperty("--tilt-y", `${(nx * 6).toFixed(2)}deg`);
      els.windowParallax.style.setProperty("--tilt-x", `${(-ny * 5).toFixed(2)}deg`);

      const now = performance.now();
      if (now - lastTrail > 45) {
        lastTrail = now;
        addSparkle(e.clientX, e.clientY, { size: 2.2, decay: 0.035 });
      }
    }
  });
}

/* ---------- Calendar (.ics) Download ---------- */
function downloadCalendarEvent() {
  const c = state.config;
  const iso = (c.isoDateTime || DEFAULT_CONFIG.isoDateTime).replace(/[-:]/g, "");
  const datePart = iso.slice(0, 8);
  const timePart = iso.slice(9, 13) || "1600";
  const startStr = `${datePart}T${timePart}00`;
  const endHour = String(Math.min(23, Number(timePart.slice(0, 2)) + 2)).padStart(2, "0");
  const endStr = `${datePart}T${endHour}${timePart.slice(2, 4)}00`;

  const escapeICS = (str) =>
    String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;")
      .replace(/\n/g, "\\n");

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//School Concert Invitation//EN",
    "BEGIN:VEVENT",
    `UID:concert-${datePart}-${Date.now()}@school-invite`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${escapeICS(`${c.title} - ${c.school}`)}`,
    `LOCATION:${escapeICS([c.venue, c.address].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${escapeICS(`${c.subtitle} (${c.time}). ${c.note}`)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kids-concert-invitation.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  playSound("sparkle");
  showToast("Calendar invite downloaded!");
}

/* ---------- Share Link ---------- */
async function shareInvitation() {
  const shareUrl = buildShareURL(state.config);
  const shareData = {
    title: `${state.config.title} — ${state.config.school}`,
    text: `You're invited to ${state.config.school}'s Kids' Concert (${state.config.date} at ${state.config.time}). Tap the butterfly to open!`,
    url: shareUrl
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch {
      // Fall back to clipboard
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    playSound("sparkle");
    showToast("Share link copied to clipboard!");
  } catch {
    showToast("Copy the link from your browser address bar!");
  }
}

/* ---------- RSVP Modal ---------- */
function openRsvpModal() {
  els.rsvpModal.classList.add("is-open");
  els.rsvpModal.setAttribute("aria-hidden", "false");
}

function closeRsvpModal() {
  els.rsvpModal.classList.remove("is-open");
  els.rsvpModal.setAttribute("aria-hidden", "true");
}

function handleRsvpSubmit(e) {
  e.preventDefault();
  const parent = els.rsvpParentName.value.trim();
  const student = els.rsvpStudentName.value.trim();
  const seats = els.rsvpSeats.value;
  const waNumber = String(state.config.whatsapp || "").replace(/\D/g, "");

  closeRsvpModal();
  playSound("open");
  tryUnlockAndPlayMusic();
  triggerConfettiBurst();
  els.rsvpBtn.innerHTML = `<span>✅</span> Confirmed (${seats})`;

  if (waNumber) {
    const msg = `Hello! Confirming attendance for ${state.config.title} (${state.config.school}).\nName: ${parent}${student ? `\nStudent: ${student}` : ""}\nSeats: ${seats}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp RSVP...");
  } else {
    showToast(`Thank you, ${parent}! ${seats} seat(s) confirmed!`);
  }
}

/* ---------- Customize Modal ---------- */
function openCustomizeModal() {
  const c = state.config;
  Object.keys(els.inputs).forEach((key) => {
    els.inputs[key].value = c[key] || "";
  });
  els.customizeModal.classList.add("is-open");
  els.customizeModal.setAttribute("aria-hidden", "false");
}

function closeCustomizeModal() {
  els.customizeModal.classList.remove("is-open");
  els.customizeModal.setAttribute("aria-hidden", "true");
}

async function handleCustomizeSubmit(event) {
  event.preventDefault();
  const updated = {};
  Object.keys(els.inputs).forEach((key) => {
    updated[key] = els.inputs[key].value.trim();
  });
  state.config = { ...DEFAULT_CONFIG, ...updated };
  renderInvitation();

  const shareUrl = buildShareURL(state.config);
  window.history.replaceState({}, "", `?invite=${encodeConfig(state.config)}`);
  closeCustomizeModal();

  try {
    await navigator.clipboard.writeText(shareUrl);
    playSound("sparkle");
    showToast("Updated & share link copied!");
  } catch {
    showToast("Invitation updated!");
  }
}

function resetToDefaults() {
  state.config = { ...DEFAULT_CONFIG };
  Object.keys(els.inputs).forEach((key) => {
    els.inputs[key].value = state.config[key] || "";
  });
  renderInvitation();
  window.history.replaceState({}, "", window.location.pathname);
  showToast("Reset to default sample details");
}

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2800);
}

/* ---------- Init ---------- */
function init() {
  loadConfigFromURL();
  renderInvitation();
  createSkyAtmosphere();
  populateMeadowButterflies();
  resizeCanvas();
  startAnimationLoop();
  setupParallaxAndTrails();
  setupAutoplayMusic();

  state.countdownTimer = setInterval(updateCountdown, 1000);
  window.addEventListener("resize", () => {
    resizeCanvas();
    updateScrollDownVisibility();
  });
  window.addEventListener("scroll", updateScrollDownVisibility, { passive: true });

  els.scrollDownBtn.addEventListener("click", () => {
    const step = Math.min(window.innerHeight * 0.72, 420);
    window.scrollBy({ top: step, behavior: "smooth" });
  });

  els.heroButterflyBtn.addEventListener("click", openInvitationSequence);
  els.replayBtn.addEventListener("click", replayIntro);
  els.calendarBtn.addEventListener("click", downloadCalendarEvent);
  els.shareBtn.addEventListener("click", shareInvitation);

  els.rsvpBtn.addEventListener("click", openRsvpModal);
  els.closeRsvpBtn.addEventListener("click", closeRsvpModal);
  els.rsvpModal.addEventListener("click", (e) => {
    if (e.target === els.rsvpModal) closeRsvpModal();
  });
  els.rsvpForm.addEventListener("submit", handleRsvpSubmit);

  els.soundToggle.addEventListener("click", async () => {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) {
      await tryUnlockAndPlayMusic();
      showToast("Kids' music & sparkles on");
    } else {
      stopKidsMusic();
      showToast("Music & sound muted");
    }
  });

  els.customizeToggle.addEventListener("click", openCustomizeModal);
  els.closeModalBtn.addEventListener("click", closeCustomizeModal);
  els.customizeModal.addEventListener("click", (e) => {
    if (e.target === els.customizeModal) closeCustomizeModal();
  });
  els.customizeForm.addEventListener("submit", handleCustomizeSubmit);
  els.resetDefaultBtn.addEventListener("click", resetToDefaults);
}

init();
