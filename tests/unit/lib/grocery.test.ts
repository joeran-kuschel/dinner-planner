import { describe, expect, it } from "vitest";
import {
  aggregateIngredients,
  formatGroceryQuantity,
  formatQuantity,
  groceryKey,
  groceryListText,
  groupByCategory,
  type IngredientInput,
  mealSources,
  type MealInput,
} from "@/lib/grocery";
import { type CategoryRow, seededCategory } from "@/lib/grocery-category";
import { createCanonicaliser } from "@/lib/ingredients/canonical";
import { testI18n } from "@/tests/support/i18n";

const en = testI18n("en");
const de = testI18n("de");

const ing = (
  name: string,
  quantity: number | null,
  unit: string | null = null,
  category: CategoryRow = seededCategory("OTHER"),
): IngredientInput => ({ name, quantity, unit, category });

const meal = (
  recipeName: string,
  ingredients: IngredientInput[],
  { servings = 2, recipeServings = 2 }: { servings?: number; recipeServings?: number } = {},
): MealInput => ({
  servings,
  recipe: { name: recipeName, servings: recipeServings, ingredients },
});

/** A one-off dinner planned "for this day only": no recipe, nothing to buy. */
const customMeal = (servings = 2): MealInput => ({ servings, recipe: null });

describe("groceryKey", () => {
  it.each([
    ["Tomatoes", "g", "tomatoes|g"],
    ["  Tomatoes  ", " G ", "tomatoes|g"],
    ["tomatoes", null, "tomatoes|"],
    ["tomatoes", undefined, "tomatoes|"],
    ["tomatoes", "", "tomatoes|"],
    ["Olive Oil", "Tbsp", "olive oil|tbsp"],
  ])("groceryKey(%j, %j) is %j", (name, unit, expected) => {
    expect(groceryKey(name, unit)).toBe(expected);
  });

  it("keeps different units apart", () => {
    expect(groceryKey("tomatoes", "g")).not.toBe(groceryKey("tomatoes", null));
    expect(groceryKey("tomatoes", "g")).not.toBe(groceryKey("tomatoes", "kg"));
  });
});

