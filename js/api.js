// ==========================================================================
// 1. KONFIGURATION UND DOM-ELEMENTE
// ==========================================================================
const GITHUB_USERNAME = 'emapint02';
const CACHE_KEY = 'portfolio-github-cache';
const CACHE_TIME_MS = 60 * 60 * 1000; // 1 Stunde
const LOCAL_PROJECTS_URL = './data/projects.json';
const GITHUB_SNAPSHOT_URL = './data/github-snapshot.json';

const profileBarElement = document.getElementById('github-profile-bar');
const githubGridElement = document.getElementById('github-grid');
const githubGroupElement = document.getElementById('github-projects-group');
const localGridElement = document.getElementById('local-projects-grid');
const localGroupElement = document.getElementById('local-projects-group');

// ==========================================================================
// 2. CACHE IM LOCALSTORAGE
// ==========================================================================

// Speichert die GitHub-Daten mit Zeitstempel
function saveCachedData(userData, reposData) {
  const cacheObject = {
    timestamp: Date.now(),
    user: userData,
    repos: reposData
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObject));
  } catch (error) {
    // Ohne Speicher läuft die Seite weiter, nur ohne Cache
  }
}

// Liefert den Cache, solange er jünger als 1 Stunde ist
// Mit allowExpired = true auch einen abgelaufenen Cache als Fallback
function getCachedData(allowExpired = false) {
  try {
    const rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache === null) {
      return null;
    }
    const cacheObject = JSON.parse(rawCache);
    const isFresh = Date.now() - cacheObject.timestamp < CACHE_TIME_MS;
    return isFresh || allowExpired ? cacheObject : null;
  } catch (error) {
    // Defekter Cache oder blockierter localStorage
    return null;
  }
}


