// popup.js
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Get the current active tab in Chrome
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Send a message to content.js asking for the title
    chrome.tabs.sendMessage(tab.id, { action: "getTitle" }, (response) => {
      if (chrome.runtime.lastError) {
        // Happens when the tab doesn’t have our script (like on a new tab)
        document.getElementById('songTitle').textContent = "Open a YouTube video!";
        return;
      }

      // Display the title
      if (response?.title) {
        document.getElementById('songTitle').textContent = response.title;
      } else {
        document.getElementById('songTitle').textContent = "No song title found.";
      }
    });
  } catch (err) {
    console.error(err);
    document.getElementById('songTitle').textContent = "Error fetching title.";
  }
});
