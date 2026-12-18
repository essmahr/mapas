import 'mapbox-gl/dist/mapbox-gl.css';

import { useEffect, useRef } from 'react';
import Map, { type MapRef, Marker, NavigationControl } from 'react-map-gl/mapbox';

import { mapboxToken } from '../../config';
import { boundsFor, type CameraState, distanceKm, nextCenter } from '../../lib/mapCamera';
import type { Place } from '../../types';
import TapasPin from '../TapasPin/TapasPin';
import { restyle } from './restyle';
import styles from './TapasMap.module.css';

type Props = {
  places: Place[];
  activeIndex: number | null;
  zoomed: boolean;
  onSelect: (index: number) => void;
  onLoad: () => void;
};

const JUMP_KM = 50;

/** Pads the initial fit so the Granada places fill 90% × 80% of the window, like the 2016 map. */
function initialPadding() {
  const x = window.innerWidth * 0.05;
  const y = window.innerHeight * 0.1;

  return { top: y, bottom: y, left: x, right: x };
}

export default function TapasMap({ places, activeIndex, zoomed, onSelect, onLoad }: Props) {
  const token = mapboxToken();
  const mapRef = useRef<MapRef>(null);
  const cameraRef = useRef<CameraState>({ activeIndex, zoomed });

  useEffect(() => {
    if (!token) onLoad();
  }, [token, onLoad]);

  useEffect(() => {
    const prev = cameraRef.current;
    const next = { activeIndex, zoomed };
    cameraRef.current = next;

    const map = mapRef.current;

    if (!map) return;

    map.resize();
    const center = nextCenter(prev, next, places);

    if (!center) return;

    if (distanceKm(map.getCenter(), center) > JUMP_KM) {
      map.jumpTo({ center });
      return;
    }

    map.easeTo({ center, duration: 600 });
  }, [activeIndex, zoomed, places]);

  const innerClass = activeIndex !== null ? styles['inner-active'] : styles.inner;

  if (!token) {
    return (
      <div className={styles.map}>
        <div className={styles.error}>Map unavailable: missing Mapbox token.</div>
      </div>
    );
  }

  return (
    <div className={styles.map}>
      <div className={innerClass}>
        <Map
          ref={mapRef}
          mapboxAccessToken={token}
          mapStyle="mapbox://styles/mapbox/light-v11"
          keyboard={false}
          initialViewState={{ bounds: boundsFor(places, 'Granada'), fitBoundsOptions: { padding: initialPadding() } }}
          onLoad={(event) => {
            restyle(event.target);
            onLoad();
          }}
        >
          <NavigationControl position="bottom-left" showCompass={false} />
          {places.map((place, index) => (
            <Marker key={place.title} longitude={place.longitude} latitude={place.latitude}>
              <TapasPin label={place.title} active={index === activeIndex} onClick={() => onSelect(index)} />
            </Marker>
          ))}
        </Map>
      </div>
    </div>
  );
}
