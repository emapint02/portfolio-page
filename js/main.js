import { initProjects } from './api.js';

// D3 erst laden, wenn die Skills-Ansicht geöffnet wird (Lazy Loading).
// Fällt das CDN aus, funktioniert der Rest der Seite trotzdem.
let chartsModulePromise = null;

function loadCharts() {
  if (chartsModulePromise === null) {
    chartsModulePromise = import('./charts.js')
      .then(function (chartsModule) {
        chartsModule.initSkillFilters();
        return chartsModule;
      })
      .catch(function (error) {
        console.error('D3.js konnte nicht geladen werden:', error);
        document.getElementById('skills-chart').textContent = 'Das Diagramm konnte nicht geladen werden.';
        return null;
      });
  }
  return chartsModulePromise;
}

// ==========================================================================
// 1. DARK / LIGHT MODE UMSCHALTER
// ==========================================================================
const themeToggleBtn = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) {
  htmlElement.setAttribute('data-theme', savedTheme);
  themeToggleBtn.textContent = savedTheme === 'light' ? '☀️' : '🌙';
}

themeToggleBtn.addEventListener('click', function () {
  const currentTheme = htmlElement.getAttribute('data-theme');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  htmlElement.setAttribute('data-theme', nextTheme);
  themeToggleBtn.textContent = nextTheme === 'light' ? '☀️' : '🌙';

  localStorage.setItem('portfolio-theme', nextTheme);
});


// ==========================================================================
// 2. NAVIGATION UND WECHSEL ZWISCHEN UNTERANSICHTEN (SUBPAGES)
// ==========================================================================
const menuToggleBtn = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');
const allSections = document.querySelectorAll('.view-section');
const navLinks = document.querySelectorAll('.nav-link');

menuToggleBtn.addEventListener('click', function () {
  mainNav.classList.toggle('is-open');
});

