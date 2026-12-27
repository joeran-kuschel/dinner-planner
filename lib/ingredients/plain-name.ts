/**
 * The plain name a typed one stands for, given what is on the page. Safe for client code.
 */

import { singularCandidates } from "@/lib/ingredients/plurals";
import { PREPARED_AT_HOME, spellingKey, withoutPreparation, withoutSize } from "@/lib/ingredients/wording";

/** Spellings the dictionary learned together with the wording rules: a merge saved for one predates them. */
const ADDED_SPELLINGS: ReadonlySet<string> = new Set(["kosher salt"]);

export function createPlainName({
  dictionary,
  typed,
  separate,
}: {
  /** Every dictionary name (normalised) with the id of its group. */
  dictionary: ReadonlyMap<string, string>;
  /** Every name on the page (normalised), without those kept separate. */
  typed: readonly string[];
  separate: ReadonlySet<string>;
}) {
  const bySpelling = new Map([...dictionary.keys()].map((name) => [spellingKey(name), name]));
  /** The dictionary's name for another spelling of it ("olive-oil" → "olive oil"), or the name itself. */
  const inDictionary = (name: string) => (dictionary.has(name) ? name : (bySpelling.get(spellingKey(name)) ?? name));

  // A name shortened to its plain form counts as on the list only when two entries share it ("large quinces", "small quinces").
  const shortened = [...new Set(typed)].filter((name) => withoutSize(name) !== name).map(withoutSize);
  const present = new Set([...typed, ...shortened.filter((name, index) => shortened.indexOf(name) !== index)]);
  // Of the spellings of one name on the list, the first in order stands for all of them ("beluga linsen" before "beluga-linsen").
  const spellingOnList = new Map<string, string>();
  for (const name of [...present].sort().reverse()) spellingOnList.set(spellingKey(name), name);

  const forms = (name: string) => [name, ...singularCandidates(name)];
  /** Whether a name is in the dictionary or on the list, in the singular or as typed. */
  const known = (name: string) => !separate.has(name) && forms(name).some((form) => dictionary.has(form) || present.has(form));
  const produce = (name: string) =>
    !separate.has(name) && forms(name).some((form) => PREPARED_AT_HOME.has(dictionary.get(form) ?? ""));

  /** The name without the words that change nothing, in one spelling. A name kept separate stays as typed. */
  const plainName = (own: string): string => {
    if (separate.has(own)) return own;
    const spelled = inDictionary(own);
    // What the dictionary knows as a whole stays as it is ("chopped tomatoes" are a tin).
    if (dictionary.has(spelled)) return separate.has(spelled) ? own : spelled;
    const sized = inDictionary(withoutSize(own));
    if (sized !== own && known(sized)) return sized;
    const prepared = inDictionary(withoutPreparation(own));
    if (prepared !== own && produce(prepared)) return prepared;
    const first = spellingOnList.get(spellingKey(own));
    return first && !separate.has(first) ? first : own;
  };

  /**
   * Whether the name counts as another only through these rules ("small tomatoes", "beluga-linsen", "kosher salt").
   * A merge saved for it was made when it was a line of its own, so it must not move the plain name too.
   */
  const joinedByWording = (own: string) => ADDED_SPELLINGS.has(own) || (!dictionary.has(own) && plainName(own) !== own);

  return { plainName, joinedByWording, present };
}
