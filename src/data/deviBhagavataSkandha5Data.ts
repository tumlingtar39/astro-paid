// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 5 (Adhyayas 1–35)
// Combines Parts 1–4 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_1_ENRICHMENT } from './deviBhagavataSkandha5EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_2_ENRICHMENT } from './deviBhagavataSkandha5EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_3_ENRICHMENT } from './deviBhagavataSkandha5EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_4_ENRICHMENT } from './deviBhagavataSkandha5EnrichmentPart4';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_1_BLOCKS } from './deviBhagavataSkandha5Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_2_BLOCKS } from './deviBhagavataSkandha5Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_3_BLOCKS } from './deviBhagavataSkandha5Part3Data';
import { DEVI_BHAGAVATA_SKANDHA_5_PART_4_BLOCKS } from './deviBhagavataSkandha5Part4Data';

export const DEVI_BHAGAVATA_SKANDHA_5_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-5',
  title: '५. पञ्चम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_5_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_5_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_5_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_5_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_5_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_5_PART_3_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_5_PART_4_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_5_PART_4_ENRICHMENT
    ),
  ],
};
