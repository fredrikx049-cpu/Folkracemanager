const articles = getArticles();
let currentCategory = "Alla";

const heroGrid = document.getElementById("heroGrid");
const articleGrid = document.getElementById("articleGrid");
const articleCount = document.getElementById("articleCount");
const categoryNav = document.getElementById("categoryNav");

function articleButton(article, className, headingTag = "h3") {
  const button = document.createElement("button");
  button.className = `card-button ${className}`;
  button.setAttribute("aria-label", `Läs ${article.title}`);
  button.innerHTML = `
    <img src="${article.image}" alt="" loading="lazy">
    <div class="${className.includes("hero") ? "hero-content" : "content"}">
      <p class="eyebrow">${article.category}${article.aiSummary ? '<span class="ai-label">AI-SAMMANFATTNING</span>' : ""}</p>
      <${headingTag}>${article.title}</${headingTag}>
      <p>${article.lead}</p>
      <div class="meta">${article.date} • ${article.author}</div>
    </div>`;
  button.addEventListener("click", () => openArticle(article));
  return button;
}

function renderHero() {
  heroGrid.innerHTML = "";
  if (!articles.length) return;
  heroGrid.appendChild(articleButton(articles[0], "hero-main", "h2"));
  if (articles[1]) heroGrid.appendChild(articleButton(articles[1], "hero-side", "h2"));
}

function renderArticles() {
  const filtered = currentCategory === "Alla"
    ? articles.slice(2)
    : articles.filter(a => a.category === currentCategory);

  articleGrid.innerHTML = "";
  filtered.forEach(article => articleGrid.appendChild(articleButton(article, "article-card")));
  articleCount.textContent = `${filtered.length} artiklar`;
}

categoryNav.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  currentCategory = button.dataset.category;
  [...categoryNav.querySelectorAll("button")].forEach(b => b.classList.toggle("active", b === button));
  renderArticles();
});

const articleDialog = document.getElementById("articleDialog");
function openArticle(article) {
  document.getElementById("articleCategory").textContent = article.category;
  document.getElementById("articleTitle").textContent = article.title;
  document.getElementById("articleLead").textContent = article.lead;
  document.getElementById("articleMeta").textContent = `${article.date} • Av ${article.author}`;
  const image = document.getElementById("articleImage");
  image.src = article.image;
  image.alt = article.title;
  document.getElementById("articleBody").innerHTML =
    article.body.map(p => `<p>${p}</p>`).join("") +
    (article.sourceUrl
      ? `<a class="source-link" href="${article.sourceUrl}" target="_blank" rel="noopener noreferrer">Läs originalartikeln ↗</a>`
      : "");
  articleDialog.showModal();
}
document.getElementById("closeArticle").addEventListener("click", () => articleDialog.close());

const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");
function setMenu(open) {
  drawer.classList.toggle("open", open);
  backdrop.classList.toggle("show", open);
  drawer.setAttribute("aria-hidden", String(!open));
}
document.getElementById("menuBtn").addEventListener("click", () => setMenu(true));
document.getElementById("closeMenu").addEventListener("click", () => setMenu(false));
backdrop.addEventListener("click", () => setMenu(false));

const searchDialog = document.getElementById("searchDialog");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
document.getElementById("searchBtn").addEventListener("click", () => {
  searchDialog.showModal();
  setTimeout(() => searchInput.focus(), 50);
});
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchResults.innerHTML = "";
    return;
  }
  const results = articles.filter(a =>
    `${a.title} ${a.lead} ${a.category} ${a.body.join(" ")}`.toLowerCase().includes(q)
  );
  searchResults.innerHTML = results.length
    ? results.map(a => `<div class="search-result" data-id="${a.id}"><strong>${a.title}</strong><span>${a.category}</span></div>`).join("")
    : "<p>Inga träffar.</p>";
});
searchResults.addEventListener("click", event => {
  const result = event.target.closest("[data-id]");
  if (!result) return;
  const article = articles.find(a => a.id === Number(result.dataset.id));
  searchDialog.close();
  openArticle(article);
});

document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = document.getElementById("email").value;
  localStorage.setItem("on_newsletter_email", email);
  document.getElementById("formMessage").textContent = "Tack! Adressen har sparats lokalt i denna demo.";
  event.target.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();

renderHero();
renderArticles();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
