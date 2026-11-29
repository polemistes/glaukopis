/**
 * The camera the camera screen takes photographs with (stage 5 of
 * `docs/plans/snippets-and-stacks.md`, *Catching on the phone*): the one the
 * web view gives (`getUserMedia`), the back one, at the largest size it
 * gives. Its photographs are taken by `ImageCapture` where the web view has
 * it, which gives the camera's own photograph, else drawn from what the
 * camera shows. Where the web view gives no camera, the writer refuses it,
 * or its photographs are smaller than `LEAST` on their longest side, there is
 * none, and Photograph hands over to the system's camera as before; that the
 * camera is too small is remembered on the phone, so that the next press of
 * Photograph goes there at once, within the press, which the system's camera
 * is opened only by.
 *
 * The scripts put a camera of their own in its place (`cameras.open`).
 */

/** The fewest pixels on the longest side of a photograph the camera screen takes; with fewer, the system's camera. */
export const LEAST = 1600;

/** A camera that is open. */
export interface Camera {
  /** What it shows, for the screen; none for a camera that shows nothing (the scripts'). */
  stream: MediaStream | null;
  /** The longest side of the photographs it takes, in pixels. */
  longest: number;
  /** Takes a photograph, as a JPEG. */
  take(): Promise<Blob>;
  /** Lets the camera go. */
  stop(): void;
}

/** What comes of opening the camera: a camera, or why there is none. */
export type Opened = { camera: Camera } | { none: 'absent' | 'refused' | 'small' };

/** What the photographs drawn from what the camera shows are pressed with, as a JPEG. */
const QUALITY = 0.92;

/** The size asked of the camera: more than any gives, so that it gives the most it can. */
const ASKED = 8192;

/** Where it is remembered on the phone that the web view's camera is too small or absent. */
const REMEMBERED = 'glaukopis-phone-camera';

/** Whether the web view's camera was found too small or absent on this phone before. */
export function systemCamera(): boolean {
  try {
    return localStorage.getItem(REMEMBERED) === 'system';
  } catch {
    return false;
  }
}

/** Remembers that the web view's camera is too small or absent. */
function rememberSystem() {
  try {
    localStorage.setItem(REMEMBERED, 'system');
  } catch {
    // Not remembered: the camera is tried again at the next press.
  }
}

interface PhotoCapabilities {
  imageWidth?: { max?: number };
  imageHeight?: { max?: number };
}
interface ImageCapturing {
  takePhoto(settings?: { imageWidth?: number; imageHeight?: number }): Promise<Blob>;
  getPhotoCapabilities(): Promise<PhotoCapabilities>;
}
type ImageCaptureMaker = new (track: MediaStreamTrack) => ImageCapturing;

/** A frame of what the camera shows, drawn as a JPEG of its own size. */
function frameOf(video: HTMLVideoElement): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const drawing = canvas.getContext('2d');
  if (!drawing || !canvas.width || !canvas.height)
    return Promise.reject(new Error('the camera shows nothing yet'));
  drawing.drawImage(video, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('the photograph was not made'))),
      'image/jpeg',
      QUALITY,
    ),
  );
}

/**
 * Opens the back camera of the web view at the largest size it gives, shown
 * in `video`. None where there is no camera, it is refused, or it is too
 * small; the first and the last are remembered.
 */
export async function openWebCamera(video: HTMLVideoElement): Promise<Opened> {
  if (!navigator.mediaDevices?.getUserMedia) {
    rememberSystem();
    return { none: 'absent' };
  }
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: ASKED },
        height: { ideal: ASKED },
      },
    });
  } catch (error) {
    const name = (error as { name?: string } | null)?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') return { none: 'refused' };
    rememberSystem();
    return { none: 'absent' };
  }
  const stop = () => stream.getTracks().forEach((track) => track.stop());
  const [track] = stream.getVideoTracks();
  if (!track) {
    stop();
    rememberSystem();
    return { none: 'absent' };
  }
  // The most the camera shows, asked for where it says what that is.
  const most = track.getCapabilities?.();
  if (most?.width?.max && most?.height?.max)
    await track
      .applyConstraints({ width: { ideal: most.width.max }, height: { ideal: most.height.max } })
      .catch(() => {});
  const shown = track.getSettings();
  let longest = Math.max(shown.width ?? 0, shown.height ?? 0);
  // Its own photographs, where the web view takes them, at the most they may be.
  const Maker = (globalThis as { ImageCapture?: ImageCaptureMaker }).ImageCapture;
  let capture: ImageCapturing | null = null;
  let photo: { imageWidth: number; imageHeight: number } | undefined;
  if (Maker) {
    try {
      capture = new Maker(track);
      const can = await capture.getPhotoCapabilities();
      const width = can.imageWidth?.max ?? 0;
      const height = can.imageHeight?.max ?? 0;
      if (width && height) photo = { imageWidth: width, imageHeight: height };
      longest = Math.max(longest, width, height);
    } catch {
      capture = null;
    }
  }
  if (longest < LEAST) {
    stop();
    rememberSystem();
    return { none: 'small' };
  }
  video.srcObject = stream;
  await video.play().catch(() => {});
  return {
    camera: {
      stream,
      longest,
      take: async () => {
        if (capture) {
          try {
            return await capture.takePhoto(photo);
          } catch {
            // Drawn from what it shows instead.
          }
        }
        return frameOf(video);
      },
      stop,
    },
  };
}

/** How the camera screen opens a camera: the web view's, or the scripts' own. */
export const cameras: { open: (video: HTMLVideoElement) => Promise<Opened> } = {
  open: openWebCamera,
};

/** Forgets that the web view's camera was found too small or absent (for the tests and the scripts). */
export function forgetSystemCamera() {
  try {
    localStorage.removeItem(REMEMBERED);
  } catch {
    // Nothing was remembered.
  }
}

/**
 * A camera of the scripts' own, which shows nothing and whose photographs
 * are JPEGs of `longest` by three quarters of it, drawn anew for each, held
 * to the same rule as the web view's: too small, and there is none.
 */
export function scriptCamera(longest: number): () => Promise<Opened> {
  return async () => {
    if (longest < LEAST) {
      rememberSystem();
      return { none: 'small' };
    }
    let n = 0;
    return {
      camera: {
        stream: null,
        longest,
        take: () => {
          const canvas = document.createElement('canvas');
          canvas.width = longest;
          canvas.height = Math.round((longest * 3) / 4);
          const drawing = canvas.getContext('2d')!;
          drawing.fillStyle = ['#234', '#a52', '#2a5'][n++ % 3];
          drawing.fillRect(0, 0, canvas.width, canvas.height);
          return new Promise((resolve, reject) =>
            canvas.toBlob(
              (blob) => (blob ? resolve(blob) : reject(new Error('no photograph'))),
              'image/jpeg',
              QUALITY,
            ),
          );
        },
        stop: () => {},
      },
    };
  };
}

const two = (n: number) => String(n).padStart(2, '0');

/** The name of a photograph the camera screen took, the `n`th, by when it was taken. */
export function photographName(at: Date, n: number): string {
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const time = `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`;
  return `photograph-${day}-${time}-${n}.jpg`;
}
