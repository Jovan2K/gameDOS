"use strict";

const {
  isSupabaseConfigured,
  sendJson,
  readJsonBody,
  verifyAdminPin,
  supabaseRequest
} = require("./_supabase");

module.exports = async function handler(req, res) {
  if (!isSupabaseConfigured()) {
    if (req.method === "GET") {
      return sendJson(res, 503, {
        ok: false,
        configured: false,
        error: "SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di Vercel."
      });
    }
    return sendJson(res, 200, {
      ok: true,
      configured: false,
      saved: false
    });
  }

  // 1. POST /api/reports -> Simpan hasil misi siswa saat tamat
  if (req.method === "POST") {
    const body = await readJsonBody(req);
    if (!body || !body.callsign || !body.division) {
      return sendJson(res, 400, { ok: false, error: "Data misi tidak lengkap." });
    }

    const score = Math.max(0, Math.min(100, Number(body.score) || 0));
    const timeSec = Math.max(0, Number(body.timeSec) || 0);
    const allowedRanks = ["S", "A", "B", "C"];
    const rank = allowedRanks.includes(String(body.rank)) ? String(body.rank) : "C";

    const row = {
      id: String(body.id || "run_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7)),
      callsign: String(body.callsign).trim().slice(0, 64),
      division: String(body.division).trim().slice(0, 64),
      score: Math.round(score),
      rank: rank,
      time_sec: Math.round(timeSec),
      total_errors: Math.max(0, Math.round(Number(body.totalErrors) || 0)),
      hints_used: Math.max(0, Math.round(Number(body.hintsUsed) || 0)),
      weak_commands:
        body.weakCommands && typeof body.weakCommands === "object" ? body.weakCommands : {},
      category_stats:
        body.categoryStats && typeof body.categoryStats === "object" ? body.categoryStats : {},
      created_at: body.dateIso || new Date().toISOString()
    };

    try {
      await supabaseRequest("mission_reports", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: row
      });
      return sendJson(res, 201, { ok: true, configured: true, saved: true, id: row.id });
    } catch (err) {
      return sendJson(res, 500, { ok: false, configured: true, error: err.message });
    }
  }

  // 2. GET /api/reports -> Ambil seluruh laporan untuk Dashboard Guru (Wajib PIN Admin)
  if (req.method === "GET") {
    const auth = verifyAdminPin(req);
    if (!auth.ok) {
      return sendJson(res, auth.status, { ok: false, error: auth.error });
    }

    try {
      const rows = await supabaseRequest(
        "mission_reports?select=*&order=created_at.desc&limit=1000",
        { method: "GET" }
      );

      const records = (Array.isArray(rows) ? rows : []).map((r) => ({
        id: r.id,
        callsign: r.callsign,
        division: r.division,
        score: r.score,
        rank: r.rank,
        timeSec: r.time_sec,
        totalErrors: r.total_errors,
        hintsUsed: r.hints_used,
        weakCommands: r.weak_commands || {},
        categoryStats: r.category_stats || { navigasi: 100, inspeksi: 100, manajemen: 100 },
        dateIso: r.created_at
      }));

      return sendJson(res, 200, {
        ok: true,
        configured: true,
        records: records
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, configured: true, error: err.message });
    }
  }

  // 3. DELETE /api/reports -> Hapus rekap nilai dari database (Wajib PIN Admin)
  if (req.method === "DELETE") {
    const auth = verifyAdminPin(req);
    if (!auth.ok) {
      return sendJson(res, auth.status, { ok: false, error: auth.error });
    }

    try {
      await supabaseRequest("mission_reports?id=neq.__none__", {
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
