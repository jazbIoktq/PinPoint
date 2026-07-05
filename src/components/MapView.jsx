import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { deviceIconHtml } from '../deviceIcon.jsx';

const MAX_TRAIL_POINTS = 12;
const trailStore = new Map(); // uid -> [[lat,lng], ...]  (lives for the tab session)

function initials(name = '?') {
  return name.trim().slice(0, 2).toUpperCase();
}

function buildIcon(member, isSelf) {
  const stale = member.online === false;
  const html = `
    <div class="pin-wrap ${isSelf ? 'pin-self' : ''} ${stale ? 'pin-stale' : ''}">
      <span class="pin-pulse" style="background:${member.color}22;border-color:${member.color}"></span>
      <span class="pin-avatar" style="background:${member.color}">${initials(member.name)}</span>
      <span class="pin-device">${deviceIconHtml(member.deviceType)}</span>
    </div>`;
  return L.divIcon({
    html,
    className: 'pinpoint-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -22]
  });
}

function FlyToSelected({ member }) {
  const map = useMap();
  useEffect(() => {
    if (member) map.flyTo([member.lat, member.lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
  }, [member?.uid, member?.lat, member?.lng]);
  return null;
}

function FitOnFirstLoad({ members }) {
  const map = useMap();
  const didFit = useRef(false);
  useEffect(() => {
    if (didFit.current || members.length === 0) return;
    if (members.length === 1) {
      map.setView([members[0].lat, members[0].lng], 15);
    } else {
      const bounds = L.latLngBounds(members.map((m) => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [60, 60] });
    }
    didFit.current = true;
  }, [members]);
  return null;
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

export default function MapView({ members, selfUid, selectedUid, onSelect }) {
  const visible = members.filter(
    (m) => m.sharing !== false && typeof m.lat === 'number' && typeof m.lng === 'number'
  );
  const selected = visible.find((m) => m.uid === selectedUid) || null;

  const trails = useMemo(() => {
    const out = {};
    for (const m of visible) {
      const prev = trailStore.get(m.uid) || [];
      const last = prev[prev.length - 1];
      const point = [m.lat, m.lng];
      const moved = !last || last[0] !== point[0] || last[1] !== point[1];
      const next = moved ? [...prev, point].slice(-MAX_TRAIL_POINTS) : prev;
      trailStore.set(m.uid, next);
      out[m.uid] = next;
    }
    return out;
  }, [visible]);

  const center = visible.length ? [visible[0].lat, visible[0].lng] : [51.5074, -0.1278];

  return (
    <div className="map-pane">
      <MapContainer center={center} zoom={13} zoomControl={false} className="leaflet-container-full">
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitOnFirstLoad members={visible} />
        <FlyToSelected member={selected} />

        {visible.map((m) => (
          <Polyline
            key={`trail-${m.uid}`}
            positions={trails[m.uid] || []}
            pathOptions={{ color: m.color, weight: 2, opacity: 0.5, dashArray: '1 8', lineCap: 'round' }}
          />
        ))}

        {visible.map((m) => (
          <Marker
            key={m.uid}
            position={[m.lat, m.lng]}
            icon={buildIcon(m, m.uid === selfUid)}
            eventHandlers={{ click: () => onSelect(m.uid) }}
          >
            <Popup>
              <strong>{m.name}{m.uid === selfUid ? ' (you)' : ''}</strong>
              <br />
              <span className="mono-detail">
                {m.lat.toFixed(4)}, {m.lng.toFixed(4)}
              </span>
              <br />
              <span className="mono-detail">
                {m.online === false ? `Last seen ${timeAgo(m.updatedAt)}` : 'Live now'}
              </span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {visible.length === 0 && (
        <div className="map-empty-overlay">
          No one's sharing their location right now.
        </div>
      )}
    </div>
  );
}
