CC ?= cc
CFLAGS ?= -O2 -g
WARNINGS = -std=c11 -Wall -Wextra -Wpedantic

producer_consumer: producer_consumer.c
	$(CC) $(WARNINGS) $(CFLAGS) -pthread -o $@ $<

.PHONY: run clean

run: producer_consumer
	./producer_consumer

clean:
	rm -f producer_consumer
