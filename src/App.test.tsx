import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import App from './App';

vi.mock('react-map-gl/mapbox', () => import('./test/mapMock'));

beforeEach(() => {
  vi.stubEnv('VITE_MAPBOX_TOKEN', 'pk.test');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it('renders the app heading', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: /Andalucian Tapas Tally 2016/ })).toBeInTheDocument();
});

it('toggles the about overlay', async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole('button', { name: 'What are Tapas?' }));

  expect(screen.getByRole('heading', { name: 'Tapas in Andalucia' })).toBeInTheDocument();

  expect(screen.getByRole('button', { name: 'OK Thanks' })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: '×' }));

  await waitFor(() => expect(screen.queryByRole('heading', { name: 'Tapas in Andalucia' })).not.toBeInTheDocument());
});

it('shows the loading message until the map loads', () => {
  render(<App />);

  expect(screen.getByText('Loading Map')).toBeInTheDocument();
});
