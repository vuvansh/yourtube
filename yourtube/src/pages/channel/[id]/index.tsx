import ChannelHeader from "@/components/ChannelHeader";
import Channeltabs from "@/components/Channeltabs";
import ChannelVideos from "@/components/ChannelVideos";
import VideoUploader from "@/components/VideoUploader";
import { useUser } from "@/lib/AuthContext";
import { notFound } from "next/navigation";
import { useRouter } from "next/router";
import React from "react";
import axios from "axios";
import { useEffect, useState } from "react";

const index = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useUser();
  const [downloads, setDownloads] = useState<any[]>([]);

useEffect(() => {
  if (!user?._id) return;

  const fetchDownloads = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/downloads/${user._id}`
      );

      setDownloads(res.data.downloads || []);
    } catch (err) {
      console.log(err);
    }
  };

  fetchDownloads();
}, [user]);
  // const user: any = {
  //   id: "1",
  //   name: "John Doe",
  //   email: "john@example.com",
  //   image: "https://github.com/shadcn.png?height=32&width=32",
  // };
  try {
    let channel = user;
   
    const videos = [
      {
        _id: "1",
        videotitle: "Amazing Nature Documentary",
        filename: "nature-doc.mp4",
        filetype: "video/mp4",
        filepath: "/videos/nature-doc.mp4",
        filesize: "500MB",
        videochanel: "Nature Channel",
        Like: 1250,
        views: 45000,
        uploader: "nature_lover",
        createdAt: new Date().toISOString(),
      },
      {
        _id: "2",
        videotitle: "Cooking Tutorial: Perfect Pasta",
        filename: "pasta-tutorial.mp4",
        filetype: "video/mp4",
        filepath: "/videos/pasta-tutorial.mp4",
        filesize: "300MB",
        videochanel: "Chef's Kitchen",
        Like: 890,
        views: 23000,
        uploader: "chef_master",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
    return (
      <div className="flex-1 min-h-screen bg-background">
        <div className="max-w-full mx-auto">
          <ChannelHeader channel={channel} user={user} />
          <Channeltabs />
          <div className="px-4 pb-8">
            <VideoUploader channelId={id} channelName={channel?.channelname} />
          </div>
          <div className="px-4 pb-8">
            <ChannelVideos videos={videos} />
            <div className="mt-10">
  <h2 className="text-2xl font-bold mb-4">
    Download History
  </h2>

  {downloads.length === 0 ? (
    <p>No Downloads Yet</p>
  ) : (
    downloads.map((item: any) => (
      <div
        key={item._id}
        className="border rounded-lg p-4 mb-3 bg-zinc-900"
      >
        <h3 className="font-semibold">
          {item.videoTitle}
        </h3>

        <p>
          Plan :
          <b>{item.userPlan}</b>
        </p>

        <p>
          Downloaded :
          {new Date(item.downloadDate).toLocaleString()}
        </p>
      </div>
    ))
  )}
</div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error fetching channel data:", error);
   
  }
};

export default index;
