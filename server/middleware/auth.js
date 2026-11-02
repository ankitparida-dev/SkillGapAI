const jwt = require('jsonwebtoken');
const JWT_SECRET = "skillgap_super_secret_key";

const verifyToken = (req, res, next) => {
  // Look for the token in the headers
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  // Token usually comes as "Bearer eyJhbGciOi..."
  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Attach user ID to the request
    next(); // Let them pass to the route
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

module.exports = verifyToken;