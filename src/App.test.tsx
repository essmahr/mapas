import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App';
import { places } from './data/places';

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

const first = places[0].title;
const second = places[1].title;
const fourth = places[3].title;
const last = places[places.length - 1].title;

function placeHeading(title: string) {
  return screen.queryByRole('heading', { level: 1, name: title });
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('navigation', () => {
  it('moves between places with the nav buttons', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));
    await user.click(screen.getByRole('button', { name: 'next' }));

    expect(placeHeading(second)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'previous' }));

    expect(placeHeading(first)).toBeInTheDocument();
  });

  it('wraps from the first place to the last', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));
    await user.keyboard('{ArrowLeft}');

    expect(placeHeading(last)).toBeInTheDocument();
  });

  it('ignores arrow keys when no place is open', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.keyboard('{ArrowRight}');

    expect(placeHeading(first)).not.toBeInTheDocument();
    expect(placeHeading(second)).not.toBeInTheDocument();
  });

  it('closes about before closing the place on escape', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));
    await user.click(screen.getByRole('button', { name: 'What are Tapas?' }));
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Tapas in Andalucia' })).not.toBeInTheDocument());

    expect(placeHeading(first)).toBeInTheDocument();

    await pause(450);
    await user.keyboard('{Escape}');

    await waitFor(() => expect(placeHeading(first)).not.toBeInTheDocument(), { timeout: 2000 });
  });

  it('ignores repeated keys within 400ms', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));
    await user.keyboard('{ArrowRight}');
    await pause(50);
    await user.keyboard('{ArrowRight}');
    await pause(50);
    await user.keyboard('{ArrowRight}');

    expect(placeHeading(second)).toBeInTheDocument();

    expect(placeHeading(fourth)).not.toBeInTheDocument();
  });

  it('moves again once 400ms have passed since the last move, even while keys keep coming', async () => {
    const user = userEvent.setup();
    const third = places[2].title;

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));
    await user.keyboard('{ArrowRight}');
    await pause(300);
    await user.keyboard('{ArrowRight}');
    await pause(150);
    await user.keyboard('{ArrowRight}');

    expect(placeHeading(third)).toBeInTheDocument();
  });

  it('hides the nav while about is open', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: first }));

    expect(screen.getByRole('button', { name: 'next' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'What are Tapas?' }));

    await waitFor(() => expect(screen.queryByRole('button', { name: 'next' })).not.toBeInTheDocument());
  });
});
