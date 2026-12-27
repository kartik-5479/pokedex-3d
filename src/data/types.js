export const TYPE_THEMES = {
  normal: {
    name: 'Normal',
    pastel: '#D6D2C4',
    accent: '#8A8570',
    glow: '#F1EFE8',
    badgeText: '#FFFFFF',
  },
  fire: {
    name: 'Fire',
    pastel: '#F5B59A',
    accent: '#E25822',
    glow: '#FFD2BD',
    badgeText: '#FFFFFF',
  },
  water: {
    name: 'Water',
    pastel: '#9ECAE8',
    accent: '#2B7FD9',
    glow: '#CFE7FA',
    badgeText: '#FFFFFF',
  },
  electric: {
    name: 'Electric',
    pastel: '#F3DA8A',
    accent: '#D99B00',
    glow: '#FFF2BA',
    badgeText: '#FFFFFF',
  },
  grass: {
    name: 'Grass',
    pastel: '#B4D58A',
    accent: '#4C9A2A',
    glow: '#DCF0C2',
    badgeText: '#FFFFFF',
  },
  ice: {
    name: 'Ice',
    pastel: '#B3E5E8',
    accent: '#2CA6B0',
    glow: '#DCF6F8',
    badgeText: '#FFFFFF',
  },
  fighting: {
    name: 'Fighting',
    pastel: '#E4A8A0',
    accent: '#B5382A',
    glow: '#F5D0CB',
    badgeText: '#FFFFFF',
  },
  poison: {
    name: 'Poison',
    pastel: '#CBB0DC',
    accent: '#8E44AD',
    glow: '#E6D6F0',
    badgeText: '#FFFFFF',
  },
  ground: {
    name: 'Ground',
    pastel: '#E5CFA3',
    accent: '#B07D2E',
    glow: '#F5E9CE',
    badgeText: '#FFFFFF',
  },
  flying: {
    name: 'Flying',
    pastel: '#BCCEF2',
    accent: '#587AD9',
    glow: '#DFE8FA',
    badgeText: '#FFFFFF',
  },
  psychic: {
    name: 'Psychic',
    pastel: '#F2AFC0',
    accent: '#D9437A',
    glow: '#FBD7E0',
    badgeText: '#FFFFFF',
  },
  bug: {
    name: 'Bug',
    pastel: '#C9D98A',
    accent: '#6F8F1D',
    glow: '#E5EEC2',
    badgeText: '#FFFFFF',
  },
  rock: {
    name: 'Rock',
    pastel: '#D9CBA8',
    accent: '#8E7948',
    glow: '#EDE5D0',
    badgeText: '#FFFFFF',
  },
  ghost: {
    name: 'Ghost',
    pastel: '#C2B0DC',
    accent: '#62429C',
    glow: '#E1D6F0',
    badgeText: '#FFFFFF',
  },
  dragon: {
    name: 'Dragon',
    pastel: '#B5B8F0',
    accent: '#4A43C6',
    glow: '#D9DBFA',
    badgeText: '#FFFFFF',
  },
  dark: {
    name: 'Dark',
    pastel: '#B5ABA6',
    accent: '#4A3F3A',
    glow: '#DCD4D0',
    badgeText: '#FFFFFF',
  },
  steel: {
    name: 'Steel',
    pastel: '#C7CFD9',
    accent: '#5E6E82',
    glow: '#E3E8EE',
    badgeText: '#FFFFFF',
  },
  fairy: {
    name: 'Fairy',
    pastel: '#F4C2D7',
    accent: '#D46A9A',
    glow: '#FBE0EB',
    badgeText: '#FFFFFF',
  },
};

export const ALL_TYPES = Object.keys(TYPE_THEMES);

export function getTypeTheme(typeName) {
  const key = String(typeName || 'normal').toLowerCase();
  return TYPE_THEMES[key] || TYPE_THEMES.normal;
}

/**
 * Default featured Pokémon for the initial Blendy-style hero slider.
 * Optional `modelUrl` can point to a .glb file placed in /public/models/.
 */
export const FEATURED_POKEMON = [
  { id: 25, name: 'pikachu', modelUrl: null },
  { id: 6, name: 'charizard', modelUrl: null },
  { id: 9, name: 'blastoise', modelUrl: null },
  { id: 3, name: 'venusaur', modelUrl: null },
  { id: 94, name: 'gengar', modelUrl: null },
];


export const MODEL_URLS = Object.fromEntries(
  FEATURED_POKEMON.filter(p => p.modelUrl).map(p => [p.id, p.modelUrl])
);


export const STAT_LABELS = {
  hp: 'HP',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'SP.A',
  'special-defense': 'SP.D',
  speed: 'SPD',
};
