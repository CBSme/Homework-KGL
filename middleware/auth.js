const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res
        .status(401)
        .json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info (id, username, role) to the request object
    req.user = decoded;
    next();
  } catch (error) {
    res
      .status(401)
      .json({ error: 'Invalid or expired token. Please login again.' });
  }
};
