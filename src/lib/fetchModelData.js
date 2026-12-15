export const BACKEND_BASE = "http://localhost:8081";

const TOKEN_KEY = "photo_app_token";
const USER_KEY = "photo_app_user";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthSession(user, token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    const token = getAuthToken();
    if (!raw || !token) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getPhotoUrl(fileName) {
  if (!fileName) return "";
  return `${BACKEND_BASE}/images/${fileName}`;
}

function resolveUrl(url) {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return `${BACKEND_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

function buildAuthHeaders(extraHeaders = {}) {
  const token = getAuthToken();
  const headers = { ...extraHeaders };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  let payload = null;
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { message: text } : null;
  }

  if (!response.ok) {
    const err = new Error(
      (payload && payload.message) || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return { data: payload };
}

export async function fetchModel(url) {
  const response = await fetch(resolveUrl(url), {
    method: "GET",
    headers: buildAuthHeaders(),
  });
  return parseResponse(response);
}

export async function postModel(url, body = {}) {
  const response = await fetch(resolveUrl(url), {
    method: "POST",
    headers: buildAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  return parseResponse(response);
}

export async function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("uploadedphoto", file);

  const response = await fetch(resolveUrl("/photos/new"), {
    method: "POST",
    headers: buildAuthHeaders(),
    body: formData,
  });
  return parseResponse(response);
}

export default fetchModel;
