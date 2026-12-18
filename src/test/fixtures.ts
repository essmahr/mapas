import type { Place, Tapa } from '../types';

export function tapa(overrides: Partial<Tapa> = {}): Tapa {
  return { title: 'Croquettes', image: 'croquettes.jpg', rating: 4, date: '2016-11-05', ...overrides };
}

export function place(overrides: Partial<Place> = {}): Place {
  return { title: 'El Higo', where: 'Granada', latitude: 37.18, longitude: -3.59, tapas: [tapa()], ...overrides };
}
