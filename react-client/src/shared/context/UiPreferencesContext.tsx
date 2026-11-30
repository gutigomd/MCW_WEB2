import React, { createContext, useContext, useState } from 'react';

export type DemoRole = 'viewer' | 'editor';

interface UiPreferencesValue {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  compactMode: boolean;
  toggleCompactMode: () => void;
}

const UiPreferencesContext = createContext<UiPreferencesValue | null>(null);

export const UiPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<DemoRole>('editor');
  const [compactMode, setCompactMode] = useState(false);

  return (
    <UiPreferencesContext.Provider
      value={{
        role,
        setRole,
        compactMode,
        toggleCompactMode: () => setCompactMode((prev) => !prev),
      }}
    >
      {children}
    </UiPreferencesContext.Provider>
  );
};

export function useUiPreferences(): UiPreferencesValue {
  const ctx = useContext(UiPreferencesContext);
  if (!ctx) throw new Error('useUiPreferences must be used within UiPreferencesProvider');
  return ctx;
}
