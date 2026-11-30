'use client';

import { useEffect } from 'react';
import { initPlaygamaBridge } from '@/lib/playgamaBridge';
import { useGameStore } from '@/lib/store';

export default function PlaygamaBridgeInit() {
  useEffect(() => {
    const isIframe = typeof window !== 'undefined' && window.self !== window.top;
    const isPlaygamaHost = typeof window !== 'undefined' && (
      window.location.search.includes('platform=') ||
      document.referrer.includes('playgama')
    );

    if (isIframe || isPlaygamaHost) {
      initPlaygamaBridge();
    }

    const handleVisibilityChange = () => {
      const hidden = document.visibilityState === 'hidden';
      useGameStore.getState().setPlatformPaused(hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null;
}

