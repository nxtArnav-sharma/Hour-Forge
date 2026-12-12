<p align="center"><img src="build/icon.png" width="92" height="92" alt="HourForge hourglass"></p>

# HourForge

A Windows tray app for scheduling Steam sessions, planning breaks, and tracking playtime.

[Download v0.2.2 for Windows x64](https://github.com/nxtArnav-sharma/Hour-Forge/releases/download/v0.2.2/HourForge-Setup-0.2.2.exe) · [Release notes and checksum](https://github.com/nxtArnav-sharma/Hour-Forge/releases/tag/v0.2.2) · [User guide](docs/USER_GUIDE.md)

![HourForge dashboard with simulated playtime](docs/preview/Dashboard.png)

## Add a game by name

Open **Library → Add game** and start typing. HourForge searches Steam as you type. Each result shows the game title, artwork when available, and its App ID.

Choose **Add** on the right game, or use the arrow keys and press **Enter**. HourForge saves the Steam App ID automatically. Games you already added show **In library**. Steam store links and numeric App IDs still work.

![Live Steam suggestions for Portal](docs/preview/SteamSearch.png)

Search uses Steam’s English-language US storefront. Availability can vary by region. Adding a game to HourForge does not purchase it or grant a Steam license.

## Start a session

1. Sign in to the Steam desktop client. HourForge uses your existing session.
2. Open **New run**, choose a mode and select your games.
3. Pick a profile, review the timeline and choose **Start run**.
4. Use **Dashboard** to pause, resume or stop. Closing the window leaves HourForge running in the tray. Choose **Quit** from the tray to exit.

| Mode | Use it to |
| --- | --- |
| Quota | Stop each game at its target hours |
| Catch-up | Work toward a deadline within daily limits |
| Single | Follow a repeating schedule for one game |
| Multi-game | Schedule several games independently |
| Custom | Set a repeating sequence of play periods and breaks |

[Active session preview](docs/preview/Active.png) · [Launch Picker preview](docs/preview/picker.png)

## Tracking and controls

- **Dashboard** shows seven or thirty days of activity. Local session totals can differ from Steam. Add a Steam Web API key in Settings for optional comparisons.
- **History** filters sessions by name, App ID or source. Export matching rows to CSV.
- **Settings** controls Windows startup, themes, backups and Discord presence. During a run, Discord can show game names, elapsed time and a tagline that changes every minute.
- Press **Ctrl+K** for commands, **Ctrl+Shift+L** for the Launch Picker, or **1–9** to switch screens.

## Installation and updates

Use Windows 10 or 11 x64. The installer is unsigned by Windows Authenticode. Check its SHA-256 against the release checksum before opening it. Back up settings and history before a manual upgrade.

**Already on v0.2.1?** Open **Settings → About HourForge → Check now**, or let HourForge check on launch and every six hours. It verifies signed update metadata and the download checksum. Choose **Restart to update** while idle, or **Quit** from the tray to install automatically. Versions through v0.2.0 need a manual upgrade.

## Privacy

Steam may show you as in-game while a session runs. Searches send your query to the Steam Store. HourForge does not ask for your Steam password or Steam Guard codes. Select **Keep my usual Discord status** to disable Discord presence. Review diagnostic exports before sharing.

## Development

Use Node.js 20+ and npm on Windows. The React renderer communicates with Electron through a preload bridge. The main process manages scheduling, local JSON files, Steam helpers and updates.

```powershell
npm ci
npm run typecheck
npm test
npm run build
npm run dist
```

The installer and unpacked app appear in `release/`. To regenerate icons and installer artwork from [the original logo](assets/icon-source.png), run `npm run brand` with Python, Pillow and Segoe UI installed.

[Architecture](docs/architecture.png) · [Build and release signing](docs/LOCAL_BUILD.md) · [Changelog](CHANGELOG.md) · [Report a bug](https://github.com/nxtArnav-sharma/Hour-Forge/issues)

## Credits

Sculpted to Life by Arnav Sharma, Discord:- Lesserkeyofsolomon

HourForge is an independent project unaffiliated with Valve or Discord. Game names and artwork belong to their respective owners.

[Apache License 2.0](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
