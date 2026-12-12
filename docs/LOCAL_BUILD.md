# HourForge 0.2.0 local build

## Run and verify

Use Windows x64. Install dependencies with npm ci and ensure Electron and esbuild have completed their installation scripts. Run npm run typecheck, npm test, and npm run dist. The Windows installer and unpacked app are generated under release/. The supplied SHA256SUMS.txt is specific to this build. Generate a fresh hash after rebuilding.

The installer is unsigned. Its embedded executable, app.asar and Steam helper matched the unpacked app byte for byte. The 7-Zip reader reports trailing data when it looks at the embedded 7z stream inside the NSIS executable. The stream integrity check passed.

All 187 tests and type checking passed. Packaged simulation used isolated AppData folders and fictional game history. Checks covered both themes, nine routes at minimum window size, onboarding, saved profile, search, history filtering, period switching, session controls and manual Launch Picker. No live Steam run, real Discord verification, upgrade or uninstall was performed.

## Where to edit

- Installer copy and behavior live in build/installer.nsh. Windows startup is opt-in in HourForge.
- Use tools/build/brand.py for all graphics. Run npm run brand from the project root on Windows with Pillow installed. The older generator scripts predate the new art.
- Shared surface and typography rules live in src/renderer/styles/globals.css and tailwind.config.js.
- Dashboard, ActivityPanel, CountUp and shared/activity.ts own the playtime summary. Sessions count toward their local start day. Goals and its chart load only when visited.
- Account masking lives in SettingsScreen. Diagnostic export uses shared/redact.ts. Always review exported logs before sharing.
- Refresh the local Graphify source graph with `graphify update src`. Open src/graphify-out/graph.html or GRAPH_REPORT.md. Generated graph files stay local. See [the architecture diagram](architecture.html) for the high-level flow.
- [Dashboard](preview/Dashboard.png), [active session](preview/Active.png) and [picker](preview/picker.png) show simulated data.
