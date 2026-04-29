import { useEffect, useRef, useState } from 'react';
import { useThemeStore } from '../../stores/themeStore';

// Use environment variable or fall back to Cloudflare Test Key (always passes)
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onError?: () => void;
}

declare global {
  interface Window {
    turnstile: any;
  }
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({ 
  onVerify, 
  onError 
}) => {
  const widgetContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    // Clean up previous widget before rendering new one
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
      setIsLoaded(false);
    }

    const renderWidget = () => {
      if (window.turnstile && widgetContainerRef.current && !widgetIdRef.current) {
        widgetIdRef.current = window.turnstile.render(widgetContainerRef.current, {
          sitekey: SITE_KEY,
          theme: theme,
          callback: (token: string) => {
            onVerify(token);
          },
          'error-callback': () => {
            if (onError) onError();
          },
        });
        setIsLoaded(true);
      }
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const checkTurnstile = setInterval(() => {
        if (window.turnstile) {
          clearInterval(checkTurnstile);
          renderWidget();
        }
      }, 100);

      return () => clearInterval(checkTurnstile);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  return (
    <div className="turnstile-wrapper" style={{ minHeight: '65px', display: 'flex', justifyContent: 'center', margin: '0.75rem 0' }}>
      {!isLoaded && (
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', display: 'flex', alignItems: 'center' }}>
          Memuat verifikasi keamanan...
        </div>
      )}
      <div ref={widgetContainerRef}></div>
    </div>
  );
};

