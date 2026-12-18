import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import App from './App';

it('renders the app heading', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: /Andalucian Tapas Tally 2016/ })).toBeInTheDocument();
});
