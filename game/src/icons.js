// Inline SVG icons for the inventory strip, one per item: drawn, never fetched,
// so the strip reads at a glance in a shrunken screenshot.

const ICONS = {
  key: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><g fill="none" stroke="#ffd27a" stroke-width="4" stroke-linecap="round"><circle cx="15" cy="15" r="8"/><path d="M21 21 L38 38 M31 28 L37 34 M35 24 L41 30"/></g></svg>',
  oil: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><g fill="#c9a227" stroke="#8a6d3b" stroke-width="2"><rect x="10" y="18" width="24" height="20" rx="4"/><path d="M10 24 L4 20 L6 14" fill="none" stroke="#c9a227" stroke-width="3"/><rect x="30" y="12" width="8" height="7" rx="2"/></g></svg>',
  flint: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><g><path d="M12 34 L22 12 L34 20 L28 38 Z" fill="#8d99ae" stroke="#5a6478" stroke-width="2"/><path d="M30 14 L38 8 M32 22 L42 20 M30 30 L40 34" stroke="#ffd27a" stroke-width="3" stroke-linecap="round"/></g></svg>',
  cloth: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><g><rect x="10" y="12" width="28" height="24" rx="4" fill="#e8f1f8" stroke="#9db8cc" stroke-width="2"/><path d="M10 22 H38 M10 30 H38" stroke="#9db8cc" stroke-width="2"/></g></svg>',
  fish: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><g fill="#c8d4dc" stroke="#7a8a96" stroke-width="2"><path d="M8 24 Q20 10 32 24 Q20 38 8 24 Z"/><path d="M32 24 L42 16 L42 32 Z"/><circle cx="15" cy="22" r="2" fill="#20242e" stroke="none"/></g></svg>',
};

/** The inventory icon for `itemId`, as inline SVG markup. */
export function iconSvg(itemId) {
  return ICONS[itemId] ?? ICONS.key;
}
