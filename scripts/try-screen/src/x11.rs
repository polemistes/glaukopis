//! Linux on X11: the root window read through Xlib, the monitors through
//! RandR and Xinerama, the windows from the window manager's list.

use crate::report::ms;
use crate::{Args, Report};
use serde_json::{Value, json};
use std::ffi::{CStr, CString};
use std::os::raw::{c_int, c_uchar, c_uint, c_ulong};
use std::ptr;
use std::time::Instant;
use x11_dl::{xinerama, xlib, xrandr};

unsafe extern "C" fn ignore_errors(_: *mut xlib::Display, _: *mut xlib::XErrorEvent) -> c_int {
    0
}

pub fn run(r: &mut Report, args: &Args) {
    let x = match xlib::Xlib::open() {
        Ok(x) => x,
        Err(e) => return r.say(format!("Xlib could not be loaded: {e}")),
    };
    let start = Instant::now();
    let display = unsafe { (x.XOpenDisplay)(ptr::null()) };
    if display.is_null() {
        return r.say("The X display could not be opened.");
    }
    unsafe { (x.XSetErrorHandler)(Some(ignore_errors)) };
    let root = unsafe { (x.XDefaultRootWindow)(display) };
    let mut attributes: xlib::XWindowAttributes = unsafe { std::mem::zeroed() };
    unsafe { (x.XGetWindowAttributes)(display, root, &mut attributes) };
    let (width, height) = (attributes.width as u32, attributes.height as u32);
    r.set("root", json!({ "width": width, "height": height }));
    r.say(format!("Root window: {width}x{height}"));

    monitors(r, &x, display, root);
    windows(r, &x, display, root);
    pointer(r, &x, display, root);

    let asked = Instant::now();
    let image = unsafe { (x.XGetImage)(display, root, 0, 0, width, height, !0, xlib::ZPixmap) };
    if image.is_null() {
        r.set("picture", Value::Null);
        r.say("XGetImage gave nothing.");
    } else {
        let read_ms = ms(asked);
        let im = unsafe { &*image };
        r.set(
            "picture",
            json!({
                "width": im.width, "height": im.height,
                "bits_per_pixel": im.bits_per_pixel, "depth": im.depth,
                "read_ms": read_ms,
                "pointer_drawn": false,
            }),
        );
        r.say(format!(
            "Picture: {}x{} at {} bits a pixel, read in {read_ms} ms (XGetImage, ZPixmap). The pointer is not in it: X draws it apart from the windows.",
            im.width, im.height, im.bits_per_pixel
        ));
        if let Some(path) = &args.keep {
            match rgb_of(im) {
                Some(rgb) => match crate::saved::write_png(path, im.width as u32, im.height as u32, &rgb) {
                    Ok(()) => r.say(format!("Kept as {}", path.display())),
                    Err(e) => r.say(format!("Not kept: {e}")),
                },
                None => r.say("Not kept: a format of pixels this trial does not read."),
            }
        }
        unsafe { (x.XDestroyImage)(image) };
    }
    r.set("total_ms", ms(start));
    unsafe { (x.XCloseDisplay)(display) };
}

/// The picture as three bytes a pixel, for a 24- or 32-bit picture.
fn rgb_of(im: &xlib::XImage) -> Option<Vec<u8>> {
    if im.bits_per_pixel != 32 || im.data.is_null() {
        return None;
    }
    let shift = |mask: c_ulong| mask.trailing_zeros();
    let (rs, gs, bs) = (shift(im.red_mask), shift(im.green_mask), shift(im.blue_mask));
    let data = unsafe { std::slice::from_raw_parts(im.data as *const u8, (im.bytes_per_line * im.height) as usize) };
    let mut rgb = Vec::with_capacity((im.width * im.height * 3) as usize);
    for y in 0..im.height as usize {
        let row = &data[y * im.bytes_per_line as usize..];
        for px in row.as_chunks::<4>().0.iter().take(im.width as usize) {
            let bytes = *px;
            let v = if im.byte_order == xlib::LSBFirst { u32::from_le_bytes(bytes) } else { u32::from_be_bytes(bytes) }
                as c_ulong;
            rgb.push(((v & im.red_mask) >> rs) as u8);
            rgb.push(((v & im.green_mask) >> gs) as u8);
            rgb.push(((v & im.blue_mask) >> bs) as u8);
        }
    }
    Some(rgb)
}

