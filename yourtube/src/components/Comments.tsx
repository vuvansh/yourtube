import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { formatDistanceToNow } from "date-fns";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
interface Comment {
  _id: string;
  videoid: string;
  userid: string;
  commentbody: string;
  usercommented: string;
  commentedon: string;

  likes: number;
  dislikes: number;
  reports: number;

  status: string;

  language?: string;
  location?: string;
  showLocation?: boolean;
}
const Comments = ({ videoId }: any) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [language, setLanguage] = useState("English");
  const [showLocation, setShowLocation] = useState(false);
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const fetchedComments = [
    {
      _id: "1",
      videoid: videoId,
      userid: "1",
      commentbody: "Great video! Really enjoyed watching this.",
      usercommented: "John Doe",
      commentedon: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      _id: "2",
      videoid: videoId,
      userid: "2",
      commentbody: "Thanks for sharing this amazing content!",
      usercommented: "Jane Smith",
      commentedon: new Date(Date.now() - 7200000).toISOString(),
    },
  ];
  useEffect(() => {
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    try {
      const res = await axiosInstance.get(`/comment/${videoId}`);
      setComments(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return <div>Loading history...</div>;
  }
  const handleSubmitComment = async () => {
if (!user || !newComment.trim()) return;

// Spam Filter
if (/(.)\1{5,}/.test(newComment)) {
  alert("Spam comment detected");
  return;
}

// Special Characters
if (/^[!@#$%^&*()_+=\-{}[\]|:;"'<>,.?/~`]+$/.test(newComment)) {
  alert("Special character comments are not allowed.");
  return;
}
    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/comment/postcomment", {
  videoid: videoId,
  userid: user._id,
  commentbody: newComment,
  usercommented: user.name,

  language,

  location,

  showLocation,
});
      if (res.data.comment) {
       const newCommentObj: Comment = {
  _id: Date.now().toString(),
  videoid: videoId,
  userid: user._id,
  commentbody: newComment,
  usercommented: user.name || "Anonymous",
  commentedon: new Date().toISOString(),

  likes: 0,
  dislikes: 0,
  reports: 0,

  status: "active",

  language,

  location,

  showLocation,
};
        setComments([newCommentObj, ...comments]);
      }
      setNewComment("");
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditText(comment.commentbody);
  };

  const handleUpdateComment = async () => {
    if (!editText.trim()) return;
    try {
      const res = await axiosInstance.post(
        `/comment/editcomment/${editingCommentId}`,
        { commentbody: editText }
      );
      if (res.data) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === editingCommentId ? { ...c, commentbody: editText } : c
          )
        );
        setEditingCommentId(null);
        setEditText("");
      }
    } catch (error) {
      console.log(error);
    }
  };

const handleLike = async (id: string) => {
  try {
    const res = await axiosInstance.patch(`/comment/like/${id}`);

    setComments((prev) =>
      prev.map((item) => (item._id === id ? res.data : item))
    );
  } catch (error) {
    console.log(error);
  }
};

const handleDislike = async (id: string) => {
  try {
    const res = await axiosInstance.patch(`/comment/dislike/${id}`);

    setComments((prev) =>
      prev.map((item) => (item._id === id ? res.data : item))
    );
  } catch (error) {
    console.log(error);
  }
};

const handleReport = async (id: string) => {
  try {
    const res = await axiosInstance.patch(`/comment/report/${id}`);

    setComments((prev) =>
      prev.map((item) =>
        item._id === id ? res.data.comment : item
      )
    );

    alert("Comment reported successfully.");
  } catch (error) {
    console.log(error);
  }
};

const handleTranslate = async (text: string) => {
  try {
    const res = await axiosInstance.post("/comment/translate", {
      text,
      language,
    });

    alert(res.data.translatedText);
  } catch (error) {
    console.log(error);
  }
};
const handleDelete = async (id: string) => {
  try {
    const res = await axiosInstance.delete(`/comment/deletecomment/${id}`);

    if (res.data.comment) {
      setComments((prev) => prev.filter((c) => c._id !== id));
    }
  } catch (error) {
    console.log(error);
  }
};
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{comments.length} Comments</h2>

      {user && (
        <div className="flex gap-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback>{user.name?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <select
  value={language}
  onChange={(e) => setLanguage(e.target.value)}
  className="border rounded px-2 py-1 mb-2"
>
  <option value="English">English</option>
  <option value="Hindi">Hindi</option>
  <option value="French">French</option>
  <option value="Spanish">Spanish</option>
  <option value="German">German</option>
</select>

<Textarea
  placeholder="Add a comment..."
  value={newComment}
  onChange={(e: any) => setNewComment(e.target.value)}
  className="min-h-[80px] resize-none border-0 border-b-2 rounded-none focus-visible:ring-0"
/>
<input
  type="text"
  placeholder="Location (Optional)"
  value={location}
  onChange={(e) => setLocation(e.target.value)}
  className="border rounded p-2 w-full mt-2"
/>

<div className="flex items-center gap-2 mt-2">
  <input
    type="checkbox"
    checked={showLocation}
    onChange={(e) => setShowLocation(e.target.checked)}
  />
  <span className="text-sm">
    Show my location publicly
  </span>
</div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="ghost"
                onClick={() => setNewComment("")}
                disabled={!newComment.trim()}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || isSubmitting}
              >
                Comment
              </Button>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-4">
              <Avatar className="w-10 h-10">
                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                <AvatarFallback>{comment.usercommented[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">
                    {comment.usercommented}
                  </span>
                  <div className="text-xs text-muted-foreground">

  <span>
    {formatDistanceToNow(new Date(comment.commentedon))} ago
  </span>

  {comment.showLocation && (
    <span className="ml-2">
      📍 {comment.location}
    </span>
  )}

</div>
                </div>

                {editingCommentId === comment._id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />
                   
                    <div className="flex gap-2 justify-end">
                      <Button
                        onClick={handleUpdateComment}
                        disabled={!editText.trim()}
                      >
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditText("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>

  <p className="text-sm">

    {comment.commentbody}

  </p>
  <div className="flex gap-5 mt-2 text-sm">

<button
onClick={() => handleLike(comment._id)}
className="hover:text-blue-600"
>
👍 {comment.likes || 0}
</button>

<button
onClick={() => handleDislike(comment._id)}
className="hover:text-red-600"
>
👎 {comment.dislikes || 0}
</button>

<button
onClick={() => handleTranslate(comment.commentbody)}
className="hover:text-green-600"
>
🌍 Translate
</button>

<button
onClick={() => handleReport(comment._id)}
className="hover:text-orange-600"
>
🚩 Report
</button>

</div>

  {comment.status === "under_review" && (

    <p className="text-red-500 text-xs mt-1">

      🚩 Under Review

    </p>

  )}

</div>
                    {comment.userid === user?._id && (
                      <div className="flex gap-2 mt-2 text-sm text-muted-foreground">
                        <button onClick={() => handleEdit(comment)}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(comment._id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};


export default Comments;

