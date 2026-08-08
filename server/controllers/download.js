import download from "../Modals/download.js";
import users from "../Modals/Auth.js";

export const downloadVideo = async (req, res) => {
  try {
    const { userid, videoid, videotitle } = req.body;

    const user = await users.findById(userid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Today's Date
    const today = new Date().toDateString();

    // Reset count if new day
    if (
      !user.lastDownloadDate ||
      new Date(user.lastDownloadDate).toDateString() !== today
    ) {
      user.downloadCount = 0;
    }

    // Download Limits
    let limit = 1;

    switch (user.plan) {
      case "Bronze":
        limit = 5;
        break;

      case "Silver":
        limit = 20;
        break;

      case "Gold":
        limit = 9999;
        break;

      default:
        limit = 1;
    }

    if (user.downloadCount >= limit) {
      return res.status(400).json({
        success: false,
        message: `Daily download limit reached for ${user.plan} plan.`,
      });
    }

    // Save Download History
    const newDownload = new download({
      userid,
      videoid,
      videotitle,
      userplan: user.plan,
    });

    await newDownload.save();

    user.downloadCount += 1;
    user.lastDownloadDate = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Video downloaded successfully.",
      remainingDownloads: limit - user.downloadCount,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// Download History
export const getDownloads = async (req, res) => {
  try {
    const { userid } = req.params;

    const downloads = await download
      .find({ userid })
      .sort({ createdAt: -1 });

    res.status(200).json(downloads);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};