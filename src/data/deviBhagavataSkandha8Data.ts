// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 8 (Adhyayas 1–24)
// Covers Bhuvanakosha, Priyavrata, Varaha Avatar, 7 Dvipas & Oceans, Meru, Ganga descent, Bharatavarsha, Navagraha, 14 Lokas & Kalachakra.
// Combines Parts 1–2 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_8_PART_1_ENRICHMENT } from './deviBhagavataSkandha8EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_8_PART_2_ENRICHMENT } from './deviBhagavataSkandha8EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_8_PART_1_BLOCKS } from './deviBhagavataSkandha8Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_8_PART_2_BLOCKS } from './deviBhagavataSkandha8Part2Data';

export const DEVI_BHAGAVATA_SKANDHA_8_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-8',
  title: '८. अष्टम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_8_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_8_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_8_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_8_PART_2_ENRICHMENT
    ),
  ],
};
