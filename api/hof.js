"use strict";

const { isSupabaseConfigured, sendJson, supabaseRequest } = require("./_supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" });
  }

  if (!isSupabaseConfigured()) {
    return sendJson(res, 200, {
      ok: true,
      configured: false,
      records: []
    });
  }

  try {
    // Hanya ambil kolom publik untuk Hall of Fame (tanpa error/weak_commands siswa)
    const rows = await supabaseRequest(
      "mission_reports?select=id,callsign,division,rank,score,time_sec,created_at&order=score.desc,time_sec.asc&limit=200",
      { method: "GET" }
    );

    const records = (Array.isArray(rows) ? rows : []).map((r) => ({
      id: r.id,
      callsign: r.callsign,
      division: r.division,
      rank: r.rank,
      integrity: r.score,
      timeSec: r.time_sec,
      dateIso: r.created_at
    }));

    return sendJson(res, 200, {
      ok: true,
      configured: true,
      records: records
    });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      configured: true,
      error: err.message
    });
  }
};
