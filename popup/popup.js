let currentSong = "";
let songList = [];

document.addEventListener("DOMContentLoaded", async () => {
  // Step 1: Load stored songs from chrome.storage
  try {
    const result = await chrome.storage.local.get("songs");
    songList = result.songs || [];
    renderList();
  } catch (error) {
    console.error("Error loading songs from storage:", error);
    songList = [];
  }
  // Get the current active tab in Chrome
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Send a message to content.js asking for the title
  chrome.tabs.sendMessage(tab.id, { action: "getTitle" }, (response) => {
    // Happens when the tab doesn’t have our script (like on a new tab)
    if (chrome.runtime.lastError || !response?.title) {
      document.getElementById("songTitle").textContent =
        "Open a YouTube video!";
      return;
    }
    currentSong = response.title;
    // Display the title
    document.getElementById("songTitle").textContent = currentSong;
  });

  document.getElementById("addSong").addEventListener("click", async () => {
    if (!currentSong) return;
    if (!songList.includes(currentSong)) {
      songList.push(currentSong);
      // Save to chrome.storage after adding
      try {
        await chrome.storage.local.set({ songs: songList });
      } catch (error) {
        console.error("Error saving songs:", error);
      }
      renderList();
    } else {
      console.log("Song already in the list");
    }
  });

  document.getElementById("copyBtn").addEventListener("click", () => {
    if (songList.length === 0) return;
    navigator.clipboard.writeText(songList.join("\n"));
    alert("Copied all song titles!");
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    if (songList.length === 0) return;
    const blob = new Blob([JSON.stringify(songList, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "songs.json";
    a.click();
    URL.revokeObjectURL(url);
  });
});

document.getElementById("clearBtn").addEventListener("click", async () => {
  if (confirm("Clear all saved songs?")) {
    songList = [];
    await chrome.storage.local.remove("songs");
    renderList();
  }
});

function renderList() {
  const list = document.getElementById("songList");
  list.innerHTML = songList.map((s, i) => `<li>${i + 1}. ${s}</li>`).join("");
}


// Spotify API integration.
document.getElementById("connectSpotify").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "openSpotifyAuthTab" });
});


async function getSpotifyProfile() {
  const { spotifyToken } = await chrome.storage.local.get("spotifyToken");
  if (!spotifyToken) {
    console.warn("Not logged in to Spotify");
    return null;
  }

  const res = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${spotifyToken}` },
  });
  const data = await res.json();
  console.log("Spotify profile:", data);
  return data;
}
