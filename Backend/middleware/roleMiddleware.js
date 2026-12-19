const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required. Please login again.",
        });
      }

      const userRole = String(req.user.role || "")
        .trim()
        .toLowerCase()
        .replace(/-/g, "_");

      const normalizedAllowedRoles = allowedRoles.map((role) =>
        String(role).trim().toLowerCase().replace(/-/g, "_")
      );

      if (!normalizedAllowedRoles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: "Only Super Admin can perform this action.",
        });
      }

      next();
    } catch (error) {
      console.error("ROLE MIDDLEWARE ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Server error while checking user permission.",
      });
    }
  };
};

export default roleMiddleware;