import { Preferences } from '@capacitor/preferences';

// Preferences no cifra los datos. Para cifrado nativo se puede sustituir por un
// plugin de almacenamiento seguro sin cambiar el resto del código.
export const CapacitorAuthStorage = {
  async getItem(key: string): Promise<string | null> {
    const { value } = await Preferences.get({ key });
    return value;
  },
  async setItem(key: string, value: string): Promise<void> {
    await Preferences.set({ key, value });
  },
  async removeItem(key: string): Promise<void> {
    await Preferences.remove({ key });
  },
};
