import { expect, it } from 'vitest';
import { redactDiagnostic } from '../../src/shared/redact';

it('removes identifiers and secrets but keeps game IDs', () => {
  const line = 'C:/Users/Example Name/data {"personaName":"Test Name"} 12345678901234567 key=abc&app=570';
  expect(redactDiagnostic(line)).toBe('C:/Users/[REDACTED]/data {"personaName":[REDACTED]} [REDACTED] key=[REDACTED]&app=570');
  expect(redactDiagnostic('guard: abc Authorization: Bearer xyz')).toBe('guard: [REDACTED] Authorization: Bearer [REDACTED]');
});
