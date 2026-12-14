import { BRAND } from '../config/brand';

/**
 * Text-only brand mark (monogram tile + product name). Replaces the old image logo.
 * size: 'sm' | 'md' | 'lg'   tone: 'auto' (uses theme vars) | 'light' (white text, for dark heroes)
 */
export default function BrandMark({ size = 'md', tone = 'auto', showTagline = true, tagline }) {
  const dims = { sm: 28, md: 36, lg: 48 }[size] || 36;
  const nameSize = { sm: 14, md: 16, lg: 22 }[size] || 16;
  const text = tone === 'light' ? '#F1F5F9' : 'var(--text-primary)';
  const sub = tone === 'light' ? '#94A3B8' : 'var(--text-secondary)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      <div aria-hidden="true" style={{
        width: dims, height: dims, borderRadius: Math.round(dims * 0.28), flexShrink: 0,
        background: '#4F46E5', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: Math.round(dims * 0.42), letterSpacing: '-0.02em',
      }}>{BRAND.shortName}</div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.2 }}>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: nameSize, color: text, whiteSpace: 'nowrap' }}>{BRAND.name}</span>
        {showTagline && <span style={{ fontSize: 11, color: sub }}>{tagline || BRAND.tagline}</span>}
      </div>
    </div>
  );
}
