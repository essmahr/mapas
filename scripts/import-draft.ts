/**
 * Turns the reviewed tapas draft into the site's data and images.
 *
 * Usage: pnpm import-draft <tapas.draft.json> [--site <dir>] [--export <dir>]
 *
 * Writes src/data/tapas.json and 800px JPEGs in public/images/. Nothing is written
 * unless every tapa has a rating and an image file.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import type { Place, Tapa } from '../src/types.ts';

type ReviewFields = { [key: `_${string}`]: unknown };

export type DraftTapa = Omit<Tapa, 'rating'> & ReviewFields & { rating: number | null; _src?: 'site' | 'export' };

export type DraftPlace = Omit<Place, 'tapas'> & ReviewFields & { id?: string; tapas: DraftTapa[] };

type Dirs = { site: string; export: string };

type ImageCopy = { from: string; to: string };

function outputName(image: string) {
  return basename(image, extname(image)).toLowerCase() + '.jpg';
}

export function toSiteData(draft: DraftPlace[], dirs: Dirs, exists: (path: string) => boolean) {
  const errors: string[] = [];
  const images: ImageCopy[] = [];
  const seen = new Map<string, string>();

  const places: Place[] = draft.map((place) => {
    const tapas = place.tapas.map((tapa) => {
      const label = `${place.title} / ${tapa.title}`;
      const from = join(dirs[tapa._src ?? 'export'], tapa.image);
      const to = outputName(tapa.image);

      if (tapa.rating == null) errors.push(`${label}: no rating`);

      if (!exists(from)) errors.push(`${label}: image not found: ${from}`);

      if (seen.has(to)) errors.push(`${label}: duplicate image name ${to} (also used by ${seen.get(to)})`);

      seen.set(to, label);
      images.push({ from, to });

      return { title: tapa.title, image: to, rating: tapa.rating ?? 0, date: tapa.date };
    });

    return { title: place.title, where: place.where, latitude: place.latitude, longitude: place.longitude, tapas };
  });

  if (errors.length) throw new Error(`Can't import the draft:\n${errors.join('\n')}`);

  return { places, images };
}

function argValue(args: string[], flag: string, fallback: string) {
  const index = args.indexOf(flag);

  if (index === -1) return fallback;

  return args[index + 1].replace(/^~/, homedir());
}

async function main() {
  const args = process.argv.slice(2);
  const draftPath = args[0];

  if (!draftPath) throw new Error('Usage: pnpm import-draft <tapas.draft.json> [--site <dir>] [--export <dir>]');

  const dirs = {
    site: argValue(args, '--site', join(homedir(), 'Desktop/images')),
    export: argValue(args, '--export', join(homedir(), 'Desktop/spain')),
  };

  const draft: DraftPlace[] = JSON.parse(readFileSync(draftPath, 'utf8'));
  const { places, images } = toSiteData(draft, dirs, existsSync);
  const { default: sharp } = await import('sharp');
  const root = resolve(import.meta.dirname, '..');
  const imagesDir = join(root, 'public/images');

  rmSync(imagesDir, { recursive: true, force: true });
  mkdirSync(imagesDir, { recursive: true });

  for (const { from, to } of images) {
    await sharp(from).rotate().resize(800, 800, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(join(imagesDir, to));
  }

  mkdirSync(join(root, 'src/data'), { recursive: true });
  writeFileSync(join(root, 'src/data/tapas.json'), JSON.stringify(places, null, 2) + '\n');

  console.log(`${places.length} places, ${images.length} tapas`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
