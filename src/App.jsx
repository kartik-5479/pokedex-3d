import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Check,
  Volume2,
  X,
  Scale,
  Shuffle,
  Sparkles,
  Grid,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { ALL_TYPES, FEATURED_POKEMON, getTypeTheme, STAT_LABELS } from './data/types';
import {
  fetchPokemon,
  fetchEvolutionChain,
  fetchPokemonPage,
  fetchAllPokemonNames,
  fetchAbilityDetails,
} from './lib/pokeapi';

import PokedexSlider from './components/slider/PokedexSlider';
import BubbleMenu from './components/ui/BubbleMenu';
import CurvedInput from './components/ui/CurvedInput';
import FoldSend from './components/ui/FoldSend';
import LatticeLoader from './components/ui/LatticeLoader';
import ClickSpark from './components/ui/ClickSpark';

import TypeBadge from './components/pokedex/TypeBadge';
import TypeMatchupGrid from './components/pokedex/TypeMatchupGrid';
import CompareModal from './components/pokedex/CompareModal';
import TeamBuilderDrawer from './components/pokedex/TeamBuilderDrawer';

const TEAM_STORAGE_KEY = 'pokedex_3d_team_v1';

const PokeballLogo = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      fontFamily: "'Baloo 2', system-ui, sans-serif",
      fontWeight: 800,
      fontSize: '20px',
      color: '#111827',
      letterSpacing: '-0.02em',
    }}
  >
    <svg width="24" height="24" viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="56" fill="#fff" stroke="#111827" strokeWidth="10" />
      <path d="M8 64h112" stroke="#111827" strokeWidth="10" />
      <path d="M12 59a52 52 0 0 1 104 0H12z" fill="#ef4444" />
      <circle cx="64" cy="64" r="18" fill="#fff" stroke="#111827" strokeWidth="10" />
    </svg>
    <span>PokéDex</span>
  </span>
);

