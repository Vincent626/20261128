export default async (request, context) => {
  const now = Date.now();
  // 台灣時間 (UTC+8) 前後各預留 5 分鐘安全緩衝：
  // 2026-11-27 23:55:00+08:00 起自動切換為中立投票日版本
  // 2026-11-28 16:05:00+08:00 後自動恢復正式慶祝版本
  const startNeutral = Date.parse("2026-11-27T23:55:00+08:00");
  const endNeutral = Date.parse("2026-11-28T16:05:00+08:00");

  if (now >= startNeutral && now < endNeutral) {
    const url = new URL(request.url);
    if (url.pathname === "/og-cover.png") {
      return new Response("Not Found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }
    const response = await context.rewrite("/index-election-day.html");
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "no-store, max-age=0");
    return new Response(response.body, {
      status: response.status,
      headers,
    });
  }

  // 非投票日管制時段：確保瀏覽器與 CDN 不會長時間快取舊版本
  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  return new Response(response.body, {
    status: response.status,
    headers,
  });
};
