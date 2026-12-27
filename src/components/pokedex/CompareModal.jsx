import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchPokemon } from '../../lib/pokeapi';
import { getTypeTheme, STAT_LABELS } from '../../data/types';
import CurvedInput from '../ui/CurvedInput';
import LatticeLoader from '../ui/LatticeLoader';
import TypeBadge from './TypeBadge';

export default function CompareModal({ isOpen, onClose, initialPokemon }) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  const [left, setLeft] = useState(initialPokemon || null);
  const [right, setRight] = useState(null);
  const [leftQuery, setLeftQuery] = useState('');
  const [rightQuery, setRightQuery] = useState('');
  const [loadingSide, setLoadingSide] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      if (initialPokemon && !left) setLeft(initialPokemon);
    } else if (rendered) {
      setClosing(true);
      const t = setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 220);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isOpen, rendered, initialPokemon, left]);

  if (!rendered) return null;

  const handleLoad = async (side, query) => {
    const clean = String(query || '').trim();
    if (!clean) return;
    setError('');
    setLoadingSide(side);
    try {
      const data = await fetchPokemon(clean);
      if (side === 'left') setLeft(data);
      else setRight(data);
    } catch (err) {
      setError(err.message || 'Pokémon not found.');
    } finally {
      setLoadingSide(null);
    }
  };

  const leftTheme = getTypeTheme(left?.primaryType);
  const rightTheme = getTypeTheme(right?.primaryType);
  const bstDiff = left && right ? left.bst - right.bst : 0;

  return (
    <div
      className={`pk-backdrop${closing ? ' is-closing' : ''}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        background: 'rgba(20, 16, 30, 0.65)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className={`pk-modal${closing ? ' is-closing' : ''}`}
        style={{
          width: '100%',
          maxWidth: '880px',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '24px',
          background: 'rgba(30, 26, 44, 0.94)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          padding: '24px',
          color: '#fff',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>
            Pokémon Compare
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close compare modal"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: '#fff',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bars */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          <CurvedInput
            value={leftQuery}
            onChange={setLeftQuery}
            onSubmit={val => handleLoad('left', val)}
            placeholder="First Pokémon (e.g. pikachu)"
            buttonText="Load"
            type="text"
            bend={0}
            width="100%"
            height={52}
            showIcon={false}
            buttonColor={leftTheme.accent}
          />
          <CurvedInput
            value={rightQuery}
            onChange={setRightQuery}
            onSubmit={val => handleLoad('right', val)}
            placeholder="Second Pokémon (e.g. charizard)"
            buttonText="Load"
            type="text"
            bend={0}
            width="100%"
            height={52}
            showIcon={false}
            buttonColor={rightTheme.accent}
          />
        </div>

        {loadingSide && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <LatticeLoader status="working" label={`Loading ${loadingSide}`} />
          </div>
        )}

        {error && (
          <div
            style={{
              textAlign: 'center',
              color: '#fca5a5',
              fontSize: '13px',
              marginBottom: '14px',
            }}
          >
            {error}
          </div>
        )}

        {/* Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          {[
            { data: left, theme: leftTheme, label: 'Slot 1' },
            { data: right, theme: rightTheme, label: 'Slot 2' },
          ].map(({ data, theme, label }, i) => (
            <div
              key={i}
              style={{
                borderRadius: '18px',
                padding: '16px',
                background: data
                  ? `linear-gradient(145deg, ${theme.accent}33, rgba(255,255,255,0.06))`
                  : 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                minHeight: '200px',
                justifyContent: 'center',
              }}
            >
              {data ? (
                <>
                  <img
                    src={data.artwork}
                    alt={data.name}
                    style={{ width: '110px', height: '110px', objectFit: 'contain' }}
                  />
                  <div style={{ fontSize: '12px', opacity: 0.7 }}>
                    #{String(data.id).padStart(3, '0')}
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
                    {data.name}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {data.types.map(t => (
                      <TypeBadge key={t} type={t} size="sm" />
                    ))}
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600 }}>
                    BST: {data.bst}
                  </div>
                </>
              ) : (
                <div style={{ opacity: 0.5, fontSize: '14px' }}>
                  Search above to fill {label}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Stat Bars */}
        {left && right && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: 600,
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.08)',
              }}
            >
              {bstDiff === 0
                ? 'Exact Base Stat Tie!'
                : bstDiff > 0
                ? `${left.name} leads by +${bstDiff} BST`
                : `${right.name} leads by +${Math.abs(bstDiff)} BST`}
            </div>

            {left.stats.map((ls, idx) => {
              const rs = right.stats[idx] || { value: 0 };
              const maxStat = 255;
              const lp = Math.min(100, (ls.value / maxStat) * 100);
              const rp = Math.min(100, (rs.value / maxStat) * 100);

              return (
                <div
                  key={ls.key}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '44px 1fr 56px 1fr 44px',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ textAlign: 'right', fontWeight: 600 }}>{ls.value}</span>
                  <div
                    style={{
                      height: '8px',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.1)',
                      overflow: 'hidden',
                      display: 'flex',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <div
                      style={{
                        width: `${lp}%`,
                        backgroundColor: leftTheme.accent,
                        borderRadius: '999px',
                        transition: 'width 0.45s ease',
                      }}
                    />
                  </div>
                  <span
                    style={{
                      textAlign: 'center',
                      fontWeight: 700,
                      opacity: 0.8,
                      fontSize: '11px',
                    }}
                  >
                    {STAT_LABELS[ls.key] || ls.key}
                  </span>
                  <div
                    style={{
                      height: '8px',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.1)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${rp}%`,
                        backgroundColor: rightTheme.accent,
                        borderRadius: '999px',
                        transition: 'width 0.45s ease',
                      }}
                    />
                  </div>
                  <span style={{ textAlign: 'left', fontWeight: 600 }}>{rs.value}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
