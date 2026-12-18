import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { place, tapa } from '../../test/fixtures';
import Rating from '../Rating/Rating';
import Sidebar from './Sidebar';

function renderSidebar(tapas = [tapa()]) {
  const places = [place({ title: 'Om Kalsoum', where: 'Granada', tapas })];

  render(<Sidebar places={places} currentIndex={0} />);
}

describe('Sidebar', () => {
  it('shows the place header', () => {
    renderSidebar([tapa({ date: '2016-11-17' }), tapa({ date: '2016-11-17' }), tapa({ date: '2016-11-25' })]);

    expect(screen.getByRole('heading', { level: 1, name: 'Om Kalsoum' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: /Granada/ })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Visited twice');

    expect(screen.getByText(/tapas total/).closest('h2')).toHaveTextContent('3 tapas total');
  });

  it('uses singular tapa', () => {
    renderSidebar([tapa()]);

    expect(screen.getByText(/tapa total/).closest('h2')).toHaveTextContent('1 tapa total');

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Visited once');
  });

  it('says N times for 3+ visits', () => {
    renderSidebar([tapa({ date: '2016-11-01' }), tapa({ date: '2016-11-02' }), tapa({ date: '2016-11-03' })]);

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Visited 3 times');
  });

  it('renders nothing when no place is selected', () => {
    render(<Sidebar places={[place({ title: 'Om Kalsoum' })]} currentIndex={null} />);

    expect(screen.queryByRole('heading', { name: 'Om Kalsoum' })).not.toBeInTheDocument();
  });

  it('lists tapas with formatted dates', () => {
    renderSidebar([tapa({ title: 'Falafel', date: '2016-11-29' })]);

    const item = screen.getByRole('heading', { name: 'Falafel' }).parentElement!;

    expect(within(item).getByText('Tuesday, November 29')).toBeInTheDocument();
  });
});

describe('Rating', () => {
  function stars() {
    return Array.from(document.querySelectorAll('[data-star]')).map((star) => star.getAttribute('data-star'));
  }

  it('draws a half star', () => {
    render(<Rating rating={3.5} />);

    expect(stars()).toEqual(['full', 'full', 'full', 'half', 'empty']);
  });

  it('draws no stars for zero', () => {
    render(<Rating rating={0} />);

    expect(stars()).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
  });

  it('draws all stars for five', () => {
    render(<Rating rating={5} />);

    expect(stars()).toEqual(['full', 'full', 'full', 'full', 'full']);
  });
});
