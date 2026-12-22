import api, { route } from '@forge/api';

export async function findSimilar({ summary = '' }) {
  const words = summary.replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/).filter((w) => w.length > 3).slice(0, 6);
  if (!words.length) return { matches: [] };
  const jql = `text ~ "${words.join(' OR ')}" ORDER BY created DESC`;
  const res = await api.asUser().requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&fields=summary,status&maxResults=6`
  );
  if (!res.ok) return { error: `Jira search failed (${res.status})` };
  const data = await res.json();
  return {
    matches: (data.issues || []).map((i) => ({
      key: i.key,
      summary: i.fields.summary,
      status: i.fields.status.name,
    })),
  };
}