describe("aggregateIngredients", () => {
  it("returns an empty list for no meals", () => {
    expect(aggregateIngredients([])).toEqual([]);
  });

  it("skips custom meals without a recipe", () => {
    expect(aggregateIngredients([customMeal(), customMeal(4)])).toEqual([]);
  });

  it("returns an empty list for a recipe without ingredients", () => {
    expect(aggregateIngredients([meal("Toast", [])])).toEqual([]);
  });

  it("builds one line per ingredient with key, label, quantity, unit and source", () => {
    expect(aggregateIngredients([meal("Pasta", [ing("Spaghetti", 200, "g")])])).toEqual([
      { key: "spaghetti|g", label: "Spaghetti", quantity: 200, unit: "g", category: seededCategory("OTHER"), sources: ["Pasta"], small: false },
    ]);
  });

  it("ignores ingredients whose name is empty or whitespace", () => {
    const lines = aggregateIngredients([meal("Pasta", [ing("", 1, "g"), ing("   ", 2), ing("Salt", null)])]);
    expect(lines.map((l) => l.label)).toEqual(["Salt"]);
  });

  it("trims the label", () => {
    const [line] = aggregateIngredients([meal("Pasta", [ing("  Basil  ", 1, "bunch")])]);
    expect(line.label).toBe("Basil");
    expect(line.key).toBe("basil|bunch");
  });

  describe("merging", () => {
    it("adds up the same ingredient with the same unit across recipes", () => {
      const lines = aggregateIngredients([
        meal("Pasta", [ing("Tomatoes", 200, "g")]),
        meal("Salad", [ing("Tomatoes", 150, "g")]),
      ]);
      expect(lines).toEqual([
        { key: "tomatoes|g", label: "Tomatoes", quantity: 350, unit: "g", category: seededCategory("OTHER"), sources: ["Pasta", "Salad"], small: false },
      ]);
    });

    it("never merges the same name with a different unit", () => {
      const lines = aggregateIngredients([
        meal("Pasta", [ing("Tomatoes", 200, "g")]),
        meal("Salad", [ing("Tomatoes", 2, null)]),
        meal("Stew", [ing("Tomatoes", 1, "kg")]),
      ]);
      expect(lines).toHaveLength(3);
      expect(lines.map((l) => [l.key, l.quantity])).toEqual(
        expect.arrayContaining([
          ["tomatoes|g", 200],
          ["tomatoes|", 2],
          ["tomatoes|kg", 1],
        ]),
      );
    });

    it("never merges different names with the same unit", () => {
      const lines = aggregateIngredients([meal("Soup", [ing("Onion", 1), ing("Garlic", 1)])]);
      expect(lines).toHaveLength(2);
    });

    it("merges regardless of case and surrounding spaces, keeping the first spelling as label", () => {
      const lines = aggregateIngredients([
        meal("Pasta", [ing("Olive oil", 2, "tbsp")]),
        meal("Salad", [ing("  OLIVE OIL ", 1, " Tbsp ")]),
      ]);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toMatchObject({ label: "Olive oil", quantity: 3, unit: "tbsp", key: "olive oil|tbsp" });
    });

    it("treats a missing unit and an empty unit as the same unit", () => {
      const lines = aggregateIngredients([
        meal("A", [ing("Eggs", 2, null)]),
        meal("B", [ing("Eggs", 3, "")]),
      ]);
      expect(lines).toHaveLength(1);
      expect(lines[0].quantity).toBe(5);
    });

    it("merges duplicates within one recipe and lists the recipe once", () => {
      const lines = aggregateIngredients([meal("Pizza", [ing("Cheese", 100, "g"), ing("Cheese", 50, "g")])]);
      expect(lines).toEqual([
        { key: "cheese|g", label: "Cheese", quantity: 150, unit: "g", category: seededCategory("OTHER"), sources: ["Pizza"], small: false },
      ]);
    });

    it("lists a recipe planned on several days once in the sources but counts it each time", () => {
      const pasta = meal("Pasta", [ing("Spaghetti", 200, "g")]);
      const lines = aggregateIngredients([pasta, pasta, pasta]);
      expect(lines[0]).toMatchObject({ quantity: 600, sources: ["Pasta"] });
    });

    it("keeps the sources in the order the meals come in", () => {
      const lines = aggregateIngredients([
        meal("Zucchini bake", [ing("Salt", 1, "tsp")]),
        meal("Apple pie", [ing("Salt", 1, "tsp")]),
      ]);
      expect(lines[0].sources).toEqual(["Zucchini bake", "Apple pie"]);
    });
  });

  describe("to taste", () => {
    it("keeps a single unquantified ingredient at null", () => {
      const [line] = aggregateIngredients([meal("Soup", [ing("Salt", null)])]);
      expect(line.quantity).toBeNull();
    });

    it.each([
      ["quantified first", [ing("Pepper", 1, "tsp"), ing("Pepper", null, "tsp")]],
      ["unquantified first", [ing("Pepper", null, "tsp"), ing("Pepper", 1, "tsp")]],
      ["unquantified in the middle", [ing("Pepper", 1, "tsp"), ing("Pepper", null, "tsp"), ing("Pepper", 2, "tsp")]],
    ])("one unquantified source makes the whole line null (%s)", (_, ingredients) => {
      const lines = aggregateIngredients(ingredients.map((i, n) => meal(`Recipe ${n}`, [i])));
      expect(lines).toHaveLength(1);
      expect(lines[0].quantity).toBeNull();
      expect(lines[0].sources).toHaveLength(ingredients.length);
    });

    it("does not make other lines unquantified", () => {
      const lines = aggregateIngredients([meal("Soup", [ing("Salt", null), ing("Carrots", 3)])]);
      expect(lines.find((l) => l.label === "Carrots")?.quantity).toBe(3);
    });

    it("keeps a zero quantity as 0, not as to taste", () => {
      const [line] = aggregateIngredients([meal("Soup", [ing("Salt", 0, "g")])]);
      expect(line.quantity).toBe(0);
    });

    it("shows a merged line with an unquantified source as \"to taste\", even with a unit", () => {
      const [line] = aggregateIngredients([
        meal("Bread", [ing("Flour", 500, "g")]),
        meal("Sauce", [ing("Flour", null, "g")]),
      ]);
      expect(formatGroceryQuantity(line, en)).toBe("to taste");
    });

    it("shows a quantified grocery line like formatQuantity", () => {
      expect(formatGroceryQuantity({ quantity: 1.5, unit: "kg", sources: ["Soup"] }, en)).toBe("1.5 kg");
      expect(formatGroceryQuantity({ quantity: 2, unit: null, sources: [] }, en)).toBe("2");
    });

    it("says \"to taste\" in German too", () => {
      expect(formatGroceryQuantity({ quantity: null, unit: "g", sources: ["Soup"] }, de)).toBe("nach Geschmack");
      expect(formatGroceryQuantity({ quantity: 1.5, unit: "kg", sources: ["Soup"] }, de)).toBe("1,5 kg");
    });

    it("keeps the unit of a hand-added extra without an amount", () => {
      expect(formatGroceryQuantity({ quantity: null, unit: "bottles", sources: [] }, en)).toBe("bottles");
      expect(formatGroceryQuantity({ quantity: null, unit: null, sources: [] }, en)).toBe("to taste");
    });
  });

  describe("scaling by servings", () => {
    it.each([
      [2, 2, 200, 200, "same servings"],
      [3, 2, 200, 300, "recipe for 2 planned for 3 → 1.5x"],
      [1, 4, 200, 50, "recipe for 4 planned for 1 → 0.25x"],
      [4, 2, 1.5, 3, "decimal quantities"],
      [1, 3, 1, 1 / 3, "a third"],
      [0, 2, 200, 0, "zero servings planned"],
    ])(
      "planned %i, recipe %i, quantity %d → %d (%s)",
      (servings, recipeServings, quantity, expected) => {
        const [line] = aggregateIngredients([meal("R", [ing("X", quantity, "g")], { servings, recipeServings })]);
        expect(line.quantity).toBeCloseTo(expected, 10);
      },
    );

    it.each([0, -2])("treats a recipe with %i servings as serving 1, instead of dividing by it", (recipeServings) => {
      const [line] = aggregateIngredients([meal("R", [ing("X", 100, "g")], { servings: 3, recipeServings })]);
      expect(line.quantity).toBe(300);
      expect(Number.isFinite(line.quantity)).toBe(true);
    });

    it("scales each meal by its own servings before merging", () => {
      const lines = aggregateIngredients([
        meal("Pasta", [ing("Tomatoes", 200, "g")], { servings: 4, recipeServings: 2 }), // 400
        meal("Salad", [ing("Tomatoes", 100, "g")], { servings: 1, recipeServings: 4 }), // 25
      ]);
      expect(lines[0].quantity).toBe(425);
    });

    it("does not scale an unquantified ingredient", () => {
      const [line] = aggregateIngredients([meal("R", [ing("Salt", null)], { servings: 6, recipeServings: 2 })]);
      expect(line.quantity).toBeNull();
    });
  });

  describe("sorting", () => {
    it("sorts lines alphabetically by label, ignoring case", () => {
      const lines = aggregateIngredients([
        meal("R", [ing("carrots", 1), ing("Apples", 1), ing("bananas", 1), ing("Zucchini", 1)]),
      ]);
      expect(lines.map((l) => l.label)).toEqual(["Apples", "bananas", "carrots", "Zucchini"]);
    });
  });

  it("does not modify its input", () => {
    const meals = [meal("Pasta", [ing("Tomatoes", 200, "g")]), meal("Salad", [ing("Tomatoes", 100, "g")])];
    const snapshot = structuredClone(meals);
    aggregateIngredients(meals);
    expect(meals).toEqual(snapshot);
  });
});

