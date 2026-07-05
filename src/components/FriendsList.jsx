import React from 'react';
import { DeviceIcon } from '../deviceIcon.jsx';

function haversineMeters(a, b) {
  if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return null;
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(meters) {
  if (meters == null) return '';
  if (meters < 1000) return `${Math.round(meters)} m away`;
  return `${(meters / 1000).toFixed(1)} km away`;
}

function timeAgo(ts) {
  if (!ts) return 'just now';
  const seconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (seconds < 30) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function FriendsList({ members, selfUid, selectedUid, onSelect, open, onClose }) {
  const self = members.find((m) => m.uid === selfUid);
  const sorted = [...members].sort((a, b) => (a.uid === selfUid ? -1 : b.uid === selfUid ? 1 : 0));

  return (
    <>
      {open && <div className="drawer-scrim" onClick={onClose} />}
      <aside className={`friends-list ${open ? 'open' : ''}`}>
        <div className="friends-list-header">
          <h2>Everyone</h2>
          <span className="friends-count">{members.length}</span>
        </div>
        <ul>
          {sorted.map((m) => {
            const isSelf = m.uid === selfUid;
            const isSharing = m.sharing !== false;
            const hasFix = typeof m.lat === 'number';
            const dist = !isSelf && isSharing ? haversineMeters(self, m) : null;

            return (
              <li
                key={m.uid}
                className={`friend-row ${selectedUid === m.uid ? 'selected' : ''} ${!isSharing ? 'not-sharing' : ''}`}
                onClick={() => isSharing && hasFix && onSelect(m.uid)}
              >
                {m.photoURL ? (
                  <img className="friend-avatar photo" src={m.photoURL} alt="" />
                ) : (
                  <span className="friend-avatar" style={{ background: m.color }}>
                    {m.name?.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="friend-info">
                  <span className="friend-name">
                    {m.name}{isSelf ? ' · you' : ''}
                    {isSharing && hasFix && (
                      <span className="device-badge" title={m.deviceType}>
                        <DeviceIcon deviceType={m.deviceType} />
                      </span>
                    )}
                  </span>
                  <span className="friend-meta">
                    {!isSharing && 'Not sharing location'}
                    {isSharing && !hasFix && 'Waiting for location…'}
                    {isSharing && hasFix && (
                      <>
                        {dist !== null && <span>{formatDistance(dist)} · </span>}
                        {m.online === false ? `last seen ${timeAgo(m.updatedAt)}` : 'live now'}
                      </>
                    )}
                  </span>
                </div>
                {isSharing && m.online === false && hasFix && <span className="stale-dot" title="Offline" />}
              </li>
            );
          })}
          {members.length === 0 && <li className="friend-empty">No one's here yet.</li>}
        </ul>
      </aside>
    </>
  );
}
