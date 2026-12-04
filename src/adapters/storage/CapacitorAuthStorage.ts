import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

// En Android e iOS la sesión se guarda cifrada (Keystore / Llavero). En el
// navegador se mantiene Preferences, que es el almacenamiento disponible.
const native = Capacitor.isNativePlatform();

export const CapacitorAuthStorage = {
  async getItem(key: string): Promise<string | null> {
    if (native) {
      const value = await SecureStorage.get(key);
      return typeof value === 'string' ? value : null;
    }
    const { value } = await Preferences.get({ key });
    return value;
  },
  async setItem(key: string, value: string): Promise<void> {
    if (native) {
      await SecureStorage.set(key, value);
      return;
    }
    await Preferences.set({ key, value });
  },
  async removeItem(key: string): Promise<void> {
    if (native) {
      await SecureStorage.remove(key);
      return;
    }
    await Preferences.remove({ key });
  },
};
