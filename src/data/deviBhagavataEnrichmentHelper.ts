// Pure helper to inject Adhyaya-level Kathavachak enrichment (दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, भजन)
// right at the end of each Adhyaya without disturbing interleaved Sanskrit shlokas or their bhavartha.
import type { AgnisthapanaBlock } from './agnisthapanaData';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

function parseAdhyayaNumber(heading: string): number | null {
  const m = heading.match(/^अध्याय\s+([०-९0-9]+)/);
  if (!m) return null;
  const ascii = m[1].replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
  const num = Number.parseInt(ascii, 10);
  return Number.isFinite(num) ? num : null;
}

export function injectDeviBhagavataEnrichment(
  blocks: AgnisthapanaBlock[],
  enrichmentMap: Record<number, AgnisthapanaBlock[]>
): AgnisthapanaBlock[] {
  const result: AgnisthapanaBlock[] = [];
  let currentAdhyaya: number | null = null;

  for (const block of blocks) {
    if (block.kind === 'h3' && block.text.startsWith('अध्याय ')) {
      if (currentAdhyaya !== null && enrichmentMap[currentAdhyaya]) {
        result.push(...enrichmentMap[currentAdhyaya]);
      }
      currentAdhyaya = parseAdhyayaNumber(block.text);
    }
    result.push(block);
  }

  if (currentAdhyaya !== null && enrichmentMap[currentAdhyaya]) {
    result.push(...enrichmentMap[currentAdhyaya]);
  }

  return result;
}
