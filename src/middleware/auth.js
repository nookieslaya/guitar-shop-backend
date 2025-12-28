const { ClerkExpressWithAuth, clerkClient } = require("@clerk/clerk-sdk-node");

const clerkAuth = ClerkExpressWithAuth({
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
});

function requireAuth(req, res, next) {
  if (!req.auth || !req.auth.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  return next();
}

const adminUserIds = (process.env.ADMIN_USER_IDS || "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

function getRoleFromClaims(claims) {
  return (
    claims.role ||
    claims.publicMetadata?.role ||
    claims.public_metadata?.role ||
    claims.orgRole ||
    claims.org_role ||
    null
  );
}

async function requireAdmin(req, res, next) {
  if (!req.auth || !req.auth.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userId = req.auth.userId;
  if (adminUserIds.includes(userId)) {
    return next();
  }

  const claims = req.auth.sessionClaims || {};
  let role = getRoleFromClaims(claims);

  if (!role) {
    try {
      const user = await clerkClient.users.getUser(userId);
      role =
        user.publicMetadata?.role ||
        user.privateMetadata?.role ||
        user.unsafeMetadata?.role ||
        null;
    } catch (error) {
      return res.status(500).json({ message: "Failed to verify admin role" });
    }
  }

  if (role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  return next();
}

module.exports = {
  clerkAuth,
  requireAuth,
  requireAdmin,
};
