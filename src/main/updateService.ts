import { verify } from 'node:crypto';
import type { AppUpdater } from 'electron-updater';
import type { UpdateStatus } from '../shared/update';
import publicKey from './update-key.pem?raw';

type Updater = Pick<AppUpdater, 'checkForUpdates' | 'downloadUpdate' | 'quitAndInstall' | 'on' |
  'autoDownload' | 'autoInstallOnAppQuit' | 'allowDowngrade' | 'allowPrerelease' |
  'disableWebInstaller' | 'disableDifferentialDownload'>;

export function trustedManifest(value: unknown, key = publicKey): boolean {
  try {
    const info = value as Record<string, unknown>;
    if (!Array.isArray(info.files) || info.files.length !== 1 || info.packages) return false;
    const { version, signature } = info;
    const { url, size, sha512 } = info.files[0];
    if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version) ||
        url !== 'HourForge-Setup-' + version + '.exe' || info.path !== url ||
        !Number.isSafeInteger(size) || size <= 0 || typeof sha512 !== 'string' ||
        info.sha512 !== sha512 || typeof signature !== 'string') return false;
    const payload = Buffer.from(JSON.stringify([version, url, size, sha512]));
    return verify(null, payload, key, Buffer.from(signature, 'base64'));
  } catch {
    return false;
  }
}

export class UpdateService {
  private status: UpdateStatus = {phase:'disabled'};
  private busy = false;
  private timer?: NodeJS.Timeout;

  constructor(private client: Updater, private notify: (state: UpdateStatus) => void) {
    // Verify signed metadata before allowing electron-updater to fetch the installer.
    client.autoDownload = false;
    client.autoInstallOnAppQuit = true;
    client.allowDowngrade = false;
    client.allowPrerelease = false;
    client.disableWebInstaller = true;
    client.disableDifferentialDownload = true;
    client.on('error', () => this.set({phase:'failed'}));
    client.on('download-progress', ({percent}) => {
      const rounded = Math.floor(percent);
      if (this.status.phase === 'downloading' && this.status.percent !== rounded) {
        this.set({...this.status, percent:rounded});
      }
    });
  }

  private set(status: UpdateStatus) {
    this.status = status;
    this.notify(status);
  }

  getStatus() { return this.status; }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => void this.check(), 6 * 60 * 60 * 1000);
    this.timer.unref();
    void this.check();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  async check() {
    if (this.busy || this.status.phase === 'ready') return;
    this.busy = true;
    this.set({phase:'checking'});
    try {
      const result = await this.client.checkForUpdates();
      if (!result) return this.set({phase:'failed'});
      if (!result.isUpdateAvailable) return this.set({phase:'current'});
      if (!trustedManifest(result.updateInfo)) return this.set({phase:'untrusted'});
      const version = result.updateInfo.version;
      this.set({phase:'downloading', version});
      const files = await this.client.downloadUpdate();
      if (!files.length) return this.set({phase:'failed'});
      this.set({phase:'ready', version});
    } catch {
      this.set({phase:'failed'});
    } finally {
      this.busy = false;
    }
  }

  install(idle: boolean) {
    if (!idle || this.status.phase !== 'ready' || this.busy) return false;
    this.client.quitAndInstall(true, true);
    return true;
  }
}
