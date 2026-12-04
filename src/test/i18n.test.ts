import { describe, it, expect } from 'vitest';
import { de, en } from '../lib/i18n/dictionaries';

describe('i18n dictionaries', () => {
  it('de and en have matching keys', () => {
    const deKeys = Object.keys(de);
    const enKeys = Object.keys(en);
    expect(deKeys.sort()).toEqual(enKeys.sort());
  });

  it('de has German translations', () => {
    expect((de as any).nav.dashboard).toBe('Dashboard');
    expect((de as any).common.loading).toBe('Laden...');
    expect((de as any).errors.unauthorized).toBe('Nicht authentifiziert');
  });

  it('en has English translations', () => {
    expect((en as any).nav.dashboard).toBe('Dashboard');
    expect((en as any).common.loading).toBe('Loading...');
    expect((en as any).errors.unauthorized).toBe('Unauthorized');
  });

  it('all nav items are translated', () => {
    const deNav = Object.keys((de as any).nav);
    const enNav = Object.keys((en as any).nav);
    expect(deNav).toEqual(enNav);
  });

  it('dashboard keys exist in both', () => {
    expect((de as any).dashboard.title).toBeDefined();
    expect((en as any).dashboard.title).toBeDefined();
    expect((de as any).dashboard.activeCreators).toBeDefined();
    expect((en as any).dashboard.activeCreators).toBeDefined();
  });
});
