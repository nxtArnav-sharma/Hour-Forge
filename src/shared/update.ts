export interface UpdateStatus {
  phase: 'disabled' | 'checking' | 'current' | 'downloading' | 'ready' | 'failed' | 'untrusted';
  version?: string;
  percent?: number;
}
