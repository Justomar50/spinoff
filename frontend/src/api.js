const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api/lists" : "http://localhost:5000/api/lists");

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}

// GET /api/lists
export function fetchLists() {
  return request(API_BASE);
}

// POST /api/lists
export function createList(payload) {
  return request(API_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// PATCH /api/lists/:id
export function updateList(id, payload) {
  return request(`${API_BASE}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// DELETE /api/lists/:id
export function deleteList(id) {
  return request(`${API_BASE}/${id}`, {
    method: "DELETE",
  });
}

// POST /api/lists/:id/spin
export function spinList(id) {
  return request(`${API_BASE}/${id}/spin`, {
    method: "POST",
  });
}

// POST /api/lists/:id/reset
export function resetList(id) {
  return request(`${API_BASE}/${id}/reset`, {
    method: "POST",
  });
}
