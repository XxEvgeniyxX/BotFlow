import { useState, useEffect } from 'react';

const medias = {
  mobile_S: '(max-width: 320px)',
  mobile_L: '(min-width: 321px) and (max-width: 425px)',
  tablet: '(min-width: 426px) and (max-width: 768px)',
  laptop: '(min-width: 769px) and (max-width: 1024px)',
  laptop_L: '(min-width: 1025px)',
} as const;

type MediaKey = keyof typeof medias;

export const useMediaQuery = () => {
  const [matches, setMatches] = useState<MediaKey | undefined>(() => {
    if (typeof window === 'undefined') return undefined;
    for (const key in medias) {
      const mql = window.matchMedia(medias[key as MediaKey]);
      if (mql.matches) return key as MediaKey;
    }
    return undefined;
  });
  const mqlListeners: {mql: MediaQueryList, handler: (e: MediaQueryListEvent) => void}[] = []

  useEffect(() => {
    for (const media in medias) {
        const borders = medias[media as MediaKey]
        const mql = window.matchMedia(borders);
        const handler = (e: MediaQueryListEvent) => e.matches && setMatches(media as MediaKey);
        mql.addEventListener('change', handler);      
        mqlListeners.push({mql, handler}) 
    }

    return () => mqlListeners.forEach(({mql, handler}) => mql.removeEventListener('change', handler));
  }, []);

  return matches;
};