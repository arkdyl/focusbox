# focusbox

Minimalist 3D-styled Pomodoro and study timer built with plain HTML, CSS and JavaScript. Designed to stay lightweight, readable and easy to run without a build step or external dependencies.

Live demo: https://arkdyl.github.io/focusbox/

## Screenshots

![normaltheme](screenshots/1.png)
![catppuccintheme](screenshots/2.png)
![lattetheme](screenshots/3.png)
![draculatheme](screenshots/4.png)

## Features

- **Study and Break modes:** Switch between `Study (25:00)` and `Break (5:00)` or set custom lengths (`1-90` minutes for study, `1-60` minutes for break) and apply them with `Apply` button.
- **Timer controls:** `Start`, `Pause`, `Reset` and `+1m` to add one minute to the current countdown.
- **Progress indicator:** Thin progress bar tracking the remaining portion of the active interval.
- **Subtle 3D presentation:** Pointer-driven tilt on `.box` plus border and shadow accents that change slightly between study and break modes.
- **Auto-switch:** Optional checkbox to automatically move to the next mode and start the timer when a countdown finishes.
- **Audio feedback:** Web audio API square-wave tones with different signals for completed study and break sessions.
- **Persistence:** Stores completed session count, last completed session label, active theme and notification preference in `localStorage`, with a `Clear` button to reset the counter.
- **Keyboard shortcuts:** `Space` toggles start/pause and `R` resets the timer (ignored while typing inside an `input`).
- **Themes:** Fixed top-right switcher with `Default`, `Catppuccin`, `Latte` and `Dracula` palettes applied on `body[data-theme]`, so both the page backdrop and `.box` stay in sync.
- **Desktop notifications:** Optional checkbox using the Notification API to alert when a study or break session finishes.

## Running locally

No installation is required. Clone the repository and open `index.html` in a browser (or serve the folder with any static HTTP server):
Note: Opening `index.html` directly via `file://` works for the timer, but desktop notifications and permission prompts are more reliable over a local HTTP server (e.g. `python3 -m http.server` or Live Server).

```bash
git clone https://github.com/arkdyl/focusbox.git
cd focusbox
```
## Known Quirks

- Clicking `+1m` extends `timeLeft` past the initial `durations[mode]` value, so the progress bar stays clamped at 100% until the countdown drops back below the configured duration.
- Audio playback relies on browser `AudioContext` support and user interaction policies.
- Desktop notifications require browser permission and generally work reliably over HTTP/HTTPS (such as GitHub Pages or a local server), rather than `file://`

## Credits
- Built by `arkdyl` (binarek) for Voyage using HTML, JavaScript and CSS.

## AI Usage
No AI was used in writing or building this project. (none)

## License
MIT License. See `LICENSE`.