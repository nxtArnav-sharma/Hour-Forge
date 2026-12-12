import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAppId, searchSteamApps, resolveSteamApp } from '../../src/main/steam/storeApi';

function mockSteam(data: unknown) {
  const request = vi.fn().mockResolvedValue({ok:true, json:async()=>data});
  vi.stubGlobal('fetch',request);
  return request;
}

describe('Steam library suggestions', () => {
  afterEach(()=>vi.unstubAllGlobals());

  it('encodes search terms, ranks exact matches first and excludes bundles and duplicates', async () => {
    const request = mockSteam({items:[
      {type:'app',name:'A & B II',id:20}, {type:'app',name:'A & B',id:10},
      {type:'app',name:'A & B',id:10}, {type:'bundle',name:'Collection',id:3},
      {type:'app',name:'Invalid',id:-1}
    ]});
    const results = await searchSteamApps('  a & b ');
    expect(results.map(g=>g.appId)).toEqual([10,20]);
    const url = new URL(request.mock.calls[0]![0]);
    expect(url.hostname).toBe('store.steampowered.com');
    expect(url.searchParams.get('term')).toBe('a & b');
  });

  it('retains ID and Steam link support but rejects misleading hosts', async () => {
    expect(parseAppId(' 620 ')).toBe(620);
    expect(parseAppId('https://notstore.steampowered.com/app/620')).toBeNull();
    expect(parseAppId('4294967296')).toBeNull();
    const req = mockSteam({620:{success:true,data:{name:'Portal 2'}}});
    const matches = await searchSteamApps('https://store.steampowered.com/app/620/Portal_2/');
    expect(matches[0]?.appId).toBe(620);
    expect(req).toHaveBeenCalledOnce();
  });

  it('offers a numeric title alongside an exact ID', async () => {
    mockSteam({items:[{type:'app',name:'730',id:999}, {type:'app',name:'Counter-Strike 2',id:730}]});
    expect((await searchSteamApps('730')).map(m=>m.appId)).toEqual([730,999]);
  });

  it('skips invalid searches and caps results at eight Steam-hosted thumbnails', async () => {
    const req = mockSteam({items:Array.from({length:15},(_,i)=>({
      type:'app', id:i+1, name:'Demo '+i, tiny_image:'https://untrusted.example/cover'
    }))});
    for (const value of ['', null, 'x'.repeat(201), 'https://other.example/app/620']) {
      expect(await searchSteamApps(value)).toEqual([]);
    }
    expect(req).not.toHaveBeenCalled();
    const results = await searchSteamApps('demo');
    expect(results).toHaveLength(8);
    expect(results.every(m=>!m.thumbnail)).toBe(true);
  });

  it('distinguishes downtime from no matches and avoids adding unavailable games', async () => {
    mockSteam({items:[]});
    expect(await searchSteamApps('missing')).toEqual([]);
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false}));
    await expect(searchSteamApps('missing')).rejects.toThrow();
    expect(await resolveSteamApp(620)).toBeNull();
  });
});
