# The calls to the core

One file for each area, named as the commands of the shell are (`src-tauri/src/commands/`). Each
call is one function, with the types of what goes and what comes. `backend.ts` is the only place
that calls.

`contract.generated.ts` is written by a test of the shell (`src-tauri/src/contract.rs`): what Rust
sends, typed as it is declared here. `pnpm check` fails where the two differ. **It is never changed
by hand**: run the test, and commit it with the change.

`text.ts`, `people.ts` and `arrangement.ts` have types that the core and the project share. They lie
here since both stand on them.

- A type here says what goes over, and nothing of how it is shown.
- A call that fails throws a `BackendError`, with words for the writer. Whoever calls shows it.
- Outside the program, as in the tests, there is no core (`inTauri`).
- A new command is entered in the shell's list, and in the contract where it sends something.
