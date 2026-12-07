export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    // The API hostname is intentionally not an API service. Match Pages middleware.
    if (hostname === "api.ngpintegratedservices.com") {
      if (request.method === "GET" || request.method === "HEAD") {
        return Response.redirect("https://ngpintegratedservices.com/", 301);
      }
      return new Response("No API service is configured on this hostname.", {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }

    // Enforce one public origin and canonical path shape before asset lookup.
    const isWww = hostname === "www.ngpintegratedservices.com";
    if (isWww || url.protocol !== "https:") {
      url.protocol = "https:";
      if (isWww) url.hostname = "ngpintegratedservices.com";
      if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
        url.pathname = url.pathname.replace(/\\/+$/, "");
      }
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/index.html") {
      url.pathname = "/";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname !== "/404.html" && !url.pathname.endsWith("/index.html") && url.pathname.endsWith(".html")) {
      url.pathname = url.pathname.slice(0, -".html".length) || "/";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.replace(/\\/+$/, "");
      return Response.redirect(url.toString(), 301);
    }

    // Serve approved media paths from this Worker version's static asset manifest.
    if (url.pathname.startsWith("/media/")) {
      const path = url.pathname.slice("/media/".length);
      const allowed =
        path.startsWith("assets/img/") ||
        path.startsWith("illustrations/") ||
        path.startsWith("makantoassets/img/") ||
        path.startsWith("signageassets/img/");

      if (!allowed || !path) {
        return new Response(request.method === "HEAD" ? null : "Not found", {
          status: 404,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }

      const localAsset = await env.ASSETS.fetch(request);
      if (localAsset.status !== 404) return localAsset;
      return new Response(request.method === "HEAD" ? null : "Media unavailable", {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
