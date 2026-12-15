const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo-sharing-jwt-secret-key";
const revokedTokens = new Set();

function signToken(user) {
  return jwt.sign(
    {
      _id: user._id.toString(),
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    },
    JWT_SECRET,
    { expiresIn: "24h" }
  );
}

function extractToken(request) {
  const authHeader = request.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function verifyToken(token) {
  if (!token || revokedTokens.has(token)) {
    return null;
  }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

function revokeToken(token) {
  if (token) {
    revokedTokens.add(token);
  }
}

function requireAuth(request, response, next) {
  const token = extractToken(request);
  const decoded = verifyToken(token);
  if (!decoded) {
    return response.status(401).send({ message: "Unauthorized: Please login." });
  }
  request.user = decoded;
  request.token = token;
  next();
}

module.exports = {
  signToken,
  extractToken,
  verifyToken,
  revokeToken,
  requireAuth,
};
