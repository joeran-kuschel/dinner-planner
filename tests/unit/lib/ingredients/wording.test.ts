import { describe, expect, it } from "vitest";
import { NAME_GROUPS } from "@/lib/ingredients/names";
import { PREPARED_AT_HOME, spellingKey, withoutPreparation, withoutSize } from "@/lib/ingredients/wording";

describe("withoutSize", () => {
  it.each([
    ["large onion", "onion"],
    ["ripe medium tomatoes", "tomatoes"],
    ["mittelgroße rote zwiebel", "rote zwiebel"],
    ["etwas pfeffer aus der mühle", "pfeffer"],
    ["salt to taste", "salt"],
    ["olivenöl und etwas mehr zum einfetten", "olivenöl"],
    ["flour, plus extra for dusting", "flour"],
    ["black pepper from the mill", "black pepper"],
    ["salz nach geschmack", "salz"],
    ["parmesan, plus more to serve", "parmesan"],
    ["olive oil and some more for frying", "olive oil"],
  ])("turns %j into %j", (name, expected) => {
    expect(withoutSize(name)).toBe(expected);
  });

  it.each(["onion", "große bohnen", "large beans", "flour, plus extra butter for greasing", "olivenöl und etwas mehr butter", "fresh parsley", "dried parsley", "ground cumin", "salz und pfeffer", "large"])(
    "leaves %j alone",
    (name) => {
      expect(withoutSize(name)).toBe(name);
    },
  );
});

describe("withoutPreparation", () => {
  it.each([
    ["finely chopped large onion", "onion"],
    ["minced garlic", "garlic"],
    ["gehackte petersilie", "petersilie"],
    ["garlic, minced", "garlic"],
    ["chopped", "chopped"],
  ])("turns %j into %j", (name, expected) => {
    expect(withoutPreparation(name)).toBe(expected);
  });
});

describe("spellingKey", () => {
  it.each([
    ["beluga-linsen", "beluga linsen"],
    ["thai-basilikum", "thaibasilikum"],
    ["red chilli powder", "red chili powder"],
    ["chile flakes", "chilli flakes"],
  ])("is the same for %j and %j", (a, b) => {
    expect(spellingKey(a)).toBe(spellingKey(b));
  });

  it("never makes two dictionary groups look alike", () => {
    const owners = new Map<string, Set<string>>();
    for (const group of NAME_GROUPS) {
      for (const name of [...group.en, ...group.de]) {
        const key = spellingKey(name.toLowerCase());
        owners.set(key, (owners.get(key) ?? new Set()).add(group.id));
      }
    }
    expect([...owners].filter(([, groups]) => groups.size > 1)).toEqual([]);
  });
});

describe("PREPARED_AT_HOME", () => {
  it("names only groups the dictionary has", () => {
    const ids = new Set(NAME_GROUPS.map((group) => group.id));
    expect([...PREPARED_AT_HOME].filter((id) => !ids.has(id))).toEqual([]);
  });
});
