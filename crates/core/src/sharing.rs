//! Talking to a collaboration server: what is asked of it over HTTP.
//!
//! The project itself travels over a WebSocket that the interface opens. What
//! is here is the rest: publishing, inviting, joining, and the tickets that
//! open the socket, and the pictures of the figures, which are files and are
//! sent and fetched one by one. The token of a project is used here and
//! nowhere else; the interface never holds it. See ADR 0006.

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::error::{Error, Result};
use crate::library::attachments::hash_bytes;
use crate::library::attachments::is_hash;
use crate::library::figures::{self, Image, KeepImages};
use crate::library::files::{FileKind, kind_of as file_kind};
use crate::library::fonts;
use crate::net::{self, Client};
use crate::tr;

/// The version of what is said between the application and the server that
/// this application speaks.
pub const PROTOCOL: u32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServerInfo {
    /// The address as it is kept: with its scheme, without a slash at the end.
    #[serde(default)]
    pub server: String,
    pub version: String,
    pub protocol: u32,
    pub password_required: bool,
    /// Whether what is sent to the server is encrypted on its way.
    #[serde(default)]
    pub encrypted: bool,
    /// What the server takes, in bytes, where it tells it (a server of an earlier version does not): one file of a
    /// shared document, all the files of one together, and the text and history of one document, also of one
    /// between the writer's own computers.
    #[serde(default)]
    pub max_file_bytes: Option<u64>,
    #[serde(default)]
    pub max_room_bytes: Option<u64>,
    #[serde(default)]
    pub max_document_bytes: Option<u64>,
    /// One file between the writer's own computers, and all of those together.
    #[serde(default)]
    pub max_home_file_bytes: Option<u64>,
    #[serde(default)]
    pub max_home_bytes: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Joined {
    pub room: String,
    pub name: String,
    pub member: String,
    /// Skipped on its way to the interface.
    #[serde(skip_serializing)]
    pub token: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Member {
    pub id: String,
    pub name: String,
    pub joined: i64,
    pub last_seen: i64,
    pub present: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Invitation {
    #[serde(default)]
    pub id: String,
    /// What the server keeps of the code: `code_hash` of it. Told to the
    /// owner alone, who knows a code of their own by it.
    #[serde(default)]
    pub hash: String,
    /// The code: only where the invitation was just made. The server keeps
    /// nothing but its hash, and tells it this once.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub code: Option<String>,
    #[serde(default)]
    pub label: String,
    pub created: i64,
    pub expires: Option<i64>,
    pub uses_left: Option<u32>,
    #[serde(default)]
    pub used: u32,
    pub open: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Room {
    pub room: String,
    pub name: String,
    pub created: i64,
    pub role: String,
    pub you: Option<String>,
    pub owner_present: bool,
    pub members: Vec<Member>,
    #[serde(default)]
    pub invitations: Vec<Invitation>,
}

/// A code as it may have been typed, written as the server writes one: in
/// capitals, in groups of four with hyphens between, and with the signs that
/// are taken for one another read as those the alphabet of codes has (no 0
/// and O, no 1, I and L). The server has the same, in its `secrets`, and
/// its tests hold the two to agree.
pub fn normalise_code(typed: &str) -> String {
    let letters: String = typed
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .map(|c| c.to_ascii_uppercase())
        .map(|c| match c {
            '0' | 'O' => 'Q',
            '1' | 'I' | 'L' => 'J',
            c => c,
        })
        .collect();
    letters.as_bytes().chunks(4).map(|c| std::str::from_utf8(c).unwrap_or("")).collect::<Vec<_>>().join("-")
}

/// What the server keeps of a code, and what the owner is told of one: its
/// hash, taken of the code as `normalise_code` writes it.
pub fn code_hash(code: &str) -> String {
    crate::library::attachments::hash_bytes(normalise_code(code).as_bytes())
}

/// An address of a server as it may have been typed, made whole: `example.org`
/// becomes `https://example.org`. Without a scheme, only this computer itself
/// is spoken to without encryption.
pub fn normalise_server(typed: &str) -> Result<String> {
    let typed = typed.trim();
    if typed.is_empty() {
        return Err(Error::invalid(tr!("core-sharing-enter-address")));
    }
    if typed.contains(char::is_whitespace) {
        return Err(Error::invalid(tr!("core-sharing-no-spaces")));
    }
    let (scheme, rest) = match typed.split_once("://") {
        Some((scheme, rest)) => match scheme.to_lowercase().as_str() {
            "http" | "ws" => ("http", rest),
            "https" | "wss" => ("https", rest),
            other => {
                return Err(Error::invalid(tr!("core-sharing-scheme", scheme = other)));
            }
        },
        None => (if is_this_computer(typed) { "http" } else { "https" }, typed),
    };
    let rest = rest.trim_end_matches('/');
    let host = rest.split('/').next().unwrap_or("");
    if !is_host(host) || rest.contains(['?', '#']) {
        return Err(Error::invalid(tr!("core-sharing-not-an-address")));
    }
    // The name of the host in small letters; the path as it was typed.
    let (host, path) = rest.split_at(host.len());
    Ok(format!("{scheme}://{}{path}", host.to_lowercase()))
}

/// A name or a number, with a port or without.
fn is_host(host: &str) -> bool {
    let (name, port) = match host.strip_prefix('[') {
        Some(inner) => match inner.split_once(']') {
            Some((name, after)) => (name, after.strip_prefix(':')),
            None => return false,
        },
        None => match host.split_once(':') {
            Some((name, port)) => (name, Some(port)),
            None => (host, None),
        },
    };
    let bracketed = host.starts_with('[');
    let named = !name.is_empty()
        && name.chars().all(|c| c.is_alphanumeric() || matches!(c, '-' | '.') || (bracketed && c == ':'))
        && !name.starts_with(['-', '.']);
    let numbered = port.is_none_or(|p| !p.is_empty() && p.len() <= 5 && p.chars().all(|c| c.is_ascii_digit()));
    named && numbered && (port.is_some() || !bracketed || host.ends_with(']'))
}

fn host_of(address: &str) -> &str {
    let rest = address.split_once("://").map(|(_, r)| r).unwrap_or(address);
    let host = rest.split(['/', '?', '#']).next().unwrap_or("");
    if let Some(inner) = host.strip_prefix('[') {
        return inner.split(']').next().unwrap_or(inner);
    }
    match host.rsplit_once(':') {
        Some((name, port)) if port.chars().all(|c| c.is_ascii_digit()) => name,
        _ => host,
    }
}

fn is_this_computer(address: &str) -> bool {
    let host = host_of(address).to_lowercase();
    host == "localhost" || host == "::1" || host.starts_with("127.") || host.ends_with(".localhost")
}

/// Whether what is sent to the server is encrypted on its way, or never leaves this computer.
pub fn is_encrypted(server: &str) -> bool {
    server.starts_with("https://") || is_this_computer(server)
}

/// The address the interface opens its socket at. `form` is the form of the
/// texts the interface knows: a server that knows of forms lets no one into
/// a project who does not know the form its texts are in, since their editor
/// would take out of the project, for everyone, what it does not know (ADR
/// 0111). An address that says none is taken as saying the first.
pub fn socket_url(server: &str, room: &str, ticket: &str, form: u32) -> String {
    let base = match server.split_once("://") {
        Some(("https", rest)) => format!("wss://{rest}"),
        Some((_, rest)) => format!("ws://{rest}"),
        None => format!("wss://{server}"),
    };
    format!("{base}/ws/{}?ticket={}&form={form}", net::encode(room), net::encode(ticket))
}

/// An invitation as it was pasted: the address and the code may come together,
/// as they were sent. Returns what was found of each.
pub fn read_invitation(pasted: &str) -> (Option<String>, Option<String>) {
    let words: Vec<&str> = pasted
        .split_whitespace()
        .map(|w| w.trim_matches(|c: char| !c.is_ascii_alphanumeric() && c != '/'))
        .filter(|w| !w.is_empty())
        .collect();
    let server = words
        .iter()
        .filter(|w| w.starts_with("http://") || w.starts_with("https://"))
        .find_map(|w| normalise_server(w).ok());
    let code = (0..words.len()).find_map(|i| code_at(&words[i..]));
    (server, code)
}

/// The code that begins at the first of the words, if one does: written in
/// one piece, with hyphens, or with spaces between its three parts.
fn code_at(words: &[&str]) -> Option<String> {
    let four = |w: &&str| w.len() == 4 && w.chars().all(|c| c.is_ascii_alphanumeric());
    let first = *words.first()?;
    let parts: Vec<&str> = first.split('-').collect();
    let letters = if parts.len() == 3 && parts.iter().all(four) {
        parts.concat()
    } else if words.len() >= 3 && words[..3].iter().all(four) && looks_like_a_code(&words[..3].concat()) {
        words[..3].concat()
    } else if first.len() == 12 && first.chars().all(|c| c.is_ascii_alphanumeric()) && looks_like_a_code(first) {
        first.to_owned()
    } else {
        return None;
    };
    let parts: Vec<String> =
        letters.to_uppercase().as_bytes().chunks(4).map(|c| String::from_utf8_lossy(c).into_owned()).collect();
    Some(parts.join("-"))
}

/// Twelve letters may be a word, or three words. A code has digits in it, or
/// is written in capitals.
fn looks_like_a_code(letters: &str) -> bool {
    letters.chars().any(|c| c.is_ascii_digit()) || letters.chars().all(|c| c.is_ascii_uppercase())
}

/// What the server names its refusals, as the interface is told them.
fn kind(named: &str, status: u16) -> &'static str {
    match named {
        "no-room" => "no-room",
        "not-admitted" => "not-admitted",
        "not-owner" => "not-owner",
        "bad-code" => "bad-code",
        "exists" => "exists",
        "full" => "full",
        "password" => "password",
        "too-many" => "too-many",
        "invalid" => "invalid",
        "no-file" => "no-file",
        "too-large" => "too-large",
        // Of the homes through which a writer's computers are synchronized.
        "no-home" => "no-home",
        "later" => "later",
        _ => match status {
            401 => "not-admitted",
            404 => "no-room",
            429 => "too-many",
            _ => "server",
        },
    }
}

/// What the user is told, in whole sentences. A refusal the application
/// has no words for is passed on in the server's English, and said in the
/// log; the test of the server (in its api.rs) holds every refusal it may
/// give to having words here, so that this happens only with a server newer
/// than the application.
fn explain(kind: &str, from_server: &str, host: &str) -> String {
    if let Some(said) = in_words(kind, from_server, host) {
        return said;
    }
    tracing::warn!(kind, said = from_server, "the server refused in words the application has none for");
    let mut text = from_server.to_owned();
    if let Some(first) = text.get(..1) {
        text = first.to_uppercase() + &text[1..];
    }
    if !text.ends_with(['.', '!', '?']) {
        text.push('.');
    }
    text
}

/// A refusal in the words of the interface, where the application has them.
fn in_words(kind: &str, from_server: &str, host: &str) -> Option<String> {
    // What is said of a home, through which a writer's computers are
    // synchronized, is told apart from what is said of a project of the
    // same kind by the server's own words.
    let of_a_home = from_server.contains("home");
    Some(match kind {
        "no-room" => tr!("core-sharing-no-room"),
        "no-home" => tr!("core-sharing-no-home"),
        "later" => tr!("core-sharing-later"),
        "not-admitted" | "full" if of_a_home => return in_own_words(from_server),
        "not-admitted" => tr!("core-sharing-not-admitted"),
        "not-owner" => tr!("core-sharing-not-owner"),
        "bad-code" => tr!("core-sharing-bad-code"),
        "exists" => tr!("core-sharing-exists"),
        "full" => tr!("core-sharing-full"),
        "password" if from_server.contains("asks for a password") => {
            tr!("core-sharing-password-asked")
        }
        "password" => tr!("core-sharing-password-wrong"),
        "too-many" => tr!("core-sharing-too-many"),
        "no-file" => tr!("core-sharing-no-file"),
        // What failed on the server itself (its disk) is the server's to
        // mend: the user is told that it failed, the log what it said.
        "server" => {
            if !from_server.is_empty() {
                tracing::warn!(%host, said = from_server, "the server failed");
            }
            tr!("core-sharing-server-error", host = host)
        }
        _ if from_server.is_empty() => tr!("core-sharing-server-error", host = host),
        _ => return in_own_words(from_server),
    })
}

/// What the user is told of a refusal as the server sends it (the `error`
/// it names, the status, and its `message`), where the application has
/// words of its own for it; None where it would pass the server's English
/// on. For the test of the server, which asks this of every refusal it may give.
pub fn refusal_in_words(error: &str, status: u16, message: &str) -> Option<String> {
    in_words(kind(error, status), message, "the server")
}

/// What the server says in its own words, which are English, said in the
/// language of the interface where the words are known. Words that are not
/// known are passed on as the server said them.
fn in_own_words(from_server: &str) -> Option<String> {
    let said = from_server.trim().trim_end_matches('.');
    let most = |before: &str, after: &str| said.strip_prefix(before)?.strip_suffix(after).map(str::to_owned);
    let words = match said {
        "the project has no name" => tr!("core-sharing-no-name"),
        "the id of the project is not one the server can use" => tr!("core-sharing-bad-id"),
        "there are fifty open invitations already; withdraw some" => tr!("core-sharing-many-invitations"),
        "there is no such collaborator" => tr!("core-sharing-no-collaborator"),
        "the file did not arrive whole" => tr!("core-sharing-not-whole"),
        "a file is named by the SHA-256 of what it holds: 64 characters, each of 0 to 9 or a to f" => {
            tr!("core-sharing-bad-file-name")
        }
        "what was sent is not what its name says it is: its SHA-256 is another" => tr!("core-sharing-not-as-named"),
        // Of the homes through which a writer's computers are synchronized.
        "the token is not valid for this home: the computer may have been removed from it" => {
            tr!("core-sharing-home-not-admitted")
        }
        "the server holds as many homes as it is allowed to" => tr!("core-sharing-home-full"),
        "a home may have sixteen computers; remove one first" => tr!("core-sharing-many-computers"),
        "there are five open codes already; withdraw one" => tr!("core-sharing-many-codes"),
        "there is no such computer in the home" => tr!("core-sharing-no-computer"),
        "the computer has no name" => tr!("core-sharing-no-computer-name"),
        "the kind of a document is one to sixteen small letters" => tr!("core-sharing-bad-kind"),
        "the id of the document is not one the server can use" => tr!("core-sharing-bad-document"),
        "the home keeps as many documents as it may" => tr!("core-sharing-many-documents"),
        "what was sent is not an exchange as this server reads it" => tr!("core-sharing-not-an-exchange"),
        "a change that was sent could not be read" => tr!("core-sharing-unreadable-change"),
        "the document would be larger than this server keeps" => tr!("core-sharing-document-too-large"),
        _ => {
            if let Some(most) = most("the file is larger than this server takes: one file may hold ", " at the most") {
                tr!("core-sharing-file-too-large", most = most)
            } else if let Some(most) = most(
                "there is not room for the file: the files of a home may hold ",
                " together at the most on this server",
            ) {
                tr!("core-sharing-home-files-full", most = most)
            } else {
                let most = most(
                    "there is not room for the file: the files of one project may hold ",
                    " together at the most on this server",
                )?;
                tr!("core-sharing-project-full", most = most)
            }
        }
    };
    Some(words)
}

/// A server, and the client by which it is reached.
pub struct Remote<'a> {
    client: &'a Client,
    server: String,
}

impl<'a> Remote<'a> {
    /// `server` as it is kept, or as it was typed.
    pub fn new(client: &'a Client, server: &str) -> Result<Self> {
        Ok(Remote { client, server: normalise_server(server)? })
    }

    pub fn server(&self) -> &str {
        &self.server
    }

    pub(crate) fn ask(&self, method: &str, path: &str, token: Option<&str>, body: Option<Value>) -> Result<Value> {
        let url = format!("{}{path}", self.server);
        let response = self.client.send(method, &url, token, body.as_ref())?;
        let host = net::host(&url);
        let value: Value = if response.body.trim().is_empty() {
            Value::Null
        } else {
            match serde_json::from_str(&response.body) {
                Ok(value) => value,
                // Something else than our server answered: a proxy, or another site altogether.
                Err(_) if (200..300).contains(&response.status) => return Err(not_a_server(&host)),
                Err(_) => Value::Null,
            }
        };
        if (200..300).contains(&response.status) {
            return Ok(value);
        }
        Err(self.refused(response.status, &value))
    }

    /// What an answer that is no success says went wrong: the refusal the
    /// server names, in the words of the interface, or what stands between
    /// the application and a server. For what is asked in bytes as well
    /// (`sync::remote`), whose refusals come as these do.
    pub(crate) fn refused(&self, status: u16, value: &Value) -> Error {
        let host = net::host(&self.server);
        let named = value.get("error").and_then(Value::as_str);
        let message = value.get("message").and_then(Value::as_str).unwrap_or("");
        match named {
            Some(named) => {
                let kind = kind(named, status);
                Error::Refused { kind, message: explain(kind, message, &host) }
            }
            None if status == 404 => not_a_server(&host),
            None if matches!(status, 502..=504) => Error::Network(tr!("core-sharing-no-answer-behind", host = &host)),
            None => Error::Network(tr!("network-status", host = &host, status = status)),
        }
    }

    pub(crate) fn read<T: serde::de::DeserializeOwned>(&self, value: Value) -> Result<T> {
        serde_json::from_value(value).map_err(|_| not_a_server(&net::host(&self.server)))
    }

    /// Asks the server what it is. Fails if there is none of ours at the address.
    pub fn info(&self) -> Result<ServerInfo> {
        let value = self.ask("GET", "/api/info", None, None)?;
        if value.get("name").and_then(Value::as_str) != Some("glaukopis-server") {
            return Err(not_a_server(&net::host(&self.server)));
        }
        let mut info: ServerInfo = self.read(value)?;
        if info.protocol > PROTOCOL {
            return Err(Error::invalid(tr!("core-sharing-newer")));
        }
        info.server = self.server.clone();
        info.encrypted = is_encrypted(&self.server);
        Ok(info)
    }

    /// Puts a project on the server. Returns the owner's token.
    pub fn publish(&self, room: &str, name: &str, password: Option<&str>) -> Result<String> {
        let mut body = json!({ "room": room, "name": name });
        if let Some(p) = password.filter(|p| !p.is_empty()) {
            body["password"] = json!(p);
        }
        let value = self.ask("POST", "/api/rooms", None, Some(body))?;
        value
            .get("token")
            .and_then(Value::as_str)
            .map(str::to_owned)
            .ok_or_else(|| not_a_server(&net::host(&self.server)))
    }

    pub fn join(&self, code: &str, name: &str) -> Result<Joined> {
        let value = self.ask("POST", "/api/join", None, Some(json!({ "code": code, "name": name })))?;
        self.read(value)
    }

    fn room_path(room: &str) -> String {
        format!("/api/rooms/{}", net::encode(room))
    }

    pub fn room(&self, room: &str, token: &str) -> Result<Room> {
        let value = self.ask("GET", &Self::room_path(room), Some(token), None)?;
        self.read(value)
    }

    pub fn rename(&self, room: &str, token: &str, name: &str) -> Result<Room> {
        let value = self.ask("PATCH", &Self::room_path(room), Some(token), Some(json!({ "name": name })))?;
        self.read(value)
    }

    /// Takes the project off the server.
    pub fn remove(&self, room: &str, token: &str) -> Result<()> {
        self.ask("DELETE", &Self::room_path(room), Some(token), None).map(|_| ())
    }

    pub fn ticket(&self, room: &str, token: &str) -> Result<String> {
        let value = self.ask("POST", &format!("{}/tickets", Self::room_path(room)), Some(token), None)?;
        value
            .get("ticket")
            .and_then(Value::as_str)
            .map(str::to_owned)
            .ok_or_else(|| not_a_server(&net::host(&self.server)))
    }

    /// Makes a code. `uses` is how many may come by it, `hours` for how long it is good.
    pub fn invite(
        &self,
        room: &str,
        token: &str,
        label: &str,
        uses: Option<u32>,
        hours: Option<u32>,
    ) -> Result<Invitation> {
        let body = json!({ "label": label, "uses": uses, "hours": hours });
        let value = self.ask("POST", &format!("{}/invitations", Self::room_path(room)), Some(token), Some(body))?;
        self.read(value)
    }

    /// Withdraws an invitation, by its id.
    pub fn withdraw(&self, room: &str, token: &str, invitation: &str) -> Result<()> {
        let path = format!("{}/invitations/{}", Self::room_path(room), net::encode(invitation));
        self.ask("DELETE", &path, Some(token), None).map(|_| ())
    }

    /// Removes a collaborator; or, asked by the collaborator, leaves.
    pub fn remove_member(&self, room: &str, token: &str, member: &str) -> Result<()> {
        let path = format!("{}/members/{}", Self::room_path(room), net::encode(member));
        self.ask("DELETE", &path, Some(token), None).map(|_| ())
    }
}

/// A picture as the server has it.
#[derive(Debug, Clone, PartialEq, Deserialize)]
pub struct RemoteFile {
    pub hash: String,
    pub size: u64,
}

/// A picture that a project uses, or a font it carries, as the project names it.
#[derive(Debug, Clone, Default, PartialEq, Deserialize)]
#[serde(default)]
pub struct Used {
    pub hash: String,
    pub extension: String,
    /// What it is called in the project, for one who is given it.
    pub name: String,
}

impl Used {
    fn is_font(&self) -> bool {
        file_kind(&format!("x.{}", self.extension)) == FileKind::Font
    }
}

/// What came of bringing the pictures of a project and those the server has
/// of it to be the same.
#[derive(Debug, Clone, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Synced {
    pub sent: usize,
    pub fetched: usize,
    /// What could not be done, in words for the user. Each is said once.
    pub problems: Vec<String>,
}

impl Remote<'_> {
    pub(crate) fn refusal(&self, status: u16, body: &[u8]) -> Error {
        let host = net::host(&self.server);
        let value: Value = serde_json::from_slice(body).unwrap_or(Value::Null);
        let message = value.get("message").and_then(Value::as_str).unwrap_or("");
        match value.get("error").and_then(Value::as_str) {
            Some(named) => {
                let kind = kind(named, status);
                Error::Refused { kind, message: explain(kind, message, &host) }
            }
            // A proxy that takes less than the server does says so by itself.
            None if status == 413 => {
                Error::Refused { kind: "too-large", message: tr!("core-sharing-picture-too-large", host = &host) }
            }
            None if status == 404 => not_a_server(&host),
            None => Error::Network(tr!("network-status", host = &host, status = status)),
        }
    }

    /// The pictures the server has of a project, and the most it lets one hold.
    pub fn files(&self, room: &str, token: &str) -> Result<(Vec<RemoteFile>, u64)> {
        self.files_in(&Self::room_path(room), token)
    }

    /// The files of a store of the server, by the path of what holds it:
    /// a project (`/api/rooms/<room>`), or the home of the writer's
    /// computers (`/api/homes/<home>`, record 0120), which keeps its files
    /// as a room does.
    pub(crate) fn files_in(&self, store: &str, token: &str) -> Result<(Vec<RemoteFile>, u64)> {
        let value = self.ask("GET", &format!("{store}/files"), Some(token), None)?;
        let most = value.get("maxFileBytes").and_then(Value::as_u64).unwrap_or(figures::MAX_BYTES);
        Ok((self.read(value.get("files").cloned().unwrap_or(Value::Null))?, most))
    }

    pub(crate) fn file_url(&self, store: &str, hash: &str) -> String {
        format!("{}{store}/files/{}", self.server, net::encode(hash))
    }

    pub fn fetch_file(&self, room: &str, token: &str, hash: &str) -> Result<Vec<u8>> {
        self.fetch_file_in(&Self::room_path(room), token, hash)
    }

    fn fetch_file_in(&self, store: &str, token: &str, hash: &str) -> Result<Vec<u8>> {
        self.fetch_at_most(store, token, hash, figures::MAX_BYTES)
    }

    /// A file of a store, of no more than so many bytes: a picture of no more
    /// than Glaukopis' own limit, a font of as many as one can have.
    fn fetch_at_most(&self, store: &str, token: &str, hash: &str, most: u64) -> Result<Vec<u8>> {
        let answer = self.client.fetch(&self.file_url(store, hash), token, most)?;
        if (200..300).contains(&answer.status) {
            Ok(answer.body)
        } else {
            Err(self.refusal(answer.status, &answer.body))
        }
    }

    pub fn send_file(&self, room: &str, token: &str, hash: &str, content: &[u8]) -> Result<()> {
        self.send_file_in(&Self::room_path(room), token, hash, content)
    }

    fn send_file_in(&self, store: &str, token: &str, hash: &str, content: &[u8]) -> Result<()> {
        let answer = self.client.put(&self.file_url(store, hash), token, content)?;
        if (200..300).contains(&answer.status) { Ok(()) } else { Err(self.refusal(answer.status, &answer.body)) }
    }

    /// Sends the images of a project that the server lacks, and the fonts it
    /// carries, and fetches those the server has of it that are lacking here.
    /// `used` are the images of the figures of the project and its fonts: no
    /// other file of the library is sent. What cannot be done with one image does not keep the others
    /// from being seen to. The library is held only while one is looked up
    /// or kept, never while one is sent or fetched.
    pub fn sync_pictures(&self, room: &str, token: &str, images: &impl KeepImages, used: &[Used]) -> Result<Synced> {
        self.sync_pictures_in(&Self::room_path(room), token, images, used, false)
    }

    /// As `sync_pictures`, for a project where what a picture says of
    /// itself does not go to the others (record 0148): a picture that says
    /// something is not sent. The interface gives each picture a copy that
    /// says nothing before it asks; this holds where it could not.
    pub fn sync_plain_pictures(
        &self,
        room: &str,
        token: &str,
        images: &impl KeepImages,
        used: &[Used],
    ) -> Result<Synced> {
        self.sync_pictures_in(&Self::room_path(room), token, images, used, true)
    }

    /// As `sync_pictures`, with a store of the server by its path (see
    /// `files_in`): the images of the writer's projects are brought to be
    /// the same as those their home keeps by the same steps.
    pub(crate) fn sync_pictures_in(
        &self,
        store: &str,
        token: &str,
        images: &impl KeepImages,
        used: &[Used],
        plain: bool,
    ) -> Result<Synced> {
        let (there, most) = self.files_in(store, token)?;
        let mut done = Synced::default();
        let mut problems: Vec<String> = Vec::new();
        let mut say = |problem: String| {
            if !problems.contains(&problem) {
                problems.push(problem);
            }
        };
        let mut sent: Vec<&str> = Vec::new();
        for picture in used {
            if !is_hash(&picture.hash)
                || sent.contains(&picture.hash.as_str())
                || there.iter().any(|f| f.hash == picture.hash)
            {
                continue;
            }
            // One that is not here either is with someone else, who sends it.
            let Some((_, path)) = images.image(&picture.hash) else { continue };
            let Some(size) = path.metadata().ok().filter(|m| m.is_file()).map(|m| m.len()) else { continue };
            sent.push(&picture.hash);
            if size > most {
                // Said before it is sent: a server that refuses what is on
                // its way may not be heard.
                let (host, most) = (net::host(&self.server), most >> 20);
                say(if picture.is_font() {
                    tr!(
                        "core-sharing-font-larger",
                        name = shown(&picture.name, &picture.hash),
                        host = host,
                        most = most
                    )
                } else {
                    tr!("core-sharing-picture-larger", host = host, most = most)
                });
                continue;
            }
            let content = match std::fs::read(&path) {
                Ok(content) => content,
                Err(e) => {
                    say(not_sent(picture, &Error::io(tr!("io-reading", path = &path), e)));
                    continue;
                }
            };
            // What cannot be read as a picture says nothing that is known to be taken out of it.
            if plain && figures::without_details(&content).is_ok_and(|said| said != content) {
                say(tr!("core-sharing-picture-says", name = shown(&picture.name, &picture.hash)));
                continue;
            }
            let sending = self.send_file_in(store, token, &picture.hash, &content);
            match sending {
                Ok(()) => done.sent += 1,
                Err(Error::Refused { message, .. }) => say(message),
                Err(e) => say(not_sent(picture, &e)),
            }
        }
        for file in &there {
            let known = used.iter().find(|u| u.hash == file.hash);
            // A font may be larger than a picture, which Glaukopis takes of no more than its own limit.
            let most = if known.is_some_and(Used::is_font) { fonts::MOST_BYTES } else { figures::MAX_BYTES };
            if !is_hash(&file.hash) || file.size > most || images.image(&file.hash).is_some() {
                continue;
            }
            let name = known.map(|u| u.name.as_str()).unwrap_or("");
            let not_fetched = |e: &Error| match known {
                Some(font) if font.is_font() => {
                    tr!("core-sharing-font-not-fetched", name = shown(name, &file.hash), error = e.to_string())
                }
                _ => tr!("core-sharing-picture-not-fetched", error = e.to_string()),
            };
            let content = match self.fetch_at_most(store, token, &file.hash, most) {
                Ok(content) => content,
                Err(Error::Refused { message, .. }) => {
                    say(message);
                    continue;
                }
                Err(e) => {
                    say(not_fetched(&e));
                    continue;
                }
            };
            // What the server gives under a name that is not what it holds was
            // damaged on its way or where it is kept: said, since the figure
            // stays empty for everyone until it is mended there.
            if hash_bytes(&content) != file.hash {
                tracing::warn!(hash = %file.hash, "a picture the server gave is not the one it listed");
                say(tr!("core-sharing-picture-not-as-listed", host = net::host(&self.server)));
                continue;
            }
            let image = Image { hash: file.hash.clone(), name: name.to_owned(), ..Default::default() };
            match images.keep(&image, &content) {
                Ok(_) => done.fetched += 1,
                // What is on the server and is neither a picture nor a font is nothing to the project.
                Err(Error::Invalid(_)) => {}
                Err(Error::Refused { message, .. }) => say(message),
                Err(e) => say(not_fetched(&e)),
            }
        }
        done.problems = problems;
        Ok(done)
    }
}

