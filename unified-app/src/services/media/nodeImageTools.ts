import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export function computeNodeSha256(data: Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex');
}

export async function resizeWithSharp(
  uri: string,
  width: number,
  quality: number,
  remote = false,
): Promise<{ base64: string; width: number; height: number; sizeBytes: number } | null> {
  try {
    const { default: sharp } = await import('sharp');
    const input = uri.startsWith('data:image/')
      ? Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64')
      : remote ? Buffer.from(await (await fetch(uri)).arrayBuffer()) : await readFile(uri);
    const { data, info } = await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: Math.round(quality * 100) })
      .toBuffer({ resolveWithObject: true });
    return { base64: data.toString('base64'), width: info.width, height: info.height, sizeBytes: data.length };
  } catch {
    return null;
  }
}
