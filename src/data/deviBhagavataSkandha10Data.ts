// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 10 (Adhyayas 1–13)
// Covers Svayambhuva Manu, 14 Manvantaras, Vindhyachala & Agastya, Himalaya–Ganga, Arunasura's penance & pride, and Bhramari Devi avatar.
// Combines Parts 1–2 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_10_PART_1_ENRICHMENT } from './deviBhagavataSkandha10EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_10_PART_2_ENRICHMENT } from './deviBhagavataSkandha10EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_10_PART_1_BLOCKS } from './deviBhagavataSkandha10Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_10_PART_2_BLOCKS } from './deviBhagavataSkandha10Part2Data';

export const DEVI_BHAGAVATA_SKANDHA_10_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-10',
  title: '१०. दशम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_10_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_10_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_10_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_10_PART_2_ENRICHMENT
    ),
  ],
};
