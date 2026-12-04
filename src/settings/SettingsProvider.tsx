import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';
import { DEFAULT_SETTINGS, FeedbackKind, Settings, VIBRATION, sanitizeSettings } from './settings';

export const SETTINGS_KEY = 'xadrez.settings.v1';

type Ctx = { settings: Settings; update: (patch: Partial<Settings>) => void; feedback: (kind: FeedbackKind) => void };

const SettingsContext = createContext<Ctx>({ settings: DEFAULT_SETTINGS, update: () => {}, feedback: () => {} });

export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const ref = useRef(settings);

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((raw) => {
        if (!raw) return;
        const s = sanitizeSettings(JSON.parse(raw));
        ref.current = s;
        setSettings(s);
      })
      .catch(() => {});
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    const next = sanitizeSettings({ ...ref.current, ...patch });
    ref.current = next;
    setSettings(next);
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const feedback = useCallback((kind: FeedbackKind) => {
    if (!ref.current.vibration) return;
    try { Vibration.vibrate(VIBRATION[kind]); } catch { /* aparelho sem vibração */ }
  }, []);

  return <SettingsContext.Provider value={{ settings, update, feedback }}>{children}</SettingsContext.Provider>;
}
