const allowedOrigins = new Set([
  "https://psicologopablouribe.com",
  "https://www.psicologopablouribe.com",
]);

export class VisitCounter {
  constructor(ctx) {
    this.storage = ctx.storage;
    this.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS visit_counter (id INTEGER PRIMARY KEY CHECK (id = 1), total INTEGER NOT NULL DEFAULT 0)",
    );
    this.storage.sql.exec(
      "INSERT OR IGNORE INTO visit_counter (id, total) VALUES (1, 0)",
    );
  }

  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" },
      });
    }

    const rows = this.storage.sql
      .exec("UPDATE visit_counter SET total = total + 1 WHERE id = 1 RETURNING total")
      .toArray();

    return Response.json({ total: rows[0].total });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/visitas") {
      return new Response("Not found", { status: 404 });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" },
      });
    }

    const origin = request.headers.get("Origin");
    if (origin && !allowedOrigins.has(origin)) {
      return new Response("Forbidden", { status: 403 });
    }

    const counterId = env.VISIT_COUNTER.idFromName("site-wide-visits");
    const counter = env.VISIT_COUNTER.get(counterId);
    return counter.fetch("https://counter/increment", { method: "POST" });
  },
};
