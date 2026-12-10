interface Env {
  GITHUB_CLIENT_ID?: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response("Missing GITHUB_CLIENT_ID environment variable", {
      status: 500,
    });
  }

  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "repo,user";
  const state = crypto.randomUUID();
  const redirectUri = `${url.origin}/api/callback`;

  const authUrl = new URL("https://github.com/login/oauth/authorize");
  authUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", scope);
  authUrl.searchParams.set("state", state);

  const isLocal =
    url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const cookieFlags = [
    `oauth_state=${state}`,
    "HttpOnly",
    "Path=/api/callback",
    "SameSite=Lax",
    "Max-Age=600",
    ...(isLocal ? [] : ["Secure"]),
  ].join("; ");

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      "Set-Cookie": cookieFlags,
      "Cache-Control": "no-store",
    },
  });
};
