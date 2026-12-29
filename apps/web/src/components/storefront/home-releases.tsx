'use client';

import { useCallback, useState, type CSSProperties } from 'react';
import { WeeklyReleases } from './weekly-releases';
import { NewReleases } from './new-releases';
import { DebutAlbums } from './debut-albums';
import { AppPromo } from './app-promo';
import { ContactSection } from './contact-section';
import { StrategicPartners } from './strategic-partners';
import { ThemeWaveContext } from './theme-wave';

export function HomeReleases() {
  const [theme, setTheme] = useState({ color: '#dd5575', previous: '#dd5575', version: 0 });
  const updateColor = useCallback((color: string) => {
    setTheme((current) =>
      color === current.color
        ? current
        : { color, previous: current.color, version: current.version + 1 },
    );
  }, []);
  return (
    <ThemeWaveContext.Provider value={theme.version}>
      <div
        style={
          {
            '--release-theme': theme.color,
            '--release-previous-theme': theme.previous,
          } as CSSProperties
        }
      >
        <WeeklyReleases onColorChange={updateColor} />
        <NewReleases />
        <DebutAlbums />
        <StrategicPartners />
        <ContactSection />
        <AppPromo />
      </div>
    </ThemeWaveContext.Provider>
  );
}
