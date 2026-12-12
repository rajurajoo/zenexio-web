// 301 old .html addresses to the clean ones. An edge function is used because
// netlify.toml also rewrites clean URLs to .html files, which a redirect rule could loop on.
export default (request) => {
  if (request.method !== "GET" && request.method !== "HEAD") return; // keep form POSTs working
  const url = new URL(request.url);
  if (/^\/google[0-9a-f]+\.html$/.test(url.pathname)) return; // Search Console verification
  url.pathname = url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/^\/{2,}/, "/");
  return Response.redirect(url.toString(), 301);
};

export const config = { path: "/*.html" };
