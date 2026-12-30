# The collaboration server

Glaukopis works on its own. A server is needed only when several people are to
write in the same document at the same time, or when one writer is to have the
same things on more than one computer. This is how to run one.

The server is one program, `glaukopis-server`, with one directory of data. It
keeps the documents that are shared through it and passes changes between those
who have them open, and it keeps what a writer's computers synchronize through
it. It has no accounts: whoever shares a document is its owner there, and admits
others by codes; a writer's first computer admits the others by codes too.

## What you need

- A computer that those who work together can reach: a small virtual server
  is plenty. The program needs little memory and no database.
- A name for it, such as `glaukopis.example.org`, if it is to be reached over
  the internet.
- A proxy that encrypts what is sent, if it is to be reached over the
  internet. Caddy is used below because it gets and renews its certificate by
  itself. The server itself speaks plain HTTP, and should listen only on the
  computer it runs on.

## On Arch Linux

Install the package `glaukopis-server`, from the package repository
<https://manteion.no/filoktetes/>, which says how it is added to pacman, or by
itself from a release. Then:

1. Set a password in `/etc/glaukopis-server.conf`. It is asked of those who
   share documents through the server, not of those they invite, and of the
   first computer of a writer who synchronizes their computers through it. Without it,
   the server does not start behind a proxy, as anyone who could reach it
   could put documents on it; if that is what you want, say so with
   `GLAUKOPIS_SERVER_OPEN=true` there instead.

   ```
   GLAUKOPIS_SERVER_PASSWORD=something long that you make up
   ```

2. Start the server, now and whenever the computer starts:

   ```
   systemctl enable --now glaukopis-server
   ```

3. Put Caddy in front of it. Install `caddy`, put this in
   `/etc/caddy/Caddyfile` with the name of your server, and run
   `systemctl enable --now caddy`:

   ```
   glaukopis.example.org {
       reverse_proxy 127.0.0.1:8375
   }
   ```

4. See that it answers. This should show the name and version of the server,
   and what it takes (in bytes):

   ```
   curl https://glaukopis.example.org/api/info
   ```

In Glaukopis, the address of the server is then `glaukopis.example.org`.

## On Debian, Ubuntu and Fedora

Each release has a package of the server for each, beside those of the
application. Install it with

```
sudo apt install ./glaukopis-server_<version>_amd64.deb
```

on Ubuntu 24.04 or newer and Debian 13 or newer, or with

```
sudo dnf install ./glaukopis-server-<version>-1.x86_64.rpm
```

on Fedora 40 or newer. For ARM the names end in `_arm64.deb` and
`.aarch64.rpm`. Nobody has tried these packages yet. The package holds what the Arch
package holds, and the server is set up the same way, by the four steps above:
the password in
`/etc/glaukopis-server.conf`, `systemctl enable --now glaukopis-server`, Caddy
in front of it (`sudo apt install caddy` or `sudo dnf install caddy`), and
`curl` to see that it answers. Installing the package does not start the
server; upgrading it starts a server that runs again with the new program, and
removing it stops the server and leaves what it kept.

## On Windows and macOS

Each release has the program in a zip: `glaukopis-server-<version>-windows-x64.zip`
for Windows, `glaukopis-server-<version>-macos-aarch64.zip` for Macs with
Apple silicon, and, from the release after 0.2.6,
`glaukopis-server-<version>-macos-x86_64.zip` for Macs with Intel processors.
Unzip it where the program is to stay. The `README.txt` in it
says how to start the server by hand, with a folder for its data and a
password; the options are those below. On macOS the program is not signed, and
is let run by taking away the mark of a download once, in its folder:

```
xattr -d com.apple.quarantine glaukopis-server
```

## Elsewhere

The program is one file and can be run by hand:

```
glaukopis-server --listen 127.0.0.1:8375 --data /var/lib/glaukopis-server --trust-proxy
```

