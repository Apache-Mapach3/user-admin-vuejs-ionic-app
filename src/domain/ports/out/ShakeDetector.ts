export interface ShakeDetector {
  start(onShake: () => void): Promise<void>;
  stop(): Promise<void>;
  isSupported(): boolean;
}
