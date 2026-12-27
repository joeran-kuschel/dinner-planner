# Grocery list

The grocery page (`/groceries`) shows one shopping list for one week, Monday to Sunday. It is worked out from the
week's plan every time the page opens, so there is nothing to keep in step: plan or change a dinner, or edit a recipe,
and the list follows. Open it from **Grocery list for this week** on the plan page, or from **Groceries** in the menu.

The labels below are the English ones; see [Language](language.md) for the German interface.

## The week

The header shows the week (for example "28 Sept – 4 Oct 2026") and how many different recipes the list is built from (one recipe planned on three days counts once). Dinners that are only a typed name add no ingredients, so when there are any the header says so: "from 3 recipes · 2 dinners without a recipe add nothing". Without such dinners that part is left out. Leftovers days ([Week plan](week-plan.md)) add nothing either, and are not counted: a recipe eaten again is bought once, for the servings set on its dinner.

- **←** and **→** open the week before and after, and **This week's list** returns to the current one. They work like
  the same buttons on the [week plan](week-plan.md) and stay on the grocery list. Screen readers hear the arrows as
  "Previous week" and "Next week". The middle button is not called "This week" here, because the menu's **This week**
  opens the plan and two links with one name and different targets would be confusing.
- **Edit the plan** opens the plan of the week you are looking at.

The week is in the address (`/groceries?week=2027-01-04`); any day of a week opens that week from its Monday, and a
missing or malformed value shows the current week.

## The list

![The grocery list for a week in two columns of shop sections, with two lines ticked off, a hand-added item under Other and the Add something else form open above.](../images/groceries.webp)

Every line is one ingredient. The first line of a row is its name, in normal-size type, with the amount on the right; the
second line, in smaller but readable type, says which recipes need it ("Red Lentil Dal, Shakshuka"), and also "in the
pantry" or "added by hand" where that applies. The lines are grouped by where they are found in the shop, and inside a
group they are in alphabetical order.

### Shop sections