describe("formatQuantity", () => {
  it.each([
    [2, null, "2"],
    [2.0, "g", "2 g"],
    [1.5, "kg", "1.5 kg"],
    [1 / 3, "cup", "0.33 cup"],
    [2 / 3, null, "0.67"],
    [0.1 + 0.2, "l", "0.3 l"],
    [0.005, "kg", "0.01 kg"],
    [0.004, "kg", "0 kg"],
    [1234.5678, "g", "1234.57 g"],
    [0, "g", "0 g"],
    [0, null, "0"],
    [1e6, "g", "1000000 g"],
  ])("formatQuantity(%d, %j) is %j", (quantity, unit, expected) => {
    expect(formatQuantity(quantity, unit, en)).toBe(expected);
  });

  it("uses the language's decimal separator", () => {
    expect(formatQuantity(2.5, null, en)).toBe("2.5");
    expect(formatQuantity(2.5, null, de)).toBe("2,5");
  });

  it.each([
    [1 / 3, "Tasse", "0,33 Tasse"],
    [1234.5678, "g", "1234,57 g"],
    [1e6, "g", "1000000 g"],
    [null, null, "nach Geschmack"],
    [null, "Prise", "Prise"],
  ])("in German, formatQuantity(%j, %j) is %j", (quantity, unit, expected) => {
    expect(formatQuantity(quantity, unit, de)).toBe(expected);
  });

  it.each([
    [null, null, "to taste"],
    [null, "", "to taste"],
    [null, "pinch", "pinch"],
  ])("formatQuantity(%j, %j) is %j", (quantity, unit, expected) => {
    expect(formatQuantity(quantity, unit, en)).toBe(expected);
  });

  it("treats an empty unit like no unit", () => {
    expect(formatQuantity(3, "", en)).toBe("3");
  });
});

