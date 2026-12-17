/* ==========================================================================
   DOS: SYSTEM LOCKED // Core Game Engine, DOS VFS Shell, Web Audio & Admin Tools
   ========================================================================== */

(function () {
  "use strict";

  const StagesAPI = window.DOS_STAGES_API;
  const BgmEngine = window.DOS_BGM_ENGINE;

  const STORAGE_KEYS = {
    SETTINGS: "dos_sys_locked_settings_v1",
    HOF: "dos_sys_locked_hof_v1",
    REPORTS: "dos_sys_locked_reports_v1",
    CUSTOM_STAGES: "dos_sys_locked_custom_stages_v1",
    LAST_AGENT: "dos_sys_locked_last_agent_v1"
  };

  const DEFAULT_SETTINGS = {
    theme: "green",
    sfx: true,
    bgm: true,
    bgmVolume: 65,
    bgmTrack: "auto",
    crt: true,
    font: "medium"
  };

  /* -------------------- STAGE ILLUSTRATIONS & RETRO SVG ICONS -------------------- */
  const STAGE_VISUAL_MAP = {
    1: {
      img: "assets/img/hero_lockdown.jpg",
      cam: "CAM_01 // SECTOR_09_GATE",
      caption: "Pintu baja terkunci — pindai terminal utama C:\\"
    },
    2: {
      img: "assets/img/scene_terminal_recon.jpg",
      cam: "CAM_02 // RAKA_WORKSTATION",
      caption: "Meja kerja Teknisi Raka — catatan darurat terdeteksi"
    },
    3: {
      img: "assets/img/scene_data_vault.jpg",
      cam: "CAM_03 // TAPE_BACKUP_BAY",
      caption: "Vault penyimpanan magnetik — duplikasi kunci.dat segera"
    },
    4: {
      img: "assets/img/scene_terminal_recon.jpg",
      cam: "CAM_04 // GATE_KEY_DECODER",
      caption: "Konversi ekstensi akses.key & musnahkan mutex lock.tmp"
    },
    5: {
      img: "assets/img/scene_firewall_alert.jpg",
      cam: "CAM_05 // AUDIT_SENSOR_ARRAY",
      caption: "Sensor audit menyapu layar — bersihkan jejak & kembali ke C:\\"
    },
    6: {
      img: "assets/img/scene_data_vault.jpg",
      cam: "CAM_06 // SAFEZONE_QUARANTINE",
      caption: "Sektor memori tidak stabil — evakuasi inti.sys ke SAFEZONE"
    },
    7: {
      img: "assets/img/scene_firewall_alert.jpg",
      cam: "CAM_07 // DAEMON_TRACE_SWARM",
      caption: "AWAS: Replikasi pelacak .log — sapu serentak dengan wildcard!"
    },
    8: {
      img: "assets/img/scene_terminal_recon.jpg",
      cam: "CAM_08 // HIDDEN_CONFIG_SECTOR",
      caption: "Berkas rahasia (+H) tersembunyi di root C:\\"
    },
    9: {
      img: "assets/img/scene_firewall_alert.jpg",
      cam: "CAM_09 // NETWORK_TOPOLOGY",
      caption: "Peta cabang jaringan aktif — lacak lokasi exit.exe"
    },
    10: {
      img: "assets/img/scene_blast_door_escape.jpg",
      cam: "CAM_10 // OMEGA_BLAST_DOOR",
      caption: "RUANG KENDALI OMEGA — picu sinyal OPEN & kunci ganda D:\\"
    }
  };

  const CATEGORY_ILLUST_MAP = {
    NAVIGASI: {
      img: "assets/img/scene_firewall_alert.jpg",
      tag: "SYS_NAV // DIRECTORY RADAR"
    },
    INSPEKSI: {
      img: "assets/img/scene_terminal_recon.jpg",
      tag: "DATA_RECON // FILE INSPECTOR"
    },
    MANAJEMEN: {
      img: "assets/img/scene_data_vault.jpg",
      tag: "FILE_OPS // STORAGE VAULT"
    },
    TAKTIK: {
      img: "assets/img/hero_lockdown.jpg",
      tag: "TAC_OPS // OVERRIDE PROTOCOL"
    }
  };

  const RETRO_ICONS = {
    dir: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 3h5l1.5 2H15v9H1V3zm1.5 1.5v8h11v-6H6.9L5.4 4.5H2.5z"/></svg>',
    key: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2a4.5 4.5 0 0 0-4.37 5.56L1 12.7V15h2.5v-1.5H5V12h1.5l1.13-1.13A4.5 4.5 0 1 0 10.5 2zm1 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>',
    sys: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h2v2h2V1h2v2h2v2h2v2h-2v2h2v2h-2v2h-2v2H9v-2H7v2H5v-2H3v-2H1V9h2V7H1V5h2V3h2V1zm0 4v6h6V5H5z"/></svg>',
    exe: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 2h14v12H1V2zm1.5 3v7.5h11V5h-11zm1.8 1.7L6.8 9l-2.5 2.3-.9-.9L5 9 3.4 7.6l.9-.9zm3.7 3.3h3.5v1.3H8V10z"/></svg>',
    doc: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h7l3 3v11H3V1zm6.5 1.5V5H12L9.5 2.5zM5 7h6v1.2H5V7zm0 2.5h6v1.2H5V9.5zm0 2.5h4v1.2H5V12z"/></svg>',
    NAVIGASI: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.2 3.8L9.3 9.3 4.8 11.2l1.9-4.5 4.5-1.9z"/></svg>',
    INSPEKSI: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 1a5.5 5.5 0 0 1 4.38 8.82l3.85 3.85-1.06 1.06-3.85-3.85A5.5 5.5 0 1 1 6.5 1zm0 1.8a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z"/></svg>',
    MANAJEMEN: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h10l2 2v10H2V2zm2 1.5v4h7v-4H4zm1 6.5v3h6v-3H5zm3.5-5.5h1.5v2.5H8.5V4.5z"/></svg>',
    TAKTIK: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 1L3 9h4.5L6.5 15 13 7H8.5L9.5 1z"/></svg>'
  };

  /* -------------------- FIELD MANUAL DATA -------------------- */
  const FIELD_MANUAL_CARDS = [
    {
      cmd: "dir",
      title: "DIR",
      category: "NAVIGASI",
      shortDesc: "Memindai isi direktori aktif (folder & berkas).",
      syntax: "dir [path] [/a]",
      survivalNote:
        "Gunakan pertama kali saat masuk ke ruang server asing untuk memetakan folder dan berkas. Tambahkan /a untuk mengintip file berstatus hidden.",
      exampleCmd: "C:\\> dir",
      exampleOutput:
        " Directory of C:\\\n\n<DIR>          SERVER\n<DIR>          LOGS\n         29 bytes  boot.ini"
    },
    {
      cmd: "cd",
      title: "CD",
      category: "NAVIGASI",
      shortDesc: "Berpindah masuk ke direktori target.",
      syntax: "cd <nama_folder_atau_path>",
      survivalNote:
        "Navigasi cepat antar cabang direktori server. Dapat berupa satu langkah (cd SERVER) atau jalur bertingkat (cd VAULT\\OMEGA).",
      exampleCmd: "C:\\> cd SERVER",
      exampleOutput: "C:\\SERVER>"
    },
    {
      cmd: "cd..",
      title: "CD.. / CD \\",
      category: "NAVIGASI",
      shortDesc: "Naik satu level folder atau langsung ke root drive.",
      syntax: "cd..   atau   cd \\",
      survivalNote:
        "Jalur mundur cepat ketika Anda selesai memeriksa sub-folder dan harus segera kembali ke direktori induk atau akar C:\\.",
      exampleCmd: "C:\\SERVER> cd..",
      exampleOutput: "C:\\>"
    },
    {
      cmd: "tree",
      title: "TREE",
      category: "NAVIGASI",
      shortDesc: "Memetakan seluruh struktur cabang folder dan berkas.",
      syntax: "tree [path]",
      survivalNote:
        "Radar topologi jaringan! Sangat vital ketika Anda harus melacak letak suatu file penting di dalam puluhan sub-direktori.",
      exampleCmd: "C:\\> tree",
      exampleOutput:
        "C:\\\n├───SERVER\n│   └───akses.key\n└───VAULT\n    └───OMEGA\n        └───exit.exe"
    },
    {
      cmd: "type",
      title: "TYPE",
      category: "INSPEKSI",
      shortDesc: "Membaca dan menampilkan isi berkas teks.",
      syntax: "type <nama_file>",
      survivalNote:
        "Digunakan untuk mendekripsi catatan teknisi, pesan darurat, dan berkas konfigurasi. Berkas berstatus HIDDEN harus dibuka atributnya lebih dulu.",
      exampleCmd: "C:\\SERVER> type catatan.txt",
      exampleOutput:
        "[LOG DARURAT] Amankan kunci.dat ke folder BACKUP segera!"
    },
    {
      cmd: "attrib",
      title: "ATTRIB",
      category: "INSPEKSI",
      shortDesc: "Melihat atau mengubah atribut berkas (Hidden/ReadOnly).",
      syntax: "attrib [-h|+h] <nama_file>",
      survivalNote:
        "Sistem keamanan sering menyembunyikan berkas vital dengan flag +H. Gunakan attrib -h <file> untuk membuka visibilitasnya.",
      exampleCmd: "C:\\> attrib -h override.cfg",
      exampleOutput: "Atribut file override.cfg diperbarui [HIDDEN: OFF]."
    },
    {
      cmd: "md",
      title: "MD",
      category: "MANAJEMEN",
      shortDesc: "Membuat direktori (folder) baru.",
      syntax: "md <nama_folder>",
      survivalNote:
        "Membangun ruang isolasi atau cadangan data (misalnya BACKUP) sebelum melakukan operasi pembersihan sistem.",
      exampleCmd: "C:\\SERVER> md BACKUP",
      exampleOutput: "Direktori BACKUP berhasil dibuat."
    },
    {
      cmd: "copy",
      title: "COPY",
      category: "MANAJEMEN",
      shortDesc: "Menduplikasi berkas ke lokasi atau drive tujuan.",
      syntax: "copy <sumber> <tujuan>",
      survivalNote:
        "Menggandakan kunci enkripsi ke folder cadangan atau ke drive D:\\ tanpa menghilangkan berkas aslinya.",
      exampleCmd: "C:\\SERVER> copy kunci.dat BACKUP",
      exampleOutput: "        1 file(s) copied."
    },
    {
      cmd: "ren",
      title: "REN",
      category: "MANAJEMEN",
      shortDesc: "Mengubah nama berkas atau direktori.",
      syntax: "ren <nama_lama> <nama_baru>",
      survivalNote:
        "Mengonversi nama atau ekstensi berkas (misalnya kunci.dat menjadi akses.key) agar dikenali modul gerbang pintu.",
      exampleCmd: "C:\\SERVER> ren kunci.dat akses.key",
      exampleOutput: "Berkas kunci.dat diubah menjadi akses.key."
    },
    {
      cmd: "del",
      title: "DEL",
      category: "MANAJEMEN",
      shortDesc: "Menghapus berkas atau pola berkas dari sistem.",
      syntax: "del <target_atau_wildcard>",
      survivalNote:
        "Membersihkan berkas pengunci (.tmp) atau log pelacak (.log). Berkas sistem terproteksi tidak dapat dihapus sembarangan.",
      exampleCmd: "C:\\SERVER> del lock.tmp",
      exampleOutput: "Berkas lock.tmp berhasil dihapus."
    },
    {
      cmd: "move",
      title: "MOVE",
      category: "MANAJEMEN",
      shortDesc: "Memindahkan berkas secara utuh ke folder lain.",
      syntax: "move <sumber> <tujuan>",
      survivalNote:
        "Mengevakuasi berkas inti ke zona aman tanpa meninggalkan salinan di lokasi berbahaya.",
      exampleCmd: "C:\\> move inti.sys SAFEZONE",
      exampleOutput: "        1 file(s) moved."
    },
    {
      cmd: "rd",
      title: "RD",
      category: "MANAJEMEN",
      shortDesc: "Menghapus direktori yang sudah kosong.",
      syntax: "rd <nama_folder>",
      survivalNote:
        "Memusnahkan direktori kosong yang mengganggu port sistem. Direktori yang masih berisi berkas akan ditolak.",
      exampleCmd: "C:\\> rd TEMP",
      exampleOutput: "Direktori TEMP berhasil dihapus."
    },
    {
      cmd: "cls",
      title: "CLS",
      category: "TAKTIK",
      shortDesc: "Membersihkan seluruh teks pada layar terminal.",
      syntax: "cls",
      survivalNote:
        "Menghapus jejak perintah di layar sebelum audit keamanan memindai terminal atau sebagai langkah pembersihan akhir.",
      exampleCmd: "C:\\SERVER> cls",
      exampleOutput: "[Layar terminal dibersihkan — prompt siap]"
    },
    {
      cmd: "*",
      title: "WILDCARD (*)",
      category: "TAKTIK",
      shortDesc: "Karakter pengganti untuk operasi massal banyak berkas.",
      syntax: "del *.log   atau   copy *.key D:\\",
      survivalNote:
        "Simbol bintang (*) mewakili karakter apa saja. Sangat krusial untuk menyapu semua .log atau menyalin semua .key sekaligus!",
      exampleCmd: "C:\\> del *.log",
      exampleOutput: "        4 file(s) deleted."
    },
    {
      cmd: "echo",
      title: "ECHO >",
      category: "TAKTIK",
      shortDesc: "Menulis teks sinyal darurat langsung ke dalam berkas baru.",
      syntax: "echo <TEKS> > <nama_file>",
      survivalNote:
        "Menghasilkan berkas pemicu (payload teks) secara instan tanpa membuka editor teks terpisah.",
      exampleCmd: "C:\\VAULT\\OMEGA> echo OPEN > sos.txt",
      exampleOutput: "Stream ditulis ke sos.txt [OPEN]."
    }
  ];

  /* -------------------- WEB AUDIO API ENGINE -------------------- */
  const AudioEngine = {
    ctx: null,
    enabled: true,

    getOrCreateRawContext() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        if (BgmEngine) {
          BgmEngine.attachContext(this.ctx);
        }
        return this.ctx;
      } catch (e) {
        return null;
      }
    },

    ensureContext() {
      if (!this.enabled) return null;
      return this.getOrCreateRawContext();
    },

    playKeyClick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const pitch = 780 + Math.random() * 240;
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.022);

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.026);
    },

    playBeepSuccess() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const notes = [880, 1318.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.085;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      });
    },

    playErrorBuzzer() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.linearRampToValueAtTime(105, now + 0.22);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    },

    playRadioChirp() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.setValueAtTime(1180, now + 0.03);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    },

    playBiosBeep() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1020, now);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },

    playDiskSeek() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      [0, 0.048].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(idx === 0 ? 290 : 360, now + offset);
        osc.frequency.exponentialRampToValueAtTime(95, now + offset + 0.025);
        gain.gain.setValueAtTime(0.035, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.028);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.03);
      });
    },

    playComboChime(streak) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const baseFreq = Math.min(1560, 660 + streak * 75);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.09);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },

    playBlastDoorOpen() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Heavy hydraulic rumble (filtered noise buffer)
      const duration = 1.6;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.65;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.linearRampToValueAtTime(85, now + 1.4);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.15);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);

      // 2. Pneumatic steel clank sub-bass
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = "sawtooth";
      subOsc.frequency.setValueAtTime(95, now);
      subOsc.frequency.exponentialRampToValueAtTime(38, now + 0.9);
      subGain.gain.setValueAtTime(0.18, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 1.0);

      // 3. Clearance unlocked fanfare chime
      const fanfare = [523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const start = now + 0.85 + idx * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    }
  };

  /* -------------------- STORAGE HELPERS -------------------- */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignore quota errors gracefully
    }
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* -------------------- VERCEL API CLIENT -------------------- */
  const ApiClient = {
    isHttp() {
      return window.location.protocol === "http:" || window.location.protocol === "https:";
    },
    async request(path, options) {
      if (!this.isHttp()) {
        return { available: false, ok: false, status: 0, data: null };
      }
      const opts = options || {};
      const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
      if (appState.adminPin) {
        headers["x-admin-pin"] = appState.adminPin;
      }
      try {
        const res = await fetch(path, {
          method: opts.method || "GET",
          headers: headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
        });
        const ctype = res.headers.get("content-type") || "";
        if (!ctype.includes("application/json")) {
          return { available: false, ok: false, status: res.status, data: null };
        }
        const data = await res.json();
        return { available: true, ok: res.ok, status: res.status, data: data };
      } catch (e) {
        return { available: false, ok: false, status: 0, data: null };
      }
    }
  };

  /* -------------------- APPLICATION STATE -------------------- */
  const appState = {
    settings: Object.assign({}, DEFAULT_SETTINGS, loadJSON(STORAGE_KEYS.SETTINGS, {})),
    manualMode: "browse", // "browse" | "briefing"
    selectedManualCmd: "dir",
    manualFilter: "ALL",
    cloudConnected: false,
    apiServerAvailable: false,
    apiServerChecked: false,
    cloudCustomStages: null,
    cloudReports: null,
    cloudHofRecords: null,
    adminPin: "",
    pendingAdminAction: null,
    game: {
      active: false,
      paused: false,
      transitioning: false,
      callsign: "",
      division: "",
      stages: [],
      stageIndex: 0,
      fs: null,
      cwd: "C:\\",
      integrity: 100,
      elapsedSec: 0,
      timerHandle: null,
      typewriterHandle: null,
      fullNarrative: "",
      commandHistory: [],
      historyCursor: -1,
      stageExecutedCmds: new Set(),
      stageExecutedWildcards: new Set(),
      stageFilesRead: new Set(),
      lastCommandBase: "",
      lastCommandUsedWildcard: false,
      streak: 0,
      stageErrors: 0,
      // Stealth Telemetry
      totalErrors: 0,
      hintsUsed: 0,
      hintUsedPerStage: {},
      weakCommands: {}, // { cmd: { errors: number, hints: number } }
      categoryErrors: { Navigasi: 0, Inspeksi: 0, "Manajemen File": 0 },
      categoryHints: { Navigasi: 0, Inspeksi: 0, "Manajemen File": 0 },
      lastRunId: null
    },
    confirmCallback: null
  };

  /* -------------------- DOM REFERENCES -------------------- */
  const $ = (id) => document.getElementById(id);

  const views = {
    menu: $("view-menu"),
    manual: $("view-manual"),
    howto: $("view-howto"),
    settings: $("view-settings"),
    hof: $("view-hof"),
    game: $("view-game"),
    debrief: $("view-debrief")
  };

  /* -------------------- INITIALIZATION -------------------- */
  function init() {
    initBgmIntegration();
    applySettings();
    restoreLastAgent();
    updateCustomStageBadge();
    syncCloudStages();
    bindMenuEvents();
    bindManualEvents();
    bindSettingsEvents();
    bindHofEvents();
    bindGameplayEvents();
    bindDebriefEvents();
    bindModalEvents();
    bindAdminEvents();
  }

  function initBgmIntegration() {
    if (!BgmEngine) return;
    BgmEngine.onStateChange = updateBgmStatusUI;

    // Unlock Web Audio Context seamlessly on first user interaction
    const unlockAudioOnGesture = () => {
      if (appState.settings.bgm || appState.settings.sfx) {
        const ctx = AudioEngine.getOrCreateRawContext();
        if (ctx && appState.settings.bgm && !BgmEngine.isPlaying) {
          BgmEngine.start();
        }
      }
    };
    document.addEventListener("pointerdown", unlockAudioOnGesture, { passive: true });
    document.addEventListener("keydown", unlockAudioOnGesture, { passive: true });
  }

  function updateBgmStatusUI() {
    if (!BgmEngine) return;
    const isOn = Boolean(appState.settings.bgm);
    const isPlaying = isOn && BgmEngine.isPlaying;
    const trackInfo = BgmEngine.getCurrentTrackInfo();

    const pills = [
      { btn: $("btn-menu-bgm"), label: $("menu-bgm-label") },
      { btn: $("btn-quick-bgm"), label: $("quick-bgm-label") }
    ];
    pills.forEach(({ btn, label }) => {
      if (!btn || !label) return;
      label.textContent = isOn ? "BGM: ON" : "BGM: OFF";
      btn.classList.toggle("playing", isPlaying);
      btn.classList.toggle("muted", !isOn);
      btn.classList.toggle("active", isOn);
    });

    const ticker = $("bgm-track-ticker");
    if (ticker) {
      ticker.textContent = isOn ? "♫ " + trackInfo.label : "♫ BGM: STANDBY (MUTED)";
    }
  }

  function toggleBgmQuick() {
    appState.settings.bgm = !appState.settings.bgm;
    if (appState.settings.bgm) {
      AudioEngine.getOrCreateRawContext();
    }
    saveSettings();
    if (appState.settings.sfx) AudioEngine.playKeyClick();
  }

  function syncGameplayBgmMood() {
    if (!BgmEngine || !appState.game.active) return;
    const g = appState.game;
    const highTension = g.stageIndex >= 6 || g.integrity < 45;
    BgmEngine.setScene(highTension ? "overdrive" : "infiltration");
  }

  function applySettings() {
    const html = document.documentElement;
    html.setAttribute("data-theme", appState.settings.theme);
    html.setAttribute("data-crt", appState.settings.crt ? "on" : "off");
    html.setAttribute("data-font", appState.settings.font);
    AudioEngine.enabled = Boolean(appState.settings.sfx);

    if (BgmEngine) {
      BgmEngine.setVolume(appState.settings.bgmVolume ?? 65);
      BgmEngine.setMode(appState.settings.bgmTrack || "auto");
      BgmEngine.setEnabled(Boolean(appState.settings.bgm), () =>
        AudioEngine.ctx ? AudioEngine.getOrCreateRawContext() : null
      );
    }

    // Sync Settings UI buttons
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === appState.settings.theme);
    });
    document.querySelectorAll("[data-font-choice]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fontChoice === appState.settings.font);
    });

    const bgmBtn = $("toggle-bgm");
    if (bgmBtn) {
      const bgmOn = Boolean(appState.settings.bgm);
      bgmBtn.textContent = bgmOn ? "ON" : "OFF";
      bgmBtn.classList.toggle("active", bgmOn);
      bgmBtn.setAttribute("aria-pressed", String(bgmOn));
    }

    const volSlider = $("slider-bgm-volume");
    const volLabel = $("bgm-volume-label");
    const volVal = appState.settings.bgmVolume ?? 65;
    if (volSlider) volSlider.value = String(volVal);
    if (volLabel) volLabel.textContent = volVal + "%";

    const trackSelect = $("select-bgm-track");
    if (trackSelect) trackSelect.value = appState.settings.bgmTrack || "auto";

    const sfxBtn = $("toggle-sfx");
    sfxBtn.textContent = appState.settings.sfx ? "ON" : "OFF";
    sfxBtn.classList.toggle("active", appState.settings.sfx);
    sfxBtn.setAttribute("aria-pressed", String(appState.settings.sfx));

    const crtBtn = $("toggle-crt");
    crtBtn.textContent = appState.settings.crt ? "ON" : "OFF";
    crtBtn.classList.toggle("active", appState.settings.crt);
    crtBtn.setAttribute("aria-pressed", String(appState.settings.crt));

    const quickSfx = $("btn-quick-sfx");
    if (quickSfx) {
      quickSfx.textContent = appState.settings.sfx ? "SFX: ON" : "SFX: OFF";
    }

    updateBgmStatusUI();
  }

  function saveSettings() {
    saveJSON(STORAGE_KEYS.SETTINGS, appState.settings);
    applySettings();
  }

  function restoreLastAgent() {
    const last = loadJSON(STORAGE_KEYS.LAST_AGENT, null);
    if (last) {
      if (last.callsign) $("input-callsign").value = last.callsign;
      if (last.division) $("input-division").value = last.division;
    }
  }

  function getCustomStageList() {
    if (Array.isArray(appState.cloudCustomStages)) {
      return appState.cloudCustomStages;
    }
    return loadJSON(STORAGE_KEYS.CUSTOM_STAGES, []);
  }

  function getActiveCampaignStages() {
    const rawCustom = getCustomStageList();
    const compiledCustom = rawCustom.map((item, idx) => {
      const cloned = Object.assign({}, item, {
        id: StagesAPI.BUILTIN_STAGES.length + idx + 1
      });
      return StagesAPI.compileCustomStage(cloned);
    });
    return [...StagesAPI.BUILTIN_STAGES, ...compiledCustom];
  }

  function updateCustomStageBadge() {
    const custom = getCustomStageList();
    const el = $("custom-stage-indicator");
    if (custom.length > 0) {
      el.textContent = "ACTIVE LAYERS: " + (StagesAPI.BUILTIN_STAGES.length + custom.length) + " (+" + custom.length + " CUSTOM)";
    } else {
      el.textContent = "ACTIVE LAYERS: " + StagesAPI.BUILTIN_STAGES.length;
    }
  }

  async function syncCloudStages() {
    const res = await ApiClient.request("/api/stages", { method: "GET" });
    appState.apiServerChecked = true;
    appState.apiServerAvailable = res.available;
    if (res.available && res.ok && res.data && res.data.configured) {
      appState.cloudConnected = true;
      appState.cloudCustomStages = Array.isArray(res.data.stages) ? res.data.stages : [];
      updateCustomStageBadge();
    }
  }

  /* -------------------- SPA NAVIGATION -------------------- */
  function showView(name) {
    Object.keys(views).forEach((key) => {
      const el = views[key];
      if (key === name) {
        el.classList.remove("hidden");
        el.classList.add("view-active");
      } else {
        el.classList.add("hidden");
        el.classList.remove("view-active");
      }
    });

    if (BgmEngine) {
      if (name === "debrief") {
        BgmEngine.setMuffled(false);
        BgmEngine.setScene("victory");
      } else if (name === "game") {
        BgmEngine.setMuffled(false);
        syncGameplayBgmMood();
      } else if (!appState.game.active) {
        BgmEngine.setMuffled(false);
        BgmEngine.setScene("lobby");
      }
    }
  }

  /* -------------------- 1. MAIN MENU EVENTS -------------------- */
  function bindMenuEvents() {
    $("btn-play").addEventListener("click", () => {
      const callsign = $("input-callsign").value.trim();
      const division = $("input-division").value.trim();
      const errEl = $("menu-auth-error");

      if (!callsign || !division) {
        errEl.classList.remove("hidden");
        triggerGlitch();
        AudioEngine.playErrorBuzzer();
        return;
      }

      errEl.classList.add("hidden");
      appState.game.callsign = callsign;
      appState.game.division = division;
      saveJSON(STORAGE_KEYS.LAST_AGENT, { callsign, division });
      AudioEngine.playBeepSuccess();
      openFieldManual("briefing");
    });

    $("btn-manual").addEventListener("click", () => {
      AudioEngine.playRadioChirp();
      openFieldManual("browse");
    });

    $("btn-howto").addEventListener("click", () => {
      AudioEngine.playRadioChirp();
      showView("howto");
    });

    $("btn-settings").addEventListener("click", () => {
      AudioEngine.playRadioChirp();
      showView("settings");
    });

    $("btn-hof").addEventListener("click", () => {
      AudioEngine.playRadioChirp();
      renderHallOfFame();
      showView("hof");
    });

    $("btn-howto-back").addEventListener("click", () => showView("menu"));
    $("btn-settings-back").addEventListener("click", () => showView("menu"));
    $("btn-hof-back").addEventListener("click", () => showView("menu"));

    const menuBgmBtn = $("btn-menu-bgm");
    if (menuBgmBtn) {
      menuBgmBtn.addEventListener("click", toggleBgmQuick);
    }
  }

  /* -------------------- 2. FIELD MANUAL -------------------- */
  function openFieldManual(mode) {
    appState.manualMode = mode;
    const ctaWrap = $("manual-briefing-cta");
    const subtitle = $("manual-subtitle");
    if (mode === "briefing") {
      ctaWrap.classList.remove("hidden");
      subtitle.textContent =
        "BRIEFING WAJIB AGEN (" +
        appState.game.callsign +
        "): Pelajari protokol survival di bawah ini, lalu tekan ENTER SERVER ROOM.";
    } else {
      ctaWrap.classList.add("hidden");
      subtitle.textContent =
        "Buku saku teknisi untuk bertahan hidup di ruang server 1998. Klik kartu untuk simulasi perintah.";
    }
    renderManualCards();
    renderManualInspector(appState.selectedManualCmd);
    showView("manual");
  }

  function bindManualEvents() {
    $("btn-manual-back").addEventListener("click", () => showView("menu"));

    $("btn-enter-server").addEventListener("click", () => {
      runBiosBootSequence(() => {
        startNewMission();
      });
    });

    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        appState.manualFilter = tab.dataset.filter;
        renderManualCards();
      });
    });
  }

  function renderManualCards() {
    const grid = $("manual-cards-grid");
    const filtered = FIELD_MANUAL_CARDS.filter(
      (c) => appState.manualFilter === "ALL" || c.category === appState.manualFilter
    );

    grid.innerHTML = "";
    filtered.forEach((card) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-card" + (card.cmd === appState.selectedManualCmd ? " selected" : "");
      const catIcon = RETRO_ICONS[card.category] || RETRO_ICONS.NAVIGASI;
      btn.innerHTML =
        '<div class="cmd-card-title"><span class="cmd-card-icon">' +
        catIcon +
        "<span>" +
        escapeHtml(card.title) +
        '</span></span><span class="cmd-card-cat">' +
        escapeHtml(card.category) +
        '</span></div><p class="cmd-card-desc">' +
        escapeHtml(card.shortDesc) +
        "</p>";
      btn.addEventListener("click", () => {
        AudioEngine.playKeyClick();
        appState.selectedManualCmd = card.cmd;
        renderManualCards();
        renderManualInspector(card.cmd);
      });
      grid.appendChild(btn);
    });
  }

  function renderManualInspector(cmdKey) {
    const card = FIELD_MANUAL_CARDS.find((c) => c.cmd === cmdKey) || FIELD_MANUAL_CARDS[0];
    $("inspector-cat-badge").textContent = card.category;
    const illust = CATEGORY_ILLUST_MAP[card.category] || CATEGORY_ILLUST_MAP.NAVIGASI;
    $("inspector-content").innerHTML =
      '<div class="inspector-illust-banner">' +
      '<img src="' +
      escapeHtml(illust.img) +
      '" alt="' +
      escapeHtml(card.category) +
      '" class="retro-illust" />' +
      '<div class="illust-hud-top"><span class="cctv-chip">' +
      escapeHtml(illust.tag) +
      "</span></div>" +
      "</div>" +
      '<h3 style="margin:0 0 6px;color:var(--accent)">' +
      escapeHtml(card.title) +
      "</h3>" +
      '<p style="margin:0 0 10px">' +
      escapeHtml(card.survivalNote) +
      "</p>" +
      '<div style="font-size:0.86em;margin-bottom:8px"><strong>SINTAKS:</strong> <code>' +
      escapeHtml(card.syntax) +
      "</code></div>" +
      '<div class="sim-terminal-preview"><div>&gt; ' +
      escapeHtml(card.exampleCmd) +
      "</div><div style='margin-top:6px;opacity:0.9'>" +
      escapeHtml(card.exampleOutput) +
      "</div></div>";
  }

  /* -------------------- 3. SETTINGS -------------------- */
  function bindSettingsEvents() {
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.settings.theme = btn.dataset.themeChoice;
        saveSettings();
        AudioEngine.playKeyClick();
      });
    });

    document.querySelectorAll("[data-font-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.settings.font = btn.dataset.fontChoice;
        saveSettings();
        AudioEngine.playKeyClick();
      });
    });

    const bgmToggle = $("toggle-bgm");
    if (bgmToggle) {
      bgmToggle.addEventListener("click", () => {
        appState.settings.bgm = !appState.settings.bgm;
        if (appState.settings.bgm) {
          AudioEngine.getOrCreateRawContext();
        }
        saveSettings();
        if (appState.settings.sfx) AudioEngine.playBeepSuccess();
      });
    }

    const bgmSlider = $("slider-bgm-volume");
    if (bgmSlider) {
      bgmSlider.addEventListener("input", () => {
        const val = Number(bgmSlider.value);
        appState.settings.bgmVolume = val;
        const lbl = $("bgm-volume-label");
        if (lbl) lbl.textContent = val + "%";
        if (BgmEngine) BgmEngine.setVolume(val);
        saveJSON(STORAGE_KEYS.SETTINGS, appState.settings);
      });
    }

    const bgmTrackSel = $("select-bgm-track");
    if (bgmTrackSel) {
      bgmTrackSel.addEventListener("change", () => {
        appState.settings.bgmTrack = bgmTrackSel.value;
        AudioEngine.getOrCreateRawContext();
        saveSettings();
        if (appState.settings.sfx) AudioEngine.playRadioChirp();
      });
    }

    $("toggle-sfx").addEventListener("click", () => {
      appState.settings.sfx = !appState.settings.sfx;
      saveSettings();
      if (appState.settings.sfx) AudioEngine.playBeepSuccess();
    });

    $("toggle-crt").addEventListener("click", () => {
      appState.settings.crt = !appState.settings.crt;
      saveSettings();
      AudioEngine.playKeyClick();
    });

    $("btn-reset-data").addEventListener("click", () => {
      openConfirmModal(
        "Seluruh data Hall of Fame, stage kustom, dan rekaman lokal akan dihapus permanen. Lanjutkan?",
        () => {
          localStorage.removeItem(STORAGE_KEYS.HOF);
          localStorage.removeItem(STORAGE_KEYS.REPORTS);
          localStorage.removeItem(STORAGE_KEYS.CUSTOM_STAGES);
          localStorage.removeItem(STORAGE_KEYS.LAST_AGENT);
          appState.settings = Object.assign({}, DEFAULT_SETTINGS);
          saveSettings();
          updateCustomStageBadge();
          AudioEngine.playBeepSuccess();
        }
      );
    });
  }

  /* -------------------- 4. HALL OF FAME -------------------- */
  function bindHofEvents() {
    $("hof-filter-division").addEventListener("change", renderHallOfFameTable);
  }

  async function renderHallOfFame() {
    renderHallOfFameTable();
    const badge = $("hof-sync-badge");
    if (badge) badge.textContent = appState.cloudConnected ? "CLOUD DB" : "LOCAL ARCHIVE";

    const res = await ApiClient.request("/api/hof", { method: "GET" });
    if (res.available && res.ok && res.data && res.data.configured) {
      appState.cloudConnected = true;
      appState.cloudHofRecords = Array.isArray(res.data.records) ? res.data.records : [];
      if (badge) badge.textContent = "CLOUD DB CONNECTED";
      renderHallOfFameTable();
    } else {
      appState.cloudHofRecords = null;
      if (badge) badge.textContent = "LOCAL ARCHIVE";
    }
  }

  function renderHallOfFameTable() {
    const localRecords = loadJSON(STORAGE_KEYS.HOF, []);
    let records = localRecords;
    if (Array.isArray(appState.cloudHofRecords)) {
      const seen = new Set(appState.cloudHofRecords.map((r) => r.id));
      const unsyncedLocal = localRecords.filter((r) => r.id && !seen.has(r.id));
      records = appState.cloudHofRecords.concat(unsyncedLocal);
    }

    const select = $("hof-filter-division");
    const currentFilter = select.value || "ALL";

    // Rebuild division options
    const divisions = Array.from(new Set(records.map((r) => r.division))).sort();
    select.innerHTML = '<option value="ALL">SEMUA DIVISION / SECTOR</option>';
    divisions.forEach((div) => {
      const opt = document.createElement("option");
      opt.value = div;
      opt.textContent = div;
      if (div === currentFilter) opt.selected = true;
      select.appendChild(opt);
    });

    const filtered = records
      .filter((r) => select.value === "ALL" || r.division === select.value)
      .sort((a, b) => {
        if (b.integrity !== a.integrity) return b.integrity - a.integrity;
        return a.timeSec - b.timeSec;
      });

    const tbody = $("hof-tbody");
    const emptyEl = $("hof-empty");
    tbody.innerHTML = "";

    if (filtered.length === 0) {
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    filtered.forEach((row, idx) => {
      const tr = document.createElement("tr");
      if (row.id && row.id === appState.game.lastRunId) {
        tr.className = "highlight-row";
      }
      tr.innerHTML =
        "<td>" +
        (idx + 1) +
        "</td><td><strong>" +
        escapeHtml(row.callsign) +
        "</strong></td><td>" +
        escapeHtml(row.division) +
        '</td><td><span class="rank-pill rank-' +
        escapeHtml(row.rank) +
        '">' +
        escapeHtml(row.rank) +
        "</span></td><td>" +
        row.integrity +
        "%</td><td>" +
        formatTime(row.timeSec) +
        "</td><td>" +
        escapeHtml(formatDateShort(row.dateIso)) +
        "</td>";
      tbody.appendChild(tr);
    });
  }

  /* -------------------- 1998 BIOS BOOT & CRT HARDWARE ANIMATIONS -------------------- */
  let biosTimers = [];
  let biosActiveSkipHandler = null;

  function clearBiosTimers() {
    biosTimers.forEach((t) => clearTimeout(t));
    biosTimers = [];
    if (biosActiveSkipHandler) {
      document.removeEventListener("keydown", biosActiveSkipHandler);
      biosActiveSkipHandler = null;
    }
  }

  function triggerCrtPowerOn() {
    document.body.classList.remove("crt-poweron");
    void document.body.offsetWidth;
    document.body.classList.add("crt-poweron");
    setTimeout(() => document.body.classList.remove("crt-poweron"), 560);
  }

  function runBiosBootSequence(onComplete) {
    clearBiosTimers();
    const overlay = $("bios-boot-overlay");
    const memEl = $("bios-mem-counter");
    const linesEl = $("bios-post-lines");
    const fillEl = $("bios-progress-fill");
    const pctEl = $("bios-pct");
    const statusEl = $("bios-stage-status");
    const skipBtn = $("btn-skip-bios");

    if (!overlay || !linesEl) {
      triggerCrtPowerOn();
      onComplete();
      return;
    }

    linesEl.innerHTML = "";
    if (memEl) memEl.textContent = "00064K";
    if (fillEl) fillEl.style.width = "0%";
    if (pctEl) pctEl.textContent = "0%";
    if (statusEl) statusEl.textContent = "POST HARDWARE DIAGNOSTICS...";

    overlay.classList.remove("hidden", "bios-closing");
    AudioEngine.playBiosBeep();

    let finished = false;
    const finishBoot = () => {
      if (finished) return;
      finished = true;
      clearBiosTimers();
      overlay.classList.add("bios-closing");
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.classList.remove("bios-closing");
        triggerCrtPowerOn();
        AudioEngine.playBeepSuccess();
        onComplete();
      }, 210);
    };

    if (skipBtn) {
      skipBtn.onclick = (e) => {
        e.stopPropagation();
        finishBoot();
      };
    }
    overlay.onclick = finishBoot;

    biosActiveSkipHandler = (e) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        finishBoot();
      }
    };
    document.addEventListener("keydown", biosActiveSkipHandler);

    // Rapid RAM Counter ticks (64K -> 65536K OK)
    const ramSteps = [4096, 16384, 32768, 49152, 65536];
    ramSteps.forEach((kb, idx) => {
      biosTimers.push(
        setTimeout(() => {
          if (memEl) {
            memEl.textContent = String(kb).padStart(5, "0") + "K" + (kb === 65536 ? " OK" : "");
          }
          AudioEngine.playKeyClick();
        }, 130 * (idx + 1))
      );
    });

    const callsign = (appState.game.callsign || "AGENT").toUpperCase();
    const division = (appState.game.division || "SECTOR-09").toUpperCase();

    const postSchedule = [
      {
        at: 320,
        pct: 22,
        status: "CHECKING CPU & SYSTEM BUS...",
        text: "Main Processor : Pentium(R) II-MMX 333MHz ............... ",
        disk: false
      },
      {
        at: 720,
        pct: 45,
        status: "SPINNING UP QUANTUM IDE DRIVE...",
        text: "Primary Master : QUANTUM FIREBALL 2.1GB LBA .............. ",
        disk: true
      },
      {
        at: 1150,
        pct: 68,
        status: "MOUNTING VIRTUAL FAT16 PARTITIONS...",
        text: "Mounting FAT16 Volumes [C:\\SERVER_98, D:\\VAULT_AUX] ...... ",
        disk: true
      },
      {
        at: 1580,
        pct: 86,
        status: "AUTHENTICATING OPERATIVE CREDENTIALS...",
        text: "Operative Auth : " + escapeHtml(callsign + " // " + division) + " .......... ",
        disk: false
      },
      {
        at: 2000,
        pct: 100,
        status: "BOOTING MS-DOS 6.22 EMERGENCY SHELL...",
        text: "Starting MS-DOS 6.22 Kernel [LOCKDOWN OVERRIDE] ......... ",
        disk: true
      }
    ];

    postSchedule.forEach((step) => {
      biosTimers.push(
        setTimeout(() => {
          if (fillEl) fillEl.style.width = step.pct + "%";
          if (pctEl) pctEl.textContent = step.pct + "%";
          if (statusEl) statusEl.textContent = step.status;

          const row = document.createElement("div");
          row.className = "bios-line";
          row.innerHTML = step.text + '<span class="ok-tag">[OK]</span>';
          linesEl.appendChild(row);

          if (step.disk) AudioEngine.playDiskSeek();
          else AudioEngine.playRadioChirp();
        }, step.at)
      );
    });

    biosTimers.push(setTimeout(finishBoot, 2500));
  }

  function triggerHddActivity(withSound) {
    const led = $("hdd-led");
    if (withSound) AudioEngine.playDiskSeek();
    if (!led) return;
    led.classList.add("active");
    setTimeout(() => led.classList.remove("active"), 70);
    setTimeout(() => led.classList.add("active"), 120);
    setTimeout(() => led.classList.remove("active"), 215);
  }

  function updateComboStreakUI(animatePop) {
    const badge = $("combo-streak-badge");
    if (!badge) return;
    const streak = appState.game.comboStreak || 0;
    if (streak < 2) {
      badge.classList.add("hidden");
      badge.classList.remove("streak-hot", "streak-pop");
      return;
    }
    badge.classList.remove("hidden");
    badge.textContent = streak >= 5 ? "OVERCLOCK x" + streak + "!" : "STREAK x" + streak;
    badge.classList.toggle("streak-hot", streak >= 5);
    if (animatePop) {
      badge.classList.remove("streak-pop");
      void badge.offsetWidth;
      badge.classList.add("streak-pop");
    }
  }

  /* -------------------- 5. GAMEPLAY MISSION ENGINE -------------------- */
  function startNewMission() {
    const g = appState.game;
    g.active = true;
    g.paused = false;
    g.transitioning = false;
    g.stages = getActiveCampaignStages();
    g.stageIndex = 0;
    g.integrity = 100;
    g.elapsedSec = 0;
    g.streak = 0;
    g.stageErrors = 0;
    g.commandHistory = [];
    g.historyCursor = -1;
    g.comboStreak = 0;
    g.streakSeenCmds = new Set();
    g.totalErrors = 0;
    g.hintsUsed = 0;
    g.hintUsedPerStage = {};
    g.weakCommands = {};
    g.categoryErrors = { Navigasi: 0, Inspeksi: 0, "Manajemen File": 0 };
    g.categoryHints = { Navigasi: 0, Inspeksi: 0, "Manajemen File": 0 };
    g.lastRunId = null;
    updateComboStreakUI(false);

    $("hud-agent-info").textContent = g.callsign.toUpperCase() + " // " + g.division.toUpperCase();
    $("terminal-output").innerHTML = "";

    pushTermLine("BIOS_CHK OK // FAC-1998-SRV09 EMERGENCY SHELL INITIALIZED.", "sys-info");
    pushTermLine(
      "AGENT: " + g.callsign + " | SECTOR: " + g.division + " | Ketik 'help' jika butuh daftar perintah dasar.",
      "sys-info"
    );
    pushTermLine("", "sys-divider");

    loadStage(0);
    showView("game");
    startTimer();
    focusTerminalInput();
  }

  function loadStage(index) {
    const g = appState.game;
    const stage = g.stages[index];
    if (!stage) return;

    g.stageIndex = index;
    g.fs = deepClone(stage.initialFS);
    g.cwd = stage.startPath || "C:\\";
    g.stageExecutedCmds = new Set();
    g.stageExecutedWildcards = new Set();
    g.stageFilesRead = new Set();
    g.streakSeenCmds = new Set();
    g.lastCommandBase = "";
    g.lastCommandUsedWildcard = false;
    g.stageErrors = 0;

    const breachBanner = $("layer-breach-banner");
    if (breachBanner) {
      breachBanner.classList.add("hidden");
      breachBanner.classList.remove("animating");
    }

    $("stage-badge").textContent =
      "LAYER " + String(index + 1).padStart(2, "0") + " / " + String(g.stages.length).padStart(2, "0");
    $("stage-category-chip").textContent = (stage.kategori || "OPS").toUpperCase();
    $("stage-title").textContent = stage.judul.toUpperCase();
    $("stage-objective").textContent = stage.objektif;

    // Reset Hint box
    $("intel-box").classList.add("hidden");
    $("intel-text").textContent = "";

    renderNeonLamps();
<<<<<<< HEAD
    renderRoomViewport();
    renderVfsRadar();
    updateStreakUI();
=======
    renderStageIllustration(stage, index);
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
    updateIntegrityUI();
    updatePromptUI();
    renderVfsVisualStrip();
    renderChecklist();
    syncGameplayBgmMood();
    playTypewriterNarrative(stage.narasi);
    AudioEngine.playRadioChirp();
  }