fn not_sent(of: &Used, e: &Error) -> String {
    if of.is_font() {
        tr!("core-sharing-font-not-sent", name = shown(&of.name, &of.hash), error = e.to_string())
    } else {
        tr!("core-sharing-picture-not-sent", error = e.to_string())
    }
}

/// What a picture is called in what is said of it: its name in the project, else its hash, shortened.
fn shown(name: &str, hash: &str) -> String {
    if name.trim().is_empty() { hash.chars().take(12).collect() } else { name.trim().to_owned() }
}

fn not_a_server(host: &str) -> Error {
    Error::Refused { kind: "no-server", message: tr!("core-sharing-no-server", host = host) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn codes_as_they_are_typed() {
        assert_eq!(normalise_code("abcd efgh jkmn"), "ABCD-EFGH-JKMN");
        assert_eq!(normalise_code("abcd-efgh-jkmn"), "ABCD-EFGH-JKMN");
        assert_eq!(normalise_code("abcd-efgh-jk10"), "ABCD-EFGH-JKJQ", "0 and 1 are read as Q and J");
        assert_eq!(code_hash("abcd efgh jkmn"), code_hash("ABCD-EFGH-JKMN"));
        assert_ne!(code_hash("ABCD-EFGH-JKMN"), code_hash("ABCD-EFGH-JKMP"));
        assert_eq!(code_hash("x").len(), 64);
    }

    #[test]
    fn addresses_as_they_are_typed() {
        assert_eq!(normalise_server(" example.org/ ").unwrap(), "https://example.org");
        assert_eq!(normalise_server("HTTPS://Example.org/Glaukopis/").unwrap(), "https://example.org/Glaukopis");
        assert_eq!(normalise_server("wss://example.org").unwrap(), "https://example.org");
        assert_eq!(normalise_server("localhost:8375").unwrap(), "http://localhost:8375");
        assert_eq!(normalise_server("127.0.0.1:8375").unwrap(), "http://127.0.0.1:8375");
        assert_eq!(normalise_server("192.168.1.20:8375").unwrap(), "https://192.168.1.20:8375");
        assert_eq!(normalise_server("http://192.168.1.20:8375").unwrap(), "http://192.168.1.20:8375");
        for bad in ["", "  ", "ftp://example.org", "example.org/?x=1", "two words", "user@example.org", "https://"] {
            assert!(normalise_server(bad).is_err(), "{bad:?}");
        }

        assert!(is_encrypted("https://example.org"));
        assert!(is_encrypted("http://localhost:8375"));
        assert!(is_encrypted("http://[::1]:8375"));
        assert!(!is_encrypted("http://192.168.1.20:8375"));
        assert!(!is_encrypted("http://localhost.example.org"));

        assert_eq!(
            socket_url("https://example.org/g", "0a1b-2c", "abc", 1),
            "wss://example.org/g/ws/0a1b-2c?ticket=abc&form=1"
        );
        assert_eq!(socket_url("http://localhost:8375", "r", "t", 2), "ws://localhost:8375/ws/r?ticket=t&form=2");
    }

    #[test]
    fn what_a_server_takes_is_read_where_it_says_it() {
        let earlier =
            json!({ "name": "glaukopis-server", "version": "0.3.3", "protocol": 1, "passwordRequired": false });
        let read: ServerInfo = serde_json::from_value(earlier).unwrap();
        assert_eq!((read.max_file_bytes, read.max_home_bytes), (None, None));
        let now = json!({
            "name": "glaukopis-server", "version": "0.3.4", "protocol": 1, "passwordRequired": false,
            "maxFileBytes": 1000, "maxRoomBytes": 1500, "maxDocumentBytes": 2000, "maxHomeFileBytes": 3000, "maxHomeBytes": 4000,
        });
        let read: ServerInfo = serde_json::from_value(now).unwrap();
        let told = [read.max_file_bytes, read.max_room_bytes, read.max_document_bytes, read.max_home_file_bytes];
        assert_eq!(told, [Some(1000), Some(1500), Some(2000), Some(3000)]);
        assert_eq!(read.max_home_bytes, Some(4000));
    }

    #[test]
    fn invitations_as_they_are_pasted() {
        let both = "Join me at https://example.org/glaukopis with the code K7QM-2FXA-9RTD.";
        assert_eq!(
            read_invitation(both),
            (Some("https://example.org/glaukopis".into()), Some("K7QM-2FXA-9RTD".into()))
        );
        assert_eq!(read_invitation("k7qm-2fxa-9rtd"), (None, Some("K7QM-2FXA-9RTD".into())));
        assert_eq!(read_invitation("K7QM 2FXA 9RTD"), (None, Some("K7QM-2FXA-9RTD".into())));
        assert_eq!(read_invitation("K7QM2FXA9RTD"), (None, Some("K7QM-2FXA-9RTD".into())));
        assert_eq!(read_invitation("https://example.org"), (Some("https://example.org".into()), None));
        assert_eq!(read_invitation("collaborator"), (None, None));
        assert_eq!(read_invitation("see you on thursday"), (None, None));
        assert_eq!(read_invitation("what time does that suit"), (None, None), "three words of four letters");
        assert_eq!(read_invitation("abcd-efgh-jkmn"), (None, Some("ABCD-EFGH-JKMN".into())));
        assert_eq!(read_invitation(""), (None, None));
    }

    #[test]
    fn refusals_in_whole_sentences() {
        assert!(explain("bad-code", "the code is not valid", "h").starts_with("The code is not valid."));
        assert_eq!(explain("invalid", "the project has no name", "h"), "The document has no name.");
        assert_eq!(explain("server", "", "example.org"), "example.org answered with an error.");
        // What the server says of its disk is for the log, not for the user.
        assert_eq!(
            explain("server", "the server could not write to its disk: No space left on device", "example.org"),
            "example.org answered with an error."
        );
        assert_eq!(kind("something new", 401), "not-admitted");
        assert_eq!(kind("something new", 500), "server");
    }

    #[test]
    fn the_words_of_the_server_are_said_as_it_says_them_where_they_are_known() {
        assert_eq!(
            explain("too-large", "the file is larger than this server takes: one file may hold 25 MB at the most", "h"),
            "The file is larger than this server takes: one file may hold 25 MB at the most."
        );
        assert_eq!(
            in_own_words("there is not room for the file: the files of one project may hold 1 GB together at the most on this server").as_deref(),
            Some("There is not room for the file: the files of one document may hold 1 GB together at the most on this server.")
        );
        assert_eq!(in_own_words("the file did not arrive whole").as_deref(), Some("The file did not arrive whole."));
        assert_eq!(in_own_words("something new"), None);
        assert_eq!(refusal_in_words("invalid", 400, "something new"), None);
        assert!(refusal_in_words("whatever", 404, "").is_some(), "known by its status");
        assert_eq!(explain("invalid", "something new", "h"), "Something new.");

        // A refusal of a home is not said as one of a project of the same kind.
        let home = "the token is not valid for this home: the computer may have been removed from it";
        assert_ne!(refusal_in_words("not-admitted", 401, home), refusal_in_words("not-admitted", 401, "the token"));
        assert_ne!(
            refusal_in_words("full", 503, "the server holds as many homes as it is allowed to"),
            refusal_in_words("full", 503, "the server holds as many projects as it is allowed to")
        );
        assert_eq!(kind("no-home", 404), "no-home");
        assert_eq!(kind("later", 409), "later");
    }
}
