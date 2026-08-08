"use client";

import { useRef, useState } from "react";

interface VideoPlayerProps {
  video: {
    _id: string;
    videotitle: string;
    filepath: string;
  };
}

export default function VideoPlayer({ video }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTap = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime += 10;
    }
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime -= 10;
    }
  };

  const changeVolume = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!videoRef.current) return;

    const value = Number(e.target.value);

    videoRef.current.volume = value;
    setVolume(value);
  };

  const enterFullscreen = () => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen();
    }
  };

  const handleDoubleTap = (
    e: React.TouchEvent<HTMLDivElement>
  ) => {
    const now = Date.now();

    if (now - lastTap.current < 300) {
      const width = e.currentTarget.clientWidth;
      const x = e.touches[0].clientX;

      if (!videoRef.current) return;

      if (x > width / 2) {
        videoRef.current.currentTime += 10;
      } else {
        videoRef.current.currentTime -= 10;
      }
    }

    lastTap.current = now;
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);

    return `${mins}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="rounded-lg overflow-hidden bg-black">

      <div
        className="relative"
        onTouchStart={handleDoubleTap}
      >
        {loading && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/70">
    <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
  </div>
)}

        <video
          ref={videoRef}
          className="w-full h-full"
          controls={false}
          poster="/placeholder.svg"
          onLoadedMetadata={() => {
            setDuration(videoRef.current?.duration || 0);
            setLoading(false);
          }}
          onTimeUpdate={() =>
            setCurrentTime(
              videoRef.current?.currentTime || 0
            )
          }
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        >
          <source
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${video.filepath.replace(
              /\\/g,
              "/"
            )}`}
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>
      </div>

      <div className="flex flex-wrap items-center gap-3 bg-zinc-900 p-3 text-white">

        <button
          onClick={togglePlay}
          className="px-4 py-2 bg-red-600 rounded"
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button
          onClick={skipBackward}
          className="px-4 py-2 bg-gray-700 rounded"
        >
          ⏪ 10s
        </button>

        <button
          onClick={skipForward}
          className="px-4 py-2 bg-gray-700 rounded"
        >
          10s ⏩
        </button>

        <button
          onClick={enterFullscreen}
          className="px-4 py-2 bg-blue-600 rounded"
        >
          Full Screen
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={changeVolume}
        />

        <span>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <button
          className="px-4 py-2 bg-green-600 rounded"
         onClick={() => {
  window.location.href = "/";
}}
        >
          Next Video →
        </button>

      </div>

    </div>
  );
}