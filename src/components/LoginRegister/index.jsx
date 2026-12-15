import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Grid,
  Divider,
} from "@mui/material";
import { postModel, setAuthSession } from "../../lib/fetchModelData";

function LoginRegister({ onLoginSuccess }) {
  // Login state
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [regForm, setRegForm] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginName.trim()) {
      setLoginError("Please enter your login name.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await postModel("/admin/login", {
        login_name: loginName.trim(),
        password: loginPassword,
      });
      const userData = res.data;
      setAuthSession(
        {
          _id: userData._id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          login_name: userData.login_name,
        },
        userData.token
      );
      if (onLoginSuccess) {
        onLoginSuccess(userData);
      }
    } catch (err) {
      setLoginError(err.message || "Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegChange = (field) => (e) => {
    setRegForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (!regForm.login_name.trim()) {
      setRegError("Login name cannot be empty.");
      return;
    }
    if (!regForm.first_name.trim()) {
      setRegError("First name cannot be empty.");
      return;
    }
    if (!regForm.last_name.trim()) {
      setRegError("Last name cannot be empty.");
      return;
    }
    if (!regForm.password) {
      setRegError("Password cannot be empty.");
      return;
    }
    if (regForm.password !== regForm.confirm_password) {
      setRegError("Passwords do not match. Please re-enter both password fields.");
      return;
    }

    setRegLoading(true);
    try {
      await postModel("/user", {
        login_name: regForm.login_name.trim(),
        password: regForm.password,
        first_name: regForm.first_name.trim(),
        last_name: regForm.last_name.trim(),
        location: regForm.location.trim(),
        description: regForm.description.trim(),
        occupation: regForm.occupation.trim(),
      });

      setRegSuccess(
        `Registration successful for "${regForm.login_name.trim()}"! You can now log in.`
      );
      setRegForm({
        login_name: "",
        password: "",
        confirm_password: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });
    } catch (err) {
      setRegError(err.message || "Registration failed.");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 960, margin: "0 auto", p: 2 }}>
      <Grid container spacing={3}>
        {/* Login Section */}
        <Grid item xs={12} md={5}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                Login
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Demo accounts: took, kenobi, ludgate, malcolm, ripley, ousterhout (password: weak)
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {loginError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {loginError}
                </Alert>
              )}

              <Box component="form" onSubmit={handleLoginSubmit} noValidate>
                <TextField
                  label="Login Name"
                  fullWidth
                  required
                  margin="normal"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                />
                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  required
                  margin="normal"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loginLoading}
                  sx={{ mt: 2 }}
                >
                  {loginLoading ? "Logging in..." : "Login"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Register Section */}
        <Grid item xs={12} md={7}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                Register New Account
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Create a new user account to browse, comment, and upload photos.
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {regError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {regError}
                </Alert>
              )}
              {regSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {regSuccess}
                </Alert>
              )}

              <Box component="form" onSubmit={handleRegisterSubmit} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      label="Login Name"
                      fullWidth
                      required
                      size="small"
                      value={regForm.login_name}
                      onChange={handleRegChange("login_name")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Password"
                      type="password"
                      fullWidth
                      required
                      size="small"
                      value={regForm.password}
                      onChange={handleRegChange("password")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Confirm Password"
                      type="password"
                      fullWidth
                      required
                      size="small"
                      value={regForm.confirm_password}
                      onChange={handleRegChange("confirm_password")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="First Name"
                      fullWidth
                      required
                      size="small"
                      value={regForm.first_name}
                      onChange={handleRegChange("first_name")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Last Name"
                      fullWidth
                      required
                      size="small"
                      value={regForm.last_name}
                      onChange={handleRegChange("last_name")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Location"
                      fullWidth
                      size="small"
                      value={regForm.location}
                      onChange={handleRegChange("location")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Occupation"
                      fullWidth
                      size="small"
                      value={regForm.occupation}
                      onChange={handleRegChange("occupation")}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Description"
                      fullWidth
                      multiline
                      rows={2}
                      size="small"
                      value={regForm.description}
                      onChange={handleRegChange("description")}
                    />
                  </Grid>
                </Grid>

                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  fullWidth
                  disabled={regLoading}
                  sx={{ mt: 2 }}
                >
                  {regLoading ? "Registering..." : "Register Me"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default LoginRegister;
