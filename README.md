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
* **Design & UX:** Clean Slate Dark Mode & Light Mode über CSS Custom Properties (gespeichert im `localStorage`), Subpage-Navigation und responsives Layout (Flexbox & CSS Grid)
* **Komplexe Datenintegration:** Kombination aus **GitHub REST API** (inkl. `localStorage`-Caching mit 1h-TTL und `response.ok`-Fehlerbehandlung) und lokaler JSON-Datenquelle (`data/projects.json`) mit Quellen-Filter
* **D3.js Visualisierung:** Interaktives Skill-Balkendiagramm mit Kategorie-Filtern, Hover-Tooltip und Balken-Animation
* **Pagination & Formular:** Unabhängige Pagination pro Bildungsstufe (BFH, HFTM, EFZ) sowie Kontaktformular mit benutzerdefinierter Validierung (`setCustomValidity`)
* **Security:** XSS-sicheres DOM-Rendering über `document.createElement()` und `.textContent` (ohne `innerHTML`) sowie `rel="noopener noreferrer"` für externe Links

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
│   └── projects.json   # Lokale JSON-Datenquelle für private Projekte
│
├── js/
│   ├── main.js         # Hauptskript (Navigation, Theme, Pagination & Formularvalidierung)
│   ├── api.js          # GitHub REST API, localStorage-Cache, JSON-Fetch & Projekt-Filter
│   └── charts.js       # Interaktives D3.js Skill-Diagramm
│
└── assets/
    └── images/         # Profilbild und visuelle Assets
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
| **3. JavaScript & Formular** | Subpage-Navigation, Pagination, Menü-Toggle und Validierung | 🟢 Abgeschlossen |
| **4. APIs, Caching & Security** | GitHub REST API (`localStorage`-TTL), `projects.json`, Filter & XSS-Schutz | 🟢 Abgeschlossen |
| **5. D3.js & Inhalte** | Interaktives Skill-Diagramm sowie Befüllung aller Projekte & Module | 🟢 Abgeschlossen |
| **6. Design-Feinschliff & QA** | Tablet-Breakpoint, visuelles Finetuning und finale Abnahme | 🟢 Abgeschlossen |