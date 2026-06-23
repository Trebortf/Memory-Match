## Plan: Pro Memory Match Upgrade

TL;DR - Upgrade the current memory game to a polished experience with a start menu, difficulty selector, settings submenu, theme switching, and a responsive board that scales from easy through extreme.

**Steps**
1. Refactor `src/App.tsx` into a menu-driven game.
   - Add states for `gamePhase` (`menu` / `playing` / `finished`), `difficulty`, `theme`, `cards`, `selectedIndexes`, `moves`, and `timer`.
   - Add a start screen with a game title, difficulty options, and a `Play` button.
   - Add a settings submenu that toggles open from the menu.
   - Add theme choices (light/dark) and apply them with CSS class names or CSS variables.

2. Implement difficulty-specific board setup and extreme timer.
   - Use even card count per difficulty to preserve matching pairs:
     - easy: 3×4 (12 cards, 6 pairs)
     - medium: 4×5 (20 cards, 10 pairs)
     - hard: 7×8 (56 cards, 28 pairs)
     - extreme: 10×10 (100 cards, 50 pairs)
   - For extreme difficulty only, start a 45-second countdown when the game begins.
   - When the timer reaches 0, end the round and show a finished state.
   - Make sure the card shuffle and deck creation respect the pair count.

3. Add polished UI and responsive layout in `src/App.css`.
   - Create a polished landing/menu panel and a compact settings panel.
   - Ensure the board layout adapts to each difficulty with grid template columns computed from difficulty dimensions.
   - Keep the app visually refined with soft shadows, clean card styles, subtle gradients, and non-cluttered spacing.
   - Use a professional theme palette with consistent typography and contrast.
   - Add animated transitions for opening settings and flipping cards.

4. Update `src/index.css` if needed for theme variable defaults.
   - Add CSS variables for theme colors and use class selectors for theme switching (light/dark).
   - Preserve the existing global layout and typography.

**Relevant files**
- `d:/coding/trimble/Memory Match/Memory-Match/numele-jocului/src/App.tsx` — implement menu flow, difficulty setup, timer, settings, and theme state.
- `d:/coding/trimble/Memory Match/Memory-Match/numele-jocului/src/App.css` — implement polished menu, themes, responsive board, and settings styling.
- `d:/coding/trimble/Memory Match/Memory-Match/numele-jocului/src/index.css` — add global theme variables if required.

**Verification**
1. Launch `npm run dev` and confirm the app starts with a start screen and `Play` button.
2. Confirm difficulty selection changes board dimensions and pair count.
3. Confirm extreme mode starts a 45-second countdown and ends when time runs out.
4. Confirm the settings submenu allows theme switching between light and dark modes.
5. Confirm the app still only allows two cards flipped at once and mismatches hide after 1 second.
6. Test all difficulty modes and verify card grid adapts correctly.

**Implementation Notes**
- Use the existing Vite React setup; no additional dependencies needed.
- Keep emoji pairs sufficient for all difficulty levels (50 unique emojis covers extreme mode).
- Themes use CSS custom properties for easy switching without component re-renders.
- Mismatch delay remains 1 second across all difficulties.
