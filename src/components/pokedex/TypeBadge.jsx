import { getTypeTheme } from '../../data/types';

export default function TypeBadge({ type, multiplier, size = 'md' }) {
  const theme = getTypeTheme(type);
  const isSmall = size === 'sm';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: isSmall ? '3px 10px' : '5px 14px',
        borderRadius: '999px',
        backgroundColor: theme.accent,
        color: theme.badgeText,
        fontSize: isSmall ? '11px' : '12px',
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.14)',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: isSmall ? '6px' : '7px',
          height: isSmall ? '6px' : '7px',
          borderRadius: '50%',
          backgroundColor: theme.glow,
          flexShrink: 0,
        }}
      />
      <span>{theme.name}</span>
      {multiplier !== undefined && (
        <span
          style={{
            marginLeft: '2px',
            padding: '1px 5px',
            borderRadius: '999px',
            backgroundColor: 'rgba(0, 0, 0, 0.22)',
            fontSize: '10px',
            fontWeight: 700,
          }}
        >
          {multiplier}x
        </span>
      )}
    </span>
  );
}
