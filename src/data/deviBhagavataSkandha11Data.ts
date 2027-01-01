// Complete Kathavachak-style Nepali narration of Srimad Devi Bhagavata Purana — Skandha 11 (Adhyayas 1–24)
// Covers Sadachara, morning discipline, bathing, Rudraksha origin & 1–14 mukhi, Bhasma/Tripundra, Sandhyavandana, Pranayama, Gayatri, Japa, Panchamahayajna, Ahara, speech, Guru/parents seva, Svadhyaya, charity, non-violence, mind purity, householder duty, festivals, and Devi worship.
// Combines Parts 1–4 with pure Nepali दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, and भजन.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_1_ENRICHMENT } from './deviBhagavataSkandha11EnrichmentPart1';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_2_ENRICHMENT } from './deviBhagavataSkandha11EnrichmentPart2';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_3_ENRICHMENT } from './deviBhagavataSkandha11EnrichmentPart3';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_4_ENRICHMENT } from './deviBhagavataSkandha11EnrichmentPart4';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_1_BLOCKS } from './deviBhagavataSkandha11Part1Data';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_2_BLOCKS } from './deviBhagavataSkandha11Part2Data';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_3_BLOCKS } from './deviBhagavataSkandha11Part3Data';
import { DEVI_BHAGAVATA_SKANDHA_11_PART_4_BLOCKS } from './deviBhagavataSkandha11Part4Data';

export const DEVI_BHAGAVATA_SKANDHA_11_CHAPTER: AgnisthapanaChapter = {
  id: 'devi-bhagavata-skandha-11',
  title: '११. एकादश स्कन्ध',
  blocks: [
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_11_PART_1_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_11_PART_1_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_11_PART_2_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_11_PART_2_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_11_PART_3_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_11_PART_3_ENRICHMENT
    ),
    ...injectDeviBhagavataEnrichment(
      DEVI_BHAGAVATA_SKANDHA_11_PART_4_BLOCKS,
      DEVI_BHAGAVATA_SKANDHA_11_PART_4_ENRICHMENT
    ),
  ],
};
