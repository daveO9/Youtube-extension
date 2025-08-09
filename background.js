chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "clearScanHistory" && sender.tab) {
    // Use tab.id and tab.url for the scanKey
    const scanKey = `scanResults_${sender.tab.id}_${sender.tab.url}`;
    chrome.storage.local.remove([scanKey]);
  }
});