import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { place } from '../../test/fixtures';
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
});
