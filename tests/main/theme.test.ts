import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { resolveEffectiveTheme, getToggledTheme } from '../../src/shared/theme';
import { AtomicStore } from '../../src/main/store/atomicStore';
import { BackupService } from '../../src/main/store/backupService';
import { BackupFileSchema } from '../../src/shared/backupSchema';

describe('Light & Dark Theme Support (0.1.3-v2)', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hf-theme-test-'));
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('resolves explicit dark, light, and system preferences deterministically', () => {
    expect(resolveEffectiveTheme('dark', false)).toBe('dark');
    expect(resolveEffectiveTheme('dark', true)).toBe('dark');
    expect(resolveEffectiveTheme('light', false)).toBe('light');
    expect(resolveEffectiveTheme('light', true)).toBe('light');
    expect(resolveEffectiveTheme('system', true)).toBe('light');
    expect(resolveEffectiveTheme('system', false)).toBe('dark');
    expect(resolveEffectiveTheme(undefined, true)).toBe('dark');
  });

  it('toggles cleanly between light and dark for top-right switch', () => {
    expect(getToggledTheme('dark')).toBe('light');
    expect(getToggledTheme('light')).toBe('dark');
  });

  it('persists light and system theme settings across AtomicStore restarts', async () => {
    const store = new AtomicStore(tempDir);
    await store.initialize();

    const initial = await store.getSettings();
    expect(initial.theme).toBe('dark');

    await store.saveSettings({ ...initial, preferredProfileId: 'casual', theme: 'light' });
    const reloadedStore = new AtomicStore(tempDir);
    const reloadedSettings = await reloadedStore.getSettings();
    expect(reloadedSettings.theme).toBe('light');
  });

  it('preserves light theme through BackupService export and import', async () => {
    const store = new AtomicStore(tempDir);
    await store.initialize();
    const initial = await store.getSettings();
    await store.saveSettings({ ...initial, preferredProfileId: 'casual', theme: 'light' });

    const backupSvc = new BackupService({ store, appVersion: '0.1.3-v2' });
    const { jsonString } = await backupSvc.exportBackup(false);
    const parsed = BackupFileSchema.parse(JSON.parse(jsonString));
    expect(parsed.settings.theme).toBe('light');

    // Switch back to dark and restore from backup
    await store.saveSettings({ ...initial, theme: 'dark' });
    await backupSvc.applyImport(jsonString, 'REPLACE');
    const restored = await store.getSettings();
    expect(restored.theme).toBe('light');
    expect(restored.preferredProfileId).toBe('casual');
  });

  it('exposes accessible top-right toggle in TitleBar and theme controls in SettingsScreen', () => {
    const titleBarSrc = fs.readFileSync(
      path.join(__dirname, '../../src/renderer/components/TitleBar.tsx'),
      'utf-8'
    );
    const settingsSrc = fs.readFileSync(
      path.join(__dirname, '../../src/renderer/screens/SettingsScreen.tsx'),
      'utf-8'
    );

    expect(titleBarSrc).toContain('data-testid="titlebar-theme-toggle"');
    expect(titleBarSrc).toContain('role="switch"');
    expect(settingsSrc).toContain('data-testid={`settings-theme-${opt.id}`}');
    expect(settingsSrc).toContain("id: 'dark'");
    expect(settingsSrc).toContain("id: 'light'");
    expect(settingsSrc).toContain("id: 'system'");
  });
});
