import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Box,
  Divider,
  CircularProgress,
  Button,
  Stack,
  Paper,
  TextField,
  Alert,
} from "@mui/material";
import { useParams, Link, useNavigate } from "react-router-dom";
import fetchModel, { postModel, getPhotoUrl } from "../../lib/fetchModelData";
import "./styles.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PhotoItem({ photo, onCommentAdded }) {
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentError("");

    if (!commentText.trim()) {
      setCommentError("Please enter a comment before posting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await postModel(`/commentsOfPhoto/${photo._id}`, {
        comment: commentText.trim(),
      });
      setCommentText("");
      if (onCommentAdded && res.data) {
        onCommentAdded(photo._id, res.data);
      }
    } catch (err) {
      setCommentError(err.message || "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card elevation={2} sx={{ mb: 4, overflow: "hidden" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          bgcolor: "grey.100",
          p: 2,
        }}
      >
        <img
          src={getPhotoUrl(photo.file_name)}
          alt={photo.file_name}
          style={{
            maxHeight: "500px",
            maxWidth: "100%",
            objectFit: "contain",
            borderRadius: "4px",
          }}
        />
      </Box>

      <CardContent>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
          Created: {formatDate(photo.date_time)}
        </Typography>

        <Typography variant="h6" sx={{ fontSize: "1.1rem", fontWeight: 600, mb: 1 }}>
          Comments ({photo.comments ? photo.comments.length : 0})
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {photo.comments && photo.comments.length > 0 ? (
          photo.comments.map((comment) => (
            <Paper
              key={comment._id}
              variant="outlined"
              sx={{ p: 1.5, mb: 1.5, bgcolor: "background.paper" }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 0.5,
                }}
              >
                {comment.user ? (
                  <Link
                    to={`/users/${comment.user._id}`}
                    style={{
                      textDecoration: "none",
                      fontWeight: 600,
                      color: "#1976d2",
                    }}
                  >
                    {comment.user.first_name} {comment.user.last_name}
                  </Link>
                ) : (
                  <Typography variant="subtitle2">Unknown User</Typography>
                )}
                <Typography variant="caption" color="text.secondary">
                  {formatDate(comment.date_time)}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: "text.primary" }}>
                {comment.comment}
              </Typography>
            </Paper>
          ))
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic", mb: 2 }}>
            No comments yet.
          </Typography>
        )}

        {/* Problem 2: Add Comment Form */}
        <Box
          component="form"
          onSubmit={handleAddComment}
          sx={{ mt: 2, display: "flex", gap: 1, alignItems: "flex-start" }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Write a comment on this photo..."
            value={commentText}
            onChange={(e) => {
              setCommentText(e.target.value);
              if (commentError) setCommentError("");
            }}
            disabled={submitting}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            sx={{ whiteSpace: "nowrap", height: 40 }}
          >
            {submitting ? "Posting..." : "Add Comment"}
          </Button>
        </Box>
        {commentError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {commentError}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function UserPhotos({ advancedFeatures, refreshTrigger, onDataChanged }) {
  const { userId, photoId } = useParams();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchModel(`/photosOfUser/${userId}`)
      .then((response) => {
        if (response && response.data) {
          setPhotos(response.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching photos of user:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [userId, refreshTrigger]);

  useEffect(() => {
    if (advancedFeatures && photos.length > 0 && !photoId) {
      navigate(`/photos/${userId}/${photos[0]._id}`, { replace: true });
    }
  }, [advancedFeatures, photos, photoId, userId, navigate]);

  const handleCommentAdded = (targetPhotoId, newComment) => {
    setPhotos((prevPhotos) =>
      prevPhotos.map((p) =>
        p._id === targetPhotoId
          ? { ...p, comments: [...(p.comments || []), newComment] }
          : p
      )
    );
    if (onDataChanged) {
      onDataChanged();
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (photos.length === 0) {
    return (
      <Typography variant="h6" color="text.secondary" sx={{ p: 2 }}>
        No photos found for this user.
      </Typography>
    );
  }

  if (advancedFeatures) {
    let currentIndex = 0;
    if (photoId) {
      const foundIndex = photos.findIndex((p) => p._id === photoId);
      if (foundIndex !== -1) {
        currentIndex = foundIndex;
      }
    }

    const currentPhoto = photos[currentIndex];
    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex < photos.length - 1;

    const handlePrev = () => {
      if (hasPrev) {
        navigate(`/photos/${userId}/${photos[currentIndex - 1]._id}`);
      }
    };

    const handleNext = () => {
      if (hasNext) {
        navigate(`/photos/${userId}/${photos[currentIndex + 1]._id}`);
      }
    };

    return (
      <Box sx={{ maxWidth: 850, margin: "0 auto" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Button variant="outlined" onClick={handlePrev} disabled={!hasPrev}>
            Previous
          </Button>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Photo {currentIndex + 1} of {photos.length}
          </Typography>
          <Button variant="outlined" onClick={handleNext} disabled={!hasNext}>
            Next
          </Button>
        </Stack>

        {currentPhoto && (
          <PhotoItem photo={currentPhoto} onCommentAdded={handleCommentAdded} />
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 850, margin: "0 auto" }}>
      {photos.map((photo) => (
        <PhotoItem
          key={photo._id}
          photo={photo}
          onCommentAdded={handleCommentAdded}
        />
      ))}
    </Box>
  );
}

export default UserPhotos;
