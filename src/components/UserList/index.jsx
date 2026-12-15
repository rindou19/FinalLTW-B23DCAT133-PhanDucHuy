import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
  CircularProgress,
  Chip,
  Tooltip,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList({ loggedInUser, refreshTrigger }) {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loggedInUser) {
      setUsers([]);
      setCounts({});
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchModel("/user/list")
      .then((response) => {
        if (response && response.data) {
          setUsers(response.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching user list:", error);
      })
      .finally(() => {
        setLoading(false);
      });

    fetchModel("/user/counts")
      .then((res) => {
        if (res && res.data) {
          setCounts(res.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching user counts:", error);
      });
  }, [loggedInUser, refreshTrigger]);

  if (!loggedInUser) {
    return (
      <Box sx={{ p: 1 }}>
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
          Users
        </Typography>
        <Divider sx={{ mb: 1.5 }} />
        <Typography variant="body2" color="text.secondary">
          Please login to view the user list.
        </Typography>
      </Box>
    );
  }

  if (loading && users.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
        Users
      </Typography>
      <Divider />
      <List component="nav" disablePadding>
        {users.map((item) => {
          const isSelected =
            location.pathname === `/users/${item._id}` ||
            location.pathname.startsWith(`/photos/${item._id}`) ||
            location.pathname === `/comments/${item._id}`;

          const userCounts = counts[item._id] || { photo_count: 0, comment_count: 0 };

          return (
            <React.Fragment key={item._id}>
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to={`/users/${item._id}`}
                  selected={isSelected}
                  sx={{
                    borderRadius: 1,
                    my: 0.5,
                    display: "flex",
                    justifyContent: "space-between",
                    "&.Mui-selected": {
                      backgroundColor: "action.selected",
                      fontWeight: 600,
                    },
                  }}
                >
                  <ListItemText
                    primary={`${item.first_name} ${item.last_name}`}
                    primaryTypographyProps={{
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  />

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.6,
                      ml: 1,
                      flexShrink: 0,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Tooltip title="Number of photos uploaded" arrow>
                      <Chip
                        label={userCounts.photo_count}
                        size="small"
                        sx={{
                          height: 22,
                          minWidth: 26,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          backgroundColor: "#4caf50",
                          color: "white",
                          "& .MuiChip-label": { px: 0.8 },
                        }}
                      />
                    </Tooltip>

                    <Tooltip title="Click to view all comments authored by this user" arrow>
                      <Chip
                        label={userCounts.comment_count}
                        size="small"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/comments/${item._id}`);
                        }}
                        sx={{
                          height: 22,
                          minWidth: 26,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          backgroundColor: "#f44336",
                          color: "white",
                          cursor: "pointer",
                          "&:hover": {
                            backgroundColor: "#d32f2f",
                          },
                          "& .MuiChip-label": { px: 0.8 },
                        }}
                      />
                    </Tooltip>
                  </Box>
                </ListItemButton>
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
          );
        })}
      </List>
    </Box>
  );
}

export default UserList;
