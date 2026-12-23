# Producer-consumer with semaphores

A C program in which several producer threads and several consumer threads share one bounded circular buffer. POSIX semaphores do all of the synchronization, and the program checks its own result: every item must be consumed exactly once.

## Features

- Multiple producers and consumers built with `pthread`
- A first-in, first-out circular buffer with a fixed capacity
- Three semaphores and no mutexes or condition variables
- Distinct numbered items, with a log line for each buffer operation
- Clean shutdown with one stop signal for each consumer
- Checked command-line options with sensible defaults
- A final report of missing or repeated items

## Requirements

- Linux, macOS, or Windows Subsystem for Linux
- A C11 compiler, such as GCC or Clang
- Optional: `make`

On Debian or Ubuntu, `sudo apt install build-essential` provides the compiler and `make`. On macOS, use `xcode-select --install`.

## Compile and run

From this folder:

```sh
cc -std=c11 -Wall -Wextra -Wpedantic -O2 -pthread -o producer_consumer producer_consumer.c
./producer_consumer
```

Or with `make`:

```sh
make
./producer_consumer
make clean
```

## Options

| Option | Meaning | Range | Default |
| --- | --- | --- | --- |
| `-p N` | Producer threads | 1 to 64 | 3 |
| `-c N` | Consumer threads | 1 to 64 | 2 |
| `-n N` | Items made by each producer | 1 to 100000 | 5 |
| `-b N` | Buffer capacity | 1 to 1024 | 4 |
| `-d N` | Longest random pause between items, in milliseconds | 0 to 1000 | 20 |
| `-q` | Print only the summary | | off |
| `-h` | Show help | | |

Examples:

```sh
# Force constant handovers with a single slot
./producer_consumer -p 4 -c 4 -b 1

# Stress the synchronization without pauses
./producer_consumer -p 8 -c 8 -n 10000 -b 16 -d 0 -q
```

The exit status is 0 when every item was consumed exactly once. It is 1 after invalid options or any failure.

## Example output

The order changes from run to run, because the operating system decides which thread runs next.

```text
$ ./producer_consumer -p 2 -c 2 -n 2 -b 2
2 producers x 2 items, 2 consumers, buffer capacity 2

Producer 2  added    item 3       [buffer 1/2]
Consumer 1  removed  item 3       [buffer 0/2]
Producer 1  added    item 1       [buffer 1/2]
Consumer 2  removed  item 1       [buffer 0/2]
Producer 1  added    item 2       [buffer 1/2]
Producer 2  added    item 4       [buffer 2/2]
Consumer 2  removed  item 2       [buffer 1/2]
Consumer 1  removed  item 4       [buffer 0/2]
Main        sent     stop signal  [buffer 1/2]
Main        sent     stop signal  [buffer 2/2]
Consumer 2  received stop signal  [buffer 1/2]
Consumer 1  received stop signal  [buffer 0/2]

Summary
  Producer 1  added   2 items
  Producer 2  added   2 items
  Consumer 1  removed 2 items
  Consumer 2  removed 2 items
  Expected 4, produced 4, consumed 4, missing 0, repeated 0
PASS: every item was consumed exactly once.
```

## How it works

| Semaphore | Starts at | Purpose |
| --- | --- | --- |
| `empty_slots` | Buffer capacity | Producers wait here when the buffer is full |
| `full_slots` | 0 | Consumers wait here when the buffer is empty |
| `access` | 1 | Lets one thread at a time use the buffer |

```text
Producer                        Consumer
wait(empty_slots)               wait(full_slots)
wait(access)                    wait(access)
  add item                        remove item
post(access)                    post(access)
post(full_slots)                post(empty_slots)
```

**Avoiding deadlock.** Each thread waits on its counting semaphore before it waits on `access`. In the opposite order, a producer could hold `access` while waiting for a free slot, and no consumer could get in to free one.

**Shutting down.** The main thread joins every producer, then adds one stop signal per consumer. The buffer is first-in, first-out, so all real items leave before the first stop signal. Each consumer exits after taking one signal. Main then joins the consumers, checks the result, destroys the semaphores and frees the memory.

**Checking the result.** Each removal adds one to that item's counter while holding `access`. After all threads have finished, main looks for items with a count other than one.

**Logging.** Lines are printed while holding `access`, so the log order matches the order of the buffer operations. This also makes threads wait for the terminal, so use `-q` for heavy runs.

## Platform notes

- **Linux** uses unnamed semaphores, with `sem_init` and `sem_destroy`. The `-pthread` option is needed on older versions of glibc and harmless on newer ones.
- **macOS** declares `sem_init` but does not implement it. The program detects macOS and uses named semaphores instead, with `sem_open`, `sem_unlink` and `sem_close`. Each name is removed as soon as the semaphore is created, so nothing is left behind.
- **Windows** has no native support for these POSIX interfaces. Use Windows Subsystem for Linux.

To use the named-semaphore version on Linux, add `-DUSE_NAMED_SEMAPHORES`:

```sh
cc -std=c11 -Wall -Wextra -Wpedantic -O2 -pthread -DUSE_NAMED_SEMAPHORES -o producer_consumer producer_consumer.c
```

## Checking for data races

GCC and Clang include ThreadSanitizer, which reports unsynchronized access while the program runs:

```sh
cc -std=c11 -g -O1 -fsanitize=thread -pthread -o producer_consumer producer_consumer.c
./producer_consumer -p 8 -c 8 -n 500 -b 2 -d 0 -q
```

## Files

| File | Purpose |
| --- | --- |
| `producer_consumer.c` | The complete program |
| `Makefile` | Shortcuts for building, running and cleaning |
