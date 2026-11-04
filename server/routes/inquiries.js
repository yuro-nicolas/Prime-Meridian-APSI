import { Router } from "express";
import * as Inquiries from "../db/inquiries.js";
import * as Properties from "../db/properties.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validateInquiry } from "../lib/inquiryValidation.js";
import { sendInquiryAlert } from "../lib/inquiryEmail.js";
import { checkTurnstile } from "../lib/turnstile.js";

export const inquiriesRouter = Router();

const inquiryLimit = rateLimit({
  max: 10,
  windowMinutes: 15,
  message: "Too many messages sent. Please try again later.",
});

const MAX_POSTGRES_INTEGER = 2147483647;

function isValidPropertyId(value) {
  return Number.isInteger(value) && value > 0 && value <= MAX_POSTGRES_INTEGER;
}

// POST /inquiries  { propertyId, name, email, phone, interestedIn, message, source, turnstileToken }
// Public — anyone visiting the site needs to be able to send a message.
inquiriesRouter.post("/", inquiryLimit, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const { errors, values } = validateInquiry(body);
    const firstError = Object.values(errors)[0];
    if (firstError) return res.status(400).json({ error: firstError, fields: errors });

    const propertyId = body.propertyId ?? null;
    let property = null;
    if (propertyId !== null) {
      property = isValidPropertyId(propertyId) ? await Properties.getById(propertyId) : null;
      if (!property) return res.status(400).json({ error: "propertyId does not match a known property" });
    }

    // Last, because a token only works once: a message with a typing
    // mistake shouldn't use it up.
    const turnstile = await checkTurnstile(body.turnstileToken, req.ip);
    if (turnstile === "rejected") {
      return res.status(400).json({
        code: "turnstile",
        error: "We couldn't confirm you're a person. Please try sending your message again.",
      });
    }
    if (turnstile === "unavailable") {
      return res.status(503).json({
        code: "turnstile",
        error: "Our spam check isn't responding right now. Please try again in a few minutes.",
      });
    }

    const created = await Inquiries.create({ propertyId, ...values });
    res.status(201).json(created);
    // After the reply on purpose: the message is saved and the visitor
    // has their answer, so a slow or failed email can't affect either.
    sendInquiryAlert({ inquiry: created, source: body.source, property });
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
