// Static reference data for /learn. No LLM calls: this page loads instantly.
// Orthography: Central Igbo (Igbo Izugbe), Onwu (Ọnwụ) with sub-dots.

export type LetterKind = "vowel-light" | "vowel-heavy" | "digraph" | "consonant";

export type Letter = {
  upper: string;
  lower: string;
  kind: LetterKind;
  phonetic: string;
  example: { igbo: string; english: string };
};

export const ALPHABET: Letter[] = [
  { upper: "A", lower: "a", kind: "vowel-light", phonetic: "like 'a' in father", example: { igbo: "aka", english: "hand" } },
  { upper: "B", lower: "b", kind: "consonant", phonetic: "like 'b' in bat", example: { igbo: "bụọ", english: "to be" } },
  { upper: "CH", lower: "ch", kind: "digraph", phonetic: "like 'ch' in chair", example: { igbo: "chi", english: "God / personal spirit" } },
  { upper: "D", lower: "d", kind: "consonant", phonetic: "like 'd' in dog", example: { igbo: "dị", english: "to be (a state)" } },
  { upper: "E", lower: "e", kind: "vowel-heavy", phonetic: "like 'e' in bed", example: { igbo: "eze", english: "tooth / king" } },
  { upper: "F", lower: "f", kind: "consonant", phonetic: "like 'f' in fan", example: { igbo: "fọdụ", english: "remain / some" } },
  { upper: "G", lower: "g", kind: "consonant", phonetic: "like 'g' in go", example: { igbo: "gị", english: "you (singular)" } },
  { upper: "GB", lower: "gb", kind: "digraph", phonetic: "'g' and 'b' said together, lips closed (one sound)", example: { igbo: "agbọghọbịa", english: "young woman" } },
  { upper: "GH", lower: "gh", kind: "digraph", phonetic: "a soft, voiced 'gh' from the back of the throat", example: { igbo: "ugha", english: "lie / falsehood" } },
  { upper: "GW", lower: "gw", kind: "digraph", phonetic: "'g' with rounded lips, like 'gw' in Gwen", example: { igbo: "gwa", english: "tell" } },
  { upper: "H", lower: "h", kind: "consonant", phonetic: "like 'h' in hat", example: { igbo: "hụ", english: "see" } },
  { upper: "I", lower: "i", kind: "vowel-heavy", phonetic: "like 'ee' in see", example: { igbo: "isi", english: "head" } },
  { upper: "Ị", lower: "ị", kind: "vowel-light", phonetic: "like 'i' in sit, a lighter, more relaxed vowel", example: { igbo: "ịhụnanya", english: "love" } },
  { upper: "J", lower: "j", kind: "consonant", phonetic: "like 'j' in jam", example: { igbo: "jee", english: "go" } },
  { upper: "K", lower: "k", kind: "consonant", phonetic: "like 'k' in kite", example: { igbo: "kedu", english: "how / where" } },
  { upper: "KP", lower: "kp", kind: "digraph", phonetic: "'k' and 'p' said together, lips closed (one sound)", example: { igbo: "akpa", english: "bag" } },
  { upper: "KW", lower: "kw", kind: "digraph", phonetic: "like 'qu' in queen", example: { igbo: "kwuo", english: "say" } },
  { upper: "L", lower: "l", kind: "consonant", phonetic: "like 'l' in lamp", example: { igbo: "ala", english: "land / ground" } },
  { upper: "M", lower: "m", kind: "consonant", phonetic: "like 'm' in map", example: { igbo: "mmiri", english: "water" } },
  { upper: "N", lower: "n", kind: "consonant", phonetic: "like 'n' in net", example: { igbo: "nne", english: "mother" } },
  { upper: "Ṅ", lower: "ṅ", kind: "consonant", phonetic: "like 'ng' in sing", example: { igbo: "ṅụọ", english: "drink" } },
  { upper: "NW", lower: "nw", kind: "digraph", phonetic: "'n' and 'w' blended, like 'nw' in 'unwind'", example: { igbo: "nwa", english: "child" } },
  { upper: "NY", lower: "ny", kind: "digraph", phonetic: "like 'ny' in canyon", example: { igbo: "nye", english: "give" } },
  { upper: "O", lower: "o", kind: "vowel-heavy", phonetic: "like 'o' in go (without the glide)", example: { igbo: "oge", english: "time" } },
  { upper: "Ọ", lower: "ọ", kind: "vowel-light", phonetic: "like 'aw' in law", example: { igbo: "ọrụ", english: "work" } },
  { upper: "P", lower: "p", kind: "consonant", phonetic: "like 'p' in pot", example: { igbo: "pịa", english: "press / knock" } },
  { upper: "R", lower: "r", kind: "consonant", phonetic: "a light flap, like the 'tt' in butter", example: { igbo: "rie", english: "eat" } },
  { upper: "S", lower: "s", kind: "consonant", phonetic: "like 's' in sun", example: { igbo: "sie", english: "cook" } },
  { upper: "SH", lower: "sh", kind: "digraph", phonetic: "like 'sh' in shoe (mostly in loanwords)", example: { igbo: "shuga", english: "sugar (loanword)" } },
  { upper: "T", lower: "t", kind: "consonant", phonetic: "like 't' in top", example: { igbo: "taa", english: "today" } },
  { upper: "U", lower: "u", kind: "vowel-heavy", phonetic: "like 'oo' in food", example: { igbo: "uche", english: "mind / thought" } },
  { upper: "Ụ", lower: "ụ", kind: "vowel-light", phonetic: "like 'u' in put, a lighter, more relaxed vowel", example: { igbo: "ụlọ", english: "house" } },
  { upper: "V", lower: "v", kind: "consonant", phonetic: "like 'v' in van (mostly in loanwords)", example: { igbo: "vitamin", english: "vitamin (loanword)" } },
  { upper: "W", lower: "w", kind: "consonant", phonetic: "like 'w' in water", example: { igbo: "waa", english: "split / tear" } },
  { upper: "Y", lower: "y", kind: "consonant", phonetic: "like 'y' in yes", example: { igbo: "ya", english: "he / she / it" } },
  { upper: "Z", lower: "z", kind: "consonant", phonetic: "like 'z' in zoo", example: { igbo: "zụta", english: "buy" } },
];

