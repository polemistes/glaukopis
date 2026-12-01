//! Windows: the virtual screen read by GDI, the monitors with their scale,
//! and the windows in their order from the front.

use crate::report::ms;
use crate::{Args, Report};
use serde_json::{Value, json};
use std::ptr;
use std::time::Instant;
use windows_sys::Win32::Foundation::{CloseHandle, HWND, LPARAM, RECT};
use windows_sys::Win32::Graphics::Dwm::{DWMWA_CLOAKED, DwmGetWindowAttribute};
use windows_sys::Win32::Graphics::Gdi::{
    BI_RGB, BITMAPINFO, BITMAPINFOHEADER, BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DIB_RGB_COLORS, DeleteDC,
    DeleteObject, EnumDisplayMonitors, GetDC, GetDIBits, GetMonitorInfoW, HDC, HMONITOR, MONITORINFO, MONITORINFOEXW,
    ReleaseDC, SRCCOPY, SelectObject,
};
use windows_sys::Win32::System::Threading::{
    OpenProcess, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION, QueryFullProcessImageNameW,
};
use windows_sys::Win32::UI::HiDpi::{
    DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2, GetDpiForMonitor, MDT_EFFECTIVE_DPI, SetProcessDpiAwarenessContext,
};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetClassNameW, GetSystemMetrics, GetWindowRect, GetWindowTextW, GetWindowThreadProcessId,
    IsWindowVisible, SM_CMONITORS, SM_CXVIRTUALSCREEN, SM_CYVIRTUALSCREEN, SM_XVIRTUALSCREEN, SM_YVIRTUALSCREEN,
};
use windows_sys::core::BOOL;

fn virtual_screen() -> (i32, i32, i32, i32) {
    unsafe {
        (
            GetSystemMetrics(SM_XVIRTUALSCREEN),
            GetSystemMetrics(SM_YVIRTUALSCREEN),
            GetSystemMetrics(SM_CXVIRTUALSCREEN),
            GetSystemMetrics(SM_CYVIRTUALSCREEN),
        )
    }
}

pub fn run(r: &mut Report, args: &Args) {
    let start = Instant::now();
    // As the process starts, unaware of the scale; then aware of each
    // monitor's, as Tauri's windows are.
    let (ux, uy, uw, uh) = virtual_screen();
    r.say(format!("Virtual screen, unaware of scale: {uw}x{uh} at {ux},{uy}"));
    let aware = unsafe { SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2) } != 0;
    let (x, y, w, h) = virtual_screen();
    let count = unsafe { GetSystemMetrics(SM_CMONITORS) };
    r.say(format!(
        "Virtual screen, aware of each monitor's scale ({}): {w}x{h} at {x},{y}; {count} monitors",
        if aware { "set" } else { "could not be set" }
    ));
    r.set(
        "virtual_screen",
        json!({
            "unaware": { "x": ux, "y": uy, "width": uw, "height": uh },
            "per_monitor_aware_set": aware,
            "aware": { "x": x, "y": y, "width": w, "height": h },
            "monitor_count": count,
        }),
    );
    monitors(r);
    windows(r);

    let asked = Instant::now();
    match read_screen(x, y, w, h) {
        Ok(bgra) => {
            let read_ms = ms(asked);
            r.set("picture", json!({ "width": w, "height": h, "read_ms": read_ms, "pointer_drawn": false }));
            r.say(format!(
                "Picture: {w}x{h}, read in {read_ms} ms (BitBlt of the virtual screen). The pointer is not in it: BitBlt does not draw it."
            ));
            if let Some(path) = &args.keep {
                let rgb: Vec<u8> = bgra.as_chunks::<4>().0.iter().flat_map(|p| [p[2], p[1], p[0]]).collect();
                match crate::saved::write_png(path, w as u32, h as u32, &rgb) {
                    Ok(()) => r.say(format!("Kept as {}", path.display())),
                    Err(e) => r.say(format!("Not kept: {e}")),
                }
            }
        }
        Err(e) => {
            r.set("picture", Value::Null);
            r.say(format!("The screen could not be read: {e}"));
        }
    }
    r.set("total_ms", ms(start));
}

fn read_screen(x: i32, y: i32, w: i32, h: i32) -> Result<Vec<u8>, String> {
    unsafe {
        let screen = GetDC(ptr::null_mut());
        if screen.is_null() {
            return Err("GetDC gave nothing".into());
        }
        let memory = CreateCompatibleDC(screen);
        let bitmap = CreateCompatibleBitmap(screen, w, h);
        let old = SelectObject(memory, bitmap);
        let copied = BitBlt(memory, 0, 0, w, h, screen, x, y, SRCCOPY) != 0;
        SelectObject(memory, old);
        let mut info: BITMAPINFO = std::mem::zeroed();
        info.bmiHeader = BITMAPINFOHEADER {
            biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: w,
            biHeight: -h,
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB,
            ..std::mem::zeroed()
        };
        let mut pixels = vec![0u8; (w as usize) * (h as usize) * 4];
        let lines = GetDIBits(memory, bitmap, 0, h as u32, pixels.as_mut_ptr().cast(), &mut info, DIB_RGB_COLORS);
        DeleteObject(bitmap);
        DeleteDC(memory);
        ReleaseDC(ptr::null_mut(), screen);
        if !copied {
            return Err("BitBlt failed".into());
        }
        if lines != h {
            return Err(format!("GetDIBits gave {lines} lines of {h}"));
        }
        Ok(pixels)
    }
}

