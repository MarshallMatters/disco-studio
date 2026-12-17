export default async (req) => {
  const url = new URL(req.url);
  const type = url.searchParams.get("type"); // "artist" | "albums" | "tracks"
  const q = url.searchParams.get("q");
  const id = url.searchParams.get("id");

  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  try {
    let targetUrl;
    if (type === "artist") {
      if (!q) {
        return new Response(JSON.stringify({ error: "Missing query parameter 'q'" }), { status: 400, headers });
      }
      targetUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=musicArtist&limit=10`;
    } else if (type === "albums") {
      if (!id) {
        return new Response(JSON.stringify({ error: "Missing parameter 'id'" }), { status: 400, headers });
      }
      targetUrl = `https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&entity=album&limit=100`;
    } else if (type === "tracks") {
      if (!id) {
        return new Response(JSON.stringify({ error: "Missing parameter 'id'" }), { status: 400, headers });
      }
      targetUrl = `https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&entity=song&limit=100`;
    } else {
      return new Response(JSON.stringify({ error: "Invalid type. Use artist, albums, or tracks." }), { status: 400, headers });
    }

    const res = await fetch(targetUrl);
    if (!res.ok) {
      throw new Error(`Upstream API returned ${res.status}`);
    }
    const data = await res.json();

    return new Response(JSON.stringify(data), { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
};
