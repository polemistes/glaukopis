//! Linux on Wayland: the portal `org.freedesktop.portal.Screenshot`, asked
//! plainly and, with `--interactive`, interactively. A Wayland program is
//! told nothing of the other windows, so none are listed.

use crate::report::ms;
use crate::{Args, Report};
use serde_json::{Value, json};
use std::collections::HashMap;
use std::sync::mpsc;
use std::time::{Duration, Instant};
use zbus::blocking::{Connection, MessageIterator};
use zbus::zvariant::{OwnedObjectPath, OwnedValue, Value as ZValue};

const DESTINATION: &str = "org.freedesktop.portal.Desktop";
const PATH: &str = "/org/freedesktop/portal/desktop";
const SCREENSHOT: &str = "org.freedesktop.portal.Screenshot";
const REGISTRY: &str = "org.freedesktop.host.portal.Registry";
const APP_ID: &str = "org.glaukopis.Glaukopis";

pub fn run(r: &mut Report, args: &Args) {
    r.set("windows", json!({ "told": false, "titles_given": false, "list": [] }));
    r.say("Windows: not told (a Wayland program is not told what other windows there are).");
    r.say("Monitors: not read by this trial on Wayland (a program sees them through its own connection to the compositor, which this trial does not make).");

    let start = Instant::now();
    let conn = match Connection::session() {
        Ok(conn) => conn,
        Err(e) => return r.say(format!("The session's bus could not be reached: {e}")),
    };
    // The portal's own log names the caller by this, with the id it took
    // the caller for.
    let unique = conn.unique_name().map(|n| n.to_string());
    r.say(format!("Name on the bus: {}", unique.as_deref().unwrap_or("?")));
    r.set("unique_name", unique);
    let interfaces = interfaces(&conn);
    let has = |name: &str| interfaces.iter().any(|i| i == name);
    r.set("portal_interfaces", interfaces.clone());
    r.say(format!("Portal interfaces at {PATH}: {}", interfaces.join(", ")));
    r.set("has_screenshot", has(SCREENSHOT));
    r.set("has_registry", has(REGISTRY));
    r.set("has_global_shortcuts", has("org.freedesktop.portal.GlobalShortcuts"));
    r.say(format!(
        "Screenshot: {}; Registry: {}; GlobalShortcuts: {}",
        yes(has(SCREENSHOT)),
        yes(has(REGISTRY)),
        yes(has("org.freedesktop.portal.GlobalShortcuts"))
    ));

    // Registering must come before any call of a portal on this connection.
    if args.no_register {
        r.set("registered", "not asked (--no-register)");
        r.say("Registry: not asked, so that the portal names the trial by its unit or not at all.");
    } else if has(REGISTRY) {
        let options: HashMap<&str, ZValue> = HashMap::new();
        let result = conn.call_method(Some(DESTINATION), PATH, Some(REGISTRY), "Register", &(APP_ID, options));
        let said = match &result {
            Ok(_) => "registered".to_string(),
            Err(e) => format!("refused: {e}"),
        };
        r.set("registered", json!({ "app_id": APP_ID, "result": said }));
        r.say(format!("Registry: {APP_ID} {said}"));
    } else {
        r.set("registered", Value::Null);
        r.say("Registry: not there, so the portal knows the trial by its unit or not at all.");
    }

    if !has(SCREENSHOT) {
        r.set("total_ms", ms(start));
        return r.say("No door for the screen: org.freedesktop.portal.Screenshot is not offered.");
    }
    let version = property(&conn, "version");
    let targets = property(&conn, "AvailableTargets");
    r.set("screenshot_version", version);
    r.set("available_targets", targets);
    r.say(format!(
        "Screenshot version {:?}, AvailableTargets {:?} (1 screen, 2 window, 4 area, 8 active window)",
        version, targets
    ));

    let plain = ask(r, &conn, false, args);
    r.set("plain", plain);
    if args.interactive {
        let interactive = ask(r, &conn, true, args);
        r.set("interactive", interactive);
    }
    r.set("total_ms", ms(start));
}

