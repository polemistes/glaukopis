# Everything the trial makes stays in this folder.
export T=$(cd "$(dirname "$0")" && pwd)
export CARGO_HOME=$T/cargo-home CARGO_TARGET_DIR=$T/target TMPDIR=$T/tmp