export const DIGRAPHS = ["ch", "gb", "gh", "gw", "kp", "kw", "nw", "ny", "sh"];

// ---------- Numbers 1 to 100 ----------

export type IgboNumber = {
  n: number;
  igbo: string;
  breakdown: string; // e.g. "Iri abụọ (20) + na (and) + anọ (4)"
};

const UNITS = ["", "otu", "abụọ", "atọ", "anọ", "ise", "isii", "asaa", "asatọ", "itoolu", "iri"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function build(n: number): IgboNumber {
  if (n <= 10) return { n, igbo: cap(UNITS[n]), breakdown: n === 10 ? "Iri = ten" : `${cap(UNITS[n])} = ${n}` };
  if (n === 100) return { n, igbo: "Narị", breakdown: "Narị = one hundred (otu narị)" };
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  if (n < 20) {
    return {
      n,
      igbo: `Iri na ${UNITS[unit]}`,
      breakdown: `Iri (10) + na (and) + ${UNITS[unit]} (${unit})`,
    };
  }
  const tensWord = `iri ${UNITS[tens]}`;
  if (unit === 0) return { n, igbo: cap(tensWord), breakdown: `Iri (10) × ${UNITS[tens]} (${tens}) = ${n}` };
  return {
    n,
    igbo: `${cap(tensWord)} na ${UNITS[unit]}`,
    breakdown: `${cap(tensWord)} (${tens * 10}) + na (and) + ${UNITS[unit]} (${unit})`,
  };
}

export const NUMBERS: IgboNumber[] = Array.from({ length: 100 }, (_, i) => build(i + 1));

// ---------- Language rules ----------

export type RuleCard = {
  id: string;
  title: string;
  igboTitle: string;
  summary: string;
  points: string[];
  examples: { igbo: string; english: string; note?: string }[];
};

export const RULES: RuleCard[] = [
  {
    id: "vowel-harmony",
    title: "Vowel harmony",
    igboTitle: "Ndakọrịta Ụdaume",
    summary:
      "Igbo has eight vowels in two groups. Inside a standard Central Igbo word, vowels are normally drawn from one group, not mixed.",
    points: [
      "Light group (dotted, plus a): a, ị, ọ, ụ",
      "Heavy group (undotted): e, i, o, u",
      "Prefixes and suffixes usually change to match the vowel group of the root word.",
      "If you hear a word 'sounding wrong', check whether it mixes light and heavy vowels.",
    ],
    examples: [
      { igbo: "ị rịọ", english: "you ask (light group)" },
      { igbo: "i rie", english: "you eat (heavy group)", note: "The pronoun prefix switches from ị to i to match the root." },
      { igbo: "ọ gbara ọsọ", english: "he/she ran (light group)" },
      { igbo: "o rie nri", english: "he/she ate food (heavy group)" },
    ],
  },
  {
    id: "tones",
    title: "Tones and diacritics",
    igboTitle: "Ụdaolu",
    summary:
      "Igbo is tonal. Pitch changes meaning, and sub-dots change which sound you are saying. Two words that look nearly alike can mean very different things.",
    points: [
      "Three tones: High (á), Low (à) and Downstep (ā, a high tone lowered slightly after another high).",
      "Sub-dots (ị, ọ, ụ) and the dotted ṅ are separate letters, not decoration: removing them changes the word.",
      "Everyday writing often leaves tone marks off, so learn tones by listening to words in context.",
    ],
    examples: [
      { igbo: "ákwá", english: "cry" },
      { igbo: "ákwà", english: "cloth" },
      { igbo: "àkwá", english: "egg" },
      { igbo: "àkwà", english: "bed / bridge" },
      { igbo: "ụkwụ", english: "leg / foot" },
      { igbo: "ukwu", english: "big / great", note: "Same letters, sub-dots swapped: a completely different word." },
      { igbo: "ọkụ", english: "fire / light" },
      { igbo: "oku", english: "clay pot", note: "Minimal pair as given in the app brief. Worth confirming with a native speaker." },
    ],
  },
  {
    id: "syllables",
    title: "Syllable structure",
    igboTitle: "Nhazi Mkpụrụokwu",
    summary:
      "Igbo syllables are simple. They end in a vowel or a syllabic nasal, and the language has no consonant clusters like English 'str' or 'nds'.",
    points: [
      "Common shapes: V (a), CV (ma), and a syllabic nasal on its own (m, n).",
      "Every syllable ends in a vowel or a syllabic nasal (m or n).",
      "Digraphs (gb, kp, gw, kw, nw, ny, ch, gh, sh) are single consonant sounds, so 'gba' is one syllable, not two.",
      "When you meet two consonants together, one is probably a digraph or a syllabic nasal (as in mmiri: m-mi-ri).",
    ],
    examples: [
      { igbo: "Nde-wo", english: "hello", note: "N-de-wo: three syllables when a nasal stands alone" },
      { igbo: "mmiri", english: "water", note: "m-mi-ri" },
      { igbo: "a-gbọ-ghọ-bị-a", english: "young woman", note: "gb and gh each count as one consonant" },
      { igbo: "Ị bọọ-la chi", english: "Good morning (literally: have you woken well)" },
    ],
  },
  {
    id: "sentence-order",
    title: "Sentence order and pronouns",
    igboTitle: "Usoro Ahịrịokwu na Ọnọdụ Aha",
    summary:
      "Igbo sentences follow Subject-Verb-Object order, like English. Tense and negation are added to the verb with small suffixes rather than extra helper words.",
    points: [
      "Pronouns: M / Mụ (I), Gị (you), Ya (he / she / it), Anyị (we), Unu (you, plural), Ha (they).",
      "Past tense: add the suffix -rV to the root, repeating the root vowel (gba → gbara).",
      "Negation: add -ghị to the root (gba → gbaghị).",
      "Future uses ga-: Ọ ga-agba ọsọ = he/she will run.",
    ],
    examples: [
      { igbo: "Ọ gbara ọsọ.", english: "He/she ran." },
      { igbo: "Ọ gbaghị ọsọ.", english: "He/she did not run." },
      { igbo: "Achọghị m nri.", english: "I do not want food." },
      { igbo: "Anyị na-eri nri.", english: "We are eating food." },
    ],
  },
];