fn yes(b: bool) -> &'static str {
    if b { "there" } else { "not there" }
}

/// The interfaces the portal offers on its object, from its introspection.
fn interfaces(conn: &Connection) -> Vec<String> {
    let xml: String = match conn
        .call_method(Some(DESTINATION), PATH, Some("org.freedesktop.DBus.Introspectable"), "Introspect", &())
        .and_then(|m| m.body().deserialize::<String>())
    {
        Ok(xml) => xml,
        Err(_) => return Vec::new(),
    };
    xml.split("<interface name=\"").skip(1).filter_map(|s| s.split('"').next()).map(str::to_string).collect()
}

fn property(conn: &Connection, name: &str) -> Option<u32> {
    let reply = conn
        .call_method(Some(DESTINATION), PATH, Some("org.freedesktop.DBus.Properties"), "Get", &(SCREENSHOT, name))
        .ok()?;
    let value: OwnedValue = reply.body().deserialize().ok()?;
    u32::try_from(value).ok()
}

/// Asks for the screen once and waits for the answer, up to the timeout.
fn ask(r: &mut Report, conn: &Connection, interactive: bool, args: &Args) -> Value {
    let how = if interactive { "interactively" } else { "plainly" };
    let token = format!("glaukopis_try_{}", if interactive { "interactive" } else { "plain" });
    let sender = conn.unique_name().map(|n| n.as_str().trim_start_matches(':').replace('.', "_")).unwrap_or_default();
    let handle = format!("{PATH}/request/{sender}/{token}");

    // The answer is listened for before asking, so that it cannot come first.
    let rule = zbus::MatchRule::builder()
        .msg_type(zbus::message::Type::Signal)
        .interface("org.freedesktop.portal.Request")
        .and_then(|b| b.member("Response"))
        .and_then(|b| b.path(handle.as_str()))
        .map(|b| b.build());
    let mut answers = match rule.and_then(|rule| MessageIterator::for_match_rule(rule, conn, Some(4))) {
        Ok(answers) => answers,
        Err(e) => {
            r.say(format!("Asked {how}: could not listen for the answer: {e}"));
            return json!({ "error": e.to_string() });
        }
    };
    let (send, receive) = mpsc::channel();
    std::thread::spawn(move || {
        let _ = send.send(answers.next());
    });

    // The call is made apart too: a portal may answer the call itself only
    // once its desktop has answered, and a trial must not wait for ever.
    let (sent, replied) = mpsc::channel();
    let caller = conn.clone();
    let token_option = token.clone();
    let asked = Instant::now();
    std::thread::spawn(move || {
        let mut options: HashMap<&str, ZValue> = HashMap::new();
        options.insert("handle_token", ZValue::from(token_option.as_str()));
        options.insert("interactive", ZValue::from(interactive));
        options.insert("modal", ZValue::from(false));
        let reply = caller.call_method(Some(DESTINATION), PATH, Some(SCREENSHOT), "Screenshot", &("", options));
        let _ = sent.send(reply.and_then(|m| m.body().deserialize::<OwnedObjectPath>()));
    });
    let deadline = asked + Duration::from_secs(args.timeout);
    let left = || deadline.saturating_duration_since(Instant::now());
    let given = match replied.recv_timeout(left()) {
        Ok(Ok(path)) => {
            let call_ms = ms(asked);
            r.say(format!("Asked {how}: the call was answered in {call_ms} ms"));
            Some(path.as_str().to_string())
        }
        Ok(Err(e)) => {
            r.say(format!("Asked {how}: the call was refused: {e}"));
            return json!({ "error": e.to_string(), "ms": ms(asked) });
        }
        Err(_) => {
            r.say(format!("Asked {how}: the call itself was not answered in {} s.", args.timeout));
            None
        }
    };
    if given.as_deref().is_some_and(|g| g != handle) {
        r.say(format!("Asked {how}: the request is {given:?}, not the one listened at ({handle})."));
    }

    let answer = match receive.recv_timeout(left()) {
        Ok(Some(Ok(message))) => message,
        Ok(other) => {
            let e = format!("{:?}", other.map(|m| m.err()));
            r.say(format!("Asked {how}: no answer could be read: {e}"));
            return json!({ "error": e, "ms": ms(asked) });
        }
        Err(_) => {
            // Nobody answered in time: the request is closed, so that the
            // desktop takes its window away; the trial does not wait for that.
            let closer = conn.clone();
            let request = handle.clone();
            std::thread::spawn(move || {
                let _ = closer.call_method(
                    Some(DESTINATION),
                    request.as_str(),
                    Some("org.freedesktop.portal.Request"),
                    "Close",
                    &(),
                );
            });
            std::thread::sleep(Duration::from_millis(500));
            r.say(format!(
                "Asked {how}: no answer in {} s (the desktop's window or question waited for someone to answer it, or the desktop never answered). The request was closed.",
                args.timeout
            ));
            return json!({ "timed_out": true, "timeout_s": args.timeout, "call_answered": given.is_some(), "handle": given });
        }
    };
    let took = ms(asked);
    let (code, results): (u32, HashMap<String, OwnedValue>) = match answer.body().deserialize() {
        Ok(body) => body,
        Err(e) => {
            r.say(format!("Asked {how}: the answer could not be read: {e}"));
            return json!({ "error": e.to_string(), "ms": took });
        }
    };
    let meaning = match code {
        0 => "given",
        1 => "cancelled by the user",
        2 => "refused or ended otherwise",
        _ => "unknown",
    };
    let uri = results.get("uri").and_then(|v| <&str>::try_from(v).ok()).map(str::to_string);
    r.say(format!("Asked {how}: response {code} ({meaning}) in {took} ms, uri {uri:?}"));
    let mut out = json!({ "response": code, "meaning": meaning, "ms": took, "uri": uri });
    if let Some(uri) = uri {
        out["file"] = file(r, &uri, args, interactive);
    }
    out
}

