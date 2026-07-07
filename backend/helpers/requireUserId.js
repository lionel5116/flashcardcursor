// The backend doesn't verify Clerk sessions yet (see CLAUDE.md), so the
// caller's identity is trusted as-is from this header. Replace with real
// Clerk session verification before this is exposed beyond local dev.
function requireUserId(req, res, next) {
  const userId = req.header("x-clerk-user-id");
  if (!userId) {
    return res.status(401).json({ error: "Missing x-clerk-user-id header" });
  }
  req.userId = userId;
  next();
}

module.exports = { requireUserId };
