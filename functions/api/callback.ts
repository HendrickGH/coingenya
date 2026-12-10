interface Env {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function renderAuthResponse(
  status: "success" | "error",
  payload: Record<string, unknown>,
  targetOrigin: string,
): Response {
  const serializedPayload = JSON.stringify(payload).replace(/</g, "\\u003c");
  const safeOrigin = JSON.stringify(targetOrigin).replace(/</g, "\\u003c");
  const message = `authorization:github:${status}:${serializedPayload}`;
  const serializedMessage = JSON.stringify(message).replace(/</g, "\\u003c");

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Autenticación GitHub — Coingenya CMS</title>
  </head>
  <body>
    <p>Completando autenticación con GitHub…</p>
    <script>
      (function () {
        var opener = window.opener;
        var origin = ${safeOrigin};
        var msg = ${serializedMessage};
        if (!opener) {
          document.body.textContent = "No se encontró la ventana del CMS.";
          return;
        }
        function handleMessage(event) {
          if (event.origin !== origin) return;
          window.removeEventListener("message", handleMessage, false);
          opener.postMessage(msg, origin);
          window.close();
        }
        window.addEventListener("message", handleMessage, false);
        opener.postMessage("authorizing:github", origin);
      })();
    </script>
  </body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; HttpOnly; Path=/api/callback; SameSite=Lax; Max-Age=0",
    },
  });
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return renderAuthResponse(
      "error",
      { message: "Missing GitHub OAuth environment variables." },
      url.origin,
    );
  }

  const errorParam = url.searchParams.get("error");
  if (errorParam) {
    return renderAuthResponse(
      "error",
      {
        message:
          url.searchParams.get("error_description") || errorParam,
      },
      url.origin,
    );
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = getCookieValue(
    request.headers.get("Cookie"),
    "oauth_state",
  );

  if (!code || !state || !expectedState || state !== expectedState) {
    return renderAuthResponse(
      "error",
      { message: "Invalid OAuth state or missing authorization code." },
      url.origin,
    );
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/callback`,
    }),
  });

  if (!tokenRes.ok) {
    return renderAuthResponse(
      "error",
      { message: `GitHub token exchange failed (${tokenRes.status}).` },
      url.origin,
    );
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenJson.access_token) {
    return renderAuthResponse(
      "error",
      {
        message:
          tokenJson.error_description ||
          tokenJson.error ||
          "Missing access_token in GitHub response.",
      },
      url.origin,
    );
  }

  return renderAuthResponse(
    "success",
    { token: tokenJson.access_token, provider: "github" },
    url.origin,
  );
};
