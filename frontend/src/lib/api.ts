import { getAccessToken, clearSession, getRefreshToken, saveSession } from "./auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearSession();
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/api/session/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      refresh_token: refreshToken
    })
  });

  if (!response.ok) {
    clearSession();
    return null;
  }

  const data = await response.json();
  const currentUser = JSON.parse(localStorage.getItem("pti_user") || "null");

  saveSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: currentUser
  });

  return data.access_token as string;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  let token = auth ? getAccessToken() : null;

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (auth && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 401 && auth) {
    const newToken = await refreshSession();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers
      });
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!response.ok) {
    const errorBody = isJson ? await response.json().catch(() => null) : await response.text();
    const message =
      typeof errorBody === "string"
        ? errorBody
        : errorBody?.error || errorBody?.message || "Request failed";
    throw new Error(message);
  }

  if (!isJson) {
    return (await response.text()) as T;
  }

  return response.json();
}

export async function apiPost<T>(path: string, body: unknown, auth = true) {
  return apiFetch<T>(
    path,
    {
      method: "POST",
      body: JSON.stringify(body)
    },
    auth
  );
}

export async function apiPatch<T>(path: string, body: unknown, auth = true) {
  return apiFetch<T>(
    path,
    {
      method: "PATCH",
      body: JSON.stringify(body)
    },
    auth
  );
}
