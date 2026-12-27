/**
 * Words of an ingredient name that do not change what is bought, and spellings of one name. Safe for client code.
 *
 * `createCanonicaliser` drops them only when what is left is a name it knows (the dictionary or the list itself),
 * so "large onion" is onion while a name nobody else uses stays as typed. Words that change the purchase ("fresh",
 * "dried", "ground", "smoked", "frozen", colours) are in none of these lists.
 */

/** Size and ripeness, in English and German. */
const SIZE_WORDS = new Set([
  "large", "small", "medium", "medium-sized", "big", "ripe",
  "große", "großer", "großes", "großen", "kleine", "kleiner", "kleines", "kleinen",
  "mittelgroße", "mittelgroßer", "mittelgroßes", "mittelgroßen", "reife", "reifer", "reifes", "reifen",
]);

/** What is done to it at home. Only for produce (`PREPARED_AT_HOME`): chopped tomatoes and minced beef are bought so. */
const PREPARATION_WORDS = new Set([
  "chopped", "sliced", "diced", "minced", "peeled", "finely", "roughly", "coarsely", "thinly",
  "gehackt", "gehackte", "gehackter", "gehacktes", "gewürfelt", "gewürfelte", "gewürfelter", "geschnitten", "geschnittene",
  "geschält", "geschälte", "fein", "feine", "grob",
]);

/** The dictionary groups that are bought whole and prepared at home. */
export const PREPARED_AT_HOME: ReadonlySet<string> = new Set([
  "onion", "red-onion", "shallot", "garlic", "garlic-clove", "carrot", "potato", "parsnip", "parsley", "ginger", "mushrooms",
]);

/** Names where a size word is part of what the thing is (broad beans). */
const WHOLE_NAMES = new Set(["große bohnen", "large beans"]);

/** Fillers around a name: "etwas Pfeffer aus der Mühle", "Olivenöl und etwas mehr zum Einfetten". */
const FILLERS = [
  /^etwas /,
  / aus der mühle$/,
  / from the mill$/,
  / (?:to taste|nach geschmack)$/,
  // Only when nothing else is named after it: "plus extra butter for greasing" also asks for butter.
  /,? (?:und|and) (?:etwas|some|a little) (?:mehr|more|extra)(?: (?:zum|zur|for) .*)?$/,
  /,? plus (?:extra|more)(?: (?:for|to) .*)?$/,
];

const withoutFillers = (name: string) => FILLERS.reduce((text, filler) => text.replace(filler, ""), name);

const withoutWords = (name: string, words: ReadonlySet<string>) =>
  name.split(/[ ,]+/).filter((word) => !words.has(word)).join(" ");

/** The name without fillers and size words; the name itself when there is nothing to drop. */
export function withoutSize(name: string): string {
  if (WHOLE_NAMES.has(name)) return name;
  const trimmed = withoutFillers(name);
  const bare = withoutWords(trimmed, SIZE_WORDS);
  return bare === withoutWords(trimmed, new Set()) ? trimmed : bare || name;
}

/** The name without fillers, size and preparation words; the caller checks that what is left is produce. */
export function withoutPreparation(name: string): string {
  return withoutWords(withoutSize(name), PREPARATION_WORDS) || name;
}

/** The same for every spelling of a name: hyphens and spaces do not count, and chilli, chile and chili are one. */
export const spellingKey = (name: string) => name.replace(/chill?i|chile\b/g, "chili").replace(/[\s-]/g, "");
