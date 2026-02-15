const DEFAULTS = {
  hideShorts: true,
  redirectShorts: true,
  themeEnabled: false,
  bg: "#0f0f10",
  text: "#e8e8ea",
  accent: "#3ea6ff"
};

function applyTheme(opts) {
  const root = document.documentElement;
  if (!opts.themeEnabled) {
    root.style.removeProperty("--ytc-bg");
    root.style.removeProperty("--ytc-text");
    root.style.removeProperty("--ytc-accent");
    root.classList.remove("ytc-theme");
    return;
  }
  root.style.setProperty("--ytc-bg", opts.bg);
  root.style.setProperty("--ytc-text", opts.text);
  root.style.setProperty("--ytc-accent", opts.accent);
  root.classList.add("ytc-theme");
}

function hideShortsIn(node) {
  // Удаляем карточки/блоки где есть ссылка на /shorts
  const selectors = [
    'a[href^="/shorts"]',
    'a[href*="youtube.com/shorts"]'
  ];

  const links = node.querySelectorAll(selectors.join(","));
  for (const a of links) {
    const card =
      a.closest("ytd-rich-item-renderer") ||
      a.closest("ytd-video-renderer") ||
      a.closest("ytd-compact-video-renderer") ||
      a.closest("ytd-rich-section-renderer") ||
      a.closest("ytd-reel-shelf-renderer") ||
      a.closest("ytd-reel-item-renderer");

    if (card) card.style.setProperty("display", "none", "important");
  }

  // Убираем пункт в меню (на случай если title другой язык/атрибуты менялись)
  const menuLinks = node.querySelectorAll('ytd-guide-entry-renderer a[href^="/shorts"], ytd-mini-guide-entry-renderer a[href^="/shorts"]');
  for (const ml of menuLinks) {
    const item = ml.closest("ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer");
    if (item) item.style.setProperty("display", "none", "important");
  }

  // Если пользователь попал на /shorts - редиректим на главную (по желанию)
  if (opts.redirectShorts && location.pathname.startsWith("/shorts")) {
    location.replace("/");
  }
}

function init() {
  chrome.storage.sync.get(DEFAULTS, (opts) => {
    currentOpts = opts;
    applyTheme(opts);
    startObserver(opts);
  });

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area !== "sync") return;
    chrome.storage.sync.get(DEFAULTS, (opts) => {
      currentOpts = opts;
      applyTheme(opts);
    });
  });
}

function startObserver(opts) {
  if (!opts.hideShorts) return;

  // Первый проход
  hideShortsIn(document);

  // Наблюдаем за подгрузкой
  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const n of m.addedNodes) {
        if (n.nodeType === 1) hideShortsIn(n);
      }
    }
  });

  obs.observe(document.documentElement, { childList: true, subtree: true });
}

function init() {
  chrome.storage.sync.get(DEFAULTS, (opts) => {
    applyTheme(opts);
    startObserver(opts);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    chrome.storage.sync.get(DEFAULTS, (opts) => {
      applyTheme(opts);
    });
  });
}

init();
