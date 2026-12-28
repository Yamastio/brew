# Contributing to Mr. Brew

Issues and pull requests in Indonesian or English are welcome. [Report a problem](https://github.com/Yamastio/brew/issues/new?template=bug.md) or [suggest a recipe](https://github.com/Yamastio/brew/issues/new?template=recipe.md).

Use sample beans and notes in screenshots. Never attach journal exports, credentials or browser storage dumps to public issues.

## Before opening a pull request

1. Fork the project, create a branch and [run it locally](README.md#run-locally). Use a separate browser profile for test data.
2. Keep the app static and offline-capable. Preserve existing `ritual-*` storage keys. Provide Indonesian and English labels for new controls.
3. Run `node --check script.js`, `node --check pwa.js`, `node --check sw.js` and `git diff --check`.
4. Test at 360 px width in both languages. Try Classic V60 at 15 g and 1:15. Verify 225 g total, pause and resume, save a sample note, then reuse its settings from the journal.
5. For cached asset changes, bump the service worker revision and match versioned URLs in `index.html`, `sw.js` and the manifest where applicable. Load online, reload offline and check the timer still works.

Describe the user problem, changes and tests run. Include screenshots for visual changes. For recipes, cite the source and explain any adaptations in your own words.
