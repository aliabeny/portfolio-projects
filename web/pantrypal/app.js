/* PantryPal: search, filters, favorites and the recipe dialog. */
(() => {
  "use strict";

  const STORAGE_KEY = "pantrypal.favorites";
  const ALL_CATEGORIES = "All";

  const byId = (id) => document.getElementById(id);
  const elements = {
    searchForm: byId("search-form"),
    searchInput: byId("search-input"),
    filterForm: byId("filter-form"),
    categoryOptions: byId("category-options"),
    dietOptions: byId("diet-options"),
    favoritesOnly: byId("favorites-only"),
    favoritesCount: byId("favorites-count"),
    storageNotice: byId("storage-notice"),
    resultsHeading: byId("results-heading"),
    resultsCount: byId("results-count"),
    clearFilters: byId("clear-filters"),
    list: byId("recipe-list"),
    empty: byId("empty-state"),
    emptyTitle: byId("empty-title"),
    emptyMessage: byId("empty-message"),
    emptyAction: byId("empty-action"),
    cardTemplate: byId("card-template"),
    dialog: byId("recipe-dialog"),
    dialogClose: byId("dialog-close"),
    dialogCloth: byId("dialog-cloth"),
    dialogTitle: byId("dialog-title"),
    dialogDescription: byId("dialog-description"),
    dialogTime: byId("dialog-time"),
    dialogServings: byId("dialog-servings"),
    dialogCategory: byId("dialog-category"),
    dialogLabels: byId("dialog-labels"),
    dialogFavorite: byId("dialog-favorite"),
    dialogIngredients: byId("dialog-ingredients"),
    dialogSteps: byId("dialog-steps")
  };

  const recipesById = new Map(RECIPES.map((recipe) => [recipe.id, recipe]));
  const state = {
    query: "",
    category: ALL_CATEGORIES,
    diets: new Set(),
    favoritesOnly: false,
    favorites: loadFavorites(),
    openRecipeId: null
  };

  // ---------- Favorites ----------

  function loadFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      // Ignore damaged data and recipes that no longer exist.
      return new Set(Array.isArray(saved) ? saved.filter((id) => recipesById.has(id)) : []);
    } catch {
      return new Set();
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.favorites]));
      elements.storageNotice.hidden = true;
    } catch {
      elements.storageNotice.hidden = false;
    }
  }

  function toggleFavorite(id) {
    if (!state.favorites.delete(id)) {
      state.favorites.add(id);
    }
    saveFavorites();
    updateFavoriteControls();
  }

  /** Updates hearts in place so the button being used keeps keyboard focus. */
  function updateFavoriteControls() {
    for (const [id, card] of cards) {
      card.querySelector(".heart").setAttribute("aria-pressed", String(state.favorites.has(id)));
    }
    elements.favoritesCount.textContent = state.favorites.size;
    if (state.openRecipeId) {
      elements.dialogFavorite.textContent = state.favorites.has(state.openRecipeId)
        ? "Remove from favorites"
        : "Add to favorites";
    }
  }

  // ---------- Searching and filtering ----------

  /** Lowercases and strips accents, so "jalapeno" finds "jalapeño". */
  function normalize(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  const toWords = (text) => normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];

  /**
   * With commas, each part is one ingredient ("coconut milk, chickpeas").
   * Without them, every word is its own term.
   */
  function parseQuery(query) {
    const parts = query.includes(",") ? query.split(",") : query.split(/\s+/);
    return parts.map(toWords).filter((words) => words.length > 0);
  }

  /** True when every word in the term starts some word in the text. */
  function matchesTerm(text, termWords) {
    const textWords = toWords(text);
    return termWords.every((termWord) => textWords.some((word) => word.startsWith(termWord)));
  }

  /**
   * Returns null when the recipe does not match. Otherwise returns the
   * ingredients that matched, so the card can show why it was found.
   */
  function searchRecipe(recipe, terms) {
    const matched = new Set();
    for (const term of terms) {
      const ingredients = recipe.ingredients.filter(({ name }) => matchesTerm(name, term));
      if (ingredients.length === 0 && !matchesTerm(recipe.name, term)) {
        return null;
      }
      ingredients.forEach(({ name }) => matched.add(name.split(",")[0]));
    }
    return [...matched];
  }

  function passesFilters(recipe) {
    return (
      (state.category === ALL_CATEGORIES || recipe.category === state.category) &&
      [...state.diets].every((diet) => recipe.diets.includes(diet)) &&
      (!state.favoritesOnly || state.favorites.has(recipe.id))
    );
  }

  const hasActiveFilters = () =>
    state.query.trim() !== "" ||
    state.category !== ALL_CATEGORIES ||
    state.diets.size > 0 ||
    state.favoritesOnly;

  // ---------- Rendering ----------

  const formatTime = (recipe) =>
    `${recipe.minutes} minutes${recipe.extraTime ? ` ${recipe.extraTime}` : ""}`;

  function fillList(list, items, createContent) {
    list.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement("li");
        li.append(...[createContent(item)].flat());
        return li;
      })
    );
  }

  function createCard(recipe) {
    const card = elements.cardTemplate.content.firstElementChild.cloneNode(true);
    const cloth = card.querySelector(".cloth");
    cloth.dataset.category = recipe.category;
    cloth.innerHTML = PlateArt.draw(recipe);

    const heart = card.querySelector(".heart");
    heart.setAttribute("aria-label", `Favorite: ${recipe.name}`);
    heart.addEventListener("click", () => onHeartClick(recipe.id));

    const open = card.querySelector(".card-open");
    open.textContent = recipe.name;
    open.addEventListener("click", () => openRecipe(recipe));

    card.querySelector(".card-time").textContent = formatTime(recipe);
    card.querySelector(".card-description").textContent = recipe.description;
    fillList(card.querySelector(".labels"), recipe.diets, (diet) => diet);
    return card;
  }

  function onHeartClick(id) {
    const position = [...elements.list.children].indexOf(cards.get(id));
    toggleFavorite(id);
    if (state.favoritesOnly && !state.favorites.has(id)) {
      // The card is about to disappear, so move focus to its neighbor.
      render();
      const remaining = elements.list.children;
      const next = remaining[Math.min(position, remaining.length - 1)];
      (next ? next.querySelector(".heart") : elements.resultsHeading).focus();
    }
  }

  function render() {
    const terms = parseQuery(state.query);
    const visible = [];

    for (const recipe of RECIPES) {
      const matched = passesFilters(recipe) ? searchRecipe(recipe, terms) : null;
      if (matched === null) {
        continue;
      }
      const card = cards.get(recipe.id);
      const matchLine = card.querySelector(".card-match");
      matchLine.hidden = matched.length === 0;
      matchLine.textContent = matched.length > 0 ? `Uses ${matched.join(", ")}` : "";
      visible.push(card);
    }

    elements.list.replaceChildren(...visible);
    elements.list.hidden = visible.length === 0;
    elements.resultsCount.textContent =
      visible.length === RECIPES.length
        ? `All ${RECIPES.length} recipes`
        : `${visible.length} of ${RECIPES.length} recipes`;
    elements.clearFilters.hidden = !hasActiveFilters() || visible.length === 0;
    renderEmptyState(visible.length === 0);
  }

  function renderEmptyState(isEmpty) {
    elements.empty.hidden = !isEmpty;
    if (!isEmpty) {
      return;
    }
    if (state.favoritesOnly && state.favorites.size === 0) {
      elements.emptyTitle.textContent = "You have no favorites yet";
      elements.emptyMessage.textContent = "Select the heart on any recipe to keep it here.";
      elements.emptyAction.textContent = "Show all recipes";
      return;
    }
    const query = state.query.trim();
    elements.emptyTitle.textContent = query ? `No recipes match "${query}"` : "No recipes match these filters";
    elements.emptyMessage.textContent = query
      ? "Try fewer ingredients, check the spelling, or turn off a filter."
      : "Turn off a dietary label or choose another category.";
    elements.emptyAction.textContent = "Clear search and filters";
  }

  // ---------- Recipe dialog ----------

  function openRecipe(recipe) {
    state.openRecipeId = recipe.id;
    elements.dialogCloth.dataset.category = recipe.category;
    elements.dialogCloth.innerHTML = PlateArt.draw(recipe);
    elements.dialogTitle.textContent = recipe.name;
    elements.dialogDescription.textContent = recipe.description;
    elements.dialogTime.textContent = formatTime(recipe);
    elements.dialogServings.textContent = recipe.servings;
    elements.dialogCategory.textContent = recipe.category;
    fillList(elements.dialogLabels, recipe.diets, (diet) => diet);
    fillList(elements.dialogIngredients, recipe.ingredients, ({ amount, name }) => {
      const quantity = document.createElement("strong");
      quantity.textContent = amount;
      return [quantity, ` ${name}`];
    });
    fillList(elements.dialogSteps, recipe.steps, (step) => step);
    updateFavoriteControls();
    elements.dialog.showModal();
    elements.dialog.scrollTop = 0;
  }

  function onDialogClose() {
    const card = cards.get(state.openRecipeId);
    state.openRecipeId = null;
    // A favorite may have been removed while the dialog was open.
    render();
    (card?.isConnected ? card.querySelector(".card-open") : elements.resultsHeading).focus();
  }

  // ---------- Filters ----------

  function createChip({ type, name, value, checked = false, swatch = false }) {
    const label = document.createElement("label");
    label.className = "chip";
    const input = document.createElement("input");
    Object.assign(input, { type, name, value, checked });
    const text = document.createElement("span");
    if (swatch) {
      const sample = document.createElement("i");
      sample.className = "swatch";
      sample.dataset.category = value;
      sample.setAttribute("aria-hidden", "true");
      text.append(sample);
    }
    text.append(value);
    label.append(input, text);
    return label;
  }

  function buildFilters() {
    const categories = [...new Set(RECIPES.map((recipe) => recipe.category))];
    const diets = [...new Set(RECIPES.flatMap((recipe) => recipe.diets))];
    elements.categoryOptions.append(
      createChip({ type: "radio", name: "category", value: ALL_CATEGORIES, checked: true }),
      ...categories.map((value) => createChip({ type: "radio", name: "category", value, swatch: true }))
    );
    elements.dietOptions.append(...diets.map((value) => createChip({ type: "checkbox", name: "diet", value })));
  }

  function readFilters() {
    const data = new FormData(elements.filterForm);
    state.category = data.get("category") ?? ALL_CATEGORIES;
    state.diets = new Set(data.getAll("diet"));
    state.favoritesOnly = elements.favoritesOnly.checked;
    state.query = elements.searchInput.value;
    render();
  }

  function clearAll() {
    elements.filterForm.reset();
    elements.searchInput.value = "";
    readFilters();
    elements.searchInput.focus();
  }

  // ---------- Start-up ----------

  buildFilters();
  const cards = new Map(RECIPES.map((recipe) => [recipe.id, createCard(recipe)]));

  elements.searchInput.addEventListener("input", readFilters);
  elements.searchForm.addEventListener("submit", (event) => event.preventDefault());
  elements.filterForm.addEventListener("change", readFilters);
  elements.filterForm.addEventListener("submit", (event) => event.preventDefault());
  elements.clearFilters.addEventListener("click", clearAll);
  elements.emptyAction.addEventListener("click", clearAll);
  elements.dialogClose.addEventListener("click", () => elements.dialog.close());
  elements.dialogFavorite.addEventListener("click", () => toggleFavorite(state.openRecipeId));
  elements.dialog.addEventListener("close", onDialogClose);
  elements.dialog.addEventListener("click", (event) => {
    // Only the backdrop reports the dialog itself as the target.
    if (event.target === elements.dialog) {
      elements.dialog.close();
    }
  });

  // Keep favorites in step when PantryPal is open in more than one tab.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      state.favorites = loadFavorites();
      updateFavoriteControls();
      render();
    }
  });

  updateFavoriteControls();
  // Browsers may restore form values on reload, so read them instead of assuming defaults.
  readFilters();
})();
