//! Linux on X11: the root window read through Xlib, at once and with
//! nothing asked, and the monitors' places in it from RandR. The picture is
//! the whole of the monitors, in their own pixels; the pointer is not in it.
//! The windows on it are told, the one in front first, with their titles
//! and programs: from the list the window manager keeps
//! (`_NET_CLIENT_LIST_STACKING`), else, where none keeps it, from the
//! windows of the root themselves.

use std::ffi::CString;
use std::os::raw::{c_int, c_uchar, c_uint, c_ulong};
use std::ptr;

use glaukopis_core::notebook::cut::{Rect, Screen, ShownWindow};
use glaukopis_core::tr;
use x11_dl::{xlib, xrandr};

use super::Unread;

/// An error of X is not the end of the program: a monitor not told is told
/// no monitor.
unsafe extern "C" fn ignore_errors(_: *mut xlib::Display, _: *mut xlib::XErrorEvent) -> c_int {
    0
}

pub fn read() -> Result<Screen, Unread> {
    let failed = |what: &str| Unread::Failed(tr!("core-cut-failed", reason = what));
    let x = xlib::Xlib::open().map_err(|e| failed(&e.to_string()))?;
    let display = unsafe { (x.XOpenDisplay)(ptr::null()) };
    if display.is_null() {
        return Err(failed("the X display could not be opened"));
    }
    let read = (|| {
        let previous = unsafe { (x.XSetErrorHandler)(Some(ignore_errors)) };
        let root = unsafe { (x.XDefaultRootWindow)(display) };
        let mut attributes: xlib::XWindowAttributes = unsafe { std::mem::zeroed() };
        unsafe { (x.XGetWindowAttributes)(display, root, &mut attributes) };
        let (width, height) = (attributes.width.max(0) as u32, attributes.height.max(0) as u32);
        let monitors = monitors(display, root);
        let image = unsafe { (x.XGetImage)(display, root, 0, 0, width, height, !0, xlib::ZPixmap) };
        let windows = windows(&x, display, root, width, height);
        unsafe { (x.XSetErrorHandler)(previous) };
        if image.is_null() {
            return Err(failed("X gave no picture of the screen"));
        }
        let rgba = rgba_of(unsafe { &*image });
        unsafe { (x.XDestroyImage)(image) };
        let rgba = rgba.ok_or_else(|| failed("a form of pixels that is not read"))?;
        let screen = Screen::from_rgba(width, height, rgba).map_err(|e| failed(&e.to_string()))?;
        let mut screen = screen.with_monitors(monitors);
        screen.origin = Some((0, 0));
        screen.windows = windows;
        Ok(screen)
    })();
    unsafe { (x.XCloseDisplay)(display) };
    read
}

/// The picture as four bytes a pixel, from one of 24 or 32 bits a pixel kept
/// in 32, as every display of our time keeps it.
fn rgba_of(im: &xlib::XImage) -> Option<Vec<u8>> {
    if im.bits_per_pixel != 32 || im.data.is_null() {
        return None;
    }
    let shift = |mask: c_ulong| mask.trailing_zeros();
    let (rs, gs, bs) = (shift(im.red_mask), shift(im.green_mask), shift(im.blue_mask));
    let (width, height, line) = (im.width as usize, im.height as usize, im.bytes_per_line as usize);
    let data = unsafe { std::slice::from_raw_parts(im.data as *const u8, line * height) };
    let lsb = im.byte_order == xlib::LSBFirst;
    let mut rgba = Vec::with_capacity(width * height * 4);
    for y in 0..height {
        let row = &data[y * line..y * line + width * 4];
        for &bytes in row.as_chunks::<4>().0 {
            let v = if lsb { u32::from_le_bytes(bytes) } else { u32::from_be_bytes(bytes) } as c_ulong;
            rgba.extend_from_slice(&[
                ((v & im.red_mask) >> rs) as u8,
                ((v & im.green_mask) >> gs) as u8,
                ((v & im.blue_mask) >> bs) as u8,
                255,
            ]);
        }
    }
    Some(rgba)
}

/// The monitors RandR tells, active ones, in the root window's pixels; none
/// where RandR is not there.
fn monitors(display: *mut xlib::Display, root: xlib::Window) -> Vec<Rect> {
    let Ok(randr) = xrandr::Xrandr::open() else { return Vec::new() };
    let mut count: c_int = 0;
    let list = unsafe { (randr.XRRGetMonitors)(display, root, xlib::True, &mut count) };
    if list.is_null() {
        return Vec::new();
    }
    let found = unsafe { std::slice::from_raw_parts(list, count.max(0) as usize) }
        .iter()
        .filter(|m| m.x >= 0 && m.y >= 0 && m.width > 0 && m.height > 0)
        .map(|m| Rect::new(m.x as u32, m.y as u32, m.width as u32, m.height as u32))
        .collect();
    unsafe { (randr.XRRFreeMonitors)(list) };
    found
}

