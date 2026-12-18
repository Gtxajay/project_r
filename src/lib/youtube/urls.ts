const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{10,64}$/;

const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
]);

export function parseAndNormalizeYoutubeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  if (parsed.username || parsed.password || parsed.port) {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) {
    return null;
  }

  if (host === "youtu.be") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length !== 1) {
      return null;
    }
    const videoId = segments[0];
    if (!YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }
    const listId = parsed.searchParams.get("list");
    if (listId && YOUTUBE_PLAYLIST_ID_PATTERN.test(listId)) {
      return `https://www.youtube.com/watch?v=${videoId}&list=${listId}`;
    }
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  const path = parsed.pathname;

  if (path === "/playlist") {
    const listId = parsed.searchParams.get("list");
    if (!listId || !YOUTUBE_PLAYLIST_ID_PATTERN.test(listId)) {
      return null;
    }
    return `https://www.youtube.com/playlist?list=${listId}`;
  }

  if (path === "/watch") {
    const videoId = parsed.searchParams.get("v");
    if (!videoId || !YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }
    const listId = parsed.searchParams.get("list");
    if (listId && YOUTUBE_PLAYLIST_ID_PATTERN.test(listId)) {
      return `https://www.youtube.com/watch?v=${videoId}&list=${listId}`;
    }
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  const segments = path.split("/").filter(Boolean);
  if (
    segments.length === 2 &&
    (segments[0] === "embed" ||
      segments[0] === "shorts" ||
      segments[0] === "live")
  ) {
    const videoId = segments[1];
    if (!YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  return null;
}
