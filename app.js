const appEl = document.getElementById("app");
const navLinks = document.querySelectorAll(".nav-link");
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

let active3dFilter = "all";
let activeBookFilter = "all";
let dynamic3dCards = null;   // Loaded asynchronously from GitHub studio3d/ folder
let dynamicBooks = null;     // Loaded asynchronously from GitHub gamelit/ folder
let liveChessStats = null;   // Loaded asynchronously from Chess.com public API

// Mobile nav toggle
navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

function tierBadge(grade) {
  const clean = String(grade || "C").trim().toUpperCase();
  return `<span class="tier-badge tier-${clean}">${clean}</span>`;
}

// Friendly stat lookup: accepts short keys OR full labels (case-insensitive)
function resolveStatGrade(bookStats, statObj) {
  if (!bookStats) return "C";
  if (bookStats[statObj.key]) return bookStats[statObj.key];
  if (bookStats[statObj.label]) return bookStats[statObj.label];

  const lowerKey = statObj.key.toLowerCase();
  const lowerLabel = statObj.label.toLowerCase();
  for (const [k, v] of Object.entries(bookStats)) {
    const lk = k.trim().toLowerCase();
    if (lk === lowerKey || lk === lowerLabel) return v;
  }
  return "C";
}

// ---------------- DYNAMIC 3D STUDIO LOADER ----------------
async function load3dStudioCards() {
  if (dynamic3dCards !== null) return dynamic3dCards;

  try {
    const res = await fetch(
      "https://api.github.com/repos/Kwovoth/my-website/contents/studio3d"
    );
    if (!res.ok) throw new Error("Could not list studio3d folder");
    const files = await res.json();
    const jsonFiles = Array.isArray(files)
      ? files.filter(f => f.name.endsWith(".json"))
      : [];

    if (jsonFiles.length === 0) throw new Error("No JSON cards found");

    const cards = await Promise.all(
      jsonFiles.map(async f => {
        const cardRes = await fetch(f.download_url);
        return cardRes.json();
      })
    );

    // Sort newest first by date
    cards.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    dynamic3dCards = cards;
  } catch (err) {
    console.warn("Falling back to local studio3d.js / data.js:", err);
    if (typeof STUDIO_3D_DATA !== "undefined" && STUDIO_3D_DATA.length > 0) {
      dynamic3dCards = STUDIO_3D_DATA;
    } else if (typeof SITE_DATA !== "undefined" && Array.isArray(SITE_DATA.studio3d)) {
      dynamic3dCards = SITE_DATA.studio3d;
    } else {
      dynamic3dCards = [];
    }
  }

  return dynamic3dCards;
}

// ---------------- DYNAMIC GAMELIT LOADER ----------------
async function loadGameLitBooks() {
  if (dynamicBooks !== null) return dynamicBooks;

  try {
    const res = await fetch(
      "https://api.github.com/repos/Kwovoth/my-website/contents/gamelit"
    );
    if (!res.ok) throw new Error("Could not list gamelit folder");
    const files = await res.json();
    const jsonFiles = Array.isArray(files)
      ? files.filter(f => f.name.endsWith(".json"))
      : [];

    if (jsonFiles.length === 0) throw new Error("No JSON book logs found");

    const books = await Promise.all(
      jsonFiles.map(async f => {
        const bookRes = await fetch(f.download_url);
        return bookRes.json();
      })
    );

    // Sort newest first by date
    books.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    dynamicBooks = books;
  } catch (err) {
    console.warn("Falling back to local data.js gamelitBooks:", err);
    if (typeof SITE_DATA !== "undefined" && Array.isArray(SITE_DATA.gamelitBooks)) {
      dynamicBooks = SITE_DATA.gamelitBooks;
    } else {
      dynamicBooks = [];
    }
  }

  return dynamicBooks;
}

