// No console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    // Started to read a PDF in a process of its own: that, and nothing else.
    let args: Vec<std::ffi::OsString> = std::env::args_os().collect();
    // Started by Firefox as the helper of the plugin of the notebook, with
    // the path of its manifest: that, and nothing else, before anything of
    // the application starts.
    if let Some(code) = glaukopis_core::notebook::host::serve(&args) {
        std::process::exit(code);
    }
    if args.get(1).is_some_and(|a| a == glaukopis_core::isolated::FLAG) {
        // What the child says in the log, such as a page it could not read,
        // goes where the application reads it and writes it into its own.
        let _ = tracing_subscriber::fmt()
            .with_writer(std::io::stderr)
            .with_max_level(tracing::Level::WARN)
            .with_ansi(false)
            .without_time()
            .try_init();
    }
    if let Some(code) = glaukopis_core::isolated::serve(&args) {
        std::process::exit(code);
    }
    // Started to write a snippet in a window of its own (`--snippet`, or `--note`,
    // as it was called before): that window, and nothing else of the application.
    if glaukopis_core::notebook::note_window::asked(&args) {
        glaukopis_app::run_note_window();
        return;
    }
    // Started to cut a part of the screen (`--cut`): the screen read, the
    // windows that mark it, and nothing else of the application; or to cut
    // the part last marked again (`--cut-again`), with no window to mark in.
    if glaukopis_core::notebook::cut::asked_again(&args) {
        glaukopis_app::run_cut(true);
        return;
    }
    if glaukopis_core::notebook::cut::asked(&args) {
        glaukopis_app::run_cut(false);
        return;
    }
    // Started as the phone, for trying it on a computer (`--phone`): that
    // role, in a window as narrow as a phone, and nothing else.
    if glaukopis_app::phone_asked(&args) {
        glaukopis_app::run_phone();
        return;
    }
    glaukopis_app::run()
}
