interface Env {
  GITHUB_CLIENT_ID?: string;
}

const ALLOWED_SCOPES = new Set([
  "repo",
  "public_repo",
  "user",
  "read:user",
  "user:email",
]);

function sanitizeScope(raw: string | null): string {
  if (!raw) return "repo,user";
  const parts = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => ALLOWED_SCOPES.has(s));
  return parts.length > 0 ? Array.from(new Set(parts)).join(",") : "repo,user";
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response("Missing GITHUB_CLIENT_ID environment variable", {
      status: 500,
    });
  }

  const url = new URL(request.url);
  const scope = sanitizeScope(url.searchParams.get("scope"));
  const state = crypto.randomUUID();
  const redirectUri = `${url.origin}/api/callback`;

  const authUrl = new URL("https://github.com/login/oauth/authorize");
  authUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", scope);
  authUrl.searchParams.set("state", state);

  const isHttpLocal =
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  const cookieFlags = [
    `oauth_state=${state}`,
    "HttpOnly",
    "Path=/api/callback",
    "SameSite=Lax",
    "Max-Age=600",
    ...(isHttpLocal ? [] : ["Secure"]),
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
