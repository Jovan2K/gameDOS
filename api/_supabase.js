"use strict";

const crypto = require("crypto");

/**
 * Mengecek apakah variabel lingkungan Supabase sudah tersedia di server Vercel.
 */
function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Mengirim respons JSON terstandar (kompatibel dengan Vercel & Node http.ServerResponse).
 */
function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

/**
 * Membaca body JSON secara aman dari request Vercel maupun stream Node mentah.
 */
async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object") return req.body;
    if (typeof req.body === "string") {
      try {
        return JSON.parse(req.body);
      } catch (e) {
        return null;
      }
    }
  }

  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        resolve(null);
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        resolve(null);
      }
    });
    req.on("error", () => resolve(null));
  });
}

/**
 * Mengambil query parameter secara kompatibel.
 */
function getQueryParam(req, name) {
  if (req.query && req.query[name] !== undefined) {
    return String(req.query[name]);
  }
  try {
    const parsed = new URL(req.url || "", "http://localhost");
    return parsed.searchParams.get(name);
  } catch (e) {
    return null;
  }
}

/**
 * Memverifikasi Admin PIN dari header 'x-admin-pin' (atau body.pin) menggunakan timing-safe compare.
 */
function verifyAdminPin(req, bodyPin) {
  const expected = process.env.ADMIN_PIN;
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_PIN belum diatur pada Environment Variables Vercel."
    };
  }

  const provided = String(
    (req.headers && (req.headers["x-admin-pin"] || req.headers["X-Admin-Pin"])) ||
      bodyPin ||
      ""
  ).trim();

  if (!provided) {
    return { ok: false, status: 401, error: "PIN Admin diperlukan." };
  }

  const hashA = crypto.createHash("sha256").update(String(expected)).digest();
  const hashB = crypto.createHash("sha256").update(provided).digest();

  if (!crypto.timingSafeEqual(hashA, hashB)) {
    return { ok: false, status: 401, error: "PIN Admin tidak valid." };
  }

  return { ok: true };
}

/**
 * Wrapper panggilan REST API ke Supabase (PostgREST) memakai Service Role Key.
 */
async function supabaseRequest(restPath, options) {
  const opts = options || {};
  const baseUrl = String(process.env.SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/i, "");
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

  const authHeaders = {
    apikey: serviceKey,
    "Content-Type": "application/json"
  };

  // Legacy JWT service_role key memakai Authorization: Bearer, sedangkan sb_secret_ cukup header apikey
  if (!serviceKey.startsWith("sb_secret_")) {
    authHeaders.Authorization = "Bearer " + serviceKey;
  }

  const headers = Object.assign(authHeaders, opts.headers || {});

  const response = await fetch(baseUrl + "/rest/v1/" + restPath, {
    method: opts.method || "GET",
    headers: headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = text;
    }
  }

  if (!response.ok) {
    const msg =
      (data && (data.message || data.error_description || data.hint)) ||
      "Supabase error (" + response.status + ")";
    const err = new Error(msg);
    err.status = response.status;
    throw err;
  }

  return data;
}

module.exports = {
  isSupabaseConfigured,
  sendJson,
  readJsonBody,
  getQueryParam,
  verifyAdminPin,
  supabaseRequest
};
