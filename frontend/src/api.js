function getApiBaseUrl() {
  if (typeof window === "undefined") return "";
  const configured = window.__API_BASE_URL || "";
  const normalizedConfigured = String(configured).trim().replace(/\/+$/, "");
  if (normalizedConfigured) return normalizedConfigured;

  const { protocol, hostname, port } = window.location;
  const isLocalHost = hostname === "127.0.0.1" || hostname === "localhost";

  // Support local static previews that are not served by Flask itself.
  if (isLocalHost && port && port !== "5001") {
    return `${protocol}//${hostname}:5001`;
  }

  if (window.location.protocol === "file:") {
    return "http://127.0.0.1:5001";
  }

  return "";
}

function buildUrl(path) {
  const raw = String(path || "");
  if (/^https?:\/\//i.test(raw)) return raw;
  const normalizedPath = raw.startsWith("/") ? raw : `/${raw}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export async function fetchJson(url, options = {}) {
  const target = buildUrl(url);
  const { timeoutMs = null, ...fetchOptions } = options;
  const useTimeout = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0;
  const controller =
    useTimeout && typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), Number(timeoutMs))
    : null;

  let response;
  try {
    response = await fetch(target, {
      ...fetchOptions,
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("Request timed out.");
    }
    throw error;
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.toLowerCase().includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJson && payload && payload.message) ||
      (typeof payload === "string" && payload.slice(0, 160)) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  if (!isJson) {
    throw new Error(
      "Backend response is not JSON. Configure window.__API_BASE_URL to your Flask backend URL."
    );
  }

  return payload;
}