function getQueryPokemon() {
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get('p');
    return val ? val.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [pokemonList, setPokemonList] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [initError, setInitError] = useState('');

  // Track narrow phone viewport so top action pills never collide
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  // Toggle between animated Showdown sprites and high-res official artwork
  const [useAnimated, setUseAnimated] = useState(false);

  // Search state + cached 1025-name autocomplete index
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [pokemonIndex, setPokemonIndex] = useState([]);

  // Stats Drawer + smooth close + cry mode ('latest' | 'legacy') state
  const [statsPokemon, setStatsPokemon] = useState(null);
  const [isStatsClosing, setIsStatsClosing] = useState(false);
  const [cryMode, setCryMode] = useState('latest');
  const [evoChain, setEvoChain] = useState([]);
  const [loadingEvo, setLoadingEvo] = useState(false);
  const [abilityDetails, setAbilityDetails] = useState({});
  const [loadingAbilities, setLoadingAbilities] = useState(false);
  const [isShiny, setIsShiny] = useState(false);

  // Compare & Team modals
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);

  // Search overlay + smooth close state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchClosing, setIsSearchClosing] = useState(false);

  // Browse All modal + type filter + smooth close state
  const [isBrowseOpen, setIsBrowseOpen] = useState(false);
  const [isBrowseClosing, setIsBrowseClosing] = useState(false);
  const [browseType, setBrowseType] = useState('all');
  const [browseOffset, setBrowseOffset] = useState(0);
  const [browseData, setBrowseData] = useState({
    items: [],
    total: 1025,
    hasNext: true,
    hasPrev: false,
  });
  const [loadingBrowse, setLoadingBrowse] = useState(false);

  // Random loading state
  const [loadingRandom, setLoadingRandom] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 640);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Reset cryMode to 'latest' whenever a new Pokémon is opened in the stats drawer
  useEffect(() => {
    if (statsPokemon) {
      setCryMode('latest');
    }
  }, [statsPokemon?.id]);

  // Close helpers with exit animations
  const closeStats = useCallback(() => {
    setIsStatsClosing(true);
    setTimeout(() => {
      setStatsPokemon(null);
      setIsStatsClosing(false);
    }, 240);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchClosing(true);
    setTimeout(() => {
      setIsSearchOpen(false);
      setIsSearchClosing(false);
    }, 220);
  }, []);

  const closeBrowse = useCallback(() => {
    setIsBrowseClosing(true);
    setTimeout(() => {
      setIsBrowseOpen(false);
      setIsBrowseClosing(false);
    }, 220);
  }, []);

  // Team saved to localStorage
  const [team, setTeam] = useState(() => {
    try {
      const saved = localStorage.getItem(TEAM_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
    } catch {
      /* ignore storage errors */
    }
  }, [team]);

  // Initial load of featured Pokémon + honor ?p=<name|id> URL query param
  useEffect(() => {
    let alive = true;
    setLoadingInitial(true);
    setInitError('');

    const urlTarget = getQueryPokemon();

    Promise.all(FEATURED_POKEMON.map(p => fetchPokemon(p.name)))
      .then(async results => {
        if (!alive) return;

        let initialList = results;
        let initialIdx = 0;

        if (urlTarget) {
          const matchIdx = results.findIndex(
            p => p.slug === urlTarget || String(p.id) === urlTarget
          );
          if (matchIdx !== -1) {
            initialIdx = matchIdx;
          } else {
            try {
              const targetPokemon = await fetchPokemon(urlTarget);
              if (!alive) return;
              const existingAfterFetch = results.findIndex(
                p => p.id === targetPokemon.id
              );
              if (existingAfterFetch !== -1) {
                initialIdx = existingAfterFetch;
              } else {
                initialList = [...results, targetPokemon];
                initialIdx = initialList.length - 1;
              }
            } catch {
              initialIdx = 0;
            }
          }
        }

        setPokemonList(initialList);
        setActiveIndex(initialIdx);
        setLoadingInitial(false);
      })
      .catch(err => {
        if (!alive) return;
        setInitError(err.message || 'Failed to load PokéAPI data.');
        setLoadingInitial(false);
      });

    fetchAllPokemonNames()
      .then(index => {
        if (alive) setPokemonIndex(index);
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  // Preload all artwork & animated sprites so slide transitions never flicker
  useEffect(() => {
    pokemonList.forEach(p => {
      if (p.artwork) {
        const img = new Image();
        img.src = p.artwork;
      }
      if (p.animatedSprite) {
        const anim = new Image();
        anim.src = p.animatedSprite;
      }
    });
  }, [pokemonList]);

  // Load evolution chain & ability descriptions whenever stats drawer opens
  useEffect(() => {
    let alive = true;
    if (!statsPokemon) {
      setEvoChain([]);
      setAbilityDetails({});
      return undefined;
    }

    if (statsPokemon.evolutionChainUrl) {
      setLoadingEvo(true);
      fetchEvolutionChain(statsPokemon.evolutionChainUrl)
        .then(chain => {
          if (alive) setEvoChain(chain);
        })
        .finally(() => {
          if (alive) setLoadingEvo(false);
        });
    } else {
      setEvoChain([]);
    }

    if (statsPokemon.abilities?.length) {
      setLoadingAbilities(true);
      Promise.all(
        statsPokemon.abilities.map(a => fetchAbilityDetails(a.slug || a.name.toLowerCase()))
      )
        .then(results => {
          if (!alive) return;
          const map = {};
          results.forEach(item => {
            map[item.slug] = item;
          });
          setAbilityDetails(map);
        })
        .finally(() => {
          if (alive) setLoadingAbilities(false);
        });
    } else {
      setAbilityDetails({});
    }

    return () => {
      alive = false;
    };
  }, [statsPokemon]);

  // Load browse page whenever modal opens, type filter changes, or offset changes
  useEffect(() => {
    let alive = true;
    if (!isBrowseOpen) return undefined;

    setLoadingBrowse(true);
    fetchPokemonPage(24, browseOffset, browseType)
      .then(data => {
        if (alive) setBrowseData(data);
      })
      .finally(() => {
        if (alive) setLoadingBrowse(false);
      });

    return () => {
      alive = false;
    };
  }, [isBrowseOpen, browseOffset, browseType]);

  // Instant autocomplete matches (top 6)
  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !pokemonIndex.length) return [];
    const startsWith = [];
    const includes = [];

    for (const entry of pokemonIndex) {
      const idStr = String(entry.id);
      if (entry.slug.startsWith(q) || entry.name.toLowerCase().startsWith(q) || idStr === q) {
        startsWith.push(entry);
      } else if (entry.slug.includes(q) || entry.name.toLowerCase().includes(q) || idStr.includes(q)) {
        includes.push(entry);
      }
      if (startsWith.length >= 6) break;
    }

    return [...startsWith, ...includes].slice(0, 6);
  }, [searchQuery, pokemonIndex]);

  const activePokemon = pokemonList[activeIndex] || null;
  const activeTheme = useMemo(
    () => getTypeTheme(activePokemon?.primaryType),
    [activePokemon?.primaryType]
  );

  useEffect(() => {
    if (activeTheme?.pastel) {
      document.body.style.backgroundColor = activeTheme.pastel;
    }
  }, [activeTheme]);

  useEffect(() => {
    if (!activePokemon?.slug || loadingInitial) return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('p') !== activePokemon.slug) {
        url.searchParams.set('p', activePokemon.slug);
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      /* ignore history errors */
    }
  }, [activePokemon?.slug, loadingInitial]);

  const openPokemonInSlider = useCallback(async nameOrId => {
    const found = await fetchPokemon(nameOrId);
    setPokemonList(prev => {
      const existingIdx = prev.findIndex(p => p.id === found.id);
      if (existingIdx !== -1) {
        setActiveIndex(existingIdx);
        return prev;
      }
      const next = [...prev, found];
      setActiveIndex(next.length - 1);
      return next;
    });
    return found;
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const target = getQueryPokemon();
      if (!target) return;
      openPokemonInSlider(target).catch(() => {});
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [openPokemonInSlider]);

  const handleSearch = useCallback(
    async rawQuery => {
      const query = String(rawQuery ?? searchQuery).trim().toLowerCase();
      if (!query) throw new Error('Enter a Pokémon name or ID');
      setSearchError('');
      await openPokemonInSlider(query);
      setSearchQuery('');
      closeSearch();
    },
    [searchQuery, openPokemonInSlider, closeSearch]
  );

  const handleRandom = useCallback(async () => {
    if (loadingRandom) return;
    setLoadingRandom(true);
    try {
      const randId = Math.floor(Math.random() * 1025) + 1;
      await openPokemonInSlider(randId);
    } finally {
      setLoadingRandom(false);
    }
  }, [loadingRandom, openPokemonInSlider]);

  const toggleTeamMember = useCallback(pokemon => {
    setTeam(prev => {
      const exists = prev.some(m => m.id === pokemon.id);
      if (exists) return prev.filter(m => m.id !== pokemon.id);
      if (prev.length >= 6) return prev;
      return [...prev, pokemon];
    });
  }, []);

  const isInTeam = statsPokemon ? team.some(m => m.id === statsPokemon.id) : false;

  const selectedCryUrl = statsPokemon
    ? cryMode === 'legacy' && statsPokemon.cryLegacy
      ? statsPokemon.cryLegacy
      : statsPokemon.cryLatest || statsPokemon.cryLegacy || statsPokemon.cry
    : null;

  const playCry = cryUrl => {
    if (!cryUrl) return;
    const audio = new Audio(cryUrl);
    audio.volume = 0.45;
    audio.play().catch(() => {});
  };

  const handleSelectFromTeam = member => {
    const idx = pokemonList.findIndex(p => p.id === member.id);
    if (idx !== -1) {
      setActiveIndex(idx);
    } else {
      setPokemonList(prev => {
        const next = [...prev, member];
        setActiveIndex(next.length - 1);
        return next;
      });
    }
  };

  const menuItems = useMemo(
    () => [
      {
        label: 'browse',
        href: '#browse',
        ariaLabel: 'Browse all Pokémon',
        rotation: -6,
        hoverStyles: { bgColor: '#3b82f6', textColor: '#ffffff' },
      },
      {
        label: 'search',
        href: '#search',
        ariaLabel: 'Search Pokémon',
        rotation: 6,
        hoverStyles: { bgColor: '#10b981', textColor: '#ffffff' },
      },
      {
        label: 'compare',
        href: '#compare',
        ariaLabel: 'Compare Pokémon',
        rotation: -5,
        hoverStyles: { bgColor: '#ef4444', textColor: '#ffffff' },
      },
      {
        label: `team (${team.length})`,
        href: '#team',
        ariaLabel: 'Open team builder',
        rotation: 6,
        hoverStyles: { bgColor: '#f59e0b', textColor: '#ffffff' },
      },
    ],
    [team.length]
  );

  useEffect(() => {
    const onHashClick = e => {
      const link = e.target.closest('.pill-link');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();

      if (href === '#browse') {
        setIsBrowseClosing(false);
        setIsBrowseOpen(true);
      } else if (href === '#search') {
        setIsSearchClosing(false);
        setIsSearchOpen(true);
      } else if (href === '#compare') {
        setIsCompareOpen(true);
      } else if (href === '#team') {
        setIsTeamOpen(true);
      }

      const btn = document.querySelector('.bubble-menu .menu-btn.open');
      btn?.click();
    };

    document.addEventListener('click', onHashClick);
    return () => document.removeEventListener('click', onHashClick);
  }, []);

  const renderCenter = useCallback(
    pokemon => (
      <img
        key={pokemon.id}
        src={useAnimated ? pokemon.animatedSprite : pokemon.artwork}
        alt={pokemon.name}
        className="pk-artwork"
        loading="eager"
        decoding="sync"
        style={{
          imageRendering: useAnimated ? 'pixelated' : 'auto',
          maxHeight: useAnimated ? '68%' : '100%',
        }}
        draggable={false}
      />
    ),
    [useAnimated]
  );

  if (loadingInitial) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          background: '#F3DA8A',
          color: '#1f2937',
        }}
      >
        <LatticeLoader
          status="working"
          label="Loading Pokédex"
          doneLabel="Ready in"
          pattern="orbit"
          grid={3}
          cellSize={8}
          gap={4}
          fontSize={16}
          glow
        />
      </div>
    );
  }

  if (initError) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          background: '#1B1722',
          color: '#fca5a5',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 8px' }}>Could not load Pokémon</h2>
          <p style={{ margin: 0, opacity: 0.8 }}>{initError}</p>
        </div>
      </div>
    );
  }

  const isAnyOverlayOpen =
    Boolean(statsPokemon) || isCompareOpen || isTeamOpen || isSearchOpen || isBrowseOpen;

  const pillBtnStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: isMobile ? '4px' : '6px',
    padding: isMobile ? '6px 9px' : '8px 12px',
    borderRadius: '999px',
    border: '1px solid rgba(255,255,255,0.45)',
    background: 'rgba(255,255,255,0.88)',
    color: '#111827',
    fontSize: isMobile ? '11px' : '12px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
    whiteSpace: 'nowrap',
  };

  return (
    <ClickSpark
      sparkColor={[activeTheme.accent, '#ffffff', '#facc15']}
      shape="star"
      sparkCount={9}
      sparkSize={14}
      sparkRadius={36}
      duration={450}
      glow={0.4}
      ring
    >
      {/* Fixed Navigation */}
      <BubbleMenu
        logo={<PokeballLogo />}
        items={menuItems}
        useFixedPosition
        menuBg="#ffffff"
        menuContentColor="#111827"
      />

      {/* Centered Small Top Header */}
      <div
        style={{
          position: 'fixed',
          top: isMobile ? '8.2em' : '2.35em',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 98,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
          fontSize: isMobile ? '10.5px' : '12px',
          fontWeight: 700,
          letterSpacing: isMobile ? '0.12em' : '0.18em',
          textTransform: 'uppercase',
          color: 'rgba(255, 255, 255, 0.92)',
          textShadow: '0 2px 12px rgba(17, 24, 39, 0.16)',
        }}
      >
        Dive into your childhood
      </div>

      {/* Quick Action Pills (Animated toggle + Random + Browse) */}
      <div
        style={{
          position: 'fixed',
          top: isMobile ? '5.3em' : '2.1em',
          right: isMobile ? '1.1em' : '5.5em',
          zIndex: 99,
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? '6px' : '8px',
          maxWidth: isMobile ? 'calc(100vw - 2.2em)' : 'auto',
          justifyContent: isMobile ? 'flex-end' : 'flex-start',
        }}
      >
        <button
          type="button"
          onClick={() => setUseAnimated(v => !v)}
          title="Toggle Animated Sprite vs Official Artwork"
          style={{
            ...pillBtnStyle,
            background: useAnimated ? '#111827' : 'rgba(255,255,255,0.88)',
            color: useAnimated ? '#ffffff' : '#111827',
          }}
        >
          <Sparkles size={isMobile ? 12 : 14} />
          <span>{useAnimated ? 'Anim' : 'Art'}</span>
        </button>

        <button
          type="button"
          onClick={handleRandom}
          disabled={loadingRandom}
          title="Load a random Pokémon"
          style={{
            ...pillBtnStyle,
            cursor: loadingRandom ? 'wait' : 'pointer',
          }}
        >
          <Shuffle size={isMobile ? 12 : 14} />
          <span>{loadingRandom ? '...' : 'Random'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsBrowseClosing(false);
            setIsBrowseOpen(true);
          }}
          title="Browse all Pokémon"
          style={pillBtnStyle}
        >
          <Grid size={isMobile ? 12 : 14} />
          <span>Browse</span>
        </button>
      </div>

      {/* Blendy-Style Full-Viewport Hero Slider */}
      <PokedexSlider
        items={pokemonList}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onViewStats={p => {
          setIsShiny(false);
          setIsStatsClosing(false);
          setStatsPokemon(p);
        }}
        renderCenter={renderCenter}
        autoplay={!isAnyOverlayOpen}
      />

      {/* Browse All Modal with Type Filter Chips */}
      {isBrowseOpen && (
        <div
          className={`pk-backdrop${isBrowseClosing ? ' is-closing' : ''}`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 112,
            background: 'rgba(18, 14, 28, 0.65)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={closeBrowse}
        >
          <div
            className={`pk-modal${isBrowseClosing ? ' is-closing' : ''}`}
            style={{
              width: '100%',
              maxWidth: '920px',
              maxHeight: '88vh',
              overflowY: 'auto',
              background: 'rgba(28, 24, 42, 0.96)',
              borderRadius: '24px',
              border: '1px solid rgba(255,255,255,0.16)',
              padding: '24px',
              color: '#fff',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
                  Browse All Pokémon
                </h2>
                <div style={{ fontSize: '12px', opacity: 0.65 }}>
                  Showing {browseData.total === 0 ? 0 : browseOffset + 1}–{Math.min(browseOffset + 24, browseData.total)} of {browseData.total}
                  {browseType !== 'all' ? ` · ${browseType.toUpperCase()} type` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={closeBrowse}
                aria-label="Close browse modal"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Type Filter Chips */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                marginBottom: '18px',
                paddingBottom: '14px',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setBrowseType('all');
                  setBrowseOffset(0);
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: browseType === 'all' ? '#ffffff' : 'rgba(255,255,255,0.08)',
                  color: browseType === 'all' ? '#111827' : '#ffffff',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                }}
              >
                All
              </button>
              {ALL_TYPES.map(t => {
                const theme = getTypeTheme(t);
                const selected = browseType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setBrowseType(t);
                      setBrowseOffset(0);
                    }}
                    style={{
                      padding: '5px 11px',
                      borderRadius: '999px',
                      border: selected
                        ? `1px solid ${theme.accent}`
                        : '1px solid rgba(255,255,255,0.16)',
                      background: selected ? theme.accent : 'rgba(255,255,255,0.07)',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      cursor: 'pointer',
                      opacity: selected ? 1 : 0.82,
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            {loadingBrowse ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
                <LatticeLoader status="working" label="Loading Pokémon" />
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                  gap: '12px',
                }}
              >
                {browseData.items.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={async () => {
                      await openPokemonInSlider(item.id);
                      closeBrowse();
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '12px 8px',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={item.artwork}
                      alt={item.name}
                      style={{ width: '72px', height: '72px', objectFit: 'contain' }}
                      loading="lazy"
                    />
                    <span style={{ fontSize: '10px', opacity: 0.6, marginTop: '4px' }}>
                      #{String(item.id).padStart(3, '0')}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{item.name}</span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <button
                type="button"
                disabled={!browseData.hasPrev || loadingBrowse}
                onClick={() => setBrowseOffset(o => Math.max(0, o - 24))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  cursor: browseData.hasPrev ? 'pointer' : 'not-allowed',
                  opacity: browseData.hasPrev ? 1 : 0.4,
                }}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button
                type="button"
                disabled={!browseData.hasNext || loadingBrowse}
                onClick={() => setBrowseOffset(o => o + 24)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  cursor: browseData.hasNext ? 'pointer' : 'not-allowed',
                  opacity: browseData.hasNext ? 1 : 0.4,
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay (CurvedInput + Live Autocomplete + FoldSend) */}
      {isSearchOpen && (
        <div
          className={`pk-backdrop${isSearchClosing ? ' is-closing' : ''}`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            background: 'rgba(18, 14, 28, 0.65)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={closeSearch}
        >
          <div
            className={`pk-modal${isSearchClosing ? ' is-closing' : ''}`}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'rgba(28, 24, 42, 0.95)',
              borderRadius: '24px',
              border: '1px solid rgba(255,255,255,0.16)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              alignItems: 'center',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
                Search Any Pokémon
              </h3>
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <CurvedInput
              value={searchQuery}
              onChange={val => {
                setSearchQuery(val);
                if (searchError) setSearchError('');
              }}
              onSubmit={val => handleSearch(val).catch(err => setSearchError(err.message))}
              placeholder="Name or ID (e.g. cha, lucario, 150)..."
              type="text"
              bend={20}
              width="100%"
              height={58}
              showButton={false}
              showIcon={false}
              buttonColor={activeTheme.accent}
            />

            {/* Live Autocomplete Suggestions */}
            {searchSuggestions.length > 0 && (
              <div
                style={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '8px',
                }}
              >
                {searchSuggestions.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSearch(s.slug).catch(err => setSearchError(err.message))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '12px',
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={s.artwork}
                      alt={s.name}
                      style={{ width: '34px', height: '34px', objectFit: 'contain', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {s.name}
                      </div>
                      <div style={{ fontSize: '10px', opacity: 0.6 }}>
                        #{String(s.id).padStart(3, '0')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {searchError && (
              <div style={{ color: '#fca5a5', fontSize: '13px' }}>{searchError}</div>
            )}

            <FoldSend
              label="Search Pokédex"
              pendingLabel="Scanning"
              successLabel="Found"
              retryLabel="Try again"
              background={activeTheme.accent}
              color="#ffffff"
              width={186}
              height={48}
              onSend={() => handleSearch(searchQuery)}
              onError={err => setSearchError(err?.message || 'Pokémon not found.')}
            />
          </div>
        </div>
      )}

      {/* Stats, Abilities, Evolution Chain, Moves & Type Matchup Drawer */}
      {statsPokemon && (
        <div
          className={`pk-backdrop${isStatsClosing ? ' is-closing' : ''}`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 112,
            background: 'rgba(18, 14, 28, 0.55)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          onClick={closeStats}
        >
          <aside
            className={`pk-drawer${isStatsClosing ? ' is-closing' : ''}`}
            style={{
              width: '100%',
              maxWidth: '460px',
              height: '100%',
              overflowY: 'auto',
              background: 'rgba(26, 22, 38, 0.96)',
              borderLeft: '1px solid rgba(255,255,255,0.14)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              color: '#fff',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.65, letterSpacing: '0.12em' }}>
                  #{String(statsPokemon.id).padStart(3, '0')} · {statsPokemon.genus}
                </div>
                <h2 style={{ margin: 0, fontSize: '26px', fontWeight: 700 }}>
                  {statsPokemon.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeStats}
                aria-label="Close stats"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Artwork + Shiny toggle + Latest/Legacy Cry switcher */}
            <div
              style={{
                borderRadius: '20px',
                padding: '16px',
                background: `linear-gradient(145deg, ${getTypeTheme(statsPokemon.primaryType).pastel}44, rgba(255,255,255,0.06))`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <img
                src={
                  useAnimated
                    ? isShiny
                      ? statsPokemon.animatedShinySprite
                      : statsPokemon.animatedSprite
                    : isShiny
                    ? statsPokemon.shinyArtwork
                    : statsPokemon.artwork
                }
                alt={statsPokemon.name}
                style={{
                  width: '150px',
                  height: '150px',
                  objectFit: 'contain',
                  imageRendering: useAnimated ? 'pixelated' : 'auto',
                }}
              />
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {statsPokemon.types.map(t => (
                  <TypeBadge key={t} type={t} />
                ))}
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '4px',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsShiny(s => !s)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: '1px solid rgba(255,255,255,0.22)',
                    background: isShiny ? '#facc15' : 'rgba(255,255,255,0.1)',
                    color: isShiny ? '#111827' : '#fff',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {isShiny ? '✨ Shiny On' : 'Normal'}
                </button>

                {selectedCryUrl && (
                  <button
                    type="button"
                    onClick={() => playCry(selectedCryUrl)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: '1px solid rgba(255,255,255,0.22)',
                      background: 'rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={14} /> Cry ({cryMode === 'legacy' ? 'Legacy' : 'Latest'})
                  </button>
                )}

                {(statsPokemon.cryLatest || statsPokemon.cryLegacy) && (
                  <div
                    role="group"
                    aria-label="Cry version"
                    style={{
                      display: 'inline-flex',
                      borderRadius: '999px',
                      padding: '2px',
                      background: 'rgba(0, 0, 0, 0.28)',
                      border: '1px solid rgba(255,255,255,0.16)',
                    }}
                  >
                    <button
                      type="button"
                      disabled={!statsPokemon.cryLatest}
                      onClick={() => setCryMode('latest')}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '999px',
                        border: 'none',
                        background: cryMode === 'latest' ? 'rgba(255,255,255,0.24)' : 'transparent',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: statsPokemon.cryLatest ? 'pointer' : 'not-allowed',
                        opacity: statsPokemon.cryLatest ? 1 : 0.4,
                      }}
                    >
                      Latest
                    </button>
                    <button
                      type="button"
                      disabled={!statsPokemon.cryLegacy}
                      title={
                        statsPokemon.cryLegacy
                          ? 'Switch to classic/legacy cry'
                          : 'No legacy cry available for this Pokémon'
                      }
                      onClick={() => setCryMode('legacy')}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '999px',
                        border: 'none',
                        background: cryMode === 'legacy' ? 'rgba(255,255,255,0.24)' : 'transparent',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: statsPokemon.cryLegacy ? 'pointer' : 'not-allowed',
                        opacity: statsPokemon.cryLegacy ? 1 : 0.4,
                      }}
                    >
                      Legacy
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => toggleTeamMember(statsPokemon)}
                disabled={!isInTeam && team.length >= 6}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isInTeam ? '#10b981' : getTypeTheme(statsPokemon.primaryType).accent,
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: !isInTeam && team.length >= 6 ? 'not-allowed' : 'pointer',
                  opacity: !isInTeam && team.length >= 6 ? 0.5 : 1,
                }}
              >
                {isInTeam ? <Check size={16} /> : <Plus size={16} />}
                {isInTeam ? 'In Team' : team.length >= 6 ? 'Team Full' : 'Add to Team'}
              </button>

              <button
                type="button"
                onClick={() => {
                  closeStats();
                  setIsCompareOpen(true);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Scale size={16} /> Compare
              </button>
            </div>

            {statsPokemon.flavorText && (
              <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55, opacity: 0.85 }}>
                {statsPokemon.flavorText}
              </p>
            )}

            {/* Quick Measurements */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
              {[
                ['Height', `${statsPokemon.heightMeters} m`],
                ['Weight', `${statsPokemon.weightKg} kg`],
                ['BST', statsPokemon.bst],
              ].map(([label, val]) => (
                <div
                  key={label}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ fontSize: '10px', opacity: 0.65, textTransform: 'uppercase' }}>
                    {label}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px' }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Abilities with short descriptions */}
            {statsPokemon.abilities?.length > 0 && (
              <div>
                <h3 style={{ margin: '0 0 10px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                  Abilities
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {statsPokemon.abilities.map(ability => {
                    const key = ability.slug || ability.name.toLowerCase();
                    const detail = abilityDetails[key];
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          background: ability.isHidden
                            ? 'rgba(250, 204, 21, 0.1)'
                            : 'rgba(255, 255, 255, 0.06)',
                          border: ability.isHidden
                            ? '1px solid rgba(250, 204, 21, 0.32)'
                            : '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 700 }}>{ability.name}</span>
                          {ability.isHidden && (
                            <span
                              style={{
                                fontSize: '9px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.06em',
                                padding: '2px 7px',
                                borderRadius: '999px',
                                background: '#facc15',
                                color: '#111827',
                              }}
                            >
                              Hidden
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '11.5px', lineHeight: 1.45, opacity: 0.78 }}>
                          {loadingAbilities && !detail
                            ? 'Loading description...'
                            : detail?.description || 'Description unavailable.'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Evolution Chain */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                Evolution Chain
              </h3>
              {loadingEvo ? (
                <div style={{ fontSize: '12px', opacity: 0.7 }}>Loading evolutions...</div>
              ) : evoChain.length <= 1 ? (
                <div style={{ fontSize: '12px', opacity: 0.6 }}>Does not evolve.</div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  {evoChain.map((evo, idx) => (
                    <div key={evo.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {idx > 0 && <span style={{ opacity: 0.5, fontSize: '14px' }}>→</span>}
                      <button
                        type="button"
                        onClick={async () => {
                          const next = await openPokemonInSlider(evo.id);
                          setStatsPokemon(next);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: '12px',
                          border:
                            evo.id === statsPokemon.id
                              ? `1px solid ${getTypeTheme(statsPokemon.primaryType).accent}`
                              : '1px solid rgba(255,255,255,0.12)',
                          background:
                            evo.id === statsPokemon.id
                              ? `${getTypeTheme(statsPokemon.primaryType).accent}33`
                              : 'rgba(255,255,255,0.06)',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <img
                          src={evo.sprite}
                          alt={evo.name}
                          style={{ width: '48px', height: '48px', objectFit: 'contain' }}
                        />
                        <span style={{ fontSize: '11px', fontWeight: 600 }}>{evo.name}</span>
                        {evo.minLevel && (
                          <span style={{ fontSize: '9px', opacity: 0.6 }}>Lv. {evo.minLevel}</span>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Base Stats */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                Base Stats
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {statsPokemon.stats.map(s => (
                  <div
                    key={s.key}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '46px 36px 1fr',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '12px',
                    }}
                  >
                    <span style={{ opacity: 0.75, fontWeight: 600 }}>
                      {STAT_LABELS[s.key] || s.key}
                    </span>
                    <span style={{ fontWeight: 700 }}>{s.value}</span>
                    <div
                      style={{
                        height: '8px',
                        borderRadius: '999px',
                        background: 'rgba(255,255,255,0.12)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, (s.value / 255) * 100)}%`,
                          height: '100%',
                          borderRadius: '999px',
                          backgroundColor: getTypeTheme(statsPokemon.primaryType).accent,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Level-Up Moves */}
            {statsPokemon.moves?.length > 0 && (
              <div>
                <h3 style={{ margin: '0 0 10px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                  Level-Up Moves
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {statsPokemon.moves.map(move => (
                    <span
                      key={move.name}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    >
                      {move.name}{' '}
                      <span style={{ opacity: 0.6, fontWeight: 500 }}>Lv.{move.level}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Defensive Type Matchups */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                Type Matchups
              </h3>
              <TypeMatchupGrid types={statsPokemon.types} />
            </div>
          </aside>
        </div>
      )}

      {/* Compare Modal */}
      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        initialPokemon={activePokemon}
      />

      {/* Team Builder Drawer */}
      <TeamBuilderDrawer
        isOpen={isTeamOpen}
        onClose={() => setIsTeamOpen(false)}
        team={team}
        onRemove={id => setTeam(prev => prev.filter(m => m.id !== id))}
        onSelectPokemon={handleSelectFromTeam}
      />
    </ClickSpark>
  );
}
