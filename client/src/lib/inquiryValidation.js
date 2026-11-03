/* ---------------------------------------------------------
   The rules for the site's messaging forms. There are two identical
   copies of this file, because the client and server deploy from
   separate folders:

     client/src/lib/inquiryValidation.js
     server/lib/inquiryValidation.js

   Change both together. `npm test` in server/ fails if they differ.
---------------------------------------------------------- */
export const MAX_LENGTHS = {
  name: 200,
  email: 254,
  phone: 20,
  interestedIn: 200,
  message: 5000,
};

const EMAIL_PATTERN =
  /^[^\s@.]+(\.[^\s@.]+)*@([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]*[\p{L}\p{N}]$/u;

function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Optional fields may be left out, but can't be something other than text.
function isWrongType(value) {
  return value !== undefined && value !== null && typeof value !== "string";
}

// Accepts spaces and dashes, and returns one consistent format:
// +639XXXXXXXXX. Returns null if it isn't a Philippine mobile number.
export function normalizePhone(value) {
  const compact = asText(value).replace(/[\s-]/g, "");
  if (/^09\d{9}$/.test(compact)) return `+63${compact.slice(1)}`;
  if (/^\+639\d{9}$/.test(compact)) return compact;
  return null;
}

const FIELD_RULES = {
  name(value) {
    if (!asText(value)) return "Please enter your name.";
    if (asText(value).length > MAX_LENGTHS.name) {
      return `Your name must be ${MAX_LENGTHS.name} characters or fewer.`;
    }
    return null;
  },
  email(value) {
    const email = asText(value);
    if (!email) return "Please enter your email address.";
    if (email.length > MAX_LENGTHS.email || !EMAIL_PATTERN.test(email)) {
      return "Please enter a valid email address, like name@example.com.";
    }
    return null;
  },
  phone(value) {
    const invalid = "Please enter a valid Philippine mobile number, like 09123456789 or +639123456789.";
    if (isWrongType(value)) return invalid;
    const phone = asText(value);
    if (!phone) return null; // optional
    if (phone.length > MAX_LENGTHS.phone || !normalizePhone(phone)) {
      return invalid;
    }
    return null;
  },
  interestedIn(value) {
    if (isWrongType(value) || asText(value).length > MAX_LENGTHS.interestedIn) {
      return `This must be ${MAX_LENGTHS.interestedIn} characters or fewer.`;
    }
    return null;
  },
  message(value) {
    if (!asText(value)) return "Please enter your message.";
    if (asText(value).length > MAX_LENGTHS.message) {
      return `Your message must be ${MAX_LENGTHS.message.toLocaleString("en-US")} characters or fewer.`;
    }
    return null;
  },
};

// Returns { errors, values }. `errors` maps a field to its message and
// is empty when the input is valid. `values` is what should be stored.
export function validateInquiry(input) {
  const errors = {};
  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    const error = rule(input?.[field]);
    if (error) errors[field] = error;
  }
  return {
    errors,
    values: {
      name: asText(input?.name),
      email: asText(input?.email),
      phone: normalizePhone(input?.phone),
      interestedIn: asText(input?.interestedIn) || null,
      message: asText(input?.message),
    },
  };
}
