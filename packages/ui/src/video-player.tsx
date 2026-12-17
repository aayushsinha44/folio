import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { type KeyboardEvent, type RefObject, useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  /** The video's own size, so the frame takes its shape: upright for Shorts and Reels. */
  width: number;
  height: number;
  /** The video element, for whoever needs it too, such as taking a frame. */
  videoRef: RefObject<HTMLVideoElement | null>;
};

const clock = (seconds: number) => {
  const whole = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

/** Older iPhones can only show the video itself full screen. */
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const iconButton =
  "grid size-9 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white";

/**
 * Plays a video in a frame of its own shape, with a play button in the middle and a bar of controls:
 * play, time, seeking, sound and full screen. Clicking the video plays or pauses it. With the player
 * focused, space plays or pauses, and the arrow keys go 5 seconds back or on.
 */
export function VideoPlayer({ src, width, height, videoRef }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // The time moves smoothly while playing, rather than four times a second as `timeupdate` does.
  useEffect(() => {
    if (!playing) return;
    let frameId = requestAnimationFrame(function tick() {
      setTime(videoRef.current?.currentTime ?? 0);
      frameId = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frameId);
  }, [playing, videoRef]);

  const video = () => videoRef.current;
  const toggle = () => {
    const element = video();
    if (element) element.paused ? void element.play() : element.pause();
  };
  const seek = (to: number) => {
    const element = video();
    if (!element) return;
    element.currentTime = Math.min(Math.max(to, 0), element.duration || 0);
    setTime(element.currentTime);
  };
  const fullScreen = () => {
    const element = video() as IosVideo | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frame.current?.requestFullscreen) void frame.current.requestFullscreen();
    else element?.webkitEnterFullscreen?.();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement && event.key !== " ") return;
    const actions: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(time - 5),
      ArrowRight: () => seek(time + 5),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const shown = !playing;
  const progress = duration ? (time / duration) * 100 : 0;

  return (
    <div
      ref={frame}
      tabIndex={-1}
      onKeyDown={onKey}
      className="group relative mx-auto overflow-hidden rounded-xl bg-black focus:outline-none"
      // As wide as fits, and at most 28rem high.
      style={{ aspectRatio: `${width} / ${height}`, width: `min(100%, calc(28rem * ${width} / ${height}))` }}
    >
      <video
        ref={videoRef}
        src={src}
        playsInline
        muted={muted}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onSeeked={(event) => setTime(event.currentTarget.currentTime)}
        className="size-full cursor-pointer object-contain"
      />

      {shown && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play"
          className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 cursor-pointer place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
        >
          <Play className="size-7 translate-x-0.5 fill-current" />
        </button>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pt-10 pb-1.5 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 ${shown ? "opacity-100" : "opacity-0"}`}
      >
        <div className="relative mx-1 h-4">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/30">
            <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
          </div>
          <div className="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-white shadow" style={{ left: `${progress}%` }} />
          <input
            type="range"
            aria-label="Seek"
            min={0}
            max={duration || 0}
            step="any"
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="flex items-center gap-1 text-white">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={iconButton}>
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
          </button>
          <span className="text-xs tabular-nums">
            {clock(time)} / {clock(duration)}
          </span>
          <span className="flex-1" />
          <button type="button" onClick={() => setMuted(!muted)} aria-label={muted ? "Turn sound on" : "Mute"} className={iconButton}>
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <button type="button" onClick={fullScreen} aria-label="Full screen" className={iconButton}>
            <Maximize className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
