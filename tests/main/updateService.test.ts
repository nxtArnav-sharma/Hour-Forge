import { afterEach, describe, expect, it, vi } from 'vitest';

import { generateKeyPairSync, sign } from 'node:crypto';
import { UpdateService, trustedManifest } from '../../src/main/updateService';

vi.mock('../../src/main/update-key.pem?raw', () => ({
  get default() { return publicKey.export({format:'pem',type:'spki'}); }
}));
const {privateKey,publicKey} = generateKeyPairSync('ed25519');
const version = '1.2.3';
const file = {url:'HourForge-Setup-1.2.3.exe',size:42,sha512:Buffer.alloc(64,8).toString('base64')};
const signature = sign(null,Buffer.from(JSON.stringify([version,file.url,file.size,file.sha512])),privateKey);
const manifest = {version, path:file.url, files:[file], sha512:file.sha512, signature:signature.toString('base64')};
function setup() {
  const client = { on: vi.fn(),
    autoDownload:true, allowDowngrade:true, disableWebInstaller:false, disableDifferentialDownload:false,
    allowPrerelease:true, autoInstallOnAppQuit:false,
    checkForUpdates:vi.fn().mockResolvedValue({isUpdateAvailable:true,updateInfo:manifest}),
    downloadUpdate:vi.fn().mockResolvedValue(['setup.exe']), quitAndInstall:vi.fn()
  };
  const service = new UpdateService(client, vi.fn());
  return {client, service};
}
describe('Automatic updates', () => {
  afterEach(()=>{vi.useRealTimers();});
  it('verifies the signed file, version and checksum before downloading', () => {
    expect(trustedManifest(manifest)).toBe(true);
    for (const changes of [
      {signature:''}, {version:'1.2.4'}, {files:[file,file]}, {packages:{}},
      {files:[{...file,url:'https://example.com/not-an-update.exe'}]},
      {files:[{...file,size:43}]}, {files:[{...file,sha512:'changed'}],sha512:'changed'}
    ]) expect(trustedManifest({...manifest,...changes})).toBe(false);
  });
  it('rejects a bad signature without downloading anything', async () => {
    const {service,client}=setup();
    client.checkForUpdates.mockResolvedValue({isUpdateAvailable:true,updateInfo:{...manifest,signature:'bad'}});
    await service.check();
    expect(service.getStatus().phase).toBe('untrusted');
    expect(client.downloadUpdate).not.toHaveBeenCalled();
  });
  it('downloads once and defers restart until idle or quit', async () => {
    const {service,client}=setup();
    await Promise.all([service.check(),service.check()]);
    expect(service.getStatus()).toEqual({phase:'ready',version});
    expect(client.autoDownload).toBe(false);
    expect(client.autoInstallOnAppQuit).toBe(true);
    expect(client.downloadUpdate).toHaveBeenCalledOnce();
    expect(service.install(false)).toBe(false);
    expect(client.quitAndInstall).not.toHaveBeenCalled();
    expect(service.install(true)).toBe(true);
    expect(client.quitAndInstall).toHaveBeenCalledWith(true,true);
  });
  it('recovers after an offline startup, then stops checking on quit', async () => {
    vi.useFakeTimers();
    const {service,client}=setup();
    client.checkForUpdates.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({isUpdateAvailable:false});
    service.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(service.getStatus().phase).toBe('failed');
    await vi.advanceTimersByTimeAsync(6*3600*1000);
    expect(service.getStatus().phase).toBe('current');
    service.stop();
    await vi.advanceTimersByTimeAsync(6*3600*1000);
    expect(client.checkForUpdates).toHaveBeenCalledTimes(2);
  });
  it('never marks a failed download ready', async () => {
    const {service,client}=setup();
    client.downloadUpdate.mockRejectedValue(new Error('checksum mismatch'));
    await service.check();
    expect(service.getStatus().phase).toBe('failed');
    expect(service.install(true)).toBe(false);
  });
});
