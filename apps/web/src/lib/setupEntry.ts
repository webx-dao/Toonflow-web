import { ref } from "vue";

const setupEntryKey = "yuanjingSetupEntry";
const setupEntryToken = "asdf";

export const setupEntry = ref(false);

function setupRequested() {
  const hashQuery = new URLSearchParams(location.hash.split("?")[1] ?? "");
  const searchQuery = new URLSearchParams(location.search);
  return hashQuery.get("setup") === setupEntryToken || searchQuery.get("setup") === setupEntryToken;
}

export function syncSetupEntry(event?: Event) {
  try {
    if (setupRequested()) sessionStorage.setItem(setupEntryKey, setupEntryToken);
    else if (!event || event.type === "pageshow") sessionStorage.removeItem(setupEntryKey);
    setupEntry.value = sessionStorage.getItem(setupEntryKey) === setupEntryToken;
  } catch {
    setupEntry.value = setupRequested();
  }
}

syncSetupEntry();
window.addEventListener("hashchange", syncSetupEntry);
window.addEventListener("pageshow", syncSetupEntry);
