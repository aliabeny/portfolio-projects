/*
 * producer_consumer.c
 *
 * Bounded-buffer producer-consumer demo using POSIX threads and semaphores.
 *
 * Three semaphores coordinate every access to a circular buffer:
 *
 *   empty_slots  counts free slots; producers wait on it
 *   full_slots   counts stored items; consumers wait on it
 *   access       binary semaphore; only its holder may touch shared state
 *
 * Both sides wait on their counting semaphore BEFORE waiting on `access`.
 * Taking `access` first could deadlock: a producer would hold it while
 * waiting for a free slot that no consumer could reach the buffer to create.
 *
 * Shutdown: main joins the producers, puts one STOP_ITEM per consumer in the
 * buffer, and joins the consumers. The buffer is first-in, first-out, so all
 * real items are removed before the first stop signal.
 */

#define _POSIX_C_SOURCE 200809L

#include <errno.h>
#include <fcntl.h>
#include <pthread.h>
#include <semaphore.h>
#include <stdarg.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

/*
 * macOS declares sem_init() but does not implement it, so named semaphores
 * are used there. Define USE_NAMED_SEMAPHORES to try that path elsewhere.
 */
#if defined(__APPLE__) && !defined(USE_NAMED_SEMAPHORES)
#define USE_NAMED_SEMAPHORES
#endif

enum {
    DEFAULT_PRODUCERS = 3,
    DEFAULT_CONSUMERS = 2,
    DEFAULT_ITEMS = 5,
    DEFAULT_CAPACITY = 4,
    DEFAULT_DELAY_MS = 20,

    MAX_THREADS = 64,
    MAX_ITEMS = 100000,
    MAX_CAPACITY = 1024,
    MAX_DELAY_MS = 1000,

    STOP_ITEM = 0 /* Real items are numbered from 1. */
};

typedef struct {
    int producers;
    int consumers;
    int items_per_producer;
    int capacity;
    int max_delay_ms;
    bool quiet;
} Config;

/* ---------- Semaphores ---------- */

typedef struct {
    sem_t *handle;
#ifndef USE_NAMED_SEMAPHORES
    sem_t storage;
#endif
} Semaphore;

/* Returns 0 on success, or -1 with errno set. */
static int semaphore_init(Semaphore *semaphore, const char *label, unsigned int value)
{
#ifdef USE_NAMED_SEMAPHORES
    /* macOS allows at most 31 characters in a semaphore name. */
    char name[32];
    snprintf(name, sizeof name, "/pc-%ld-%s", (long)getpid(), label);
    semaphore->handle = sem_open(name, O_CREAT | O_EXCL, S_IRUSR | S_IWUSR, value);
    if (semaphore->handle == SEM_FAILED) {
        semaphore->handle = NULL;
        return -1;
    }
    /* Remove the name now; the semaphore itself lives until it is closed. */
    sem_unlink(name);
    return 0;
#else
    (void)label;
    if (sem_init(&semaphore->storage, 0, value) != 0) {
        return -1;
    }
    semaphore->handle = &semaphore->storage;
    return 0;
#endif
}

/* Safe to call on a zeroed Semaphore that was never initialized. */
static void semaphore_destroy(Semaphore *semaphore)
{
    if (semaphore->handle == NULL) {
        return;
    }
#ifdef USE_NAMED_SEMAPHORES
    int result = sem_close(semaphore->handle);
#else
    int result = sem_destroy(semaphore->handle);
#endif
    if (result != 0) {
        perror("destroying semaphore");
    }
    semaphore->handle = NULL;
}

/*
 * A failure in wait or post means the synchronization itself is broken, so no
 * thread can safely continue and the program exits.
 */
static void semaphore_wait(Semaphore *semaphore)
{
    while (sem_wait(semaphore->handle) != 0) {
        if (errno != EINTR) { /* Retry when a signal interrupts the wait. */
            perror("sem_wait");
            exit(EXIT_FAILURE);
        }
    }
}

static void semaphore_post(Semaphore *semaphore)
{
    if (sem_post(semaphore->handle) != 0) {
        perror("sem_post");
        exit(EXIT_FAILURE);
    }
}

/* ---------- Shared state ---------- */

