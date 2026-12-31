// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 1 (Adhyayas 1–20)
// Combines Part 1 (Adhyayas 1–10) and Part 2 (Adhyayas 11–20): 200 interleaved classical Sanskrit shlokas (10 per Adhyaya).
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_1_PART_1_ENRICHMENT } from './deviBhagavataSkandha1EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_1_PART_2_ENRICHMENT } from './deviBhagavataSkandha1EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_1_PART_1_BLOCKS } from './deviBhagavataSkandha1Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_1_PART_2_BLOCKS } from './deviBhagavataSkandha1Part2Data';

export const DEVI_BHAGAVATA_SKANDHA_1_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-1',
  title: '१. प्रथम स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_1_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_1_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_1_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_1_PART_2_ENRICHMENT
    ),
  ],
};
