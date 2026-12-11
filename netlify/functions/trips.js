const BASE = process.env.RAIL_API_URL ||
  "https://railspaapi.shohoz.com/v1.0/web/bookings/search-trips-v2";

const resp = (code, obj) => ({
  statusCode: code,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(obj),
});

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  if (!q.from || !q.to || !q.date) return resp(400, { error: "from, to, date required" });
  const token = event.headers["x-user-token"] || process.env.RAIL_TOKEN || "";
  const url = new URL(BASE);
  url.search = new URLSearchParams({
    from_city: q.from, to_city: q.to,
    date_of_journey: q.date, seat_class: q.cls || "S_CHAIR",
  }).toString();
  try {
    const r = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) {}
    return resp(r.status, json || { error: "Non-JSON reply", status: r.status, body: text.slice(0, 300) });
  } catch (e) {
    return resp(502, { error: String(e) });
  }
};
