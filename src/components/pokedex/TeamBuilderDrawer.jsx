import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { computeTeamCoverage } from '../../lib/pokeapi';
import { getTypeTheme } from '../../data/types';
import TypeBadge from './TypeBadge';

export default function TeamBuilderDrawer({
  isOpen,
  onClose,
  team = [],
  onRemove,
  onSelectPokemon,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [weakSummary, setWeakSummary] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
    } else if (rendered) {
      setClosing(true);
      const t = setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 240);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isOpen, rendered]);

  useEffect(() => {
    let alive = true;
    if (!team.length) {
      setWeakSummary([]);
      return undefined;
    }

    computeTeamCoverage(team).then(coverage => {
      if (!alive) return;
      const topWeak = Object.entries(coverage)
        .filter(([, counts]) => counts.weak >= 2)
        .sort((a, b) => b[1].weak - a[1].weak)
        .slice(0, 6);
      setWeakSummary(topWeak);
    });

    return () => {
      alive = false;
    };
  }, [team]);

  if (!rendered) return null;

  return (
    <div
      className={`pk-backdrop${closing ? ' is-closing' : ''}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 115,
        background: 'rgba(20, 16, 30, 0.55)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <aside
        className={`pk-drawer${closing ? ' is-closing' : ''}`}
        style={{
          width: '100%',
          maxWidth: '400px',
          height: '100%',
          background: 'rgba(28, 24, 42, 0.96)',
          borderLeft: '1px solid rgba(255, 255, 255, 0.14)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          color: '#fff',
          overflowY: 'auto',
          boxShadow: '-16px 0 48px rgba(0,0,0,0.4)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
              My Team ({team.length}/6)
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', opacity: 0.7 }}>
              Saved automatically in localStorage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close team drawer"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: '#fff',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Team Slots */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {team.length === 0 ? (
            <div
              style={{
                padding: '28px 16px',
                borderRadius: '16px',
                border: '1px dashed rgba(255,255,255,0.2)',
                textAlign: 'center',
                fontSize: '13px',
                opacity: 0.7,
              }}
            >
              No Pokémon in your squad yet. Click <strong>VIEW STATS</strong> on any slide to add up to 6.
            </div>
          ) : (
            team.map(member => {
              const theme = getTypeTheme(member.primaryType);
              return (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '16px',
                    background: `linear-gradient(135deg, ${theme.accent}33, rgba(255,255,255,0.06))`,
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPokemon?.(member);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <img
                      src={member.sprite || member.artwork}
                      alt={member.name}
                      style={{ width: '52px', height: '52px', objectFit: 'contain' }}
                    />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>{member.name}</div>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        {member.types.map(t => (
                          <TypeBadge key={t} type={t} size="sm" />
                        ))}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemove?.(member.id)}
                    aria-label={`Remove ${member.name}`}
                    style={{
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: 'none',
                      borderRadius: '10px',
                      width: '32px',
                      height: '32px',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#fca5a5',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Coverage Summary */}
        {team.length > 0 && (
          <div
            style={{
              marginTop: 'auto',
              padding: '14px',
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
                opacity: 0.85,
              }}
            >
              Shared Team Weaknesses (2+ members)
            </div>
            {weakSummary.length === 0 ? (
              <div style={{ fontSize: '12px', color: '#86efac' }}>
                Solid coverage! No type hits 2+ team members super-effectively.
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {weakSummary.map(([type, counts]) => (
                  <TypeBadge key={type} type={type} multiplier={counts.weak} size="sm" />
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
