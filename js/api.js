// ==========================================================================
// 1. KONFIGURATION UND DOM-ELEMENTE
// ==========================================================================
const GITHUB_USERNAME = 'emapint02';
const CACHE_KEY = 'portfolio-github-cache';
const CACHE_TIME_MS = 60 * 60 * 1000; // 1 Stunde in Millisekunden (3'600'000 ms)

// DOM-Elemente aus der index.html auswählen
const profileBarElement = document.getElementById('github-profile-bar');
const githubGridElement = document.getElementById('github-grid');

const PRIVATE_PROJECTS_URL = './data/projects.json';

const privateGridElement = document.getElementById('private-projects-grid');
const githubGroupElement = document.getElementById('github-projects-group');
const privateGroupElement = document.getElementById('private-projects-group');

// ==========================================================================
// 2. ZWISCHENSPEICHERUNG IM BROWSER (LOCALSTORAGE CACHING)
// ==========================================================================

// Speichert die abgerufenen GitHub-Daten zusammen mit einem Zeitstempel im localStorage
function saveCachedData(userData, reposData) {
  const cacheObject = {
    timestamp: Date.now(),
    user: userData,
    repos: reposData
  };

  localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObject));
}

// Liefert den Cache, wenn er jünger als 1 Stunde ist.
// Mit allowExpired = true auch einen abgelaufenen Stand (Fallback bei API-Fehlern).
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
    // Defekter Cache-Inhalt oder blockierter localStorage
    return null;
  }
}


// ==========================================================================
// 3. DATENABRUFE ÜBER DIE GITHUB REST API
// ==========================================================================
async function fetchGitHubData() {
  const userUrl = `https://api.github.com/users/${GITHUB_USERNAME}`;
  const reposUrl = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated`;

  const userResponse = await fetch(userUrl);
  // fetch() wirft bei HTTP 403/404 keinen Fehler, daher Status explizit prüfen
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

// Statischer Snapshot im Repo als letzte Rückfallebene
async function fetchGitHubSnapshot() {
  try {
    const response = await fetch('./data/github-snapshot.json');
    return response.ok ? await response.json() : null;
  } catch (error) {
    return null;
  }
}

async function fetchPrivateProjects() {
  const response = await fetch(PRIVATE_PROJECTS_URL);
  if (!response.ok) {
    throw new Error(`Lokale Projekt-JSON Fehler: HTTP ${response.status}`);
  }
  return await response.json();
}


// ==========================================================================
// 4. DARSTELLUNG DER PROFIL-LEISTE UND REPOSITORY-KARTEN (DOM)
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

    // h4 statt h3, da die übergeordnete Projektgruppe bereits ein h3 nutzt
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

function renderPrivateCards(projects) {
  privateGridElement.textContent = '';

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
    privateGridElement.appendChild(card);
  });
}

// ==========================================================================
// 5. FILTER-STEUERUNG UND INITIALISIERUNG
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
      const showPrivate = source === 'all' || source === 'private';

      // classList.toggle(klasse, bedingung): true setzt .hidden, false entfernt es
      githubGroupElement.classList.toggle('hidden', !showGitHub);
      privateGroupElement.classList.toggle('hidden', !showPrivate);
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

    // Fallback bei Rate-Limit (HTTP 403) oder Netzwerkfehler: alter Cache, sonst Snapshot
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

async function loadPrivateProjects() {
  try {
    const projects = await fetchPrivateProjects();
    renderPrivateCards(projects);
  } catch (error) {
    console.error('Fehler beim Laden der privaten Projekte:', error);
    privateGridElement.textContent = '';

    const errorText = document.createElement('p');
    errorText.className = 'error-message';
    errorText.textContent = 'Private Projekte konnten nicht geladen werden.';
    privateGridElement.appendChild(errorText);
  }
}

export function initProjects() {
  initProjectFilters();
  loadGitHubProjects();
  loadPrivateProjects();
}