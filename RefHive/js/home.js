// Home page logic: fetches the list of cheatsheets, groups them by category, and renders cards.
// Also provides a client-side search feature.
import { fetchCheatsheets } from "./api.js";

// Root elements on the home page.
const container = document.getElementById("cheatsheet-list");
const searchInput = document.getElementById("search");

let allItems = [];

// Mapping of category names to file name keywords used for categorization.
// When a cheatsheet filename contains one of these keywords, it is grouped under the matching category.
const categories = {
  "Programming Languages": ["python", "c", "cpp", "csharp", "java", "javascript", "typescript"],
  "Web Development": ["html", "css", "react", "vue", "angular", "nextjs", "tailwind", "sass", "webpack", "vite"],
  "Toolkit": ["docker", "kubernetes", "git", "linux", "bash", "terminal", "nginx", "vim"],
  "Databases": ["mysql", "mongodb", "redis"],
  "Data & AI": ["machine-learning", "data-science", "chatgpt", "ai"],
  "Others": ["regex", "json", "yaml", "markdown", "node", "graphql", "firebase"]
};

// Determine which category a given cheatsheet file belongs to.
// Uses filename keywords (e.g. "python.md" -> "Programming Languages").
function getCategoryForSheet(name) {
  const cleanName = name.toLowerCase().replace(".md", "");
  for (const [category, sheets] of Object.entries(categories)) {
      if (sheets.includes(cleanName)){

      return category;
    }
  }
  return null;
}

// Convert a file name into a human-friendly title.
function formatTitle(name) {
  return name
    .replace(".md", "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

// Uses devicon icons where possible; falls back to a generic icon.
function getIcon(name) {
  const n = name.toLowerCase();

  if (n.includes("javascript"))
    return `<i class="devicon-javascript-plain colored icon"></i>`;

  if (n.includes("python"))
    return `<i class="devicon-python-plain colored icon"></i>`;

  if (n.includes("docker"))
    return `<i class="devicon-docker-plain colored icon"></i>`;

  if (n.includes("git"))
    return `<i class="devicon-git-plain colored icon"></i>`;

  if (n.includes("html"))
    return `<i class="devicon-html5-plain colored icon"></i>`;

  if (n.includes("css"))
    return `<i class="devicon-css3-plain colored icon"></i>`;

  return `<i class="devicon-devicon-plain icon"></i>`;
}

// Fetch the list of cheatsheets and render them grouped by category.
async function loadCheatsheets() {
  const data = await fetchCheatsheets();

  const filtered = data.filter((item) => {
      return getCategoryForSheet(item.name) !== null;
    })
    .slice(0, 100);

  const grouped = {};
  Object.keys(categories).forEach((cat) => {
    grouped[cat] = [];
  });
  

  filtered.forEach((item) => {
    const category = getCategoryForSheet(item.name);
    if (category) {
      grouped[category].push(item);
    }
  });

  Object.entries(grouped).forEach(([category, items]) => {
    if (items.length === 0) return;

    const section = document.createElement("div");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.textContent = category;
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "grid";

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `<a href="cheatsheet.html?file=${item.download_url}">${getIcon(item.name)}
      <span>${formatTitle(item.name)}</span>
      </a>`;
      grid.appendChild(card);
    });

    section.appendChild(grid);
    container.appendChild(section);
  });

  allItems = filtered;
  populateFooter();
}

// Populate the footer with a short list of top and recent cheatsheets.
function populateFooter() {
  const topSheets = document.getElementById("top-sheets");
  const recentSheets = document.getElementById("recent-sheets");

  if (!allItems || allItems.length === 0) return;

  // Define specific top and recent sheets
  const topSheetNames = ["html", "python", "c"];
  const recentSheetNames = ["javascript", "c", "python"];

  const topItems = topSheetNames.map(name => 
    allItems.find(item => item.name.toLowerCase().replace(".md", "") === name)
  ).filter(Boolean);

  const recentItems = recentSheetNames.map(name => 
    allItems.find(item => item.name.toLowerCase().replace(".md", "") === name)
  ).filter(Boolean);

  topItems.forEach((item) => {
    const sheet = document.createElement("div");
    sheet.className = "footer-sheet";
    sheet.innerHTML = `
      <a href="cheatsheet.html?file=${item.download_url}">
        <small>${formatTitle(item.name)}</small>
        <span>Quick Reference</span>
      </a>
    `;
    topSheets.appendChild(sheet);
  });

  recentItems.forEach((item) => {
    const sheet = document.createElement("div");
    sheet.className = "footer-sheet";
    sheet.innerHTML = `
      <a href="cheatsheet.html?file=${item.download_url}">
        <small>${formatTitle(item.name)}</small>
        <span>Quick Reference</span>
      </a>
    `;
    recentSheets.appendChild(sheet);
  });
}

// Filters the visible cheatsheet cards based on user input.
function filterCheatsheets(query) {
  const searchTerm = query.toLowerCase();
  
  container.innerHTML = '';
  
  if (!searchTerm.trim()) {
    loadCheatsheets();
    return;
  }

  const grouped = {};
  Object.keys(categories).forEach((cat) => {
    grouped[cat] = [];
  });

  allItems.forEach((item) => {
    const category = getCategoryForSheet(item.name);
    if (category) {
      const name = formatTitle(item.name).toLowerCase();
      if (name.includes(searchTerm)) {
        grouped[category].push(item);
      }
    }
  });

  Object.entries(grouped).forEach(([category, items]) => {
    if (items.length === 0) return;

    const section = document.createElement("div");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.textContent = category;
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "grid";

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
<a href="cheatsheet.html?file=${item.download_url}">
${getIcon(item.name)}
<span>${formatTitle(item.name)}</span>
</a>
`;
      grid.appendChild(card);
    });

    section.appendChild(grid); 
    container.appendChild(section);
  });
}


// Hook up the search box to filter the cheatsheet list as the user types.
if (searchInput) { 
  searchInput.addEventListener("input", (e) => {
    filterCheatsheets(e.target.value);
  });
}

//Logout Button Logic: Clears user session and redirects to login page.
document.getElementById("logout-btn").addEventListener("click", function() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
});

// Initial load of cheatsheets.
loadCheatsheets();