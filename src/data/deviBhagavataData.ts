// Srimad Devi Bhagavata Mahapurana — Mahatmya, Parayana Vidhi & 12 Skandhas Nepali Kathasar
// Original classical Nepali summaries/bhavartha accompanied by traditional public-domain Sanskrit shlokas.
import type { AgnisthapanaChapter } from './agnisthapanaData';
import { injectDeviBhagavataEnrichment } from './deviBhagavataEnrichmentHelper';
import { DEVI_BHAGAVATA_MAHATMYA_CHAPTER } from './deviBhagavataMahatmyaData';
import { DEVI_BHAGAVATA_PARAYANA_CHAPTER } from './deviBhagavataParayanaData';
import { DEVI_BHAGAVATA_SKANDHA_1_CHAPTER } from './deviBhagavataSkandha1Data';
import { DEVI_BHAGAVATA_SKANDHA_2_CHAPTER } from './deviBhagavataSkandha2Data';
import { DEVI_BHAGAVATA_SKANDHA_2_ENRICHMENT } from './deviBhagavataSkandha2Enrichment';
import { DEVI_BHAGAVATA_SKANDHA_3_CHAPTER } from './deviBhagavataSkandha3Data';
import { DEVI_BHAGAVATA_SKANDHA_4_CHAPTER } from './deviBhagavataSkandha4Data';
import { DEVI_BHAGAVATA_SKANDHA_5_CHAPTER } from './deviBhagavataSkandha5Data';
import { DEVI_BHAGAVATA_SKANDHA_6_CHAPTER } from './deviBhagavataSkandha6Data';
import { DEVI_BHAGAVATA_SKANDHA_7_CHAPTER } from './deviBhagavataSkandha7Data';
import { DEVI_BHAGAVATA_SKANDHA_8_CHAPTER } from './deviBhagavataSkandha8Data';
import { DEVI_BHAGAVATA_SKANDHA_9_CHAPTER } from './deviBhagavataSkandha9Data';
import { DEVI_BHAGAVATA_SKANDHA_10_CHAPTER } from './deviBhagavataSkandha10Data';
import { DEVI_BHAGAVATA_SKANDHA_11_CHAPTER } from './deviBhagavataSkandha11Data';
import { DEVI_BHAGAVATA_SKANDHA_12_CHAPTER } from './deviBhagavataSkandha12Data';

const ENRICHED_SKANDHA_2_CHAPTER: AgnisthapanaChapter = {
  ...DEVI_BHAGAVATA_SKANDHA_2_CHAPTER,
  title: '२. द्वितीय स्कन्ध',
  blocks: injectDeviBhagavataEnrichment(
    DEVI_BHAGAVATA_SKANDHA_2_CHAPTER.blocks,
    DEVI_BHAGAVATA_SKANDHA_2_ENRICHMENT
  ),
};

export const DEVI_BHAGAVATA_CHAPTERS: AgnisthapanaChapter[] = [
  DEVI_BHAGAVATA_MAHATMYA_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_1_CHAPTER,
  ENRICHED_SKANDHA_2_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_3_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_4_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_5_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_6_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_7_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_8_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_9_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_10_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_11_CHAPTER,
  DEVI_BHAGAVATA_SKANDHA_12_CHAPTER,
  DEVI_BHAGAVATA_PARAYANA_CHAPTER,
];
