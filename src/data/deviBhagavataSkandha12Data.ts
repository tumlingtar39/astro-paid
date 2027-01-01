// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 12 (Adhyayas 1–14)
// Covers Gayatri 24-syllable mystery, Tattva-darshana, Bhuvanesvari identity, Kavacha, Hridaya, Sahasranama essence, Manidvipa, Janamejaya's fulfillment, and full Mahapurana conclusion.
// Combines Parts 1–2 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_12_PART_1_ENRICHMENT } from './deviBhagavataSkandha12EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_12_PART_2_ENRICHMENT } from './deviBhagavataSkandha12EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_12_PART_1_BLOCKS } from './deviBhagavataSkandha12Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_12_PART_2_BLOCKS } from './deviBhagavataSkandha12Part2Data';

export const DEVI_BHAGAVATA_SKANDHA_12_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-12',
  title: '१२. द्वादश स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_12_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_12_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_12_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_12_PART_2_ENRICHMENT
    ),
  ],
};
