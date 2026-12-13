'use client';

import { createContext, useContext, useEffect, useState } from 'react';

interface TenantBranding {
  name: string;
  brandColor: string;
  brandLogo?: string;
  brandName?: string;
  favicon?: string;
}

interface BrandingContextType {
  branding: TenantBranding | null;
  loading: boolean;
}

const defaultBranding: TenantBranding = {
  name: 'OnlyFans Agentur',
  brandColor: '#ec4899',
};

const BrandingContext = createContext<BrandingContextType>({
  branding: defaultBranding,
  loading: true,
});

export function useBranding() {
  return useContext(BrandingContext);
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<TenantBranding | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBranding = async () => {
      try {
        const host = window.location.host;
        const isMain = host.includes('onlyfans-agentur.vercel.app') || host.includes('localhost');
        
        if (isMain) {
          setBranding(defaultBranding);
          setLoading(false);
          return;
        }

        const res = await fetch(`/api/tenant/resolve?domain=${encodeURIComponent(host)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.tenant) {
            setBranding({
              name: data.tenant.brandName || data.tenant.name,
              brandColor: data.tenant.brandColor || '#ec4899',
              brandLogo: data.tenant.brandLogo,
              brandName: data.tenant.brandName,
              favicon: data.tenant.favicon,
            });
            
            // Favicon aktualisieren
            if (data.tenant.favicon) {
              const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
              if (link) link.href = data.tenant.favicon;
            }
            
            // Brand Color als CSS Variable setzen
            document.documentElement.style.setProperty('--brand-color', data.tenant.brandColor || '#ec4899');
          } else {
            setBranding(defaultBranding);
          }
        } else {
          setBranding(defaultBranding);
        }
      } catch {
        setBranding(defaultBranding);
      } finally {
        setLoading(false);
      }
    };

    loadBranding();
  }, []);

  return (
    <BrandingContext.Provider value={{ branding, loading }}>
      {children}
    </BrandingContext.Provider>
  );
}
