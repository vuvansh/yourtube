import mongoose from "mongoose";
import video from "../Modals/video.js";
export const fixVideoPath = async (req, res) => {
  try {
    const result = await video.updateOne(
      {
        _id: new mongoose.Types.ObjectId("6a1151de881cb89f3f9152ba"),
      },
      {
        $set: {
          filepath:
            "uploads/2026-05-23T07-06-06.258Z-Space Kit - Personal - Microsoft Edge 2024-11-09 13-03-45.mp4",
        },
      }
    );

    res.json({
      success: true,
      result,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

export const uploadvideo = async (req, res) => {
  if (req.file === undefined) {
    return res
      .status(404)
      .json({ message: "plz upload a mp4 video file only" });
  } else {
    try {
      const file = new video({
        videotitle: req.body.videotitle,
        filename: req.file.originalname,
        filepath: req.file.path,
        filetype: req.file.mimetype,
        filesize: req.file.size,
        videochanel: req.body.videochanel,
        uploader: req.body.uploader,
      });
      await file.save();
      return res.status(201).json("file uploaded successfully");
    } catch (error) {
      console.error(" error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  }
};
export const getallvideo = async (req, res) => {
  try {
    const files = await video.find();
    return res.status(200).send(files);
  } catch (error) {
    console.error(" error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
