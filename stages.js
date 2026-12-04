/* ==========================================================================
   DOS: SYSTEM LOCKED // Modular Mission Stages & Virtual File System Helpers
   Struktur modular: id, judul, narasi, objektif, hint, kategori, initialFS, validate
   ========================================================================== */

(function (global) {
  "use strict";

  /**
   * Memecah path DOS (mis. "C:\VAULT\OMEGA") menjadi array segmen ["C:", "VAULT", "OMEGA"].
   */
  function splitPath(dosPath) {
    if (!dosPath) return [];
    const cleaned = String(dosPath).replace(/\//g, "\\").replace(/\\+$/, "");
    if (!cleaned) return [];
    return cleaned.split("\\").filter(Boolean);
  }

  /**
   * Mencari child key secara case-insensitive di dalam node direktori JSON.
   */
  function findChildKey(dirNode, targetName) {
    if (!dirNode || dirNode.type !== "dir" || !dirNode.children) return null;
    const lower = String(targetName).toLowerCase();
    const keys = Object.keys(dirNode.children);
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === lower) {
        return keys[i];
      }
    }
    return null;
  }

  /**
   * Mengambil node pada path DOS absolut (mis. "C:\SERVER\kunci.dat").
   * Mengembalikan null jika tidak ditemukan.
   */
  function getNode(fs, absPath) {
    const parts = splitPath(absPath);
    if (parts.length === 0) return null;

    const driveInput = parts[0].toLowerCase();
    const driveKeys = Object.keys(fs || {});
    let current = null;
    for (let i = 0; i < driveKeys.length; i++) {
      if (driveKeys[i].toLowerCase() === driveInput) {
        current = fs[driveKeys[i]];
        break;
      }
    }
    if (!current) return null;

    for (let i = 1; i < parts.length; i++) {
      const matchedKey = findChildKey(current, parts[i]);
      if (!matchedKey) return null;
      current = current.children[matchedKey];
    }
    return current;
  }

  function nodeExists(fs, absPath) {
    return getNode(fs, absPath) !== null;
  }

  function isFile(fs, absPath) {
    const node = getNode(fs, absPath);
    return Boolean(node && node.type === "file");
  }

  function isDir(fs, absPath) {
    const node = getNode(fs, absPath);
    return Boolean(node && node.type === "dir");
  }

  /**
   * Mencocokkan nama berkas dengan pola wildcard sederhana (* dan ?), case-insensitive.
   */
  function matchWildcard(filename, pattern) {
    const escaped = String(pattern)
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*")
      .replace(/\?/g, ".");
    const regex = new RegExp("^" + escaped + "$", "i");
    return regex.test(filename);
  }

  /**
   * Menghitung jumlah file dalam suatu direktori yang cocok dengan pola wildcard.
   */
  function countMatchingFiles(fs, dirPath, pattern) {
    const dirNode = getNode(fs, dirPath);
    if (!dirNode || dirNode.type !== "dir" || !dirNode.children) return 0;
    return Object.keys(dirNode.children).filter(function (name) {
      const child = dirNode.children[name];
      return child && child.type === "file" && matchWildcard(name, pattern);
    }).length;
  }

  /**
   * Membaca isi text file secara aman (trimmed uppercase/normalized helper).
   */
  function readFileContent(fs, absPath) {
    const node = getNode(fs, absPath);
    if (!node || node.type !== "file") return "";
    return String(node.content || "");
  }

  function normalizeTextValue(raw) {
    return String(raw || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim();
  }

  /**
   * Mengkompilasi aturan deklaratif dari Stage Builder (admin --addstage)
   * menjadi fungsi validate(ctx) dan getChecklist(ctx) yang dapat dijalankan.
   */
  function compileCustomStage(stageData) {
    const rule = stageData.validationRule || {
      type: "cmd_executed",
      target: "dir"
    };

    return {
      id: stageData.id,
      judul: stageData.judul,
      kategori: stageData.kategori || "Navigasi",
      narasi: stageData.narasi,
      objektif: stageData.objektif,
      hint: stageData.hint,
      startPath: stageData.startPath || "C:\\",
      expectedCommands: stageData.expectedCommands || [rule.target || "dir"],
      initialFS: stageData.initialFS,
      isCustom: true,
      validationRule: rule,
      getChecklist: function (ctx) {
        const passed = this.validate(ctx);
        return [{ label: stageData.objektif, done: passed }];
      },
      validate: function (ctx) {
        const target = String(rule.target || "").trim();
        switch (rule.type) {
          case "file_exists":
            return isFile(ctx.fs, target);
          case "dir_exists":
            return isDir(ctx.fs, target);
          case "file_missing":
            return !nodeExists(ctx.fs, target);
          case "cwd_equals":
            return ctx.cwd.toUpperCase() === target.replace(/\\+$/, "").toUpperCase() ||
              (target.toUpperCase().endsWith(":\\") && ctx.cwd.toUpperCase() === target.toUpperCase());
          case "file_read":
            return ctx.hasReadFile(target);
          case "cmd_executed":
          default:
            return ctx.hasExecuted(target.toLowerCase());
        }
      }
    };
  }

  /**
   * 10 Stage Bawaan "DOS: SYSTEM LOCKED"
   */
  const BUILTIN_STAGES = [
    {
      id: 1,
      judul: "Orientasi",
      kategori: "Navigasi",
      narasi:
        "Koneksi radio tersambung... Agen, pintu baja Ruang Server 09 terkunci oleh protokol darurat! Terminal utama masih menyala di C:\\. Pindai direktori saat ini terlebih dahulu, lalu segera masuk ke folder SERVER untuk mencari jejak teknisi.",
      objektif: "Pindai isi direktori root (dir) lalu masuk ke folder SERVER (cd SERVER).",
      hint: "Ketik dir lalu tekan ENTER untuk melihat daftar folder, kemudian ketik cd SERVER.",
      startPath: "C:\\",
      expectedCommands: ["dir", "cd"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "catatan.txt": {
                  type: "file",
                  hidden: false,
                  content: "[ENCRYPTED STREAM - ACCESS INSIDE LAYER 02]"
                },
                "daemon.sys": {
                  type: "file",
                  hidden: false,
                  system: true,
                  content: "OMEGA_LOCK_DAEMON_V1.98"
                }
              }
            },
            LOGS: {
              type: "dir",
              children: {
                "boot.log": {
                  type: "file",
                  hidden: false,
                  content: "1998-11-04 LOCKDOWN INITIATED"
                }
              }
            },
            "boot.ini": {
              type: "file",
              hidden: false,
              readonly: true,
              content: "[boot loader]\ntimeout=30\ndefault=C:\\SERVER"
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          { label: "Jalankan pemindaian direktori (dir)", done: ctx.hasExecuted("dir") },
          {
            label: "Masuk ke folder SERVER (cd SERVER)",
            done: ctx.cwd.toUpperCase() === "C:\\SERVER"
          }
        ];
      },
      validate: function (ctx) {
        return ctx.hasExecuted("dir") && ctx.cwd.toUpperCase() === "C:\\SERVER";
      }
    },

    {
      id: 2,
      judul: "Investigasi",
      kategori: "Inspeksi",
      narasi:
        "Kerja bagus, Agen. Anda sudah berada di dalam C:\\SERVER. Sensor mendeteksi ada catatan darurat yang ditinggalkan teknisi jaga bernama Raka sebelum jaringan terputus. Baca berkas catatan.txt untuk mengetahui langkah penyelamatan berikutnya.",
      objektif: "Baca isi berkas catatan.txt menggunakan perintah inspeksi (type catatan.txt).",
      hint: "Gunakan perintah type catatan.txt untuk menampilkan isi teks di layar terminal.",
      startPath: "C:\\SERVER",
      expectedCommands: ["type"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "catatan.txt": {
                  type: "file",
                  hidden: false,
                  content:
                    "=== LOG DARURAT TEKNISI RAKA [1998-11-04 23:42] ===\n" +
                    "Protokol lockdown mengancam integritas kunci akses.\n" +
                    "Segera buat folder BACKUP di direktori SERVER ini,\n" +
                    "lalu salin berkas kunci.dat ke dalamnya sebelum daemon menyapu sistem!"
                },
                "kunci.dat": {
                  type: "file",
                  hidden: false,
                  content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                },
                "daemon.sys": {
                  type: "file",
                  hidden: false,
                  system: true,
                  content: "OMEGA_LOCK_DAEMON_V1.98"
                }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          {
            label: "Baca berkas catatan.txt (type catatan.txt)",
            done: ctx.hasReadFile("C:\\SERVER\\catatan.txt")
          }
        ];
      },
      validate: function (ctx) {
        return ctx.hasReadFile("C:\\SERVER\\catatan.txt");
      }
    },

    {
      id: 3,
      judul: "Backup",
      kategori: "Manajemen File",
      narasi:
        "Peringatan! Pemindai otomatis mulai mengunci partisi SERVER. Sesuai catatan Raka, kita tidak boleh mengambil risiko kehilangan kunci otorisasi. Buat direktori BACKUP sekarang juga, lalu duplikasi kunci.dat ke dalam folder BACKUP tersebut.",
      objektif: "Buat folder BACKUP (md BACKUP) dan salin kunci.dat ke dalamnya (copy kunci.dat BACKUP).",
      hint: "Jalankan md BACKUP terlebih dahulu, lalu ketik copy kunci.dat BACKUP.",
      startPath: "C:\\SERVER",
      expectedCommands: ["md", "copy"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "catatan.txt": {
                  type: "file",
                  hidden: false,
                  content: "Amankan kunci.dat ke dalam folder BACKUP."
                },
                "kunci.dat": {
                  type: "file",
                  hidden: false,
                  content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                },
                "daemon.sys": {
                  type: "file",
                  hidden: false,
                  system: true,
                  content: "OMEGA_LOCK_DAEMON_V1.98"
                }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          { label: "Buat folder BACKUP (md BACKUP)", done: isDir(ctx.fs, "C:\\SERVER\\BACKUP") },
          {
            label: "Salin kunci.dat ke folder BACKUP (copy kunci.dat BACKUP)",
            done:
              isDir(ctx.fs, "C:\\SERVER\\BACKUP") &&
              isFile(ctx.fs, "C:\\SERVER\\BACKUP\\kunci.dat") &&
              isFile(ctx.fs, "C:\\SERVER\\kunci.dat")
          }
        ];
      },
      validate: function (ctx) {
        return (
          isDir(ctx.fs, "C:\\SERVER\\BACKUP") &&
          isFile(ctx.fs, "C:\\SERVER\\BACKUP\\kunci.dat") &&
          isFile(ctx.fs, "C:\\SERVER\\kunci.dat")
        );
      }
    },

    {
      id: 4,
      judul: "Pembersihan",
      kategori: "Manajemen File",
      narasi:
        "Cadangan kunci aman! Namun sistem gerbang hanya mengenali ekstensi .key, sementara berkas pengunci sementara lock.tmp memblokir eksekusi modul. Ubah nama kunci.dat di C:\\SERVER menjadi akses.key, dan musnahkan lock.tmp.",
      objektif: "Ubah nama kunci.dat menjadi akses.key (ren) dan hapus lock.tmp (del).",
      hint: "Ketik ren kunci.dat akses.key lalu jalankan del lock.tmp.",
      startPath: "C:\\SERVER",
      expectedCommands: ["ren", "del"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "kunci.dat": {
                  type: "file",
                  hidden: false,
                  content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                },
                "lock.tmp": {
                  type: "file",
                  hidden: false,
                  content: "TEMP_MUTEX_BLOCKER=TRUE"
                },
                "catatan.txt": {
                  type: "file",
                  hidden: false,
                  content: "Amankan kunci.dat ke dalam folder BACKUP."
                },
                BACKUP: {
                  type: "dir",
                  children: {
                    "kunci.dat": {
                      type: "file",
                      hidden: false,
                      content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                    }
                  }
                }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          {
            label: "Ubah kunci.dat menjadi akses.key (ren kunci.dat akses.key)",
            done: isFile(ctx.fs, "C:\\SERVER\\akses.key") && !nodeExists(ctx.fs, "C:\\SERVER\\kunci.dat")
          },
          {
            label: "Hapus berkas lock.tmp (del lock.tmp)",
            done: !nodeExists(ctx.fs, "C:\\SERVER\\lock.tmp")
          }
        ];
      },
      validate: function (ctx) {
        return (
          isFile(ctx.fs, "C:\\SERVER\\akses.key") &&
          !nodeExists(ctx.fs, "C:\\SERVER\\kunci.dat") &&
          !nodeExists(ctx.fs, "C:\\SERVER\\lock.tmp")
        );
      }
    },

    {
      id: 5,
      judul: "Reset Terminal",
      kategori: "Navigasi",
      narasi:
        "Sektor SERVER sudah steril, tetapi jejak perintah di monitor berisiko terlacak oleh audit keamanan dan kita harus kembali ke tingkat teratas drive C:\\. Bersihkan layar terminal lalu mundur ke direktori root C:\\.",
      objektif: "Bersihkan layar terminal (cls) dan kembali ke root C:\\ (cd.. atau cd \\).",
      hint: "Ketik cls untuk membersihkan layar, dan cd.. (atau cd \\) untuk kembali ke C:\\.",
      startPath: "C:\\SERVER",
      expectedCommands: ["cls", "cd.."],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "akses.key": {
                  type: "file",
                  hidden: false,
                  content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                },
                BACKUP: {
                  type: "dir",
                  children: {
                    "kunci.dat": {
                      type: "file",
                      hidden: false,
                      content: "KEY_SIGNATURE=0x98F4A2C1-OMEGA-FAC09"
                    }
                  }
                }
              }
            },
            SAFEZONE: { type: "dir", children: {} },
            TEMP: { type: "dir", children: {} },
            "inti.sys": {
              type: "file",
              hidden: false,
              content: "CORE_KERNEL_IMAGE_1998"
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          { label: "Bersihkan tampilan terminal (cls)", done: ctx.hasExecuted("cls") },
          { label: "Kembali ke root C:\\ (cd.. atau cd \\)", done: ctx.cwd.toUpperCase() === "C:\\" }
        ];
      },
      validate: function (ctx) {
        return ctx.hasExecuted("cls") && ctx.cwd.toUpperCase() === "C:\\";
      }
    },

    {
      id: 6,
      judul: "Evakuasi Data",
      kategori: "Manajemen File",
      narasi:
        "Perhatian! Sektor memori utama tidak stabil. Di direktori C:\\ terdapat berkas inti.sys yang harus dievakuasi ke ruang karantina SAFEZONE (tanpa menyisakan salinan asli), serta direktori kosong TEMP yang memicu konflik port dan harus dimusnahkan.",
      objektif: "Pindahkan inti.sys ke SAFEZONE (move) dan hapus folder kosong TEMP (rd).",
      hint: "Gunakan move inti.sys SAFEZONE lalu jalankan rd TEMP untuk menghapus folder kosong.",
      startPath: "C:\\",
      expectedCommands: ["move", "rd"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            "inti.sys": {
              type: "file",
              hidden: false,
              content: "CORE_KERNEL_IMAGE_1998_CRITICAL"
            },
            SAFEZONE: { type: "dir", children: {} },
            TEMP: { type: "dir", children: {} },
            SERVER: {
              type: "dir",
              children: {
                "akses.key": { type: "file", hidden: false, content: "KEY_OK" }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          {
            label: "Pindahkan inti.sys ke SAFEZONE (move inti.sys SAFEZONE)",
            done: isFile(ctx.fs, "C:\\SAFEZONE\\inti.sys") && !nodeExists(ctx.fs, "C:\\inti.sys")
          },
          {
            label: "Hapus direktori kosong TEMP (rd TEMP)",
            done: !nodeExists(ctx.fs, "C:\\TEMP")
          }
        ];
      },
      validate: function (ctx) {
        return (
          isFile(ctx.fs, "C:\\SAFEZONE\\inti.sys") &&
          !nodeExists(ctx.fs, "C:\\inti.sys") &&
          !nodeExists(ctx.fs, "C:\\TEMP")
        );
      }
    },

    {
      id: 7,
      judul: "Sapuan Massal",
      kategori: "Manajemen File",
      narasi:
        "Sensor keamanan membanjiri C:\\ dengan banyak berkas pelacakan berekstensi .log! Jika dihapus satu per satu, daemon pelacak akan langsung meregenerasi jejak baru. Gunakan teknik sapuan massal wildcard untuk melenyapkan seluruh .log dalam satu pukulan!",
      objektif: "Hapus semua berkas .log di C:\\ sekaligus menggunakan wildcard (del *.log).",
      hint: "Gunakan karakter wildcard bintang: ketik del *.log lalu tekan ENTER.",
      startPath: "C:\\",
      expectedCommands: ["del"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            "trace_01.log": { type: "file", hidden: false, content: "TRACE_PACKET_01" },
            "trace_02.log": { type: "file", hidden: false, content: "TRACE_PACKET_02" },
            "intrusion.log": { type: "file", hidden: false, content: "ALERT_SECTOR_09" },
            "beacon.log": { type: "file", hidden: false, content: "PING_LOCKDOWN_ACTIVE" },
            "config.sys": { type: "file", hidden: false, system: true, content: "FILES=40\nBUFFERS=20" },
            "boot.ini": { type: "file", hidden: false, readonly: true, content: "[boot loader]" },
            SAFEZONE: {
              type: "dir",
              children: {
                "inti.sys": { type: "file", hidden: false, content: "CORE_KERNEL_IMAGE" }
              }
            },
            SERVER: {
              type: "dir",
              children: {
                "akses.key": { type: "file", hidden: false, content: "KEY_OK" }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      onAfterCommand: function (ctx) {
        // Jika pemain menghapus semua .log secara manual satu-persatu tanpa wildcard,
        // daemon meregenerasi log baru sehingga wajib pakai del *.log (anti-softlock & enforces wildcard).
        if (
          ctx.lastCommandBase === "del" &&
          !ctx.lastCommandUsedWildcard &&
          countMatchingFiles(ctx.fs, "C:\\", "*.log") === 0
        ) {
          const root = getNode(ctx.fs, "C:\\");
          if (root && root.children) {
            root.children["regen_01.log"] = { type: "file", hidden: false, content: "DAEMON_REGEN_1" };
            root.children["regen_02.log"] = { type: "file", hidden: false, content: "DAEMON_REGEN_2" };
            ctx.pushOutput(
              "[SECURITY DAEMON] Penghapusan satu-persatu terlalu lambat! Log pelacak baru bereplikasi — sapu serentak dengan wildcard (*.log)!",
              "sys-warn"
            );
          }
        }
      },
      getChecklist: function (ctx) {
        const remaining = countMatchingFiles(ctx.fs, "C:\\", "*.log");
        return [
          {
            label: "Eksekusi sapuan wildcard untuk berkas .log (del *.log)",
            done: ctx.hasExecutedWildcard("del") && remaining === 0
          }
        ];
      },
      validate: function (ctx) {
        return ctx.hasExecutedWildcard("del") && countMatchingFiles(ctx.fs, "C:\\", "*.log") === 0;
      }
    },

    {
      id: 8,
      judul: "File Tersembunyi",
      kategori: "Inspeksi",
      narasi:
        "Jejak log bersih! Intel satelit mendeteksi berkas konfigurasi rahasia bernama override.cfg di direktori C:\\, namun berkas itu disembunyikan oleh atribut sistem (+H) sehingga tidak terlihat di dir biasa. Buka atribut hidden-nya lalu baca isinya.",
      objektif: "Hilangkan atribut hidden override.cfg (attrib -h override.cfg) lalu baca isinya (type).",
      hint: "Ketik attrib -h override.cfg untuk membuka kunci visibilitas, lalu ketik type override.cfg.",
      startPath: "C:\\",
      expectedCommands: ["attrib", "type"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            "override.cfg": {
              type: "file",
              hidden: true,
              content:
                "[OMEGA OVERRIDE CONFIG - 1998]\n" +
                "GATE_PROTOCOL=STEEL_LOCK_09\n" +
                "TARGET_BINARY=exit.exe (tertanam di cabang jaringan internal)\n" +
                "NEXT_PHASE=Jalankan pemetaan TREE untuk melacak lokasi exit.exe!"
            },
            "config.sys": { type: "file", hidden: false, system: true, content: "FILES=40\nBUFFERS=20" },
            SAFEZONE: {
              type: "dir",
              children: {
                "inti.sys": { type: "file", hidden: false, content: "CORE_KERNEL_IMAGE" }
              }
            },
            SERVER: {
              type: "dir",
              children: {
                "akses.key": { type: "file", hidden: false, content: "KEY_OK" }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        const node = getNode(ctx.fs, "C:\\override.cfg");
        const unhidden = Boolean(node && !node.hidden);
        return [
          {
            label: "Buka atribut hidden override.cfg (attrib -h override.cfg)",
            done: unhidden
          },
          {
            label: "Baca isi override.cfg (type override.cfg)",
            done: unhidden && ctx.hasReadFile("C:\\override.cfg")
          }
        ];
      },
      validate: function (ctx) {
        const node = getNode(ctx.fs, "C:\\override.cfg");
        return Boolean(node && !node.hidden && ctx.hasReadFile("C:\\override.cfg"));
      }
    },

    {
      id: 9,
      judul: "Pemetaan Jaringan",
      kategori: "Navigasi",
      narasi:
        "Konfigurasi terbaca! Berkas eksekusi pintu keluar bernama exit.exe tersembunyi di salah satu sub-direktori jaringan C:\\. Tampilkan peta struktur folder secara menyeluruh, lalu navigasikan terminal masuk tepat ke direktori tempat exit.exe berada.",
      objektif: "Tampilkan struktur folder (tree) lalu masuk ke folder lokasi exit.exe (cd).",
      hint: "Ketik tree untuk melihat pohon folder dan lokasi exit.exe, lalu gunakan cd VAULT\\OMEGA (atau cd bertahap).",
      startPath: "C:\\",
      expectedCommands: ["tree", "cd"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            SERVER: {
              type: "dir",
              children: {
                "akses.key": { type: "file", hidden: false, content: "KEY_OK" },
                BACKUP: {
                  type: "dir",
                  children: {
                    "kunci.dat": { type: "file", hidden: false, content: "KEY_BAK" }
                  }
                }
              }
            },
            SAFEZONE: {
              type: "dir",
              children: {
                "inti.sys": { type: "file", hidden: false, content: "CORE_KERNEL" }
              }
            },
            NET: {
              type: "dir",
              children: {
                NODE_A: {
                  type: "dir",
                  children: {
                    "ping.dat": { type: "file", hidden: false, content: "NODE_A_ALIVE" }
                  }
                },
                NODE_B: {
                  type: "dir",
                  children: {
                    "relay.cfg": { type: "file", hidden: false, content: "PORT=8080" }
                  }
                }
              }
            },
            VAULT: {
              type: "dir",
              children: {
                ALPHA: {
                  type: "dir",
                  children: {
                    "decoy.bin": { type: "file", hidden: false, content: "DECOY_SECTOR" }
                  }
                },
                OMEGA: {
                  type: "dir",
                  children: {
                    "exit.exe": { type: "file", hidden: false, content: "STEEL_DOOR_RELEASE_BIN" },
                    "vault.key": { type: "file", hidden: false, content: "VAULT_TOKEN_9941" },
                    "override.key": { type: "file", hidden: false, content: "OVERRIDE_TOKEN_7720" }
                  }
                }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        return [
          { label: "Petakan pohon struktur folder (tree)", done: ctx.hasExecuted("tree") },
          {
            label: "Masuk ke direktori lokasi exit.exe (C:\\VAULT\\OMEGA)",
            done: ctx.cwd.toUpperCase() === "C:\\VAULT\\OMEGA"
          }
        ];
      },
      validate: function (ctx) {
        return ctx.hasExecuted("tree") && ctx.cwd.toUpperCase() === "C:\\VAULT\\OMEGA";
      }
    },

    {
      id: 10,
      judul: "Protokol Pelarian",
      kategori: "Manajemen File",
      narasi:
        "TAHAP AKHIR! Anda berada tepat di ruang kendali C:\\VAULT\\OMEGA. Untuk memicu hidrolik pintu baja: (1) Buat sinyal darurat sos.txt berisi \"OPEN\", (2) Salin seluruh kunci .key dari direktori ini ke drive D:\\ sebagai otorisasi ganda, dan (3) Tutup jejak dengan membersihkan layar (cls)!",
      objektif:
        "Buat sos.txt berisi OPEN (echo OPEN > sos.txt), salin semua .key ke D:\\ (copy *.key D:\\), lalu jalankan cls.",
      hint: "Jalankan berurutan: 1) echo OPEN > sos.txt  2) copy *.key D:\\  3) cls",
      startPath: "C:\\VAULT\\OMEGA",
      expectedCommands: ["echo", "copy", "cls"],
      initialFS: {
        "C:": {
          type: "dir",
          children: {
            VAULT: {
              type: "dir",
              children: {
                OMEGA: {
                  type: "dir",
                  children: {
                    "exit.exe": { type: "file", hidden: false, content: "STEEL_DOOR_RELEASE_BIN" },
                    "vault.key": { type: "file", hidden: false, content: "VAULT_TOKEN_9941" },
                    "override.key": { type: "file", hidden: false, content: "OVERRIDE_TOKEN_7720" }
                  }
                }
              }
            }
          }
        },
        "D:": { type: "dir", children: {} }
      },
      getChecklist: function (ctx) {
        const sosPath = ctx.cwd.replace(/\\+$/, "") + "\\sos.txt";
        const sosExists =
          isFile(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt") || isFile(ctx.fs, sosPath);
        const sosContent = isFile(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt")
          ? readFileContent(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt")
          : readFileContent(ctx.fs, sosPath);
        const sosValid = sosExists && normalizeTextValue(sosContent).toUpperCase() === "OPEN";
        const keysOnD = countMatchingFiles(ctx.fs, "D:\\", "*.key") >= 2;
        const prepDone = sosValid && keysOnD;
        return [
          {
            label: "Buat sos.txt berisi \"OPEN\" (echo OPEN > sos.txt)",
            done: sosValid
          },
          {
            label: "Salin seluruh berkas .key ke D:\\ (copy *.key D:\\)",
            done: keysOnD
          },
          {
            label: "Bersihkan jejak terminal sebagai langkah akhir (cls)",
            done: prepDone && ctx.lastCommandBase === "cls"
          }
        ];
      },
      validate: function (ctx) {
        const sosPath = ctx.cwd.replace(/\\+$/, "") + "\\sos.txt";
        const sosExists =
          isFile(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt") || isFile(ctx.fs, sosPath);
        const sosContent = isFile(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt")
          ? readFileContent(ctx.fs, "C:\\VAULT\\OMEGA\\sos.txt")
          : readFileContent(ctx.fs, sosPath);
        const sosValid = sosExists && normalizeTextValue(sosContent).toUpperCase() === "OPEN";
        const keysOnD = countMatchingFiles(ctx.fs, "D:\\", "*.key") >= 2;
        return sosValid && keysOnD && ctx.lastCommandBase === "cls";
      }
    }
  ];

  global.DOS_STAGES_API = {
    BUILTIN_STAGES: BUILTIN_STAGES,
    compileCustomStage: compileCustomStage,
    splitPath: splitPath,
    findChildKey: findChildKey,
    getNode: getNode,
    nodeExists: nodeExists,
    isFile: isFile,
    isDir: isDir,
    matchWildcard: matchWildcard,
    countMatchingFiles: countMatchingFiles,
    readFileContent: readFileContent
  };
})(window);
