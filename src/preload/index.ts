import type { UpdateStatus } from '../shared/update';
import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/channels';
import { SteamSuggestion, AppSettings, CatchUpGoal, GameEntry, GoalPacingReport, RunStateSnapshot, SteamHoursSnapshot } from '../shared/models';
import { HumanProfile, SessionLogEntry, RunMode } from '../core/types';
import { BackupPreview, AutoBackupInfo } from '../shared/backupSchema';
import { NavRoute } from '../shared/routes';

export interface HourForgeApi {
  app: {
    consumePendingRoute: () => Promise<NavRoute | null>;
    getVersion: () => Promise<string>;
    updateStatus: () => Promise<UpdateStatus>;
    checkUpdates: () => Promise<void>;
    installUpdate: () => Promise<boolean>;
    onUpdate: (callback: (status: UpdateStatus) => void) => () => void;
    onNavigate: (callback: (route: NavRoute) => void) => () => void;
  };
  engine: {
    startRun: (options: {
      mode: RunMode;
      tracks: Array<{ appId: number; targetHours?: number; dailyQuotaHours?: number }>;
      profileId: string;
      delayMs?: number;
      customPattern?: import('../core/types').CustomPattern;
    }) => Promise<void>;
    stopRun: () => Promise<void>;
    pauseAll: () => Promise<void>;
    resumeAll: () => Promise<void>;
    skipRest: (appId: number) => Promise<void>;
    extendPlay: (appId: number, seconds: number) => Promise<void>;
    getState: () => Promise<RunStateSnapshot>;
    onStateChange: (callback: (state: RunStateSnapshot) => void) => () => void;
  };
  store: {
    getSettings: () => Promise<AppSettings>;
    saveSettings: (settings: AppSettings) => Promise<void>;
    getGames: () => Promise<GameEntry[]>;
    addGame: (game: GameEntry) => Promise<void>;
    removeGame: (appId: number) => Promise<void>;
    getProfiles: () => Promise<HumanProfile[]>;
    saveProfile: (profile: HumanProfile) => Promise<void>;
    getCustomPatterns: () => Promise<import('../core/types').CustomPattern[]>;
    saveCustomPattern: (pattern: import('../core/types').CustomPattern) => Promise<void>;
    deleteCustomPattern: (id: string) => Promise<void>;
    getHistory: () => Promise<SessionLogEntry[]>;
    onSettingsUpdated: (callback: (settings: AppSettings) => void) => () => void;
  };
  steam: {
    searchApps: (term: string) => Promise<SteamSuggestion[]>;
    resolveApp: (appIdOrUrl: string) => Promise<GameEntry | null>;
    addFreeLicense: (appId: number) => Promise<void>;
    getClientStatus: () => Promise<{
      isInstalled: boolean;
      isRunning: boolean;
      isLoggedOn: boolean;
      personaName: string | null;
      accountName?: string | null;
      steamId64?: string | null;
    }>;
    launchClient: () => Promise<boolean>;
    testApiKey: (apiKey: string, steamId?: string) => Promise<{ success: boolean; message?: string }>;
    saveApiKey: (apiKey: string) => Promise<void>;
    removeApiKey: () => Promise<void>;
    getHoursStatus: () => Promise<SteamHoursSnapshot>;
    refreshHours: () => Promise<SteamHoursSnapshot>;
    onHoursUpdated: (callback: (snapshot: SteamHoursSnapshot) => void) => () => void;
  };
  goals: {
    getGoals: () => Promise<CatchUpGoal[]>;
    saveGoal: (goal: CatchUpGoal) => Promise<void>;
    deleteGoal: (id: string) => Promise<void>;
    getPacingReport: (appId: number) => Promise<GoalPacingReport | null>;
    checkFriendHours: (appId: number, friendSteamId: string) => Promise<{
      success: boolean;
      isPrivate?: boolean;
      friendHours?: number;
      message?: string;
    }>;
    onGoalsUpdated: (callback: (goals: CatchUpGoal[]) => void) => () => void;
  };
  backup: {
    exportBackup: (
      includeHistory: boolean,
      savePath?: string
    ) => Promise<{ jsonString: string; filename: string; savedPath?: string }>;
    selectSavePath: (defaultFilename: string) => Promise<string | null>;
    selectImportFile: () => Promise<{ filename: string; content: string } | null>;
    previewImport: (jsonString: string) => Promise<BackupPreview>;
    applyImport: (jsonString: string, mode: 'MERGE' | 'REPLACE') => Promise<void>;
    getAutoBackups: () => Promise<AutoBackupInfo[]>;
    restoreAutoBackup: (filename: string) => Promise<void>;
  };
  system: {
    minimize: () => void;
    close: () => void;
    getLogs: () => Promise<{ engineLogs: string[]; helperLogs: string[] }>;
    onLogLine: (callback: (category: 'engine' | 'helper', line: string) => void) => () => void;
    openExternal: (url: string) => Promise<void>;
    openLaunchPicker: () => Promise<void>;
    onLaunchPickerMode: (callback: (mode: 'auto' | 'manual') => void) => () => void;
  };
}

