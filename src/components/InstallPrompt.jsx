import React, { useEffect, useState } from 'react';

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('pinpoint.installDismissed') === '1');

  useEffect(() => {
    if (isStandalone()) return;

    function onBeforeInstall(e) {
      e.preventDefault();
      setDeferredPrompt(e);
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (dismissed || isStandalone()) return null;
  if (!deferredPrompt && !isIos()) return null;

  function dismiss() {
    localStorage.setItem('pinpoint.installDismissed', '1');
    setDismissed(true);
  }

  async function handleInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      dismiss();
    } else if (isIos()) {
      setShowIosHelp(true);
    }
  }

  return (
    <div className="install-banner">
      {!showIosHelp ? (
        <>
          <span>Install PinPoint as an app on this device</span>
          <div className="install-actions">
            <button onClick={handleInstall}>Install</button>
            <button className="ghost" onClick={dismiss}>Not now</button>
          </div>
        </>
      ) : (
        <>
          <span>
            Tap the share icon <span aria-hidden="true">⬆</span>, then "Add to Home Screen"
          </span>
          <button className="ghost" onClick={dismiss}>Got it</button>
        </>
      )}
    </div>
  );
}
