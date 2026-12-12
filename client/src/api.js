async function request(path = '', options) {
  const res = await fetch(`/api/applications${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed. Is the server running?');
  return data;
}

export const getAll = () => request();
export const create = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const update = (id, body) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const remove = (id) => request(`/${id}`, { method: 'DELETE' });
