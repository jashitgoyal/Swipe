import { Platform } from "react-native";
import Constants from "expo-constants";

export function getDefaultApiBaseUrl() {
  if (!__DEV__) return "https://your-prod-api.com";
  
  // Using a secure Ngrok tunnel to completely bypass Android cleartext HTTP restrictions
  // and USB/Wi-Fi connection issues.
  return "https://5f1f-2409-40c0-102e-9479-34f5-4dca-c978-85cf.ngrok-free.app";
}

export function resolveApiBaseUrl(override) {
  const trimmed = override != null ? String(override).trim() : "";
  if (trimmed) return trimmed.replace(/\/$/, "");
  const fromEnv = Constants.expoConfig?.extra?.apiUrl;
  if (fromEnv && String(fromEnv).trim()) return String(fromEnv).trim().replace(/\/$/, "");
  return getDefaultApiBaseUrl();
}

/**
 * @param {string} baseUrls
 * @param {string} path
 * @param {{ method?: string, body?: object, token?: string | null }} [opts]
 */
export async function apiRequest(baseUrl, path, opts = {}) {
  const url = `${baseUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  
  console.log(`🚀 [API NETWORK]: Sending ${opts.method || "GET"} -> ${url}`);

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
  };
  const init = {
    method: opts.method || "GET",
    headers,
    ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
  };
  let res;
  try {
    res = await fetch(url, init);
    console.log(`✅ [API NETWORK]: Response ${res.status} from ${url}`);
  } catch (err) {
    console.error(`❌ [API NETWORK]: Fetch error for ${url}:`, err);
    throw err;
  }
  
  let json;
  try {
    json = await res.json();
  } catch (err) {
    console.error(`❌ [API NETWORK]: JSON parse error for ${url}:`, err);
    throw new Error(`Invalid JSON (${res.status})`);
  }
  if (!res.ok) {
    const msg = json?.message || res.statusText || "Request failed";
    console.error(`❌ [API NETWORK]: API Error for ${url}:`, msg);
    throw new Error(msg);
  }
  if (json && typeof json === "object" && "data" in json) {
    return json.data;
  }
  return json;
}
