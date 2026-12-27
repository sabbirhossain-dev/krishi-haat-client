const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedToken: string | null = null;

export function clearCachedToken() {
  cachedToken = null;
  if (typeof window !== "undefined") {
    localStorage.removeItem("krishihaat_jwt");
  }
}

export function setCachedToken(token: string) {
  cachedToken = token;
  if (typeof window !== "undefined") {
    localStorage.setItem("krishihaat_jwt", token);
  }
}

export async function fetchJwtToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken) return cachedToken;

  if (!forceRefresh && typeof window !== "undefined") {
    const stored = localStorage.getItem("krishihaat_jwt");
    if (stored) {
      cachedToken = stored;
      return stored;
    }
  }

  try {
    const res = await fetch(`${API_BASE}/api/jwt`, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) {
      clearCachedToken();
      return null;
    }
    const data = await res.json();
    if (data?.token) {
      setCachedToken(data.token);
      return data.token;
    }
    return null;
  } catch {
    return null;
  }
}

interface ApiOptions extends RequestInit {
  auth?: boolean;
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (!headers.has("Content-Type") && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await fetchJwtToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...rest,
    headers,
    credentials: "include",
  });

  // If JWT expired or missing on first try, attempt one refresh from BetterAuth cookie
  if (res.status === 401 && auth) {
    const refreshed = await fetchJwtToken(true);
    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);
      const retryRes = await fetch(`${API_BASE}${endpoint}`, {
        ...rest,
        headers,
        credentials: "include",
      });
      const retryJson = await retryRes.json().catch(() => ({}));
      if (!retryRes.ok) {
        throw new Error(retryJson.message || "Request failed");
      }
      return retryJson as T;
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }
  return json as T;
}