Each section has a heading with the number of lines in it, for example "Dairy and eggs (2)". The sections come in the
order of a walk through the shop: **Fruit and vegetables**, **Bakery**, **Meat and fish**, **Dairy and eggs**,
**Pasta, rice, etc.**, **Pantry**, **Herbs & spices**, **Frozen**, **Drinks** and **Other**. A section with no line is
not shown. These are the sections the app starts with; you can rename, reorder, delete and add them ([Grocery categories](#grocery-categories)). The German names of the starting set are "Obst und Gemüse", "Backwaren", "Fleisch und Fisch",
"Milchprodukte und Eier", "Nudeln, Reis usw.", "Vorräte", "Kräuter & Gewürze", "Tiefkühlware", "Getränke" and
"Sonstiges".

The section of a recipe's ingredient is chosen in the [recipe form](recipes.md); a new ingredient starts in **Other**,
and so does everything that existed before sections were introduced. When recipes file the same merged ingredient
differently, the one that comes first in the shop order wins (**Other** never does). A line added by hand gets its section from the **Category**
field of the form below.

- The same ingredient from several recipes becomes one line with the amounts added up, scaled by the servings planned
  for each day. Ingredients merge only when name and unit match; one ingredient without an amount makes the whole
  line read "to taste".
- **Tick a line** by tapping anywhere on its row, not only the box: the whole row is the target, at least 56 px high
  (44 px is the size of a fingertip), with a larger box. The box flips at once while the server saves; if the save fails it
  goes back and a message under the line says "Could not save the tick. Try again." (shown as an alert). The boxes are disabled in the page as the server sends it and become usable as soon as the page is interactive (a moment, normally too short to notice), because a tap before that would not be saved. Without JavaScript the boxes stay disabled, since ticking needs it. A ticked line **stays where it is**, struck through and muted, so the list does not move under your thumb;
  tap it again to untick it. The ticks are saved, so they are still there after a reload, and changing an ingredient's
  section never unticks it.
- Under the title, a line says how far you are: "7 of 12 ticked off" ("7 von 12 abgehakt"). It is a status region, so a
  screen reader announces it when it changes. When everything is ticked off it says so.

## Grocery categories

**Edit categories** (a card at the bottom of the grocery page, above the merged lines) opens `/groceries/categories`, the page for the
shop sections, so the list follows the layout of your own supermarket. Each section is a row with:

- **Name**, with **Save**. The sections the app starts with show their translated name until you name them ("Shown in the page's
  language until you rename it"); saving one with an empty name takes it back. A section you added must have a name of 1 to 40
  characters that no other section has (ignoring case; "Bakery" cannot be added next to the starting "Bakery"), and there can
  be 30 sections.
- **Move up** and **Move down** ("Move Bakery up"): one place at a time, so no drag and drop is needed (WCAG 2.5.7). The first
  section cannot move up and the last one before **Other** cannot move down (the buttons are off). The keyboard focus stays on the button
  you used, and a status line says "Bakery moved to position 2 of 10".
- **Delete**, with a question that opens under the row (so it covers no other button) and says what moves: "Delete Bakery? Its 12 ingredients and 3 list entries move to Other."
  Ingredients and list entries keep their tick state and amounts; only their section changes.
- **Other** is always the last section. It can be renamed ("Misc"), but not moved or deleted: it is where things go when their
  section is deleted.

**Add a category** at the bottom puts a new section just before Other. A refusal (a name that is empty, too long or taken, or
the limit) shows a message at the top of the page in an alert. The new and renamed sections are offered in the recipe form's
Category choice and in the add-something-else form, and the list is grouped by them at once. Everything is a plain form, so
the page works without JavaScript.

## Pantry staples

Things you always have at home (salt, oil) can be kept off the list. The **Pantry staples** fold-out at the bottom of the
page is closed until wanted; its summary says how many lines it hides this week ("3 items hidden").

- **Add a staple** takes a name; the ingredients that already appear in your recipes are offered while you type, and a
  name is added once however it is written ("Salt", "salt " and "SALT" are one staple). Up to 200 staples of up to 60
  characters.
- Each staple is a chip with a ✕ that removes it ("Remove salt from the pantry staples").
- A line is hidden when its **name** is a staple: the unit does not matter ("1 tsp salt" and "salt to taste" are both
  salt), but a part of a name does not count: the staple "oil" does not hide "olive oil". Words that change nothing do not
  count either: a staple "minced garlic" or "large onion" hides all garlic or onions (see "Same ingredient, one line"). The
  staples are the same for every week.
- Lines you added by hand are never hidden, also when one has the same name and unit as a line from the plan (the page
  shows those as one line, with the amounts added up, see "Same ingredient, one line").
- At 200 staples the field and **Add** are switched off, with the note "The list is full: 200 staples. Remove one to add
  another." After a ✕ removes a staple, the focus moves to the add field (not to a neighbouring chip, whose ✕ a
  following Enter would press), and a status line says "Removed salt from the pantry staples" for screen readers. A
  full list is the exception: the field is switched off and cannot take the focus, so it falls back to the top of the page.
- **Show the 2 hidden items** (a link in the fold-out) puts the hidden lines back into their sections, marked "in the
  pantry", so they can still be ticked. The fold-out stays open while they are shown, with **Hide the pantry items again**.
  The address of that view is `/groceries?week=2027-01-04&pantry=show`.
- When the pantry covers everything the week's dinners need, the page says "Everything this week's dinners need is in your
  pantry." instead of "Nothing to buy yet."

Like the rest of the list, this is worked out every time the page opens: removing a staple brings its line back at once, and
a line's tick is kept while it is hidden.

## Adding something else

**Add something else** puts a line on the list that no recipe asks for, such as washing-up liquid. It sits just under
the page header, above the list, as a disclosure that is **closed** when you arrive, so the list stays the first thing you
see; it works with the keyboard (Enter or Space on the line opens it) and without JavaScript. With JavaScript it stays open while you add
the next items, and the item field is empty again after each one (without JavaScript the page reloads after each item and
the fold-out is closed again); opening the page again, or moving to another week, starts closed. Fill in the item
and, if you like, an amount, a unit and a **Category** (**Other** unless you choose one). Lines added by hand are marked "added by hand" (or "Added last week" and the like once carried over, see below) and are the only ones with a ✕
to remove them; lines that come from the plan cannot be deleted, since they would return with the plan.

The **Item** is the only mandatory field. It carries an "*" in the accent colour in its label, and the line "* required" above
the fields explains the mark (see "Mandatory fields" in [recipes](recipes.md)).

## Carried over to the next week

A line you added by hand and did not tick is not lost when the week ends: it **moves to the next week's list, and
keeps moving every week until it is ticked**. Instead of "added by hand" its second row says "Added last week" ("Letzte Woche hinzugefügt"), or "Added 3 weeks ago"
("Hinzugefügt vor 3 Wochen") for one added longer ago; a screen reader reads it with the checkbox. It keeps its amount, unit and section, and it can be ticked and deleted like any other hand-added line.

- **Ticking it** keeps it in the week you ticked it in, struck through like every ticked line, and it does not move on
  after that. Unticking it again lets it move on. Earlier weeks are shown as they were: it only moves forward.
- **Deleting it** (the ✕) removes it from that week on. The earlier weeks keep it, since they are history. Adding the
  same item again later starts it over.
- A week the app was not opened in loses nothing: the entry is there when you get to that week, however many weeks
  later. Lines that come from the plan are not carried: they follow each week's dinners as always.
- The progress line, **Copy list** and **Print** count a carried line like any other.

## Copy and print

Under the header, **Copy list** and **Print** take the list to the shop.

- **Copy list** puts the list on the clipboard as plain text, to paste into a message or a notes app: a first line
  with the title and the week ("Grocery list · 28 Sept – 4 Oct 2026"), then each shop section with its name and one
  line per item ("- 300 g Rice", "- Salt (to taste)"; an item you added without an amount is just its name).
  **Ticked lines and lines hidden by a pantry staple are left out** (also when the pantry lines are shown), as are
  sections that this empties. Nothing is left to copy when everything is ticked, so the button is then not shown.
  A status line next to the buttons says "Copied" (a screen reader announces it). When the browser refuses, or has no
  clipboard (it needs `https://` or `localhost`; the cluster serves `https://dinner.local`, so it normally has one), the status says so and a read-only field "The list as text" appears
  with the same text, selected when it takes the focus, to copy by hand. The browser only offers the clipboard in a
  secure context: over `https://dinner.local` **Copy list** works by itself, while a page opened over plain `http://`
  (for example by the machine's network address) gets this field every time.
  - The field can be closed again: with its **Close** button below it, or Escape from anywhere in the box (the text, the copy
    icon or Close). Focus goes back to **Copy list** and the status line says "Closed the list as text.", which fades
    after a few seconds like "Copied".
  - A small **Copy to clipboard** icon button (two sheets) sits in the field's top-right corner; the text has room
    beside it. It runs the same copy as **Copy list**: if that works, the status says "Copied", the field goes away
    and focus returns to **Copy list**. Where the clipboard is missing or refuses, it selects the whole text in the
    field (focus moves there) so Ctrl/Cmd+C copies it, and the status keeps explaining. A **Copy list** that works
    also removes the field.
- **Print** opens the browser's print dialog (so does Ctrl/Cmd+P). The print view is made for paper: black on white
  whatever the colour scheme, the title and the week as heading, the sections in two columns as a plain list (no frames
  or padding, no count in the headings) and every tick box as an empty square to tick with a pen.
  Left out: ticked lines and pantry lines (a section with nothing left disappears whole), the menu and
  language switcher, **Edit the plan** and the week buttons, both buttons, **Add something else**, the progress line
  and bar, the ✕ of hand-added lines and the pantry staples fold-out.

Both buttons are shown only when the list has lines. German: **Liste kopieren**, **Drucken**, "Kopiert".

## Same ingredient, one line

![The Merge dialog for the Passata line: the other lines it can be listed as, with Chopped tomatoes chosen and a note saying Passata will be listed as Chopped tomatoes.](../images/grocery-merge-dialog.webp)

The same ingredient under different names is one line: "Tomaten" in a German recipe and "tomatoes" in an English one, a
clove of garlic and "Knoblauchzehe", "1 EL" and "1 tbsp". The amounts add up, and the line lists every recipe that needs it. The
name and the unit are shown in the language of the page, in the singular or plural the amount needs ("1 Zehe", "10,5 Zehen"),
and switching the language changes them without reloading. A name the app does not know stays as it was typed. A line you added by hand that is the same ingredient as a planned line
(2 kg flour added by hand, 200 g "Mehl" planned) is shown once, with the amounts added up (2.2 kg), as long as both have an amount. Amounts in
different units are not added ("200 g tomato" and "2 pieces tomato" are two lines), and a spoon, cup or pinch is never turned into
grams or millilitres; only g and kg, and ml and l, share a line. Details and the dictionary: [Merging grocery lines](../backend/grocery-merge.md).

A name the dictionary does not know also joins its plural: "Quinces" and "quince" in two recipes are one line, shown under the singular.
That happens only when both are on the list (a recipe or a hand-added entry of that week, or one carried over), so a name that merely
ends like a plural ("Kuchen", "Wein") is never cut. It knows only regular endings, English (-s, -es, -ies, -ves) and German (-n, -e).

Words that change nothing do not split a line: "large onion" and "onion", "minced garlic" and "garlic", "Pfeffer aus der
Mühle" and "Pfeffer", "kosher salt" and "salt", "Beluga-Linsen" and "beluga linsen", "chilli" and "chili". The line then
reads as the plain name, so the size is not on the list. Fresh and dried stay separate lines, as do colours ("braune
Champignons") and things bought prepared (chopped tomatoes, minced beef). **List separately** undoes it for a line. A
pantry staple covers the plain name too, and adding the same thing by hand in other words updates the entry you added before.

### What a line combines

A line made of more than one spelling ("Tomaten" and "tomatoes", "Quinces" and "quince", a merge you made) says so:

- **Tooltip.** The line's **Merge** button shows "Combines Tomaten, tomatoes" when the pointer is on it or the keyboard focus is
  (**Escape** puts it away; it stays while the pointer moves onto it). A screen reader reads the same words as the description of the line's
  tick box and of the button, without hovering.
- **The dialog** lists the spellings under **This line combines**, each with **List separately**.
- **List separately** (the button's name is "List separately: Tomaten") keeps that spelling on a line of its own, from now on, in every week: "Tomaten" no longer joins "tomatoes" (the
  dictionary) and "Quinces" no longer joins "quince" (the plural rule). The polite status says "Tomaten is listed on its own line" and the
  focus goes to that line. Amounts of the lines that were one are not split by hand: each line has what its own recipes need.
- A line that combines spellings but has no other line to merge into has the button anyway, for this; it is named "Show what Tomaten combines", and its dialog ("Spellings of Tomaten") has only the spellings.
- On a touch screen there is no hover, so the dialog is the way to see what a line combines (and a screen reader reads it with the tick box).

### Small amounts

A line whose total is small shows only its name: "Salt" instead of "1 pinch Salt". Small is any amount in a spoon or pinch-like
unit (for example tsp, tbsp, EL, TL, pinch, Prise, dash, Spritzer, knife tip, Messerspitze) and any weight under 100 g in total. The total is the week's
sum after equal lines are merged, so 60 g and 50 g of tomatoes read "110 g". The line stays on the list and can be ticked as usual.
Lines "to taste", lines in other units (pieces, cloves, cups, ml, l) and things you added by hand, and a planned line you also added by hand, are shown as they are. The copied
text and the printout leave the amount off in the same way. See [Merging grocery lines](../backend/grocery-merge.md#small-amounts-61).

### Merge

Where the app does not know that two lines are the same, merge them yourself. Every line that has another line in the same unit
has a small **Merge** button (an arrow joining two lines, with the name "Merge *Tomatoes* with another line") beside the ✕. It
opens a dialog:

- **List it as** offers the other lines in the same unit, each with its amount. Choose one with the arrow keys or the pointer; a line
  made of the chosen name keeps its name, this line's name is listed as that one from now on, in **every week**, and the amounts add up.
- The line under the choices says what will happen ("Tomatoes will be listed as Tomato."). **Merge** is available once a line is
  chosen; **Cancel** and **Escape** close the dialog without merging.
- Afterwards the polite status says "Merged Tomatoes into Tomato" and the focus is on the tick box of the line that remains.

Under the list, **Merged lines** (closed until wanted, with a count of rules) lists every merge you made ("Tomatoes is listed as Tomato") with an
**Undo** that lists the lines apart again, and every spelling you keep on its own line ("Tomaten is kept on its own line") with an **Undo**
that lets it merge again. German: **Zusammenführen**, **Zusammengeführte Zeilen**, **Rückgängig**, **Einzeln aufführen**.

## Accessibility

- Each section is a landmark region named by its heading, so screen reader users can jump from section to section by
  heading or region.
- The tooltip is not the only way to read what a line combines: the same words are the description of the line's tick box. It is dismissible, hoverable and stays while it is pointed at or focused (WCAG 1.4.13).
- The **Merge** buttons are named after their line and are 36 px, 44 px on a touch screen ([Buttons](buttons.md)); the dialog is a native modal dialog (focus goes to the first choice, Tab stays inside, Escape closes, the focus returns to the button), and the merge is announced in a polite live region of its own.
- Each checkbox is named after its item ("Tick off Rice"), and each ✕ after the line it removes. The ✕ is a 32 px button, 44 px on a touch screen ([Buttons](buttons.md)). A ticked line is put back on the list by clicking it again; there is no button that unticks everything.
- Ticked lines are struck through and muted rather than faded, which keeps their text at AA contrast.
- The copy confirmation is a polite status region that is in the page from the start, so it is announced when its text
  appears; the fallback field has a visible label and is read-only, not disabled, so it can take the focus and be selected.
- The week buttons are ordinary links, so they work with the keyboard and without JavaScript.

## Related

- [Week plan](week-plan.md): where the dinners and servings that feed this list are set.