/// What the portal's file is: its size in pixels, where it is, and whether
/// it is the trial's to delete.
fn file(r: &mut Report, uri: &str, args: &Args, interactive: bool) -> Value {
    let Some(path) = uri.strip_prefix("file://").map(unescape) else {
        r.say("  the uri is no file.");
        return json!({ "path": null });
    };
    let bytes = match std::fs::read(&path) {
        Ok(bytes) => bytes,
        Err(e) => {
            r.say(format!("  {path} could not be read: {e}"));
            return json!({ "path": path, "readable": false, "error": e.to_string() });
        }
    };
    let size = crate::png_size(&bytes);
    r.say(format!(
        "  file {path}, {} bytes, {}",
        bytes.len(),
        size.map(|(w, h)| format!("{w}x{h} pixels")).unwrap_or("not a PNG".into())
    ));
    if let Some(keep) = &args.keep {
        let keep = if interactive { keep.with_extension("interactive.png") } else { keep.clone() };
        match std::fs::write(&keep, &bytes) {
            Ok(()) => r.say(format!("  kept as {}", keep.display())),
            Err(e) => r.say(format!("  not kept: {e}")),
        }
    }
    let deleted = std::fs::remove_file(&path);
    r.say(format!(
        "  deleted by the trial: {}",
        match &deleted {
            Ok(()) => "yes".to_string(),
            Err(e) => format!("no: {e}"),
        }
    ));
    json!({
        "path": path, "bytes": bytes.len(),
        "width": size.map(|s| s.0), "height": size.map(|s| s.1),
        "deleted": deleted.is_ok(), "delete_error": deleted.err().map(|e| e.to_string()),
    })
}

/// A path of a file uri, with its %XX made bytes again.
fn unescape(s: &str) -> String {
    let mut out = Vec::with_capacity(s.len());
    let bytes = s.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%'
            && i + 2 < bytes.len()
            && let Some(b) =
                std::str::from_utf8(&bytes[i + 1..i + 3]).ok().and_then(|hex| u8::from_str_radix(hex, 16).ok())
        {
            out.push(b);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8_lossy(&out).into_owned()
}