typedef struct {
    Semaphore empty_slots;
    Semaphore full_slots;
    Semaphore access;

    /* Everything below is read and written only while holding `access`. */
    int *slots;
    int head;  /* Next slot to read. */
    int tail;  /* Next slot to write. */
    int count; /* Items stored; used for the log and for safety checks. */

    /* times_consumed[i] counts how often item i was removed. Index 0 is unused. */
    unsigned int *times_consumed;

    const Config *config; /* Never changes while threads are running. */
} Shared;

typedef struct {
    Shared *shared;
    int id;      /* Starts at 1. */
    int handled; /* Written by the thread, read by main after joining. */
} Worker;

static int total_items(const Config *config)
{
    return config->producers * config->items_per_producer;
}

static void shared_destroy(Shared *shared)
{
    semaphore_destroy(&shared->empty_slots);
    semaphore_destroy(&shared->full_slots);
    semaphore_destroy(&shared->access);
    free(shared->slots);
    free(shared->times_consumed);
    shared->slots = NULL;
    shared->times_consumed = NULL;
}

/* On failure, prints the reason, releases what was created, returns false. */
static bool shared_init(Shared *shared, const Config *config)
{
    memset(shared, 0, sizeof *shared);
    shared->config = config;
    shared->slots = calloc((size_t)config->capacity, sizeof *shared->slots);
    shared->times_consumed =
        calloc((size_t)total_items(config) + 1, sizeof *shared->times_consumed);
    if (shared->slots == NULL || shared->times_consumed == NULL) {
        fprintf(stderr, "Not enough memory.\n");
        shared_destroy(shared);
        return false;
    }
    if (semaphore_init(&shared->empty_slots, "empty", (unsigned int)config->capacity) != 0 ||
        semaphore_init(&shared->full_slots, "full", 0) != 0 ||
        semaphore_init(&shared->access, "access", 1) != 0) {
        perror("creating semaphore");
        shared_destroy(shared);
        return false;
    }
    return true;
}

/*
 * Called while holding `access`, so log lines appear in the same order as the
 * buffer operations they describe.
 */
static void log_event(const Shared *shared, const char *format, ...)
{
    if (shared->config->quiet) {
        return;
    }
    va_list arguments;
    va_start(arguments, format);
    vprintf(format, arguments);
    va_end(arguments);
    printf("  [buffer %d/%d]\n", shared->count, shared->config->capacity);
}

/* The semaphores should make this impossible; stop rather than corrupt memory. */
static void check_buffer(bool is_valid, const char *problem)
{
    if (!is_valid) {
        fprintf(stderr, "Internal error: %s.\n", problem);
        exit(EXIT_FAILURE);
    }
}

/* Adds an item, waiting for a free slot. producer_id 0 means main. */
static void buffer_put(Shared *shared, int item, int producer_id)
{
    semaphore_wait(&shared->empty_slots);
    semaphore_wait(&shared->access);

    check_buffer(shared->count < shared->config->capacity, "buffer overflow");
    shared->slots[shared->tail] = item;
    shared->tail = (shared->tail + 1) % shared->config->capacity;
    shared->count++;
    if (item == STOP_ITEM) {
        log_event(shared, "Main        sent     stop signal");
    } else {
        log_event(shared, "Producer %-2d added    item %-6d", producer_id, item);
    }

    semaphore_post(&shared->access);
    semaphore_post(&shared->full_slots);
}

/* Removes the oldest item, waiting for one to arrive. */
static int buffer_take(Shared *shared, int consumer_id)
{
    semaphore_wait(&shared->full_slots);
    semaphore_wait(&shared->access);

    check_buffer(shared->count > 0, "buffer underflow");
    int item = shared->slots[shared->head];
    shared->head = (shared->head + 1) % shared->config->capacity;
    shared->count--;
    if (item == STOP_ITEM) {
        log_event(shared, "Consumer %-2d received stop signal", consumer_id);
    } else {
        shared->times_consumed[item]++;
        log_event(shared, "Consumer %-2d removed  item %-6d", consumer_id, item);
    }

    semaphore_post(&shared->access);
    semaphore_post(&shared->empty_slots);
    return item;
}

/* ---------- Threads ---------- */

