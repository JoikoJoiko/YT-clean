const DEFAULTS = {
  hideShorts: true,
  themeEnabled: false,
  bg: "#0f0f10",
  text: "#e8e8ea",
  accent: "#3ea6ff"
};

const $ = (id) => document.getElementById(id);

function load() {
  chrome.storage.sync.get(DEFAULTS, (opts) => {
    $("hideShorts").checked = opts.hideShorts;
    $("themeEnabled").checked = opts.themeEnabled;
    $("bg").value = opts.bg;
    $("text").value = opts.text;
    $("accent").value = opts.accent;
  });
}

function save() {
  const opts = {
    hideShorts: $("hideShorts").checked,
    themeEnabled: $("themeEnabled").checked,
    bg: $("bg").value,
    text: $("text").value,
    accent: $("accent").value
  };

  chrome.storage.sync.set(opts, () => {
    $("status").textContent = "Сохранено ✔";
    setTimeout(() => ($("status").textContent = "\u00A0"), 900);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  load();
  for (const id of ["hideShorts", "themeEnabled", "bg", "text", "accent"]) {
    $(id).addEventListener("change", save);
  }
});
