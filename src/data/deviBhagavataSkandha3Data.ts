// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 3 (Adhyayas 1–30)
// Combines Parts 1–3 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_1_ENRICHMENT } from './deviBhagavataSkandha3EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_2_ENRICHMENT } from './deviBhagavataSkandha3EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_3_ENRICHMENT } from './deviBhagavataSkandha3EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_1_BLOCKS } from './deviBhagavataSkandha3Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_2_BLOCKS } from './deviBhagavataSkandha3Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_3_PART_3_BLOCKS } from './deviBhagavataSkandha3Part3Data';

export const DEVI_BHAGAVATA_SKANDHA_3_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-3',
  title: '३. तृतीय स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_3_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_3_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_3_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_3_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_3_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_3_PART_3_ENRICHMENT
    ),
  ],
};