unsafe extern "system" fn each_monitor(monitor: HMONITOR, _: HDC, _: *mut RECT, list: LPARAM) -> BOOL {
    unsafe { (*(list as *mut Vec<HMONITOR>)).push(monitor) };
    1
}

fn monitors(r: &mut Report) {
    let mut handles: Vec<HMONITOR> = Vec::new();
    unsafe { EnumDisplayMonitors(ptr::null_mut(), ptr::null(), Some(each_monitor), &mut handles as *mut _ as LPARAM) };
    let mut list = Vec::new();
    for handle in handles {
        let mut info: MONITORINFOEXW = unsafe { std::mem::zeroed() };
        info.monitorInfo.cbSize = std::mem::size_of::<MONITORINFOEXW>() as u32;
        if unsafe { GetMonitorInfoW(handle, &mut info as *mut _ as *mut MONITORINFO) } == 0 {
            continue;
        }
        let (mut dx, mut dy) = (0u32, 0u32);
        let dpi = unsafe { GetDpiForMonitor(handle, MDT_EFFECTIVE_DPI, &mut dx, &mut dy) } == 0;
        let rect = info.monitorInfo.rcMonitor;
        let name = wide(&info.szDevice);
        let primary = info.monitorInfo.dwFlags & 1 != 0;
        let scale = if dpi { Some(dx as f64 / 96.0) } else { None };
        r.say(format!(
            "Monitor {name}: {}x{} at {},{}{}, scale {:?}",
            rect.right - rect.left,
            rect.bottom - rect.top,
            rect.left,
            rect.top,
            if primary { ", primary" } else { "" },
            scale
        ));
        list.push(json!({
            "name": name, "x": rect.left, "y": rect.top,
            "width": rect.right - rect.left, "height": rect.bottom - rect.top,
            "primary": primary, "dpi": if dpi { Some(dx) } else { None }, "scale": scale,
        }));
    }
    r.set("monitors", list);
}

fn wide(s: &[u16]) -> String {
    let end = s.iter().position(|&c| c == 0).unwrap_or(s.len());
    String::from_utf16_lossy(&s[..end])
}

unsafe extern "system" fn each_window(window: HWND, list: LPARAM) -> BOOL {
    unsafe { (*(list as *mut Vec<HWND>)).push(window) };
    1
}

fn windows(r: &mut Report) {
    let start = Instant::now();
    let mut handles: Vec<HWND> = Vec::new();
    // EnumWindows gives the top-level windows from the front backwards.
    unsafe { EnumWindows(Some(each_window), &mut handles as *mut _ as LPARAM) };
    let mut list = Vec::new();
    let mut titled = 0;
    for (z, &window) in handles.iter().enumerate() {
        if unsafe { IsWindowVisible(window) } == 0 {
            continue;
        }
        let mut cloaked: u32 = 0;
        unsafe { DwmGetWindowAttribute(window, DWMWA_CLOAKED as u32, (&mut cloaked as *mut u32).cast(), 4) };
        let mut text = [0u16; 512];
        let n = unsafe { GetWindowTextW(window, text.as_mut_ptr(), text.len() as i32) };
        let title = String::from_utf16_lossy(&text[..n.max(0) as usize]);
        let mut class = [0u16; 256];
        let n = unsafe { GetClassNameW(window, class.as_mut_ptr(), class.len() as i32) };
        let class = String::from_utf16_lossy(&class[..n.max(0) as usize]);
        let mut rect: RECT = unsafe { std::mem::zeroed() };
        unsafe { GetWindowRect(window, &mut rect) };
        let mut pid = 0u32;
        unsafe { GetWindowThreadProcessId(window, &mut pid) };
        let program = program_of(pid);
        if !title.is_empty() {
            titled += 1;
        }
        r.say(format!(
            "  window z{z}: {title:?} class {class:?} program {program:?}{} at {},{} {}x{}",
            if cloaked != 0 { " (cloaked)" } else { "" },
            rect.left,
            rect.top,
            rect.right - rect.left,
            rect.bottom - rect.top
        ));
        list.push(json!({
            "z": z, "title": title, "class": class, "pid": pid, "program": program,
            "cloaked": cloaked != 0,
            "x": rect.left, "y": rect.top,
            "width": rect.right - rect.left, "height": rect.bottom - rect.top,
        }));
    }
    r.say(format!("Windows told: {} visible, {titled} with a title, front first, in {} ms", list.len(), ms(start)));
    r.set(
        "windows",
        json!({ "told": true, "from": "EnumWindows", "titles_given": titled > 0, "list": list, "ms": ms(start) }),
    );
}

fn program_of(pid: u32) -> Option<String> {
    unsafe {
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if process.is_null() {
            return None;
        }
        let mut name = [0u16; 1024];
        let mut size = name.len() as u32;
        let ok = QueryFullProcessImageNameW(process, PROCESS_NAME_WIN32, name.as_mut_ptr(), &mut size) != 0;
        CloseHandle(process);
        ok.then(|| String::from_utf16_lossy(&name[..size as usize]))
    }
}
