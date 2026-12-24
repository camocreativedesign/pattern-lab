# Pattern Lab

A desktop-first procedural seamless vector pattern generator built with Tauri 2 + Vite.

## Current prototype features

- Procedural pattern generation using seeded randomness.
- Random, geometric, organic and decorative shape families.
- Periodic geometry: every generated shape is repeated into neighboring cells and clipped to the tile, so the left/right and top/bottom edges wrap seamlessly.
- Adjustable complexity, density, scale and variation.
- Local generation history and exact structural fingerprint duplicate avoidance.
- SVG export (editable vector) and PNG preview export.
- Windows NSIS and macOS DMG GitHub Actions workflow.

## Important uniqueness note

This prototype avoids exact structural fingerprint repeats in its locally stored history. It does **not** mathematically guarantee that no two visually similar designs will ever occur. A production version should add perceptual similarity detection (for example, normalized geometry descriptors or raster perceptual hashes) and a larger persistent pattern database. The current history is stored in browser-local storage for the app's webview, with the most recent 100 generated results retained.

The random generator creates shape geometry and arrangements procedurally; it is not selecting from a fixed library of finished pattern templates.

## Requirements

- Node.js 20+
- Rust stable toolchain
- Tauri prerequisites for your operating system

For Windows, install Microsoft C++ Build Tools and WebView2 Runtime.
For macOS, install Xcode Command Line Tools.

## Run locally

```bash
npm install
npm run tauri dev
```

## Build locally

```bash
npm run tauri build
```

## GitHub build

1. Create a new empty GitHub repository named `pattern-lab`.
2. Extract this ZIP into the repository folder.
3. Commit and push the files to the `main` branch.
4. Open **Actions** in GitHub.
5. Run **Build Pattern Lab** (or let the push trigger it).
6. Download the Windows `.exe` installer or macOS `.dmg` from the workflow artifacts/releases, depending on the Tauri action output.

## Exporting to Adobe Illustrator

SVG is the editable vector export format. Open the SVG in Illustrator and use **File → Save As → Adobe Illustrator (.ai)** to create a native Illustrator file.

## Roadmap

- Perceptual duplicate detection across saved patterns.
- More shape grammars and procedural motif systems.
- True custom palette editor.
- Tile grid preview (2×2, 3×3, 4×4).
- SVG import and user-defined motif libraries.
- AI export via Illustrator-compatible SVG workflow.
