# AI Prompt Enhancer

A single-page tool for building paste-ready Midjourney prompts, with a full
parameter reference. No build step, no dependencies — just static files.

## Run it

- **Quickest:** double-click `index.html`.
- **Recommended (avoids browser file:// quirks):** serve the folder, e.g.
  ```
  python -m http.server
  ```
  then open <http://localhost:8000>.

## File layout

```
index.html        Markup only. Loads the CSS + 3 scripts (in order).
css/styles.css    All styling.
js/data.js        DATA ONLY — edit this to add styles & parameters.
js/ui.js          State, init(), reference tab, tabs, mode, copy + utils.
js/enhance.js     Prompt builders + result rendering.
prompt-enhancer.html   Original single-file version, kept as a backup.
```

### Load order matters

`index.html` loads the scripts as classic (non-module) `<script>` tags in this
order: **data.js → ui.js → enhance.js**. They share globals, so:

- Data (`STYLES`, `PARAMS`, …) must be defined first.
- `ui.js` defines shared state (`selStyle`, `stylizeV`, …) and calls `init()` at
  the end.
- `enhance.js` reads that state when the user clicks **Enhance**.

Keep the handlers global (don't switch to `type="module"`) — the HTML uses inline
`onclick="enhance()"` etc., which only work with global functions.

## How to extend (everything lives in `js/data.js`)

### Add a style
Add a key to the `STYLES` object. Each style needs these arrays plus `e` (emoji),
`l` (label), `neg`, and `defAR`:

```js
'My Style':{e:'🎯',l:'My Style',
  artistic:[...], lighting:[...], camera:[...],
  mood:[...], color:[...], texture:[...], quality:[...],
  neg:'things to avoid', defAR:'16:9'},
```

The Build tab pills are generated automatically from this object.

### Add a parameter (Reference tab)
Push an object onto the `PARAMS` array:

```js
{name:'--example', alias:'--ex', cat:'Style',
 desc:'What it does.', vals:'0 – 100', ex:'--example 50',
 tip:'Practical advice.'},
```

If you use a new `cat`, add a color for it in `CAT_COLORS` (same file) so the
category badge and filter button are colored. The category filter row builds
itself from whatever categories exist.

## Backup / versioning

`prompt-enhancer.html` is the pre-split snapshot — keep it until you've confirmed
the split version behaves identically. After that, before any risky edit, copy the
folder (e.g. `Midjourney Parameters - YYYY-MM-DD`) or initialize git if you want
real history.
