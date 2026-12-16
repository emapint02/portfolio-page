import * as d3 from 'https://cdn.jsdelivr.net/npm/d3@7.9.0/+esm';

// ==========================================================================
// 1. SKILL-DATEN UND AKTIVER FILTER
// ==========================================================================
const skillsData = [
  {
    name: 'Ansible',
    level: 70,
    category: 'IaC & Automation'
  },
  {
    name: 'Docker Container',
    level: 65,
    category: 'Cloud & Container'
  },
  {
    name: 'Linux',
    level: 60,
    category: 'Linux & Monitoring'
  },
  {
    name: 'CI/CD & GitOps',
    level: 55,
    category: 'IaC & Automation'
  },
  {
    name: 'Grafana & Prometheus',
    level: 55,
    category: 'Linux & Monitoring'
  },
  {
    name: 'Kubernetes',
    level: 45,
    category: 'Cloud & Container'
  },
  {
    name: 'Microsoft Azure',
    level: 40,
    category: 'Cloud & Container'
  },
  {
    name: 'Terraform',
    level: 35,
    category: 'IaC & Automation'
  }
];

let activeCategory = 'Alle';


// ==========================================================================
// 2. BALKENDIAGRAMM ZEICHNEN
// ==========================================================================
export function renderSkillsChart() {
  const container = d3.select('#skills-chart');

  // Nichts zeichnen, wenn der Container fehlt oder versteckt ist
  if (container.empty() || container.node().clientWidth === 0) {
    return;
  }

  container.html('');

  // filter() erzeugt ein neues Array, skillsData bleibt für "Alle" vollständig
  let filteredSkills = skillsData;
  if (activeCategory !== 'Alle') {
    filteredSkills = skillsData.filter(function (skill) {
      return skill.category === activeCategory;
    });
  }

  const tooltip = container
    .append('div')
    .attr('class', 'chart-tooltip');

  // Echte Containerbreite statt fixer 700px, damit die Schrift auf Mobile lesbar bleibt
  const boxStyles = getComputedStyle(container.node());
  const width = container.node().clientWidth
    - parseFloat(boxStyles.paddingLeft)
    - parseFloat(boxStyles.paddingRight);
  const isNarrow = width < 500;
  const margin = { top: 20, right: 24, bottom: 35, left: isNarrow ? 135 : 165 };
  // Höhe wächst mit der Anzahl Balken, damit gefilterte Balken nicht gestreckt werden
  const height = filteredSkills.length * 42 + margin.top + margin.bottom;

  // viewBox in echter Pixelbreite, damit 12px Schrift auch 12px gross bleibt
  const svg = container
    .append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr('aria-label', 'Balkendiagramm meiner technischen Kompetenzen')
    .style('width', '100%')
    .style('height', 'auto');

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const chartGroup = svg
    .append('g')
    .attr('transform', `translate(${margin.left}, ${margin.top})`);

  const xScale = d3.scaleLinear()
    .domain([0, 100])
    .range([0, innerWidth]);

  const yScale = d3.scaleBand()
    .domain(filteredSkills.map((skill) => skill.name))
    .range([0, innerHeight])
    .padding(0.28);

  // Feste Domain mit allen Kategorien, damit Farben beim Filtern stabil bleiben
  const colorScale = d3.scaleOrdinal()
    .domain(['Cloud & Container', 'IaC & Automation', 'Linux & Monitoring'])
    .range(['var(--chart-cloud)', 'var(--chart-iac)', 'var(--chart-linux)']);

  // Events vor .transition() binden, weil Transitions kein .on() kennen
  chartGroup
    .selectAll('.skill-bar')
    .data(filteredSkills)
    .join('rect')
    .attr('class', 'skill-bar')
    .attr('x', 0)
    .attr('y', (d) => yScale(d.name))
    // Startbreite 0 für die Einblend-Animation
    .attr('width', 0)
    .attr('height', yScale.bandwidth())
    .attr('rx', 6)
    // style() statt attr(), weil var() in SVG-Attributen nicht überall funktioniert
    .style('fill', (d) => colorScale(d.category))
    .on('mouseenter', (event, d) => {
      tooltip
        .style('opacity', 1)
        .text(`${d.name} (${d.category}): ${d.level}%`);
    })
    .on('mousemove', (event) => {
      // Mausposition relativ zur .chart-box, stimmt auch nach dem Scrollen
      const [x, y] = d3.pointer(event, container.node());
      // Tooltip nicht über den rechten Rand der Box hinausschieben
      tooltip.style('left', '0px');
      const maxLeft = container.node().clientWidth - tooltip.node().offsetWidth - 8;
      tooltip
        .style('left', `${Math.max(0, Math.min(x + 14, maxLeft))}px`)
        .style('top', `${y - 28}px`);
    })
    .on('mouseleave', () => {
      tooltip.style('opacity', 0);
    })
    .transition()
    .duration(700)
    .attr('width', (d) => xScale(d.level));

  const yAxis = d3.axisLeft(yScale).tickSize(0).tickPadding(10);
  chartGroup
    .append('g')
    .attr('class', 'chart-axis')
    .call(yAxis);

  const xAxis = d3.axisBottom(xScale)
    .ticks(isNarrow ? 3 : 5)
    .tickFormat((d) => `${d}%`);

  chartGroup
    .append('g')
    .attr('class', 'chart-axis')
    .attr('transform', `translate(0, ${innerHeight})`)
    .call(xAxis);
}


// ==========================================================================
// 3. FILTER UND GRÖSSENÄNDERUNG
// ==========================================================================

// Nur einmal aufrufen, sonst stapeln sich die Event-Listener
export function initSkillFilters() {
  // Bei Grössenänderung neu zeichnen, erst 200 ms nach der letzten Änderung
  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderSkillsChart, 200);
  });

  const filterButtons = document.querySelectorAll('#skills-filters .filter-btn');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      filterButtons.forEach(function (btn) {
        btn.classList.remove('is-active');
      });

      button.classList.add('is-active');
      activeCategory = button.getAttribute('data-category');
      renderSkillsChart();
    });
  });
}