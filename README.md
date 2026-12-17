# Portfolio-Webseite – Emanuele Pintarelli

Dieses Repository enthält meine persönliche Portfolio-Webseite für das Modul **Web Engineering** (HS2026) an der **Berner Fachhochschule (BFH)**.

Die Seite dient als digitale Visitenkarte, stellt meinen Hintergrund als **Cloud Engineer** und Student im Studiengang **B.Sc. Digital Business & AI** vor und zeigt meine bisherigen Projekte und Ausbildungsstationen.

## Rahmendaten

* **Autor:** Emanuele Pintarelli (`emanuele.pintarelli@students.bfh.ch`)
* **Hochschule:** Berner Fachhochschule (BFH) – B.Sc. Digital Business & AI
* **Dozent:** Syrian Hadad
* **Repository:** https://github.com/emapint02/portfolio-page
* **Live-Seite (GitHub Pages):** https://emapint02.github.io/portfolio-page/
* **Abgabetermin:** 18. Dezember 2026

---

## Umgesetzte Features & Architektur

* **Statisches Hosting:** Reines HTML5, CSS3 und modulares Vanilla JavaScript (ES6 Modules) ohne Build-Overhead
* **Design & UX:** Eigene Farbpalette mit Dark Mode & Light Mode über CSS Custom Properties (gespeichert im `localStorage`), Subpage-Navigation und responsives Layout (Flexbox & CSS Grid)
* **Komplexe Datenintegration:** Kombination aus **GitHub REST API** (inkl. `localStorage`-Caching mit 1h-TTL und `response.ok`-Fehlerbehandlung) und lokaler JSON-Datenquelle (`data/projects.json`) mit Quellen-Filter, Fallback bei API-Fehlern
* **D3.js Visualisierung:** Interaktives Skill-Balkendiagramm mit Kategorie-Filtern, Hover-Tooltip und Balken-Animation
* **Navigation & Pagination:** Unteransichten mit Deep-Links und Browser-Zurück sowie unabhängige Pagination pro Bildungsstufe (BFH, HFTM, EFZ)
* **Security:** XSS-sicheres DOM-Rendering über `document.createElement()` und `.textContent` (ohne `innerHTML`) sowie `rel="noopener noreferrer"` für externe Links

---

## Umsetzung der Bewertungskriterien

| Kriterium | Umsetzung | Wo im Code |
| :--- | :--- | :--- |
| **1. Erreichbarkeit** | Öffentlich auf GitHub Pages (Link oben). | `index.html` |
| **2. Responsivität** | Getestet von 320 px bis 1920 px ohne horizontale Scrollleiste. CSS Grid und Flexbox, Breakpoints bei 1024 px (Tablet) und 768 px (Mobile), fluide Schriftgrössen mit `clamp()`. Das D3-Diagramm nutzt die echte Containerbreite und zeichnet sich bei Grössenänderung neu. | `css/style.css`, `js/charts.js` |
| **3. Codequalität und Komplexität** | ES6-Module mit klarer Aufgabentrennung. Datenkombination aus GitHub REST API und lokaler JSON-Quelle mit Quellen-Filter. `localStorage`-Cache mit 1h-TTL und Fallback bei API-Fehlern (z. B. Rate-Limit). Eigene Pagination pro Bildungsstufe. D3.js-Diagramm mit Filter, Tooltip und Animation, per Lazy Loading erst bei Bedarf geladen. | `js/`, `data/` |
| **4. Commit-History** | Feature-Branches und Pull Requests. Commits über das ganze Semester verteilt. | Git-Historie |
| **5. Gestaltung und Funktionalität** | Einheitliches Farbschema über CSS Custom Properties, Dark und Light Mode. Unteransichten mit Deep-Links und Browser-Zurück. Skip-Link, Fokus-Styles und ARIA-Attribute für Tastatur und Screenreader. | `index.html`, `css/style.css`, `js/main.js` |

**Bewusst ohne Authentifizierung:** Eine statische Seite auf GitHub Pages kann kein Secret schützen. Ein API-Token im Frontend wäre für alle lesbar. Deshalb nutzt die Seite nur öffentliche Endpunkte und schützt sich mit Cache und Fallback gegen das Rate-Limit von 60 Anfragen pro Stunde.