fn monitors(r: &mut Report, x: &xlib::Xlib, display: *mut xlib::Display, root: xlib::Window) {
    let mut found = Vec::new();
    match xrandr::Xrandr::open() {
        Ok(randr) => {
            let mut count: c_int = 0;
            let list = unsafe { (randr.XRRGetMonitors)(display, root, xlib::True, &mut count) };
            if !list.is_null() {
                for m in unsafe { std::slice::from_raw_parts(list, count.max(0) as usize) } {
                    let name = atom_name(x, display, m.name);
                    r.say(format!(
                        "RandR monitor {name}: {}x{} at {},{}{} ({}x{} mm)",
                        m.width,
                        m.height,
                        m.x,
                        m.y,
                        if m.primary != 0 { ", primary" } else { "" },
                        m.mwidth,
                        m.mheight
                    ));
                    found.push(json!({
                        "from": "randr", "name": name, "x": m.x, "y": m.y,
                        "width": m.width, "height": m.height, "primary": m.primary != 0,
                        "mm_width": m.mwidth, "mm_height": m.mheight,
                    }));
                }
                unsafe { (randr.XRRFreeMonitors)(list) };
            } else {
                r.say("RandR gave no monitors.");
            }
        }
        Err(e) => r.say(format!("RandR could not be loaded: {e}")),
    }
    match xinerama::Xlib::open() {
        Ok(xin) => {
            if unsafe { (xin.XineramaIsActive)(display) } != 0 {
                let mut count: c_int = 0;
                let list = unsafe { (xin.XineramaQueryScreens)(display, &mut count) };
                if !list.is_null() {
                    for s in unsafe { std::slice::from_raw_parts(list, count.max(0) as usize) } {
                        r.say(format!(
                            "Xinerama screen {}: {}x{} at {},{}",
                            s.screen_number, s.width, s.height, s.x_org, s.y_org
                        ));
                        found.push(json!({
                            "from": "xinerama", "name": s.screen_number.to_string(),
                            "x": s.x_org, "y": s.y_org, "width": s.width, "height": s.height,
                        }));
                    }
                    unsafe { (x.XFree)(list as *mut _) };
                }
            } else {
                r.say("Xinerama is not active.");
            }
        }
        Err(e) => r.say(format!("Xinerama could not be loaded: {e}")),
    }
    r.set("monitors", found);
}

fn atom(x: &xlib::Xlib, display: *mut xlib::Display, name: &str) -> xlib::Atom {
    let name = CString::new(name).unwrap();
    unsafe { (x.XInternAtom)(display, name.as_ptr(), xlib::False) }
}

fn atom_name(x: &xlib::Xlib, display: *mut xlib::Display, atom: xlib::Atom) -> String {
    let p = unsafe { (x.XGetAtomName)(display, atom) };
    if p.is_null() {
        return String::new();
    }
    let name = unsafe { CStr::from_ptr(p) }.to_string_lossy().into_owned();
    unsafe { (x.XFree)(p as *mut _) };
    name
}

/// A property of a window as bytes, with its format (8, 16 or 32).
fn property(
    x: &xlib::Xlib,
    display: *mut xlib::Display,
    window: xlib::Window,
    name: xlib::Atom,
) -> Option<(Vec<u8>, c_int, c_ulong)> {
    let mut kind: xlib::Atom = 0;
    let mut format: c_int = 0;
    let mut items: c_ulong = 0;
    let mut after: c_ulong = 0;
    let mut data: *mut c_uchar = ptr::null_mut();
    let status = unsafe {
        (x.XGetWindowProperty)(
            display,
            window,
            name,
            0,
            1 << 20,
            xlib::False,
            xlib::AnyPropertyType as xlib::Atom,
            &mut kind,
            &mut format,
            &mut items,
            &mut after,
            &mut data,
        )
    };
    if status != xlib::Success as c_int || data.is_null() || kind == 0 {
        return None;
    }
    // Xlib gives items of format 32 as longs, whatever their size.
    let size = match format {
        8 => 1,
        16 => std::mem::size_of::<std::os::raw::c_short>(),
        _ => std::mem::size_of::<c_ulong>(),
    };
    let bytes = unsafe { std::slice::from_raw_parts(data, items as usize * size) }.to_vec();
    unsafe { (x.XFree)(data as *mut _) };
    Some((bytes, format, items))
}

