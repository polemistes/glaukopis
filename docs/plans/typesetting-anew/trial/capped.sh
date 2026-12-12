#!/bin/sh
# A command under a cap on its memory, its output in run.log.
. "$(dirname "$0")/env.sh"
systemd-run --user --collect --wait -q --pipe -p MemoryMax=${CAP:-5G} -p MemorySwapMax=0 --working-directory=$T --setenv=PATH="$PATH" --setenv=HOME="$HOME" --setenv=CARGO_HOME=$CARGO_HOME --setenv=CARGO_TARGET_DIR=$CARGO_TARGET_DIR --setenv=TMPDIR=$TMPDIR "$@"
