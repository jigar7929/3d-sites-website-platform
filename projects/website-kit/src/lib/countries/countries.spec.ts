import { countries, getCountry } from './countries';

describe('ISO country data', () => {
  it('includes 249 unique assigned country and territory codes in English alphabetical order', () => {
    const alphabetical = new Intl.Collator('en', { sensitivity: 'base' });
    expect(countries).toHaveLength(249);
    expect(new Set(countries.map(({ code }) => code)).size).toBe(249);
    expect(countries.every(({ code, name }) => /^[A-Z]{2}$/.test(code) && name !== code)).toBe(
      true,
    );
    expect(countries.map(({ name }) => name)).toEqual(
      countries.map(({ name }) => name).sort(alphabetical.compare),
    );
    expect(getCountry('IN')).toEqual({ code: 'IN', name: 'India' });
    expect(getCountry('GB')).toEqual({ code: 'GB', name: 'United Kingdom' });
    expect(getCountry('AX')?.name).toBe('Åland Islands');
    expect(getCountry('AQ')?.name).toBe('Antarctica');
  });

  it.each([null, 91, 'India', 'in', ' IN ', 'EU', 'XK', 'ZZ'])(
    'rejects unassigned or malformed input %s',
    (code) => {
      expect(getCountry(code)).toBeUndefined();
    },
  );
});
