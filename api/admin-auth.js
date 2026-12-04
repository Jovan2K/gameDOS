"use strict";

const {
  isSupabaseConfigured,
  sendJson,
  readJsonBody,
  verifyAdminPin
} = require("./_supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" });
  }

  const body = await readJsonBody(req);
  if (body === null) {
    return sendJson(res, 400, { ok: false, error: "Payload JSON tidak valid." });
  }

  const check = verifyAdminPin(req, body.pin);
  if (!check.ok) {
    return sendJson(res, check.status, {
      ok: false,
      configured: isSupabaseConfigured(),
      error: check.error
    });
  }

  return sendJson(res, 200, {
    ok: true,
    configured: isSupabaseConfigured()
  });
};
