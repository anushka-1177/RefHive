import { fetchMarkdown } from "./api.js";

const params = new URLSearchParams(location.search);

const file = params.get("file");

const container = document.getElementById("content");

function parseFrontmatter(markdown) {
  const lines = markdown.split('\n');
  if (lines[0] !== '---') return { frontmatter: {}, content: markdown };

  let endIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') {
      endIndex = i;
      break;
    }
  }

  // if (endIndex === -1) return { frontmatter: {}, content: markdown };

  const frontmatterStr = lines.slice(1, endIndex).join('\n');
  const content = lines.slice(endIndex + 1).join('\n');

  // Simple YAML parse for basic structure
  const frontmatter = {};
  const pairs = frontmatterStr.split('\n').filter(line => line.trim() && line.includes(':'));
  pairs.forEach(pair => {
    const colonIndex = pair.indexOf(':');
    const key = pair.substring(0, colonIndex).trim();
    let value = pair.substring(colonIndex + 1).trim();

    if (value.startsWith('- ')) {
      // Handle simple lists
      const listItems = [];
      const listLines = frontmatterStr.split('\n');
      let inList = false;
      for (const line of listLines) {
        if (line.trim().startsWith('- ')) {
          listItems.push(line.trim().substring(2));
          inList = true;
        } else if (inList && line.trim()) {
          break;
        }
      }
      value = listItems;
    }

    frontmatter[key] = value;
  });

  return { frontmatter, content };
}

async function load() {
  const markdown = await fetchMarkdown(file);

  const { frontmatter, content } = parseFrontmatter(markdown);

  let html = '';

  if (frontmatter.title) {
    html += `<h1>${frontmatter.title}</h1>`;
  }

  html += marked.parse(content);

  container.innerHTML = html;

  // Clean attribute lists from headings
  container.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(h => {
    h.innerHTML = h.innerHTML.replace(/\{[^}]*\}/g, '');
  });

  hljs.highlightAll();

  addCopyButtons();
}

function addCopyButtons() {
  document.querySelectorAll("pre").forEach((block) => {
    const btn =  document.createElement("button");

    btn.innerText = "Copy";

    btn.className = "copy";

    btn.onclick = () => {
      navigator.clipboard.writeText(block.innerText);

      btn.innerText = "Copied";
    };

    block.appendChild(btn);
  });
}

load();
