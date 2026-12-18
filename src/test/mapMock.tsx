/**
 * Stand-in for react-map-gl/mapbox in jsdom, which has no WebGL.
 *
 * Use it with `vi.mock('react-map-gl/mapbox', () => import('../test/mapMock'))`. The map renders its
 * children and never fires `load`.
 */
import type { ReactNode } from 'react';

export default function Map({ children }: { children?: ReactNode }) {
  return <div data-testid="map">{children}</div>;
}

export function Marker({ children }: { children?: ReactNode }) {
  return <div>{children}</div>;
}

export function NavigationControl() {
  return null;
}
