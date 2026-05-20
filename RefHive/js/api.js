// API helpers for fetching cheatsheet data from the GitHub repository.
// These are kept separate so the data source can be swapped out easily later.

export async function fetchCheatsheets() {
  // Fetch the list of markdown files in the repository folder.
  const res = await fetch(
    "https://api.github.com/repos/Fechin/reference/contents/source/_posts",
  );

  // GitHub returns a JSON array describing each file.
  return await res.json();
}

export async function fetchMarkdown(url) {
  // Given a raw download URL, fetch the markdown text.
  const res = await fetch(url);

  return await res.text();
}
