import type { Tapa } from '../types';

export function visitCount(tapas: Tapa[]) {
  return new Set(tapas.map((tapa) => tapa.date)).size;
}
