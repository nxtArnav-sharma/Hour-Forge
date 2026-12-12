/** Remove common identifiers and credentials before logs leave the app. */
export function redactDiagnostic(line: string): string {
  return line
    .replace(/((?:key|token|password|secret|steamid(?:64)?|guard|personaName|accountId)["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^&\s,}]+)/gi, '$1[REDACTED]')
    .replace(/\bBearer\s+[^\s,]+/gi, 'Bearer [REDACTED]')
    .replace(/\b(?:\d{17}|[a-f\d]{32})\b/gi, '[REDACTED]')
    .replace(/([A-Z]:[\\/]+Users[\\/]+)[^\\/\r\n"]+/gi, '$1[REDACTED]');
}
