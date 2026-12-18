import type { Map as MapboxMap } from 'mapbox-gl';

const LAND = '#f5f5f2';
const WATER = '#c7eced';
const PARK = '#bae5ce';

type PaintProperty = Parameters<MapboxMap['setPaintProperty']>[1];

/**
 * Recolors Mapbox's Light style toward the 2016 Google Maps style in config/mapStyles.json.
 *
 * Layers missing from the style are skipped, so a Mapbox style update can't break the map.
 */
export function restyle(map: MapboxMap) {
  const paint = (layer: string, property: PaintProperty, value: string) => {
    if (!map.getLayer(layer)) return;

    map.setPaintProperty(layer, property, value);
  };

  paint('land', 'background-color', LAND);
  paint('water', 'fill-color', WATER);
  paint('national-park', 'fill-color', PARK);

  if (map.getLayer('landuse')) {
    const current = map.getPaintProperty('landuse', 'fill-color');

    map.setPaintProperty('landuse', 'fill-color', ['match', ['get', 'class'], 'park', PARK, current ?? LAND]);
  }

  for (const layer of map.getStyle()?.layers ?? []) {
    if (!layer.id.startsWith('poi')) continue;

    map.setLayoutProperty(layer.id, 'visibility', 'none');
  }
}
