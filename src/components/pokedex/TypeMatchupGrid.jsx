import { useEffect, useState } from 'react';
import { computeDefensiveMatchups } from '../../lib/pokeapi';
import TypeBadge from './TypeBadge';

const GROUPS = [
  { key: 'weak4x', title: '4x Weak', mult: 4, color: '#ef4444' },
  { key: 'weak2x', title: '2x Weak', mult: 2, color: '#f97316' },
  { key: 'resistHalf', title: '0.5x Resist', mult: 0.5, color: '#22c55e' },
  { key: 'resistQuarter', title: '0.25x Resist', mult: 0.25, color: '#10b981' },
  { key: 'immune', title: '0x Immune', mult: 0, color: '#6366f1' },
];

export default function TypeMatchupGrid({ types = [] }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!types.length) return undefined;

    setLoading(true);
    computeDefensiveMatchups(types)
      .then(res => {
        if (alive) setData(res);
      })
      .catch(() => {
        if (alive) setData(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [types.join(',')]);

  if (loading) {
    return (
      <div style={{ fontSize: '13px', opacity: 0.8, padding: '8px 0' }}>
        Calculating type matchups...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {GROUPS.map(group => {
        const list = data[group.key] || [];
        if (!list.length) return null;

        return (
          <div
            key={group.key}
            style={{
              background: 'rgba(255, 255, 255, 0.14)',
              borderRadius: '14px',
              padding: '10px 12px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: group.color,
                }}
              />
              <span>{group.title}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {list.map(t => (
                <TypeBadge key={t} type={t} multiplier={group.mult} size="sm" />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