/* Pauses for a random time to imitate work and vary the interleaving. */
static void simulate_work(const Config *config, unsigned int *seed)
{
    if (config->max_delay_ms == 0) {
        return;
    }
    long milliseconds = rand_r(seed) % (config->max_delay_ms + 1);
    struct timespec remaining = {
        .tv_sec = milliseconds / 1000,
        .tv_nsec = (milliseconds % 1000) * 1000000L
    };
    while (nanosleep(&remaining, &remaining) != 0 && errno == EINTR) {
        /* Sleep for the rest of the interval after a signal. */
    }
}

static void *producer_main(void *argument)
{
    Worker *worker = argument;
    const Config *config = worker->shared->config;
    unsigned int seed = (unsigned int)time(NULL) ^ (unsigned int)(worker->id * 7919);

    /* Each producer owns a separate range of numbers, so items are distinct. */
    int first_item = (worker->id - 1) * config->items_per_producer + 1;
    for (int i = 0; i < config->items_per_producer; i++) {
        simulate_work(config, &seed);
        buffer_put(worker->shared, first_item + i, worker->id);
        worker->handled++;
    }
    return NULL;
}

static void *consumer_main(void *argument)
{
    Worker *worker = argument;
    unsigned int seed = (unsigned int)time(NULL) ^ (unsigned int)(worker->id * 104729);

    while (buffer_take(worker->shared, worker->id) != STOP_ITEM) {
        worker->handled++;
        simulate_work(worker->shared->config, &seed);
    }
    return NULL;
}

/* Starts up to `count` threads and returns how many were created. */
static int start_threads(pthread_t *threads, Worker *workers, int count, Shared *shared,
                         void *(*thread_main)(void *))
{
    for (int i = 0; i < count; i++) {
        workers[i] = (Worker){ .shared = shared, .id = i + 1, .handled = 0 };
        int error = pthread_create(&threads[i], NULL, thread_main, &workers[i]);
        if (error != 0) {
            fprintf(stderr, "Could not create a thread: %s\n", strerror(error));
            return i;
        }
    }
    return count;
}

static void join_threads(const pthread_t *threads, int count)
{
    for (int i = 0; i < count; i++) {
        int error = pthread_join(threads[i], NULL);
        if (error != 0) {
            /* A thread may still be using shared state, so freeing it is unsafe. */
            fprintf(stderr, "Could not join a thread: %s\n", strerror(error));
            exit(EXIT_FAILURE);
        }
    }
}

/* ---------- Command line ---------- */

static void print_usage(FILE *stream, const char *program)
{
    fprintf(stream,
            "Usage: %s [options]\n"
            "  -p N  producer threads         1 to %d (default %d)\n"
            "  -c N  consumer threads         1 to %d (default %d)\n"
            "  -n N  items per producer       1 to %d (default %d)\n"
            "  -b N  buffer capacity          1 to %d (default %d)\n"
            "  -d N  longest pause, in ms     0 to %d (default %d)\n"
            "  -q    print only the summary\n"
            "  -h    show this help\n",
            program, MAX_THREADS, DEFAULT_PRODUCERS, MAX_THREADS, DEFAULT_CONSUMERS, MAX_ITEMS,
            DEFAULT_ITEMS, MAX_CAPACITY, DEFAULT_CAPACITY, MAX_DELAY_MS, DEFAULT_DELAY_MS);
}

/* Accepts only a whole decimal number within the range. */
static bool parse_number(char option, const char *text, int minimum, int maximum, int *result)
{
    char *end = NULL;
    errno = 0;
    long value = strtol(text, &end, 10);
    if (end == text || *end != '\0' || errno == ERANGE || value < minimum || value > maximum) {
        fprintf(stderr, "Option -%c needs a whole number from %d to %d, not \"%s\".\n", option,
                minimum, maximum, text);
        return false;
    }
    *result = (int)value;
    return true;
}

typedef enum { PARSE_OK, PARSE_HELP, PARSE_ERROR } ParseResult;

