import { Router } from "express";
import { login, logout, requireAdmin } from "../middleware/adminAuth.js";

export const adminAuthRouter = Router();

// POST /admin/login  { username, password }
adminAuthRouter.post("/login", (req, res) => {
  const { username, password } = req.body;
  const result = login(username, password, req.ip);
  if (result.error) {
    return res.status(401).json({ error: result.error });
  }
  res.json({ token: result.token });
});

// GET /admin/session — lets the admin page check a login is still valid
// before showing anything. A login ends on every server restart.
adminAuthRouter.get("/session", requireAdmin, (req, res) => {
  res.status(204).send();
});

// POST /admin/logout  (Authorization: Bearer <token>)
adminAuthRouter.post("/logout", (req, res) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) logout(token);
  res.status(204).send();
});
