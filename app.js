const appEl = document.getElementById("app");
const navLinks = document.querySelectorAll(".nav-link");
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

const REPO_OWNER = "Kwovoth";
const REPO_NAME = "my-website";
const CHESS_USERNAME = "kwovoth";

let active3dFilter = "all";
let activeBookFilter = "all";
let liveChessStats = null;

// Mobile nav toggle
navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

function tierBadge(grade) {
  const cleanGrade = String(grade || "C").trim().toUpperCase();
  return `<span class="tier-badge tier-${cleanGrade}">${cleanGrade}</span>`;
}

// ---------------- AUTO-LOADERS (GITHUB & CHESS.COM) ----------------
async function fetchJsonFolder(folderName) {
  const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${folderName}`;
  const res = await fetch(apiUrl);
  if (!res.ok) return null;

  const files = await res.json();
  const jsonFiles = files.filter(f => f.type === "file" && f.name.endsWith(".json"));
  if (jsonFiles.length === 0) return null;

  const items = await Promise.all(
    jsonFiles.map(async file => {
      const fileRes = await fetch(file.download_url);
      return fileRes.json();
    })
  );
  return items;
}

async function loadStudio3d() {
  try {
    const items = await fetchJsonFolder("studio3d");
    if (items && items.length > 0) {
      SITE_DATA.studio3d = items;
      refreshIfOn(["home", "3d"]);
    }
  } catch (err) {
    console.warn("studio3d auto-load skipped:", err);
  }
}

async function loadGameLit() {
  try {
    const items = await fetchJsonFolder("gamelit");
    if (items && items.length > 0) {
      SITE_DATA.gamelitBooks = items;
      refreshIfOn(["home", "gamelit"]);
    }
  } catch (err) {
    console.warn("gamelit auto-load skipped:", err);
  }
}

function parseMarkdownWithFrontmatter(rawText) {
  const match = rawText.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  const meta = {};
  let body = rawText;

  if (match) {
    body = match[2].trim();
    match[1].split(/\r?\n/).forEach(line => {
      const idx = line.indexOf(":");
      if (idx === -1) return;
      const key = line.slice(0, idx).trim().toLowerCase();
      const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (key) meta[key] = value;
    });
  }

  return {
    week: Number(meta.week) || 0,
    title: meta.title || "Untitled Entry",
    date: meta.date || "",
    thesis: meta.thesis || "",
    html: typeof marked !== "undefined" ? marked.parse(body) : `<p>${body}</p>`
  };
}

async function loadMasterKeyEntries() {
  try {
    const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/master-key`;
    const res = await fetch(apiUrl);
    if (!res.ok) return;

    const files = await res.json();
    const mdFiles = files.filter(f => f.type === "file" && f.name.endsWith(".md"));
    if (mdFiles.length === 0) return;

    const loadedEntries = await Promise.all(
      mdFiles.map(async file => {
        const fileRes = await fetch(file.download_url);
        const rawText = await fileRes.text();
        return parseMarkdownWithFrontmatter(rawText);
      })
    );

    loadedEntries.sort((a, b) => b.week - a.week);

    SITE_DATA.masterKey.entries = loadedEntries;
    SITE_DATA.masterKey.currentWeek = Math.max(...loadedEntries.map(e => e.week), 0);

    const latestWithThesis = loadedEntries.find(e => e.thesis);
    if (latestWithThesis) {
      SITE_DATA.masterKey.runningThesis = latestWithThesis.thesis;
    }

    refreshIfOn(["home", "master-key"]);
  } catch (err) {
    console.warn("Master Key folder auto-load skipped:", err);
  }
}

async function loadChessRatings() {
  try {
    const res = await fetch(`https://api.chess.com/pub/player/${CHESS_USERNAME}/stats`);
    if (!res.ok) return;
    const data = await res.json();

    const controls = [
      { label: "Rapid", rating: data.chess_rapid?.last?.rating },
      { label: "Blitz", rating: data.chess_blitz?.last?.rating },
      { label: "Bullet", rating: data.chess_bullet?.last?.rating },
      { label: "Daily", rating: data.chess_daily?.last?.rating }
    ].filter(c => typeof c.rating === "number");

    if (controls.length > 0) {
      const rapid = data.chess_rapid?.last?.rating;
      const bestCurrent = rapid || Math.max(...controls.map(c => c.rating));
      liveChessStats = {
        controls,
        currentRating: bestCurrent,
        progressPercent: Math.min(100, Math.round((bestCurrent / 1000) * 100))
      };
      refreshIfOn(["home", "chess"]);
    }
  } catch (err) {
    console.warn("Chess.com API fetch skipped:", err);
  }
}

function refreshIfOn(routes) {
  const currentHash = (window.location.hash || "#home").replace("#", "");
  if (routes.includes(currentHash)) {
    renderRoute();
  }
}

