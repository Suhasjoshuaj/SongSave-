const SPOTIFY_CLIENT_ID = "b44d613de4a043049e38e27b17b2e90f";
const REDIRECT_URI = chrome.identity.getRedirectURL();
const SCOPES = [
  "playlist-modify-private",
  "playlist-modify-public",
  "user-read-email",
  "user-read-private"
];

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "openSpotifyAuthTab") {
    const authUrl =
      `https://accounts.spotify.com/authorize?client_id=${SPOTIFY_CLIENT_ID}` +
      `&response_type=token` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&scope=${encodeURIComponent(SCOPES.join(" "))}` +
      `&show_dialog=true`;

    chrome.tabs.create({ url: authUrl }, (tab) => {
      const tabId = tab.id;

      function handleUpdate(updatedTabId, changeInfo, updatedTab) {
        if (updatedTabId === tabId && changeInfo.url && changeInfo.url.startsWith(REDIRECT_URI)) {
          const params = new URLSearchParams(changeInfo.url.split("#")[1]);
          const token = params.get("access_token");

          if (token) {
            chrome.storage.local.set({ spotifyToken: token }, () => {
              console.log("✅ Spotify token stored!");
              chrome.tabs.remove(tabId);
            });
          } else {
            console.error("❌ No access token found in redirect.");
            chrome.tabs.remove(tabId);
          }

          chrome.tabs.onUpdated.removeListener(handleUpdate);
        }
      }

      chrome.tabs.onUpdated.addListener(handleUpdate);
    });
  }
});
