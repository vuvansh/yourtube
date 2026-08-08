"use client";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

interface Props {
  roomId: string;
  video: {
    _id: string;
    filepath: string;
    videotitle: string;
  };
}

export default function PartyPlayer({
  roomId,
  video,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] =
    useState(false);

  const [duration, setDuration] =
    useState(0);

  const [currentTime, setCurrentTime] =
    useState(0);

  const [volume, setVolume] =
    useState(1);

  const syncing = useRef(false);

  useEffect(() => {
    if (!roomId) return;

    socket.emit("join-room", {
      roomId,
      username: "Guest",
    });

    socket.on("sync-state", (state) => {
      if (!videoRef.current) return;

      syncing.current = true;

      videoRef.current.currentTime =
        state.currentTime;

      if (state.isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }

      setTimeout(() => {
        syncing.current = false;
      }, 300);
    });

    socket.on("sync-play", ({ time }) => {
      if (!videoRef.current) return;

      syncing.current = true;

      videoRef.current.currentTime = time;

      videoRef.current.play();

      setTimeout(() => {
        syncing.current = false;
      }, 300);
    });

    socket.on("sync-pause", ({ time }) => {
      if (!videoRef.current) return;

      syncing.current = true;

      videoRef.current.currentTime = time;

      videoRef.current.pause();

      setTimeout(() => {
        syncing.current = false;
      }, 300);
    });

    socket.on("sync-seek", ({ time }) => {
      if (!videoRef.current) return;

      syncing.current = true;

      videoRef.current.currentTime = time;

      setTimeout(() => {
        syncing.current = false;
      }, 300);
    });

    return () => {
      socket.off("sync-state");
      socket.off("sync-play");
      socket.off("sync-pause");
      socket.off("sync-seek");
    };
  }, [roomId]);
    const handlePlay = () => {
    if (!videoRef.current || syncing.current) return;

    socket.emit("video-play", {
      roomId,
      time: videoRef.current.currentTime,
    });

    setIsPlaying(true);
  };

  const handlePause = () => {
    if (!videoRef.current || syncing.current) return;

    socket.emit("video-pause", {
      roomId,
      time: videoRef.current.currentTime,
    });

    setIsPlaying(false);
  };

  const handleSeek = () => {
    if (!videoRef.current || syncing.current) return;

    socket.emit("video-seek", {
      roomId,
      time: videoRef.current.currentTime,
    });
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;

    setCurrentTime(videoRef.current.currentTime);

    socket.emit("time-update", {
      roomId,
      time: videoRef.current.currentTime,
    });
  };

  const changeVolume = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!videoRef.current) return;

    const value = Number(e.target.value);

    videoRef.current.volume = value;

    setVolume(value);
  };

  const fullscreen = () => {
    if (!videoRef.current) return;

    videoRef.current.requestFullscreen();
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);

    const secs = Math.floor(time % 60);

    return `${mins}:${secs
      .toString()
      .padStart(2, "0")}`;
  };
    return (
    <div className="space-y-4">

      <video
        ref={videoRef}
        className="w-full rounded-lg bg-black"
        onLoadedMetadata={() => {
          if (videoRef.current) {
            setDuration(videoRef.current.duration);
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onPlay={handlePlay}
        onPause={handlePause}
        onSeeked={handleSeek}
      >
        <source
          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${video.filepath.replace(
            /\\/g,
            "/"
          )}`}
          type="video/mp4"
        />
      </video>

      <div className="flex flex-wrap items-center gap-3 bg-zinc-900 p-3 rounded">

        <button
          onClick={() => {
            if (!videoRef.current) return;

            if (videoRef.current.paused) {
              videoRef.current.play();
            } else {
              videoRef.current.pause();
            }
          }}
          className="bg-red-600 px-4 py-2 rounded"
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button
          onClick={() => {
            if (!videoRef.current) return;

            videoRef.current.currentTime -= 10;
          }}
          className="bg-gray-700 px-4 py-2 rounded"
        >
          ⏪ 10s
        </button>

        <button
          onClick={() => {
            if (!videoRef.current) return;

            videoRef.current.currentTime += 10;
          }}
          className="bg-gray-700 px-4 py-2 rounded"
        >
          10s ⏩
        </button>

        <button
          onClick={fullscreen}
          className="bg-blue-600 px-4 py-2 rounded"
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

      </div>

    </div>
  );
}