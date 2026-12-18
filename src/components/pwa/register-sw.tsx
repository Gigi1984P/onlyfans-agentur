'use client';

import { useEffect } from 'react';

export function RegisterServiceWorker() {
  useEffect(() => {
    // TEMPORÄR DEAKTIVIERT wegen Clerk Script Loading Problem
    // if ('serviceWorker' in navigator) {
    //   navigator.serviceWorker
    //     .register('/sw.js')
    //     .then((reg) => console.log('SW registered:', reg.scope))
    //     .catch((err) => console.error('SW registration failed:', err));
    // }
    
    // Stattdessen: Service Worker deregistrieren falls vorhanden
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.unregister());
      });
    }
  }, []);

  return null;
}
