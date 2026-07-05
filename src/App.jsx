import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  auth,
  signInWithGoogle,
  completeSignIn,
  watchAuth,
  signOutUser,
  ensureProfile,
  publishLocation,
  setSharing,
  watchAllUsers,
  trackPresence
} from './firebase.js';
import SignIn from './components/SignIn.jsx';
import TopBar from './components/TopBar.jsx';
import MapView from './components/MapView.jsx';
import FriendsList from './components/FriendsList.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';

const PALETTE = ['#FF6A5C', '#3DDC97', '#FFB238', '#6E8CFF', '#D46EFF', '#4FD3D3'];

function colorForUid(uid) {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) hash = uid.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function detectDeviceType() {
  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|iPhone|iPad|iPod/i.test(ua);
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
  return isMobileUA || coarsePointer ? 'mobile' : 'desktop';
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [users, setUsers] = useState({});
  const [selectedUid, setSelectedUid] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const watchIdRef = useRef(null);

  // Finish any pending Google redirect, then track auth state.
  useEffect(() => {
    completeSignIn().catch((err) => {
      console.error('Sign-in failed', err);
      setAuthError(err.message || 'Sign-in failed. Please try again.');
    });
    const unsub = watchAuth(async (u) => {
      if (u) await ensureProfile(u);
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleSignIn = useCallback(() => {
    setAuthError(null);
    signInWithGoogle().catch((err) => {
      console.error('Sign-in failed', err);
      setAuthError(err.message || 'Sign-in failed. Please try again.');
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    return trackPresence(user.uid);
  }, [user]);

  useEffect(() => {
    const unsub = watchAllUsers(setUsers);
    return unsub;
  }, []);

  const self = user ? users[user.uid] : null;
  const sharing = self?.sharing !== false;

  // Publish this device's location while sharing is on.
  useEffect(() => {
    if (!user || !sharing) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }
    if (!('geolocation' in navigator)) {
      setLocationError('This browser has no location support.');
      return;
    }

    const deviceType = detectDeviceType();
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocationError(null);
        publishLocation(user.uid, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
          deviceType
        });
      },
      (err) => setLocationError(err.message || 'Location permission denied.'),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
    );
    watchIdRef.current = watchId;

    return () => {
      navigator.geolocation.clearWatch(watchId);
      watchIdRef.current = null;
    };
  }, [user, sharing]);

  const handleSignOut = useCallback(() => {
    signOutUser();
    setSettingsOpen(false);
  }, []);

  const handleToggleSharing = useCallback(
    (next) => {
      if (user) setSharing(user.uid, next);
    },
    [user]
  );

  if (!authReady) {
    return <div className="splash">Finding your friends…</div>;
  }

  if (!user) {
    return (
      <>
        <InstallPrompt />
        <SignIn onSignIn={handleSignIn} error={authError} />
      </>
    );
  }

  const color = colorForUid(user.uid);
  const memberList = Object.entries(users).map(([uid, m]) => ({
    uid,
    ...m,
    color: colorForUid(uid)
  }));

  return (
    <div className="app-shell">
      <InstallPrompt />
      <TopBar
        count={memberList.filter((m) => m.sharing !== false && typeof m.lat === 'number').length}
        onToggleDrawer={() => setDrawerOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        locationError={locationError}
        photoURL={user.photoURL}
      />
      <div className="app-body">
        <FriendsList
          members={memberList}
          selfUid={user.uid}
          selectedUid={selectedUid}
          onSelect={setSelectedUid}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />
        <MapView
          members={memberList}
          selfUid={user.uid}
          selectedUid={selectedUid}
          onSelect={setSelectedUid}
        />
      </div>
      {settingsOpen && (
        <SettingsPanel
          user={user}
          color={color}
          sharing={sharing}
          onToggleSharing={handleToggleSharing}
          onSignOut={handleSignOut}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
