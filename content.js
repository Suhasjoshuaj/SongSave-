// This script runs inside the YouTube page and reads the video title
function getYouTubeTitle() {
  // Try to get the <h1> element on a YouTube watch page
  const titleElement = document.querySelector("h1.title, h1 yt-formatted-string");

  if (titleElement) {
    return titleElement.innerText.trim();
  } else {
    return document.title; // fallback to tab title
  }
}

// Listen for messages from popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getTitle") {
    const title = getYouTubeTitle();
    sendResponse({ title });
  }
});
