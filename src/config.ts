/** Read at call time, so tests can stub the env. */
export function mapboxToken(): string | undefined {
  return import.meta.env.VITE_MAPBOX_TOKEN || undefined;
}
