# Web projects

Two small, self-contained browser apps written in plain HTML, CSS and JavaScript. Neither needs a framework, a package manager or a network connection.

| Project                     | What it does                                         | Built with            |
| --------------------------- | ---------------------------------------------------- | --------------------- |
| [PantryPal](web/pantrypal/) | Finds recipes by name or by the ingredients you have | HTML, CSS, JavaScript |
| [FocusFlow](web/focusflow/) | Runs focus and break timers alongside a task list    | HTML, CSS, JavaScript |

<p>
  <a href="web/pantrypal/"><img src="web/pantrypal/screenshot.png" width="49%" alt="PantryPal showing recipe cards with illustrated dishes on gingham cloth"></a>
  <a href="web/focusflow/"><img src="web/focusflow/screenshot.png" width="49%" alt="FocusFlow showing a half-drained timer next to a task list"></a>
</p>

## Repository layout

```text
.
├── README.md
├── .gitignore
└── web/
    ├── pantrypal/   Recipe finder
    └── focusflow/   Focus timer and task list
```

Each project folder has its own README with features, requirements and usage notes.

## Running the projects

Open the project's `index.html` in a current version of Chrome, Edge, Firefox or Safari. You can double-click the file or use a terminal from the root of the repository:

```sh
# macOS
open web/pantrypal/index.html
open web/focusflow/index.html

# Linux
xdg-open web/pantrypal/index.html
xdg-open web/focusflow/index.html
```

On Windows, use Command Prompt:

```bat
start web\pantrypal\index.html
start web\focusflow\index.html
```

There is nothing to install or build.
