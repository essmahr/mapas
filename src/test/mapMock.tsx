/**
 * Stand-in for react-map-gl/mapbox in jsdom, which has no WebGL.
 *
 * Use it with `vi.mock('react-map-gl/mapbox', () => import('../test/mapMock'))`. The map renders its
 * children and never fires `load`. Tests can fire map events through `lastMapProps`.
 */
import type { ReactNode } from 'react';

type MapProps = { children?: ReactNode; onLoad?: (event: unknown) => void; onError?: (event: unknown) => void };

export let lastMapProps: MapProps = {};

export default function Map(props: MapProps) {
  lastMapProps = props;

  return <div data-testid="map">{props.children}</div>;
}

export function Marker({ children }: { children?: ReactNode }) {
  return <div>{children}</div>;
}

export function NavigationControl() {
  return null;
}
