//! The contract between the two sides: what the commands send, as the
//! interface declares it in `src/lib/api/`.
//!
//! The types of the interface are written by hand. This test makes values of
//! the types the Rust side sends, as it sends them, and writes them into
//! `src/lib/api/contract.generated.ts` as constants of the types the
//! interface declares. The type check of the interface (`pnpm check`) then
//! fails where the two differ: a field that is not declared, one that is
//! declared and not sent, one of another kind, a name spelt otherwise.
//!
//! Every type a command answers with, and every event that tells the page
//! of work that goes on, is here: what a new command sends is put here too,
//! with the name of the type the interface declares for it, written with the
//! module of `src/lib/api/` it is in (`library.Summary`).
//!
//! What differs from one run to the next, ids, times and places on disk, is
//! made the same, so that the file changes only when a type does.

use std::path::Path;

use serde::Serialize;
use serde_json::Value;

use glaukopis_core::files::attachments;
use glaukopis_core::import::{self, bibfile};
use glaukopis_core::library::Library;
use glaukopis_core::paths::DataDir;
use glaukopis_core::projects::{MapInfo, Projects, Summary};
use glaukopis_core::references::draft_from_source;
use glaukopis_core::styles::Styles;
use glaukopis_core::templates::Templates;
use glaukopis_core::tools::{Tool, Tools};

use crate::commands::documents::ToolsInfo;
use crate::commands::library::{full, listing};

/// A picture of one dot, as a PNG.
const DOT: &[u8] = &[
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00, 0x0d, 0x49,
    0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0xf8, 0xcf, 0xc0, 0xf0, 0x1f, 0x00, 0x05, 0x00, 0x01, 0xff, 0x89, 0x99, 0x3d,
    0x1d, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
];

/// What differs from run to run, made the same.
fn steady(value: Value, tmp: &Path, resources: &Path) -> Value {
    match value {
        Value::String(s) => {
            let s =
                s.replace(&tmp.display().to_string(), "/data").replace(&resources.display().to_string(), "/resources");
            let uuid = s.len() == 36 && s.chars().filter(|c| *c == '-').count() == 4;
            let time = s.len() >= 19 && s.as_bytes()[4] == b'-' && s.as_bytes()[10] == b'T';
            Value::String(if uuid {
                "00000000-0000-4000-8000-000000000000".into()
            } else if time {
                "2026-01-01T00:00:00Z".into()
            } else {
                s
            })
        }
        Value::Array(list) => Value::Array(list.into_iter().map(|v| steady(v, tmp, resources)).collect()),
        Value::Object(map) => Value::Object(map.into_iter().map(|(k, v)| (k, steady(v, tmp, resources))).collect()),
        other => other,
    }
}