function showSection(targetId) {
  allSections.forEach(function (section) {
    if (section.id === targetId) {
      section.classList.remove('hidden');
    } else {
      section.classList.add('hidden');
    }
  });

  navLinks.forEach(function (link) {
    if (link.getAttribute('data-target') === targetId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  mainNav.classList.remove('is-open');
  window.scrollTo(0, 0);

  // Erst bei Sichtbarkeit rendern, sonst läuft die Balken-Animation unsichtbar im Hintergrund ab
  if (targetId === 'experience') {
    loadCharts().then(function (chartsModule) {
      if (chartsModule) {
        chartsModule.renderSkillsChart();
      }
    });
  }
}

const viewTriggers = document.querySelectorAll('[data-target]');
viewTriggers.forEach(function (trigger) {
  trigger.addEventListener('click', function (event) {
    event.preventDefault();
    const targetId = trigger.getAttribute('data-target');
    // Hash in die URL schreiben: Deep-Links und Browser-Zurück funktionieren
    if (location.hash !== '#' + targetId) {
      history.pushState(null, '', '#' + targetId);
    }
    showSection(targetId);
  });
});

// Ansicht passend zur URL anzeigen (z. B. .../#projects)
function showSectionFromHash() {
  const targetId = location.hash.slice(1) || 'about';
  const target = document.getElementById(targetId);
  // Nur echte Unterseiten umschalten (der Skip-Link #main-content bleibt unberührt)
  if (target && target.classList.contains('view-section')) {
    showSection(targetId);
  }
}

window.addEventListener('popstate', showSectionFromHash);


// ==========================================================================
// 3. KONTAKTFORMULAR VALIDIERUNG
// ==========================================================================
const contactForm = document.getElementById('contact-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const subjectInput = document.getElementById('subject');
const messageInput = document.getElementById('message');
const formStatus = document.getElementById('form-status');

function setFieldError(inputElement, errorSpanId, errorMessage) {
  const errorSpan = document.getElementById(errorSpanId);
  // Synchronisiert den Zustand mit der nativen HTML5-Validierungs-API
  inputElement.setCustomValidity(errorMessage);

  if (errorMessage !== '') {
    inputElement.classList.add('input-error');
    errorSpan.textContent = errorMessage;
  } else {
    inputElement.classList.remove('input-error');
    errorSpan.textContent = '';
  }
}

contactForm.addEventListener('submit', function (event) {
  event.preventDefault();
  formStatus.textContent = '';
  let isFormValid = true;

  if (nameInput.value.trim().length < 2) {
    setFieldError(nameInput, 'name-error', 'Bitte gib deinen Namen ein (mindestens 2 Zeichen).');
    isFormValid = false;
  } else {
    setFieldError(nameInput, 'name-error', '');
  }

  const emailValue = emailInput.value.trim();
  if (emailValue === '' || !emailValue.includes('@') || !emailValue.includes('.')) {
    setFieldError(emailInput, 'email-error', 'Bitte gib eine gültige E-Mail-Adresse ein.');
    isFormValid = false;
  } else {
    setFieldError(emailInput, 'email-error', '');
  }

  if (subjectInput.value === '') {
    setFieldError(subjectInput, 'subject-error', 'Bitte wähle einen Betreff aus der Liste.');
    isFormValid = false;
  } else {
    setFieldError(subjectInput, 'subject-error', '');
  }

  if (messageInput.value.trim().length < 10) {
    setFieldError(messageInput, 'message-error', 'Bitte schreibe eine Nachricht mit mindestens 10 Zeichen.');
    isFormValid = false;
  } else {
    setFieldError(messageInput, 'message-error', '');
  }

  if (isFormValid) {
    formStatus.textContent = 'Vielen Dank für deine Nachricht :)';
    contactForm.reset();
  }
});


// ==========================================================================
// 4. AUSBILDUNGEN, MODULE UND ARBEITEN (PRO STUFE MIT EIGENER PAGINATION)
// ==========================================================================
const bfhModules = [
  {
    title: 'Web Engineering (EWEB)',
    semester: 'Modul',
    description: 'Aufbau moderner Webapplikationen mit HTML5, CSS3 (Flexbox, Grid), Vanilla JavaScript sowie Web-Architekturen und REST APIs.',
    project: 'Einzelarbeit: Entwicklung dieser responsiven Portfolio-Webseite mit GitHub REST API, localStorage-Caching und D3.js Visualisierung.',
    badges: ['HTML5', 'CSS3', 'JavaScript', 'REST API', 'D3.js']
  },
  {
    title: 'Angewandte Künstliche Intelligenz (EAAI)',
    semester: 'Modul',
    description: 'Praxisnahe Einführung in Anwendungsfelder künstlicher Intelligenz (z. B. Large Language Models, autonomes Fahren), Grundkonzepte des Deep Learning sowie geschäftliche Überlegungen bei der Entwicklung von KI-Lösungen.',
    project: 'Gruppenarbeit: Konzeption und Entwicklung eines KI-Prototyps (MVP) inkl. Business-Bewertung und Abschluss-Pitch.',
    badges: ['Künstliche Intelligenz', 'Deep Learning', 'LLMs', 'AI Business Case']
  },
  {
    title: 'Open-Source-Software-Management (EOSS)',
    semester: 'Modul',
    description: 'Grundlagen für erfolgreiche Open-Source-Praktiken in Organisationen – von der Nutzung über Beiträge zu bestehenden Projekten bis zum Aufbau eigener Communities, eingebettet in Strategie und Governance.',
    project: 'Aktive Open-Source-Beiträge (Pull Requests) in bestehenden GitHub-Repositories sowie Analyse von Governance- und Community-Prozessen.',
    badges: ['Open Source', 'GitHub', 'Governance', 'Community']
  },
  {
    title: 'Moderne Programmierung in R (EMPR)',
    semester: 'Modul',
    description: 'Praxisnahe Einführung in Data-Science-Techniken mit R, RStudio und dem Tidyverse. Fokus auf die strukturierte Aufbereitung und Analyse von Rohdaten zur Gewinnung datenbasierter Erkenntnisse.',
    project: 'Praktische Datenaufbereitung, Analyse und Auswertung von Datensätzen mit RStudio und den Paketen des Tidyverse.',
    badges: ['R', 'RStudio', 'Tidyverse', 'Data Science']
  },
  {
    title: 'Enterprise & IT Service Management (ESMA)',
    semester: 'Modul',
    description: 'Strukturen, Methoden und Techniken zur wertschöpfenden Unterstützung von Geschäftszielen durch IT- und Unternehmensprozesse – vertieft auf Basis des ITIL-4-Frameworks im Kontext der digitalen Transformation.',
    project: 'Anwendung zentraler ITIL-4-Konzepte anhand von Praxisbeispielen und Einblicken externer Service-Management-Fachpersonen.',
    badges: ['ITIL 4', 'ITSM', 'ESM', 'Service Management']
  },
  {
    title: 'Volkswirtschaftslehre (WVWL)',
    semester: 'Pflichtmodul',
    description: 'Zentrale mikro- und makroökonomische Modelle zu Märkten, Marktversagen und Konsumverhalten sowie Wirtschaftswachstum, Inflation, Arbeitslosigkeit und den Instrumenten der Fiskal- und Geldpolitik.',
    project: 'Analytische Einordnung aktueller wirtschafts-, gesellschafts- und geldpolitischer Fragestellungen anhand ökonomischer Modelle.',
    badges: ['Mikroökonomie', 'Makroökonomie', 'Fiskalpolitik', 'Geldpolitik']
  },
  {
    title: 'Nachhaltige Unternehmensführung (WSBU)',
    semester: 'Pflichtmodul',
    description: 'Einführung in die Nachhaltigkeitsperspektive mit Fokus auf Corporate Sustainability, Unternehmenswerte, nachhaltiges Management sowie Nachhaltigkeit im digitalen Umfeld.',
    project: 'Praxisnahe Anwendung der theoretischen Nachhaltigkeitskonzepte auf konkrete Unternehmens- und Digitalisierungsszenarien im Semesterverlauf.',
    badges: ['Nachhaltigkeit', 'Corporate Sustainability', 'Digitalisierung', 'Management']
  }
];

const hftmModules = [
  {
    title: 'IDP as a Service',
    semester: 'HF-Diplomarbeit',
    description: 'Konzeption und Bewertung einer Internal Developer Platform (IDP) nach dem Ansatz «Platform as a Product» unter Einbezug von Requirements Engineering, Qualitätskriterien (ISO/IEC 25010) und FinOps-Aspekten.',
    project: 'Abschlussarbeit (300h Praxisanteil): Entwurf eines praxisnahen Plattform- und Betriebskonzepts an der Schnittstelle zwischen Cloud-Architektur und Wirtschaftlichkeit.',
    badges: ['Diplomarbeit', 'IDP', 'Platform Engineering', 'Requirements Engineering', 'FinOps']
  },
  {
    title: 'Web- & Anwendungsentwicklung',
    semester: 'HF-Schwerpunkt',
    description: 'Grundlagen in JavaScript und TypeScript, komponentenbasierte Entwicklung mit Angular sowie strukturierte Qualitätssicherung mittels Test Driven Development (TDD).',
    project: 'Praxisanwendung «Anwendung entwickeln»: Konzeption, Umsetzung und Testen einer lauffähigen Webapplikation.',
    badges: ['JavaScript', 'TypeScript', 'Angular', 'TDD']
  },
  {
    title: 'Requirements Engineering & Prozessmanagement',
    semester: 'HF-Schwerpunkt',
    description: 'Systematische Anforderungserhebung (RE), Analyse und Modellierung von Geschäftsprozessen (BPM) sowie Gestaltung von IT-Service-Prozessen auf Basis von ITIL.',
    project: 'Praxisanwendungen in Requirements Engineering (PA3) sowie Analyse und Tool-Optimierung betrieblicher Prozesse.',
    badges: ['Requirements Engineering', 'BPM', 'ITIL', 'Prozessoptimierung']
  },
  {
    title: 'Projektmanagement, HERMES & Leadership',
    semester: 'HF-Schwerpunkt',
    description: 'Klassische und agile Projektführung, Anwendung der Schweizer Projektmanagement-Methode HERMES sowie Grundlagen in Leadership, Kommunikation und Verhandlungsführung.',
    project: 'Studienbegleitende Projekt- und Kollaborationsarbeiten über alle drei Studienjahre sowie Vertiefung im HERMES-Framework.',
    badges: ['HERMES', 'Projektmanagement', 'Agil', 'Leadership']
  },
  {
    title: 'IT-Security, Risiko- & Informationsmanagement',
    semester: 'HF-Schwerpunkt',
    description: 'Grundlagen der IT- und Informationssicherheit, systematisches Risikomanagement, strategisches Informationsmanagement sowie rechtliche Rahmenbedingungen im IT-Vertragsrecht.',
    project: 'Analyse und Bewertung technischer sowie organisatorischer Risiken und Sicherheitsmassnahmen im Unternehmenskontext.',
    badges: ['IT-Security', 'Risikomanagement', 'Informationsmanagement', 'Vertragsrecht']
  },
  {
    title: 'Big Data Cockpits, ERP (SAP) & Business Modelle',
    semester: 'HF-Schwerpunkt',
    description: 'Einsatz betrieblicher ERP-Systeme (SAP), Aufbau datengetriebener Entscheidungsgrundlagen mit Big Data Cockpits sowie digitale Transformation (Trafo-Modell) und Geschäftsmodellentwicklung.',
    project: 'Praxisarbeiten «Cockpit erstellen», «Betriebliche Systeme» sowie Konzeption und Bewertung von Geschäfts- und Transformationsmodellen.',
    badges: ['SAP / ERP', 'Big Data Cockpits', 'Trafo-Modell', 'Business Modelle']
  }
];

const efzModules = [
  {
    title: 'IPA: VMware Tanzu Community Edition (PoC)',
    semester: 'Abschlussarbeit (IPA)',
    description: 'Evaluation und Aufbau eines Proof of Concept mit VMware Tanzu Community Edition zur Bereitstellung und Verwaltung von Kubernetes-Clustern auf bestehender Virtualisierungsinfrastruktur.',
    project: 'Selbstständige Planung, technische Umsetzung, Dokumentation und Präsentation der Abschlussarbeit – mein praktischer Einstieg in Container-Orchestrierung und Cloud-Native-Plattformen.',
    badges: ['IPA Abschlussarbeit', 'VMware Tanzu', 'Kubernetes', 'Virtualisierung', 'Proof of Concept']
  },
  {
    title: 'Berufliche Grundbildung – Systemtechnik',
    semester: 'Informatiker EFZ (4 Jahre)',
    description: 'Praxisorientierte Grundausbildung mit Schwerpunkt auf Enterprise-Server-Infrastrukturen, Virtualisierung (VMware vSphere), Netzwerktechnik, Systemadministration sowie Automatisierung mit Scripting.',
    project: 'Vierjährige Praxisausbildung im Enterprise-Umfeld inkl. überbetrieblicher Kurse (üK), Berufsfachschule und schrittweiser Übernahme von Betriebs- und Automatisierungsaufgaben.',
    badges: ['Systemtechnik', 'Virtualisierung', 'Netzwerk', 'Scripting', 'IT-Betrieb']
  }
];

// Kapselt currentPage pro Bildungsstufe via Closure, damit alle 3 Stufen unabhängig blättern
function setupStagePagination(gridId, paginationId, modulesArray) {
  const gridElement = document.getElementById(gridId);
  const paginationElement = document.getElementById(paginationId);
  const itemsPerPage = 2;
  let currentPage = 1;

  function renderStage() {
    const totalPages = Math.ceil(modulesArray.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentItems = modulesArray.slice(startIndex, endIndex);

    gridElement.textContent = '';

    currentItems.forEach(function (item) {
      const card = document.createElement('article');
      card.className = 'project-card';

      const contentDiv = document.createElement('div');

      const title = document.createElement('h4');
      title.textContent = item.title;

      const semester = document.createElement('p');
      semester.className = 'station-sub';
      semester.textContent = item.semester;

      const description = document.createElement('p');
      description.textContent = item.description;

      const projectBox = document.createElement('div');
      projectBox.className = 'module-project';

      const projectLabel = document.createElement('strong');
      projectLabel.textContent = 'Projekt / Erfahrung:';

      projectBox.appendChild(projectLabel);
      projectBox.appendChild(document.createTextNode(item.project));

      contentDiv.appendChild(title);
      contentDiv.appendChild(semester);
      contentDiv.appendChild(description);
      contentDiv.appendChild(projectBox);

      const metaDiv = document.createElement('div');
      metaDiv.className = 'project-meta';

      item.badges.forEach(function (badgeText) {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = badgeText;
        metaDiv.appendChild(badge);
      });

      card.appendChild(contentDiv);
      card.appendChild(metaDiv);
      gridElement.appendChild(card);
    });

    paginationElement.textContent = '';

    if (totalPages > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'filter-btn';
      prevBtn.textContent = 'Zurück';
      prevBtn.disabled = currentPage === 1;
      prevBtn.addEventListener('click', function () {
        if (currentPage > 1) {
          currentPage--;
          renderStage();
        }
      });

      const pageInfo = document.createElement('span');
      pageInfo.textContent = 'Seite ' + currentPage + ' von ' + totalPages;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'filter-btn';
      nextBtn.textContent = 'Weiter';
      nextBtn.disabled = currentPage === totalPages;
      nextBtn.addEventListener('click', function () {
        if (currentPage < totalPages) {
          currentPage++;
          renderStage();
        }
      });

      paginationElement.appendChild(prevBtn);
      paginationElement.appendChild(pageInfo);
      paginationElement.appendChild(nextBtn);
    }
  }

  renderStage();
}

setupStagePagination('bfh-grid', 'bfh-pagination', bfhModules);
setupStagePagination('hftm-grid', 'hftm-pagination', hftmModules);
setupStagePagination('efz-grid', 'efz-pagination', efzModules);

initProjects();
showSectionFromHash();