describe("categories", () => {
  it("takes the category with the lowest position, whatever its key or id", () => {
    const early: CategoryRow = { id: "zzz", key: null, name: "Early", position: 1 };
    const late: CategoryRow = { id: "aaa", key: null, name: "Late", position: 7 };
    for (const [a, b] of [[early, late], [late, early]]) {
      const lines = aggregateIngredients([meal("A", [ing("Salt", 1, "g", a)]), meal("B", [ing("Salt", 1, "g", b)])]);
      expect(lines[0]).toMatchObject({ quantity: 2, category: early });
    }
  });

  it("keeps the first row on a tie in position", () => {
    const one: CategoryRow = { id: "one", key: null, name: "One", position: 4 };
    const two: CategoryRow = { id: "two", key: null, name: "Two", position: 4 };
    const lines = aggregateIngredients([meal("A", [ing("Salt", 1, "g", one)]), meal("B", [ing("Salt", 1, "g", two)])]);
    expect(lines[0].category).toBe(one);
  });

  it("carries an ingredient's category onto its line", () => {
    const [line] = aggregateIngredients([meal("Soup", [ing("Carrot", 2, null, seededCategory("PRODUCE"))])]);
    expect(line.category).toEqual(seededCategory("PRODUCE"));
  });

  it("takes the category that comes first in the shop when recipes file an ingredient differently", () => {
    const soup = meal("Soup", [ing("Butter", 10, "g")]);
    const cake = meal("Cake", [ing("Butter", 20, "g", seededCategory("PANTRY"))]);
    const bread = meal("Bread", [ing("Butter", 5, "g", seededCategory("DAIRY_EGGS"))]);
    // Other never wins over a real category, and the meal order makes no difference.
    for (const meals of [[soup, cake, bread], [bread, cake, soup], [cake, soup, bread]]) {
      expect(aggregateIngredients(meals)[0]).toMatchObject({ quantity: 35, category: seededCategory("DAIRY_EGGS") });
    }
  });
});

describe("groupByCategory", () => {
  const line = (label: string, category: CategoryRow) => ({ label, category });
  const [produce, bakery, dairy, other] = (["PRODUCE", "BAKERY", "DAIRY_EGGS", "OTHER"] as const).map(seededCategory);

  it("orders the groups as the shop is walked, with Other last", () => {
    const groups = groupByCategory([
      line("Tea towels", other),
      line("Milk", dairy),
      line("Pears", produce),
      line("Bread", bakery),
    ]);
    expect(groups.map((group) => group.category.key)).toEqual(["PRODUCE", "BAKERY", "DAIRY_EGGS", "OTHER"]);
  });

  it("keeps the incoming order inside a group and drops empty groups", () => {
    const groups = groupByCategory([line("Pears", produce), line("Apples", produce)]);
    expect(groups).toEqual([{ category: produce, lines: [line("Pears", produce), line("Apples", produce)] }]);
  });

  it("returns nothing for no lines", () => {
    expect(groupByCategory([])).toEqual([]);
  });

  it("orders by the row's position, not by the key or the id", () => {
    const first: CategoryRow = { id: "z", key: null, name: "Zebra shop", position: 0 };
    const last: CategoryRow = { id: "a", key: null, name: "Aardvark shop", position: 20 };
    const groups = groupByCategory([line("a", last), line("b", other), line("c", first)]);
    expect(groups.map((group) => group.category.id)).toEqual(["z", "cat_other", "a"]);
  });

  it("puts categories with the same position in the order of their ids", () => {
    const b: CategoryRow = { id: "b", key: null, name: "B", position: 2 };
    const a: CategoryRow = { id: "a", key: null, name: "A", position: 2 };
    expect(groupByCategory([line("x", b), line("y", a)]).map((group) => group.category.id)).toEqual(["a", "b"]);
    expect(groupByCategory([line("y", a), line("x", b)]).map((group) => group.category.id)).toEqual(["a", "b"]);
  });

  it("groups by the category's id, so two rows with one name stay two groups and one row with two copies is one", () => {
    const twinA: CategoryRow = { id: "t1", key: null, name: "Twin", position: 1 };
    const twinB: CategoryRow = { id: "t2", key: null, name: "Twin", position: 1 };
    expect(groupByCategory([line("a", twinA), line("b", twinB)])).toHaveLength(2);
    expect(groupByCategory([line("a", twinA), line("b", { ...twinA })])).toHaveLength(1);
  });
});

