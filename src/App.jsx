import "./App.css";

import React, { useState } from "react";
import { Grid, Typography, Paper, Box } from "@mui/material";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import { getStoredUser } from "./lib/fetchModelData";

function AppContent() {
  const [loggedInUser, setLoggedInUser] = useState(() => getStoredUser());
  const [advancedFeatures, setAdvancedFeatures] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigate = useNavigate();

  const handleLoginSuccess = (user) => {
    setLoggedInUser(user);
    setRefreshTrigger((prev) => prev + 1);
    navigate(`/users/${user._id}`);
  };

  const handleLogout = () => {
    setLoggedInUser(null);
  };

  const handleDataChanged = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div>
      <TopBar
        loggedInUser={loggedInUser}
        onLogout={handleLogout}
        onPhotoUploaded={handleDataChanged}
        advancedFeatures={advancedFeatures}
        onAdvancedFeaturesChange={setAdvancedFeatures}
      />
      <Box sx={{ pt: 9, px: 2, pb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Paper elevation={1} className="main-grid-item">
              <UserList
                loggedInUser={loggedInUser}
                refreshTrigger={refreshTrigger}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={9}>
            <Paper elevation={1} className="main-grid-item">
              {!loggedInUser ? (
                <Routes>
                  <Route
                    path="/login-register"
                    element={<LoginRegister onLoginSuccess={handleLoginSuccess} />}
                  />
                  <Route
                    path="*"
                    element={<Navigate to="/login-register" replace />}
                  />
                </Routes>
              ) : (
                <Routes>
                  <Route path="/users/:userId" element={<UserDetail />} />
                  <Route
                    path="/photos/:userId/:photoId"
                    element={
                      <UserPhotos
                        advancedFeatures={advancedFeatures}
                        refreshTrigger={refreshTrigger}
                        onDataChanged={handleDataChanged}
                      />
                    }
                  />
                  <Route
                    path="/photos/:userId"
                    element={
                      <UserPhotos
                        advancedFeatures={advancedFeatures}
                        refreshTrigger={refreshTrigger}
                        onDataChanged={handleDataChanged}
                      />
                    }
                  />
                  <Route path="/comments/:userId" element={<UserComments />} />
                  <Route
                    path="/users"
                    element={
                      <Box sx={{ p: 3 }}>
                        <Typography variant="h6" color="text.secondary">
                          Please select a user from the left to view details.
                        </Typography>
                      </Box>
                    }
                  />
                  <Route
                    path="/login-register"
                    element={<Navigate to={`/users/${loggedInUser._id}`} replace />}
                  />
                  <Route
                    path="/"
                    element={<Navigate to={`/users/${loggedInUser._id}`} replace />}
                  />
                  <Route
                    path="*"
                    element={<Navigate to={`/users/${loggedInUser._id}`} replace />}
                  />
                </Routes>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </div>
  );
}

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
