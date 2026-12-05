const CANONICAL_SERVICE_MAP = {
  pooja: 'pooja',
  'pooja-vidhanam': 'pooja',
  stotras: 'stotras',
  'divine-stotras': 'stotras',
  slokas: 'slokas',
  'daily-slokas': 'slokas',
  songs: 'bhajans',
  bhajans: 'bhajans',
  'bhajans-songs': 'bhajans',
  darshan: 'darshan',
  live: 'darshan',
  'live-streams': 'darshan',
  'temple-darshan': 'darshan',
  festivals: 'festivals',
  temples: 'temples',
  'sacred-temples': 'temples',
  sevas: 'annadanam',
  annadanam: 'annadanam',
  'associated-sevas': 'annadanam',
};

export function getCanonicalServiceKey(service) {
  const raw = (service?.id || service?.serviceId || '').toString().toLowerCase().trim();
  return CANONICAL_SERVICE_MAP[raw] || raw;
}

/**
 * Deduplicates devotional services returned by `/categories/services`
 * when both legacy slugs (e.g. `pooja`, `live`) and full slugs
 * (e.g. `pooja-vidhanam`, `temple-darshan`) exist in the database.
 */
export function dedupeServices(services = []) {
  if (!Array.isArray(services)) return [];
  const seen = new Set();
  const result = [];

  for (const item of services) {
    if (!item) continue;
    const key = getCanonicalServiceKey(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}
