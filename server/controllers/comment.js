import comment from "../Modals/comment.js";
import mongoose from "mongoose";

// =========================
// Abusive Words List
// =========================
const abusiveWords = [
  "idiot",
  "stupid",
  "hate",
  "fool",
  "moron",
  "ugly",
  "badword",
];

// =========================
// POST COMMENT
// =========================
export const postcomment = async (req, res) => {
  try {
    const commentdata = req.body;

    const text = commentdata.commentbody.toLowerCase().trim();

    // Abusive Word Filter
    if (abusiveWords.some((word) => text.includes(word))) {
      return res.status(400).json({
        success: false,
        message: "Abusive words are not allowed.",
      });
    }

 // Spam Filter
if (/(.)\1{5,}/.test(text)) {
  return res.status(400).json({
    success: false,
    message: "Spam comment detected.",
  });
}

// Special Character Spam
if (/^[!@#$%^&*()_+=\-{}[\]|:;"'<>,.?/~`]+$/.test(text)) {
  return res.status(400).json({
    success: false,
    message: "Special character comments are not allowed.",
  });
}

    const newComment = new comment(commentdata);

    await newComment.save();

    return res.status(200).json({
      comment: true,
      data: newComment,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// GET ALL COMMENTS
// =========================
export const getallcomment = async (req, res) => {
  const { videoid } = req.params;

  try {
    const commentvideo = await comment
      .find({
        videoid: videoid,
      })
      .sort({
        createdAt: -1,
      });

    return res.status(200).json(commentvideo);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// DELETE COMMENT
// =========================
export const deletecomment = async (req, res) => {
  const { id: _id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("Comment unavailable");
  }

  try {
    await comment.findByIdAndDelete(_id);

    return res.status(200).json({
      comment: true,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// EDIT COMMENT
// =========================
export const editcomment = async (req, res) => {
  const { id: _id } = req.params;

  const { commentbody } = req.body;

  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("Comment unavailable");
  }

  try {
    const updatecomment = await comment.findByIdAndUpdate(
      _id,
      {
        $set: {
          commentbody: commentbody,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json(updatecomment);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// LIKE COMMENT
// =========================
export const likeComment = async (req, res) => {
  try {
    const updatedComment = await comment.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          likes: 1,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json(updatedComment);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// DISLIKE COMMENT
// =========================
export const dislikeComment = async (req, res) => {
  try {
    const updatedComment = await comment.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          dislikes: 1,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json(updatedComment);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// REPORT COMMENT
// =========================
export const reportComment = async (req, res) => {
  try {
    const updatedComment = await comment.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          reports: 1,
        },
        $set: {
          status: "under_review",
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Comment reported successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// =========================
// TRANSLATE COMMENT (Demo)
// =========================
export const translateComment = async (req, res) => {
  try {
    const { text, language } = req.body;

    return res.status(200).json({
      translatedText: `[${language}] ${text}`,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Translation failed",
    });
  }
};