describe("mealSources", () => {
  const recipe = (id: string) => ({ recipe: { id }, customTitle: null });
  const typed = (title: string | null) => ({ recipe: null, customTitle: title });

  it("counts a recipe planned on several days once", () => {
    expect(mealSources([recipe("a"), recipe("a"), recipe("b")])).toEqual({ recipes: 2, typed: 0 });
  });

  it("counts the days that are only a typed name", () => {
    expect(mealSources([recipe("a"), typed("Pizza"), typed("Leftovers")])).toEqual({ recipes: 1, typed: 2 });
  });

  it("ignores a day with neither a recipe nor a title", () => {
    expect(mealSources([typed(null), typed("")])).toEqual({ recipes: 0, typed: 0 });
  });

  it("is zero for an empty week", () => {
    expect(mealSources([])).toEqual({ recipes: 0, typed: 0 });
  });
});

describe("groceryListText", () => {
  const base = { key: "k", quantity: null, unit: null, category: seededCategory("OTHER"), sources: [], manual: false, checked: false } as const;
  const lines = [
    { ...base, label: "Rice", quantity: 300, unit: "g", category: seededCategory("PANTRY"), sources: ["Risotto"] },
    { ...base, label: "Onion", quantity: 1.5, category: seededCategory("PRODUCE"), sources: ["Risotto"] },
    { ...base, label: "Salt", category: seededCategory("PANTRY"), sources: ["Risotto"] },
    { ...base, label: "Napkins", manual: true },
    { ...base, label: "Wine", quantity: 2, unit: "bottles", manual: true },
    { ...base, label: "Milk", quantity: 1, unit: "l", category: seededCategory("DAIRY_EGGS"), sources: ["Risotto"], checked: true },
    { ...base, label: "Pepper", quantity: 1, unit: "tsp", category: seededCategory("PANTRY"), sources: ["Risotto"], pantry: true },
  ] as Parameters<typeof groceryListText>[0]["lines"];

  it("lists the week, then each shop section with one line per item", () => {
    expect(groceryListText({ weekRange: "28 Sept – 4 Oct 2026", lines }, en)).toBe(
      [
        "Grocery list · 28 Sept – 4 Oct 2026",
        "Fruit and vegetables\n- 1.5 Onion",
        "Pantry\n- 300 g Rice\n- Salt (to taste)",
        "Other\n- Napkins\n- 2 bottles Wine",
      ].join("\n\n"),
    );
  });

  it("writes only the name of a small line, in any language", () => {
    const small = { ...base, label: "Salt", quantity: 2, unit: "tsp", small: true, sources: ["Risotto"] };
    expect(groceryListText({ weekRange: "w", lines: [small] }, en)).toBe("Grocery list · w\n\nOther\n- Salt");
    const german = groceryListText({ weekRange: "w", lines: [small] }, de);
    expect(german.endsWith("\n- Salt")).toBe(true);
    expect(german).not.toMatch(/TL|tsp|2/);
  });

  it("shows the amount of a small line when it is formatted for the merge dialog", () => {
    expect(formatGroceryQuantity({ quantity: 2, unit: "tsp", sources: ["A"], small: true } as Parameters<typeof formatGroceryQuantity>[0], en)).toBe("2 tsp");
  });

  it("writes a line that is not small with its amount, and a small one with the amount left off", () => {
    const text = groceryListText(
      {
        weekRange: "w",
        lines: [
          { ...base, label: "Flour", quantity: 99, unit: "g", small: true, sources: ["A"] },
          { ...base, label: "Rice", quantity: 100, unit: "g", small: false, sources: ["A"] },
        ],
      },
      en,
    );
    expect(text).toBe("Grocery list · w\n\nOther\n- Flour\n- 100 g Rice");
  });

  it("still leaves a ticked small line out", () => {
    const text = groceryListText({ weekRange: "w", lines: [{ ...base, label: "Salt", quantity: 1, unit: "tsp", small: true, sources: ["A"], checked: true }] }, en);
    expect(text).toBe("");
  });

  it("keeps the unit of a hand-added item that has no amount", () => {
    const text = groceryListText({ weekRange: "w", lines: [{ ...lines[3], label: "Wine", unit: "bottles" }] }, en);
    expect(text).toBe("Grocery list · w\n\nOther\n- Wine (bottles)");
  });

  it("leaves out ticked lines, pantry lines and the sections they empty", () => {
    const text = groceryListText({ weekRange: "w", lines }, en);
    expect(text).not.toContain("Milk");
    expect(text).not.toContain("Dairy");
    expect(text).not.toContain("Pepper");
  });

  it("is empty when nothing is left to buy", () => {
    expect(groceryListText({ weekRange: "w", lines: [] }, en)).toBe("");
    expect(groceryListText({ weekRange: "w", lines: [{ ...lines[0], checked: true }] }, en)).toBe("");
  });

  it("is in German with the decimal comma", () => {
    const text = groceryListText({ weekRange: "28. Sept. – 4. Okt. 2026", lines }, de);
    expect(text).toContain("Einkaufsliste · 28. Sept. – 4. Okt. 2026");
    expect(text).toContain("Obst und Gemüse\n- 1,5 Onion");
    expect(text).toContain("- Salt (nach Geschmack)");
  });
});

