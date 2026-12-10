import { getCollection, type CollectionEntry } from 'astro:content';
import { toonConcepten } from '../site';

// De bouwlog loopt elke vrijdag door, zonder einddatum (besluit van 25 november 2026).
// Dertig bladzijden is open. De winkel op 5 januari 2027 gaat niet door (week 4, 10 december 2026): niets te koop, geen datum.

export type Week = CollectionEntry<'bouwlog'>;

// Oudste eerst: week 1 bovenaan, de nieuwste onderaan.
export async function weken(): Promise<Week[]> {
  const alle = await getCollection('bouwlog', (w) => toonConcepten || !w.data.concept);
  return alle.sort((a, b) => a.data.week - b.data.week);
}

export const slug = (w: Week) => `week-${w.data.week}`;
export const adres = (w: Week) => `/stilschrift/bouwen/${slug(w)}/`;

// "20 november", zonder jaar.
export const kortDatum = (d: Date) =>
  d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' });

// "Vrijdag 27 november"
export function volgendeVrijdag(d: Date): Date {
  const v = new Date(d.valueOf() + 7 * 24 * 60 * 60 * 1000);
  return v;
}
export const dagDatum = (d: Date) => {
  const s = d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// Foto's staan naast het .md-bestand; in de frontmatter alleen de bestandsnaam.
const fotos = import.meta.glob<ImageMetadata>('../content/bouwlog/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
export function foto(bestand: string | undefined): ImageMetadata | undefined {
  if (!bestand) return undefined;
  const pad = Object.keys(fotos).find((p) => p.endsWith(`/${bestand}`));
  return pad ? fotos[pad] : undefined;
}

// De tekst heeft een regel "[FOTO: bestand (eventueel een notitie) — onderschrift: "..."]" (of "bestand. Onderschrift: ...", zoals in week 4). Die alinea knippen we eruit,
// zodat de foto op precies die plek komt. De tekst zelf blijft ongewijzigd in het .md-bestand.
export function knipFoto(html: string): { voor: string; na: string; bestand?: string; onderschrift?: string } {
  const re = /<p>\[FOTO:\s*([^\s\]]+?\.(?:jpe?g|png|webp)|[^\s\]]+)\.?\s*(?:\([^)]*\)\s*)?(?:[—–-]|&#x2014;|&mdash;)?\s*(?:[Oo]nderschrift:\s*)?(?:"|“|&quot;|&#x201C;|&ldquo;)?([\s\S]*?)(?:"|”|&quot;|&#x201D;|&rdquo;)?\]<\/p>/;
  const m = html.match(re);
  if (!m || m.index === undefined) return { voor: html, na: '' };
  return {
    voor: html.slice(0, m.index),
    na: html.slice(m.index + m[0].length),
    bestand: m[1],
    onderschrift: m[2].trim() || undefined,
  };
}
