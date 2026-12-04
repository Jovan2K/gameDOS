"use strict";

const {
  isSupabaseConfigured,
  sendJson,
  readJsonBody,
  getQueryParam,
  verifyAdminPin,
  supabaseRequest
} = require("./_supabase");

module.exports = async function handler(req, res) {
  if (!isSupabaseConfigured()) {
    if (req.method === "GET") {
      return sendJson(res, 200, {
        ok: true,
        configured: false,
        stages: []
      });
    }
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      error: "SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di Vercel."
    });
  }

  // 1. GET /api/stages -> Ambil stage kustom publik agar semua perangkat mendapat stage tambahan
  if (req.method === "GET") {
    try {
      const rows = await supabaseRequest(
        "custom_stages?select=*&order=id.asc",
        { method: "GET" }
      );

      const stages = (Array.isArray(rows) ? rows : []).map((row) => ({
        dbId: row.id,
        id: row.id,
        judul: row.judul,
        kategori: row.kategori,
        narasi: row.narasi,
        objektif: row.objektif,
        hint: row.hint,
        startPath: row.start_path || "C:\\",
        expectedCommands: row.expected_commands || [],
        initialFS: row.initial_fs,
        validationRule: row.validation_rule
      }));

      return sendJson(res, 200, {
        ok: true,
        configured: true,
        stages: stages
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, configured: true, error: err.message });
    }
  }

  // 2. POST /api/stages -> Tambah stage kustom (Wajib PIN Admin)
  if (req.method === "POST") {
    const auth = verifyAdminPin(req);
    if (!auth.ok) {
      return sendJson(res, auth.status, { ok: false, error: auth.error });
    }

    const body = await readJsonBody(req);
    if (!body || !body.judul || !body.narasi || !body.objektif || !body.initialFS) {
      return sendJson(res, 400, { ok: false, error: "Data stage kustom tidak lengkap." });
    }

    const payload = {
      judul: String(body.judul).trim(),
      kategori: String(body.kategori || "Navigasi"),
      narasi: String(body.narasi).trim(),
      objektif: String(body.objektif).trim(),
      hint: String(body.hint || "").trim(),
      start_path: String(body.startPath || "C:\\").trim(),
      expected_commands: Array.isArray(body.expectedCommands) ? body.expectedCommands : [],
      initial_fs: body.initialFS,
      validation_rule: body.validationRule || { type: "cmd_executed", target: "dir" }
    };

    try {
      const inserted = await supabaseRequest("custom_stages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: payload
      });
      const saved = Array.isArray(inserted) ? inserted[0] : inserted;
      return sendJson(res, 201, { ok: true, configured: true, stage: saved });
    } catch (err) {
      return sendJson(res, 500, { ok: false, configured: true, error: err.message });
    }
  }

  // 3. DELETE /api/stages?id=... -> Hapus stage kustom (Wajib PIN Admin)
  if (req.method === "DELETE") {
    const auth = verifyAdminPin(req);
    if (!auth.ok) {
      return sendJson(res, auth.status, { ok: false, error: auth.error });
    }

    const dbId = getQueryParam(req, "id");
    if (!dbId || !/^\d+$/.test(dbId)) {
      return sendJson(res, 400, { ok: false, error: "Parameter id stage tidak valid." });
    }

    try {
      await supabaseRequest("custom_stages?id=eq." + encodeURIComponent(dbId), {
        method: "DELETE",
        headers: { Prefer: "return=minimal" }
      });
      return sendJson(res, 200, { ok: true, configured: true, deleted: true });
    } catch (err) {
      return sendJson(res, 500, { ok: false, configured: true, error: err.message });
    }
  }

  return sendJson(res, 405, { ok: false, error: "Method not allowed" });
};
