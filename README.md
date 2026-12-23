# Web and systems projects

Three small, self-contained projects: two browser apps written in plain HTML, CSS and JavaScript, and a C program that demonstrates semaphores. None of them needs a framework, a package manager or a network connection.

| Project | What it does | Built with |
| --- | --- | --- |
| [PantryPal](web/pantrypal/) | Finds recipes by name or by the ingredients you have | HTML, CSS, JavaScript |
| [FocusFlow](web/focusflow/) | Runs focus and break timers alongside a task list | HTML, CSS, JavaScript |
| [Producer-consumer](c/producer-consumer-semaphores/) | Coordinates threads around a bounded buffer | C11, POSIX threads and semaphores |

<p>
  <a href="web/pantrypal/"><img src="web/pantrypal/screenshot.png" width="49%" alt="PantryPal showing recipe cards with illustrated dishes on gingham cloth"></a>
  <a href="web/focusflow/"><img src="web/focusflow/screenshot.png" width="49%" alt="FocusFlow showing a half-drained timer next to a task list"></a>
</p>

## Repository layout

```text
.
├── README.md
├── .gitignore
├── web/
│   ├── pantrypal/                      Recipe finder
│   └── focusflow/                      Focus timer and task list
└── c/
    └── producer-consumer-semaphores/   Bounded-buffer demo
```

Each project folder has its own README with features, requirements and usage notes.

## Running the projects

Run these commands from the root of the repository.

### PantryPal and FocusFlow

Open the project's `index.html` in a current version of Chrome, Edge, Firefox or Safari. You can double-click the file or use a terminal:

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

### Producer-consumer demo

You need a C11 compiler on Linux, macOS or Windows Subsystem for Linux.

```sh
cd c/producer-consumer-semaphores
cc -std=c11 -Wall -Wextra -Wpedantic -O2 -pthread -o producer_consumer producer_consumer.c
./producer_consumer
```

The program ends with a `PASS` or `FAIL` line that says whether every item was consumed exactly once.
