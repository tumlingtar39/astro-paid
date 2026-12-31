// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 4 (Adhyayas 1–25)
// Combines Parts 1–3 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_1_ENRICHMENT } from './deviBhagavataSkandha4EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_2_ENRICHMENT } from './deviBhagavataSkandha4EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_3_ENRICHMENT } from './deviBhagavataSkandha4EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_1_BLOCKS } from './deviBhagavataSkandha4Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_2_BLOCKS } from './deviBhagavataSkandha4Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_4_PART_3_BLOCKS } from './deviBhagavataSkandha4Part3Data';

export const DEVI_BHAGAVATA_SKANDHA_4_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-4',
  title: '४. चतुर्थ स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_4_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_4_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_4_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_4_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_4_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_4_PART_3_ENRICHMENT
    ),
  ],
};
