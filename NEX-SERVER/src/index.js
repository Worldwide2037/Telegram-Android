const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ service: "NEX", status: "ok", premium_entitlements: "not_enabled" });
    }

    if (request.method === "GET" && url.pathname === "/v1/entitlement") {
      // Fail closed: no client-supplied user ID is trusted as authentication.
      return json({
        error: "entitlement_service_not_configured",
        message: "Secure account verification has not been configured.",
      }, 503);
    }

    return json({ error: "not_found" }, 404);
  },
};
