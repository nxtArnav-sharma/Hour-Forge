import type { SteamSuggestion } from '../../shared/models';
import { z } from 'zod';

export interface SteamAppDetails {
  appId: number;
  name: string;
  developer: string;
  publisher: string;
  headerImage: string;
  isFree: boolean;
}

export function parseAppId(input: string): number | null {
  if (typeof input !== 'string') return null;
  const match = input.trim().match(/^(?:(?:https?:\/\/)?store\.steampowered\.com\/app\/(\d+)(?:[/?#].*)?|(\d+))$/i);
  const id = Number(match?.[1] ?? match?.[2]);
  return Number.isInteger(id) && id > 0 && id <= 0xffffffff ? id : null;
}

function artwork(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 1000) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.hostname.endsWith('.steamstatic.com')) return url.href;
  } catch { /* Missing artwork should not hide a match. */ }
  return undefined;
}

async function request(path: string) {
  const response = await fetch('https://store.steampowered.com/api/' + path, {
    signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'HourForge' }
  });
  if (!response.ok) throw new Error('Steam Store unavailable');
  return response.json();
}

const result = z.object({
  type: z.literal('app'), id: z.number().int().positive().max(0xffffffff),
  name: z.string().trim().min(1), tiny_image: z.unknown().optional()
});

export async function searchSteamApps(input: unknown): Promise<SteamSuggestion[]> {
  if (typeof input !== 'string') return [];
  const term = input.trim();
  if (!term || term.length > 200) return [];
  const id = parseAppId(term);
  const direct = id !== null && !/^\d+$/.test(term);
  if (!direct && /:\/\/|^store\.steampowered\.com\//i.test(term)) return [];
  const matches = new Map<number, SteamSuggestion>();
  if (!direct) {
    // Steam's search endpoint needs an explicit storefront to return reliable results.
    const params = new URLSearchParams({term, l:'english', cc:'US'});
    const data = await request('storesearch/?' + params);
    if (!Array.isArray(data?.items)) throw new Error('Invalid Steam results');
    for (const item of data.items) {
      const parsed = result.safeParse(item);
      if (!parsed.success) continue;
      const {id: appId, name, tiny_image} = parsed.data;
      matches.set(appId, {appId, name, thumbnail:artwork(tiny_image)});
    }
  }
  // Keep numeric game titles searchable while prioritizing exact IDs.
  if (id && !matches.has(id)) {
    const game = await resolveSteamApp(id);
    if (game) matches.set(id, {appId:id, name:game.name, thumbnail:game.headerImage});
  }
  const rank = (m: SteamSuggestion) => m.appId === id ? 0 : m.name.toLowerCase() === term.toLowerCase() ? 1 : 2;
  return [...matches.values()].sort((a,b)=>rank(a)-rank(b)).slice(0,8);
}

export async function resolveSteamApp(appId: number): Promise<SteamAppDetails | null> {
  if (!Number.isInteger(appId) || appId < 1 || appId > 0xffffffff) return null;
  try {
    const data = await request('appdetails?appids=' + appId);
    const entry = data?.[String(appId)];
    const d = entry?.data;
    if (!entry?.success || !d || typeof d.name !== 'string') return null;
    return {
      appId, name:d.name,
      developer:d.developers?.[0] || 'Unknown Developer',
      publisher:d.publishers?.[0] || 'Unknown Publisher',
      headerImage:artwork(d.header_image) ||
        'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' + appId + '/header.jpg',
      isFree:Boolean(d.is_free)
    };
  } catch {
    return null;
  }
}
