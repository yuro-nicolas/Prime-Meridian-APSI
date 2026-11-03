import { Router } from "express";
import { requireAdmin } from "../middleware/adminAuth.js";
import { createUploadParams, publicIdFromUrl } from "../lib/cloudinary.js";
import { deleteIfUnused } from "../lib/photoCleanup.js";

export const uploadsRouter = Router();

const NOT_SET_UP = "Photo uploads aren't set up on the server yet. You can still paste a photo link.";

// POST /uploads/signature — admin only. Permission for one photo upload.
uploadsRouter.post("/signature", requireAdmin, (req, res) => {
  const upload = createUploadParams();
  if (!upload) return res.status(503).json({ error: NOT_SET_UP });
  res.json(upload);
});

// DELETE /uploads — admin only. For a photo that was uploaded but never
// saved to a listing. A photo a listing still uses is left alone.
uploadsRouter.delete("/", requireAdmin, async (req, res, next) => {
  try {
    const url = req.body?.url;
    if (!publicIdFromUrl(url)) return res.status(400).json({ error: "That isn't a photo uploaded by this site" });
    await deleteIfUnused(url);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
