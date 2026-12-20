import { describe, it, expect } from 'vitest';
import { de, en, type Translations } from '../lib/i18n/dictionaries';

describe('i18n dictionaries', () => {
  it('de and en have matching keys', () => {
    const deKeys = Object.keys(de);
    const enKeys = Object.keys(en);
    expect(deKeys.sort()).toEqual(enKeys.sort());
  });

  it('de has German translations', () => {
    const dict = de as Translations;
    const nav = dict.nav as Translations;
    const common = dict.common as Translations;
    const errors = dict.errors as Translations;
    expect(nav.dashboard).toBe('Dashboard');
    expect(common.loading).toBe('Laden...');
    expect(errors.unauthorized).toBe('Nicht authentifiziert');
  });

  it('en has English translations', () => {
    const dict = en as Translations;
    const nav = dict.nav as Translations;
    const common = dict.common as Translations;
    const errors = dict.errors as Translations;
    expect(nav.dashboard).toBe('Dashboard');
    expect(common.loading).toBe('Loading...');
    expect(errors.unauthorized).toBe('Unauthorized');
  });

  it('all nav items are translated', () => {
    const deNav = Object.keys((de as Translations).nav as Translations);
    const enNav = Object.keys((en as Translations).nav as Translations);
    expect(deNav).toEqual(enNav);
  });

  it('dashboard keys exist in both', () => {
    const deDash = (de as Translations).dashboard as Translations;
    const enDash = (en as Translations).dashboard as Translations;
    expect(deDash.title).toBeDefined();
    expect(enDash.title).toBeDefined();
    expect(deDash.activeCreators).toBeDefined();
    expect(enDash.activeCreators).toBeDefined();
  });
});
