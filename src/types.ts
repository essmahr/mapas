export type Tapa = { title: string; image: string; rating: number; date: string };

export type Place = { title: string; where: string; latitude: number; longitude: number; tapas: Tapa[] };
