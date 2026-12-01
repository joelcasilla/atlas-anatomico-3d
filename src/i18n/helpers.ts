import type { AtlasCatalog } from '@authorod/svitylo-3d-anatomy-atlas/core';
import {
  CLINICAL_NOTES,
  EXACT_SPANISH_NAMES,
  SPANISH_SEARCH_SYNONYMS,
  normalizeQuery,
  type ClinicalNote,
  type CuratedPlate,
  type SystemDefinition,
} from '../data/anatomySpanish';
import {
  CLINICAL_NOTES_EN,
  KEY_STRUCTURE_NAMES,
  MULTILANG_SEARCH_SYNONYMS,
  PLATE_TRANSLATIONS,
  SYSTEM_TRANSLATIONS,
  UI_STRINGS,
  type AppLang,
} from './translations';

export function formatLocalizedLabel(
  id: string,
  lang: AppLang,
  catalog: AtlasCatalog | null,
  side?: string,
  fallbackEn?: string,
): string {
  const enText = fallbackEn ?? catalog?.names.label(id, 'en') ?? id;
  const laText = catalog?.names.entry(id, 'la')?.name;

  let base = enText;
  if (lang === 'es') {
    base = EXACT_SPANISH_NAMES[id] ?? enText;
  } else if (lang === 'en') {
    base = enText;
  } else if (lang === 'la') {
    base = laText ?? enText;
  } else {
    base = KEY_STRUCTURE_NAMES[lang]?.[id] ?? enText;
  }

  const ui = UI_STRINGS[lang];
  if (
    side === 'left' &&
    !/izquierd|esquerd|gauch|link|sinist|\bleft\b|\(izq\.|\(esq\.|\(g\.|\(li\.|\(sin\.|\(l\)/i.test(base)
  ) {
    return `${base} (${ui.sideLeftShort})`;
  }
  if (
    side === 'right' &&
    !/derech|direit|droit|recht|dext|\bright\b|\(der\.|\(dir\.|\(d\.|\(re\.|\(dex\.|\(r\)/i.test(base)
  ) {
    return `${base} (${ui.sideRightShort})`;
  }
  return base;
}

export function getLocalizedSystem(sys: SystemDefinition, lang: AppLang) {
  if (lang === 'es') {
    return { name: sys.nameEs, short: sys.shortEs, description: sys.description };
  }
  const tr = SYSTEM_TRANSLATIONS[lang]?.[sys.id];
  return tr ?? { name: sys.nameEs, short: sys.shortEs, description: sys.description };
}

export function getLocalizedPlate(plate: CuratedPlate, lang: AppLang) {
  if (lang === 'es') {
    return { title: plate.title, subtitle: plate.subtitle, badge: plate.badge };
  }
  const tr = PLATE_TRANSLATIONS[lang]?.[plate.id];
  return tr ?? { title: plate.title, subtitle: plate.subtitle, badge: plate.badge };
}

export function getLocalizedClinicalNote(
  id: string,
  systemId: string,
  ancestorIds: string[],
  lang: AppLang,
): ClinicalNote {
  if (lang === 'es') {
    if (CLINICAL_NOTES[id]) return CLINICAL_NOTES[id];
    for (const anc of ancestorIds) {
      if (CLINICAL_NOTES[anc]) return CLINICAL_NOTES[anc];
    }
    if (CLINICAL_NOTES[systemId]) return CLINICAL_NOTES[systemId];
  } else {
    if (CLINICAL_NOTES_EN[id]) return CLINICAL_NOTES_EN[id];
    for (const anc of ancestorIds) {
      if (CLINICAL_NOTES_EN[anc]) return CLINICAL_NOTES_EN[anc];
    }
    if (CLINICAL_NOTES_EN[systemId]) return CLINICAL_NOTES_EN[systemId];
  }

  const ui = UI_STRINGS[lang];
  return {
    summary: ui.fallbackSummary,
    function: ui.fallbackFunction,
    clinical: ui.fallbackClinical,
  };
}

export function expandMultilingualQuery(rawQuery: string): string[] {
  const norm = normalizeQuery(rawQuery);
  if (!norm) return [];
  const queries = new Set<string>([rawQuery.trim(), norm]);

  const check = (key: string) => {
    const esHits = SPANISH_SEARCH_SYNONYMS[key];
    if (esHits) esHits.forEach((s) => queries.add(s));
    const mlHits = MULTILANG_SEARCH_SYNONYMS[key];
    if (mlHits) mlHits.forEach((s) => queries.add(s));
  };

  check(norm);
  for (const token of norm.split(/\s+/)) {
    check(token);
  }
  return Array.from(queries);
}
