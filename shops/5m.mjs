// 5m.kwelq.com is a second name for the FiveM site. The path is kept, the host is fixed.
export default {
  fetch(request) {
    const headers = {'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff'};
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, {status: 405, headers: {...headers, Allow: 'GET, HEAD'}});
    const target = new URL('https://fivem.kwelq.com');
    target.pathname = new URL(request.url).pathname;
    return new Response(null, {status: 302, headers: {...headers, Location: target.href}});
  }
};