#[test]
fn what_is_sent_is_what_the_interface_declares() {
    let tmp = tempfile::tempdir().unwrap();
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("..");
    let resources = root.join("resources");
    let data = DataDir::open(tmp.path().join("data")).unwrap();

    // A library with a work that has all it can have: names, a file, a note, a collection.
    let mut library = Library::open(&data).unwrap();
    let draft = draft_from_source(
        "@book{nagy1979, author={Nagy, Gregory}, editor={Else, Some}, title={The Best of the Achaeans}, \
         subtitle={Concepts of the Hero}, date={1979}, location={Baltimore}, publisher={Johns Hopkins}, \
         doi={10.1/x}, isbn={9780801823886}, keywords={hero, epic}}",
    )
    .unwrap();
    let work = library.add(&draft).unwrap();
    let file = tmp.path().join("nagy.pdf");
    std::fs::write(&file, b"%PDF-1.4").unwrap();
    let (name, dir) = library.file_name_of(&work.id).unwrap();
    let stored = attachments::store_file(&dir, &file, &name).unwrap();
    library.attach_stored(&work.id, &stored, None).unwrap();
    let work = library.set_note(&work.id, "Read again.").unwrap();
    let epic = library.collection_create("Epic", None).unwrap();
    library.collection_add(&epic.id, std::slice::from_ref(&work.id)).unwrap();
    let again = library
        .add(
            &draft_from_source("@book{x, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}")
                .unwrap(),
        )
        .unwrap();
    let (candidates, warnings) = bibfile::read_text(
        "@book{y, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}\n@article{z, title={Another}, journaltitle={J}, date={2000}}",
        None,
    );
    let plan = import::plan(&library, candidates, "pasted", warnings);
    // A file of the library in a folder, belonging to no reference, beside the work's.
    let shelf = library.files.folder_create("Greek", None).unwrap();
    let loose = tmp.path().join("plate.png");
    std::fs::write(&loose, DOT).unwrap();
    let (taken, _) = glaukopis_core::files::store_paths(
        library.dir(),
        &[loose],
        true,
        &mut |_, _, _| {},
        &std::sync::atomic::AtomicBool::new(false),
    );
    let taken_in = library.enter_taken(&taken, Some(&shelf.id)).unwrap();
    // A place marked in it.
    library
        .set_bookmarks(
            &taken_in.files[0].hash,
            vec![glaukopis_core::files::Bookmark { id: "b1".into(), page: 1, at: 0.25, name: "The plate".into() }],
        )
        .unwrap();
    // The whole store exported, with a references.bib.
    let exported = library
        .export_files(
            &glaukopis_core::library::export::ExportSelection::All,
            &tmp.path().join("exported"),
            true,
            &mut |_, _, _| {},
            &std::sync::atomic::AtomicBool::new(false),
        )
        .unwrap();
    let work = library.require(&work.id).unwrap().clone();
    // What a file may be: two works by its name, and a new one the services describe.
    let proposals = vec![glaukopis_core::import::proposals::propose(
        library.entries(),
        library.duplicates_index(),
        glaukopis_core::import::proposals::Known {
            hash: taken_in.files[0].hash.clone(),
            name: "Nagy 1979 - The Best of the Achaeans.pdf".into(),
            lookup: Some(plan.items[1].candidate.clone()),
            notes: vec!["A remark.".into()],
            ..Default::default()
        },
    )];
    assert!(!proposals[0].matches.is_empty() && proposals[0].lookup.is_some());
    // And one searched for in words: what was read of it, and a work the services describe.
    let mut proposals = proposals;
    let mut searched = glaukopis_core::import::proposals::propose(
        library.entries(),
        library.duplicates_index(),
        glaukopis_core::import::proposals::Known {
            hash: taken_in.files[0].hash.clone(),
            name: "scan0001.pdf".into(),
            facts: Some(glaukopis_core::import::pdf::PdfFacts {
                doi: Some("10.1000/unknown".into()),
                title: Some("The Rise of the Greek Epic".into()),
                authors: vec!["M. L. West".into()],
                year: Some(1988),
                pages: 22,
                has_text: true,
                ..Default::default()
            }),
            ..Default::default()
        },
    );
    glaukopis_core::import::searched::propose_searched(
        &mut searched,
        library.entries(),
        library.duplicates_index(),
        glaukopis_core::import::searched::Searched {
            words: "Rise Greek Epic West 1988".into(),
            typed: false,
            hits: vec![glaukopis_core::lookup::Hit {
                draft: plan.items[1].candidate.draft.clone(),
                source: "Crossref".into(),
                url: None,
                remarks: Vec::new(),
            }],
            failures: Vec::new(),
        },
        &tmp.path().join("scan0001.pdf"),
    );
    assert!(!searched.found.is_empty() && searched.read.as_ref().is_some_and(|r| r.number.is_some()));
    proposals.push(searched);
    let groups = glaukopis_core::duplicates::find_groups(library.entries());
    assert!(!groups.is_empty() && again.id != work.id);

    // A PDF that keeps its Greek by the names of its glyphs, looked at and its text given.
    let porson = tmp.path().join("porson.pdf");
    std::fs::write(&porson, glaukopis_core::ocr::fixture::porson_pdf()).unwrap();
    let looked = glaukopis_core::ocr::look(&porson, &Tools::default()).unwrap();
    let page_text = glaukopis_core::ocr::text_of_pages(&porson, 0, 5).unwrap();
    // A file with a shape, read with its shape kept: headings, kept lines, a style found.
    let shaped_import = {
        let pdf = root.join("e2e/fixtures/shape.pdf");
        let asked = glaukopis_core::ocr::Asked { shape: true, ..Default::default() };
        let read = glaukopis_core::ocr::read_pdf(
            &pdf,
            &Tools::default(),
            tmp.path(),
            &asked,
            None,
            &mut |_| {},
            &std::sync::atomic::AtomicBool::new(false),
        )
        .unwrap();
        glaukopis_core::ocr::imported_pdf("shape.pdf", "Shape", &read, glaukopis_core::ocr::Making::default())
    };
    // A project as it is after it was saved: with what it uses and cites.
    let projects = Projects::new(&data);
    let project = projects.create("Wrath").unwrap();
    let summary = Summary {
        name: None,
        description: None,
        maps: vec![MapInfo { id: "map".into(), name: "Wrath".into(), elements: 3 }],
        words: 12,
        references: 1,
        pictures: vec![taken_in.files[0].hash.clone()],
        fonts: vec!["0".repeat(64)],
        profiles: vec!["1".repeat(64)],
        cited: Some(vec!["reference".into()]),
    };
    let project = projects.save_state(&project.id, b"state", Some(summary)).unwrap();
    // In a folder that lies in another.
    let greek = projects.folder_create("Greek", None).unwrap();
    let folder = projects.folder_create("Epic", Some(&greek.id)).unwrap();
    let project = projects.move_to_folder(&project.id, Some(&folder.id)).unwrap();
    // With the files read beside it.
    let project = projects
        .update_info(&project.id, |info| info.sources = serde_json::json!({ "tabs": [], "active": null }))
        .unwrap();
    let styles = Styles::new(&resources, &data.styles());
    let templates = Templates::new(&resources);
    let tools = ToolsInfo {
        tools: Tools {
            pandoc: Some(Tool { path: "/usr/bin/pandoc".into(), version: "3.10.2".into(), least: None, data: None }),
            pandoc_api: vec![1, 23, 1],
            ..Default::default()
        },
        resources: resources.display().to_string(),
    };

    // What the rest of the commands send: built as they build it, or as
    // literals where what they send is a plain record.
    let project_info = project.clone();
    let system_info = crate::commands::system::SystemInfo {
        version: "0.0.0",
        data_dir: "/data".into(),
        logs: "/data/logs".into(),
        platform: "linux",
        user: "Some One".into(),
        data_folder_chosen: true,
    };
    let data_folder_check = crate::commands::system::DataFolderCheck { holds: "glaukopis".into(), current: false };
    let data_folder_progress = crate::commands::system::DataFolderProgress { done: 3, count: 10 };
    let project_update = crate::commands::projects::ProjectUpdate { id: "p1".into(), update: "AAA=".into() };
    let languages = crate::commands::system::Languages {
        system: "nb-NO".into(),
        interface: vec![crate::commands::system::Language { tag: "nb", name: "norsk bokmål" }],
        interface_default: "nb",
        texts: vec!["en", "nb"],
        text_default: "nb".into(),
    };
    let settings = glaukopis_core::settings::Loaded {
        settings: serde_json::json!({ "theme": "dark", "textSize": 17 }).as_object().unwrap().clone(),
        set_aside: Some(glaukopis_core::settings::SetAside {
            path: "/data/settings.json.broken-20260101T000000Z".into(),
            reason: "not JSON".into(),
            person_kept: true,
        }),
    };
    let pasted = crate::commands::clipboard::Pasted {
        text: Some("Wrath".into()),
        html: None,
        url: Some("https://example.org/page".into()),
        pictures: vec![
            crate::commands::clipboard::PastedPicture {
                name: String::new(),
                mime: "image/png".into(),
                data: "iVBORw0KGgo=".into(),
                path: None,
            },
            crate::commands::clipboard::PastedPicture {
                name: "dot.png".into(),
                mime: "image/png".into(),
                data: String::new(),
                path: Some("/home/someone/dot.png".into()),
            },
        ],
        files: vec!["/home/someone/letter.pdf".into()],
    };
    let trashed =
        vec![crate::commands::projects::Trashed { entry: "20260101T000000Z-wrath".into(), info: project_info.clone() }];
    // A surface: what is said of it, one in the trash, and a change of one passed to the windows.
    let surface = glaukopis_core::surfaces::SurfaceInfo {
        id: "s1".into(),
        name: "Letters to sort".into(),
        created: "2026-01-01T00:00:00Z".into(),
        modified: "2026-01-01T00:00:00Z".into(),
    };
    let trashed_surfaces =
        vec![crate::commands::surfaces::TrashedSurface { entry: "20260101T000000Z_s1".into(), info: surface.clone() }];
    let surface_update = crate::commands::surfaces::SurfaceUpdate { id: "s1".into(), update: "AAA=".into() };
    let history = vec![glaukopis_core::projects::HistoryEntry {
        id: "20260101T000000Z".into(),
        time: "2026-01-01T00:00:00Z".into(),
        size: 5,
    }];
    let head = crate::commands::projectfile::ReadHead {
        manifest: glaukopis_core::onefile::Manifest {
            format: 1,
            name: "Wrath".into(),
            description: "Of Achilles.".into(),
            written: "2026-01-01T00:00:00Z".into(),
            app: "0.0.0".into(),
        },
    };
    let drafted = glaukopis_core::references::entry::Draft::from_entry(&work);
    let records = vec![
        // As the library has it, and as another file has it.
        glaukopis_core::projectfile::Record {
            id: work.id.clone(),
            key: drafted.key.clone(),
            entry_type: drafted.entry_type.clone(),
            fields: drafted.fields.clone(),
            names: drafted.names.clone(),
        },
        glaukopis_core::projectfile::Record {
            id: "another".into(),
            key: "lord1960".into(),
            entry_type: "book".into(),
            fields: [("title".to_owned(), "The Singer of Tales".to_owned())].into(),
            names: Default::default(),
        },
    ];
    let lite = glaukopis_core::import::SummaryLite::from(&work.summary());
    let found_works = {
        use glaukopis_core::projectfile::{Finding, Found};
        let mut found = glaukopis_core::projectfile::examine(&library, &records);
        found.push(Found { id: "x".into(), file: lite.clone(), finding: Finding::Differs { library: lite.clone() } });
        found.push(Found {
            id: "y".into(),
            file: lite.clone(),
            finding: Finding::Alike {
                id: work.id.clone(),
                library: lite.clone(),
                certainty: glaukopis_core::import::CertaintyWord::Probable,
                reasons: vec![
                    glaukopis_core::import::ReasonWord::Doi,
                    glaukopis_core::import::ReasonWord::Alike {
                        title: glaukopis_core::duplicates::Agreement::Same,
                        author: glaukopis_core::duplicates::Agreement::Like,
                        year: glaukopis_core::duplicates::Agreement::None,
                    },
                ],
                merged: false,
                gains: vec!["doi".into()],
                same: false,
            },
        });
        found
    };
    let settled = crate::commands::projectfile::Settled {
        settled: vec![
            crate::commands::projectfile::SettledWork {
                from: "another".into(),
                to: work.id.clone(),
                reference: library.kept(std::slice::from_ref(&work.id)).pop(),
            },
            crate::commands::projectfile::SettledWork { from: "x".into(), to: "x".into(), reference: None },
        ],
        added: vec!["x".into()],
        changed: vec![],
        problems: vec!["A remark.".into()],
    };
    let read_org =
        crate::commands::readable::ReadOrg { org: "* Wrath\n".into(), records: records.clone(), pictures: 0 };
    let lookup_found = crate::commands::sources::Found {
        query: glaukopis_core::lookup::Query::Doi("10.1/x".into()),
        hits: vec![crate::commands::sources::FoundHit {
            hit: glaukopis_core::lookup::Hit {
                draft: drafted.clone(),
                source: "Crossref".into(),
                url: Some("https://doi.org/10.1/x".into()),
                remarks: vec!["A remark.".into()],
            },
            summary: lite.clone(),
            known: Some(work.id.clone()),
        }],
        failures: vec!["arXiv could not be reached.".into()],
    };
    let acknowledgements: Vec<crate::commands::sources::Acknowledgement> = glaukopis_core::lookup::acknowledgements()
        .into_iter()
        .take(1)
        .map(|(service, words)| crate::commands::sources::Acknowledgement { service, words })
        .collect();
    let zotero = glaukopis_core::import::zotero::ZoteroInfo {
        path: "/data/Zotero".into(),
        items: 2,
        attachments: 1,
        collections: 1,
        libraries: vec![glaukopis_core::import::zotero::ZoteroLibrary {
            id: 1,
            name: "My Library".into(),
            kind: glaukopis_core::import::zotero::LibraryKind::User,
            items: 2,
        }],
        warnings: vec!["A remark.".into()],
    };
    let zotero_collections = vec![glaukopis_core::import::zotero::ZoteroCollection {
        key: "ABCD1234".into(),
        name: "Epic".into(),
        path: vec!["Greek".into(), "Epic".into()],
        items: 1,
    }];
    let outcome = glaukopis_core::import::Outcome {
        added: vec![work.id.clone()],
        updated: vec![],
        skipped: 1,
        files: 1,
        problems: vec!["A remark.".into()],
    };
    let found_options: glaukopis_core::found::Options =
        serde_json::from_value(serde_json::json!({ "years": true, "named": true, "notes": false })).unwrap();
    let passages: Vec<glaukopis_core::found::Passage> = serde_json::from_value(serde_json::json!([
        { "id": "p1", "text": "As Nagy (1979, 73) argues, the hero is best.", "note": false, "taken": [] }
    ]))
    .unwrap();
    let found_proposals = glaukopis_core::found::propose(&library, &passages, &found_options);
    assert!(!found_proposals.is_empty(), "a citation is found to stand for the type");
    let found_items: Vec<glaukopis_core::found::FoundItem> =
        serde_json::from_value(serde_json::json!([{ "key": "nagy1979" }])).unwrap();
    let suggestions = glaukopis_core::found::suggest_all(&library, &found_items);
    assert!(!suggestions[0].is_empty());
    let searchable = crate::commands::ocr::MadeSearchable {
        reference: Some(full(&library, &work)),
        file: library.describe_file(&stored),
        read: 2,
        with_text: 1,
        failed: vec![(3, "A remark.".into())],
        remapped: 1,
        poorly: vec![2],
    };
    let book = crate::commands::ocr::MadeBook {
        file: library.file_view(attachments::hash_of_path(&stored).unwrap()).unwrap(),
        pages: 3,
        read: 2,
        with_words: true,
        left_out: 1,
        failed: 1,
    };
    let synced = glaukopis_core::sharing::Synced { sent: 1, fetched: 0, problems: vec!["A remark.".into()] };
    let page_pictures: Vec<crate::commands::ocr::PagePicture> =
        vec![(0, Ok("iVBORw0KGgo=".to_owned())), (1, Err("A remark.".to_owned()))]
            .into_iter()
            .map(Into::into)
            .collect();
    use crate::commands::viewer;
    let file_facts = viewer::FileFacts {
        name: "nagy.pdf".into(),
        picture: false,
        pages: 2,
        sizes: vec![(595.0, 842.0), (842.0, 595.0)],
        labels: vec!["i".into(), "1".into()],
        locked: false,
        outline: vec![viewer::ContentsEntry { title: "Introduction".into(), page: 2, depth: 1 }],
    };
    let page_lines = viewer::PageLines {
        number: 1,
        label: "i".into(),
        width: 595.0,
        height: 842.0,
        lines: vec![viewer::PageLine { text: "A line.".into(), left: 72.0, top: 90.5, right: 300.25, bottom: 102.0 }],
    };
    let rendered = vec![
        glaukopis_core::export::math::Rendered { mathml: Some("<math/>".into()), problem: None },
        glaukopis_core::export::math::Rendered { mathml: None, problem: Some("A remark.".into()) },
    ];
    let sheets = vec![
        glaukopis_core::import::tables::Sheet {
            name: "Sheet".into(),
            rows: vec![vec!["a".into(), "b".into()]],
            problem: None,
        },
        glaukopis_core::import::tables::Sheet { name: "Empty".into(), rows: vec![], problem: Some("A remark.".into()) },
    ];
    let server = glaukopis_core::sharing::ServerInfo {
        server: "https://example.org".into(),
        version: "0.0.0".into(),
        protocol: glaukopis_core::sharing::PROTOCOL,
        password_required: false,
        encrypted: true,
        max_file_bytes: Some(50 << 20),
        max_room_bytes: Some(1 << 30),
        max_document_bytes: Some(64 << 20),
        max_home_file_bytes: Some(512 << 20),
        max_home_bytes: None,
    };
    let invitation = glaukopis_core::sharing::Invitation {
        id: "i1".into(),
        hash: "abc".into(),
        code: Some("ABCD-EFGH-JKMN".into()),
        label: "For a friend".into(),
        created: 1,
        expires: Some(2),
        uses_left: None,
        used: 0,
        open: true,
    };
    let room = glaukopis_core::sharing::Room {
        room: "r1".into(),
        name: "Wrath".into(),
        created: 1,
        role: "owner".into(),
        you: None,
        owner_present: true,
        members: vec![glaukopis_core::sharing::Member {
            id: "m1".into(),
            name: "Some One".into(),
            joined: 1,
            last_seen: 2,
            present: false,
        }],
        invitations: vec![glaukopis_core::sharing::Invitation { code: None, ..invitation.clone() }],
    };
    // The synchronization between the writer's computers.
    let sync_status = glaukopis_core::sync::Status {
        on: true,
        server: Some("https://example.org".into()),
        name: Some("The desk".into()),
        state: glaukopis_core::sync::State::Idle,
        last: Some("2026-01-01T00:00:00Z".into()),
        problem: Some("A remark.".into()),
        waiting: false,
    };
    let sync_home = glaukopis_core::sync::remote::Told {
        devices: vec![glaukopis_core::sync::remote::Device {
            id: "d1".into(),
            name: "The desk".into(),
            joined: 1_700_000_000,
            last_seen: 1_700_000_500,
            you: true,
        }],
        codes: vec![glaukopis_core::sync::remote::OpenCode {
            id: "c1".into(),
            created: 1_700_000_000,
            expires: 1_700_003_600,
        }],
        used_bytes: 12,
    };
    let sync_code = glaukopis_core::sync::remote::NewCode { code: "ABCD-EFGH-JKMN".into(), expires: 1_700_003_600 };
    let apart = glaukopis_core::sync::kept::Apart {
        time: 1_700_000_000_000,
        moment: "AAA=".into(),
        kept: Some("kept.bin".into()),
    };
    let project_apart = crate::commands::sync::ProjectApart { id: "p1".into(), name: "The Iliad".into() };
    let read_invitation = crate::commands::sharing::ReadInvitation {
        server: Some("https://example.org".into()),
        code: Some("ABCD-EFGH-JKMN".into()),
    };
    let ticket = crate::commands::sharing::Ticket { url: "wss://example.org/rooms/r1/socket?ticket=t".into() };
    let paper = crate::commands::printing::Paper { width: 595.28, height: 841.89 };
    let text_place = {
        use glaukopis_core::pages::{Place, Step};
        let steps = vec![
            Step::Name,
            Step::Block(2),
            Step::Cell(0, 1),
            Step::Side(1),
            Step::Of(0),
            Step::Note(7),
            Step::Made(3),
        ];
        Place { element: Some("e1".into()), steps }
    };
    let pages_made = {
        use glaukopis_core::pages::{
            By, FontUsed, Given, NumbersHold, NumbersOf, NumbersTold, PageLaid, PageNumbers, PageOf, PagesMade,
            Repeats, Spot, Trouble, Whose, Why,
        };
        PagesMade {
            pages: [None, Some("e1".into())]
                .map(|on| PageOf {
                    stamp: (1 << 53) - 1,
                    width: 442.0,
                    height: 663.5,
                    folds: vec![147.4, 294.7],
                    past: 8.5,
                    label: "xii".into(),
                    laid: Some(PageLaid {
                        design: "page-a1".into(),
                        called: on.as_ref().map(|_| "Two texts and a song".into()),
                        own: true,
                        based: Some("design-d1".into()),
                        once: true,
                        first: false,
                        repeats: Some(Repeats::Two),
                        added: true,
                        none_like: true,
                        runs: true,
                        faces: false,
                        follows: Some("e1".into()),
                        stays: true,
                        can_follow: true,
                        every: on.as_ref().map(|_| "chapter".into()),
                    }),
                    on,
                    adjusted: vec!["a1".into()],
                    begins: Some(Spot { place: text_place.clone(), at: 12 }),
                    given: vec![
                        Given { at: Spot { place: text_place.clone(), at: 0 }, lines: -1, why: Why::Kept },
                        Given { at: Spot { place: text_place.clone(), at: 0 }, lines: 1, why: Why::End },
                        Given { at: Spot { place: text_place.clone(), at: 0 }, lines: 1, why: Why::Even },
                    ],
                    moved: true,
                    waits: Vec::new(),
                    numbers: NumbersOf {
                        shown: true,
                        counted: true,
                        number: 12,
                        written: "i".into(),
                        by: Some(By::Adjusted { id: "a1".into() }),
                        within: Some("e1".into()),
                        is: Some("chapter".into()),
                    },
                })
                .into(),
            single: false,
            first_left: true,
            bound_right: true,
            trouble: vec![
                Trouble::Picture { page: 1, name: "plate.png".into(), place: Some(text_place.clone()) },
                Trouble::Picture { page: 1, name: "The owl".into(), place: None },
                Trouble::Over { page: 1, name: "aside".into(), contains: None, lines: 0, others: 0, wide: false },
                Trouble::Over {
                    page: 2,
                    name: "b7".into(),
                    contains: Some("e3".into()),
                    lines: 78,
                    others: 1,
                    wide: true,
                },
                Trouble::Broken {
                    page: 2,
                    rule: glaukopis_core::pages::Rule::Heading,
                    place: text_place.clone(),
                    room: Some(24.0),
                },
                Trouble::Past {
                    page: 3,
                    thing: glaukopis_core::pages::Thing::Table,
                    place: text_place.clone(),
                    turned: true,
                    wide: false,
                },
                Trouble::Covered { page: 2, by: 3, place: text_place.clone() },
                Trouble::Font { family: "Brill".into(), instead: "Libertinus Serif".into() },
                Trouble::Letters {
                    family: "Courier Prime".into(),
                    letters: "λש".into(),
                    set_in: vec!["Noto Sans".into()],
                    scripts: vec!["Grek".into(), "Hebr".into()],
                },
                Trouble::Work { id: "gone".into() },
                Trouble::Said { words: "A remark.".into() },
            ],
            fonts: vec![
                FontUsed {
                    family: "Literata".into(),
                    whose: Whose::Glaukopis,
                    files: vec![],
                    restricted: false,
                    largest: 0,
                },
                FontUsed {
                    family: "Brill".into(),
                    whose: Whose::Computer,
                    files: vec!["/fonts/Brill.ttf".into()],
                    restricted: true,
                    largest: 61_440_000,
                },
            ],
            asleep: vec!["a1".into()],
            called: [("e2".into(), "Scene".into())].into(),
            boxed: [("e3".into(), (4, 5))].into(),
            untied: vec![glaukopis_core::pages::Untied {
                halves: ["a1".into(), "a2".into()],
                why: glaukopis_core::pages::Unheld::Box,
                pages: vec![4, 5],
            }],
            numbering: vec![
                NumbersTold {
                    by: By::Design { key: "all".into() },
                    page: 1,
                    element: None,
                    said: PageNumbers {
                        shown: Some(false),
                        counted: Some(true),
                        from: Some(1),
                        written: Some("i".into()),
                    },
                    holds: None,
                    shows: "i, ii, iii".into(),
                },
                NumbersTold {
                    by: By::Adjusted { id: "a1".into() },
                    page: 3,
                    element: Some("e1".into()),
                    said: PageNumbers::default(),
                    holds: Some(NumbersHold::In),
                    shows: "A-1, A-2, A-3".into(),
                },
            ],
        }
    };
    let pages_boxes = [false, true].map(|last| glaukopis_core::pages::BoxOn {
        page: 4,
        name: "b7".into(),
        x: 72.0,
        y: 72.0,
        width: 140.0,
        height: 200.5,
        drawn: last,
        empty: last,
    });
    let pages_laid = glaukopis_core::pages::Laid {
        let_go: vec!["page-a1".into()],
        say: [
            ("uses/all/then".into(), serde_json::json!(["page-b2", "text"])),
            ("pages/page-b2".into(), serde_json::json!({"own": true, "based": "text", "boxes": {"text": null}})),
        ]
        .into(),
        page: 3,
        alone: vec![2],
        gone: vec![4],
        follows: Some(glaukopis_core::pages::Following {
            design: "page-b2".into(),
            from: glaukopis_core::pages::Spot { place: text_place.clone(), at: 12 },
            order: 1.5,
        }),
    };
    let pages_layings = {
        use glaukopis_core::pages::Laying;
        vec![
            Laying::After { id: "b2".into() },
            Laying::Before { id: "b3".into() },
            Laying::Copy { id: "b4".into() },
            Laying::Away,
            Laying::Move { count: 2, to: 5 },
            Laying::AfterRun { id: "b6".into() },
            Laying::Follow { id: "b8".into() },
            Laying::Again { id: "b9".into() },
            Laying::Stay,
            Laying::Repeat { repeats: glaukopis_core::pages::Repeats::Two, name: "text".into(), id: "b0".into() },
            Laying::PagesOf {
                element: "Hx3".into(),
                id: "b7".into(),
                names: ("Letters, first page".into(), "Letters".into()),
            },
            Laying::Design { name: "opening".into(), every: true, id: "b5".into() },
            Laying::Make { id: "d1".into(), name: "Two texts and a song".into() },
        ]
    };
    let pages_designs = {
        use glaukopis_core::pages::{BoxShown, DesignShown};
        let text = BoxShown {
            name: "text".into(),
            carries: "text".into(),
            x: 72.0,
            y: 72.0,
            width: 300.0,
            height: 600.0,
            columns: vec![(72.0, 140.0), (232.0, 140.0)],
            ground: None,
            border: false,
            empty: false,
        };
        let waits = BoxShown {
            name: "b1".into(),
            carries: "nothing".into(),
            ground: Some("#b8ccd2".into()),
            border: true,
            empty: true,
            columns: vec![(80.0, 100.0)],
            ..text.clone()
        };
        vec![
            DesignShown {
                name: "text".into(),
                called: None,
                width: 595.0,
                height: 842.0,
                ground: None,
                boxes: vec![text],
            },
            DesignShown {
                name: "design-a1".into(),
                called: Some("Two texts and a song".into()),
                width: 595.0,
                height: 842.0,
                ground: Some("#ffffff".into()),
                boxes: vec![waits],
            },
        ]
    };
    let pages_in_step = glaukopis_core::pages::InStep { numbers: 125, paragraphs: [73, 39], by_hand: 3 };
    let booklet_told = glaukopis_core::pages::BookletTold {
        sheets: 3,
        width: 841.89,
        height: 595.28,
        smaller: 0.7,
        empty: 2,
        moved: 0.57,
    };
    let pages_lacks = {
        use glaukopis_core::pages::{Lack, Lacking, PageEdge};
        vec![
            Lack {
                page: 3,
                at: [72.0, 90.0, 200.0, 140.0],
                what: Lacking::NotSharp {
                    dots: 143.5,
                    file: Some("9f2c4e8a01b3d5f7e9a1c3b5d7f9e1a3c5b7d9f1e3a5c7b9d1f3e5a7c9b1d3f5".into()),
                    name: Some("sea.jpg".into()),
                },
            },
            Lack {
                page: 4,
                at: [0.0, 0.0, 420.0, 300.0],
                what: Lacking::NotSharp { dots: 96.0, file: None, name: None },
            },
            Lack {
                page: 4,
                at: [0.0, 0.0, 420.0, 300.0],
                what: Lacking::AtTheEdge { sides: vec![PageEdge::Top, PageEdge::Outer], past: false },
            },
            Lack {
                page: 5,
                at: [-9.0, 500.0, 200.0, 304.0],
                what: Lacking::AtTheEdge { sides: vec![PageEdge::Foot], past: true },
            },
            Lack {
                page: 6,
                at: [12.0, 700.0, 180.0, 24.0],
                what: Lacking::Words { sides: vec![PageEdge::Foot, PageEdge::Outer] },
            },
        ]
    };
    let pages_drawn = vec![glaukopis_core::pages::PageDrawn { number: 1, stamp: 7, svg: "<svg/>".into() }];
    let page_maps = {
        use glaukopis_core::document::numberings::{NumberPosition, Usually};
        use glaukopis_core::pages::{
            EmptyBox, Handle, MapBox, MapCell, MapKind, MapLine, MapNumber, MapPanel, MapSign, MapThing, Margins, Node,
            PageMap, Run, Shape,
        };
        // One that is printed, with something said of it, and one that is not counted.
        let number = |printed: Option<&str>| MapNumber {
            numbering: "lines".into(),
            key: "/lines".into(),
            at: 5,
            label: printed.map(str::to_owned),
            printed: printed.map(str::to_owned),
            position: if printed.is_some() { NumberPosition::Outer } else { NumberPosition::Above },
            set: printed.is_some(),
            joined: printed.is_some(),
            begins: printed.is_some(),
            usually: Usually { counted: true, shown: false, begins: false },
            line: 0,
            x: 52.0,
            y: 80.5,
            width: 6.5,
            height: 12.0,
        };
        let words = vec![(72.0, 20.5, 0, 4), (95.0, 12.0, 5, 6)];
        let line = MapLine {
            x: 72.0,
            base: 90.0,
            y: 80.5,
            width: 35.0,
            height: 12.0,
            spaces: -0.5,
            room: Some(300.0),
            over: Some(3.0),
            words,
        };
        let thing = |kind: MapKind, turn: f64, lines: Option<Vec<MapLine>>| MapThing {
            kind,
            place: text_place.clone(),
            style: "text".into(),
            x: 72.0,
            y: 80.5,
            width: 300.0,
            height: 12.0,
            turn,
            scale: if kind == MapKind::Note { 0.75 } else { 1.0 },
            lines,
            signs: match kind {
                MapKind::Note => vec![MapSign { style: "note-sign".into(), from: 0, to: 0, on: vec![(0, 0, 1)] }],
                _ => Vec::new(),
            },
            cells: (kind == MapKind::Table).then(|| {
                let cell = |columns: u32| MapCell {
                    at: (0, 1),
                    column: 1,
                    columns,
                    x: 72.0,
                    y: 80.5,
                    width: 60.0,
                    height: 12.0,
                };
                vec![cell(1), cell(2)]
            }),
            numbers: if kind == MapKind::Text { vec![number(Some("5")), number(None)] } else { Vec::new() },
        };
        let things = vec![
            thing(MapKind::Text, 0.0, Some(vec![line.clone()])),
            thing(MapKind::Note, 0.0, Some(vec![line])),
            thing(MapKind::Picture, 10.0, None),
            thing(MapKind::Formula, 0.0, None),
            thing(MapKind::Table, 0.0, None),
        ];
        let boxes = ["text", "element", "figure", "name", "number", "notes", "nothing"].map(|carries| MapBox {
            name: "text".into(),
            carries: carries.into(),
            said: matches!(carries, "element" | "figure").then(|| "e3".into()),
            path: Some("pages/text/boxes/text".into()),
            by_line: carries == "notes",
            drawn: carries == "nothing",
            same: carries == "element",
            adds: carries == "text",
            columns: if carries == "text" { vec![(72.0, 140.0), (232.0, 140.0)] } else { Vec::new() },
            panel: (carries == "text").then_some(MapPanel { x: 0.0, width: 400.0, inner: 48.0, outer: 24.0 }),
            x: 72.0,
            y: 72.0,
            width: 300.0,
            height: 500.0,
            turn: if carries == "element" { 30.0 } else { 0.0 },
            order: if carries == "nothing" { 1.0 } else { 0.0 },
            ground: (carries == "nothing").then(|| "#3f7174".into()),
            border: (carries == "nothing").then(|| "#1f2528".into()),
            shape: match carries {
                "nothing" => Some(Shape::Round),
                "figure" => Some(Shape::Runs(vec![Run {
                    open: true,
                    points: vec![
                        Node { x: 0.0, y: 0.0, before: None, after: Some(Handle { x: 0.5, y: 0.0 }) },
                        Node { x: 1.0, y: 1.0, before: Some(Handle { x: 1.0, y: 0.5 }), after: None },
                    ],
                }])),
                _ => None,
            },
            things: if carries == "text" { things.clone() } else { Vec::new() },
            waits: None,
        });
        let margins = Margins { inner: 48.0, outer: 72.0, top: 72.0, foot: 90.5 };
        vec![
            PageMap {
                number: 1,
                stamp: 7,
                left: false,
                design: Some("page-a1".into()),
                own: true,
                margins: Some(margins),
                fold_margins: vec![190.0, 210.0],
                paths: ["width", "height", "inner", "outer", "top", "foot"]
                    .map(|of| (of.into(), format!("pages/text/{of}")))
                    .into(),
                within: vec!["e1".into()],
                begins_in: vec!["e1".into(), "e2".into()],
                from: Some(glaukopis_core::pages::Spot { place: text_place.clone(), at: 4 }),
                boxes: boxes.clone().into(),
                facing: None,
                empty: vec![EmptyBox { name: "head".into(), x: 72.0, y: 30.0, width: 300.0, height: 14.0, turn: 0.0 }],
            },
            PageMap {
                number: 2,
                stamp: 8,
                left: true,
                design: None,
                own: false,
                margins: None,
                fold_margins: Vec::new(),
                paths: Default::default(),
                within: Vec::new(),
                begins_in: Vec::new(),
                from: None,
                boxes: Vec::new(),
                facing: Some(glaukopis_core::pages::FacingMap {
                    page: 3,
                    left: -419.53,
                    boxes: vec![boxes[4].clone()],
                }),
                empty: vec![EmptyBox { name: "aside".into(), x: 20.0, y: 72.0, width: 40.0, height: 90.0, turn: 90.0 }],
            },
        ]
    };
    let letters_line = |turns: Vec<(f64, f64, f64)>| glaukopis_core::pages::LettersLine {
        page: 2,
        of: "text".into(),
        x: 72.0,
        y: 80.5,
        width: 320.0,
        height: 14.0,
        base: 91.2,
        turns,
        space: 2.6,
        stops: vec![(0, 72.0), (1, 78.4), (2, 83.1)],
    };
    let pages_letters = vec![letters_line(vec![]), letters_line(vec![(100.0, 120.0, 90.0)])];
    let pages_nearest = glaukopis_core::pages::Nearest {
        spot: glaukopis_core::pages::Spot { place: text_place.clone(), at: 1 },
        line: letters_line(vec![]),
    };
    let found_on_page = glaukopis_core::pages::Found { page: 1, x: 72.0, y: 80.5, width: 20.5, height: 12.0 };
    let text_look = glaukopis_core::pages::Look::default();
    let look_told = glaukopis_core::pages::LookTold {
        look: glaukopis_core::pages::said_of(&text_look),
        path: Some("styles/heading-1".into()),
        paths: [("size".into(), "pages/text/boxes/terms/style/size".into())].into(),
        boxes: [("pages/text/boxes/terms/style".into(), vec!["size".into()])].into(),
        dots: Some(212.0),
        named: [("colour".into(), "@accent".into())].into(),
        words: Some("Owls 00".into()),
        printed: Some("Owls 12".into()),
        after: Some("styles/text-after-quote".into()),
        division: Some("Chapter".into()),
        idle: vec!["runIn".into()],
        leads: Some(glaukopis_core::pages::Leads::There {
            spot: glaukopis_core::pages::Spot { place: text_place.clone(), at: 4 },
            at: found_on_page,
        }),
    };
    // Also one whose font has another beside it for a script.
    let mut look_beside = look_told.look.clone();
    look_beside.insert("font".into(), serde_json::json!({"family": "Andika", "scripts": {"Grek": "Literata"}}));
    let look_leading = glaukopis_core::pages::LookTold {
        look: look_beside,
        leads: Some(glaukopis_core::pages::Leads::Address { address: "https://example.org".into() }),
        ..look_told.clone()
    };
    let font_file = glaukopis_core::library::fonts::FontFile {
        from: "/fonts/Brill.ttf".into(),
        hash: "0".repeat(64),
        name: "Brill.ttf".into(),
        extension: "ttf".into(),
        families: vec!["Brill".into()],
    };
    let profile_file = glaukopis_core::library::profiles::ProfileFile {
        hash: "0".repeat(64),
        name: "From the printer.icc".into(),
        extension: "icc".into(),
        said: "Coated FOGRA39 (ISO 12647-2:2004)".into(),
    };
    let font_has = glaukopis_core::pages::FontHas {
        weights: vec![400, 600, 700],
        widths: vec![0.75, 1.0],
        italic: true,
        features: vec!["onum".into(), "smcp".into(), "ss01".into()],
        names: [("ss01".into(), "Crossed W".into())].into(),
        formulas: false,
    };
    // Every choice of a file for Word or Writer with what is not at first, so that each name is there.
    let choices = {
        use glaukopis_core::export::choices::*;
        let beside = Beside { way: Way::Line, place: Some(InLine::Before), spaces: Some(2) };
        Choices {
            look: Look::Plain,
            page: OfPages::None,
            edges: OfPages::None,
            breaks: OfPages::None,
            columns: Columns::Pages,
            fields: FieldsAs::Words,
            notes: NotesAs::Frames,
            boxes: Boxes::Near,
            annotations: beside,
            numberings: [("a/l".to_owned(), Beside { way: Way::Counted, ..beside })].into(),
        }
    };
    let offered = glaukopis_core::export::choices::Offered {
        edges: true,
        breaks: true,
        columns: true,
        fields: true,
        notes: true,
        boxes: true,
        annotations: true,
        numberings: vec![glaukopis_core::export::choices::NumberingOffered {
            key: "a/l".into(),
            name: Some("Verses".into()),
            numbers: glaukopis_core::document::numberings::Numbers::Lines,
            position: glaukopis_core::document::numberings::NumberPosition::Left,
        }],
        by_pages: false,
    };
    let exported_document = glaukopis_core::export::Exported {
        path: "/data/wrath.pdf".into(),
        also: vec!["/data/wrath.bib".into()],
        warnings: vec!["A remark.".into()],
        missing: vec![],
    };
    let style_found = vec![glaukopis_core::styles::Found {
        id: "apa".into(),
        title: "American Psychological Association".into(),
        kind: "author-date".into(),
        parent: None,
        fields: vec!["psychology".into()],
        installed: false,
    }];
    let words_files = vec![crate::commands::words::WordsFile { name: "common.ftl".into(), text: "a = A\n".into() }];
    let own_words = vec![crate::commands::words::OwnWords {
        tag: "nb".into(),
        files: vec![crate::commands::words::WordsFile { name: "common.ftl".into(), text: "a = A\n".into() }],
    }];
    let left_out = vec![glaukopis_core::i18n::LeftOut {
        language: "nb".into(),
        file: "common.ftl".into(),
        id: "a".into(),
        why: "A remark.".into(),
    }];
    let installed = vec![glaukopis_core::languages::Installed {
        kind: glaukopis_core::languages::Kind::Spelling,
        name: "nb_NO".into(),
        language: "nb-NO".into(),
        title: "Norsk bokmål".into(),
        version: "2026.10.06".into(),
        licence: "GPL".into(),
        source: "https://example.org".into(),
    }];
    let offer: crate::commands::languages::Offer = crate::commands::languages::Offer {
        server: "https://example.org/glaukopis/".into(),
        packages: vec![
            serde_json::from_value(serde_json::json!({
                "kind": "ocr", "name": "nor", "language": "nb", "title": "Norsk", "version": "4.1",
                "file": "ocr-nor-4.1.zip", "size": 1000, "sha256": "ab", "licence": "Apache-2.0", "source": "tessdata"
            }))
            .unwrap(),
        ],
    };
    let dictionary = glaukopis_core::spelling::found::Found {
        tag: "nb-NO".into(),
        name: "nb_NO".into(),
        source: glaukopis_core::spelling::found::Source::Imported,
        dir: tmp.path().join("languages"),
    };
    let checking = glaukopis_core::spelling::Checking {
        dictionaries: vec![dictionary.clone()],
        script: Some("Latn".into()),
        words: "nb".into(),
    };
    let removed = crate::commands::files::FilesRemoved { files: 2, folders: 1 };
    let named_files = crate::commands::files::NamedFiles {
        files: vec![library.file_view(attachments::hash_of_path(&stored).unwrap()).unwrap()],
        kept: 1,
    };
    let edit_facts = glaukopis_core::files::figures::EditFacts {
        width: 3000,
        height: 4000,
        ending: "jpg".into(),
        editable: true,
        too_large: false,
    };
    let fold = glaukopis_core::files::figures::fold::Fold { at: 0.46, confidence: 0.9, sure: true };
    let image_folds = vec![
        crate::commands::splitting::ImageFold {
            hash: "a".repeat(64),
            width: Some(2400),
            height: Some(1600),
            fold: Some(fold),
            angle: -32,
        },
        crate::commands::splitting::ImageFold { hash: "b".repeat(64), width: None, height: None, fold: None, angle: 0 },
    ];
    let image_splits = vec![
        crate::commands::splitting::ImageSplit {
            hash: "a".repeat(64),
            halves: Some([named_files.files[0].clone(), named_files.files[0].clone()]),
            straightened: None,
        },
        crate::commands::splitting::ImageSplit {
            hash: "b".repeat(64),
            halves: None,
            straightened: Some(named_files.files[0].clone()),
        },
        crate::commands::splitting::ImageSplit { hash: "c".repeat(64), halves: None, straightened: None },
    ];
    let image_edits = vec![
        crate::commands::splitting::ImageEdited { hash: "a".repeat(64), file: Some(named_files.files[0].clone()) },
        crate::commands::splitting::ImageEdited { hash: "b".repeat(64), file: None },
    ];
    let skew = glaukopis_core::files::figures::skew::Skew { angle: -32, confidence: 0.9, sure: true };
    let split_files = named_files.files.iter().cloned().cycle().take(2).collect::<Vec<_>>();
    let smaller_estimate = glaukopis_core::pdf::smaller::Estimate { before: 48_000_000, about: 6_000_000, images: 120 };
    let made_smaller = crate::commands::files::MadeSmaller {
        file: Some(library.file_view(attachments::hash_of_path(&stored).unwrap()).unwrap()),
        new: true,
        before: 48_000_000,
        after: 6_000_000,
        images: 120,
        changed: 118,
        left_as_they_are: 2,
    };
    use glaukopis_core::pdf::holds::{self as pdf_holds, Held, Holds, Repeated};
    use glaukopis_core::pdf::things::{Place as ThingPlace, Thing, Things, What};
    let pdf_things = Things {
        kind: pdf_holds::Kind::Comments,
        things: vec![
            Thing {
                what: Some(What::Highlight),
                name: Some("Reader".into()),
                text: Some("See the second chapter".into()),
                page: Some(3),
                place: Some(ThingPlace { left: 0.1, top: 0.25, width: 0.5, height: 0.05 }),
                ..Thing::default()
            },
            Thing {
                what: Some(What::Page),
                to: Some(12),
                depth: 1,
                bytes: Some(2_000),
                picture: None,
                ..Thing::default()
            },
        ],
        total: 2,
    };
    let pdf_holds = Holds {
        before: 84_000_000,
        pages: 627,
        kinds: vec![
            Held { kind: pdf_holds::Kind::Repeated, count: 1, bytes: 2_400, ticked: false },
            Held { kind: pdf_holds::Kind::Links, count: 25, bytes: 6_000, ticked: false },
            Held { kind: pdf_holds::Kind::About, count: 2, bytes: 4_000, ticked: false },
            Held { kind: pdf_holds::Kind::Programs, count: 37, bytes: 90_000, ticked: true },
            Held { kind: pdf_holds::Kind::Unseen, count: 622, bytes: 3_000_000, ticked: false },
        ],
        repeated: vec![Repeated {
            key: "12 0".into(),
            pages: 625,
            width: 580,
            height: 70,
            bytes: 2_400,
            picture: Some("iVBORw0KGgo=".into()),
        }],
        always: 120_000,
        signed: false,
        filled: false,
    };
    let copied_without = crate::commands::files::CopiedWithout {
        file: library.file_view(attachments::hash_of_path(&stored).unwrap()).unwrap(),
        new: true,
        before: 84_000_000,
        after: 83_800_000,
    };
    // Many PDFs together: each file's answer, or why it failed.
    use crate::commands::files::Each;
    let each = |index: usize, failed: bool| (index, "a".repeat(64), failed);
    let many_of = |value: &dyn Fn() -> serde_json::Value| -> Vec<Value> {
        [each(0, false), each(1, true)]
            .into_iter()
            .map(|(index, hash, failed)| {
                serde_json::to_value(Each {
                    index,
                    hash,
                    value: (!failed).then(value),
                    failed: failed.then(|| "The PDF is locked.".to_owned()),
                })
                .unwrap()
            })
            .collect()
    };
    let estimates_each = many_of(&|| serde_json::to_value(smaller_estimate).unwrap());
    let smaller_each = many_of(&|| serde_json::to_value(&made_smaller).unwrap());
    let holds_each = many_of(&|| serde_json::to_value(&pdf_holds).unwrap());
    let copied_each = many_of(&|| serde_json::to_value(&copied_without).unwrap());
    let each_told = Told {
        ticket: "t".into(),
        told: Each { index: 0, hash: "a".repeat(64), value: Some(smaller_estimate), failed: None },
    };
    use crate::commands::work::{Count, Told};
    let files_told = Told { ticket: "t".into(), told: Count { done: 1, total: 3, name: "nagy.pdf".into() } };
    let pdfs_told = files_told.clone();
    let ocr_told = Told { ticket: "t".into(), told: glaukopis_core::ocr::Progress { done: 1, total: 3, page: 2 } };
    // A file taken into the notebook: a photograph that says when and where it was taken.
    let notebook_file = crate::commands::notebook::NotebookFile {
        file: taken_in.files[0].clone(),
        shown: Some(taken_in.files[0].clone()),
        facts: glaukopis_core::notebook::Facts {
            time: Some("2026-11-15T13:03:22Z".into()),
            taken: Some("2026-11-15T14:03:22".into()),
            place: Some(glaukopis_core::notebook::Place { lat: 59.9, lon: 10.75 }),
            camera: Some(glaukopis_core::notebook::Camera {
                make: Some("Samsung".into()),
                model: Some("SM-S908B".into()),
            }),
            pixels: Some(glaukopis_core::notebook::Pixels { width: 4000, height: 3000 }),
            turned: Some(6),
        },
    };
    let taken_files = crate::commands::notebook::TakenFiles {
        files: vec![crate::commands::notebook::NotebookFile {
            file: taken_in.files[0].clone(),
            shown: None,
            facts: Default::default(),
        }],
        problems: vec!["a.pdf: not there".into()],
    };
    let pdf_pages = crate::commands::notebook::PdfPages {
        pages: vec![
            crate::commands::notebook::PdfPage {
                number: 5,
                label: Some("iv".into()),
                taken: crate::commands::notebook::NotebookFile {
                    file: taken_in.files[0].clone(),
                    shown: Some(taken_in.files[0].clone()),
                    facts: Default::default(),
                },
                own: true,
                words: Some("The words\nof the page".into()),
            },
            crate::commands::notebook::PdfPage {
                number: 6,
                label: None,
                taken: crate::commands::notebook::NotebookFile {
                    file: taken_in.files[0].clone(),
                    shown: None,
                    facts: Default::default(),
                },
                own: false,
                words: None,
            },
        ],
        left_out: vec![7],
    };
    // What the plugin for Firefox handed over: a part of a page as a picture, and a selection.
    let note_doc = serde_json::json!({"type": "doc", "content": [{"type": "paragraph", "content": [
        {"type": "text", "text": "A "}, {"type": "text", "text": "bold", "marks": [{"type": "strong"}]},
        {"type": "text", "text": " word."}]}]});
    let inbox_items = vec![
        crate::commands::notebook::InboxItem {
            id: "1763208000000-abcdefgh".into(),
            kind: glaukopis_core::notebook::inbox::Kind::Region,
            url: "https://example.org/an-article".into(),
            title: "An article".into(),
            when: "2026-11-15T12:00:00.000Z".into(),
            text: String::new(),
            html: String::new(),
            alt: String::new(),
            image: Some(crate::commands::notebook::NotebookFile {
                file: taken_in.files[0].clone(),
                shown: Some(taken_in.files[0].clone()),
                facts: Default::default(),
            }),
            doc: Value::Null,
            files: Vec::new(),
            meta: Default::default(),
            series: String::new(),
            parts: Vec::new(),
            device: String::new(),
            app: String::new(),
            windows: Vec::new(),
        },
        crate::commands::notebook::InboxItem {
            id: "1763208060000-bcdefghi".into(),
            kind: glaukopis_core::notebook::inbox::Kind::Selection,
            url: "https://example.org/an-article".into(),
            title: "An article".into(),
            when: "2026-11-15T12:01:00.000Z".into(),
            text: "What it says.".into(),
            html: "<p>What it <em>says</em>.</p>".into(),
            alt: String::new(),
            image: None,
            doc: Value::Null,
            files: Vec::new(),
            meta: Default::default(),
            series: String::new(),
            parts: Vec::new(),
            device: String::new(),
            app: String::new(),
            windows: Vec::new(),
        },
        // A page whole: its text under a heading, and an image with its picture.
        crate::commands::notebook::InboxItem {
            id: "1763208120000-bcdefghj".into(),
            kind: glaukopis_core::notebook::inbox::Kind::Page,
            url: "https://example.org/an-article".into(),
            title: "An article".into(),
            when: "2026-11-15T12:02:00.000Z".into(),
            text: "What it says.".into(),
            html: "<p>What it says.</p>".into(),
            alt: String::new(),
            image: None,
            doc: Value::Null,
            files: Vec::new(),
            meta: glaukopis_core::notebook::inbox::Meta {
                author: "A. Glaux".into(),
                doi: "10.1234/owl.5".into(),
                ..Default::default()
            },
            series: String::new(),
            parts: vec![
                crate::commands::notebook::TakenPart {
                    kind: glaukopis_core::notebook::inbox::PartKind::Text,
                    name: "Owls".into(),
                    text: "What it says.".into(),
                    html: "<p>What it says.</p>".into(),
                    alt: String::new(),
                    caption: String::new(),
                    src: String::new(),
                    image: None,
                },
                crate::commands::notebook::TakenPart {
                    kind: glaukopis_core::notebook::inbox::PartKind::Image,
                    name: "owl.jpg".into(),
                    text: String::new(),
                    html: String::new(),
                    alt: "An owl".into(),
                    caption: "The little owl".into(),
                    src: "https://example.org/owl.jpg".into(),
                    image: Some(crate::commands::notebook::NotebookFile {
                        file: taken_in.files[0].clone(),
                        shown: Some(taken_in.files[0].clone()),
                        facts: Default::default(),
                    }),
                },
            ],
            device: String::new(),
            app: String::new(),
            windows: Vec::new(),
        },
        // A note written in a window of its own: a text of a bold word, and a file it holds.
        crate::commands::notebook::InboxItem {
            id: "1763294400000-cdefghij".into(),
            kind: glaukopis_core::notebook::inbox::Kind::Note,
            url: String::new(),
            title: String::new(),
            when: "2026-11-16T12:00:00Z".into(),
            text: "A bold word.".into(),
            html: String::new(),
            alt: String::new(),
            image: None,
            doc: note_doc.clone(),
            files: vec![crate::commands::notebook::NotebookFile {
                file: taken_in.files[0].clone(),
                shown: Some(taken_in.files[0].clone()),
                facts: Default::default(),
            }],
            meta: Default::default(),
            series: String::new(),
            parts: Vec::new(),
            device: String::new(),
            app: String::new(),
            windows: Vec::new(),
        },
        // What another app handed over on a phone: words, a subject, and a photograph that says when it was taken.
        crate::commands::notebook::InboxItem {
            id: "1763380800000-defghijk".into(),
            kind: glaukopis_core::notebook::inbox::Kind::Shared,
            url: String::new(),
            title: "Including link: ".into(),
            when: "2026-11-17T12:00:00Z".into(),
            text: "\"What it says.\"".into(),
            html: String::new(),
            alt: String::new(),
            image: None,
            doc: Value::Null,
            files: vec![crate::commands::notebook::NotebookFile {
                file: taken_in.files[0].clone(),
                shown: Some(taken_in.files[0].clone()),
                facts: glaukopis_core::notebook::Facts {
                    taken: Some("2026-11-15T14:03:22".into()),
                    ..Default::default()
                },
            }],
            meta: Default::default(),
            series: String::new(),
            parts: Vec::new(),
            device: "The phone".into(),
            app: "Chrome".into(),
            windows: Vec::new(),
        },
    ];
    // What the window of a note begins with: the settings, and the note not sent;
    // and files added to it.
    let note_text = glaukopis_core::notebook::note_window::NoteText {
        doc: note_doc,
        words: "A bold word.".into(),
        files: vec![glaukopis_core::notebook::inbox::HeldFile {
            hash: "a".repeat(64),
            name: "plate.png".into(),
            facts: None,
        }],
        title: "A walk".into(),
    };
    let note_window_start = crate::commands::notewindow::NoteWindowStart {
        settings: serde_json::json!({ "language": "nb", "theme": "dark" }).as_object().unwrap().clone(),
        unsent: Some(note_text),
    };
    let added_files = crate::commands::notewindow::AddedFiles {
        files: vec![
            glaukopis_core::notebook::note_window::Added {
                hash: "a".repeat(64),
                name: "plate.png".into(),
                extension: "png".into(),
                size: 70,
                width: Some(1),
            },
            glaukopis_core::notebook::note_window::Added {
                hash: "b".repeat(64),
                name: "letter.pdf".into(),
                extension: "pdf".into(),
                size: 8,
                width: None,
            },
        ],
        problems: vec!["large.bin is larger than 50 MB".into()],
    };
    let firefox_setup = crate::commands::notebook::FirefoxSetup {
        installed: false,
        manifest: "/home/a/.mozilla/native-messaging-hosts/org.glaukopis.notebook.json".into(),
        other: Some("/opt/glaukopis-old/glaukopis".into()),
        system: false,
    };

    // Notes brought in from another program: what was looked at first, and
    // what was read: a note clipped from a page, with a picture, a file and a
    // link to another, and one that says nothing of itself.
    use glaukopis_core::document::{Block, Inline};
    use glaukopis_core::import::notes::{HeldFile, Kind, Look, ReadNote, ReadNotes, Source};
    let notes_look = Look {
        kind: Kind::Obsidian,
        name: "Vault".into(),
        notes: 12,
        attachments: 3,
        remarks: vec!["The notes written in Markdown are read by Pandoc.".into()],
    };
    let words = |text: &str| Inline::Text { text: text.into(), marks: Default::default() };
    let picture = taken_in.files[0].clone();
    let read_notes = ReadNotes {
        notes: vec![
            ReadNote {
                key: "Inbox/First.md".into(),
                name: "The first note".into(),
                made: Some("2024-05-06T07:08:09Z".into()),
                tags: vec!["alpha".into(), "inline/tag".into()],
                source: Some(Source { url: "https://example.org/article".into(), title: "The first note".into() }),
                blocks: vec![
                    Block::paragraph(vec![words("Text with "), Inline::Break, words("Second")]),
                    Block::of_kind("item", vec![words("☐ open")]),
                    Block::Figure {
                        id: String::new(),
                        file: picture.hash.clone(),
                        extension: "png".into(),
                        name: picture.name.clone(),
                        alt: String::new(),
                        width: 40,
                        align: None,
                        wrap: None,
                    },
                ],
                held: vec![
                    HeldFile {
                        file: picture.clone(),
                        shown: Some(picture.clone()),
                        facts: glaukopis_core::notebook::Facts {
                            time: Some("2026-11-15T13:03:22Z".into()),
                            pixels: Some(glaukopis_core::notebook::Pixels { width: 1, height: 1 }),
                            ..Default::default()
                        },
                    },
                    HeldFile { file: picture.clone(), shown: None, facts: Default::default() },
                ],
                attachments: vec![picture.hash.clone()],
                links: vec!["Notes/Second.md".into()],
            },
            ReadNote {
                key: "Notes/Second.md".into(),
                name: String::new(),
                made: None,
                tags: Vec::new(),
                source: None,
                blocks: vec![Block::paragraph(vec![words("Plain.")])],
                held: Vec::new(),
                attachments: Vec::new(),
                links: Vec::new(),
            },
        ],
        problems: vec!["The note “Bad” could not be read.".into()],
    };

    let mut values: Vec<(&str, &str, Value)> = Vec::new();
    let mut put = |name: &'static str, kind: &'static str, value: &dyn erased::Json| {
        values.push((name, kind, steady(value.json(), tmp.path(), &resources)));
    };
    put("summary", "library.Summary", &work.summary());
    put("reference", "library.Reference", &full(&library, &work));
    put("kept", "library.Kept[]", &library.kept(std::slice::from_ref(&work.id)));
    put("listing", "library.LibraryListing", &listing(&library));
    put("looked", "ocr.Looked", &looked);
    let tried = glaukopis_core::ocr::Tried {
        page: 3,
        label: "iii".into(),
        paragraphs: vec![vec![
            glaukopis_core::ocr::text::Word {
                text: "A".into(),
                confidence: Some(96.0),
                left: 90.5,
                top: 120.0,
                width: 20.0,
                height: 30.5,
                line: true,
                space: false,
            },
            glaukopis_core::ocr::text::Word {
                text: "paragnaph".into(),
                confidence: Some(41.5),
                left: 120.0,
                top: 120.0,
                width: 160.0,
                height: 30.5,
                line: false,
                space: true,
            },
            glaukopis_core::ocr::text::Word {
                text: "read.".into(),
                confidence: None,
                left: 90.5,
                top: 160.0,
                width: 80.0,
                height: 30.5,
                line: true,
                space: false,
            },
        ]],
        words: 3,
        unsure: 1,
        confidence: Some(68.75),
        poorly: true,
        png: "iVBORw0KGgo=".into(),
        width: 1131,
        height: 1600,
        blocks: vec![glaukopis_core::ocr::text::TextBlock { left: 90.5, top: 120.0, width: 950.0, height: 1300.25 }],
    };
    put("tried", "ocr.Tried", &tried);
    let read_done = crate::commands::ocr::ReadDone {
        imported: glaukopis_core::ocr::imported_picture("dot.png", "dot", vec!["A line.".into()]),
        kept: Some("reading-1".into()),
    };
    put("readDone", "ocr.ReadDone", &read_done);
    let making = glaukopis_core::ocr::Making::default();
    put("making", "ocr.Making", &making);
    put("shapedImport", "imported.Imported", &shaped_import);
    put("pageText", "ocr.PageTextView[]", &page_text);
    put("filesListing", "files.FilesListing", &crate::commands::files::files_listing(&library));
    put("takenIn", "files.TakenIn", &taken_in);
    put("exported", "files.Exported", &exported);
    put("proposal", "files.Proposal[]", &proposals);
    put("importPlan", "library.ImportPlan", &plan);
    put("duplicates", "library.DuplicateGroup[]", &groups);
    put("project", "projects.ProjectInfo", &project);
    put("folder", "projects.Folder", &folder);
    put("tools", "documents.ToolsInfo", &tools);
    // A numbering that says all that can be said of one, and one that says nothing.
    let of_type = serde_json::json!({"changes": [{
        "numberings/lines": {"order": 0, "name": "Verse", "numbers": "lines", "every": 10, "position": "outer", "chosen": true,
            "kinds": {"text": false, "note": true}, "empty": true, "form": "1", "text": "%{chapters}.%n", "refers": "%n",
            "begin": "3", "step": 2, "again": {"at": "chapters"}, "first": "always", "distance": 12.5,
            "fromParagraph": true, "look": {"italic": true}},
        "numberings/chapters": {"order": 1, "numbers": "passages"},
    }]});
    let shown = glaukopis_core::export::form::window::shown(serde_json::from_value(of_type).unwrap());
    put("designShown", "design.DesignShown", &shown);
    let numbers = serde_json::json!({"document": {"sections": [{"element": "e", "level": 1, "heading":
        [{"kind": "text", "text": "x"}], "blocks": [{"kind": "figure", "id": "f", "file": ""}]},
        {"element": "c", "level": 1, "as": "contents", "made": {}}]},
        "changes": [{"styles/heading/numbered": true}]});
    let numbers = glaukopis_core::export::form::window::numbers(serde_json::from_value(numbers).unwrap());
    put("designNumbers", "design.DesignNumbers", &numbers);
    put("styles", "documents.StyleSummary[]", &styles.list());
    put("template", "templates.Template", &templates.get("plain").unwrap());
    put("templateSummaries", "templates.TemplateSummary[]", &templates.list());
    // Two of them: one that brings nothing but the ordinary kind, and one with kinds that stand on words too.
    let kinds = templates.kinds().into_iter().filter(|of| ["plain", "play"].contains(&of.id.as_str()));
    put("kindsOfTypes", "templates.KindsOfType[]", &kinds.collect::<Vec<_>>());
    let for_type = glaukopis_core::pages::Design::for_type(
        serde_json::json!({"pages": {"page-a": {"own": true}}, "uses": {"#e1": {"page": "page-a"}}}),
        &[],
    )
    .unwrap();
    put("designForType", "templates.DesignForType", &for_type);
    put("partKinds", "templates.PartKindEntry[]", &glaukopis_core::templates::kinds::CATALOGUE);
    put("systemInfo", "system.SystemInfo", &system_info);
    put("dataFolderCheck", "system.DataFolderCheck", &data_folder_check);
    put("dataFolderProgress", "system.DataFolderProgress", &data_folder_progress);
    put("projectUpdate", "projects.ProjectUpdate", &project_update);
    put("changed", "changes.Area", &glaukopis_core::changes::Area::Projects);
    put("languagesInfo", "system.LanguagesInfo", &languages);
    put("settingsLoaded", "system.SettingsLoaded", &settings);
    let zip_entry = crate::commands::system::ZipEntry { name: "content.json".into(), text: "[]".into() };
    put("zipEntry", "system.ZipEntry", &zip_entry);
    put("pasted", "clipboard.Pasted", &pasted);
    put("notebookFile", "notebook.NotebookFile", &notebook_file);
    put("takenFiles", "notebook.TakenFiles", &taken_files);
    put("pdfPages", "notebook.PdfPages", &pdf_pages);
    put("inboxItems", "notebook.InboxItem[]", &inbox_items);
    put("firefoxSetup", "notebook.FirefoxSetup", &firefox_setup);
    put("noteWindowStart", "notewindow.NoteWindowStart", &note_window_start);
    put("addedFiles", "notewindow.AddedFiles", &added_files);
    put("notesLook", "notebook.NotesLook", &notes_look);
    put("readNotes", "notebook.ReadNotes", &read_notes);
    put("trashed", "projects.Trashed[]", &trashed);
    put("surface", "surfaces.SurfaceInfo", &surface);
    put("trashedSurfaces", "surfaces.TrashedSurface[]", &trashed_surfaces);
    put("surfaceUpdate", "surfaces.SurfaceUpdate", &surface_update);
    put("history", "projects.HistoryEntry[]", &history);
    put("projectFileHead", "projects.ProjectFileHead", &head);
    put("foundWorks", "projects.FoundWork[]", &found_works);
    put("settled", "projects.FileSettlement", &settled);
    put("readOrg", "projects.ReadOrg", &read_org);
    put("lookupFound", "sources.Found", &lookup_found);
    put("acknowledgements", "sources.Acknowledgement[]", &acknowledgements);
    put("zotero", "sources.ZoteroInfo", &zotero);
    put("zoteroCollections", "sources.ZoteroCollection[]", &zotero_collections);
    put("importOutcome", "library.ImportOutcome", &outcome);
    put("foundProposals", "found.Proposal[]", &found_proposals);
    put("suggestions", "found.Suggestion[][]", &suggestions);
    put("madeSearchable", "ocr.MadeSearchable", &searchable);
    put("madeBook", "ocr.MadeBook", &book);
    let replaced = crate::commands::ocr::FileReplaced { from: "a".repeat(64), to: "b".repeat(64) };
    put("fileReplaced", "files.FileReplaced", &replaced);
    put("synced", "files.Synced", &synced);
    put("pagePictures", "ocr.PagePicture[]", &page_pictures);
    put("fileFacts", "viewer.FileFacts", &file_facts);
    put("pageLines", "viewer.PageLines", &page_lines);
    put("rendered", "math.Rendered[]", &rendered);
    put("sheets", "tables.Sheet[]", &sheets);
    put("server", "sharing.ServerInfo", &server);
    put("invitation", "sharing.Invitation", &invitation);
    put("room", "sharing.Room", &room);
    put("readInvitation", "sharing.ReadInvitation", &read_invitation);
    put("ticket", "sharing.SharingTicket", &ticket);
    put("syncStatus", "sync.SyncStatus", &sync_status);
    put("syncHome", "sync.SyncHome", &sync_home);
    put("syncCode", "sync.SyncCode", &sync_code);
    put("apart", "sync.Apart", &apart);
    put("projectApart", "sync.ProjectApart", &project_apart);
    put("paper", "printing.Paper", &paper);
    put("pagesMade", "pages.PagesMade", &pages_made);
    put("pagesDrawn", "pages.PageDrawn[]", &pages_drawn);
    put("pagesBoxes", "pages.BoxOn[]", &pages_boxes);
    put("pagesLaid", "pages.Laid", &pages_laid);
    put("pagesLayings", "pages.Laying[]", &pages_layings);
    put("pagesDesigns", "pages.DesignShown[]", &pages_designs);
    let pages_scripts = glaukopis_core::pages::Scripts {
        used: vec![glaukopis_core::pages::ScriptUsed {
            script: "Grek".into(), letters: vec!["ά".into(), "λ".into()]
        }],
        all: vec!["Grek".into(), "Hebr".into()],
    };
    put("pagesScripts", "pages.Scripts", &pages_scripts);
    put("pagesInStep", "pages.InStepFound", &pages_in_step);
    put("pagesLacks", "pages.Lack[]", &pages_lacks);
    put("bookletTold", "pages.BookletTold", &booklet_told);
    put("pageMaps", "pages.PageMap[]", &page_maps);
    put("foundOnPage", "pages.Found", &found_on_page);
    put("pagesLetters", "pages.LettersLine[]", &pages_letters);
    put("pagesNearest", "pages.Nearest", &pages_nearest);
    put("textLook", "pages.TextLook", &text_look);
    put("lookTold", "pages.LookTold", &look_told);
    put("lookLeading", "pages.LookTold", &look_leading);
    put("fontHas", "pages.FontHas", &font_has);
    put("fontFile", "pages.FontFile", &font_file);
    put("profileFile", "pages.ProfileFile", &profile_file);
    put("exportedDocument", "documents.Exported", &exported_document);
    put("choices", "documents.Choices", &choices);
    put("offered", "documents.Offered", &offered);
    put("styleFound", "documents.StyleFound[]", &style_found);
    put("wordsFiles", "words.WordsFile[]", &words_files);
    put("ownWords", "words.OwnWordsOf[]", &own_words);
    put("leftOut", "words.LeftOut[]", &left_out);
    put("installed", "languages.InstalledLanguage[]", &installed);
    put("offer", "languages.LanguageOffer", &offer);
    put("dictionaries", "spelling.Dictionary[]", &vec![dictionary]);
    put("checking", "spelling.Checking", &checking);
    put("filesRemoved", "files.FilesRemoved", &removed);
    put("namedFiles", "files.NamedFiles", &named_files);
    put("editFacts", "files.EditFacts", &edit_facts);
    put("editFold", "files.Fold", &fold);
    put("imageFolds", "splitting.ImageFold[]", &image_folds);
    put("imageSplits", "splitting.ImageSplit[]", &image_splits);
    put("imageEdits", "splitting.ImageEdited[]", &image_edits);
    put("editSkew", "files.Skew", &skew);
    put("editSplit", "files.FileView[]", &split_files);
    put("smallerEstimate", "files.SmallerEstimate", &smaller_estimate);
    put("madeSmaller", "files.MadeSmaller", &made_smaller);
    put("pdfHolds", "files.PdfHolds", &pdf_holds);
    put("pdfThings", "files.PdfThings", &pdf_things);
    put("copiedWithout", "files.CopiedWithout", &copied_without);
    put("smallerEstimates", "files.FileEach<files.SmallerEstimate>[]", &estimates_each);
    put("madeSmallerMany", "files.FileEach<files.MadeSmaller>[]", &smaller_each);
    put("pdfHoldsMany", "files.FileEach<files.PdfHolds>[]", &holds_each);
    put("copiedWithoutMany", "files.FileEach<files.CopiedWithout>[]", &copied_each);
    // The events that tell of work that goes on (`commands/work.rs`).
    // Every setting of the pages that there is, with what it is where nobody says it: what is
    // offered there is held to them (`src/lib/pages/everything/`).
    put("pagesKnown", "pages.SettingsKnown", &glaukopis_core::pages::known());
    put("filesProgress", "backend.Told<files.FilesProgress>", &files_told);
    put("pdfsProgress", "backend.Told<sources.PdfsProgress>", &pdfs_told);
    put("ocrProgress", "backend.Told<ocr.Progress>", &ocr_told);
    put("notesProgress", "backend.Told<backend.Count>", &files_told);
    put("filesEach", "backend.Told<files.FileEach<files.SmallerEstimate>>", &each_told);

    let mut out = String::from(
        "// Made by the test `contract` in src-tauri/src/contract.rs: what the Rust side\n\
         // sends, as it sends it, typed as the interface declares it. The type check\n\
         // fails where the two differ. Not to be changed by hand: run the tests.\n\n",
    );
    // Each module of the interface is imported whole, by its name, so that
    // two of them may have a type of the same name.
    let mut modules: Vec<&str> = Vec::new();
    for (_, kind, _) in &values {
        for word in kind.split(|c: char| !(c.is_ascii_alphanumeric() || c == '.')) {
            if let Some((module, _)) = word.split_once('.')
                && !modules.contains(&module)
            {
                modules.push(module);
            }
        }
    }
    for module in &modules {
        assert!(values.iter().all(|(name, _, _)| name != module), "the constant {module} has the name of a module");
        out.push_str(&format!("import type * as {module} from './{module}';\n"));
    }
    for (name, kind, value) in &values {
        out.push_str(&format!("\nexport const {name}: {kind} = {};\n", serde_json::to_string_pretty(value).unwrap()));
    }

    let path = root.join("src/lib/api/contract.generated.ts");
    if std::fs::read_to_string(&path).ok().as_deref() != Some(out.as_str()) {
        std::fs::write(&path, &out).unwrap();
        eprintln!("{} was written anew: a type the Rust side sends has changed", path.display());
    }
}

/// Values of any type that is sent, as JSON.
mod erased {
    pub trait Json {
        fn json(&self) -> serde_json::Value;
    }
    impl<T: super::Serialize> Json for T {
        fn json(&self) -> serde_json::Value {
            serde_json::to_value(self).unwrap()
        }
    }
}
