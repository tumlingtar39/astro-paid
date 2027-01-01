// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 6 (Adhyayas 1–31)
// Combines Parts 1–3 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_1_ENRICHMENT } from './deviBhagavataSkandha6EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_2_ENRICHMENT } from './deviBhagavataSkandha6EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_3_ENRICHMENT } from './deviBhagavataSkandha6EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_1_BLOCKS } from './deviBhagavataSkandha6Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_2_BLOCKS } from './deviBhagavataSkandha6Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_6_PART_3_BLOCKS } from './deviBhagavataSkandha6Part3Data';

export const DEVI_BHAGAVATA_SKANDHA_6_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-6',
  title: '६. षष्ठ स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_6_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_6_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_6_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_6_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_6_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_6_PART_3_ENRICHMENT
    ),
  ],
};