// ---------------- DYNAMIC CHESS.COM STATS LOADER ----------------
async function loadChessStats() {
  if (liveChessStats !== null) return liveChessStats;

  const modes = [
    { key: "chess_rapid", label: "Rapid" },
    { key: "chess_daily", label: "Daily" },
    { key: "chess_blitz", label: "Blitz" },
    { key: "chess_bullet", label: "Bullet" }
  ];

  try {
    const res = await fetch("https://api.chess.com/pub/player/kwovoth/stats");
    if (!res.ok) throw new Error("Could not fetch Chess.com stats");
    const data = await res.json();

    const controls = modes.map(mode => ({
      label: mode.label,
      current: typeof data?.[mode.key]?.last?.rating === "number" ? data[mode.key].last.rating : null,
      best: typeof data?.[mode.key]?.best?.rating === "number" ? data[mode.key].best.rating : null
    }));

    const primary = controls.find(c => c.current !== null) || null;

    if (primary) {
      liveChessStats = {
        rating: primary.current,
        modeLabel: primary.label,
        progressPercent: Math.min(100, Math.max(0, Math.round((primary.current / 1000) * 100))),
        controls
      };
    } else {
      liveChessStats = {
        rating: null,
        modeLabel: null,
        progressPercent: SITE_DATA.chess.progressPercent,
        controls
      };
    }
  } catch (err) {
    console.warn("Falling back to local data.js chess progressPercent:", err);
    liveChessStats = {
      rating: null,
      modeLabel: null,
      progressPercent: SITE_DATA.chess.progressPercent,
      controls: modes.map(m => ({ label: m.label, current: null, best: null }))
    };
  }

  return liveChessStats;
}

// ---------------- VIEW: HOME (CHARACTER SHEET) ----------------
function renderHome() {
  const { profile, masterKey } = SITE_DATA;
  const books = dynamicBooks || SITE_DATA.gamelitBooks || [];
  const latestBook = books[0] || { title: "GameLit Log", overall: "SSS" };
  const cards3d = dynamic3dCards || (typeof STUDIO_3D_DATA !== "undefined" ? STUDIO_3D_DATA : SITE_DATA.studio3d || []);
  const latest3d = cards3d[0] || {
    title: "3D Studio",
    description: "Multi-color prints, custom models, and Blender animations."
  };

  return `
    <section class="hero-card">
      <div class="hero-top">
        <div>
          <p class="eyebrow">DIGITAL CALLING CARD // LVL 39</p>
          <h1>${profile.handle} <span class="muted" style="font-weight:400;font-size:0.65em;">(${profile.realName})</span></h1>
          <p class="mono" style="color:var(--cyan-dim);font-size:0.9rem;">${profile.tagline}</p>
        </div>
        <div class="status-pill">
          <span class="status-dot"></span>
          <span>${profile.location}</span>
        </div>
      </div>

      <p style="max-width:740px;margin-bottom:14px;">${profile.bio}</p>
      <p class="muted" style="max-width:740px;font-size:0.95rem;">${profile.tabletopNote}</p>

      <div class="tag-row">
        ${profile.tags.map(t => `<span class="tag">${t}</span>`).join("")}
      </div>
    </section>

    <div class="section-header">
      <p class="eyebrow">ACTIVE QUESTS & SPOKES</p>
      <h2>Explore the Workshop</h2>
    </div>

    <div class="grid-2">
      <article class="card">
        <p class="eyebrow">01 // 3D STUDIO</p>
        <h3>${latest3d.title}</h3>
        <p class="muted" style="margin-bottom:16px;">${latest3d.description}</p>
        <a href="#3d" class="btn">Open 3D Studio →</a>
      </article>

      <article class="card">
        <p class="eyebrow">02 // MASTER KEY STUDY (WEEK ${masterKey.currentWeek}/${masterKey.totalWeeks})</p>
        <h3>Testing Haanel Against Scripture</h3>
        <p class="muted" style="margin-bottom:16px;">A 24-week writing study launching ${masterKey.startDate} with a live Running Thesis.</p>
        <a href="#master-key" class="btn">Read the Study →</a>
      </article>

      <article class="card">
        <p class="eyebrow">03 // GAMELIT LOG</p>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <h3 style="margin:0;">${latestBook.title}</h3>
          ${tierBadge(latestBook.overall)}
        </div>
        <p class="muted" style="margin-bottom:16px;">12-stat F-to-SSS reviews across LitRPG, Progression Fantasy, and System Apocalypse.</p>
        <a href="#gamelit" class="btn">Browse Reading Log →</a>
      </article>

      <article class="card">
        <p class="eyebrow">04 // CHESS</p>
        <h3>${SITE_DATA.chess.currentGoal} & SF Park Play</h3>
        <p class="muted" style="margin-bottom:16px;">Chess960, historic games, and Tuesday noon games at UN Plaza (Chess in the Park & SK8 SF).</p>
        <a href="#chess" class="btn">Enter Chess Corner →</a>
      </article>
    </div>
  `;
}

