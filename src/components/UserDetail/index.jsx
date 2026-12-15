import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Divider,
  CircularProgress,
  Grid,
} from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchModel(`/user/${userId}`)
      .then((response) => {
        if (response && response.data) {
          setUser(response.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching user detail:", error);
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

  if (!user) {
    return (
      <Typography variant="h6" color="error">
        User not found.
      </Typography>
    );
  }

  return (
    <Card elevation={2} sx={{ maxWidth: 700, margin: "0 auto", mt: 2 }}>
      <CardContent>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          {user.first_name} {user.last_name}
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Occupation
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {user.occupation || "N/A"}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Location
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {user.location || "N/A"}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Description
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontStyle: "italic", color: "text.primary", mt: 0.5 }}
            >
              "{user.description || "No description provided."}"
            </Typography>
          </Grid>
        </Grid>
      </CardContent>

      <Divider />

      <CardActions sx={{ p: 2, justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          color="primary"
          component={Link}
          to={`/photos/${user._id}`}
        >
          View Photos
        </Button>
      </CardActions>
    </Card>
  );
}

export default UserDetail;
