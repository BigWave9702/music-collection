'use client';

import { createContext, useContext, useEffect, useState } from 'react';

export const sidebarColors = {
  blue: '#0288d1',
  purple: '#7450c7',
  green: '#008674',
  orange: '#b65b08',
  pink: '#bc3267',
} as const;
export type SidebarColor = keyof typeof sidebarColors;
type Preferences = { color: SidebarColor; fixedNavbar: boolean };
const defaults: Preferences = { color: 'blue', fixedNavbar: true };
const key = 'mcollection-admin-preferences';
const PreferencesContext = createContext<{
  preferences: Preferences;
  update: (next: Preferences) => void;
} | null>(null);

export function AdminPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  useEffect(() => {
    function read() {
      try {
        const value = JSON.parse(localStorage.getItem(key) ?? 'null');
        const next: Preferences = {
          color: value && Object.hasOwn(sidebarColors, value.color) ? value.color : defaults.color,
          fixedNavbar:
            typeof value?.fixedNavbar === 'boolean' ? value.fixedNavbar : defaults.fixedNavbar,
        };
        setPreferences(next);
        document.documentElement.dataset.accent = next.color;
      } catch {
        setPreferences(defaults);
        document.documentElement.dataset.accent = defaults.color;
      }
    }
    read();
    function onStorage(event: StorageEvent) {
      if (event.key === key) read();
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  function update(next: Preferences) {
    setPreferences(next);
    document.documentElement.dataset.accent = next.color;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Keep the current session usable. */
    }
  }
  return (
    <PreferencesContext.Provider value={{ preferences, update }}>
      {children}
    </PreferencesContext.Provider>
  );
}
export function useAdminPreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('AdminPreferencesProvider is missing');
  return value;
}
export { defaults as defaultAdminPreferences };
