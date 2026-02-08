import jwt from "jsonwebtoken";

/**
 * Authentication Middleware
 * Protects routes by verifying JWT tokens
 * Attaches user object to req.user if valid
 */

const protect = async (req, res, next) => {
  let token;
  // Check if token exists in Authorization header
  // Format: Bearer <token>

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Extract token from header
    token = req.headers.authorization.split(" ")[1];
  }
  // If no token found, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user still exists
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }
    // Continue to the next middleware/controller
    next();
  } catch (error) {
    // Handle JWT verification errors
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        });
  }
};



export default protect;
