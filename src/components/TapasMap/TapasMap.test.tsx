import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { place } from '../../test/fixtures';
import { lastMapProps } from '../../test/mapMock';
import TapasMap from './TapasMap';

vi.mock('react-map-gl/mapbox', () => import('../../test/mapMock'));

const places = [place({ title: 'Bar Aixa' }), place({ title: 'El Conde' }), place({ title: 'La Tana' })];

function renderMap(overrides: Partial<Parameters<typeof TapasMap>[0]> = {}) {
  const props = { places, activeIndex: 1, zoomed: false, onSelect: vi.fn(), onLoad: vi.fn(), ...overrides };

  render(<TapasMap {...props} />);

  return props;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('TapasMap', () => {
  it('renders one pin per place and marks the active one', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.test');

    renderMap();

    const pins = screen.getAllByRole('button');

    expect(pins.map((pin) => pin.getAttribute('aria-label'))).toEqual(['Bar Aixa', 'El Conde', 'La Tana']);

    expect(pins.map((pin) => pin.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
  });

  it('selects a place when its pin is clicked', async () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.test');
    const user = userEvent.setup();

    const { onSelect } = renderMap();

    await user.click(screen.getByRole('button', { name: 'La Tana' }));

    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('shows a message when the token is missing', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', '');

    const { onLoad } = renderMap();

    expect(screen.getByText(/Map unavailable/)).toBeInTheDocument();

    expect(onLoad).toHaveBeenCalled();
  });

  it('shows a message when Mapbox fails before the map loads', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.rejected');

    const { onLoad } = renderMap();

    act(() => lastMapProps.onError?.({ error: new Error('Unauthorized'), target: { style: { _loaded: false } } }));

    expect(screen.getByText(/Map unavailable/)).toBeInTheDocument();

    expect(onLoad).toHaveBeenCalled();
  });

  it('ignores Mapbox errors after the map has loaded', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.test');

    renderMap();

    act(() => lastMapProps.onLoad?.({ target: { getLayer: () => undefined, getStyle: () => ({ layers: [] }) } }));
    act(() => lastMapProps.onError?.({ error: new Error('tile 404'), target: { style: { _loaded: true } } }));

    expect(screen.queryByText(/Map unavailable/)).not.toBeInTheDocument();
  });

  it('ignores tile errors once the style has loaded', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.test');

    renderMap();

    act(() => lastMapProps.onError?.({ error: new Error('tile 404'), target: { style: { _loaded: true } } }));

    expect(screen.queryByText(/Map unavailable/)).not.toBeInTheDocument();
  });
});
