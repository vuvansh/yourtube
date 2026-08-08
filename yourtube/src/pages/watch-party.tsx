import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { io } from "socket.io-client";
import PartyPlayer from "@/components/PartyPlayer";
import axiosInstance from "@/lib/axiosinstance";

const socket = io("http://localhost:5000", {
  transports: ["websocket"],
});

export default function WatchParty() {
  const router = useRouter();

  const { room, video } = router.query;

  const [roomId, setRoomId] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [participants, setParticipants] = useState(1);

  const [videoData, setVideoData] = useState<any>(null);
  const [username] = useState("Guest");

  const [copied, setCopied] = useState(false);

  const [isMuted, setIsMuted] = useState(false);

  const [cameraOn, setCameraOn] = useState(true);

  useEffect(() => {
    if (!room) return;

    socket.emit("join-room", {
  roomId: room,
  username,
});

    socket.on("participant-count", (data) => {
      setParticipants(data.count);
    });

    socket.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("sync-video", (data) => {
      console.log("Video Sync :", data);
    });

    return () => {
      socket.off("participant-count");
      socket.off("receive-message");
      socket.off("sync-video");
    };
  }, [room]);

  useEffect(() => {
    if (!video) return;

    const fetchVideo = async () => {
      try {
        const res = await axiosInstance.get("/video/getall");

        const selected = res.data.find(
          (v: any) => v._id === video
        );

        setVideoData(selected);
      } catch (err) {
        console.log(err);
      }
    };

    fetchVideo();
  }, [video]);

  const createRoom = () => {
    const id = Math.random()
      .toString(36)
      .substring(2, 8);

    router.push(
      `/watch-party?room=${id}&video=${video}`
    );
  };

  const joinRoom = () => {
    if (!roomId) {
      alert("Enter Room ID");
      return;
    }

    router.push(
      `/watch-party?room=${roomId}&video=${video}`
    );
  };

  const sendMessage = () => {
    if (!message || !room) return;

    socket.emit("chat-message", {
      roomId: room,
      user: "User",
      message,
    });

    setMessage("");
  };
  const leaveRoom = () => {
  socket.disconnect();

  router.push("/");
};

  const copyRoomId = async () => {
    if (!room) return;

    await navigator.clipboard.writeText(
      room.toString()
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">

        <div className="bg-zinc-900 p-8 rounded-xl w-[420px]">

          <h1 className="text-3xl font-bold text-center mb-8">
            🎉 Watch Party
          </h1>

          <button
            onClick={createRoom}
            className="w-full bg-red-600 rounded p-3 mb-5"
          >
            Create Room
          </button>

          <input
            className="w-full p-3 rounded text-black"
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) =>
              setRoomId(e.target.value)
            }
          />

          <button
            onClick={joinRoom}
            className="w-full bg-blue-600 rounded p-3 mt-5"
          >
            Join Room
          </button>

        </div>

      </div>
    );
  }
    return (
    <div className="min-h-screen bg-black text-white p-6">

      <h1 className="text-3xl font-bold">
        🎉 Watch Party
      </h1>

      <div className="flex items-center gap-3 mt-3">

        <p>
          Room ID :
          <b className="ml-2">{room}</b>
        </p>

        <button
          onClick={copyRoomId}
          className="bg-green-600 px-3 py-1 rounded"
        >
          {copied ? "Copied!" : "Copy"}
        </button>

      </div>

      <p className="mt-3">
        Participants : {participants}
      </p>

      {videoData && room && (
  <div className="mt-6">

    <PartyPlayer
      roomId={room.toString()}
      video={videoData}
    />

  </div>
)}

      <div className="mt-6 bg-zinc-900 rounded-xl p-5">

        <h2 className="font-bold mb-4">
          Live Chat
        </h2>

        <div className="h-64 overflow-y-auto border rounded p-3">

          {messages.map((msg: any, index) => (
            <p key={index}>
              <b>{msg.user}</b> : {msg.message}
            </p>
          ))}

        </div>

        <div className="flex gap-3 mt-4">

          <input
            className="flex-1 p-3 rounded text-black"
            placeholder="Type message..."
            value={message}
            onChange={(e) =>
              setMessage(e.target.value)
            }
          />

          <button
            onClick={sendMessage}
            className="bg-red-600 px-6 rounded"
          >
            Send
          </button>

        </div>

      </div>

      <div className="flex flex-wrap gap-3 mt-8">

        <button
          onClick={() =>
            setIsMuted(!isMuted)
          }
          className="bg-gray-700 px-5 py-3 rounded"
        >
          {isMuted ? "🔇 Unmute" : "🎤 Mute"}
        </button>

        <button
          onClick={() =>
            setCameraOn(!cameraOn)
          }
          className="bg-gray-700 px-5 py-3 rounded"
        >
          {cameraOn
            ? "📷 Camera On"
            : "🚫 Camera Off"}
        </button>

        <button
          className="bg-blue-600 px-5 py-3 rounded"
        >
          🖥 Screen Share
        </button>

        <button
          onClick={leaveRoom}
          className="bg-red-600 px-5 py-3 rounded"
        >
          Leave Room
        </button>

      </div>

    </div>
  );
}