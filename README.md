# Timebox Tomatoes 🍅

A fun, online Pomodoro-style timer. Pick a tomato off the vine, focus for 25 minutes while it ripens, drop it in the bag, take a short break, and repeat until the vine is picked.

**Try it live:**[ https://rachelrachel9.github.io/tomatoes/](https://rachelrachel9.github.io/timebox-tomatoes/)

## How it works

1. **Choose how many tomatoes** (focus sessions) you want on the vine today, from 1 to 6.
2. **Pick one and let it ripen.** The tomato goes from green to red over 25 minutes.
3. **Bag it, then take a break.** When time is up, the tomato drops into the bag and you get a 5-minute break (with sunglasses).
4. **Repeat** until the vine is empty, then take a longer break.
5. **Start a fresh vine** whenever you like with the reset button in the corner.

You can also write what you are **working on** and what is **up next**. After each break, "Up next" moves into "Working on".

## Features

- **Focus view:** while a tomato ripens, everything else slides away. Hover or Tab to the left edge to bring the menu back.
- **Settings:** focus length (15, 25, 35 or 45 minutes), break length (5 or 10 minutes), sound on or off, and four chimes.
- **Desktop alerts:** a notice when each tomato or break ends, plus a gentle two-minute warning. Both can be switched off in Settings.
- **Try it fast:** a slider that drags through a session in seconds, so you can see the whole cycle without waiting 25 minutes.
- **Light and dark mode** follow your system setting.
- **Accessible:** works with the keyboard alone, has visible focus rings, and screen readers hear each phase change.
- **Private by design:** nothing is saved or sent anywhere. Refreshing or closing the tab clears your vine.

## Run it

Open `index.html` in a browser. No install or build step is needed.

Browsers only allow notifications on a web server, not on a file opened from disk. To try them locally, run this in the project folder and open http://localhost:8000:

```
python3 -m http.server 8000
```

It works on desktop and phone browsers. Most phone browsers don't show the pop-up alerts, so on a phone the chime is the main signal.

## Publish it

The site is plain static files, so any static host works. The live page runs on GitHub Pages (Settings > Pages, branch `main`, folder `/ (root)`).

`firebase.json` is also set up for Firebase Hosting:

```
npm install -g firebase-tools
firebase login
firebase deploy --only hosting --project YOUR-PROJECT-ID
```

## Project layout

```
index.html          the page
styles.css          all styles (color tokens, light and dark themes)
js/
  core.js           settings, session state, shared helpers
  sound.js          chimes and sound effects (Web Audio, no files)
  notify.js         browser notifications and the tab icon
  tomato.js         tomatoes with moving eyes
  layout.js         scales the stage to the window
  vine.js           the vine, the bag, and moving tomatoes between them
  mascot.js         the big tomato and its animations
  timer.js          focus and break phases, ticking, controls
  main.js           start-up
  panels.js         menu, note panels, share and feedback
assets/img/         tomato, vine, logo and confetti artwork (WebP)
assets/fonts/       Nunito and Bagel Fat One
```

The scripts are plain files that share one `TT` object rather than ES modules, so the page also works when opened straight from disk. The timer ticks in a Web Worker so background tabs keep time.

## Credits

Inspired by the [Pomodoro Technique](https://en.wikipedia.org/wiki/Pomodoro_Technique). No tomatoes were squashed in the making of this timer.

Fonts: [Nunito](https://fonts.google.com/specimen/Nunito) and [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One), both under the SIL Open Font License.
