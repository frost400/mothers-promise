(function () {
  const root = document.getElementById("resource-root");
  const hotlineList = document.getElementById("hotline-list");
  const statusEl = document.getElementById("results-status");
  const lastCheckedEl = document.getElementById("last-checked");
  const disclaimerEl = document.getElementById("disclaimer-text");
  const searchInput = document.getElementById("search");
  const categorySelect = document.getElementById("category");
  const countySelect = document.getElementById("county");
  const form = document.getElementById("filters");

  const icons = {
    housing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5V20H4v-8.5Z"/><path d="M10 20v-6h4v6"/></svg>',
    utilities: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"/><path d="M8 7.5c0 3 4 3.5 4 7a4 4 0 1 1-8 0c0-2.4 1.6-3.6 2.4-5.2"/><path d="M16 8.5c1.4 1.6 2.5 3 2.5 5.2A4.5 4.5 0 0 1 14 18"/></svg>',
    benefits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/></svg>',
    food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14l-1.2 8H6.2L5 11Z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    transportation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="10" rx="2"/><path d="M7 16v2M17 16v2M4 12h16"/></svg>',
    disability: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M8 21v-6l-2-4h8l3 4"/><path d="M10 15h5l2 6"/></svg>',
    caregiver: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.2-7-9.2C5 8 7 6.2 9.2 6.2c1.4 0 2.4.7 2.8 1.8.4-1.1 1.4-1.8 2.8-1.8C17 6.2 19 8 19 10.8 19 15.8 12 20 12 20Z"/></svg>',
    legal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 8h10"/><path d="M7 8 4.5 13h5L7 8Zm10 0-2.5 5h5L17 8Z"/></svg>',
    scams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z"/><path d="M12 9v4M12 16h.01"/></svg>',
    "mental-health": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.2-7-9.2C5 8 7 6.2 9.2 6.2c1.4 0 2.4.7 2.8 1.8.4-1.1 1.4-1.8 2.8-1.8C17 6.2 19 8 19 10.8 19 15.8 12 20 12 20Z"/><path d="M9.5 11.5h5"/></svg>',
    "property-tax": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z"/><path d="M9 20v-5h6v5"/></svg>',
    veterans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 14.2 8.2 20 9l-4.2 3.8L17 19l-5-2.8L7 19l1.2-6.2L4 9l5.8-.8L12 3Z"/></svg>',
    libraries: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h6v14H5zM13 5h6v14h-6z"/></svg>',
    health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/><rect x="4" y="4" width="16" height="16" rx="3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4.5h3l1.2 3.2-1.8 1.2a12 12 0 0 0 6.2 6.2l1.2-1.8 3.2 1.2v3A2 2 0 0 1 17.5 19 13.5 13.5 0 0 1 5 6.5a2 2 0 0 1 1.5-2Z"/></svg>',
    safety: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z"/></svg>',
    shelter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 5l8 7"/><path d="M6 11v9h12v-9"/><path d="M10 20v-5h4v5"/></svg>',
    addiction: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16"/><path d="M8 8h8"/><circle cx="12" cy="12" r="8"/></svg>',
    families: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.2"/><circle cx="16" cy="8" r="2.2"/><path d="M4.5 19v-2.2A3.3 3.3 0 0 1 7.8 13.5h.4A3.3 3.3 0 0 1 11.5 16.8V19"/><path d="M12.5 19v-2.2A3.3 3.3 0 0 1 15.8 13.5h.4A3.3 3.3 0 0 1 19.5 16.8V19"/></svg>',
    crisis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4M12 16.5h.01"/></svg>'
  };

  function countyLabel(counties) {
    if (counties.includes("United States")) return "United States";
    if (counties.includes("Ohio") && counties.length === 1) return "Ohio";
    if (counties.includes("Mahoning") && counties.includes("Trumbull")) {
      return "Mahoning and Trumbull";
    }
    return counties.join(", ");
  }

  function servesCounty(counties, county) {
    if (county === "all") return true;
    if (counties.includes(county)) return true;
    if (counties.includes("Ohio") || counties.includes("United States")) return true;
    return false;
  }

  function matchesQuery(item, query) {
    if (!query) return true;
    const haystack = [item.name, item.description, item.category || "", countyLabel(item.counties)]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resourceCard(item) {
    const phone = item.phone
      ? `<a class="phone-link" href="tel:${escapeHtml(item.phoneTel || item.phone)}">Call ${escapeHtml(item.phone)}</a>`
      : "";
    return `<li class="resource">
      <h3>${escapeHtml(item.name)}</h3>
      <p>${escapeHtml(item.description)}</p>
      <p><span class="county-pill">${escapeHtml(countyLabel(item.counties))}</span></p>
      <div class="resource-actions">
        ${phone}
        <a class="visit-button" href="${escapeHtml(item.url)}">Visit website</a>
      </div>
      <p class="url-text">${escapeHtml(item.url)}</p>
    </li>`;
  }

  function render(data) {
    const query = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const county = countySelect.value;

    const filtered = data.resources.filter(function (item) {
      if (category !== "all" && item.category !== category) return false;
      if (!servesCounty(item.counties, county)) return false;
      return matchesQuery(item, query);
    });

    statusEl.textContent = filtered.length === 1
      ? "1 resource matches your search."
      : filtered.length + " resources match your search.";

    if (!filtered.length) {
      root.innerHTML = "<p>No resources match those choices. Try a different word, category, or county.</p>";
      return;
    }

    const html = data.categories.map(function (cat) {
      const items = filtered.filter(function (item) { return item.category === cat.id; });
      if (!items.length) return "";
      return `<section class="category-card tone-${escapeHtml(cat.id)}" aria-labelledby="cat-${escapeHtml(cat.id)}">
        <div class="category-head">
          <span class="category-icon" aria-hidden="true">${icons[cat.id] || ""}</span>
          <div>
            <h2 id="cat-${escapeHtml(cat.id)}"><a href="${escapeHtml(cat.path || "/resources/")}">${escapeHtml(cat.name)}</a></h2>
            <p>${escapeHtml(cat.summary)}</p>
          </div>
        </div>
        <div class="category-body">
          <ul class="resource-list">${items.map(resourceCard).join("")}</ul>
        </div>
      </section>`;
    }).join("");

    root.innerHTML = html;
  }

  function renderHotlines(data) {
    hotlineList.innerHTML = data.hotlines.map(resourceCard).join("");
  }

  const resourceScript = document.querySelector('script[src*="resources.js"]');
  const resourceDataUrl = resourceScript
    ? new URL("../data/resources.json", resourceScript.src).href
    : "/data/resources.json";

  let dataPromise = null;

  function loadData() {
    if (!dataPromise) {
      dataPromise = fetch(resourceDataUrl).then(function (response) {
        if (!response.ok) throw new Error("Could not load the resource list.");
        return response.json();
      }).then(function (data) {
        lastCheckedEl.textContent = "Last checked: " + data.lastCheckedLabel;
        disclaimerEl.textContent = data.disclaimer;
        data.categories.forEach(function (cat) {
          const exists = Array.prototype.some.call(categorySelect.options, function (option) {
            return option.value === cat.id;
          });
          if (exists) return;
          const option = document.createElement("option");
          option.value = cat.id;
          option.textContent = cat.name;
          categorySelect.appendChild(option);
        });
        return data;
      });
    }
    return dataPromise;
  }

  function showLoadError() {
    if (root && root.querySelector(".resource")) {
      statusEl.textContent = "Search needs the resource file. The full list is shown below.";
      return;
    }
    statusEl.textContent = "The resource list could not be loaded. Please refresh the page.";
  }

  function renderFromForm() {
    loadData().then(render).catch(showLoadError);
  }

  form.addEventListener("focusin", function () {
    loadData().catch(showLoadError);
  });
  form.addEventListener("input", renderFromForm);
  form.addEventListener("change", renderFromForm);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    renderFromForm();
  });

  if (!(root && root.querySelector(".resource"))) {
    loadData().then(function (data) {
      renderHotlines(data);
      render(data);
    }).catch(showLoadError);
  }
})();