// ==========================================================================
// 3. DATEN LADEN
// ==========================================================================
async function fetchGitHubData() {
  const userUrl = `https://api.github.com/users/${GITHUB_USERNAME}`;
  const reposUrl = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated`;

  const userResponse = await fetch(userUrl);
  // fetch() wirft bei HTTP 403 oder 404 keinen Fehler, deshalb den Status prüfen
  if (!userResponse.ok) {
    throw new Error(`GitHub User API Fehler: HTTP ${userResponse.status}`);
  }
  const userData = await userResponse.json();

  const reposResponse = await fetch(reposUrl);
  if (!reposResponse.ok) {
    throw new Error(`GitHub Repos API Fehler: HTTP ${reposResponse.status}`);
  }
  const reposData = await reposResponse.json();

  return {
    user: userData,
    repos: reposData
  };
}

// Snapshot aus dem Repo als letzter Fallback, ohne Rate-Limit
async function fetchGitHubSnapshot() {
  try {
    const response = await fetch(GITHUB_SNAPSHOT_URL);
    return response.ok ? await response.json() : null;
  } catch (error) {
    return null;
  }
}

async function fetchLocalProjects() {
  const response = await fetch(LOCAL_PROJECTS_URL);
  if (!response.ok) {
    throw new Error(`Lokale Projekt-JSON Fehler: HTTP ${response.status}`);
  }
  return await response.json();
}


// ==========================================================================
// 4. PROFIL-LEISTE UND KARTEN
// ==========================================================================
function renderProfileBar(user) {
  profileBarElement.textContent = '';

  const infoText = document.createElement('p');
  infoText.textContent =
    `GitHub-Profil: ${user.login} | Öffentliche Repos: ${user.public_repos} | Follower: ${user.followers}`;

  const profileLink = document.createElement('a');
  profileLink.href = user.html_url;
  profileLink.target = '_blank';
  profileLink.rel = 'noopener noreferrer';
  profileLink.className = 'filter-btn';
  profileLink.textContent = 'Profil auf GitHub öffnen';

  profileBarElement.appendChild(infoText);
  profileBarElement.appendChild(profileLink);
}

function renderRepoCards(repos) {
  githubGridElement.textContent = '';

  repos.forEach(function (repo) {
    const card = document.createElement('article');
    card.className = 'project-card';

    const contentDiv = document.createElement('div');

    // h4, weil die Projektgruppe darüber schon ein h3 hat
    const title = document.createElement('h4');
    title.textContent = repo.name;

    const description = document.createElement('p');
    // GitHub liefert null, wenn im Repo keine Beschreibung gesetzt ist
    description.textContent = repo.description || 'Keine Beschreibung vorhanden.';

    contentDiv.appendChild(title);
    contentDiv.appendChild(description);

    const metaDiv = document.createElement('div');
    metaDiv.className = 'project-meta';

    const starsBadge = document.createElement('span');
    starsBadge.className = 'badge';
    starsBadge.textContent = `Sterne: ${repo.stargazers_count}`;

    const repoLink = document.createElement('a');
    repoLink.href = repo.html_url;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.className = 'badge';
    repoLink.textContent = 'Zum Repository';

    metaDiv.appendChild(starsBadge);
    metaDiv.appendChild(repoLink);

    card.appendChild(contentDiv);
    card.appendChild(metaDiv);
    githubGridElement.appendChild(card);
  });
}

function renderLocalCards(projects) {
  localGridElement.textContent = '';

  projects.forEach(function (project) {
    const card = document.createElement('article');
    card.className = 'project-card';

    const contentDiv = document.createElement('div');

    const title = document.createElement('h4');
    title.textContent = project.title;

    const status = document.createElement('p');
    status.className = 'station-sub';
    status.textContent = project.status;

    const description = document.createElement('p');
    description.textContent = project.description;

    contentDiv.appendChild(title);
    contentDiv.appendChild(status);
    contentDiv.appendChild(description);

    const metaDiv = document.createElement('div');
    metaDiv.className = 'project-meta';

    (project.tags || []).forEach(function (tagText) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = tagText;
      metaDiv.appendChild(badge);
    });

    card.appendChild(contentDiv);
    card.appendChild(metaDiv);
    localGridElement.appendChild(card);
  });
}

// ==========================================================================
// 5. FILTER UND INITIALISIERUNG
// ==========================================================================
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('#project-filters .filter-btn');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      filterButtons.forEach(function (btn) {
        btn.classList.remove('is-active');
      });
      button.classList.add('is-active');

      const source = button.getAttribute('data-source');
      const showGitHub = source === 'all' || source === 'github';
      const showLocal = source === 'all' || source === 'local';

      // toggle() mit Bedingung setzt die Klasse bei true und entfernt sie bei false
      githubGroupElement.classList.toggle('hidden', !showGitHub);
      localGroupElement.classList.toggle('hidden', !showLocal);
    });
  });
}

async function loadGitHubProjects() {
  const cached = getCachedData();

  if (cached !== null) {
    renderProfileBar(cached.user);
    renderRepoCards(cached.repos);
    return;
  }

  try {
    const data = await fetchGitHubData();
    saveCachedData(data.user, data.repos);
    renderProfileBar(data.user);
    renderRepoCards(data.repos);
  } catch (error) {
    console.error('Fehler beim Abrufen der GitHub-Daten:', error);

    // Bei Rate-Limit oder Netzwerkfehler zuerst den alten Cache zeigen, sonst den Snapshot
    const fallback = getCachedData(true) || await fetchGitHubSnapshot();
    if (fallback !== null) {
      renderProfileBar(fallback.user);
      renderRepoCards(fallback.repos);

      const hint = document.createElement('p');
      hint.className = 'loading-text';
      hint.textContent = 'Live-API gerade nicht erreichbar. Angezeigt wird ein gespeicherter Stand.';
      profileBarElement.appendChild(hint);
      return;
    }

    profileBarElement.textContent = '';

    const errorText = document.createElement('p');
    errorText.className = 'error-message';
    errorText.textContent = 'GitHub-Daten konnten nicht geladen werden.';
    profileBarElement.appendChild(errorText);

    githubGridElement.textContent = '';
  }
}

async function loadLocalProjects() {
  try {
    const projects = await fetchLocalProjects();
    renderLocalCards(projects);
  } catch (error) {
    console.error('Fehler beim Laden der weiteren Projekte:', error);
    localGridElement.textContent = '';

    const errorText = document.createElement('p');
    errorText.className = 'error-message';
    errorText.textContent = 'Weitere Projekte konnten nicht geladen werden.';
    localGridElement.appendChild(errorText);
  }
}

export function initProjects() {
  initProjectFilters();
  loadGitHubProjects();
  loadLocalProjects();
}