fn text_property(x: &xlib::Xlib, display: *mut xlib::Display, window: xlib::Window, name: &str) -> Option<String> {
    let (bytes, format, _) = property(x, display, window, atom(x, display, name))?;
    (format == 8).then(|| String::from_utf8_lossy(&bytes).trim_end_matches('\0').to_string())
}

fn windows(r: &mut Report, x: &xlib::Xlib, display: *mut xlib::Display, root: xlib::Window) {
    let start = Instant::now();
    let stacking = property(x, display, root, atom(x, display, "_NET_CLIENT_LIST_STACKING"));
    let (from, mut ids): (&str, Vec<xlib::Window>) = match stacking {
        Some((bytes, 32, items)) => (
            "_NET_CLIENT_LIST_STACKING",
            bytes
                .as_chunks::<{ std::mem::size_of::<c_ulong>() }>()
                .0
                .iter()
                .take(items as usize)
                .map(|c| c_ulong::from_ne_bytes(*c))
                .collect(),
        ),
        _ => {
            // No window manager that keeps the list: the children of the
            // root, which are the windows themselves where none frames them.
            let (mut root_back, mut parent) = (0, 0);
            let mut children: *mut xlib::Window = ptr::null_mut();
            let mut count: c_uint = 0;
            unsafe { (x.XQueryTree)(display, root, &mut root_back, &mut parent, &mut children, &mut count) };
            let list = if children.is_null() {
                Vec::new()
            } else {
                let list = unsafe { std::slice::from_raw_parts(children, count as usize) }.to_vec();
                unsafe { (x.XFree)(children as *mut _) };
                list
            };
            ("XQueryTree of the root (no _NET_CLIENT_LIST_STACKING: no window manager keeps it)", list)
        }
    };
    // Both lists go from the bottom up; the report puts the front first.
    ids.reverse();
    let mut list = Vec::new();
    let mut titled = 0;
    for id in ids {
        let mut a: xlib::XWindowAttributes = unsafe { std::mem::zeroed() };
        if unsafe { (x.XGetWindowAttributes)(display, id, &mut a) } == 0 || a.map_state != xlib::IsViewable {
            continue;
        }
        let (mut ax, mut ay, mut child) = (0, 0, 0);
        unsafe { (x.XTranslateCoordinates)(display, id, root, 0, 0, &mut ax, &mut ay, &mut child) };
        let title = text_property(x, display, id, "_NET_WM_NAME").or_else(|| text_property(x, display, id, "WM_NAME"));
        let class = text_property(x, display, id, "WM_CLASS")
            .map(|c| c.split('\0').filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" / "));
        let pid = property(x, display, id, atom(x, display, "_NET_WM_PID"))
            .filter(|(_, f, n)| *f == 32 && *n > 0)
            .map(|(b, _, _)| c_ulong::from_ne_bytes(b[..std::mem::size_of::<c_ulong>()].try_into().unwrap()));
        if title.as_deref().is_some_and(|t| !t.is_empty()) {
            titled += 1;
        }
        r.say(format!(
            "  window 0x{id:x}: {:?} class {:?} pid {:?} at {ax},{ay} {}x{}",
            title.as_deref().unwrap_or(""),
            class.as_deref().unwrap_or(""),
            pid,
            a.width,
            a.height
        ));
        list.push(json!({
            "id": id, "title": title, "class": class, "pid": pid,
            "x": ax, "y": ay, "width": a.width, "height": a.height,
        }));
    }
    r.say(format!(
        "Windows told: {} shown, {titled} with a title, from {from}, front first, in {} ms",
        list.len(),
        ms(start)
    ));
    r.set("windows", json!({ "told": true, "from": from, "titles_given": titled > 0, "list": list, "ms": ms(start) }));
}

fn pointer(r: &mut Report, x: &xlib::Xlib, display: *mut xlib::Display, root: xlib::Window) {
    let (mut rr, mut child) = (0, 0);
    let (mut px, mut py, mut wx, mut wy) = (0, 0, 0, 0);
    let mut mask: c_uint = 0;
    unsafe { (x.XQueryPointer)(display, root, &mut rr, &mut child, &mut px, &mut py, &mut wx, &mut wy, &mut mask) };
    r.set("pointer", json!({ "x": px, "y": py }));
}
