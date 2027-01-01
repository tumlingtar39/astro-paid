// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 7 (Adhyayas 1–40)
// Includes Suryavamsha, Sukanya–Chyavana, Shakambhari, Durga, Dashamahavidya, and complete Sri Devi Gita (A31–40).
// Combines Parts 1–4 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_1_ENRICHMENT } from './deviBhagavataSkandha7EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_2_ENRICHMENT } from './deviBhagavataSkandha7EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_3_ENRICHMENT } from './deviBhagavataSkandha7EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_4_ENRICHMENT } from './deviBhagavataSkandha7EnrichmentPart4';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_1_BLOCKS } from './deviBhagavataSkandha7Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_2_BLOCKS } from './deviBhagavataSkandha7Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_3_BLOCKS } from './deviBhagavataSkandha7Part3Data';
import { DEVI_BHAGAVATA_SKANDHA_7_PART_4_BLOCKS } from './deviBhagavataSkandha7Part4Data';

export const DEVI_BHAGAVATA_SKANDHA_7_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-7',
  title: '७. सप्तम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_7_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_7_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_7_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_7_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_7_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_7_PART_3_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_7_PART_4_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_7_PART_4_ENRICHMENT
    ),
  ],
};
