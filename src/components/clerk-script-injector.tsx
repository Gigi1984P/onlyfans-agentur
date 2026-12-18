'use client';

import { useEffect } from 'react';

export function ClerkScriptInjector() {
  useEffect(() => {
    if (document.querySelector('script[data-clerk-js-script]')) {
      return;
    }
    
    const publishableKey = (window as any).__clerk_publishable_key;
    if (!publishableKey) {
      console.warn('[ClerkScriptInjector] No publishable key found');
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdn.clerk.dev/npm/@clerk/clerk-js@latest/dist/clerk.browser.js';
    script.setAttribute('data-clerk-js-script', '');
    script.setAttribute('data-clerk-publishable-key', publishableKey);
    script.crossOrigin = 'anonymous';
    script.async = true;
    
    document.head.appendChild(script);
    
    console.log('[ClerkScriptInjector] Script injected');
  }, []);
  
  return null;
}
