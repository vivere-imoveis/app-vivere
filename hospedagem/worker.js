// Entrega do app da Vivere pela Cloudflare (23/12/2026, rodada 5 da varredura).
// Os arquivos saem direto da hospedagem, sem passar por aqui. Só chega aqui o que não é arquivo: a raiz, o HUB
// e o caminho antigo do GitHub Pages (/app-vivere/...), que continua valendo com o domínio novo.
export default {
  async fetch(pedido, env) {
    const u = new URL(pedido.url);
    if (u.pathname === '/app-vivere' || u.pathname.startsWith('/app-vivere/')) {
      u.pathname = u.pathname.slice('/app-vivere'.length).replace(/^\/*/, '/');
      return Response.redirect(u.href, 301);
    }
    if (u.pathname === '/hub') { u.pathname = '/hub/'; return Response.redirect(u.href, 301); }
    if (u.pathname === '/' || u.pathname === '/hub/') {
      return env.ASSETS.fetch(new Request(new URL(u.pathname + 'index.html', u), pedido));
    }
    return new Response('Página não encontrada. Abra ' + u.origin + '/', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' } });
  },
};
