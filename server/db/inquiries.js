import { pool } from "./pool.js";

// The one definition of a message past the 1-year retention period:
// received over a year ago, and not marked Keep.
const EXPIRED = "NOT inquiries.keep AND inquiries.created_at < NOW() - INTERVAL '1 year'";

export async function create({ propertyId, name, email, phone, interestedIn, message }) {
  const { rows } = await pool.query(
    `INSERT INTO inquiries (property_id, name, email, phone, interested_in, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [propertyId || null, name, email, phone || null, interestedIn || null, message]
  );
  return rows[0];
}

export async function getAll() {
  const { rows } = await pool.query(
    `SELECT inquiries.*, properties.address, properties.city, (${EXPIRED}) AS retention_expired
     FROM inquiries
     LEFT JOIN properties ON properties.id = inquiries.property_id
     ORDER BY inquiries.created_at DESC`
  );
  return rows;
}

export async function setRead(id, isRead) {
  const { rows } = await pool.query(
    `UPDATE inquiries SET is_read = $1 WHERE id = $2 RETURNING *`,
    [isRead, id]
  );
  return rows[0] || null;
}

export async function setKeep(id, keep) {
  const { rows } = await pool.query(
    "UPDATE inquiries SET keep = $1 WHERE id = $2 RETURNING *",
    [keep, id]
  );
  return rows[0] || null;
}

// Deletes only those of the given messages that are past retention at
// this moment, so an out-of-date page can't remove a newer or kept one.
export async function removeExpired(ids) {
  const { rows } = await pool.query(
    `DELETE FROM inquiries WHERE id = ANY($1::int[]) AND ${EXPIRED} RETURNING id`,
    [ids]
  );
  return rows.length;
}

export async function remove(id) {
  const { rows } = await pool.query(
    "DELETE FROM inquiries WHERE id = $1 RETURNING id",
    [id]
  );
  return rows[0] || null;
}

// Deletes the read (isRead = true) or unread (isRead = false) messages,
// never both at once, and never one marked Keep.
export async function removeAllByReadState(isRead) {
  const { rows } = await pool.query(
    `WITH removed AS (
       DELETE FROM inquiries WHERE is_read = $1 AND NOT keep RETURNING id
     )
     SELECT
       (SELECT COUNT(*) FROM removed)::int AS deleted,
       (SELECT COUNT(*) FROM inquiries WHERE is_read = $1 AND keep)::int AS skipped`,
    [isRead]
  );
  return rows[0];
}