<<<<<<< HEAD
  function updateStreakUI() {
    const el = $("hud-streak-badge");
    if (!el) return;
    const s = appState.game.streak || 0;
    el.textContent = "STREAK x" + s;
    el.classList.toggle("hot", s >= 2);
  }

  function renderRoomViewport() {
    const g = appState.game;
    const grid = $("blast-bolts-grid");
    const status = $("blast-door-status");
    const beacon = $("room-beacon");
    if (!grid || !status || !beacon) return;

    const total = Math.max(10, g.stages.length || 10);
    grid.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const bolt = document.createElement("div");
      bolt.className = "door-bolt" + (i < g.stageIndex ? " unlocked" : "");
      bolt.title = "Kunci Hidrolik #" + (i + 1);
      grid.appendChild(bolt);
    }

    if (g.stageIndex >= g.stages.length - 1) {
      status.textContent = "FINAL LOCK (" + g.stageIndex + "/" + total + ")";
      status.classList.add("ready");
    } else {
      status.textContent = "LOCKED (" + g.stageIndex + "/" + total + ")";
      status.classList.remove("ready");
    }

    beacon.classList.remove("alert-warn", "alert-crit");
    if (g.integrity < 30) beacon.classList.add("alert-crit");
    else if (g.integrity < 85) beacon.classList.add("alert-warn");
  }

  function renderVfsRadar() {
    const g = appState.game;
    const grid = $("vfs-radar-grid");
    const cwdLabel = $("radar-cwd-label");
    const btnC = $("radar-drive-c");
    const btnD = $("radar-drive-d");
    if (!grid || !cwdLabel) return;

    cwdLabel.textContent = g.cwd;
    const activeDrive = g.cwd.slice(0, 2).toUpperCase();
    if (btnC) btnC.classList.toggle("active", activeDrive === "C:");
    if (btnD) btnD.classList.toggle("active", activeDrive === "D:");

    const dirNode = StagesAPI.getNode(g.fs, g.cwd);
    grid.innerHTML = "";
    if (!dirNode || dirNode.type !== "dir" || !dirNode.children) {
      grid.innerHTML = '<span class="muted-text" style="font-size:0.78em">Direktori kosong.</span>';
      return;
    }

    const entries = Object.keys(dirNode.children)
      .filter((name) => {
        const ch = dirNode.children[name];
        return !(ch && ch.hidden);
      })
      .sort((a, b) => {
        const da = dirNode.children[a].type === "dir" ? 0 : 1;
        const db = dirNode.children[b].type === "dir" ? 0 : 1;
        if (da !== db) return da - db;
        return a.localeCompare(b);
      });

    if (entries.length === 0) {
      grid.innerHTML = '<span class="muted-text" style="font-size:0.78em">(Folder kosong — tidak ada berkas terlihat)</span>';
      return;
    }

    entries.forEach((name) => {
      const node = dirNode.children[name];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "vfs-node-card";

      let tag = "[FILE]";
      if (node.type === "dir") {
        tag = "[DIR]";
        card.classList.add("is-dir");
        card.title = "Klik: sisipkan nama | Klik 2x: buka folder " + name;
      } else if (/\.(key|dat)$/i.test(name)) {
        tag = "[KEY]";
        card.classList.add("is-key");
        card.title = "Klik: sisipkan nama | Klik 2x: baca isi " + name;
      } else if (/\.(log|tmp)$/i.test(name)) {
        tag = "[!]";
        card.classList.add("is-threat");
        card.title = "Berkas target/anomali — klik untuk sisipkan nama";
      } else {
        card.title = "Klik: sisipkan nama | Klik 2x: baca isi " + name;
      }

      card.innerHTML =
        '<span class="vfs-node-tag">' + tag + "</span><span>" + escapeHtml(name) + "</span>";

      card.addEventListener("click", () => {
        if (!g.active || g.paused || g.transitioning) return;
        AudioEngine.playKeyClick();
        const inp = $("terminal-input");
        const cur = inp.value;
        if (!cur) {
          inp.value = name;
        } else if (/\s$/.test(cur)) {
          inp.value = cur + name;
        } else {
          inp.value = cur + " " + name;
        }
        inp.focus();
      });

      card.addEventListener("dblclick", () => {
        if (!g.active || g.paused || g.transitioning) return;
        $("terminal-input").value = "";
        if (node.type === "dir") {
          executeTerminalInput("cd " + name);
        } else {
          executeTerminalInput("type " + name);
        }
      });

      grid.appendChild(card);
    });
=======
  function renderStageIllustration(stage, index) {
    const card = $("stage-scene-card");
    const imgEl = $("stage-scene-img");
    const camEl = $("stage-cam-id");
    const statusEl = $("stage-cam-status");
    const captionEl = $("stage-scene-caption");
    if (!card || !imgEl) return;

    let visual = STAGE_VISUAL_MAP[stage.id];
    if (!visual) {
      const cat = normalizeCategory(stage.kategori);
      const fallbackImg =
        cat === "Manajemen File"
          ? "assets/img/scene_data_vault.jpg"
          : cat === "Inspeksi"
          ? "assets/img/scene_terminal_recon.jpg"
          : "assets/img/scene_firewall_alert.jpg";
      visual = {
        img: fallbackImg,
        cam: "CAM_" + String(index + 1).padStart(2, "0") + " // CUSTOM_SECTOR",
        caption: stage.judul + " — jalankan protokol pada terminal"
      };
    }

    card.classList.remove("cleared-state", "alert-state", "scene-switching");
    if (imgEl.getAttribute("src") !== visual.img) {
      imgEl.setAttribute("src", visual.img);
    }
    void card.offsetWidth;
    card.classList.add("scene-switching");

    if (camEl) {
      camEl.innerHTML = '<span class="rec-dot"></span> ' + escapeHtml(visual.cam);
    }
    if (statusEl) {
      statusEl.textContent = index >= 6 ? "HIGH_SEC" : "LIVE";
    }
    if (captionEl) {
      captionEl.textContent = visual.caption;
    }
  }

  function renderVfsVisualStrip() {
    const strip = $("vfs-visual-strip");
    if (!strip || !appState.game.fs) return;
    const g = appState.game;
    const dirNode = StagesAPI.getNode(g.fs, g.cwd);
    if (!dirNode || dirNode.type !== "dir" || !dirNode.children) {
      strip.innerHTML = "";
      return;
    }

    const visibleNames = Object.keys(dirNode.children).filter((name) => {
      const child = dirNode.children[name];
      return child && !child.hidden;
    });

    visibleNames.sort((a, b) => {
      const ca = dirNode.children[a];
      const cb = dirNode.children[b];
      if (ca.type !== cb.type) return ca.type === "dir" ? -1 : 1;
      return a.localeCompare(b);
    });

    let html =
      '<span class="vfs-strip-label">' +
      RETRO_ICONS.dir +
      "<span>[" +
      escapeHtml(g.cwd) +
      "]</span></span>";

    if (visibleNames.length === 0) {
      html += '<span class="vfs-empty-tag">(Direktori kosong)</span>';
    } else {
      visibleNames.forEach((name) => {
        const node = dirNode.children[name];
        const lower = name.toLowerCase();
        let icon = RETRO_ICONS.doc;
        let cls = "vfs-chip";

        if (node.type === "dir") {
          icon = RETRO_ICONS.dir;
          cls += " is-dir";
        } else if (lower.endsWith(".key")) {
          icon = RETRO_ICONS.key;
          cls += " is-key";
        } else if (lower.endsWith(".sys") || lower.endsWith(".cfg") || lower.endsWith(".ini")) {
          icon = RETRO_ICONS.sys;
        } else if (lower.endsWith(".exe") || lower.endsWith(".bat")) {
          icon = RETRO_ICONS.exe;
        }

        const metaTag = node.type === "dir" ? "DIR" : node.system ? "SYS" : node.readonly ? "R/O" : "FILE";
        html +=
          '<span class="' +
          cls +
          '" title="' +
          escapeHtml(name + " [" + metaTag + "]") +
          '">' +
          icon +
          "<span>" +
          escapeHtml(name) +
          "</span></span>";
      });
    }

    strip.innerHTML = html;
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
  }

  function renderNeonLamps() {
    const bar = $("neon-lamps-bar");
    const g = appState.game;
    bar.innerHTML = "";
    g.stages.forEach((_, idx) => {
      const lamp = document.createElement("div");
      lamp.className = "stage-lamp";
      if (idx < g.stageIndex) lamp.classList.add("done");
      else if (idx === g.stageIndex) lamp.classList.add("active");
      lamp.textContent = String(idx + 1).padStart(2, "0");
      lamp.title = "Layer " + (idx + 1) + ": " + g.stages[idx].judul;
      bar.appendChild(lamp);
    });
  }

  function playTypewriterNarrative(text) {
    const g = appState.game;
    if (g.typewriterHandle) {
      clearInterval(g.typewriterHandle);
      g.typewriterHandle = null;
    }
    g.fullNarrative = text;
    const target = $("radio-narrative");
    const wave = $("codec-wave");
    target.textContent = "";
    if (wave) wave.classList.add("speaking");
    let i = 0;
    g.typewriterHandle = setInterval(() => {
      if (g.paused) {
        if (wave) wave.classList.remove("speaking");
        return;
      }
      if (wave && !wave.classList.contains("speaking")) {
        wave.classList.add("speaking");
      }
      if (i < text.length) {
        target.textContent += text.charAt(i);
        target.scrollTop = target.scrollHeight;
        i++;
      } else {
        clearInterval(g.typewriterHandle);
        g.typewriterHandle = null;
        if (wave) wave.classList.remove("speaking");
      }
    }, 18);
  }

  function skipTypewriter() {
    const g = appState.game;
    if (g.typewriterHandle) {
      clearInterval(g.typewriterHandle);
      g.typewriterHandle = null;
    }
    const wave = $("codec-wave");
    if (wave) wave.classList.remove("speaking");
    $("radio-narrative").textContent = g.fullNarrative;
  }

  function startTimer() {
    stopTimer();
    $("mission-timer").textContent = formatTime(appState.game.elapsedSec);
    appState.game.timerHandle = setInterval(() => {
      if (!appState.game.active || appState.game.paused) return;
      appState.game.elapsedSec++;
      $("mission-timer").textContent = formatTime(appState.game.elapsedSec);
    }, 1000);
  }

  function stopTimer() {
    if (appState.game.timerHandle) {
      clearInterval(appState.game.timerHandle);
      appState.game.timerHandle = null;
    }
  }

  function updatePromptUI() {
    $("terminal-prompt").textContent = appState.game.cwd + ">";
  }

  function updateIntegrityUI() {
    const val = Math.max(0, Math.min(100, appState.game.integrity));
    $("integrity-value").textContent = val + "%";
    const bar = $("integrity-bar");
    bar.style.width = val + "%";
    bar.classList.remove("warn", "critical");

    const alertEl = $("security-alert-level");
    alertEl.className = "";
    if (val >= 85) {
      alertEl.textContent = "NOMINAL";
      alertEl.classList.add("alert-nominal");
    } else if (val >= 60) {
      alertEl.textContent = "ELEVATED";
      alertEl.classList.add("alert-elevated");
      bar.classList.add("warn");
    } else if (val >= 30) {
      alertEl.textContent = "HIGH";
      alertEl.classList.add("alert-high");
      bar.classList.add("warn");
    } else {
      alertEl.textContent = "CRITICAL";
      alertEl.classList.add("alert-critical");
      bar.classList.add("critical");
    }
<<<<<<< HEAD
    renderRoomViewport();
=======

    const sceneCard = $("stage-scene-card");
    if (sceneCard) {
      sceneCard.classList.toggle("alert-state", val < 30);
    }
    syncGameplayBgmMood();
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
  }

  function buildStageContext() {
    const g = appState.game;
    return {
      fs: g.fs,
      cwd: g.cwd,
      lastCommandBase: g.lastCommandBase,
      lastCommandUsedWildcard: g.lastCommandUsedWildcard,
      hasExecuted: (cmd) => g.stageExecutedCmds.has(cmd.toLowerCase()),
      hasExecutedWildcard: (cmd) => g.stageExecutedWildcards.has(cmd.toLowerCase()),
      hasReadFile: (absPath) => g.stageFilesRead.has(absPath.toUpperCase()),
      pushOutput: (text, cls) => pushTermLine(text, cls)
    };
  }

  function renderChecklist() {
    const g = appState.game;
    const stage = g.stages[g.stageIndex];
    if (!stage) return;
    const ctx = buildStageContext();
    const items =
      typeof stage.getChecklist === "function"
        ? stage.getChecklist(ctx)
        : [{ label: stage.objektif, done: Boolean(stage.validate(ctx)) }];

    const list = $("stage-checklist");
    list.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = item.done ? "done" : "";
      li.innerHTML =
        "<span>" + (item.done ? "[✓]" : "[ ]") + "</span><span>" + escapeHtml(item.label) + "</span>";
      list.appendChild(li);
    });
  }

  function bindGameplayEvents() {
    const input = $("terminal-input");

    $("terminal-output").addEventListener("click", focusTerminalInput);

    $("btn-skip-typewriter").addEventListener("click", skipTypewriter);

    const quickBgmBtn = $("btn-quick-bgm");
    if (quickBgmBtn) {
      quickBgmBtn.addEventListener("click", () => {
        toggleBgmQuick();
        focusTerminalInput();
      });
    }

    $("btn-quick-sfx").addEventListener("click", () => {
      appState.settings.sfx = !appState.settings.sfx;
      saveSettings();
      if (appState.settings.sfx) AudioEngine.playKeyClick();
    });

    $("btn-request-intel").addEventListener("click", () => {
      const g = appState.game;
      const stage = g.stages[g.stageIndex];
      if (!stage) return;

      $("intel-box").classList.remove("hidden");
      $("intel-text").textContent = stage.hint;
      AudioEngine.playRadioChirp();

      if (!g.hintUsedPerStage[stage.id]) {
        g.hintUsedPerStage[stage.id] = true;
        g.hintsUsed++;
        const cat = normalizeCategory(stage.kategori);
        g.categoryHints[cat] = (g.categoryHints[cat] || 0) + 1;

        const targetKey = (stage.expectedCommands && stage.expectedCommands[0]) || stage.judul;
        recordWeakCommand(targetKey, 0, 1);

        // Deduct minor signal integrity without exam-like wording
        g.integrity = Math.max(0, g.integrity - 5);
        updateIntegrityUI();
        pushTermLine(
          "[RADIO INTEL] Saluran dekripsi dibuka. Gangguan sinyal mengurangi integritas sistem.",
          "sys-warn"
        );
      }
      focusTerminalInput();
    });

    $("btn-pause").addEventListener("click", () => pauseGame(true));

    // Room viewport click inspect
    const roomVp = $("room-viewport");
    if (roomVp) {
      roomVp.addEventListener("click", () => {
        if (!appState.game.active || appState.game.paused) return;
        AudioEngine.playKeyClick();
        const g = appState.game;
        const total = Math.max(10, g.stages.length || 10);
        pushTermLine(
          "[SENSOR RUANG] Pintu Baja Gate-09: " +
            g.stageIndex +
            "/" +
            total +
            " baut hidrolik terbuka. Integritas sistem " +
            g.integrity +
            "%.",
          "sys-info"
        );
      });
    }

    // Visual Radar drive & up controls
    const driveC = $("radar-drive-c");
    const driveD = $("radar-drive-d");
    const upBtn = $("radar-up-btn");
    if (driveC) {
      driveC.addEventListener("click", () => {
        if (!appState.game.active || appState.game.paused || appState.game.transitioning) return;
        AudioEngine.playKeyClick();
        executeTerminalInput("C:");
      });
    }
    if (driveD) {
      driveD.addEventListener("click", () => {
        if (!appState.game.active || appState.game.paused || appState.game.transitioning) return;
        AudioEngine.playKeyClick();
        executeTerminalInput("D:");
      });
    }
    if (upBtn) {
      upBtn.addEventListener("click", () => {
        if (!appState.game.active || appState.game.paused || appState.game.transitioning) return;
        AudioEngine.playKeyClick();
        executeTerminalInput("cd..");
      });
    }

    // Quick Command Keycaps
    document.querySelectorAll("#quick-cmd-dock .cmd-keycap").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!appState.game.active || appState.game.paused || appState.game.transitioning) return;
        AudioEngine.playKeyClick();
        const cmd = btn.dataset.cmd || "";
        if (btn.dataset.auto === "1") {
          $("terminal-input").value = "";
          executeTerminalInput(cmd);
        } else {
          const inp = $("terminal-input");
          inp.value = cmd;
          inp.focus();
        }
      });
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        navigateHistory(-1);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        navigateHistory(1);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        autocompleteTerminalInput();
        return;
      }
      if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") {
        AudioEngine.playKeyClick();
      }
    });

    $("terminal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!appState.game.active || appState.game.paused || appState.game.transitioning) return;
      const raw = input.value;
      input.value = "";
      executeTerminalInput(raw);
    });
  }

  function focusTerminalInput() {
    if (appState.game.active && !appState.game.paused) {
      $("terminal-input").focus();
    }
  }

  function navigateHistory(delta) {
    const g = appState.game;
    if (g.commandHistory.length === 0) return;
    if (g.historyCursor === -1) {
      g.historyCursor = g.commandHistory.length;
    }
    g.historyCursor = Math.max(0, Math.min(g.commandHistory.length, g.historyCursor + delta));
    const input = $("terminal-input");
    if (g.historyCursor === g.commandHistory.length) {
      input.value = "";
    } else {
      input.value = g.commandHistory[g.historyCursor];
    }
  }

  function autocompleteTerminalInput() {
    const input = $("terminal-input");
    const val = input.value;
    const parts = val.split(/\s+/);
    if (parts.length < 2) return;
    const prefix = parts[parts.length - 1].toLowerCase();
    const dirNode = StagesAPI.getNode(appState.game.fs, appState.game.cwd);
    if (!dirNode || dirNode.type !== "dir") return;

    const candidates = Object.keys(dirNode.children).filter((name) => {
      const child = dirNode.children[name];
      if (child && child.hidden) return false;
      return name.toLowerCase().startsWith(prefix);
    });

    if (candidates.length === 1) {
      parts[parts.length - 1] = candidates[0];
      input.value = parts.join(" ");
    } else if (candidates.length > 1) {
      pushTermLine("Saran: " + candidates.join("   "), "sys-info");
    }
  }

  function pushTermLine(text, className) {
    const out = $("terminal-output");
    const div = document.createElement("div");
    div.className = "term-line" + (className ? " " + className : "");
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function triggerGlitch() {
    document.body.classList.remove("glitch-active");
    void document.body.offsetWidth;
    document.body.classList.add("glitch-active");
    setTimeout(() => document.body.classList.remove("glitch-active"), 380);
  }

  /* -------------------- DOS COMMAND PARSER & VFS ENGINE -------------------- */
  function executeTerminalInput(rawInput) {
    const g = appState.game;
    const trimmed = rawInput.trim();
    pushTermLine(g.cwd + ">" + rawInput, "cmd-echo");

    if (!trimmed) return;

    // Push to command history
    if (g.commandHistory[g.commandHistory.length - 1] !== trimmed) {
      g.commandHistory.push(trimmed);
    }
    g.historyCursor = -1;

    // Secret Admin Commands (never penalized, never logged as student errors)
    const lowerTrim = trimmed.toLowerCase();
    if (lowerTrim === "admin --addstage") {
      requestAdminGate("addstage");
      return;
    }
    if (lowerTrim === "admin --report") {
      requestAdminGate("report");
      return;
    }

    const result = processDosCommand(trimmed);

    if (!result.ok) {
      handleCommandError(result.errorCmd, result.message);
    } else {
      const diskCmds = ["dir", "copy", "move", "del", "md", "rd", "ren", "type", "attrib", "tree", "echo"];
      if (diskCmds.includes(g.lastCommandBase)) {
        triggerHddActivity(true);
      }

      // Advance Combo Streak for distinct valid operational commands (prevents dir/help spam)
      const nonStreakCmds = ["help", "ver", "whoami"];
      const streakSig = g.stageIndex + ":" + g.cwd.toUpperCase() + ":" + trimmed.toLowerCase();
      if (!nonStreakCmds.includes(g.lastCommandBase) && !g.streakSeenCmds.has(streakSig)) {
        g.streakSeenCmds.add(streakSig);
        g.comboStreak = (g.comboStreak || 0) + 1;
        updateComboStreakUI(true);
        if (g.comboStreak >= 2) {
          AudioEngine.playComboChime(g.comboStreak);
        }
      }

      updatePromptUI();
      const stage = g.stages[g.stageIndex];
      const ctx = buildStageContext();

      if (stage && typeof stage.onAfterCommand === "function") {
        stage.onAfterCommand(ctx);
      }

<<<<<<< HEAD
      renderVfsRadar();
=======
      renderVfsVisualStrip();
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
      renderChecklist();

      if (stage && stage.validate(ctx)) {
        handleStageCleared();
      }
    }
  }

  function handleCommandError(cmdName, message) {
    const g = appState.game;
    const stage = g.stages[g.stageIndex];

    g.comboStreak = 0;
    updateComboStreakUI(false);

    pushTermLine(message, "sys-error");
    triggerGlitch();
    AudioEngine.playErrorBuzzer();

    const sceneCard = $("stage-scene-card");
    const camStatus = $("stage-cam-status");
    if (sceneCard) {
      sceneCard.classList.add("alert-state");
      if (camStatus) camStatus.textContent = "TRACE!";
      setTimeout(() => {
        if (appState.game.integrity >= 30) {
          sceneCard.classList.remove("alert-state");
        }
        if (camStatus && appState.game.active) {
          camStatus.textContent = appState.game.stageIndex >= 6 ? "HIGH_SEC" : "LIVE";
        }
      }, 900);
    }

    g.integrity = Math.max(0, g.integrity - 4);
    g.totalErrors++;
    g.stageErrors++;
    g.streak = 0;
    updateStreakUI();

    const cat = normalizeCategory(stage ? stage.kategori : "Navigasi");
    g.categoryErrors[cat] = (g.categoryErrors[cat] || 0) + 1;

    // Map error to meaningful command for teacher report
    let trackedCmd = cmdName || "syntax";
    const knownDos = ["dir", "cd", "cd..", "md", "copy", "ren", "del", "type", "cls", "move", "rd", "attrib", "tree", "echo"];
    if (!knownDos.includes(trackedCmd) && stage && stage.expectedCommands && stage.expectedCommands.length > 0) {
      trackedCmd = stage.expectedCommands.join("/");
    }
    recordWeakCommand(trackedCmd, 1, 0);

    updateIntegrityUI();
    if (g.integrity === 0) {
      pushTermLine(
        "[ALERT: CRITICAL BREACH] Integritas terminal mencapai 0%! Selesaikan protokol dengan hati-hati.",
        "sys-warn"
      );
    }
  }

  function recordWeakCommand(cmdKey, errDelta, hintDelta) {
    const key = String(cmdKey).toLowerCase();
    if (!appState.game.weakCommands[key]) {
      appState.game.weakCommands[key] = { errors: 0, hints: 0 };
    }
    appState.game.weakCommands[key].errors += errDelta;
    appState.game.weakCommands[key].hints += hintDelta;
  }

  function handleStageCleared() {
    const g = appState.game;
    g.transitioning = true;
    AudioEngine.playBeepSuccess();

<<<<<<< HEAD
    if (g.stageErrors === 0) {
      g.streak++;
      updateStreakUI();
    }
=======
    const sceneCard = $("stage-scene-card");
    const camStatus = $("stage-cam-status");
    if (sceneCard) sceneCard.classList.add("cleared-state");
    if (camStatus) camStatus.textContent = "CLEARED";
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009

    const isLast = g.stageIndex >= g.stages.length - 1;
    const proceedNext = () => {
      if (!g.active) return;
      g.transitioning = false;
      loadStage(g.stageIndex + 1);
      focusTerminalInput();
    };

    if (!isLast) {
      const curNum = String(g.stageIndex + 1).padStart(2, "0");
      const nextNum = String(g.stageIndex + 2).padStart(2, "0");
      pushTermLine(
<<<<<<< HEAD
        "[ACCESS GRANTED] Layer " + String(g.stageIndex + 1).padStart(2, "0") + " ditembus!" + (g.stageErrors === 0 ? " (CLEAN BREACH!)" : ""),
        "sys-success"
      );

      // Trigger hardware mini-games at story checkpoints (after Layer 3 and Layer 6)
      if (g.stageIndex === 2) {
        setTimeout(() => {
          if (!g.active) return;
          openHardwareMiniGame("power_relay", proceedNext);
        }, 700);
        return;
      }
      if (g.stageIndex === 5) {
        setTimeout(() => {
          if (!g.active) return;
          openHardwareMiniGame("signal_jammer", proceedNext);
        }, 700);
        return;
      }

      setTimeout(proceedNext, 900);
    } else {
      pushTermLine(
        "[OVERRIDE COMPLETE] Seluruh lapisan kunci terbuka! Selesaikan pelepasan breaker hidrolik pintu baja...",
=======
        "[ACCESS GRANTED] Layer " + curNum + " ditembus! Menghubungkan ke layer berikutnya...",
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
        "sys-success"
      );

      const breachBanner = $("layer-breach-banner");
      const breachSub = $("breach-subtext");
      if (breachBanner) {
        if (breachSub) {
          breachSub.textContent = "LAYER " + curNum + " TERBUKA — MEMUAT PROTOKOL LAYER " + nextNum + "...";
        }
        breachBanner.classList.remove("hidden", "animating");
        void breachBanner.offsetWidth;
        breachBanner.classList.add("animating");
      }

      setTimeout(() => {
        if (!g.active) return;
<<<<<<< HEAD
        openHardwareMiniGame("blast_breakers", completeMission);
      }, 650);
=======
        g.transitioning = false;
        loadStage(g.stageIndex + 1);
        focusTerminalInput();
      }, 960);
    } else {
      pushTermLine(
        "[OVERRIDE COMPLETE] Seluruh lapisan kunci terbuka! Mengaktifkan hidrolik pintu baja...",
        "sys-success"
      );
      completeMission();
>>>>>>> fe7e51223437e87cdca9cdc8dd5cce0261438009
    }
  }

  /* -------------------- HARDWARE MINI-GAMES ENGINE -------------------- */
  let activeMiniGameRaf = null;

  function closeHardwareMiniGame() {
    if (activeMiniGameRaf) {
      cancelAnimationFrame(activeMiniGameRaf);
      activeMiniGameRaf = null;
    }
    $("modal-minigame").classList.add("hidden");
    $("minigame-stage").innerHTML = "";
  }

  function openHardwareMiniGame(type, onComplete) {
    closeHardwareMiniGame();
    const modal = $("modal-minigame");
    const stageEl = $("minigame-stage");
    const titleEl = $("minigame-title");
    const badgeEl = $("minigame-badge");
    const descEl = $("minigame-desc");
    const statusEl = $("minigame-status");
    const bypassBtn = $("btn-minigame-bypass");

    statusEl.textContent = "";
    bypassBtn.classList.remove("hidden");
    bypassBtn.onclick = () => {
      closeHardwareMiniGame();
      appState.game.integrity = Math.max(0, appState.game.integrity - 2);
      updateIntegrityUI();
      pushTermLine("[BYPASS] Kunci fisik dilewati secara darurat.", "sys-warn");
      onComplete();
    };

    if (type === "power_relay") {
      titleEl.textContent = "// HARDWARE LOCK: POWER RELAY MATRIX";
      badgeEl.textContent = "CIRCUIT_3X3";
      descEl.textContent =
        "Daya sektor SERVER padam! Klik node sirkuit untuk menyalakan seluruh 9 relay menjadi HIJAU (setiap klik membalik node & tetangganya).";

      // Start all ON then apply 2 deterministic toggles -> guaranteed solvable in 2 clicks!
      const grid = Array(9).fill(true);
      const toggleAt = (idx) => {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
          if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
            const k = nr * 3 + nc;
            grid[k] = !grid[k];
          }
        });
      };
      toggleAt(4);
      toggleAt(2);

      const gridWrap = document.createElement("div");
      gridWrap.className = "relay-grid";

      const renderGrid = () => {
        gridWrap.innerHTML = "";
        let onCount = 0;
        grid.forEach((isOn, idx) => {
          if (isOn) onCount++;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "relay-node" + (isOn ? " on" : "");
          btn.textContent = isOn ? "ON" : "OFF";
          btn.addEventListener("click", () => {
            AudioEngine.playKeyClick();
            toggleAt(idx);
            renderGrid();
            if (grid.every(Boolean)) {
              AudioEngine.playBeepSuccess();
              appState.game.integrity = Math.min(100, appState.game.integrity + 3);
              updateIntegrityUI();
              pushTermLine("[RELAY RESTORED] Daya pulih (+3% stabilitas sistem).", "sys-success");
              setTimeout(() => {
                closeHardwareMiniGame();
                onComplete();
              }, 350);
            }
          });
          gridWrap.appendChild(btn);
        });
        statusEl.textContent = "Relay Aktif: " + onCount + " / 9";
      };

      stageEl.appendChild(gridWrap);
      renderGrid();
    } else if (type === "signal_jammer") {
      titleEl.textContent = "// HARDWARE LOCK: FIREWALL SIGNAL JAMMER";
      badgeEl.textContent = "TIMING_LOCK";
      descEl.textContent =
        "Daemon keamanan memindai jalur! Klik [LOCK SIGNAL] tepat saat jarum kuning berada di dalam zona HIJAU sebanyak 3 kali.";

      const zoneStart = 38;
      const zoneEnd = 62;
      let cursor = 10;
      let dir = 1;
      let locks = 0;

      const pipsRow = document.createElement("div");
      pipsRow.className = "signal-locks-row";
      const renderPips = () => {
        pipsRow.innerHTML = "";
        for (let i = 0; i < 3; i++) {
          const pip = document.createElement("div");
          pip.className = "signal-lock-pip" + (i < locks ? " locked" : "");
          pip.textContent = i < locks ? "LOCKED" : "CH-" + (i + 1);
          pipsRow.appendChild(pip);
        }
      };

      const track = document.createElement("div");
      track.className = "signal-track";
      const zone = document.createElement("div");
      zone.className = "signal-target-zone";
      zone.style.left = zoneStart + "%";
      zone.style.width = zoneEnd - zoneStart + "%";
      const cursorEl = document.createElement("div");
      cursorEl.className = "signal-cursor";
      cursorEl.style.left = cursor + "%";
      track.appendChild(zone);
      track.appendChild(cursorEl);

      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.className = "btn btn-primary";
      lockBtn.textContent = "[LOCK SIGNAL]";

      lockBtn.addEventListener("click", () => {
        if (cursor >= zoneStart && cursor <= zoneEnd) {
          locks++;
          AudioEngine.playBeepSuccess();
          renderPips();
          statusEl.textContent = "Sinyal terkunci (" + locks + "/3)!";
          if (locks >= 3) {
            appState.game.integrity = Math.min(100, appState.game.integrity + 3);
            updateIntegrityUI();
            pushTermLine("[JAMMER ACTIVE] Pemindai firewall dilumpuhkan (+3% stabilitas).", "sys-success");
            setTimeout(() => {
              closeHardwareMiniGame();
              onComplete();
            }, 350);
          }
        } else {
          AudioEngine.playErrorBuzzer();
          statusEl.textContent = "Meleset! Bidik saat jarum di zona hijau.";
        }
      });

      const tick = () => {
        cursor += dir * 1.15;
        if (cursor >= 97) {
          cursor = 97;
          dir = -1;
        } else if (cursor <= 3) {
          cursor = 3;
          dir = 1;
        }
        cursorEl.style.left = cursor + "%";
        activeMiniGameRaf = requestAnimationFrame(tick);
      };

      stageEl.appendChild(pipsRow);
      stageEl.appendChild(track);
      stageEl.appendChild(lockBtn);
      renderPips();
      statusEl.textContent = "Tunggu jarum masuk zona hijau...";
      activeMiniGameRaf = requestAnimationFrame(tick);
    } else if (type === "blast_breakers") {
      titleEl.textContent = "// FINAL OVERRIDE: BLAST DOOR HYDRAULICS";
      badgeEl.textContent = "GATE_09_RELEASE";
      descEl.textContent =
        "Terminal sudah bersih! Aktifkan ketiga tuas pengaman (ALPHA, BETA, GAMMA) lalu tekan tombol pelepas pintu baja!";
      bypassBtn.classList.add("hidden");

      const armed = [false, false, false];
      const names = ["BREAKER ALPHA", "BREAKER BETA", "BREAKER GAMMA"];
      const row = document.createElement("div");
      row.className = "breakers-row";

      const releaseBtn = document.createElement("button");
      releaseBtn.type = "button";
      releaseBtn.className = "btn btn-primary btn-release-door";
      releaseBtn.textContent = "[ENGAGE HYDRAULIC RELEASE]";
      releaseBtn.disabled = true;

      const renderBreakers = () => {
        row.innerHTML = "";
        armed.forEach((isArmed, idx) => {
          const sw = document.createElement("button");
          sw.type = "button";
          sw.className = "breaker-switch" + (isArmed ? " armed" : "");
          sw.innerHTML =
            "<span>" +
            names[idx] +
            "</span><strong>" +
            (isArmed ? "[ARMED]" : "[SAFE]") +
            "</strong>";
          sw.addEventListener("click", () => {
            if (armed[idx]) return;
            armed[idx] = true;
            AudioEngine.playBeepSuccess();
            renderBreakers();
          });
          row.appendChild(sw);
        });
        const count = armed.filter(Boolean).length;
        statusEl.textContent = "Breaker Aktif: " + count + " / 3";
        const allArmed = count === 3;
        releaseBtn.disabled = !allArmed;
        releaseBtn.classList.toggle("pulse-glow", allArmed);
      };

      releaseBtn.addEventListener("click", () => {
        closeHardwareMiniGame();
        onComplete();
      });

      stageEl.appendChild(row);
      stageEl.appendChild(releaseBtn);
      renderBreakers();
    }

    modal.classList.remove("hidden");
    AudioEngine.playRadioChirp();
  }

  function completeMission() {
    const g = appState.game;
    g.active = false;
    stopTimer();
    if (g.typewriterHandle) {
      clearInterval(g.typewriterHandle);
      g.typewriterHandle = null;
    }

    const finalScore = Math.max(0, Math.min(100, g.integrity));
    const rank = computeRank(finalScore);
    const runId = "run_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    g.lastRunId = runId;

    const categoryStats = computeCategoryStats();

    // Save to Hall of Fame
    const hof = loadJSON(STORAGE_KEYS.HOF, []);
    hof.push({
      id: runId,
      callsign: g.callsign,
      division: g.division,
      rank: rank,
      integrity: finalScore,
      timeSec: g.elapsedSec,
      dateIso: new Date().toISOString()
    });
    saveJSON(STORAGE_KEYS.HOF, hof);

    // Save to Hidden Teacher Assessment Log (local backup + Supabase cloud sync)
    const reportPayload = {
      id: runId,
      callsign: g.callsign,
      division: g.division,
      score: finalScore,
      rank: rank,
      timeSec: g.elapsedSec,
      totalErrors: g.totalErrors,
      hintsUsed: g.hintsUsed,
      weakCommands: deepClone(g.weakCommands),
      categoryStats: categoryStats,
      dateIso: new Date().toISOString()
    };
    const reports = loadJSON(STORAGE_KEYS.REPORTS, []);
    reports.push(reportPayload);
    saveJSON(STORAGE_KEYS.REPORTS, reports);

    // Fire-and-forget cloud sync to Vercel /api/reports
    ApiClient.request("/api/reports", {
      method: "POST",
      body: reportPayload
    });

    // Trigger steel blast door wheel unlock + hydraulic opening animation + sound
    const doorOverlay = $("blast-door-overlay");
    doorOverlay.classList.remove("hidden", "opening", "wheel-spin");
    if (BgmEngine) BgmEngine.duckTemporarily(2.2);
    AudioEngine.playBlastDoorOpen();

    setTimeout(() => {
      doorOverlay.classList.add("wheel-spin");
    }, 50);

    setTimeout(() => {
      doorOverlay.classList.add("opening");
    }, 460);

    setTimeout(() => {
      doorOverlay.classList.add("hidden");
      doorOverlay.classList.remove("opening", "wheel-spin");
      renderDebriefing(finalScore, rank, categoryStats);
      triggerCrtPowerOn();
      showView("debrief");
    }, 2450);
  }

  function computeRank(score) {
    if (score >= 90) return "S";
    if (score >= 75) return "A";
    if (score >= 60) return "B";
    return "C";
  }

  function computeCategoryStats() {
    const g = appState.game;
    const calc = (cat) => {
      const errs = g.categoryErrors[cat] || 0;
      const hints = g.categoryHints[cat] || 0;
      return Math.max(0, Math.min(100, 100 - errs * 8 - hints * 10));
    };
    return {
      navigasi: calc("Navigasi"),
      inspeksi: calc("Inspeksi"),
      manajemen: calc("Manajemen File")
    };
  }

  function normalizeCategory(cat) {
    const c = String(cat || "").toLowerCase();
    if (c.includes("inspek")) return "Inspeksi";
    if (c.includes("manajemen") || c.includes("file")) return "Manajemen File";
    return "Navigasi";
  }

  /* -------------------- VFS PATH & COMMAND EXECUTION -------------------- */
  function tokenizeArgs(str) {
    const tokens = [];
    let current = "";
    let quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current.length > 0) {
          tokens.push(current);
          current = "";
        }
      } else {
        current += ch;
      }
    }
    if (current.length > 0) tokens.push(current);
    return tokens;
  }

  function resolvePath(rawInput) {
    const g = appState.game;
    const fs = g.fs;
    let input = String(rawInput || "").trim().replace(/\//g, "\\");
    if (!input) return g.cwd;

    let drive = g.cwd.slice(0, 2).toUpperCase();
    let baseParts = StagesAPI.splitPath(g.cwd).slice(1);

    if (/^[a-zA-Z]:/.test(input)) {
      drive = input.slice(0, 2).toUpperCase();
      input = input.slice(2);
      if (input.startsWith("\\") || input === "") {
        baseParts = [];
      }
    } else if (input.startsWith("\\")) {
      baseParts = [];
    }

    const segs = input.split("\\").filter(Boolean);
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (seg === ".") continue;
      if (seg === "..") {
        if (baseParts.length > 0) baseParts.pop();
      } else {
        baseParts.push(seg);
      }
    }

    // Match canonical casing from FS if path segments exist
    const driveKeys = Object.keys(fs);
    let canonicalDrive = null;
    for (let i = 0; i < driveKeys.length; i++) {
      if (driveKeys[i].toUpperCase() === drive) {
        canonicalDrive = driveKeys[i];
        break;
      }
    }
    if (!canonicalDrive) return drive + "\\" + baseParts.join("\\");

    let node = fs[canonicalDrive];
    const resolvedParts = [];
    for (let i = 0; i < baseParts.length; i++) {
      if (node && node.type === "dir") {
        const match = StagesAPI.findChildKey(node, baseParts[i]);
        if (match) {
          resolvedParts.push(match);
          node = node.children[match];
        } else {
          resolvedParts.push(baseParts[i]);
          node = null;
        }
      } else {
        resolvedParts.push(baseParts[i]);
      }
    }

    return resolvedParts.length === 0
      ? canonicalDrive + "\\"
      : canonicalDrive + "\\" + resolvedParts.join("\\");
  }

  function resolveParentAndName(rawTarget) {
    const abs = resolvePath(rawTarget);
    const parts = StagesAPI.splitPath(abs);
    if (parts.length < 2) {
      return { parentPath: abs, name: "" };
    }
    const name = parts[parts.length - 1];
    const parentPath = parts.length === 2 ? parts[0] + "\\" : parts.slice(0, -1).join("\\");
    return { parentPath, name, absPath: abs };
  }

  function processDosCommand(trimmed) {
    const g = appState.game;
    const fs = g.fs;

    // 1. Handle ECHO with output redirection (e.g. "echo OPEN > sos.txt" or "echo OPEN>sos.txt")
    const echoMatch = trimmed.match(/^echo\b([\s\S]*?)>\s*(.+)$/i);
    if (echoMatch) {
      const rawText = echoMatch[1].trim().replace(/^["']|["']$/g, "");
      const destRaw = echoMatch[2].trim().replace(/^["']|["']$/g, "");
      if (!destRaw) {
        return { ok: false, errorCmd: "echo", message: "The syntax of the command is incorrect." };
      }
      const { parentPath, name } = resolveParentAndName(destRaw);
      const parentNode = StagesAPI.getNode(fs, parentPath);
      if (!parentNode || parentNode.type !== "dir" || !name) {
        return { ok: false, errorCmd: "echo", message: "The system cannot find the path specified." };
      }
      const existingKey = StagesAPI.findChildKey(parentNode, name) || name;
      parentNode.children[existingKey] = {
        type: "file",
        hidden: false,
        content: rawText
      };
      g.stageExecutedCmds.add("echo");
      g.lastCommandBase = "echo";
      g.lastCommandUsedWildcard = false;
      pushTermLine("Stream ditulis ke " + existingKey + " [" + rawText + "].", "sys-info");
      return { ok: true };
    }

    // 2. Direct drive switch (e.g., "D:" or "C:")
    if (/^[a-zA-Z]:$/.test(trimmed)) {
      const targetDrive = trimmed.toUpperCase() + "\\";
      if (!StagesAPI.isDir(fs, targetDrive)) {
        return { ok: false, errorCmd: "cd", message: "The system cannot find the drive specified." };
      }
      g.cwd = targetDrive;
      g.lastCommandBase = "cd";
      g.lastCommandUsedWildcard = false;
      return { ok: true };
    }

    // 3. Handle compact CD syntax ("cd..", "cd\", "cd/")
    const tokens = tokenizeArgs(trimmed);
    let rawCmd = tokens[0].toLowerCase();
    let args = tokens.slice(1);

    if (rawCmd === "cd..") {
      rawCmd = "cd";
      args = [".."];
    } else if (rawCmd === "cd\\" || rawCmd === "cd/") {
      rawCmd = "cd";
      args = ["\\"];
    }

    // Normalize MS-DOS official aliases
    const aliasMap = {
      chdir: "cd",
      mkdir: "md",
      rmdir: "rd",
      rename: "ren",
      erase: "del"
    };
    const cmd = aliasMap[rawCmd] || rawCmd;
    g.lastCommandBase = cmd;
    g.lastCommandUsedWildcard = args.some((a) => a.includes("*") || a.includes("?"));

    switch (cmd) {
      case "help": {
        pushTermLine("PERINTAH DARURAT MS-DOS 6.22:", "sys-info");
        pushTermLine("  DIR [/a]  CD [dir]  CD..     TREE      TYPE <file>", "sys-info");
        pushTermLine("  MD <dir>  RD <dir>  COPY     MOVE      REN", "sys-info");
        pushTermLine("  DEL       ATTRIB    CLS      ECHO      VER", "sys-info");
        return { ok: true };
      }

      case "ver": {
        pushTermLine("MS-DOS Version 6.22 [FACILITY_09 LOCKDOWN KERNEL]", "sys-info");
        return { ok: true };
      }

      case "whoami": {
        pushTermLine("AGENT: " + g.callsign + " // SECTOR: " + g.division, "sys-info");
        return { ok: true };
      }

      case "cls": {
        $("terminal-output").innerHTML = "";
        g.stageExecutedCmds.add("cls");
        return { ok: true };
      }

      case "dir": {
        let showHidden = false;
        let pathArg = "";
        for (let i = 0; i < args.length; i++) {
          const a = args[i].toLowerCase();
          if (a === "/a" || a === "/ah") showHidden = true;
          else pathArg = args[i];
        }
        const targetPath = pathArg ? resolvePath(pathArg) : g.cwd;
        const dirNode = StagesAPI.getNode(fs, targetPath);
        if (!dirNode || dirNode.type !== "dir") {
          return { ok: false, errorCmd: "dir", message: "File Not Found / Path invalid." };
        }

        pushTermLine(" Volume in drive " + targetPath.slice(0, 2) + " is SERVER_1998", "sys-info");
        pushTermLine(" Directory of " + targetPath, "sys-info");
        pushTermLine("");

        const entries = Object.keys(dirNode.children);
        let fileCount = 0;
        let dirCount = 0;
        entries.forEach((name) => {
          const item = dirNode.children[name];
          if (item.hidden && !showHidden) return;
          if (item.type === "dir") {
            dirCount++;
            pushTermLine("<DIR>          " + name, "sys-info");
          } else {
            fileCount++;
            const size = String((item.content || "").length + 128).padStart(10, " ");
            const tag = item.hidden ? " [H]" : item.system ? " [S]" : "";
            pushTermLine(size + " bytes  " + name + tag, "sys-info");
          }
        });
        pushTermLine("       " + fileCount + " file(s)    " + dirCount + " dir(s)", "sys-info");
        g.stageExecutedCmds.add("dir");
        return { ok: true };
      }

      case "cd": {
        if (args.length === 0) {
          pushTermLine(g.cwd, "sys-info");
          return { ok: true };
        }
        const target = resolvePath(args.join(" "));
        const node = StagesAPI.getNode(fs, target);
        if (!node || node.type !== "dir") {
          return { ok: false, errorCmd: "cd", message: "The system cannot find the path specified." };
        }
        g.cwd = target;
        g.stageExecutedCmds.add("cd");
        if (args[0] === "..") g.stageExecutedCmds.add("cd..");
        return { ok: true };
      }

      case "md": {
        if (args.length === 0) {
          return { ok: false, errorCmd: "md", message: "The syntax of the command is incorrect." };
        }
        const { parentPath, name } = resolveParentAndName(args[0]);
        const parentNode = StagesAPI.getNode(fs, parentPath);
        if (!parentNode || parentNode.type !== "dir" || !name) {
          return { ok: false, errorCmd: "md", message: "The system cannot find the path specified." };
        }
        if (StagesAPI.findChildKey(parentNode, name)) {
          return { ok: false, errorCmd: "md", message: "A subdirectory or file " + name + " already exists." };
        }
        parentNode.children[name] = { type: "dir", children: {} };
        g.stageExecutedCmds.add("md");
        pushTermLine("Direktori '" + name + "' berhasil dibuat.", "sys-info");
        return { ok: true };
      }

      case "rd": {
        if (args.length === 0) {
          return { ok: false, errorCmd: "rd", message: "The syntax of the command is incorrect." };
        }
        const { parentPath, name, absPath } = resolveParentAndName(args[0]);
        if (!name || absPath.toUpperCase() === g.cwd.toUpperCase()) {
          return {
            ok: false,
            errorCmd: "rd",
            message: "The process cannot access the file because it is being used by another process."
          };
        }
        const parentNode = StagesAPI.getNode(fs, parentPath);
        const key = parentNode ? StagesAPI.findChildKey(parentNode, name) : null;
        if (!key) {
          return { ok: false, errorCmd: "rd", message: "The system cannot find the file specified." };
        }
        const targetNode = parentNode.children[key];
        if (targetNode.type !== "dir") {
          return { ok: false, errorCmd: "rd", message: "The directory name is invalid." };
        }
        if (Object.keys(targetNode.children).length > 0) {
          return { ok: false, errorCmd: "rd", message: "The directory is not empty." };
        }
        delete parentNode.children[key];
        g.stageExecutedCmds.add("rd");
        pushTermLine("Direktori '" + key + "' berhasil dihapus.", "sys-info");
        return { ok: true };
      }

      case "type": {
        if (args.length === 0) {
          return { ok: false, errorCmd: "type", message: "The syntax of the command is incorrect." };
        }
        const targetPath = resolvePath(args[0]);
        const node = StagesAPI.getNode(fs, targetPath);
        if (!node || node.type !== "file") {
          return { ok: false, errorCmd: "type", message: "The system cannot find the file specified." };
        }
        if (node.hidden) {
          return {
            ok: false,
            errorCmd: "attrib",
            message: "Access denied - Berkas memiliki atribut HIDDEN (+H). Buka atribut dengan 'attrib -h' terlebih dahulu."
          };
        }
        pushTermLine(node.content || "(Berkas kosong)", "file-content");
        g.stageExecutedCmds.add("type");
        g.stageFilesRead.add(targetPath.toUpperCase());
        return { ok: true };
      }

      case "ren": {
        if (args.length < 2) {
          return { ok: false, errorCmd: "ren", message: "The syntax of the command is incorrect." };
        }
        const { parentPath, name } = resolveParentAndName(args[0]);
        const newName = args[1];
        if (newName.includes("\\") || newName.includes("/")) {
          return { ok: false, errorCmd: "ren", message: "The syntax of the command is incorrect." };
        }
        const parentNode = StagesAPI.getNode(fs, parentPath);
        const oldKey = parentNode ? StagesAPI.findChildKey(parentNode, name) : null;
        if (!oldKey) {
          return { ok: false, errorCmd: "ren", message: "The system cannot find the file specified." };
        }
        if (StagesAPI.findChildKey(parentNode, newName) && oldKey.toLowerCase() !== newName.toLowerCase()) {
          return { ok: false, errorCmd: "ren", message: "A duplicate file name exists, or the file cannot be found." };
        }
        const nodeData = parentNode.children[oldKey];
        delete parentNode.children[oldKey];
        parentNode.children[newName] = nodeData;
        g.stageExecutedCmds.add("ren");
        pushTermLine("'" + oldKey + "' berhasil diubah menjadi '" + newName + "'.", "sys-info");
        return { ok: true };
      }

      case "copy":
      case "move": {
        const isMove = cmd === "move";
        if (args.length < 2) {
          return { ok: false, errorCmd: cmd, message: "The syntax of the command is incorrect." };
        }
        const srcRaw = args[0];
        const destRaw = args[1];
        const { parentPath: srcParentPath, name: srcPattern } = resolveParentAndName(srcRaw);
        const srcDir = StagesAPI.getNode(fs, srcParentPath);
        if (!srcDir || srcDir.type !== "dir" || !srcPattern) {
          return { ok: false, errorCmd: cmd, message: "The system cannot find the path specified." };
        }

        const matchedNames = Object.keys(srcDir.children).filter((childName) => {
          const node = srcDir.children[childName];
          return node && node.type === "file" && StagesAPI.matchWildcard(childName, srcPattern);
        });

        if (matchedNames.length === 0) {
          return { ok: false, errorCmd: cmd, message: "The system cannot find the file specified." };
        }

        const destAbs = resolvePath(destRaw);
        const destNode = StagesAPI.getNode(fs, destAbs);
        const hasWildcard = srcPattern.includes("*") || srcPattern.includes("?");

        if (destNode && destNode.type === "dir") {
          matchedNames.forEach((fname) => {
            const copyObj = deepClone(srcDir.children[fname]);
            const existingDestKey = StagesAPI.findChildKey(destNode, fname) || fname;
            destNode.children[existingDestKey] = copyObj;
            if (isMove) delete srcDir.children[fname];
          });
        } else {
          if (hasWildcard || matchedNames.length > 1) {
            return { ok: false, errorCmd: cmd, message: "Cannot copy/move multiple files into a single file target." };
          }
          const { parentPath: destParentPath, name: destFileName } = resolveParentAndName(destRaw);
          const destParent = StagesAPI.getNode(fs, destParentPath);
          if (!destParent || destParent.type !== "dir" || !destFileName) {
            return { ok: false, errorCmd: cmd, message: "The system cannot find the path specified." };
          }
          const fname = matchedNames[0];
          const existingDestKey = StagesAPI.findChildKey(destParent, destFileName) || destFileName;
          destParent.children[existingDestKey] = deepClone(srcDir.children[fname]);
          if (isMove) delete srcDir.children[fname];
        }

        g.stageExecutedCmds.add(cmd);
        if (hasWildcard) g.stageExecutedWildcards.add(cmd);
        pushTermLine(
          "        " + matchedNames.length + " file(s) " + (isMove ? "moved." : "copied."),
          "sys-info"
        );
        return { ok: true };
      }

      case "del": {
        if (args.length === 0) {
          return { ok: false, errorCmd: "del", message: "The syntax of the command is incorrect." };
        }
        const { parentPath, name: pattern } = resolveParentAndName(args[0]);
        const parentNode = StagesAPI.getNode(fs, parentPath);
        if (!parentNode || parentNode.type !== "dir" || !pattern) {
          return { ok: false, errorCmd: "del", message: "The system cannot find the path specified." };
        }

        const hasWildcard = pattern.includes("*") || pattern.includes("?");
        const matchingKeys = Object.keys(parentNode.children).filter((childName) => {
          const child = parentNode.children[childName];
          return child && child.type === "file" && StagesAPI.matchWildcard(childName, pattern);
        });

        if (matchingKeys.length === 0) {
          return { ok: false, errorCmd: "del", message: "Could Not Find " + args[0] };
        }

        let deletedCount = 0;
        let blockedProtected = 0;
        matchingKeys.forEach((key) => {
          const child = parentNode.children[key];
          if (child.system || child.readonly || child.hidden) {
            blockedProtected++;
          } else {
            delete parentNode.children[key];
            deletedCount++;
          }
        });

        if (deletedCount === 0 && blockedProtected > 0) {
          return {
            ok: false,
            errorCmd: "del",
            message: "Access is denied - Berkas sistem/hidden terproteksi tidak dapat dihapus."
          };
        }

        g.stageExecutedCmds.add("del");
        if (hasWildcard) g.stageExecutedWildcards.add("del");
        pushTermLine("        " + deletedCount + " file(s) deleted.", "sys-info");
        return { ok: true };
      }

      case "attrib": {
        const dirNode = StagesAPI.getNode(fs, g.cwd);
        if (args.length === 0) {
          if (!dirNode || dirNode.type !== "dir") {
            return { ok: false, errorCmd: "attrib", message: "Path invalid." };
          }
          Object.keys(dirNode.children).forEach((name) => {
            const item = dirNode.children[name];
            if (item.type !== "file") return;
            const flags =
              (item.system ? "S" : " ") +
              (item.hidden ? "H" : " ") +
              (item.readonly ? "R" : " ");
            pushTermLine("  " + flags + "   " + g.cwd.replace(/\\+$/, "") + "\\" + name, "sys-info");
          });
          g.stageExecutedCmds.add("attrib");
          return { ok: true };
        }

        const flags = [];
        let fileArg = "";
        args.forEach((a) => {
          if (/^[+-][hrs]$/i.test(a)) flags.push(a.toLowerCase());
          else fileArg = a;
        });

        if (!fileArg || flags.length === 0) {
          return {
            ok: false,
            errorCmd: "attrib",
            message: "Parameter format not correct. Gunakan: attrib -h <nama_file>"
          };
        }

        const targetPath = resolvePath(fileArg);
        const node = StagesAPI.getNode(fs, targetPath);
        if (!node || node.type !== "file") {
          return { ok: false, errorCmd: "attrib", message: "File not found - " + fileArg };
        }

        flags.forEach((f) => {
          const val = f[0] === "+";
          if (f[1] === "h") node.hidden = val;
          if (f[1] === "r") node.readonly = val;
          if (f[1] === "s") node.system = val;
        });

        g.stageExecutedCmds.add("attrib");
        pushTermLine("Atribut file '" + fileArg + "' berhasil diperbarui.", "sys-info");
        return { ok: true };
      }

      case "tree": {
        let targetPath = g.cwd;
        for (let i = 0; i < args.length; i++) {
          if (!args[i].startsWith("/")) targetPath = resolvePath(args[i]);
        }
        const rootNode = StagesAPI.getNode(fs, targetPath);
        if (!rootNode || rootNode.type !== "dir") {
          return { ok: false, errorCmd: "tree", message: "Invalid path - " + targetPath };
        }

        pushTermLine("Folder PATH listing for volume SERVER_1998", "sys-info");
        pushTermLine(targetPath, "sys-success");
        printTreeLines(rootNode, "");
        g.stageExecutedCmds.add("tree");
        return { ok: true };
      }

      case "echo": {
        pushTermLine(args.join(" "), "sys-info");
        return { ok: true };
      }

      default:
        return {
          ok: false,
          errorCmd: rawCmd,
          message: "Bad command or file name: '" + tokens[0] + "' (Intrusion trace detected)"
        };
    }
  }

  function printTreeLines(dirNode, prefix) {
    const names = Object.keys(dirNode.children).filter((name) => {
      const child = dirNode.children[name];
      return !(child && child.hidden);
    });

    names.forEach((name, idx) => {
      const isLast = idx === names.length - 1;
      const connector = isLast ? "└───" : "├───";
      const child = dirNode.children[name];
      const label = child.type === "dir" ? "[DIR] " + name : "      " + name;
      pushTermLine(prefix + connector + label, child.type === "dir" ? "sys-info" : "");
      if (child.type === "dir") {
        printTreeLines(child, prefix + (isLast ? "    " : "│   "));
      }
    });
  }

  /* -------------------- 6. MISSION DEBRIEFING -------------------- */
  function renderDebriefing(score, rank, categoryStats) {
    const g = appState.game;
    $("debrief-rank").textContent = rank;
    $("debrief-callsign").textContent = g.callsign;
    $("debrief-division").textContent = g.division;
    $("debrief-integrity").textContent = score + "%";
    $("debrief-time").textContent = formatTime(g.elapsedSec);

    const verdicts = {
      S: "OPERASI SEMPURNA. Pintu baja terbuka tanpa jejak. Pusat Komando memberikan otorisasi penuh Kelas-S.",
      A: "MISI SUKSES. Sistem berhasil diamankan dengan gangguan minimal pada integritas jaringan.",
      B: "PELARIAN BERHASIL. Pintu keluar terbuka meski firewall sempat mendeteksi beberapa anomali perintah.",
      C: "SELAMAT DARI LOCKDOWN. Protokol darurat selesai di ambang batas kritis. Disarankan meninjau Field Manual."
    };
    $("debrief-verdict").textContent = verdicts[rank] || verdicts.C;

    const getRpgTier = (val) => {
      if (val >= 90) return "PHANTOM ELITE";
      if (val >= 75) return "SENIOR OPERATIVE";
      if (val >= 60) return "FIELD TECHNICIAN";
      return "RECRUIT";
    };

    const statsList = [
      { code: "SYS-NAV", name: "Navigasi Sistem", val: categoryStats.navigasi },
      { code: "DATA-RECON", name: "Inspeksi & Intelijen", val: categoryStats.inspeksi },
      { code: "FILE-OPS", name: "Manajemen Berkas", val: categoryStats.manajemen }
    ];

    const grid = $("diagnostic-stats-grid");
    grid.innerHTML = "";
    statsList.forEach((st) => {
      const card = document.createElement("div");
      card.className = "rpg-stat-card";
      card.innerHTML =
        '<div class="rpg-stat-head"><span>' +
        st.code +
        " // " +
        st.name +
        "</span><span>" +
        st.val +
        '%</span></div><div class="rpg-stat-bar"><div class="rpg-stat-fill" style="width:' +
        st.val +
        '%"></div></div><div class="rpg-stat-rank">CLASS: ' +
        getRpgTier(st.val) +
        "</div>";
      grid.appendChild(card);
    });

    $("diagnostic-log-notes").textContent =
      "TELEMETRY LOG: Total " +
      g.stages.length +
      " layer pertahanan berhasil ditembus dalam " +
      formatTime(g.elapsedSec) +
      ". Stabilitas terminal akhir " +
      score +
      "% (Clearance " +
      rank +
      ").";
  }

  function bindDebriefEvents() {
    $("btn-print-report").addEventListener("click", () => {
      window.print();
    });

    $("btn-download-txt").addEventListener("click", () => {
      const g = appState.game;
      const score = Math.max(0, Math.min(100, g.integrity));
      const rank = computeRank(score);
      const stats = computeCategoryStats();
      const lines = [
        "==========================================",
        "   DOS: SYSTEM LOCKED // MISSION DOSSIER  ",
        "==========================================",
        "Agent Callsign   : " + g.callsign,
        "Division/Sector  : " + g.division,
        "Clearance Rank   : " + rank,
        "System Integrity : " + score + "%",
        "Mission Time     : " + formatTime(g.elapsedSec),
        "------------------------------------------",
        "DIAGNOSTIC LOG (RPG TELEMETRY):",
        "  SYS-NAV    (Navigasi)       : " + stats.navigasi + "%",
        "  DATA-RECON (Inspeksi)       : " + stats.inspeksi + "%",
        "  FILE-OPS   (Manajemen File) : " + stats.manajemen + "%",
        "=========================================="
      ].join("\n");

      downloadFile(
        "mission_report_" + g.callsign.replace(/[^a-z0-9_-]/gi, "_") + ".txt",
        lines,
        "text/plain;charset=utf-8"
      );
    });

    $("btn-debrief-hof").addEventListener("click", () => {
      renderHallOfFame();
      showView("hof");
    });

    $("btn-play-again").addEventListener("click", () => {
      showView("menu");
    });
  }

  /* -------------------- 7. PAUSE & CONFIRMATION MODALS -------------------- */
  function pauseGame(shouldPause) {
    appState.game.paused = shouldPause;
    if (BgmEngine) {
      BgmEngine.setMuffled(shouldPause);
    }
    if (shouldPause) {
      $("modal-pause").classList.remove("hidden");
    } else {
      $("modal-pause").classList.add("hidden");
      focusTerminalInput();
    }
  }

  function openConfirmModal(msg, onConfirm) {
    $("confirm-message").textContent = msg;
    appState.confirmCallback = onConfirm;
    $("modal-confirm").classList.remove("hidden");
  }

  function bindModalEvents() {
    $("btn-resume-game").addEventListener("click", () => pauseGame(false));

    $("btn-pause-manual").addEventListener("click", () => {
      const list = $("quick-manual-list");
      list.innerHTML = "";
      FIELD_MANUAL_CARDS.forEach((c) => {
        const div = document.createElement("div");
        div.className = "quick-manual-item";
        div.innerHTML =
          "<strong>" +
          escapeHtml(c.title) +
          "</strong> — <code>" +
          escapeHtml(c.syntax) +
          "</code><div>" +
          escapeHtml(c.shortDesc) +
          "</div>";
        list.appendChild(div);
      });
      $("modal-quick-manual").classList.remove("hidden");
    });

    $("btn-close-quick-manual").addEventListener("click", () => {
      $("modal-quick-manual").classList.add("hidden");
    });

    $("btn-restart-stage").addEventListener("click", () => {
      pauseGame(false);
      pushTermLine("[LAYER RESET] Memuat ulang kondisi awal layer ini...", "sys-warn");
      loadStage(appState.game.stageIndex);
      focusTerminalInput();
    });

    $("btn-abort-mission").addEventListener("click", () => {
      appState.game.active = false;
      appState.game.paused = false;
      stopTimer();
      $("modal-pause").classList.add("hidden");
      showView("menu");
    });

    $("btn-confirm-yes").addEventListener("click", () => {
      $("modal-confirm").classList.add("hidden");
      if (typeof appState.confirmCallback === "function") {
        appState.confirmCallback();
      }
      appState.confirmCallback = null;
    });

    $("btn-confirm-no").addEventListener("click", () => {
      $("modal-confirm").classList.add("hidden");
      appState.confirmCallback = null;
    });
  }

  /* -------------------- 8. SECRET ADMIN MODES -------------------- */
  function requestAdminGate(action) {
    if (appState.game.active) appState.game.paused = true;

    const offlineOnly = !ApiClient.isHttp() || (appState.apiServerChecked && !appState.apiServerAvailable);
    if (offlineOnly || appState.adminPin) {
      if (action === "addstage") openStageBuilderModal();
      else openTeacherReportModal();
      return;
    }

    appState.pendingAdminAction = action;
    $("input-admin-pin").value = "";
    $("admin-pin-error").classList.add("hidden");
    $("modal-admin-pin").classList.remove("hidden");
    setTimeout(() => $("input-admin-pin").focus(), 50);
  }

  function openPendingAdminModal(action) {
    if (action === "addstage") openStageBuilderModal();
    else openTeacherReportModal();
  }

  function bindAdminEvents() {
    // Admin PIN Auth Form
    $("form-admin-pin").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pin = $("input-admin-pin").value.trim();
      const errEl = $("admin-pin-error");
      const btn = $("btn-admin-pin-submit");
      if (!pin) return;

      btn.disabled = true;
      btn.textContent = "MEMVERIFIKASI...";

      const res = await ApiClient.request("/api/admin-auth", {
        method: "POST",
        headers: { "x-admin-pin": pin },
        body: { pin: pin }
      });

      btn.disabled = false;
      btn.textContent = "VERIFIKASI PIN";

      // Jika berjalan di server statis tanpa /api Vercel, buka mode lokal
      if (!res.available) {
        appState.apiServerChecked = true;
        appState.apiServerAvailable = false;
        $("modal-admin-pin").classList.add("hidden");
        openPendingAdminModal(appState.pendingAdminAction);
        appState.pendingAdminAction = null;
        return;
      }

      if (!res.ok) {
        errEl.textContent = (res.data && res.data.error) || "PIN Admin ditolak!";
        errEl.classList.remove("hidden");
        triggerGlitch();
        AudioEngine.playErrorBuzzer();
        return;
      }

      appState.adminPin = pin;
      appState.cloudConnected = Boolean(res.data && res.data.configured);
      $("modal-admin-pin").classList.add("hidden");
      AudioEngine.playBeepSuccess();
      openPendingAdminModal(appState.pendingAdminAction);
      appState.pendingAdminAction = null;
    });

    $("btn-admin-pin-cancel").addEventListener("click", () => {
      $("modal-admin-pin").classList.add("hidden");
      appState.pendingAdminAction = null;
      if (appState.game.active) pauseGame(false);
    });

    // Close buttons
    $("btn-close-addstage").addEventListener("click", () => {
      $("modal-addstage").classList.add("hidden");
      if (appState.game.active) pauseGame(false);
    });

    $("btn-close-report").addEventListener("click", () => {
      $("modal-report").classList.add("hidden");
      if (appState.game.active) pauseGame(false);
    });

    // Stage Builder Form Submit
    $("form-addstage").addEventListener("submit", async (e) => {
      e.preventDefault();
      const stageObj = buildStageObjFromForm();
      if (!stageObj) return;

      const fb = $("sb-feedback");
      let savedToCloud = false;

      if (appState.apiServerAvailable) {
        const res = await ApiClient.request("/api/stages", {
          method: "POST",
          body: stageObj
        });
        if (res.available && res.ok && res.data && res.data.configured) {
          savedToCloud = true;
          await syncCloudStages();
        } else if (res.available && res.status === 401) {
          appState.adminPin = "";
          $("modal-addstage").classList.add("hidden");
          requestAdminGate("addstage");
          return;
        }
      }

      if (!savedToCloud) {
        const custom = loadJSON(STORAGE_KEYS.CUSTOM_STAGES, []);
        stageObj.id = StagesAPI.BUILTIN_STAGES.length + custom.length + 1;
        custom.push(stageObj);
        saveJSON(STORAGE_KEYS.CUSTOM_STAGES, custom);
      }

      if (appState.game.active) {
        appState.game.stages = getActiveCampaignStages();
        renderNeonLamps();
      }
      updateCustomStageBadge();
      renderCustomStagesList();

      fb.textContent = savedToCloud
        ? "Stage '" + stageObj.judul + "' disimpan ke database Supabase untuk semua perangkat!"
        : "Stage '" + stageObj.judul + "' disimpan ke localStorage dan siap dimainkan!";
      fb.classList.remove("hidden");
      fb.style.color = "var(--accent)";
      fb.style.borderColor = "var(--accent)";
      AudioEngine.playBeepSuccess();
    });

    $("btn-export-stage-json").addEventListener("click", () => {
      const stageObj = buildStageObjFromForm();
      if (!stageObj) return;
      const jsonText = JSON.stringify(stageObj, null, 2);
      $("sb-json-output").value = jsonText;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonText).catch(() => {});
      }
      AudioEngine.playRadioChirp();
    });

    // Teacher Report Filters, Refresh & CSV Export
    $("report-search").addEventListener("input", renderTeacherReportTable);
    $("report-filter-class").addEventListener("change", renderTeacherReportTable);
    $("btn-refresh-reports").addEventListener("click", loadCloudReports);

    $("btn-export-csv").addEventListener("click", exportReportsCsv);

    $("btn-clear-reports").addEventListener("click", () => {
      const msg = appState.cloudReports !== null
        ? "Hapus seluruh data rekap nilai siswa dari database Supabase & localStorage?"
        : "Hapus seluruh data rekap nilai siswa dari localStorage?";
      openConfirmModal(msg, async () => {
        if (appState.apiServerAvailable) {
          await ApiClient.request("/api/reports", { method: "DELETE" });
        }
        localStorage.removeItem(STORAGE_KEYS.REPORTS);
        if (appState.cloudReports !== null) appState.cloudReports = [];
        renderTeacherReportTable();
      });
    });
  }

  function buildStageObjFromForm() {
    const fb = $("sb-feedback");
    let parsedFS;
    try {
      parsedFS = JSON.parse($("sb-fs").value);
    } catch (err) {
      fb.textContent = "JSON Initial VFS tidak valid: " + err.message;
      fb.classList.remove("hidden");
      fb.style.color = "#ff7a87";
      fb.style.borderColor = "var(--danger)";
      return null;
    }

    fb.classList.add("hidden");
    const custom = getCustomStageList();
    const ruleType = $("sb-rule-type").value;
    const ruleTarget = $("sb-rule-target").value.trim();

    return {
      id: StagesAPI.BUILTIN_STAGES.length + custom.length + 1,
      judul: $("sb-judul").value.trim(),
      kategori: $("sb-kategori").value,
      narasi: $("sb-narasi").value.trim(),
      objektif: $("sb-objektif").value.trim(),
      hint: $("sb-hint").value.trim(),
      startPath: $("sb-startpath").value.trim() || "C:\\",
      expectedCommands: [ruleType === "cmd_executed" ? ruleTarget : ruleType],
      initialFS: parsedFS,
      validationRule: {
        type: ruleType,
        target: ruleTarget
      }
    };
  }

  async function openStageBuilderModal() {
    if (appState.game.active) appState.game.paused = true;
    $("sb-feedback").classList.add("hidden");
    await syncCloudStages();
    renderCustomStagesList();
    $("modal-addstage").classList.remove("hidden");
    pushTermLine("[ADMIN] Stage Builder Modal dibuka.", "sys-warn");
  }

  function renderCustomStagesList() {
    const list = $("custom-stages-list");
    const custom = getCustomStageList();
    list.innerHTML = "";
    if (custom.length === 0) {
      list.innerHTML = '<p class="muted-text" style="margin:4px 0">Belum ada stage kustom.</p>';
      return;
    }
    custom.forEach((st, idx) => {
      const displayId = StagesAPI.BUILTIN_STAGES.length + idx + 1;
      const item = document.createElement("div");
      item.className = "custom-stage-item";
      item.innerHTML =
        "<div><strong>#" +
        displayId +
        " " +
        escapeHtml(st.judul) +
        '</strong><br><small class="muted-text">' +
        escapeHtml(st.kategori) +
        "</small></div>";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-xs btn-danger";
      delBtn.textContent = "HAPUS";
      delBtn.addEventListener("click", async () => {
        if (st.dbId && appState.apiServerAvailable) {
          await ApiClient.request("/api/stages?id=" + encodeURIComponent(st.dbId), {
            method: "DELETE"
          });
          await syncCloudStages();
        } else {
          const updated = loadJSON(STORAGE_KEYS.CUSTOM_STAGES, []).filter((_, i) => i !== idx);
          saveJSON(STORAGE_KEYS.CUSTOM_STAGES, updated);
        }
        if (appState.game.active) {
          appState.game.stages = getActiveCampaignStages();
          renderNeonLamps();
        }
        updateCustomStageBadge();
        renderCustomStagesList();
      });
      item.appendChild(delBtn);
      list.appendChild(item);
    });
  }

  async function loadCloudReports() {
    const badge = $("report-sync-badge");
    if (badge) badge.textContent = "SYNCING...";

    const res = await ApiClient.request("/api/reports", { method: "GET" });
    if (res.available && res.status === 401) {
      appState.adminPin = "";
      $("modal-report").classList.add("hidden");
      requestAdminGate("report");
      return;
    }

    if (res.available && res.ok && res.data && res.data.configured) {
      appState.cloudConnected = true;
      appState.cloudReports = Array.isArray(res.data.records) ? res.data.records : [];
      if (badge) badge.textContent = "CLOUD DB CONNECTED";
    } else {
      appState.cloudReports = null;
      if (badge) {
        badge.textContent = res.available ? "DB NOT CONFIGURED (LOCAL)" : "LOCAL CACHE";
      }
    }
    renderTeacherReportTable();
  }

  function openTeacherReportModal() {
    if (appState.game.active) appState.game.paused = true;
    renderTeacherReportTable();
    $("modal-report").classList.remove("hidden");
    pushTermLine("[ADMIN] Dashboard Laporan Evaluasi Tersembunyi dibuka.", "sys-warn");
    loadCloudReports();
  }

  function formatWeakCommandsText(weakObj) {
    if (!weakObj) return "Semua dikuasai (0 error)";
    const keys = Object.keys(weakObj);
    if (keys.length === 0) return "Semua dikuasai (0 error)";
    return keys
      .map((cmd) => {
        const stat = weakObj[cmd];
        const parts = [];
        if (stat.errors > 0) parts.push(stat.errors + "x salah");
        if (stat.hints > 0) parts.push(stat.hints + "x hint");
        return cmd + " (" + parts.join(", ") + ")";
      })
      .join("; ");
  }

  function getReportSourceList() {
    if (Array.isArray(appState.cloudReports)) {
      return appState.cloudReports;
    }
    return loadJSON(STORAGE_KEYS.REPORTS, []);
  }

  function getFilteredReports() {
    const reports = getReportSourceList();
    const search = ($("report-search").value || "").trim().toLowerCase();
    const cls = $("report-filter-class").value || "ALL";
    return reports.filter((r) => {
      const matchClass = cls === "ALL" || r.division === cls;
      const matchName = !search || r.callsign.toLowerCase().includes(search);
      return matchClass && matchName;
    });
  }

  function renderTeacherReportTable() {
    const allReports = getReportSourceList();
    const select = $("report-filter-class");
    const prevVal = select.value || "ALL";
    const classes = Array.from(new Set(allReports.map((r) => r.division))).sort();

    select.innerHTML = '<option value="ALL">Semua Kelas / Division</option>';
    classes.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      if (c === prevVal) opt.selected = true;
      select.appendChild(opt);
    });

    const filtered = getFilteredReports();

    // Summary Bar
    const summaryBar = $("report-summary-bar");
    if (filtered.length > 0) {
      const avg = Math.round(filtered.reduce((acc, r) => acc + r.score, 0) / filtered.length);
      const max = Math.max(...filtered.map((r) => r.score));
      const passed = filtered.filter((r) => r.score >= 75).length;
      summaryBar.innerHTML =
        "<span>Total Siswa: <strong>" +
        filtered.length +
        "</strong></span><span>Rata-rata Skor: <strong>" +
        avg +
        "</strong></span><span>Skor Tertinggi: <strong>" +
        max +
        "</strong></span><span>Lulus (>=75): <strong>" +
        passed +
        "/" +
        filtered.length +
        "</strong></span>";
    } else {
      summaryBar.innerHTML = "<span>Total Siswa: <strong>0</strong></span>";
    }

    const tbody = $("report-tbody");
    const emptyEl = $("report-empty");
    tbody.innerHTML = "";

    if (filtered.length === 0) {
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    filtered.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        (idx + 1) +
        "</td><td><strong>" +
        escapeHtml(r.callsign) +
        "</strong></td><td>" +
        escapeHtml(r.division) +
        "</td><td><strong>" +
        r.score +
        '</strong></td><td><span class="rank-pill rank-' +
        escapeHtml(r.rank) +
        '">' +
        escapeHtml(r.rank) +
        "</span></td><td>" +
        formatTime(r.timeSec) +
        "</td><td>" +
        r.totalErrors +
        "</td><td>" +
        r.hintsUsed +
        "</td><td>" +
        escapeHtml(formatWeakCommandsText(r.weakCommands)) +
        "</td><td>" +
        escapeHtml(formatDateShort(r.dateIso)) +
        "</td>";
      tbody.appendChild(tr);
    });
  }

  function exportReportsCsv() {
    const rows = getFilteredReports();
    const header = [
      "No",
      "Nama / Callsign",
      "Kelas / Division",
      "Skor (0-100)",
      "Rank",
      "Durasi",
      "Total Salah",
      "Total Hint",
      "Navigasi (%)",
      "Inspeksi (%)",
      "Manajemen File (%)",
      "Detail Perintah Belum Dikuasai",
      "Waktu Selesai"
    ];

    const csvEscape = (v) => '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"';

    const lines = [header.map(csvEscape).join(",")];
    rows.forEach((r, idx) => {
      const stats = r.categoryStats || { navigasi: 100, inspeksi: 100, manajemen: 100 };
      lines.push(
        [
          idx + 1,
          r.callsign,
          r.division,
          r.score,
          r.rank,
          formatTime(r.timeSec),
          r.totalErrors,
          r.hintsUsed,
          stats.navigasi,
          stats.inspeksi,
          stats.manajemen,
          formatWeakCommandsText(r.weakCommands),
          formatDateShort(r.dateIso)
        ]
          .map(csvEscape)
          .join(",")
      );
    });

    const today = new Date().toISOString().slice(0, 10);
    downloadFile(
      "laporan_evaluasi_dos_system_locked_" + today + ".csv",
      "\uFEFF" + lines.join("\r\n"),
      "text/csv;charset=utf-8"
    );
  }

  /* -------------------- GENERAL UTILITIES -------------------- */
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("id-ID") + " " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return iso || "-";
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
