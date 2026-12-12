# HourForge assets

The supplied black and gold hourglass is preserved at `assets/icon-source.png`. The branding script fits it to an ivory tile for visibility on dark backgrounds. Run `npm run brand` on Windows with Python, Pillow and Segoe UI installed. This regenerates the pixel skyline, installer panels, application icon and six tray states. Discord settings use the 80px and 160px images in `src/renderer/assets/ads`, derived from the two illustrations in `ads_asset`.

## Historical inventory through 0.1.3-v2

# Project Assets Inventory (docs/ASSETS.md)

This document tracks graphic assets, artwork, and branding elements included in the HourForge project repository.

## Image & Artwork Assets

| Asset Path | Display Role | Source | Usage Note |
|---|---|---|---|
| `ads_asset/Happy_Pheobe.png` | Master source artwork for active HourForge Rich Presence | To be confirmed by the project owner | Confirm usage rights before publishing publicly |
| `ads_asset/Pheobe_Sob.png` | Master source artwork for disabled/invisible Discord status | To be confirmed by the project owner | Confirm usage rights before publishing publicly |
| `src/renderer/assets/ads/Happy_Pheobe_80.png` | 1x UI radio card thumbnail (80x80) | Derived via `scripts/optimize-ads-assets.js` | Confirm usage rights before publishing publicly |
| `src/renderer/assets/ads/Happy_Pheobe_160.png` | 2x UI radio card thumbnail (160x160) | Derived via `scripts/optimize-ads-assets.js` | Confirm usage rights before publishing publicly |
| `src/renderer/assets/ads/Pheobe_Sob_80.png` | 1x UI radio card thumbnail (80x80) | Derived via `scripts/optimize-ads-assets.js` | Confirm usage rights before publishing publicly |
| `src/renderer/assets/ads/Pheobe_Sob_160.png` | 2x UI radio card thumbnail (160x160) | Derived via `scripts/optimize-ads-assets.js` | Confirm usage rights before publishing publicly |
| `assets/icon-source.png` | Master application icon artwork | Original HourForge branding | Free for project use |
| `build/icon.ico` | Windows multi-resolution EXE and window icon (16–256px) | Derived via `tools/build/generate_icons.js` | Free for project use |
| `build/tray/` | System tray status icons (6 states, 4 DPI scales) | Derived via `tools/build/generate_icons.js` | Free for project use |
| `build/installerHeader.bmp` | NSIS Modern UI 2 installer header bitmap | Derived via `tools/build/generate_nsis_graphics.js` | Free for project use |
| `build/installerSidebar.bmp` | NSIS Modern UI 2 installer welcome/finish sidebar | Derived via `tools/build/generate_nsis_graphics.js` | Free for project use |
| `build/uninstallerSidebar.bmp` | NSIS Modern UI 2 uninstaller sidebar | Derived via `tools/build/generate_nsis_graphics.js` | Free for project use |
