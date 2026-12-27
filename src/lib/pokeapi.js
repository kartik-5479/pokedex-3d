import { ALL_TYPES } from '../data/types';

const BASE_URL = 'https://pokeapi.co/api/v2';

// Simple in-memory caches so repeated views never re-fetch
const pokemonCache = new Map();
const speciesCache = new Map();
const typeCache = new Map();
const evoCache = new Map();
const abilityCache = new Map();
let allPokemonIndexCache = null;

function capitalize(str = '') {
  return str
    .split('-')
    .map(part => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function cleanFlavorText(text = '') {
  return text.replace(/[\f\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractIdFromUrl(url = '') {
  const parts = url.split('/').filter(Boolean);
  return Number(parts[parts.length - 1]);
}

function normalizePokemon(raw, species = null) {
  const artwork =
    raw.sprites?.other?.['official-artwork']?.front_default ||
    raw.sprites?.other?.home?.front_default ||
    raw.sprites?.front_default ||
    '';

  const shinyArtwork =
    raw.sprites?.other?.['official-artwork']?.front_shiny ||
    raw.sprites?.other?.home?.front_shiny ||
    raw.sprites?.front_shiny ||
    artwork;

  const animatedSprite =
    raw.sprites?.other?.showdown?.front_default ||
    raw.sprites?.versions?.['generation-v']?.['black-white']?.animated?.front_default ||
    artwork;

  const animatedShinySprite =
    raw.sprites?.other?.showdown?.front_shiny ||
    raw.sprites?.versions?.['generation-v']?.['black-white']?.animated?.front_shiny ||
    shinyArtwork;

  const stats = (raw.stats || []).map(s => ({
    key: s.stat.name,
    value: s.base_stat,
  }));

  const bst = stats.reduce((sum, s) => sum + s.value, 0);

  const englishEntry = species?.flavor_text_entries?.find(
    e => e.language?.name === 'en'
  );

  const englishGenus = species?.genera?.find(
    g => g.language?.name === 'en'
  );

  // Extract top 12 level-up moves sorted by learn level
  const moves = (raw.moves || [])
    .map(m => {
      const levelUp = (m.version_group_details || []).find(
        d => d.move_learn_method?.name === 'level-up'
      );
      return {
        name: capitalize(m.move.name),
        level: levelUp?.level_learned_at ?? null,
      };
    })
    .filter(m => m.level !== null)
    .sort((a, b) => a.level - b.level)
    .slice(0, 12);

  const cryLatest = raw.cries?.latest || null;
  const cryLegacy = raw.cries?.legacy || null;

  return {
    id: raw.id,
    slug: raw.name,
    name: capitalize(raw.name),
    types: (raw.types || []).map(t => t.type.name),
    primaryType: raw.types?.[0]?.type?.name || 'normal',
    heightMeters: (raw.height || 0) / 10,
    weightKg: (raw.weight || 0) / 10,
    abilities: (raw.abilities || []).map(a => ({
      slug: a.ability.name,
      name: capitalize(a.ability.name),
      isHidden: a.is_hidden,
    })),
    stats,
    bst,
    artwork,
    shinyArtwork,
    animatedSprite,
    animatedShinySprite,
    sprite: raw.sprites?.front_default || artwork,
    cryLatest,
    cryLegacy,
    cry: cryLatest || cryLegacy || null,
    flavorText: englishEntry ? cleanFlavorText(englishEntry.flavor_text) : '',
    genus: englishGenus?.genus || '',
    evolutionChainUrl: species?.evolution_chain?.url || null,
    moves,
  };
}

/**
 * Fetch a Pokémon by name or Pokédex ID with caching.
 */
export async function fetchPokemon(nameOrId) {
  const key = String(nameOrId).trim().toLowerCase();
  if (!key) throw new Error('Please enter a Pokémon name or ID.');

  if (pokemonCache.has(key)) {
    return pokemonCache.get(key);
  }

  const res = await fetch(`${BASE_URL}/pokemon/${encodeURIComponent(key)}`);
  if (!res.ok) {
    throw new Error(`Pokémon "${nameOrId}" not found.`);
  }
  const raw = await res.json();

  let species = null;
  if (speciesCache.has(raw.id)) {
    species = speciesCache.get(raw.id);
  } else {
    try {
      const spRes = await fetch(`${BASE_URL}/pokemon-species/${raw.id}`);
      if (spRes.ok) {
        species = await spRes.json();
        speciesCache.set(raw.id, species);
      }
    } catch {
      species = null;
    }
  }

  const normalized = normalizePokemon(raw, species);
  pokemonCache.set(key, normalized);
  pokemonCache.set(String(normalized.id), normalized);
  pokemonCache.set(normalized.slug, normalized);
  return normalized;
}

/**
 * Fetch and cache the full index of 1025 Pokémon for instant live search autocomplete.
 */
export async function fetchAllPokemonNames() {
  if (allPokemonIndexCache) return allPokemonIndexCache;

  const res = await fetch(`${BASE_URL}/pokemon?limit=1025&offset=0`);
  if (!res.ok) throw new Error('Failed to load Pokémon index.');
  const data = await res.json();

  allPokemonIndexCache = (data.results || []).map(entry => {
    const id = extractIdFromUrl(entry.url);
    return {
      id,
      slug: entry.name,
      name: capitalize(entry.name),
      artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });

  return allPokemonIndexCache;
}

/**
 * Fetch short English description for an ability from /ability/{name} with caching.
 */
export async function fetchAbilityDetails(abilitySlug) {
  const key = String(abilitySlug || '').trim().toLowerCase();
  if (!key) return { slug: key, name: '', description: '' };
  if (abilityCache.has(key)) return abilityCache.get(key);

  try {
    const res = await fetch(`${BASE_URL}/ability/${encodeURIComponent(key)}`);
    if (!res.ok) throw new Error('Ability not found');
    const data = await res.json();

    const effectEntry = (data.effect_entries || []).find(
      e => e.language?.name === 'en'
    );
    const flavorEntry = (data.flavor_text_entries || []).find(
      e => e.language?.name === 'en'
    );

    const details = {
      slug: key,
      name: capitalize(data.name || key),
      description: cleanFlavorText(
        effectEntry?.short_effect || flavorEntry?.flavor_text || 'No description available.'
      ),
    };
    abilityCache.set(key, details);
    return details;
  } catch {
    const fallback = {
      slug: key,
      name: capitalize(key),
      description: 'Description unavailable.',
    };
    abilityCache.set(key, fallback);
    return fallback;
  }
}

/**
 * Fetch and flatten a Pokémon's evolution chain into an ordered array.
 */
export async function fetchEvolutionChain(evolutionChainUrl) {
  if (!evolutionChainUrl) return [];
  if (evoCache.has(evolutionChainUrl)) {
    return evoCache.get(evolutionChainUrl);
  }

  try {
    const res = await fetch(evolutionChainUrl);
    if (!res.ok) return [];
    const data = await res.json();

    const list = [];
    const walk = (node, minLevel = null) => {
      if (!node?.species) return;
      const id = extractIdFromUrl(node.species.url);
      list.push({
        id,
        slug: node.species.name,
        name: capitalize(node.species.name),
        minLevel,
        sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      });
      for (const child of node.evolves_to || []) {
        const detail = child.evolution_details?.[0];
        walk(child, detail?.min_level ?? null);
      }
    };

    walk(data.chain, null);
    evoCache.set(evolutionChainUrl, list);
    return list;
  } catch {
    return [];
  }
}

/**
 * Fetch a paginated list of Pokémon for the Browse modal.
 * If typeFilter is provided (e.g. 'fire'), filters by that type using cached /type/{type} data.
 */
export async function fetchPokemonPage(limit = 24, offset = 0, typeFilter = 'all') {
  if (typeFilter && typeFilter !== 'all') {
    const typeDoc = await fetchTypeData(typeFilter);
    const allOfType = (typeDoc.pokemon || [])
      .map(entry => {
        const id = extractIdFromUrl(entry.pokemon.url);
        return {
          id,
          slug: entry.pokemon.name,
          name: capitalize(entry.pokemon.name),
          artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
        };
      })
      .filter(p => p.id > 0 && p.id <= 1025);

    const sliced = allOfType.slice(offset, offset + limit);
    return {
      items: sliced,
      total: allOfType.length,
      hasNext: offset + limit < allOfType.length,
      hasPrev: offset > 0,
    };
  }

  const res = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!res.ok) throw new Error('Failed to load Pokémon list.');
  const data = await res.json();

  const items = (data.results || []).map(entry => {
    const id = extractIdFromUrl(entry.url);
    return {
      id,
      slug: entry.name,
      name: capitalize(entry.name),
      artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });

  return {
    items,
    total: data.count || 1025,
    hasNext: Boolean(data.next),
    hasPrev: Boolean(data.previous),
  };
}

/**
 * Fetch type damage-relations & Pokémon roster from PokéAPI with caching.
 */
export async function fetchTypeData(typeName) {
  const key = String(typeName).toLowerCase();
  if (typeCache.has(key)) {
    return typeCache.get(key);
  }

  const res = await fetch(`${BASE_URL}/type/${encodeURIComponent(key)}`);
  if (!res.ok) {
    throw new Error(`Type "${typeName}" not found.`);
  }
  const raw = await res.json();
  typeCache.set(key, raw);
  return raw;
}

/**
 * Compute defensive type matchups for a Pokémon's 1 or 2 types.
 */
export async function computeDefensiveMatchups(types = []) {
  const multipliers = Object.fromEntries(ALL_TYPES.map(t => [t, 1]));
  const typeDocs = await Promise.all(types.map(t => fetchTypeData(t)));

  for (const doc of typeDocs) {
    const rel = doc.damage_relations || {};
    for (const t of rel.double_damage_from || []) {
      if (multipliers[t.name] !== undefined) multipliers[t.name] *= 2;
    }
    for (const t of rel.half_damage_from || []) {
      if (multipliers[t.name] !== undefined) multipliers[t.name] *= 0.5;
    }
    for (const t of rel.no_damage_from || []) {
      if (multipliers[t.name] !== undefined) multipliers[t.name] *= 0;
    }
  }

  const weak4x = [];
  const weak2x = [];
  const resistHalf = [];
  const resistQuarter = [];
  const immune = [];

  for (const [type, mult] of Object.entries(multipliers)) {
    if (mult === 0) immune.push(type);
    else if (mult === 4) weak4x.push(type);
    else if (mult === 2) weak2x.push(type);
    else if (mult === 0.5) resistHalf.push(type);
    else if (mult === 0.25) resistQuarter.push(type);
  }

  return { multipliers, weak4x, weak2x, resistHalf, resistQuarter, immune };
}

/**
 * Compute combined team defensive coverage across up to 6 Pokémon.
 */
export async function computeTeamCoverage(teamList = []) {
  const coverage = Object.fromEntries(
    ALL_TYPES.map(t => [t, { weak: 0, resist: 0, immune: 0 }])
  );

  await Promise.all(
    teamList.map(async member => {
      const { multipliers } = await computeDefensiveMatchups(member.types || []);
      for (const [type, mult] of Object.entries(multipliers)) {
        if (mult === 0) coverage[type].immune += 1;
        else if (mult >= 2) coverage[type].weak += 1;
        else if (mult <= 0.5) coverage[type].resist += 1;
      }
    })
  );

  return coverage;
}
