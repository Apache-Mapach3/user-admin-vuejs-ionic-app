import { Capacitor } from '@capacitor/core';
import { Motion, type AccelListenerEvent } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import type { ShakeDetector } from '../../domain/ports/out/ShakeDetector';
import { DomainError } from '../../domain/exceptions/errors';

const SHAKE_THRESHOLD = 12; // m/s²
const DEBOUNCE_MS = 1000;

type MotionPermissionEvent = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

export class CapacitorShakeDetector implements ShakeDetector {
  private listener: PluginListenerHandle | null = null;
  private callback: (() => void) | null = null;
  private lastShake = 0;
  private permissionGranted = false;

  async start(onShake: () => void): Promise<void> {
    if (!this.isSupported()) {
      throw new DomainError('Este dispositivo no tiene acelerómetro disponible.');
    }

    await this.stop();
    await this.requestIOSPermission();
    this.callback = onShake;
    this.listener = await Motion.addListener('accel', event => this.handleAcceleration(event));
  }

  private async requestIOSPermission(): Promise<void> {
    if (this.permissionGranted || typeof DeviceMotionEvent === 'undefined') return;

    const permissionEvent = DeviceMotionEvent as MotionPermissionEvent;
    if (typeof permissionEvent.requestPermission !== 'function') return;

    try {
      const permission = await permissionEvent.requestPermission();
      if (permission !== 'granted') {
        throw new DomainError('Permiso de movimiento denegado en iOS.');
      }
      this.permissionGranted = true;
    } catch (error) {
      if (error instanceof DomainError) throw error;
      throw new DomainError('No se pudo solicitar el permiso de movimiento en iOS.');
    }
  }

  private handleAcceleration(event: AccelListenerEvent): void {
    if (!this.callback) return;

    const now = Date.now();
    if (now - this.lastShake < DEBOUNCE_MS) return;

    const magnitude = this.magnitude(event);
    if (magnitude < SHAKE_THRESHOLD) return;

    this.lastShake = now;
    this.callback();
  }

  private magnitude(event: AccelListenerEvent): number {
    const acceleration = event.acceleration;
    if (acceleration && typeof acceleration.x === 'number') {
      return Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
    }

    const gravity = event.accelerationIncludingGravity;
    if (gravity && typeof gravity.x === 'number') {
      const x = gravity.x;
      const y = gravity.y;
      const z = gravity.z - 9.8;
      return Math.sqrt(x ** 2 + y ** 2 + z ** 2);
    }

    return 0;
  }

  async stop(): Promise<void> {
    if (this.listener) {
      await this.listener.remove();
      this.listener = null;
    }
    this.callback = null;
  }

  isSupported(): boolean {
    if (Capacitor.isNativePlatform()) return true;

    return typeof DeviceMotionEvent !== 'undefined'
      && typeof navigator !== 'undefined'
      && navigator.maxTouchPoints > 0;
  }
}
