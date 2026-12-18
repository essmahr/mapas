import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import ImageLoader from './ImageLoader';

it('stops spinning when the image fails', () => {
  render(<ImageLoader src="/images/missing.jpg" alt="Falafel" />);

  fireEvent.error(screen.getByRole('img', { name: 'Falafel' }));

  expect(screen.getByTestId('image-loader')).toHaveAttribute('data-state', 'error');
});

it('shows the image once it loads', () => {
  render(<ImageLoader src="/images/falafel.jpg" alt="Falafel" />);

  fireEvent.load(screen.getByRole('img', { name: 'Falafel' }));

  expect(screen.getByTestId('image-loader')).toHaveAttribute('data-state', 'loaded');
});
