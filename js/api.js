// ==========================================================================
// 1. KONFIGURATION UND DOM-ELEMENTE
// ==========================================================================
const GITHUB_USERNAME = 'emapint02';
const CACHE_KEY = 'portfolio-github-cache';
const CACHE_TIME_MS = 60 * 60 * 1000; // 1 Stunde in Millisekunden (3'600'000 ms)

// DOM-Elemente aus der index.html auswählen
const profileBarElement = document.getElementById('github-profile-bar');
const githubGridElement = document.getElementById('github-grid');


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

// Prüft, ob gültige und nicht abgelaufene Daten im localStorage vorhanden sind
function getCachedData() {
  if (localStorage.getItem(CACHE_KEY) === null) {
    return null;
  } else {
    const cacheObject = JSON.parse(localStorage.getItem(CACHE_KEY));

    // Prüfen, ob der Cache jünger als 1 Stunde (CACHE_TIME_MS) ist
    if (Date.now() - cacheObject.timestamp < CACHE_TIME_MS) {
      return cacheObject;
    } else {
      return null;
    }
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


// ==========================================================================
// 5. HAUPTSTEUERUNG UND FEHLERBEHANDLUNG (EXPORT FÜR MAIN.JS)
// ==========================================================================

// Lädt die GitHub-Daten bevorzugt aus dem Cache oder ruft sie neu über die API ab
export async function initGitHub() {
  const cached = getCachedData();

  if (cached !== null) {
    // Daten sind im localStorage-Cache vorhanden und noch gültig
    renderProfileBar(cached.user);
    renderRepoCards(cached.repos);
  } else {
    // Kein gültiger Cache vorhanden -> Live von der GitHub REST API abrufen
    try {
      const data = await fetchGitHubData();
      saveCachedData(data.user, data.repos);
      renderProfileBar(data.user);
      renderRepoCards(data.repos);
    } catch (error) {
      console.error('Fehler beim Abrufen der Daten:', error);
      profileBarElement.textContent = '';

      const errorText = document.createElement('p');
      errorText.className = 'error-message';
      errorText.textContent = 'GitHub-Daten konnten nicht geladen werden.';
      profileBarElement.appendChild(errorText);

      githubGridElement.textContent = '';
    }
  }
}