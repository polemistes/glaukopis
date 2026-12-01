//! Windows: the virtual screen, the whole of every monitor, read as it is
//! by the system's drawing interface (GDI), at once and with nothing asked;
//! the monitors' places in it from the system, aware of each one's scale,
//! as Tauri's windows are. The pointer is not in it.

use std::ptr;

use glaukopis_core::notebook::cut::{Rect, Screen};
use glaukopis_core::tr;
use windows_sys::Win32::Foundation::{LPARAM, RECT};
use windows_sys::Win32::Graphics::Gdi::{
    BI_RGB, BITMAPINFO, BITMAPINFOHEADER, BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DIB_RGB_COLORS, DeleteDC,
    DeleteObject, EnumDisplayMonitors, GetDC, GetDIBits, GetMonitorInfoW, HDC, HMONITOR, MONITORINFO, ReleaseDC,
    SRCCOPY, SelectObject,
};
use windows_sys::Win32::UI::HiDpi::{DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2, SetProcessDpiAwarenessContext};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    GetSystemMetrics, SM_CXVIRTUALSCREEN, SM_CYVIRTUALSCREEN, SM_XVIRTUALSCREEN, SM_YVIRTUALSCREEN,
};
use windows_sys::core::BOOL;

use super::Unread;

pub fn read() -> Result<Screen, Unread> {
    let failed = |what: &str| Unread::Failed(tr!("core-cut-failed", reason = what));
    // Aware of each monitor's scale, so that the virtual screen is in the
    // monitors' own pixels; where the manifest has made it so already, this
    // is refused, and changes nothing.
    unsafe { SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2) };
    let (x, y, w, h) = unsafe {
        (
            GetSystemMetrics(SM_XVIRTUALSCREEN),
            GetSystemMetrics(SM_YVIRTUALSCREEN),
            GetSystemMetrics(SM_CXVIRTUALSCREEN),
            GetSystemMetrics(SM_CYVIRTUALSCREEN),
        )
    };
    if w <= 0 || h <= 0 {
        return Err(failed("the system names no screen"));
    }
    let bgra = pixels(x, y, w, h).map_err(|e| failed(&e))?;
    let rgba = bgra.as_chunks::<4>().0.iter().flat_map(|p| [p[2], p[1], p[0], 255]).collect();
    let screen = Screen::from_rgba(w as u32, h as u32, rgba).map_err(|e| failed(&e.to_string()))?;
    let monitors = monitors().into_iter().filter_map(|r| {
        let (left, top) = (r.left - x, r.top - y);
        (left >= 0 && top >= 0 && r.right > r.left && r.bottom > r.top)
            .then(|| Rect::new(left as u32, top as u32, (r.right - r.left) as u32, (r.bottom - r.top) as u32))
    });
    let mut screen = screen.with_monitors(monitors.collect::<Vec<_>>());
    screen.origin = Some((x, y));
    Ok(screen)
}

/// The pixels of the virtual screen, four bytes each (blue, green, red, nought), row after row from the top.
fn pixels(x: i32, y: i32, w: i32, h: i32) -> Result<Vec<u8>, String> {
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

/// The monitors' rectangles on the virtual screen.
fn monitors() -> Vec<RECT> {
    let mut handles: Vec<HMONITOR> = Vec::new();
    unsafe { EnumDisplayMonitors(ptr::null_mut(), ptr::null(), Some(each_monitor), &mut handles as *mut _ as LPARAM) };
    handles
        .into_iter()
        .filter_map(|handle| {
            let mut info: MONITORINFO = unsafe { std::mem::zeroed() };
            info.cbSize = std::mem::size_of::<MONITORINFO>() as u32;
            (unsafe { GetMonitorInfoW(handle, &mut info) } != 0).then_some(info.rcMonitor)
        })
        .collect()
}