const api: HourForgeApi = {
  app: {
    consumePendingRoute: () => ipcRenderer.invoke(IPC_CHANNELS.APP_CONSUME_PENDING_ROUTE),
    getVersion: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
    updateStatus: () => ipcRenderer.invoke(IPC_CHANNELS.APP_UPDATE_STATUS),
    checkUpdates: () => ipcRenderer.invoke(IPC_CHANNELS.APP_UPDATE_CHECK),
    installUpdate: () => ipcRenderer.invoke(IPC_CHANNELS.APP_UPDATE_INSTALL),
    onUpdate: callback => {
      const handler = (_event: Electron.IpcRendererEvent, status: UpdateStatus) => callback(status);
      ipcRenderer.on(IPC_CHANNELS.APP_UPDATE_EVENT, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.APP_UPDATE_EVENT, handler);
    },
    onNavigate: callback => {
      const handler = (_event: any, route: NavRoute) => callback(route);
      ipcRenderer.on(IPC_CHANNELS.EVENT_NAVIGATE, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_NAVIGATE, handler);
    }
  },
  engine: {
    startRun: opts => ipcRenderer.invoke(IPC_CHANNELS.ENGINE_START_RUN, opts),
    stopRun: () => ipcRenderer.invoke(IPC_CHANNELS.ENGINE_STOP_RUN),
    pauseAll: () => ipcRenderer.invoke(IPC_CHANNELS.ENGINE_PAUSE_ALL),
    resumeAll: () => ipcRenderer.invoke(IPC_CHANNELS.ENGINE_RESUME_ALL),
    skipRest: appId =>
      ipcRenderer.invoke(IPC_CHANNELS.ENGINE_TRACK_ACTION, { appId, action: 'skip_rest' }),
    extendPlay: (appId, seconds) =>
      ipcRenderer.invoke(IPC_CHANNELS.ENGINE_TRACK_ACTION, {
        appId,
        action: 'extend',
        seconds
      }),
    getState: () => ipcRenderer.invoke(IPC_CHANNELS.ENGINE_GET_STATE),
    onStateChange: callback => {
      const handler = (_event: any, state: RunStateSnapshot) => callback(state);
      ipcRenderer.on(IPC_CHANNELS.EVENT_ENGINE_STATE, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_ENGINE_STATE, handler);
    }
  },
  store: {
    getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET_SETTINGS),
    saveSettings: s => ipcRenderer.invoke(IPC_CHANNELS.STORE_SAVE_SETTINGS, s),
    getGames: () => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET_GAMES),
    addGame: g => ipcRenderer.invoke(IPC_CHANNELS.STORE_ADD_GAME, g),
    removeGame: id => ipcRenderer.invoke(IPC_CHANNELS.STORE_REMOVE_GAME, id),
    getProfiles: () => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET_PROFILES),
    saveProfile: p => ipcRenderer.invoke(IPC_CHANNELS.STORE_SAVE_PROFILE, p),
    getCustomPatterns: () => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET_CUSTOM_PATTERNS),
    saveCustomPattern: p => ipcRenderer.invoke(IPC_CHANNELS.STORE_SAVE_CUSTOM_PATTERN, p),
    deleteCustomPattern: id => ipcRenderer.invoke(IPC_CHANNELS.STORE_DELETE_CUSTOM_PATTERN, id),
    getHistory: () => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET_HISTORY),
    onSettingsUpdated: callback => {
      const handler = (_event: any, settings: AppSettings) => callback(settings);
      ipcRenderer.on(IPC_CHANNELS.EVENT_SETTINGS_UPDATED, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_SETTINGS_UPDATED, handler);
    }
  },
  steam: {
    searchApps: term => ipcRenderer.invoke(IPC_CHANNELS.STEAM_SEARCH_APPS, term),
    resolveApp: input => ipcRenderer.invoke(IPC_CHANNELS.STEAM_RESOLVE_APP, input),
    addFreeLicense: appId => ipcRenderer.invoke(IPC_CHANNELS.STEAM_ADD_FREE_LICENSE, appId),
    getClientStatus: () => ipcRenderer.invoke(IPC_CHANNELS.STEAM_GET_CLIENT_STATUS),
    launchClient: () => ipcRenderer.invoke(IPC_CHANNELS.STEAM_LAUNCH_CLIENT),
    testApiKey: (apiKey, steamId) =>
      ipcRenderer.invoke(IPC_CHANNELS.STEAM_TEST_API_KEY, { apiKey, steamId }),
    saveApiKey: apiKey => ipcRenderer.invoke(IPC_CHANNELS.STEAM_SAVE_API_KEY, apiKey),
    removeApiKey: () => ipcRenderer.invoke(IPC_CHANNELS.STEAM_REMOVE_API_KEY),
    getHoursStatus: () => ipcRenderer.invoke(IPC_CHANNELS.STEAM_GET_HOURS_STATUS),
    refreshHours: () => ipcRenderer.invoke(IPC_CHANNELS.STEAM_REFRESH_HOURS),
    onHoursUpdated: callback => {
      const handler = (_event: any, snapshot: SteamHoursSnapshot) => callback(snapshot);
      ipcRenderer.on(IPC_CHANNELS.EVENT_HOURS_UPDATED, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_HOURS_UPDATED, handler);
    }
  },
  goals: {
    getGoals: () => ipcRenderer.invoke(IPC_CHANNELS.GOAL_GET_ALL),
    saveGoal: goal => ipcRenderer.invoke(IPC_CHANNELS.GOAL_SAVE, goal),
    deleteGoal: id => ipcRenderer.invoke(IPC_CHANNELS.GOAL_DELETE, id),
    getPacingReport: appId => ipcRenderer.invoke(IPC_CHANNELS.GOAL_GET_PACING, appId),
    checkFriendHours: (appId, friendSteamId) =>
      ipcRenderer.invoke(IPC_CHANNELS.GOAL_CHECK_FRIEND, { appId, friendSteamId }),
    onGoalsUpdated: callback => {
      const handler = (_event: any, goals: CatchUpGoal[]) => callback(goals);
      ipcRenderer.on(IPC_CHANNELS.EVENT_GOALS_UPDATED, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_GOALS_UPDATED, handler);
    }
  },
  backup: {
    exportBackup: (includeHistory, savePath) =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_EXPORT, { includeHistory, savePath }),
    selectSavePath: defaultFilename =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_SELECT_SAVE_PATH, defaultFilename),
    selectImportFile: () =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_SELECT_IMPORT_FILE),
    previewImport: jsonString =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_PREVIEW, jsonString),
    applyImport: (jsonString, mode) =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_APPLY, { jsonString, mode }),
    getAutoBackups: () =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_GET_AUTO_LIST),
    restoreAutoBackup: filename =>
      ipcRenderer.invoke(IPC_CHANNELS.BACKUP_RESTORE_AUTO, filename)
  },
  system: {
    minimize: () => ipcRenderer.send(IPC_CHANNELS.SYSTEM_WINDOW_MINIMIZE),
    close: () => ipcRenderer.send(IPC_CHANNELS.SYSTEM_WINDOW_CLOSE),
    getLogs: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_LOGS),
    onLogLine: callback => {
      const handler = (_event: any, payload: { category: 'engine' | 'helper'; line: string }) =>
        callback(payload.category, payload.line);
      ipcRenderer.on(IPC_CHANNELS.EVENT_LOG_LINE, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_LOG_LINE, handler);
    },
    openExternal: (url: string) => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_OPEN_EXTERNAL_URL, url),
    openLaunchPicker: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_OPEN_LAUNCH_PICKER),
    onLaunchPickerMode: callback => {
      const handler = (_event: any, mode: 'auto' | 'manual') => callback(mode);
      ipcRenderer.on('launch-picker-mode', handler);
      return () => ipcRenderer.removeListener('launch-picker-mode', handler);
    }
  }
};

contextBridge.exposeInMainWorld('hourforge', api);