| Option | In the environment | What it does |
| --- | --- | --- |
| `--listen` | `GLAUKOPIS_SERVER_LISTEN` | The address and port to listen on. `127.0.0.1:8375` if not given. |
| `--data` | `GLAUKOPIS_SERVER_DATA` | The directory where the documents are kept. |
| `--password` | `GLAUKOPIS_SERVER_PASSWORD` | Asked of those who share documents through the server. |
| `--password-file` | `GLAUKOPIS_SERVER_PASSWORD_FILE` | A file that holds the password, in place of the above. |
| `--trust-proxy` | `GLAUKOPIS_SERVER_TRUST_PROXY` | Take the addresses of callers from what the proxy says. Use it behind a proxy, and only there. |
| `--max-rooms` | `GLAUKOPIS_SERVER_MAX_ROOMS` | The most documents the server will hold. |
| `--max-file-mb` | `GLAUKOPIS_SERVER_MAX_FILE_MB` | The most one figure of a document may hold, in megabytes. `50` if not given. |
| `--max-room-mb` | `GLAUKOPIS_SERVER_MAX_ROOM_MB` | The most the figures of one document may hold together, in megabytes. `1024` if not given. |
| `--max-project-mb` | `GLAUKOPIS_SERVER_MAX_PROJECT_MB` | The most one document may hold without its figures, in megabytes: its text, maps, references and history. `64` if not given, which is far more than the text of a long book. |
| `--max-homes` | `GLAUKOPIS_SERVER_MAX_HOMES` | The most writers whose computers the server will synchronize. |
| `--max-home-mb` | `GLAUKOPIS_SERVER_MAX_HOME_MB` | The most the files of one writer's computers may hold together on the server, in megabytes: their pictures and the files of their library. `10240` if not given. |
| `--max-home-file-mb` | `GLAUKOPIS_SERVER_MAX_HOME_FILE_MB` | The most one of those files may hold, in megabytes. `512` if not given. |
| `--open` | `GLAUKOPIS_SERVER_OPEN` | Let anyone who can reach the server publish documents on it, and synchronize their computers through it, with no password. Without a password, the server does not start unless this is given, or it listens on this computer only and is not behind a proxy. |

The server tells what it takes, as these options set it, at `/api/info`,
and Glaukopis says it in its settings, under Synchronization: under the
server that the writer's devices are synchronized through, what it takes
between them (one file, all files, a document) and of a document shared
through it (one file, all the files of the document, its text and history),
and the same of each other server that documents are shared through. On a
phone, only what it takes between the devices. A server of a version before
this tells none of it, and nothing is said of it there.

How much is written to the log is set with `GLAUKOPIS_SERVER_LOG`: `warn`,
`info` (the default) or `debug`.

With nginx in place of Caddy, the proxy must pass the upgrade to WebSocket on:

```
location / {
    proxy_pass http://127.0.0.1:8375;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 1h;
    client_max_body_size 512m;
}
```

A proxy may have a limit of its own on how much may be sent to it at a time,
and a figure, or a file of a writer's library, is sent whole. Caddy has none
unless it is given one. nginx takes 1 MB unless told otherwise, which is less
than many figures hold: the last line above lets through what the server itself
takes, which is the larger of `--max-home-file-mb` (512) and `--max-file-mb`
(50). If either is changed, change it there as well. A document, the notebook
or the library is sent whole, too, the first time a computer brings it, and
may be as large as `--max-project-mb`: keep the line above that.

On a network of your own, at home or in a department, the server can be used
without a proxy: start it with `--listen 0.0.0.0:8375` and a password (or
`--open`), and give its address as `http://192.168.1.20:8375`. What is sent is
then not encrypted, and Glaukopis says so to those who use it.

## Synchronizing a writer's own computers

The same server keeps one writer's computers the same: every document, the
notebook, the library and its files, and the settings that are not of one
computer alone. It is not sharing, and nothing of it is arranged document by
document. The server calls what one writer's computers keep together a *home*.

- The first computer makes the home. Where the server has a password, it is
  asked then, as it is of those who share a document; and the homes are
  counted as published documents are.
- Another computer is let in with a code made on one that is in. A code is
  good once, and for an hour. Each computer has a token of its own, and all
  computers are equals: any of them can make codes, and rename or remove any
  other. A home holds sixteen computers at the most.
- When the last computer leaves, the home is taken off the server with all
  it kept. What each computer holds stays on it.
- A home holds so much and no more: `--max-home-mb` is the most its files
  may hold together (10 GB if not given), and `--max-home-file-mb` the most
  one of them may hold (512 MB). A computer with a file that does not fit
  keeps it and says that the server is full; give the settings larger
  numbers and start the server again, and what waited is sent. A tenth of
  `--max-home-mb`, and no more than 1 GB, is kept for the files of the
  writer's notes: the files of the library stop that far short of it.
- Changes reach the server from each computer a few seconds after they are
  written, and each computer asks every half minute whether anything came
  from another. Nothing is kept open between them, and no WebSocket is
  needed for it.

The server keeps the latest of everything, not its history: each computer
keeps its own earlier versions. Since every computer holds everything, a
server that is lost takes nothing with it: synchronization is set up anew,
from any of the computers.

## What is kept, and where

Everything is in the data directory, one directory for each document:

```
rooms/<id of the document>/room.json    the name, the collaborators, the codes
rooms/<id of the document>/state.bin    the document itself
rooms/<id of the document>/state.bak    as it was when it was last opened
rooms/<id of the document>/files/       its figures, each named by the SHA-256 of what it holds
```

A document that is taken off the server by its owner goes with all of this.

What a writer's computers synchronize is kept apart from that, one directory
for each writer, which the server calls a home:

```
homes/<id of the home>/home.json                     the computers, and the codes that admit them
homes/<id of the home>/docs/<kind>/<id>/state.bin    a document, the notebook, the library or the rest, as rooms keep a document
homes/<id of the home>/docs/<kind>/<id>/said.json    what the server knows of it without reading it
homes/<id of the home>/files/                        the pictures and the files of the library, each named by its SHA-256
```

A home goes with all of this when the last of its computers leaves.

To keep a copy of the server, copy the directory. To move the server, move
the directory. Every collaborator also has each document whole on their own
computer, so a server that is lost takes no work with it: the document can be
shared anew from any copy.

## What the server can and cannot see

- The server can read the documents it keeps. They are not encrypted on its
  disk. Run it yourself, or have it run by someone you trust with your
  manuscripts.
- The figures of a document are sent to the server and kept there, so that
  they reach everyone who has the document. They are not encrypted either.
- Tokens, by which the server knows the owner and the collaborators of a
  document, are not kept: only their hashes are. So it is with invitation
  codes: the owner is shown a code once, when it is made, and the server keeps
  nothing of it but its hash, by which one who reads the disk would be years
  guessing the code. A code can be made to admit one person only, and to
  expire. (Codes that an earlier version kept whole are hashed when it first
  starts.)
- Each one's presence, where their cursor is and what they are called, is
  theirs to change: the server does not let one member speak for another.
- Attempts with wrong codes or passwords are counted for each address. After
  ten in ten minutes, the address must wait.
- Files attached to references are not sent to the server when a document is
  shared. References themselves are part of the document, and are.
- A writer who synchronizes their computers through the server sends it
  everything: every document, the notebook, the library with its files, the
  settings, and the key of each document they share elsewhere. The server can
  read all of it, as it can read the documents that are shared. Only hashes of
  the computers' tokens, and of the codes that admit them, are kept.

## When something is wrong

| What is seen | What to look at |
| --- | --- |
| Glaukopis says that there is no Glaukopis server at the address | The address; whether the proxy passes on to the right port. `curl https://…/api/info` shows what answers. |
| Sharing works, but the document is never "connected" | The proxy does not pass WebSocket on. See the lines for nginx above. |
| "Too many attempts have been made from here" for everyone at once | The server is behind a proxy and was started without `--trust-proxy`, so that all callers seem to be the proxy. |
| A figure is refused as too large, or does not reach the others | The limits `--max-file-mb` and `--max-room-mb`. Behind nginx, `client_max_body_size`. |
| A file is refused as too large between a writer's own computers | The limit `--max-home-file-mb`. Behind nginx, `client_max_body_size`, which must let through `--max-home-file-mb`. |
| Glaukopis says that the server is full | The files of that writer's computers hold as much together as `--max-home-mb` lets them. Raise it and start the server again. |
| A computer says that the server no longer lets it in | It was removed by another of the writer's computers. It can join again with a code made on one of them. |
| Glaukopis says that the server does not take the latest changes | The document would be larger than `--max-project-mb` lets it be. |
| Glaukopis says that a document has been written in by a later version | Someone who shares the document has a later Glaukopis, whose documents this one does not know. The one who is told updates Glaukopis. See *The versions of Glaukopis* below. |
| One of those who share a document is never "connected", with a version of Glaukopis up to 0.2.13 | The same: such a version is kept out and cannot say why. The log of the server says `one who does not know the form the texts are in now is let go`. |
| The server does not start | `journalctl -u glaukopis-server` says why. Most often the port is in use, the data directory cannot be written to, or no password is set. |

## The versions of Glaukopis

A version of Glaukopis takes out of a text what it does not know: something
a later version put there would be deleted by an earlier one, for everyone
in the document. So each document says the version of its file format, its
form, each Glaukopis tells the server which form it knows, and the server lets no one
into a document who does not know its form. When someone raises the form of
a document, those present who do not know the new form are let go before
anything of it reaches them. What they write meanwhile is kept on their own
computers, and brought along when they have updated Glaukopis.

A server from before this does none of it. **Update the server before
anyone who uses it updates Glaukopis**: a newer server serves every older
Glaukopis as before.

**0.4.0 converts what earlier versions wrote**, and no earlier version opens a
document that it has converted or made. Those who share documents, and the
computers of one writer, are therefore updated together, once each has sent
what was written on it.
