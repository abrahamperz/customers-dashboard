import { describe, it, expect } from 'vitest';
import { normalize } from './normalize';

describe('normalize', () => {
	it('lowercases and strips accents', () => {
		expect(normalize('Pérez')).toBe('perez');
		expect(normalize('PÉREZ')).toBe('perez');
		expect(normalize('perez')).toBe('perez');
	});

	it('matches "perez" against "Pérez"', () => {
		expect(normalize('perez')).toBe(normalize('Pérez'));
	});

	it('trims whitespace', () => {
		expect(normalize('  Núñez  ')).toBe('nunez');
	});
});
