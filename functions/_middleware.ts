/**
 * Middleware temporal de Cloudflare Pages para la revisión Beta del cliente.
 * Permite únicamente el homepage (`/`) y los assets estáticos necesarios;
 * redirige cualquier ruta secundaria de regreso a `/`.
 */
export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const { pathname } = url;

  const isHome = pathname === "/" || pathname === "/index.html";
  const isAsset =
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/brand/") ||
    /\.[a-zA-Z0-9]+$/.test(pathname);

  if (isHome || isAsset) {
    return context.next();
  }

  return Response.redirect(new URL("/", url.origin).toString(), 302);
};