// ---------------- VIEW: 3D STUDIO ----------------
function render3d() {
  const allCards = dynamic3dCards || [];
  const items = allCards.filter(item =>
    active3dFilter === "all" ? true : item.type === active3dFilter
  );

  return `
    <div class="section-header">
      <p class="eyebrow">SPOKE 01 // 3D STUDIO</p>
      <h1>3D Prints & Blender Animations</h1>
      <p class="muted">Multi-color prints, custom models, and animation work.</p>
    </div>

    <div class="filter-bar">
      <button class="filter-btn ${active3dFilter === "all" ? "active" : ""}" data-3d-filter="all">All Work</button>
      <button class="filter-btn ${active3dFilter === "print" ? "active" : ""}" data-3d-filter="print">3D Prints</button>
      <button class="filter-btn ${active3dFilter === "animation" ? "active" : ""}" data-3d-filter="animation">Animations</button>
    </div>

    <div class="grid-3">
      ${items.length > 0 ? items.map(item => `
        <article class="card">
          <div class="media-thumb">
            ${item.youtubeId
              ? `<iframe src="https://www.youtube.com/embed/${item.youtubeId}" title="${item.title}" style="width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
              : item.image
                ? `<img src="${item.image}" alt="${item.title}" />`
                : `[ ${(item.type || "3D").toUpperCase()} PREVIEW ]`
            }
          </div>
          <p class="eyebrow">${item.software || ""}</p>
          <h3>${item.title}</h3>
          <p class="muted" style="font-size:0.92rem;margin-bottom:16px;">${item.description}</p>
          ${item.linkUrl ? `<a href="${item.linkUrl}" class="btn btn-ghost" target="_blank" rel="noopener">${item.linkLabel || "View Project"} ↗</a>` : ""}
        </article>
      `).join("") : `<p class="muted">No 3D Studio cards found yet. Drop a .json card into your <code>studio3d/</code> folder on GitHub to get started!</p>`}
    </div>
  `;
}

// ---------------- VIEW: MASTER KEY 24-WEEK STUDY ----------------
function renderMasterKey() {
  const mk = SITE_DATA.masterKey;
  const pct = Math.round((mk.currentWeek / mk.totalWeeks) * 100);

  return `
    <div class="section-header">
      <p class="eyebrow">SPOKE 02 // 24-WEEK WRITING STUDY</p>
      <h1>The Master Key, Tested Against Scripture</h1>
      <p class="muted">One lesson a week from Charles Haanel's 1919 public-domain text, tested in context against the Bible.</p>
    </div>

    <section class="card thesis-banner">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
        <p class="eyebrow" style="margin:0;">PINNED RUNNING THESIS</p>
        <span class="mono" style="font-size:0.82rem;color:var(--cyan);">WEEK ${mk.currentWeek} OF ${mk.totalWeeks} (${pct}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.max(pct, 4)}%;"></div>
      </div>
      <p style="font-size:1.05rem;margin-top:10px;">"${mk.runningThesis}"</p>
      <p style="margin-top:12px;">
        <a href="${mk.sourceUrl}" class="btn btn-ghost" target="_blank" rel="noopener">Read Free 1919 Source Text ↗</a>
      </p>
    </section>

    ${mk.entries.map(entry => `
      <article class="card essay-card">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span class="eyebrow" style="margin:0;">WEEK ${entry.week}</span>
          <span class="mono muted" style="font-size:0.8rem;">${entry.date}</span>
        </div>
        <h2 style="margin-top:6px;">${entry.title}</h2>
        <div class="essay-parts">
          <div class="essay-part">
            <div class="essay-part-label">1. Haanel's Claim</div>
            <p>${entry.claim}</p>
          </div>
          <div class="essay-part">
            <div class="essay-part-label">2. The Scripture Test</div>
            <p>${entry.scripture}</p>
          </div>
          <div class="essay-part">
            <div class="essay-part-label">3. Verdict So Far</div>
            <p>${entry.verdict}</p>
          </div>
        </div>
      </article>
    `).join("")}
  `;
}

// ---------------- VIEW: GAMELIT READING LOG ----------------
function renderGameLit() {
  const allBooks = dynamicBooks || SITE_DATA.gamelitBooks || [];
  const books = allBooks.filter(b =>
    activeBookFilter === "all" ? true : (b.status || "").toLowerCase() === activeBookFilter
  );

  return `
    <div class="section-header">
      <p class="eyebrow">SPOKE 03 // 12-STAT F → SSS TIER SYSTEM</p>
      <h1>GameLit Reading Log</h1>
      <p class="muted">Every series graded from F to SSS across 12 categories.</p>
    </div>

    <div class="filter-bar">
      <button class="filter-btn ${activeBookFilter === "all" ? "active" : ""}" data-book-filter="all">All Series</button>
      <button class="filter-btn ${activeBookFilter === "reading" ? "active" : ""}" data-book-filter="reading">Currently Reading</button>
      <button class="filter-btn ${activeBookFilter === "finished" ? "active" : ""}" data-book-filter="finished">Finished</button>
    </div>

    <div style="display:grid;gap:20px;">
      ${books.length > 0 ? books.map(book => `
        <article class="card">
          <div class="book-header">
            <div>
              <p class="eyebrow" style="margin-bottom:4px;">${book.subgenre || ""} · ${book.status || ""}</p>
              <h2 style="margin:0;">${book.title} <span class="muted" style="font-size:0.75em;font-weight:400;">by ${book.author}</span></h2>
            </div>
            <div style="text-align:right;">
              <div class="mono muted" style="font-size:0.68rem;margin-bottom:4px;">OVERALL</div>
              ${tierBadge(book.overall)}
            </div>
          </div>
          <p class="muted">${book.blurb || ""}</p>

          <div class="stats-grid">
            ${SITE_DATA.gamelitStatsList.map(stat => `
              <div class="stat-row">
                <span>${stat.label}</span>
                ${tierBadge(resolveStatGrade(book.stats, stat))}
              </div>
            `).join("")}
          </div>
        </article>
      `).join("") : `<p class="muted">No book logs found yet. Drop a .json review into your <code>gamelit/</code> folder on GitHub to get started!</p>`}
    </div>
  `;
}

// ---------------- VIEW: CHESS ----------------
function renderChess() {
  const ch = SITE_DATA.chess;
  const pct = liveChessStats ? liveChessStats.progressPercent : ch.progressPercent;
  const ratingBadge = liveChessStats && liveChessStats.rating !== null
    ? `<span class="mono" style="font-size:0.82rem;color:var(--cyan);">LIVE ${liveChessStats.modeLabel.toUpperCase()}: ${liveChessStats.rating} / 1000</span>`
    : `<span class="mono muted" style="font-size:0.82rem;">${pct}% TO 1000</span>`;

  const controls = liveChessStats && Array.isArray(liveChessStats.controls)
    ? liveChessStats.controls
    : [
        { label: "Rapid", current: null, best: null },
        { label: "Daily", current: null, best: null },
        { label: "Blitz", current: null, best: null },
        { label: "Bullet", current: null, best: null }
      ];

  return `
    <div class="section-header">
      <p class="eyebrow">SPOKE 04 // OVER-THE-BOARD & ONLINE</p>
      <h1>Chess Corner</h1>
      <p class="muted">Working toward 1000, playing Chess960, and catching local games around San Francisco.</p>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <article class="card">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;">
          <p class="eyebrow" style="margin:0;">ACTIVE QUEST</p>
          ${ratingBadge}
        </div>
        <h2 style="margin-top:6px;">${ch.currentGoal}</h2>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div class="stats-grid" style="margin-top:14px;margin-bottom:16px;padding-top:12px;">
          ${controls.map(c => `
            <div class="stat-row">
              <span>${c.label}</span>
              <span class="mono" style="color:${c.current !== null ? "var(--cyan)" : "var(--muted)"};font-weight:600;">
                ${c.current !== null ? c.current : "—"}${c.best !== null ? ` <span class="muted" style="font-size:0.75em;font-weight:400;">(Best ${c.best})</span>` : ""}
              </span>
            </div>
          `).join("")}
        </div>

        <p class="muted" style="font-size:0.9rem;margin-bottom:16px;">Always up for a casual game or a Chess960 match.</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          ${ch.profiles.map(p => `<a href="${p.url}" class="btn btn-ghost" target="_blank" rel="noopener">${p.label} ↗</a>`).join("")}
        </div>
      </article>

      <article class="card">
        <p class="eyebrow">VARIANT SPOTLIGHT</p>
        <h2>Freestyle / Chess960</h2>
        <p class="muted">${ch.chess960Note}</p>
      </article>
    </div>

    <div class="grid-2">
      <article class="card">
        <p class="eyebrow">LOCAL PLAY // SAN FRANCISCO</p>
        <h2>Where I Play Over-the-Board</h2>
        ${ch.localPlay.map(spot => `
          <div class="essay-part" style="margin-top:12px;">
            <div class="essay-part-label">${spot.schedule}</div>
            <h3>${spot.name}</h3>
            <p class="muted" style="font-size:0.9rem;">${spot.note}</p>
          </div>
        `).join("")}
      </article>

      <article class="card">
        <p class="eyebrow">STUDY ARCHIVE</p>
        <h2>Favorite Historic Games</h2>
        ${ch.historicGames.map(game => `
          <div class="essay-part" style="margin-top:12px;">
            <h3>${game.title}</h3>
            <p class="muted" style="font-size:0.9rem;">${game.takeaway}</p>
          </div>
        `).join("")}
      </article>
    </div>
  `;
}

// ---------------- ROUTER ----------------
async function renderRoute() {
  const hash = (window.location.hash || "#home").replace("#", "");
  const validRoutes = ["home", "3d", "master-key", "gamelit", "chess"];
  const route = validRoutes.includes(hash) ? hash : "home";

  navLinks.forEach(link => {
    link.classList.toggle("active", link.dataset.route === route);
  });

  mainNav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");

  if (route === "home") {
    await Promise.all([load3dStudioCards(), loadGameLitBooks()]);
  } else if (route === "3d") {
    await load3dStudioCards();
  } else if (route === "gamelit") {
    await loadGameLitBooks();
  } else if (route === "chess") {
    await loadChessStats();
  }

  if (route === "home") appEl.innerHTML = renderHome();
  if (route === "3d") appEl.innerHTML = render3d();
  if (route === "master-key") appEl.innerHTML = renderMasterKey();
  if (route === "gamelit") appEl.innerHTML = renderGameLit();
  if (route === "chess") appEl.innerHTML = renderChess();

  bindInteractiveEvents();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function bindInteractiveEvents() {
  document.querySelectorAll("[data-3d-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      active3dFilter = btn.dataset["3dFilter"];
      renderRoute();
    });
  });

  document.querySelectorAll("[data-book-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeBookFilter = btn.dataset.bookFilter;
      renderRoute();
    });
  });
}

window.addEventListener("hashchange", renderRoute);
window.addEventListener("DOMContentLoaded", renderRoute);
