include .env
export

ZEROCLAW  := /home/anhng/.local/bin/zeroclaw
RUN_DIR   := .run

run:
	mkdir -p $(RUN_DIR)
	envsubst < config.toml > $(RUN_DIR)/config.toml
	$(ZEROCLAW) daemon --config-dir $(RUN_DIR)

status:
	$(ZEROCLAW) status --config-dir $(RUN_DIR)

stop:
	$(ZEROCLAW) estop engage --config-dir $(RUN_DIR)

doctor:
	$(ZEROCLAW) doctor --config-dir $(RUN_DIR)
