# PantryPal

A recipe finder that starts from what is already in the kitchen. Type a few ingredients and PantryPal shows the recipes that use all of them.

![PantryPal showing recipe cards with illustrated dishes on gingham cloth](screenshot.png)

## Features

- A built-in collection of 18 recipes with ingredients, quantities, method, time, category and dietary labels
- Search by recipe name or ingredient, with the matching ingredients shown on each card
- Filters for category, one or more dietary labels, and favorites
- Favorites that are still there after you close the browser
- A full recipe view that opens over the list
- Helpful messages when nothing matches or no favorites are saved
- Keyboard support throughout, with visible focus and labels for screen readers
- A layout that adapts from phones to wide screens
- Illustrations drawn from the recipe data as inline SVG, with no image downloads

## Requirements

A current version of Chrome, Edge, Firefox or Safari with JavaScript turned on. PantryPal has no dependencies and makes no network requests.

## Run it

Open `index.html` in a browser. From this folder you can use:

```sh
open index.html        # macOS
xdg-open index.html    # Linux
```

On Windows, double-click `index.html`.

## Using PantryPal

- **Search for one thing** by typing it, such as `mushroom` or `curry`.
- **Combine ingredients** with commas, such as `chickpeas, coconut milk`. A recipe must match every part. Without commas, every word must match.
- **Words match from their start**, so `tomat` finds tomatoes. Accents and capital letters are ignored.
- **Dietary labels add up.** Choosing Vegan and Gluten-free shows only recipes that are both.
- **Save a recipe** with the heart on its card or the button in the recipe view.
- **Close a recipe** with the close button, the Escape key, or a click outside it.

Favorites are stored in this browser's `localStorage` under `pantrypal.favorites`. Clearing site data removes them. If the browser blocks storage, PantryPal shows a notice and keeps favorites only until the page is closed.

Dietary labels describe the ingredients as listed. Brands differ, so check the packaging if you have an allergy.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, card template and recipe dialog |
| `styles.css` | All styling, including the gingham patterns |
| `recipes.js` | The recipe collection |
| `plate-art.js` | Draws each dish as SVG |
| `app.js` | Search, filters, favorites and the recipe view |
| `favicon.svg` | Browser tab icon |
| `screenshot.png` | Image used in the READMEs |

## Adding a recipe

Copy an entry in `recipes.js`, give it a unique `id`, and edit the rest. Filters are built from the data, so a new category or dietary label appears by itself. A new category uses blue gingham until you give it a color in `styles.css`. The notes at the top of `plate-art.js` explain the `art` options.
