# Changelog

What changed in the dinner planner, newest first. Format: [Keep a Changelog](https://keepachangelog.com).
Sections are headed by the release day; the image a deploy puts on the cluster is tagged with a UTC timestamp that
starts with that day. How to write an entry and cut a release: [documentation/backend/changelog.md](documentation/backend/changelog.md).

## [Unreleased]

### Added

- Ingredients that differ only in wording are now one line on the grocery list: "large onion" and "onion", "minced garlic" and "garlic", "etwas Pfeffer aus der Mühle" and "Pfeffer", "kosher salt" and "salt", or "Beluga-Linsen" and "beluga linsen". Fresh and dried stay apart, and **List separately** splits a line again.
- The grocery list's shop sections can be changed: **Edit categories** at the bottom of the grocery page opens a page where you rename them (the ones the app starts with stay translated until you do), put them in the order of your shop with move up and down buttons, delete them (their ingredients and list entries move to "Other", which is always last) and add your own. They show up in the recipe form, the add-an-item form and the list at once ([#29](https://github.com/joeran-kuschel/dinner-planner/issues/29)).
- Recipes can be marked as favorites (a star on the recipe's page and on each card in the list), and the list can show only the favorites and sort by the recipes planned longest ago. The dinner field ranks an empty field's suggestions with the favorites first and then by how long ago a recipe was planned, with a line under each ("Favorite · last planned 3 weeks ago"), and a new "Cook again" section beside the week offers favorites and recipes you have not planned for a while (cocktails and base recipes are left out), with a day to plan each on, which can be folded away ([#7](https://github.com/joeran-kuschel/dinner-planner/issues/7)).
- The recipe form asks before it is left with changes that are not saved: "Leave without saving?" with **Stay**, **Leave without saving** and **Save and leave** when you click a link or press the browser's back button, and the browser's own prompt on reload or closing the tab. It stays quiet for a form you did not touch, one whose change you undid and one you just saved ([#42](https://github.com/joeran-kuschel/dinner-planner/issues/42)).
- A name the dictionary does not know now also joins its plural on the grocery list: "quinces" and "quince" in two recipes are one line (only when both are on the list, so words like "Kuchen" or "Wein" are never cut). A line that combines spellings says which in a tooltip on its Merge button ("Combines Tomaten, tomatoes") and in its dialog, where each spelling can be put on a line of its own with "List separately"; "Merged lines" lists those and undoes them ([#73](https://github.com/joeran-kuschel/dinner-planner/issues/73), stage 2).
- Other programs running in the same cluster can no longer connect to the planner's database: only the planner itself (and the sample-data job) may. Nothing changes for you; backups, restore and the app work as before ([#80](https://github.com/joeran-kuschel/dinner-planner/issues/80)).
- Every page has its own title in the browser tab, history and bookmarks, in the form "Recipes - Dinner Planner": the week plan is "Week plan" (its heading was "Dinner plan"), a recipe has its own name, the edit page "Edit <name>", and the grocery list is "Grocery list" like its heading. German and English follow the language switch ([#75](https://github.com/joeran-kuschel/dinner-planner/issues/75)).
- The grocery list no longer shows small amounts: "1 pinch" or "2 tsp" next to salt or paprika, and any weight under 100 g in total, are left off and the line keeps just the ingredient's name (the list, the copied text and the printout alike). The test is made on the week's total after equal lines are merged, so 60 g and 50 g of tomatoes still read 110 g; "to taste" lines, other units and things you added by hand are unchanged, and ticking is unaffected. "Messerspitze" (knife tip) is a new known unit ([#61](https://github.com/joeran-kuschel/dinner-planner/issues/61)).
- The same ingredient is now one line on the grocery list when it is spelled differently or written in the other language: "Tomaten" and "tomatoes", "Knoblauchzehe" and "garlic cloves", "EL" and "tbsp" add up, and the line is named in the language you chose. Where the app does not know two lines are the same, **Merge** on a line lists it as another line in every week, with **Merged lines** at the bottom to undo it. Something you add by hand that is the same ingredient as a planned line now adds its amount to it instead of being ignored. Amounts in different units are never added or converted, except g and kg, and ml and l ([#73](https://github.com/joeran-kuschel/dinner-planner/issues/73), [#74](https://github.com/joeran-kuschel/dinner-planner/issues/74)).
- The planner now answers only to browsers that hold its shared access key: open the private link (`npm run k8s:access-link` prints it, with a QR code if `qrencode` is installed) once on each device, and everything else, including saving, works as before. Others on the network get a page saying the planner needs its access link, and `npm run k8s:rotate-access-key` logs every device out ([#68](https://github.com/joeran-kuschel/dinner-planner/issues/68)).
- The app is served over HTTPS at `https://dinner.local` with a certificate from `mkcert` (and `http://` redirects there), so what you type and see cannot be read by others on the same network; `npm run k8s:renew-tls` makes a fresh one when it expires ([#67](https://github.com/joeran-kuschel/dinner-planner/issues/67)).
- The recipe import (the link and its photo) refuses requests that come from another website, so another website open in your browser cannot make the app fetch addresses for it by sending a request across sites ([#58](https://github.com/joeran-kuschel/dinner-planner/issues/58)).
- Things you added to the grocery list by hand and did not tick move on to the next week's list, marked "Added last week" or "Added 3 weeks ago", until you tick or delete them; earlier weeks stay as they were ([#38](https://github.com/joeran-kuschel/dinner-planner/issues/38)).
- A day can be the leftovers of an earlier dinner: **Leftovers** on an empty day lets you pick one of the dinners of the six days before. The day links back to the dinner, adds nothing to the grocery list, and is cleared with the dinner ([#4](https://github.com/joeran-kuschel/dinner-planner/issues/4)).
- Two new shop sections on the grocery list: "Pasta, rice, etc." (before Pantry) and "Herbs & spices" (after Pantry), offered by the recipe form and the add-entry form; existing ingredients keep their section ([#43](https://github.com/joeran-kuschel/dinner-planner/issues/43), [#39](https://github.com/joeran-kuschel/dinner-planner/issues/39)).
- The recipe page has a clear "Back to recipes" button at the top and beside "Back to the plan" at the bottom, and it returns to the list with the search and tags you came from ([#40](https://github.com/joeran-kuschel/dinner-planner/issues/40)).
- The grocery list can be copied as plain text ("Copy list", without ticked or pantry items) and printed ("Print", a plain black-on-white list of what is still to buy, with empty tick boxes) ([#6](https://github.com/joeran-kuschel/dinner-planner/issues/6)).
- The source is open under the MIT license (the `LICENSE` file).
- "Add from a link" also brings the recipe's photo along, when the page has one: it lands in the photo field for you to check, described with the recipe's name until you change it ([#5](https://github.com/joeran-kuschel/dinner-planner/issues/5)).
- A recipe can be added from a link: "Add from a link" in the New recipe menu fetches the page and fills the recipe form for you to check, with a clear message when a page has no recipe ([#5](https://github.com/joeran-kuschel/dinner-planner/issues/5)).
- The recipe search folds its tag list away until a tag filters, and then counts the selected tags ([#30](https://github.com/joeran-kuschel/dinner-planner/issues/30)).
- A line on the week plan says that "Serves" scales the grocery list ([#19](https://github.com/joeran-kuschel/dinner-planner/issues/19)).
- The recipe form's ingredient rows have visible column names instead of example text, suggest units, and Enter jumps to the next row's first field (adding a row after the last) ([#14](https://github.com/joeran-kuschel/dinner-planner/issues/14)).
- A changelog (this file), checked by a test ([#32](https://github.com/joeran-kuschel/dinner-planner/issues/32)).

### Changed

- Tooling: the code checker (ESLint) is updated from version 9, which is no longer supported, to version 10 ([#122](https://github.com/joeran-kuschel/dinner-planner/issues/122)).
- Tooling: the end-to-end tests run side by side, each worker with a server and a database schema of its own: 233 tests take about 50 seconds instead of 147 on a 14-core Mac, with two workers on GitHub ([#117](https://github.com/joeran-kuschel/dinner-planner/issues/117)).
- Tooling: the end-to-end suite is about a quarter faster (103 of its 336 tests were removed because a unit, component or other end-to-end test already checks the same), and the check leaves out four slow script tests unless a file they guard changed ([#117](https://github.com/joeran-kuschel/dinner-planner/issues/117)).
- Tooling: the grocery list's shop sections are now rows in the database instead of being fixed in the code, the first step toward sections you can add, rename and move; nothing changes on screen, every ingredient and list entry stays in its section ([#29](https://github.com/joeran-kuschel/dinner-planner/issues/29), stage 1).
- The tags in the recipe search are now chips you tick like a button, bigger and easier to hit (44 px on a touch screen), with a check mark and an accent outline when selected, a visible hover and a clear focus ring for the keyboard ([#92](https://github.com/joeran-kuschel/dinner-planner/issues/92)).
- Tooling: the GitHub check runs inside Playwright's own image (pinned by digest, and a test keeps its version equal to Playwright's) instead of installing the browser's system libraries from Ubuntu's mirror on every run, which stalled and failed pull requests several times ([#100](https://github.com/joeran-kuschel/dinner-planner/issues/100)).
- The arrow of every dropdown (the recipe list's sort, the day in "Cook again", the category of a grocery item and of a recipe's ingredient) sits 14 px from the border instead of against it ([#96](https://github.com/joeran-kuschel/dinner-planner/issues/96)).
- Tooling: when the GitHub check's browser install is stopped after 120 seconds, the retry now also stops the apt that the stalled attempt left running (it kept the package lock, so the next two attempts failed at once).
- Tooling: `npm run check` builds the app next to lint and Vitest and starts Playwright's server from that build (and typechecks beside Playwright), instead of building at the start of Playwright's stage: about a minute shorter on GitHub.
- Tooling: the GitHub check no longer waits for a stuck browser install: installing Playwright's browser and its system libraries is stopped after 120 seconds and tried again, three times at most (one run once waited 11 minutes for it), and the downloaded browser is cached between runs.
- Tooling: `npm run k8s:deploy` removes the old images of its own earlier deploys once the new version runs (keeping the new one and the one before it for a rollback), and checks the free disk space of the cluster's node first: under 2 GB it removes old images, and stops with advice if that is not enough, instead of starting a rollout that cannot finish ([#84](https://github.com/joeran-kuschel/dinner-planner/issues/84)).
- Tooling: GitHub scans the code for security problems with CodeQL on every push to `main`, every pull request and once a week (a repository setting, documented in `documentation/backend/github-actions.md`).
- Tooling: `npm run check` shows how much of its time limit each stage used, warns when a stage passes 60% of it (also as a warning and a summary table on GitHub), and the rule for splitting Playwright over several CI jobs is written down ([#64](https://github.com/joeran-kuschel/dinner-planner/issues/64)).
- Tooling: changes reach `main` through a pull request whose `check` run has to pass (the ruleset "Protect main").
- The logo and the tab icon are now a serving cloche on the tomato disc instead of a plate, and stay readable at 16 px ([#62](https://github.com/joeran-kuschel/dinner-planner/issues/62)).
- Tooling: the check's limits fit GitHub's slower runners: 8 minutes for the Playwright stage and 11 for the whole check, so the pipeline no longer fails when the suite takes just over 5 minutes there.
- Tooling: the end-to-end tests check the focus ring of every kind of control (button, field, link, fold-out, dinner field) and its contrast, in light and dark mode ([#31](https://github.com/joeran-kuschel/dinner-planner/issues/31)).
- Tooling: browser tests check the week buttons and the questions of "Clear the whole week" and "Delete" at 320 px in German ([#25](https://github.com/joeran-kuschel/dinner-planner/issues/25)).
- Tooling: Vitest drops the test schemas that a cut-off run left behind in the development database.
- The database password is no longer in the source: `npm run db:up` creates a random one in your own `.env`, and the Kubernetes setup creates its own on the first deploy. `npm run k8s:rotate-db-password` changes the cluster's password later, after a backup.
- On the grocery list, "Add something else" moved above the list as a closed fold-out, so a forgotten item no longer needs a scroll past everything ([#21](https://github.com/joeran-kuschel/dinner-planner/issues/21)).
- A recipe card shows the next day the recipe is planned for ("next Tue 6 Oct") instead of how many times it has been planned ([#15](https://github.com/joeran-kuschel/dinner-planner/issues/15)).
- The grocery list's header counts distinct recipes and says how many typed dinners add nothing ([#20](https://github.com/joeran-kuschel/dinner-planner/issues/20)).
- A new look for the whole app: warm paper colours with a tomato accent, serif headings, rounded buttons, and a clearer focus ring on everything you tab to ([#33](https://github.com/joeran-kuschel/dinner-planner/issues/33)).
- On a phone the menu is a tab bar at the bottom of the screen.
- The browser tab and the home-screen icon show the app's logo, the tomato disc with the plate.
- The week plan is one list of days instead of seven cards; recipes without a photo get a coloured tile; the grocery list shows a progress bar and two columns on wide screens.
- The prep time field of the recipe form is labelled "Prep time (min)" ([#14](https://github.com/joeran-kuschel/dinner-planner/issues/14)).

### Fixed

- The deploy and the private access link now use the port the cluster's ingress really publishes for HTTPS: where another program holds port 443 (8443 since the Docker Desktop upgrade of 20 November) the deploy no longer reports a failed check for a working app, says "Open https://dinner.local:8443" and `npm run k8s:access-link` prints a link, and a QR code, with the port ([#111](https://github.com/joeran-kuschel/dinner-planner/issues/111)).
- A restore (`npm run k8s:restore`) can no longer report success after only part of the backup came back: it says "Restored" only when the whole backup was read, otherwise it says nothing was changed and stops. After a restore it lists how many recipes, photos, ingredients, planned days, grocery entries and tags the database now holds ([#107](https://github.com/joeran-kuschel/dinner-planner/issues/107)).
- Restoring a backup (`npm run k8s:restore`) no longer fails on a large database: the file is copied into the database's pod and read there, where the stream used to be cut off partway and the restore was undone.
- The recipe list's sort now works at once: choosing an order re-sorts the list without pressing Search, and keeps the favorites filter, the tags and the search text. There are four orders: name, newest first, planned longest ago (recipes never planned come first) and planned most recently; it was two before and seemed to do nothing unless Favorites only was used ([#101](https://github.com/joeran-kuschel/dinner-planner/issues/101)).
- The category of an ingredient in the recipe form shows its full name ("Fruit and vegetables", "Milchprodukte und Eier") instead of cutting it off; on a screen narrower than 1024 px each field names itself and a row wraps when it must ([#99](https://github.com/joeran-kuschel/dinner-planner/issues/99)).
- Adding a recipe from a link now also finds the recipe on some pages whose recipe data was not read before.
- The grocery list's text box ("The list as text", shown when copying is not possible) can be closed again with a Close button or Escape, and has a small copy button in its corner that copies, or selects the text for you to copy by hand where the browser has no clipboard ([#60](https://github.com/joeran-kuschel/dinner-planner/issues/60)).
- The dinner field on a day card keeps what you typed: leaving it (Tab, a click elsewhere) or pressing Enter plans a name that is no recipe for that day only, instead of throwing the text away. Escape (twice) still puts the planned dinner back, and an emptied field never clears the day ([#54](https://github.com/joeran-kuschel/dinner-planner/issues/54)).
- On a day card, "Saving…" no longer shows for a moment next to the message that a save failed ([#53](https://github.com/joeran-kuschel/dinner-planner/issues/53)).
- The recipe form suggests the units "EL" and "TL" on the English page too, next to g, kg, ml and l ([#44](https://github.com/joeran-kuschel/dinner-planner/issues/44)).
- Typing several words into the recipe search, such as two tags (`vegetarian quick`), now finds the recipes that match all of them; a quoted phrase ("one pot") stays together ([#46](https://github.com/joeran-kuschel/dinner-planner/issues/46)).
- Removing a tag in the recipe form puts the cursor back in the tag field, so pressing Enter afterwards no longer removes the next tag as well ([#41](https://github.com/joeran-kuschel/dinner-planner/issues/41)).
- Removing a pantry staple puts the cursor in the "Add a staple" field, so pressing Enter afterwards no longer removes the next staple as well ([#52](https://github.com/joeran-kuschel/dinner-planner/issues/52)).
- "Back to the plan" on a recipe opened from a day card returns to that card's week instead of the current one ([#23](https://github.com/joeran-kuschel/dinner-planner/issues/23)).
- Undo after "Clear day" no longer overwrites a dinner planned for that day in another tab in the meantime ([#24](https://github.com/joeran-kuschel/dinner-planner/issues/24)).
- On the grocery list, a tick box could show the opposite of what was saved once the save finished, and a tap in the first moment after the page opened was lost. The box now stays as saved, and it is greyed out until the page is ready ([#51](https://github.com/joeran-kuschel/dinner-planner/issues/51)).

## 2026-10-01

### Added

- Pantry staples: names you always have at home (salt, oil) can be listed on the grocery page, and matching lines are hidden from the list ([#2](https://github.com/joeran-kuschel/dinner-planner/issues/2), [c8036b4](https://github.com/joeran-kuschel/dinner-planner/commit/c8036b4)).

### Changed

- The grocery list is easier to read and tick off: bigger rows you can tick anywhere, ticked items stay in place, a count of what is left ([#13](https://github.com/joeran-kuschel/dinner-planner/issues/13), [942bdaf](https://github.com/joeran-kuschel/dinner-planner/commit/942bdaf)).
- Buttons that delete or clear are red, and every button is at least 44 px on a touch screen ([#17](https://github.com/joeran-kuschel/dinner-planner/issues/17), [9bc93fe](https://github.com/joeran-kuschel/dinner-planner/commit/9bc93fe)).
- Tooling: every end-to-end test starts with an empty database ([#26](https://github.com/joeran-kuschel/dinner-planner/issues/26), [9d09493](https://github.com/joeran-kuschel/dinner-planner/commit/9d09493)).

### Removed

- The "Untick everything" button on the grocery list ([#17](https://github.com/joeran-kuschel/dinner-planner/issues/17)).

## 2026-09-30

### Added

- Recipe tags, a recipe search and recipe suggestions from the third letter ([#1](https://github.com/joeran-kuschel/dinner-planner/issues/1), [8161bf2](https://github.com/joeran-kuschel/dinner-planner/commit/8161bf2)).
- The grocery list is grouped by shop section, and every ingredient has one ([#3](https://github.com/joeran-kuschel/dinner-planner/issues/3), [77e70a4](https://github.com/joeran-kuschel/dinner-planner/commit/77e70a4)).

### Changed

- Mandatory fields are marked with an asterisk and a note ([#27](https://github.com/joeran-kuschel/dinner-planner/issues/27), [e5b56cc](https://github.com/joeran-kuschel/dinner-planner/commit/e5b56cc)).
- Tooling: `npm run check`, a time-limited check without retries ([#28](https://github.com/joeran-kuschel/dinner-planner/issues/28), [64fea1d](https://github.com/joeran-kuschel/dinner-planner/commit/64fea1d)); a launch config for the dev preview; the review comes before the check.

## 2026-09-29

### Added

- A photo for every recipe ([#8](https://github.com/joeran-kuschel/dinner-planner/issues/8), [5ff3980](https://github.com/joeran-kuschel/dinner-planner/commit/5ff3980)).
- The plan is available in German and English, switchable without a reload ([d1d9713](https://github.com/joeran-kuschel/dinner-planner/commit/d1d9713)).
- A planned day links to its recipe ([#11](https://github.com/joeran-kuschel/dinner-planner/issues/11), [011ffa4](https://github.com/joeran-kuschel/dinner-planner/commit/011ffa4)).
- "Saved" confirms a finished auto-save ([#10](https://github.com/joeran-kuschel/dinner-planner/issues/10), [ba75f69](https://github.com/joeran-kuschel/dinner-planner/commit/ba75f69)).
- Previous week and "This week" on the grocery list ([#12](https://github.com/joeran-kuschel/dinner-planner/issues/12), [ad4cbdd](https://github.com/joeran-kuschel/dinner-planner/commit/ad4cbdd)).
- Undo for "Clear day" ([#9](https://github.com/joeran-kuschel/dinner-planner/issues/9), [4d4db66](https://github.com/joeran-kuschel/dinner-planner/commit/4d4db66)).

### Changed

- Deleting a recipe or clearing a week asks first ([#9](https://github.com/joeran-kuschel/dinner-planner/issues/9), [4d4db66](https://github.com/joeran-kuschel/dinner-planner/commit/4d4db66)).
- The project is called dinner-planner ([654a761](https://github.com/joeran-kuschel/dinner-planner/commit/654a761)).

## 2026-09-28

### Added

- The first version: recipes with ingredients, one dinner per day, a grocery list for the week, kept in Postgres and deployable to Kubernetes ([1b76451](https://github.com/joeran-kuschel/dinner-planner/commit/1b76451)).
- Recipe suggestions while planning a dinner, and dinners that are no recipe ([da86baf](https://github.com/joeran-kuschel/dinner-planner/commit/da86baf)).

### Changed

- Tooling: tests moved into `tests/`, end-to-end tests run against the same server as the image.

### Fixed

- "1 ingredients" now reads "1 ingredient" ([a7256ba](https://github.com/joeran-kuschel/dinner-planner/commit/a7256ba)).