static ParseResult parse_arguments(int argc, char **argv, Config *config)
{
    int option;
    while ((option = getopt(argc, argv, "p:c:n:b:d:qh")) != -1) {
        bool valid = true;
        switch (option) {
        case 'p':
            valid = parse_number('p', optarg, 1, MAX_THREADS, &config->producers);
            break;
        case 'c':
            valid = parse_number('c', optarg, 1, MAX_THREADS, &config->consumers);
            break;
        case 'n':
            valid = parse_number('n', optarg, 1, MAX_ITEMS, &config->items_per_producer);
            break;
        case 'b':
            valid = parse_number('b', optarg, 1, MAX_CAPACITY, &config->capacity);
            break;
        case 'd':
            valid = parse_number('d', optarg, 0, MAX_DELAY_MS, &config->max_delay_ms);
            break;
        case 'q':
            config->quiet = true;
            break;
        case 'h':
            return PARSE_HELP;
        default: /* getopt has already printed the problem. */
            valid = false;
            break;
        }
        if (!valid) {
            return PARSE_ERROR;
        }
    }
    if (optind < argc) {
        fprintf(stderr, "Unexpected argument: %s\n", argv[optind]);
        return PARSE_ERROR;
    }
    return PARSE_OK;
}

/* ---------- Main ---------- */

/* Call only after every thread has been joined. */
static bool print_summary(const Shared *shared, const Worker *producers, int producer_count,
                          const Worker *consumers, int consumer_count)
{
    int expected = total_items(shared->config);
    int produced = 0;
    int consumed = 0;
    int missing = 0;
    int repeated = 0;

    printf("\nSummary\n");
    for (int i = 0; i < producer_count; i++) {
        printf("  Producer %-2d added   %d items\n", producers[i].id, producers[i].handled);
        produced += producers[i].handled;
    }
    for (int i = 0; i < consumer_count; i++) {
        printf("  Consumer %-2d removed %d items\n", consumers[i].id, consumers[i].handled);
        consumed += consumers[i].handled;
    }
    for (int item = 1; item <= expected; item++) {
        if (shared->times_consumed[item] == 0) {
            missing++;
        } else if (shared->times_consumed[item] > 1) {
            repeated++;
        }
    }
    printf("  Expected %d, produced %d, consumed %d, missing %d, repeated %d\n", expected, produced,
           consumed, missing, repeated);

    bool success = produced == expected && consumed == expected && missing == 0 &&
                   repeated == 0 && shared->count == 0;
    printf("%s\n", success ? "PASS: every item was consumed exactly once."
                           : "FAIL: some items were not consumed exactly once.");
    return success;
}

int main(int argc, char **argv)
{
    Config config = {
        .producers = DEFAULT_PRODUCERS,
        .consumers = DEFAULT_CONSUMERS,
        .items_per_producer = DEFAULT_ITEMS,
        .capacity = DEFAULT_CAPACITY,
        .max_delay_ms = DEFAULT_DELAY_MS,
        .quiet = false
    };
    switch (parse_arguments(argc, argv, &config)) {
    case PARSE_HELP:
        print_usage(stdout, argv[0]);
        return EXIT_SUCCESS;
    case PARSE_ERROR:
        print_usage(stderr, argv[0]);
        return EXIT_FAILURE;
    case PARSE_OK:
        break;
    }

    Shared shared;
    if (!shared_init(&shared, &config)) {
        return EXIT_FAILURE;
    }

    printf("%d producers x %d items, %d consumers, buffer capacity %d\n\n", config.producers,
           config.items_per_producer, config.consumers, config.capacity);

    pthread_t producer_threads[MAX_THREADS];
    pthread_t consumer_threads[MAX_THREADS];
    Worker producers[MAX_THREADS];
    Worker consumers[MAX_THREADS];

    /*
     * Consumers start first. If creating a later thread fails, the threads that
     * did start can still drain the buffer and shut down in the usual way.
     */
    int consumers_started =
        start_threads(consumer_threads, consumers, config.consumers, &shared, consumer_main);
    int producers_started = 0;
    if (consumers_started == config.consumers) {
        producers_started =
            start_threads(producer_threads, producers, config.producers, &shared, producer_main);
    }

    join_threads(producer_threads, producers_started);
    for (int i = 0; i < consumers_started; i++) {
        buffer_put(&shared, STOP_ITEM, 0);
    }
    join_threads(consumer_threads, consumers_started);

    bool success =
        print_summary(&shared, producers, producers_started, consumers, consumers_started);
    shared_destroy(&shared);
    return success ? EXIT_SUCCESS : EXIT_FAILURE;
}
