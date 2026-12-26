import { parseSpotifyPlaylistId, spotifyTrackUrl } from './_spotify-url.js';

/** GET /api/playlist?url=<playlist url>: the track links in a public playlist. From the portfoliomusic repo. */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) {
    return Response.json({ error: "Missing url" }, { status: 400 });
  }

  const playlistId = parseSpotifyPlaylistId(url);
  if (!playlistId) {
    return Response.json({ error: "Invalid Spotify playlist URL" }, { status: 400 });
  }

  try {
    const tracks = await fetchPlaylistTrackIds(playlistId);
    if (tracks.length === 0) {
      return Response.json({ error: "No tracks found in playlist" }, { status: 404 });
    }

    return Response.json({
      playlistId,
      name: "Blake's Playlist",
      tracks: tracks.map((id) => ({
        id,
        spotifyUrl: spotifyTrackUrl(id),
      })),
    }, { headers: { 'Cache-Control': 'public, s-maxage=3600' } });
  } catch {
    return Response.json({ error: "Unable to load playlist" }, { status: 502 });
  }
}

async function fetchPlaylistTrackIds(playlistId: string): Promise<string[]> {
  const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;
  const response = await fetch(embedUrl, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });

  if (!response.ok) {
    throw new Error("embed fetch failed");
  }

  const html = await response.text();
  const matches = html.matchAll(/spotify:track:([A-Za-z0-9]+)/g);
  const seen = new Set<string>();
  const ids: string[] = [];

  for (const match of matches) {
    const id = match[1];
    if (!id || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }

  return ids;
}