**Bewusst ohne Kontaktformular:** Eine statische Seite kann ohne Drittanbieter keine Nachricht versenden. Ein Formular, das nur eine Erfolgsmeldung zeigt, wäre irreführend. Die Kontakt-Ansicht verlinkt deshalb direkt auf LinkedIn und GitHub.

**Web Vitals:** Profilbild als WebP (ca. 12 KB statt 270 KB), feste `width`/`height` gegen Layout-Shifts (CLS), `preconnect` zu CDN und API, D3.js wird erst beim Öffnen der Skills-Ansicht geladen.

---

## Ordnerstruktur

~~~text
portfolio-page/
├── index.html          # Semantisches HTML5-Grundgerüst
├── README.md           # Projektdokumentation
├── .gitignore          # Ausschluss von System- und Editor-Dateien
│
├── css/
│   └── style.css       # Zentrales Stylesheet (Theme-Variablen, Grid, Flexbox, Media Queries)
│
├── data/
│   ├── projects.json   # Lokale JSON-Datenquelle für weitere Projekte
│   └── github-snapshot.json # Fallback, falls die GitHub API nicht erreichbar ist
│
├── js/
│   ├── main.js         # Hauptskript (Navigation mit Deep-Links, Theme, Pagination, Lazy Loading D3)
│   ├── api.js          # GitHub REST API, localStorage-Cache, JSON-Fetch & Projekt-Filter
│   └── charts.js       # Interaktives D3.js Skill-Diagramm
│
└── assets/
    └── images/         # Profilbild (WebP), Favicon (SVG)
~~~

---

## Lokale Ausführung

Für die lokale Vorschau wird `http-serve` oder die VS Code Erweiterung *Live Server* genutzt:

~~~bash
npm i -g http-serve
http-serve
~~~

---

## Projektstatus

| Schritt | Beschreibung | Status |
| :--- | :--- | :--- |
| **1. Setup & HTML-Gerüst** | `.gitignore`, `README.md` und semantische `index.html` | 🟢 Abgeschlossen |
| **2. CSS & Responsive Design** | Grunddesign, Dark/Light Mode, Flexbox-Navigation & CSS Grid | 🟢 Abgeschlossen |
| **3. JavaScript & Navigation** | Subpage-Navigation, Pagination und Menü-Toggle | 🟢 Abgeschlossen |
| **4. APIs, Caching & Security** | GitHub REST API (`localStorage`-TTL), `projects.json`, Filter & XSS-Schutz | 🟢 Abgeschlossen |
| **5. D3.js & Inhalte** | Interaktives Skill-Diagramm sowie Befüllung aller Projekte & Module | 🟢 Abgeschlossen |
| **6. Design-Feinschliff & QA** | Tablet-Breakpoint, visuelles Finetuning und finale Abnahme | 🟢 Abgeschlossen |
| **7. Review & Robustheit** | Deep-Links, Fallbacks für API und CDN, Performance, Barrierefreiheit, Kontakt ohne Formular | 🟢 Abgeschlossen |

---

## Einsatz von KI

Für diese Seite habe ich mit zwei KI-Werkzeugen gearbeitet: Claude (Anthropic) und Google Gemini.

* **Von mir:** Themen, Inhalte, Aufbau und alle Entscheidungen. Ich habe festgelegt, was umgesetzt wird und wie.
* **Mit KI:** Code-Teilumsetzung, Code-Reviews und Erklärungen zu Konzepten und Code.
* **Lernen mit KI:** Gemini hat mir immer wieder Aufgaben in die Codeblöcke eingebaut. Diese Stellen habe ich selbst programmiert, um die Technik zu verstehen und mein Wissen zu verbessern. 
* **Review und Feinschliff:** Mit Claude habe ich die Seite gegen die Bewertungskriterien geprüft und Verbesserungen umgesetzt, zum Beispiel bei Barrierefreiheit, Fallbacks, Performance und Teilen der Dokumentation. 
* **Kontrolle:** Jede Änderung habe ich geprüft, getestet und selbst committet.
