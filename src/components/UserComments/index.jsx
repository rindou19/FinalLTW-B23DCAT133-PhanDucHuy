import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Box,
  Divider,
  CircularProgress,
  Grid,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel, { getPhotoUrl } from "../../lib/fetchModelData";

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

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetchModel(`/user/${userId}`)
      .then((res) => {
        if (res && res.data) {
          setUserName(`${res.data.first_name} ${res.data.last_name}`);
        }
      })
      .catch(() => {});

    fetchModel(`/api/photo/commentsOfUser/${userId}`)
      .then((res) => {
        if (res && res.data) {
          setComments(res.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching user comments:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [userId]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (comments.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="text.secondary">
          No comments authored by {userName || "this user"} yet.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 850, margin: "0 auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Comments authored by {userName}
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Grid container spacing={2}>
        {comments.map((item) => (
          <Grid item xs={12} key={item._id}>
            <Card
              elevation={2}
              sx={{
                transition: "transform 0.15s ease-in-out, box-shadow 0.15s",
                "&:hover": { transform: "translateY(-2px)", boxShadow: 4 },
              }}
            >
              <CardActionArea
                onClick={() => {
                  const targetOwnerId = item.photo_owner_id || userId;
                  navigate(`/photos/${targetOwnerId}/${item.photo_id}`);
                }}
                sx={{ display: "flex", p: 2, alignItems: "center" }}
              >
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    flexShrink: 0,
                    mr: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "grey.100",
                    borderRadius: 1,
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={getPhotoUrl(item.file_name)}
                    alt={item.file_name}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "cover",
                    }}
                  />
                </Box>
                <CardContent sx={{ flex: "1 1 auto", p: 0 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    sx={{ mb: 0.5 }}
                  >
                    {formatDate(item.date_time)}
                  </Typography>
                  <Typography variant="body1" sx={{ color: "text.primary" }}>
                    "{item.comment}"
                  </Typography>
                  <Typography
                    variant="caption"
                    color="primary"
                    sx={{ mt: 1, display: "inline-block" }}
                  >
                    Click to view full photo and comments &rarr;
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default UserComments;
