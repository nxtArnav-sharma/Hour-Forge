export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

/**
 * Resolves the effective display theme ('dark' or 'light') from user preference
 * and the current OS color scheme.
 */
export function resolveEffectiveTheme(
  preference: ThemePreference | undefined,
  systemPrefersLight: boolean
): ResolvedTheme {
  if (preference === 'light') return 'light';
  if (preference === 'dark') return 'dark';
  if (preference === 'system') return systemPrefersLight ? 'light' : 'dark';
  return 'dark';
}

/**
 * Returns the opposite theme for one-click top-right toggle switches.
 */
export function getToggledTheme(currentEffective: ResolvedTheme): ResolvedTheme {
  return currentEffective === 'light' ? 'dark' : 'light';
}
