// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 9 (Adhyayas 1–50)
// Covers Panchaprakriti (Durga, Lakshmi, Saraswati, Savitri, Radha), Saraswati–Lakshmi–Ganga, Tulasi–Shalagram–Shankhachuda,
// Savitri–Satyavan–Yama Dharma Samvada, Swaha, Swadha, Dakshina, Shashthi, Manasa, Mangalchandika, divine qualities, Radha Prema & Trimurti Shakti.
// Combines Parts 1–5 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_1_ENRICHMENT } from './deviBhagavataSkandha9EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_2_ENRICHMENT } from './deviBhagavataSkandha9EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_3_ENRICHMENT } from './deviBhagavataSkandha9EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_4_ENRICHMENT } from './deviBhagavataSkandha9EnrichmentPart4';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_5_ENRICHMENT } from './deviBhagavataSkandha9EnrichmentPart5';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_1_BLOCKS } from './deviBhagavataSkandha9Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_2_BLOCKS } from './deviBhagavataSkandha9Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_3_BLOCKS } from './deviBhagavataSkandha9Part3Data';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_4_BLOCKS } from './deviBhagavataSkandha9Part4Data';
import { DEVI_BHAGAVATA_SKANDHA_9_PART_5_BLOCKS } from './deviBhagavataSkandha9Part5Data';

export const DEVI_BHAGAVATA_SKANDHA_9_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-9',
  title: '९. नवम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_9_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_9_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_9_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_9_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_9_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_9_PART_3_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_9_PART_4_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_9_PART_4_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_9_PART_5_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_9_PART_5_ENRICHMENT
    ),
  ],
};
