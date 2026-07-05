export const PHONE_ICON_PATH =
  'M7 2h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z';
export const DESKTOP_ICON_PATH =
  'M3 4h14v9H3zM8 17h4M10 13v4';

// Raw SVG string for embedding inside Leaflet's divIcon HTML (not JSX).
export function deviceIconHtml(deviceType) {
  const isMobile = deviceType === 'mobile';
  const d = isMobile ? PHONE_ICON_PATH : DESKTOP_ICON_PATH;
  return `
    <svg width="10" height="10" viewBox="0 0 20 20" fill="none">
      <path d="${d}" stroke="#0F1226" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="${isMobile ? '#0F1226' : 'none'}"/>
    </svg>`;
}

export function DeviceIcon({ deviceType }) {
  const isMobile = deviceType === 'mobile';
  const d = isMobile ? PHONE_ICON_PATH : DESKTOP_ICON_PATH;
  return (
    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={isMobile ? 'currentColor' : 'none'}
      />
    </svg>
  );
}
