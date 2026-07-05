import React from 'react';

export default function SettingsPanel({ user, color, sharing, onToggleSharing, onSignOut, onClose }) {
  return (
    <div className="settings-scrim" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close settings">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="settings-profile">
          {user.photoURL ? (
            <img className="profile-photo" src={user.photoURL} alt="" />
          ) : (
            <span className="profile-photo fallback" style={{ background: color }}>
              {(user.displayName || '?').slice(0, 2).toUpperCase()}
            </span>
          )}
          <div>
            <div className="profile-name">{user.displayName}</div>
            <div className="profile-email">{user.email}</div>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-title">Share my location</div>
            <div className="settings-row-sub">
              {sharing ? 'Visible to everyone using PinPoint' : 'Your location is hidden right now'}
            </div>
          </div>
          <button
            className={`toggle ${sharing ? 'on' : ''}`}
            role="switch"
            aria-checked={sharing}
            onClick={() => onToggleSharing(!sharing)}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <button className="signout-btn" onClick={onSignOut}>Sign out</button>
      </div>
    </div>
  );
}
