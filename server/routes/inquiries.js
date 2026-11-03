import { Router } from "express";
import * as Inquiries from "../db/inquiries.js";
import * as Properties from "../db/properties.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const inquiriesRouter = Router();

const inquiryLimit = rateLimit({
  max: 10,
  windowMinutes: 15,
  message: "Too many messages sent. Please try again later.",
});

const MAX_LENGTHS = { name: 200, email: 254, phone: 20, interestedIn: 200, message: 5000 };

function validateText(body) {
  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    const value = body[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") return `${field} must be text`;
    if (value.length > max) return `${field} must be ${max} characters or fewer`;
  }
  return null;
}

// POST /inquiries  { propertyId, name, email, phone, interestedIn, message }
// Public — anyone visiting the site needs to be able to send a message.
inquiriesRouter.post("/", inquiryLimit, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const { propertyId, name, email, phone, interestedIn, message } = body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: "name, email, and message are required" });
    }
    const textError = validateText(body);
    if (textError) return res.status(400).json({ error: textError });
    if (phone &&!/^(09|\+639)\d{9}$/.test(phone.trim())) {
      return res.status(400).json({ error: "phone must be a mobile number like 09123456789 or +639123456789" });
    }
    if (propertyId) {
      const property = await Properties.getById(propertyId);
      if (!property) return res.status(400).json({ error: "propertyId does not match a known property" });
    }
    const created = await Inquiries.create({ propertyId, name, email, phone, interestedIn, message });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// GET /inquiries — admin only (the inbox)
inquiriesRouter.get("/", requireAdmin, async (req, res, next) => {
  try {
    const inquiries = await Inquiries.getAll();
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
});

// DELETE /inquiries?status=read|unread — admin only. Deletes every
// read message or every unread message, never both, so clearing the
// Read tab can't wipe messages that haven't been looked at yet.
inquiriesRouter.delete("/", requireAdmin, async (req, res, next) => {
  const { status } = req.query;
  if (status !== "read" && status !== "unread") {
    return res.status(400).json({ error: 'status must be "read" or "unread"' });
  }
  try {
    const deleted = await Inquiries.removeAllByReadState(status === "read");
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});

// PATCH /inquiries/:id  { isRead } — admin only
inquiriesRouter.patch("/:id", requireAdmin, async (req, res, next) => {
  try {
    const updated = await Inquiries.setRead(req.params.id, req.body.isRead !== false);
    if (!updated) return res.status(404).json({ error: "Message not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /inquiries/:id — admin only
inquiriesRouter.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const deleted = await Inquiries.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Message not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
