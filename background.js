chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scanSelection",
    title: "Select Area to Scan QR Code",
    contexts: ["all"]
  });
});

// The content script may not be present in this tab (for example when the
// tab was opened before the extension was (re)loaded, or on pages where the
// content script is not auto-injected). In that case sendMessage has no
// receiving end and nothing happens, so inject the content script on demand
// before starting the selection.
async function startSelectionInTab(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { action: "startSelection" });
  } catch (e) {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["html2canvas.min.js", "jsQR.js", "content.js"],
    });
    await chrome.tabs.sendMessage(tabId, { action: "startSelection" });
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "scanSelection") {
    startSelectionInTab(tab.id);
  }
});
