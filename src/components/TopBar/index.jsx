import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  FormControlLabel,
  Checkbox,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import fetchModel, {
  postModel,
  uploadPhoto,
  clearAuthSession,
} from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({
  loggedInUser,
  onLogout,
  onPhotoUploaded,
  advancedFeatures,
  onAdvancedFeaturesChange,
  studentName = "Phan Đức Huy - B23DCAT133",
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [contextText, setContextText] = useState("");

  // Upload Photo dialog state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loggedInUser) {
      setContextText("Please Login");
      return;
    }

    const pathname = location.pathname;
    if (pathname.startsWith("/users/")) {
      const userId = pathname.replace("/users/", "").split("/")[0];
      if (userId) {
        fetchModel(`/user/${userId}`)
          .then((response) => {
            if (response && response.data) {
              setContextText(`${response.data.first_name} ${response.data.last_name}`);
            }
          })
          .catch(() => {
            setContextText("User Details");
          });
      } else {
        setContextText("User List");
      }
    } else if (pathname.startsWith("/photos/")) {
      const parts = pathname.replace("/photos/", "").split("/");
      const userId = parts[0];
      if (userId) {
        fetchModel(`/user/${userId}`)
          .then((response) => {
            if (response && response.data) {
              setContextText(`Photos of ${response.data.first_name} ${response.data.last_name}`);
            }
          })
          .catch(() => {
            setContextText("User Photos");
          });
      } else {
        setContextText("User Photos");
      }
    } else if (pathname.startsWith("/comments/")) {
      const parts = pathname.replace("/comments/", "").split("/");
      const userId = parts[0];
      if (userId) {
        fetchModel(`/user/${userId}`)
          .then((response) => {
            if (response && response.data) {
              setContextText(`Comments of ${response.data.first_name} ${response.data.last_name}`);
            }
          })
          .catch(() => {
            setContextText("User Comments");
          });
      } else {
        setContextText("User Comments");
      }
    } else if (pathname === "/users") {
      setContextText("User List");
    } else {
      setContextText("Photo Sharing App");
    }
  }, [location.pathname, loggedInUser]);

  const handleLogout = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch {
      // Clear local session even if server token already expired
    } finally {
      clearAuthSession();
      if (onLogout) {
        onLogout();
      }
      navigate("/login-register");
    }
  };

  const handleOpenUpload = () => {
    setSelectedFile(null);
    setUploadError("");
    setUploadOpen(true);
  };

  const handleCloseUpload = () => {
    if (!uploading) {
      setUploadOpen(false);
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setUploadError("Please choose an image file first.");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      await uploadPhoto(selectedFile);
      setUploadOpen(false);
      setSelectedFile(null);
      if (onPhotoUploaded) {
        onPhotoUploaded();
      }
      if (loggedInUser) {
        navigate(`/photos/${loggedInUser._id}`);
      }
    } catch (err) {
      setUploadError(err.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="fixed">
        <Toolbar className="topbar-toolbar">
          <Box className="topbar-left" sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              {studentName}
            </Typography>
            {loggedInUser ? (
              <Typography variant="subtitle1" component="div" sx={{ opacity: 0.95 }}>
                Hi {loggedInUser.first_name}
              </Typography>
            ) : (
              <Typography variant="subtitle1" component="div" sx={{ opacity: 0.95 }}>
                Please Login
              </Typography>
            )}
          </Box>

          <Box className="topbar-right" sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {loggedInUser && (
              <>
                {onAdvancedFeaturesChange && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(advancedFeatures)}
                        onChange={(e) => onAdvancedFeaturesChange(e.target.checked)}
                        color="default"
                        sx={{ color: "white", "&.Mui-checked": { color: "white" } }}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ color: "white" }}>
                        Enable Advanced Features
                      </Typography>
                    }
                  />
                )}
                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  onClick={handleOpenUpload}
                >
                  Add Photo
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleLogout}
                  sx={{ color: "white", borderColor: "rgba(255,255,255,0.7)" }}
                >
                  Logout
                </Button>
              </>
            )}

            <Typography variant="h6" component="div" sx={{ ml: 1 }}>
              {contextText}
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Dialog open={uploadOpen} onClose={handleCloseUpload} fullWidth maxWidth="xs">
        <DialogTitle>Upload New Photo</DialogTitle>
        <DialogContent>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}
          <Box sx={{ mt: 1 }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                setSelectedFile(e.target.files && e.target.files[0] ? e.target.files[0] : null);
                setUploadError("");
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUpload} disabled={uploading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUploadSubmit}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
