import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTypeTheme } from '../../data/types';
import './PokedexSlider.css';

export default function PokedexSlider({
  items = [],
  activeIndex = 0,
  onChangeIndex,
  onViewStats,
  renderCenter,
  autoplay = true,
  intervalMs = 6000,
}) {
  const stageRef = useRef(null);
  const pointerStartX = useRef(null);

  const count = items.length;
  const safeIndex = count ? ((activeIndex % count) + count) % count : 0;
  const activeItem = items[safeIndex] || null;

  const goTo = useCallback(
    idx => {
      if (!count || !onChangeIndex) return;
      onChangeIndex(((idx % count) + count) % count);
    },
    [count, onChangeIndex]
  );

  const handleNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const handlePrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  // Responsive viewport scale variable (--u)
  useEffect(() => {
    const updateScale = () => {
      const el = stageRef.current;
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      const u = Math.min(w / 1440, h / 900);
      el.style.setProperty('--u', `${u}px`);
      el.style.setProperty('--n', `${u}px`);
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Keyboard arrows
  useEffect(() => {
    const onKeyDown = e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Autoplay
  useEffect(() => {
    if (!autoplay || count <= 1) return undefined;
    const id = setInterval(handleNext, intervalMs);
    return () => clearInterval(id);
  }, [autoplay, count, intervalMs, handleNext]);

  // Touch / drag swipe
  const onPointerDown = e => {
    pointerStartX.current = e.clientX;
  };

  const onPointerUp = e => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  if (!activeItem) return null;

  const activeTheme = getTypeTheme(activeItem.primaryType);

  return (
    <section
      ref={stageRef}
      className="pk-stage"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      aria-label="Pokémon showcase slider"
    >
      {/* Keep every slide mounted so nothing ever unmounts or flickers */}
      <div className="pk-slides-layer">
        {items.map((pokemon, idx) => {
          const isActive = idx === safeIndex;
          const isPrev =
            idx === (safeIndex - 1 + count) % count && count > 1;
          const theme = getTypeTheme(pokemon.primaryType);

          let positionClass = 'is-next';
          if (isActive) positionClass = 'is-active';
          else if (isPrev) positionClass = 'is-prev';

          return (
            <div
              key={pokemon.id}
              className={`pk-slide ${positionClass}`}
              style={{ '--slide-pastel': theme.pastel, '--slide-accent': theme.accent }}
              aria-hidden={!isActive}
            >
              {/* Soft background color layer that cross-fades cleanly */}
              <div className="pk-slide-bg" />

              {/* Decorative floating shapes */}
              <div className="pk-decor" aria-hidden="true">
                <span className="pk-orb pk-orb-1" />
                <span className="pk-orb pk-orb-2" />
                <span className="pk-orb pk-orb-3" />
                <span className="pk-cube pk-cube-1" />
                <span className="pk-cube pk-cube-2" />
                <span className="pk-ring" />
              </div>

              {/* Giant Pokédex number */}
              <div className="pk-dex-num">
                #{String(pokemon.id).padStart(3, '0')}
              </div>

              {/* Giant background name */}
              <h1 className="pk-bg-name">{pokemon.name.toUpperCase()}</h1>

              {/* Center artwork slot */}
              <div className="pk-center-slot">
                {renderCenter ? (
                  renderCenter(pokemon)
                ) : (
                  <img
                    src={pokemon.artwork}
                    alt={pokemon.name}
                    className="pk-artwork"
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Controls (fixed above slides so they never jump or blink) */}
      <div className="pk-bottom-bar">
        <div className="pk-tabs" role="tablist" aria-label="Featured Pokémon">
          {items.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={idx === safeIndex}
              className={`pk-tab${idx === safeIndex ? ' is-active' : ''}`}
              onClick={() => goTo(idx)}
            >
              {p.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="pk-view-stats-btn"
          onClick={() => onViewStats?.(activeItem)}
          style={{ '--btn-accent': activeTheme.accent }}
        >
          VIEW STATS
        </button>
      </div>

      {/* Side Arrow Navigation */}
      {count > 1 && (
        <>
          <button
            type="button"
            className="pk-arrow pk-arrow-left"
            onClick={handlePrev}
            aria-label="Previous Pokémon"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="pk-arrow pk-arrow-right"
            onClick={handleNext}
            aria-label="Next Pokémon"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </section>
  );
}
