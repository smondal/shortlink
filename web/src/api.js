import axios from 'axios';

// Same-origin in production (the Express server can serve the built app),
// or the Vite proxy in development — so a relative base URL works for both.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

function errorMessage(err) {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (!err.response) return 'Cannot reach the server. Is the API running on port 4000?';
  return `Request failed (${err.response.status})`;
}

export async function fetchLinks() {
  try {
    const { data } = await client.get('/api/links');
    return data.links;
  } catch (err) {
    throw new Error(errorMessage(err));
  }
}

export async function createLink({ url, alias, title }) {
  try {
    const body = { url };
    if (alias) body.alias = alias;
    if (title) body.title = title;
    const { data } = await client.post('/api/links', body);
    return data.link;
  } catch (err) {
    throw new Error(errorMessage(err));
  }
}

export async function fetchStats(code) {
  try {
    const { data } = await client.get(`/api/links/${encodeURIComponent(code)}`);
    return data.stats;
  } catch (err) {
    throw new Error(errorMessage(err));
  }
}

export async function deleteLink(code) {
  try {
    await client.delete(`/api/links/${encodeURIComponent(code)}`);
  } catch (err) {
    throw new Error(errorMessage(err));
  }
}

export async function fetchOverall() {
  try {
    const { data } = await client.get('/api/stats');
    return data;
  } catch (err) {
    throw new Error(errorMessage(err));
  }
}
