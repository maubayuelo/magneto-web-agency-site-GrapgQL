import { promises as fs } from 'node:fs';
import path from 'node:path';
import { getEnabledLocales } from '@/i18n/config';
import { vcardFileName } from '@/app/[locale]/carte/contact';
import { buildVCard, VCARD_DISPOSITION, VCARD_DOWNLOAD_NAME } from './vcard';

// Built at build time and served from the CDN; the dotted path never reaches the middleware (spec §5.11).
export const dynamic = 'force-static';
export const dynamicParams = false; // any other file name → 404

const PHOTO_PATH = path.join(process.cwd(), 'public/assets/images/mauricio-bayuelo-vcard.jpg');

export function generateStaticParams() {
  return getEnabledLocales().map((locale) => ({ file: vcardFileName(locale) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale = getEnabledLocales().find((l) => vcardFileName(l) === file);
  if (!locale) return new Response('Not found', { status: 404 });
  return new Response(buildVCard(locale, await readPhotoBase64()), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `${VCARD_DISPOSITION}; filename="${VCARD_DOWNLOAD_NAME}"`,
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}

/** Throws (failing `next build`) when the photo is missing, so a vCard without a photo never ships. */
async function readPhotoBase64(): Promise<string> {
  try {
    return (await fs.readFile(PHOTO_PATH)).toString('base64');
  } catch (error) {
    throw new Error(
      `vCard photo missing or unreadable: ${PHOTO_PATH} (carte spec §5.11). Restore it and rebuild.`,
      { cause: error },
    );
  }
}
