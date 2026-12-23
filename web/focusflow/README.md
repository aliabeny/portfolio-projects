# FocusFlow

A focus timer and task list in one page. The timer works like a water clock: the tank starts full and drains as time passes, so you can judge what is left at a glance.

![FocusFlow showing a half-drained timer next to a task list](screenshot.png)

## Features

- Focus and break timers with adjustable lengths, set to 25 and 5 minutes at first
- Start, pause, resume, reset, and switching between focus and break
- Remaining time shown on the page and in the browser tab
- Timing based on the clock, so slow background tabs do not make it drift
- Tasks you can add, complete and delete
- A count of focus sessions finished today and in total
- Optional chime, and optional automatic start of the next timer
- Tasks, session counts and settings saved in the browser
- Keyboard support, visible focus, and announcements for screen readers
- A layout that adapts to phones, and no level animation when reduced motion is requested

## Requirements

A current version of Chrome, Edge, Firefox or Safari with JavaScript turned on. FocusFlow has no dependencies and makes no network requests.

## Run it

Open `index.html` in a browser. From this folder you can use:

```sh
open index.html        # macOS
xdg-open index.html    # Linux
```

On Windows, double-click `index.html`.

## Using FocusFlow

- **Run a timer** with Start. The same button pauses and resumes it.
- **Reset** returns the current timer to its full length.
- **Switching between Focus and Break** stops the current timer and loads the other one.
- **A session counts only when a focus timer reaches zero.** Resetting or switching early does not count.
- **When a timer ends**, the other mode is loaded and waits for you, unless automatic start is on.
- **Change lengths** under Timer settings and choose Save settings. Focus can be 1 to 180 minutes and breaks 1 to 60. A timer already in progress keeps its original length.

### Good to know

- Reloading or closing the page stops a running timer. Tasks, session counts and settings are kept.
- If the computer sleeps, the time asleep counts as time passed. The timer catches up when the page wakes.
- Because the timer follows the system clock, changing that clock by hand changes the time left.
- Browsers may slow down background tabs, so the chime can be late there. The time shown is still right.

### Stored data

Data stays in this browser's `localStorage`. Clearing site data removes it. If the browser blocks storage, FocusFlow shows a notice and keeps data only until the page is closed.

| Key | Contents |
| --- | --- |
| `focusflow.tasks` | Task text and whether each task is done |
| `focusflow.sessions` | Focus sessions finished today and in total |
| `focusflow.settings` | Timer lengths, automatic start and chime |

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and task template |
| `styles.css` | All styling, including the draining tank |
| `timer.js` | Timer rules, separate from the page |
| `storage.js` | Loading, checking and saving data |
| `app.js` | Connects the timer, tasks and settings to the page |
| `favicon.svg` | Browser tab icon |
| `screenshot.png` | Image used in the READMEs |

## How the timer avoids drift

Counting down by one on every interval goes wrong when the browser delays an interval. FocusFlow instead stores the time at which the timer should end and subtracts the current time whenever it updates the display. A late update can delay what you see for a moment, but the error never builds up.
