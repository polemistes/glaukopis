#!/usr/bin/env python3
"""Divides the screen of an X display into monitors, as `xrandr --setmonitor`
does, for trying the trial on several monitors in an Xvfb of its own where
the program xrandr is not installed.

    DISPLAY=:98 python3 set-monitors.py left:1920x1080+0+0 right:1280x1024+1920+0

Each monitor is name:WIDTHxHEIGHT+X+Y; the first is made the primary.
"""

import ctypes
import ctypes.util
import re
import sys


class MonitorInfo(ctypes.Structure):
    _fields_ = [
        ("name", ctypes.c_ulong),
        ("primary", ctypes.c_int),
        ("automatic", ctypes.c_int),
        ("noutput", ctypes.c_int),
        ("x", ctypes.c_int),
        ("y", ctypes.c_int),
        ("width", ctypes.c_int),
        ("height", ctypes.c_int),
        ("mwidth", ctypes.c_int),
        ("mheight", ctypes.c_int),
        ("outputs", ctypes.POINTER(ctypes.c_ulong)),
    ]


def main(specs):
    x11 = ctypes.CDLL(ctypes.util.find_library("X11"))
    randr = ctypes.CDLL(ctypes.util.find_library("Xrandr"))
    x11.XOpenDisplay.restype = ctypes.c_void_p
    x11.XDefaultRootWindow.restype = ctypes.c_ulong
    x11.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
    x11.XInternAtom.restype = ctypes.c_ulong
    x11.XInternAtom.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
    x11.XSync.argtypes = [ctypes.c_void_p, ctypes.c_int]
    randr.XRRAllocateMonitor.restype = ctypes.POINTER(MonitorInfo)
    randr.XRRAllocateMonitor.argtypes = [ctypes.c_void_p, ctypes.c_int]
    randr.XRRSetMonitor.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.POINTER(MonitorInfo)]

    display = x11.XOpenDisplay(None)
    if not display:
        sys.exit("the display could not be opened")
    root = x11.XDefaultRootWindow(display)
    for i, spec in enumerate(specs):
        m = re.fullmatch(r"(\w+):(\d+)x(\d+)\+(\d+)\+(\d+)", spec)
        if not m:
            sys.exit(f"not a monitor: {spec}")
        name, w, h, x, y = m.group(1), *map(int, m.groups()[1:])
        info = randr.XRRAllocateMonitor(display, 0)
        info.contents.name = x11.XInternAtom(display, name.encode(), 0)
        info.contents.primary = 1 if i == 0 else 0
        info.contents.automatic = 0
        info.contents.x, info.contents.y = x, y
        info.contents.width, info.contents.height = w, h
        # Millimetres as for 96 pixels an inch.
        info.contents.mwidth, info.contents.mheight = w * 254 // 960, h * 254 // 960
        randr.XRRSetMonitor(display, root, info)
    x11.XSync(display, 0)


if __name__ == "__main__":
    main(sys.argv[1:])