// ---------------- VIEW: HOME (CHARACTER SHEET) ----------------
function renderHome() {
  const { profile, masterKey, gamelitBooks, studio3d } = SITE_DATA;
  const latestBook = gamelitBooks[0] || { title: "Coming Soon", overall: "S" };
  const latest3d = studio3d[0] || { title: "3D Workshop", description: "Prints and Blender animations." };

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
        <h3>${SITE_DATA.chess.currentGoal}${liveChessStats ? ` (${liveChessStats.currentRating})` : ""}</h3>
        <p class="muted" style="margin-bottom:16px;">Chess960, historic games, and Tuesday noon games at UN Plaza (Chess in the Park & SK8 SF).</p>
        <a href="#chess" class="btn">Enter Chess Corner →</a>
      </article>
    </div>
  `;
}

// ---------------- VIEW: 3D STUDIO ----------------
function render3d() {
  const items = SITE_DATA.studio3d.filter(item => {
    if (active3dFilter === "all") return true;
    const itemType = (item.type || "").toLowerCase();
    return itemType.includes(active3dFilter);
  });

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
      ${items.map(item => `
        <article class="card">
          <div class="media-thumb">
            ${item.image ? `<img src="${item.image}" alt="${item.title}" />` : `[ ${(item.type || "3D").toUpperCase()} PREVIEW ]`}
          </div>
          <p class="eyebrow">${item.software || item.tools || "3D Workshop"}</p>
          <h3>${item.title}</h3>
          <p class="muted" style="font-size:0.92rem;margin-bottom:16px;">${item.description || ""}</p>
          ${item.linkUrl ? `<a href="${item.linkUrl}" class="btn btn-ghost" target="_blank" rel="noopener">${item.linkLabel || "View Project"} ↗</a>` : ""}
        </article>
      `).join("")}
    </div>
  `;
}

// ---------------- VIEW: MASTER KEY 24-WEEK STUDY ----------------
function renderMasterKey() {
  const mk = SITE_DATA.masterKey;
  const pct = Math.min(100, Math.round((mk.currentWeek / mk.totalWeeks) * 100));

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
        ${entry.html ? `
          <div class="markdown-body">${entry.html}</div>
        ` : `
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
        `}
      </article>
    `).join("")}
  `;
}

// ---------------- VIEW: GAMELIT READING LOG ----------------
function renderGameLit() {
  const books = SITE_DATA.gamelitBooks.filter(b =>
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
      ${books.map(book => `
        <article class="card">
          <div class="book-header">
            <div>
              <p class="eyebrow" style="margin-bottom:4px;">${book.subgenre || "GameLit"} · ${book.status || "Logged"}</p>
              <h2 style="margin:0;">${book.title} <span class="muted" style="font-size:0.75em;font-weight:400;">by ${book.author}</span></h2>
            </div>
            <div style="text-align:right;">
              <div class="mono muted" style="font-size:0.68rem;margin-bottom:4px;">OVERALL</div>
              ${tierBadge(book.overall)}
            </div>
          </div>
          <p class="muted">${book.blurb || book.review || ""}</p>

          <div class="stats-grid">
            ${SITE_DATA.gamelitStatsList.map(stat => {
              const grade = (book.stats && (book.stats[stat.key] || book.stats[stat.label])) || "C";
              return `
                <div class="stat-row">
                  <span>${stat.label}</span>
                  ${tierBadge(grade)}
                </div>
              `;
            }).join("")}
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

// ---------------- VIEW: CHESS ----------------
function renderChess() {
  const ch = SITE_DATA.chess;
  const pct = liveChessStats ? liveChessStats.progressPercent : ch.progressPercent;

  return `
    <div class="section-header">
      <p class="eyebrow">SPOKE 04 // OVER-THE-BOARD & ONLINE</p>
      <h1>Chess Corner</h1>
      <p class="muted">Working toward 1000, playing Chess960, and catching local games around San Francisco.</p>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <article class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <p class="eyebrow" style="margin:0;">ACTIVE QUEST</p>
          ${liveChessStats ? `<span class="mono" style="font-size:0.82rem;color:var(--cyan);">${liveChessStats.currentRating} / 1000</span>` : ""}
        </div>
        <h2 style="margin-top:6px;">${ch.currentGoal}</h2>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
        ${liveChessStats ? `
          <div class="chess-ratings-grid">
            ${liveChessStats.controls.map(c => `
              <div class="chess-rating-pill">
                <span class="muted">${c.label}</span>
                <strong class="mono" style="color:var(--cyan);">${c.rating}</strong>
              </div>
            `).join("")}
          </div>
        ` : `<p class="muted" style="font-size:0.9rem;margin-bottom:16px;">Always up for a casual game or a Chess960 match.</p>`}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
          <a href="https://www.chess.com/member/${CHESS_USERNAME}" class="btn btn-ghost" target="_blank" rel="noopener">Challenge @${CHESS_USERNAME} on Chess.com ↗</a>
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
function renderRoute() {
  const hash = (window.location.hash || "#home").replace("#", "");
  const validRoutes = ["home", "3d", "master-key", "gamelit", "chess"];
  const route = validRoutes.includes(hash) ? hash : "home";

  navLinks.forEach(link => {
    link.classList.toggle("active", link.dataset.route === route);
  });

  mainNav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");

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
window.addEventListener("DOMContentLoaded", () => {
  renderRoute();
  loadStudio3d();
  loadGameLit();
  loadMasterKeyEntries();
  loadChessRatings();
});