fn atom(x: &xlib::Xlib, display: *mut xlib::Display, name: &str) -> xlib::Atom {
    let name = CString::new(name).expect("a name with no nought in it");
    unsafe { (x.XInternAtom)(display, name.as_ptr(), xlib::False) }
}

/// A property of a window as bytes, with its format (8, 16 or 32) and how
/// many items it holds; items of format 32 are longs, as Xlib gives them.
fn property(
    x: &xlib::Xlib,
    display: *mut xlib::Display,
    window: xlib::Window,
    name: xlib::Atom,
) -> Option<(Vec<u8>, c_int, usize)> {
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
            1 << 16,
            xlib::False,
            xlib::AnyPropertyType as xlib::Atom,
            &mut kind,
            &mut format,
            &mut items,
            &mut after,
            &mut data,
        )
    };
    if status != xlib::Success as c_int || data.is_null() {
        return None;
    }
    let size = match format {
        8 => 1,
        16 => std::mem::size_of::<std::os::raw::c_short>(),
        _ => std::mem::size_of::<c_ulong>(),
    };
    let bytes = unsafe { std::slice::from_raw_parts(data, items as usize * size) }.to_vec();
    unsafe { (x.XFree)(data.cast()) };
    (kind != 0).then_some((bytes, format, items as usize))
}

/// A property of longs (format 32), as the items it holds.
fn longs(x: &xlib::Xlib, display: *mut xlib::Display, window: xlib::Window, name: &str) -> Vec<c_ulong> {
    match property(x, display, window, atom(x, display, name)) {
        Some((bytes, 32, items)) => bytes
            .as_chunks::<{ std::mem::size_of::<c_ulong>() }>()
            .0
            .iter()
            .take(items)
            .map(|c| c_ulong::from_ne_bytes(*c))
            .collect(),
        _ => Vec::new(),
    }
}

/// A property of text (format 8), as it reads; parts it holds apart by a nought are given apart.
fn texts(x: &xlib::Xlib, display: *mut xlib::Display, window: xlib::Window, name: &str) -> Vec<String> {
    match property(x, display, window, atom(x, display, name)) {
        Some((bytes, 8, _)) => bytes
            .split(|b| *b == 0)
            .map(|part| String::from_utf8_lossy(part).trim().to_owned())
            .filter(|part| !part.is_empty())
            .collect(),
        _ => Vec::new(),
    }
}

/// The windows shown on the screen, the one in front first, where each lies
/// on the root window, with its title and its program (the class it gives
/// itself, as `XTerm` or `okular`). The windows of the desktop and its
/// panels are left out.
fn windows(
    x: &xlib::Xlib,
    display: *mut xlib::Display,
    root: xlib::Window,
    width: u32,
    height: u32,
) -> Vec<ShownWindow> {
    let mut ids = longs(x, display, root, "_NET_CLIENT_LIST_STACKING");
    if ids.is_empty() {
        // No window manager keeps the list: the windows of the root are the windows themselves.
        let (mut root_back, mut parent) = (0, 0);
        let mut children: *mut xlib::Window = ptr::null_mut();
        let mut count: c_uint = 0;
        unsafe { (x.XQueryTree)(display, root, &mut root_back, &mut parent, &mut children, &mut count) };
        if !children.is_null() {
            ids = unsafe { std::slice::from_raw_parts(children, count as usize) }.to_vec();
            unsafe { (x.XFree)(children.cast()) };
        }
    }
    let left_out = [atom(x, display, "_NET_WM_WINDOW_TYPE_DESKTOP"), atom(x, display, "_NET_WM_WINDOW_TYPE_DOCK")];
    // Both lists go from the bottom up.
    ids.into_iter()
        .rev()
        .filter_map(|id| {
            let mut a: xlib::XWindowAttributes = unsafe { std::mem::zeroed() };
            if unsafe { (x.XGetWindowAttributes)(display, id, &mut a) } == 0 || a.map_state != xlib::IsViewable {
                return None;
            }
            if longs(x, display, id, "_NET_WM_WINDOW_TYPE").iter().any(|t| left_out.contains(t)) {
                return None;
            }
            let (mut ax, mut ay, mut child) = (0, 0, 0);
            unsafe { (x.XTranslateCoordinates)(display, id, root, 0, 0, &mut ax, &mut ay, &mut child) };
            let (ax, ay) = (ax as i64, ay as i64);
            let rect = Rect::of_desktop((ax, ay, ax + a.width as i64, ay + a.height as i64), (0, 0), width, height)?;
            let title = texts(x, display, id, "_NET_WM_NAME")
                .into_iter()
                .next()
                .or_else(|| texts(x, display, id, "WM_NAME").into_iter().next())
                .unwrap_or_default();
            let class = texts(x, display, id, "WM_CLASS");
            let program = class.get(1).or(class.first()).cloned().unwrap_or_default();
            Some(ShownWindow { rect, program, title })
        })
        .collect()
}
