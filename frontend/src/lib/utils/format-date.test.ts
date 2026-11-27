import { describe, it, expect } from 'vitest';
import { formatDate } from './format-date';

describe('formatDate', () => {
	it('formats a valid ISO date', () => {
		const result = formatDate('2024-01-15T10:00:00.000Z');
		expect(result).toMatch(/2024/);
	});

	it('falls back to the raw string for invalid input', () => {
		expect(formatDate('not-a-date')).toBe('not-a-date');
	});
});