describe("aggregateIngredients: the spellings a line combines", () => {
  const canon = (names: string[], keepSeparate: string[] = []) => createCanonicaliser({ locale: "en", names, keepSeparate });

  it("lists them, in the order they were found, when a line combines more than one", () => {
    const lines = aggregateIngredients(
      [meal("Soup", [ing("Tomaten", 200, "g")]), meal("Salad", [ing("tomatoes", 300, "g")])],
      canon(["Tomaten", "tomatoes"]),
    );
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ label: "Tomato", quantity: 500, parts: ["Tomaten", "tomatoes"] });
  });

  it("has none for a line of one spelling, however often it occurs", () => {
    const lines = aggregateIngredients(
      [meal("Soup", [ing("Tomatoes", 200, "g")]), meal("Salad", [ing("tomatoes", 300, "g")])],
      canon(["Tomatoes"]),
    );
    expect(lines[0]).not.toHaveProperty("parts");
  });

  it("adds what was added by hand", () => {
    const lines = aggregateIngredients([meal("Soup", [ing("Tomaten", 200, "g")])], canon(["Tomaten", "tomatoes"]), [
      { name: "tomatoes", quantity: 100, unit: "g" },
    ]);
    expect(lines[0]).toMatchObject({ quantity: 300, parts: ["Tomaten", "tomatoes"] });
  });

  it("names a plural line after its singular, whichever recipe comes first", () => {
    const names = ["Quinces", "quince"];
    const a = aggregateIngredients([meal("A", [ing("Quinces", 3)]), meal("B", [ing("quince", 1)])], canon(names));
    const b = aggregateIngredients([meal("B", [ing("quince", 1)]), meal("A", [ing("Quinces", 3)])], canon(names));
    expect(a[0]).toMatchObject({ label: "quince", quantity: 4, parts: ["Quinces", "quince"] });
    expect(b[0]).toMatchObject({ label: "quince", quantity: 4, parts: ["quince", "Quinces"] });
  });

  it("keeps a name apart that the user keeps on its own line", () => {
    const lines = aggregateIngredients(
      [meal("Soup", [ing("Tomaten", 200, "g")]), meal("Salad", [ing("tomatoes", 300, "g")])],
      canon(["Tomaten", "tomatoes"], ["Tomaten"]),
    );
    expect(lines.map((line) => [line.label, line.quantity, line.parts])).toEqual([
      ["Tomaten", 200, undefined],
      ["Tomato", 300, undefined],
    ]);
  });
});

describe("aggregateIngredients: names that differ only in wording", () => {
  it("adds them up and lists the spellings", () => {
    const meals = [meal("Soup", [ing("large onion", 1, ""), ing("große Zwiebel", 1, "")]), meal("Stew", [ing("onion", 2, "")])];
    const lines = aggregateIngredients(meals, createCanonicaliser({ locale: "en", names: ["large onion", "große Zwiebel", "onion"] }));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ label: "Onion", quantity: 4, parts: ["large onion", "große Zwiebel", "onion"] });
  });

  it("names a line nobody typed plainly after its shortest spelling, whatever the order", () => {
    const names = ["medium kumquats", "big kumquats"];
    const canon = createCanonicaliser({ locale: "en", names });
    for (const order of [names, [...names].reverse()]) {
      const lines = aggregateIngredients([meal("Jam", order.map((name) => ing(name, 1, "")))], canon);
      expect(lines.map((line) => line.label)).toEqual(["big kumquats"]);
    }
  });
});
