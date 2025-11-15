document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("obsceneToggle");
  const list = document.getElementById("obsceneLogList");
  const exportBtn = document.getElementById("export-logs");

  if (toggle) {
    chrome.storage.local.get("filterEnabled", (data) => {
      toggle.checked = data.filterEnabled;
    });

    toggle.addEventListener("change", () => {
      chrome.runtime.sendMessage({ action: "toggleFilter" }, (response) => {
        toggle.checked = response.filterEnabled;
      });
    });
  }

    if (list) {
    chrome.storage.local.get("obsceneLog", (data) => {
      (data.obsceneLog || []).forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = `${entry.word} – ${new Date(entry.timestamp).toLocaleString()}`;
        // list.appendChild(li);
      });
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      chrome.runtime.sendMessage({ action: "exportLogs" });
    });
  }
});
