export interface LocationProvider {
  getCurrentPosition(): Promise<{ latitud: number; longitud: number }>;
}
