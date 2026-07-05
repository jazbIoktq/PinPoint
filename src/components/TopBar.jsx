import React from 'react';

export default function TopBar({ count, onToggleDrawer, onOpenSettings, locationError, photoURL }) {
  return (
    <header className="top-bar">
      <button className="drawer-toggle" onClick={onToggleDrawer} aria-label="Toggle friends list">
        <span />
        <span />
        <span />
      </button>

      <div className="brand-mini">
        <span className="pin-dot small" aria-hidden="true" />
        <span className="brand-name">PinPoint</span>
      </div>

      <div className="top-bar-meta">
        <span className="live-count">{count} live</span>
        {locationError && <span className="loc-warning" title={locationError}>location blocked</span>}
      </div>

      <button className="icon-btn settings-trigger" onClick={onOpenSettings} aria-label="Open settings">
        {photoURL ? (
          <img className="avatar-mini" src={photoURL} alt="" />
        ) : (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M16.2 12.4c.1-.4.1-.8 0-1.2l1.2-1.4-1-1.7-1.8.3c-.3-.3-.6-.5-1-.7l-.4-1.8h-2l-.4 1.8c-.4.2-.7.4-1 .7l-1.8-.3-1 1.7 1.2 1.4c-.1.4-.1.8 0 1.2l-1.2 1.4 1 1.7 1.8-.3c.3.3.6.5 1 .7l.4 1.8h2l.4-1.8c.4-.2.7-.4 1-.7l1.8.3 1-1.7-1.2-1.4z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </header>
  );
}
