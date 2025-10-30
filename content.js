// This script runs inside the YouTube page and reads the video title
function getYouTubeTitle() {
  // Try to get the <h1> element on a YouTube watch page
const title =
    document.querySelector("h1.title, h1 yt-formatted-string")?.innerText ||
    document.title;
  return title.trim();  //fallback to document.title if h1 not found
}

// Listen for messages from popup.js
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "getTitle") {
    sendResponse({ title: getYouTubeTitle() });
  }
});
