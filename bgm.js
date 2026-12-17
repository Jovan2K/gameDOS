/* ==========================================================================
   DOS: SYSTEM LOCKED // 1998 Retro-Cyberpunk Web Audio BGM Synthesizer
   Zero-dependency procedural tracker/synthwave engine (OPL3 / Roland-inspired)
   Tracks: lobby, infiltration, overdrive, ambient, victory
   ========================================================================== */

(function (global) {
  "use strict";

  // MIDI note to Hz helper
  function mtof(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* -------------------- MUSICAL TRACK DEFINITIONS -------------------- */
  const TRACKS = {
    // 1. LOBBY: Mysterious 1998 Late-Night Terminal Synth (Am9 -> Fmaj7 -> Dm9 -> E7sus4)
    lobby: {
      id: "lobby",
      label: "STANDBY // 1998 TERMINAL",
      bpm: 90,
      steps: 64, // 4 bars of 16th notes
      chords: [
        { step: 0, dur: 16, notes: [57, 60, 64, 67, 71], cutoff: 820 },   // Am9
        { step: 16, dur: 16, notes: [53, 57, 60, 64, 69], cutoff: 920 },  // Fmaj7(13)
        { step: 32, dur: 16, notes: [50, 53, 57, 60, 64], cutoff: 780 },  // Dm9
        { step: 48, dur: 8, notes: [52, 57, 59, 64], cutoff: 950 },       // E7sus4
        { step: 56, dur: 8, notes: [52, 56, 59, 62, 68], cutoff: 1100 }   // E7b9
      ],
      bass: [
        // Bar 1 (A1)
        33, null, null, 33, null, null, 45, null, 33, null, null, 33, null, 40, 45, null,
        // Bar 2 (F1)
        29, null, null, 29, null, null, 41, null, 29, null, null, 29, null, 36, 41, null,
        // Bar 3 (D2)
        38, null, null, 38, null, null, 50, null, 38, null, null, 38, null, 45, 38, null,
        // Bar 4 (E1)
        28, null, null, 28, null, null, 40, null, 28, null, 40, null, 44, null, 40, null
      ],
      arp: [
        76, null, 72, 69, null, 76, null, 79, 76, null, 72, null, 69, null, 71, null,
        76, null, 72, 69, null, 76, null, 81, 79, null, 76, null, 72, null, 69, null,
        74, null, 69, 65, null, 74, null, 77, 76, null, 72, null, 69, null, 65, null,
        76, null, 71, 69, null, 68, null, 71, 74, null, 76, null, 79, null, 76, null
      ],
      lead: null,
      drums: {
        kick: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
        softPerc: true
      }
    },

    // 2. INFILTRATION: Driving 90s DOS Stealth Tracker (Dm -> Bb -> Gm7 -> A7)
    infiltration: {
      id: "infiltration",
      label: "SECTOR 09 // INFILTRATION",
      bpm: 108,
      steps: 128, // 8 bars for rich melodic progression
      chords: [
        { step: 0, dur: 16, notes: [50, 53, 57, 62], cutoff: 900 },
        { step: 16, dur: 16, notes: [46, 53, 58, 62], cutoff: 960 },
        { step: 32, dur: 16, notes: [43, 50, 55, 58], cutoff: 880 },
        { step: 48, dur: 16, notes: [45, 52, 57, 61], cutoff: 1080 },
        { step: 64, dur: 16, notes: [50, 53, 57, 64], cutoff: 1020 },
        { step: 80, dur: 16, notes: [46, 53, 57, 62], cutoff: 1060 },
        { step: 96, dur: 16, notes: [43, 50, 53, 58], cutoff: 980 },
        { step: 112, dur: 16, notes: [45, 49, 55, 61], cutoff: 1200 }
      ],
      bass: (function () {
        const roots = [38, 34, 31, 33, 38, 34, 31, 33];
        const seq = [];
        roots.forEach((r) => {
          seq.push(
            r, null, r, r + 12, null, r, r, null,
            r, null, r + 12, r, null, r, r + 7, r + 12
          );
        });
        return seq;
      })(),
      arp: (function () {
        const barPatterns = [
          [62, 65, 69, 74, 69, 65, 62, 69, 74, 76, 74, 69, 65, 69, 65, 62],
          [58, 62, 65, 70, 65, 62, 58, 65, 70, 74, 70, 65, 62, 65, 62, 58],
          [55, 58, 62, 67, 62, 58, 55, 62, 67, 70, 67, 62, 58, 62, 58, 55],
          [57, 61, 64, 69, 64, 61, 57, 64, 69, 73, 76, 73, 69, 67, 64, 61]
        ];
        return barPatterns.concat(barPatterns).reduce((a, b) => a.concat(b), []);
      })(),
      lead: [
        // Bars 1-4: Stealth silence (let bass + arp groove)
        ...new Array(64).fill(null),
        // Bar 5 (Dm): Iconic cyber stealth motif
        74, null, null, 76, 77, null, 74, null, 69, null, null, null, 72, null, 69, null,
        // Bar 6 (Bb)
        70, null, null, 72, 74, null, 69, null, 65, null, null, null, null, null, null, null,
        // Bar 7 (Gm)
        67, null, 70, null, 74, null, 77, null, 76, null, 74, null, 70, null, 67, null,
        // Bar 8 (A7)
        69, null, null, 73, 76, null, null, 79, 77, null, 76, null, 73, null, null, null
      ],
      drums: {
        kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
        hat: [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
        softPerc: false
      }
    },

    // 3. OVERDRIVE: High-Tension Lockdown Escape (Em -> C -> Am -> B7, 126 BPM)
    overdrive: {
      id: "overdrive",
      label: "RED ALERT // OVERRIDE",
      bpm: 126,
      steps: 128,
      chords: [
        { step: 0, dur: 16, notes: [52, 55, 59, 64], cutoff: 1250 },
        { step: 16, dur: 16, notes: [48, 55, 60, 64], cutoff: 1320 },
        { step: 32, dur: 16, notes: [45, 52, 57, 60], cutoff: 1200 },
        { step: 48, dur: 16, notes: [47, 51, 57, 63], cutoff: 1450 },
        { step: 64, dur: 16, notes: [52, 55, 59, 66], cutoff: 1350 },
        { step: 80, dur: 16, notes: [48, 55, 59, 64], cutoff: 1400 },
        { step: 96, dur: 16, notes: [45, 52, 55, 60], cutoff: 1300 },
        { step: 112, dur: 16, notes: [47, 54, 57, 63], cutoff: 1600 }
      ],
      bass: (function () {
        const roots = [40, 36, 33, 35, 40, 36, 33, 35];
        const seq = [];
        roots.forEach((r) => {
          seq.push(
            r, r + 12, r, r + 12, r, r, r + 12, r,
            r, r + 12, r, r + 12, r, r + 7, r + 12, r + 7
          );
        });
        return seq;
      })(),
      arp: (function () {
        const barPatterns = [
          [64, 67, 71, 76, 79, 76, 71, 67, 64, 67, 71, 76, 78, 76, 71, 67],
          [60, 64, 67, 72, 76, 72, 67, 64, 60, 64, 67, 72, 74, 72, 67, 64],
          [57, 60, 64, 69, 72, 69, 64, 60, 57, 60, 64, 69, 71, 69, 64, 60],
          [59, 63, 66, 71, 75, 71, 66, 63, 59, 63, 66, 71, 78, 75, 71, 66]
        ];
        return barPatterns.concat(barPatterns).reduce((a, b) => a.concat(b), []);
      })(),
      lead: [
        // Bars 1-2 pulse accent
        76, null, null, null, null, null, 79, null, 78, null, 76, null, null, null, null, null,
        76, null, null, null, null, null, 79, null, 81, null, 79, null, 76, null, null, null,
        72, null, null, null, 76, null, 74, null, 72, null, 69, null, null, null, null, null,
        71, null, null, 75, null, null, 78, null, 79, null, 78, null, 75, null, null, null,
        // Bars 5-8 full escape anthem
        76, null, 78, 79, null, 76, null, 71, 76, null, 78, 79, null, 83, null, null,
        84, null, 83, 79, null, 76, null, 72, 76, null, 79, 76, null, 74, null, null,
        72, null, 74, 76, null, 72, null, 69, 72, null, 76, 81, null, 79, null, 76,
        75, null, 78, null, 83, null, 81, null, 79, null, 78, null, 75, null, null, null
      ],
      drums: {
        kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        softPerc: false
      }
    },

    // 4. AMBIENT: Calm Deep Server Room Focus Pad (Cmaj9 / Am11 / Fmaj9 / G6)
    ambient: {
      id: "ambient",
      label: "DEEP FOCUS // SERVER HUM",
      bpm: 72,
      steps: 64,
      chords: [
        { step: 0, dur: 16, notes: [48, 55, 59, 62, 64], cutoff: 640 },
        { step: 16, dur: 16, notes: [45, 52, 55, 59, 62], cutoff: 600 },
        { step: 32, dur: 16, notes: [41, 48, 52, 55, 57], cutoff: 660 },
        { step: 48, dur: 16, notes: [43, 50, 55, 59, 62], cutoff: 680 }
      ],
      bass: [
        36, null, null, null, null, null, null, null, 36, null, null, null, null, null, null, null,
        33, null, null, null, null, null, null, null, 33, null, null, null, null, null, null, null,
        29, null, null, null, null, null, null, null, 29, null, null, null, null, null, null, null,
        31, null, null, null, null, null, null, null, 31, null, null, null, null, null, null, null
      ],
      arp: [
        76, null, null, null, 79, null, null, null, 74, null, null, null, 72, null, null, null,
        76, null, null, null, 72, null, null, null, 69, null, null, null, 71, null, null, null,
        72, null, null, null, 76, null, null, null, 69, null, null, null, 67, null, null, null,
        74, null, null, null, 71, null, null, null, 67, null, null, null, 69, null, null, null
      ],
      lead: null,
      drums: null
    },

    // 5. VICTORY: Triumphant Synthwave Debriefing (Fmaj7 -> G6 -> Em7 -> Am9)
    victory: {
      id: "victory",
      label: "CLEARANCE GRANTED // DAWN",
      bpm: 102,
      steps: 64,
      chords: [
        { step: 0, dur: 16, notes: [53, 57, 60, 64, 67], cutoff: 1150 },
        { step: 16, dur: 16, notes: [55, 59, 62, 64, 69], cutoff: 1200 },
        { step: 32, dur: 16, notes: [52, 55, 59, 62, 67], cutoff: 1100 },
        { step: 48, dur: 16, notes: [57, 60, 64, 67, 71], cutoff: 1250 }
      ],
      bass: [
        29, null, 41, null, 29, null, 41, null, 29, null, 41, null, 36, null, 41, null,
        31, null, 43, null, 31, null, 43, null, 31, null, 43, null, 38, null, 43, null,
        28, null, 40, null, 28, null, 40, null, 28, null, 40, null, 35, null, 40, null,
        33, null, 45, null, 33, null, 45, null, 33, null, 45, null, 40, null, 45, null
      ],
      arp: [
        72, 76, 79, 84, 79, 76, 72, 76, 79, 84, 88, 84, 79, 76, 72, 76,
        74, 79, 83, 86, 83, 79, 74, 79, 83, 86, 91, 86, 83, 79, 74, 79,
        71, 76, 79, 83, 79, 76, 71, 76, 79, 83, 86, 83, 79, 76, 71, 76,
        72, 76, 81, 84, 81, 76, 72, 76, 81, 84, 88, 84, 81, 79, 76, 74
      ],
      lead: [
        81, null, null, 84, 83, null, 79, null, 76, null, null, null, 79, null, 81, null,
        83, null, null, 86, 84, null, 79, null, 74, null, null, null, null, null, null, null,
        79, null, null, 83, 81, null, 76, null, 71, null, null, null, 76, null, 79, null,
        81, null, 84, null, 88, null, 86, null, 84, null, null, null, null, null, null, null
      ],
      drums: {
        kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
        softPerc: true
      }
    }
  };

  /* -------------------- SYNTHESIZER ENGINE -------------------- */
  const BgmEngine = {
    ctx: null,
    masterGain: null,
    duckGain: null,
    muffleFilter: null,
    dryBus: null,
    delayNode: null,
    noiseBuffer: null,

    enabled: true,
    volume: 0.65, // 0.0 - 1.0
    mode: "auto", // "auto" | "lobby" | "infiltration" | "overdrive" | "ambient"
    contextScene: "lobby", // updated by game state ("lobby", "infiltration", "overdrive", "victory")
    activeTrackId: "lobby",

    isPlaying: false,
    isMuffled: false,
    currentStep: 0,
    nextNoteTime: 0,
    schedulerHandle: null,
    lookaheadMs: 25,
    scheduleAheadSec: 0.12,
    onStateChange: null,

    attachContext(audioCtx) {
      if (!audioCtx) return;
      if (this.ctx === audioCtx && this.masterGain) return;

      this.ctx = audioCtx;

      // Build studio mixing chain: dryBus + echoDelay -> muffleFilter -> duckGain -> compressor -> masterGain -> destination
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.01;
      comp.release.value = 0.2;

      this.masterGain = audioCtx.createGain();
      this.masterGain.gain.value = this.enabled ? this.computeTargetGain() : 0.0001;

      this.duckGain = audioCtx.createGain();
      this.duckGain.gain.value = 1.0;

      this.muffleFilter = audioCtx.createBiquadFilter();
      this.muffleFilter.type = "lowpass";
      this.muffleFilter.frequency.value = 16000;
      this.muffleFilter.Q.value = 0.7;

      this.dryBus = audioCtx.createGain();
      this.dryBus.gain.value = 0.85;

      // Stereo/Echo feedback delay for lush 90s synth depth
      this.delayNode = audioCtx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.275;
      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.32;
      const delayLPF = audioCtx.createBiquadFilter();
      delayLPF.type = "lowpass";
      delayLPF.frequency.value = 1900;
      const delayWet = audioCtx.createGain();
      delayWet.gain.value = 0.28;

      this.delayNode.connect(delayLPF);
      delayLPF.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayLPF.connect(delayWet);

      this.dryBus.connect(this.muffleFilter);
      delayWet.connect(this.muffleFilter);

      this.muffleFilter.connect(this.duckGain);
      this.duckGain.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(audioCtx.destination);

      // Pre-generate 0.5s white noise buffer for crisp percussion
      const bufLen = Math.floor(audioCtx.sampleRate * 0.4);
      this.noiseBuffer = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    },

    computeTargetGain() {
      // Scale slider 0..1 into pleasant musical curve (max ~0.34 master so terminal SFX remain crisp above it)
      const v = Math.max(0, Math.min(1, this.volume));
      return v * v * 0.34;
    },

    resolveDesiredTrack() {
      if (this.mode && this.mode !== "auto" && TRACKS[this.mode]) {
        return this.mode;
      }
      return TRACKS[this.contextScene] ? this.contextScene : "lobby";
    },

    getCurrentTrackInfo() {
      const id = this.resolveDesiredTrack();
      return TRACKS[id] || TRACKS.lobby;
    },

    setScene(sceneName) {
      if (!TRACKS[sceneName]) return;
      this.contextScene = sceneName;
      const nextTrack = this.resolveDesiredTrack();
      if (nextTrack !== this.activeTrackId) {
        this.switchTrack(nextTrack);
      }
      this.notifyUI();
    },

    setMode(modeName) {
      this.mode = modeName || "auto";
      const nextTrack = this.resolveDesiredTrack();
      if (nextTrack !== this.activeTrackId) {
        this.switchTrack(nextTrack);
      }
      this.notifyUI();
    },

    setVolume(vol0to100) {
      this.volume = Math.max(0, Math.min(100, Number(vol0to100))) / 100;
      if (this.ctx && this.masterGain && this.enabled) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.computeTargetGain(), now, 0.06);
      }
      this.notifyUI();
    },

    setEnabled(flag, audioCtxProvider) {
      this.enabled = Boolean(flag);
      if (this.enabled) {
        if (typeof audioCtxProvider === "function") {
          const c = audioCtxProvider();
          if (c) this.attachContext(c);
        }
        this.start();
      } else {
        this.stop();
      }
      this.notifyUI();
    },

    setMuffled(muffled) {
      this.isMuffled = Boolean(muffled);
      if (!this.ctx || !this.muffleFilter || !this.duckGain) return;
      const now = this.ctx.currentTime;
      this.muffleFilter.frequency.cancelScheduledValues(now);
      this.duckGain.gain.cancelScheduledValues(now);
      if (this.isMuffled) {
        this.muffleFilter.frequency.setTargetAtTime(520, now, 0.12);
        this.duckGain.gain.setTargetAtTime(0.45, now, 0.12);
      } else {
        this.muffleFilter.frequency.setTargetAtTime(16000, now, 0.12);
        this.duckGain.gain.setTargetAtTime(1.0, now, 0.12);
      }
    },

    duckTemporarily(durationSec) {
      if (!this.ctx || !this.duckGain) return;
      const now = this.ctx.currentTime;
      this.duckGain.gain.cancelScheduledValues(now);
      this.duckGain.gain.setTargetAtTime(0.15, now, 0.05);
      this.duckGain.gain.setTargetAtTime(this.isMuffled ? 0.45 : 1.0, now + (durationSec || 1.8), 0.35);
    },

    switchTrack(newTrackId) {
      if (!TRACKS[newTrackId]) return;
      this.activeTrackId = newTrackId;
      this.currentStep = 0;
      if (this.ctx && this.masterGain && this.isPlaying) {
        // Gentle micro-crossfade feel
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value * 0.5), now);
        this.masterGain.gain.setTargetAtTime(this.computeTargetGain(), now + 0.05, 0.22);
      }
      this.notifyUI();
    },

    start() {
      if (!this.enabled || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.activeTrackId = this.resolveDesiredTrack();

      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.computeTargetGain(), now, 0.25);
      }

      if (this.isPlaying) return;
      this.isPlaying = true;
      this.currentStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.06;

      if (this.schedulerHandle) clearInterval(this.schedulerHandle);
      this.schedulerHandle = setInterval(() => this.schedulerTick(), this.lookaheadMs);
      this.notifyUI();
    },

    stop() {
      this.isPlaying = false;
      if (this.schedulerHandle) {
        clearInterval(this.schedulerHandle);
        this.schedulerHandle = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      this.notifyUI();
    },

    schedulerTick() {
      if (!this.isPlaying || !this.enabled || !this.ctx) return;
      if (this.ctx.state !== "running") return;

      const track = TRACKS[this.activeTrackId] || TRACKS.lobby;
      const stepDur = 60 / track.bpm / 4; // 16th note in seconds

      // Catch up guard if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.2) {
        this.nextNoteTime = this.ctx.currentTime + 0.04;
      }

      while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadSec) {
        this.scheduleStep(track, this.currentStep, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.currentStep = (this.currentStep + 1) % track.steps;
      }
    },

    scheduleStep(track, step, time, stepDur) {
      // 1. Warm Analog Poly-Pad Chords
      if (track.chords) {
        for (let i = 0; i < track.chords.length; i++) {
          const ch = track.chords[i];
          if (ch.step === step) {
            this.playPadChord(ch.notes, time, ch.dur * stepDur, ch.cutoff || 900);
          }
        }
      }

      // 2. Synth Bass
      if (track.bass && track.bass[step] != null) {
        this.playBassNote(track.bass[step], time, stepDur * 1.65, track.id === "ambient");
      }

      // 3. Cyber Arpeggio
      if (track.arp && track.arp[step] != null) {
        this.playArpNote(track.arp[step], time, stepDur * (track.id === "ambient" ? 3.2 : 1.15));
      }

      // 4. Synth Lead Melody
      if (track.lead && track.lead[step] != null) {
        this.playLeadNote(track.lead[step], time, stepDur * 2.4);
      }

      // 5. Electronic Percussion
      if (track.drums) {
        const dStep = step % 16;
        const soft = Boolean(track.drums.softPerc);
        if (track.drums.kick && track.drums.kick[dStep]) {
          this.playKick(time, soft ? 0.2 : 0.34);
        }
        if (track.drums.snare && track.drums.snare[dStep]) {
          this.playSnare(time, soft ? 0.08 : 0.17);
        }
        if (track.drums.hat && track.drums.hat[dStep]) {
          const accent = dStep % 4 === 2 ? 1.25 : 0.7;
          this.playHiHat(time, (soft ? 0.032 : 0.052) * accent, dStep === 14);
        }
      }
    },

    /* -------------------- INSTRUMENT VOICES -------------------- */
    playPadChord(midiNotes, time, dur, cutoffHz) {
      const ctx = this.ctx;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoffHz * 0.7, time);
      filter.frequency.linearRampToValueAtTime(cutoffHz, time + dur * 0.45);
      filter.frequency.linearRampToValueAtTime(cutoffHz * 0.65, time + dur);
      filter.Q.value = 1.2;

      const env = ctx.createGain();
      const peak = 0.055 / Math.max(1, Math.sqrt(midiNotes.length * 0.5));
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(peak, time + Math.min(0.35, dur * 0.25));
      env.gain.setValueAtTime(peak * 0.85, time + dur * 0.75);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.15);

      filter.connect(env);
      env.connect(this.dryBus);
      env.connect(this.delayNode);

      midiNotes.forEach((note, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(mtof(note), time);
        osc.detune.setValueAtTime((idx % 2 === 0 ? -6 : 6) + (idx - 1.5) * 1.5, time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.18);
      });
    },

    playBassNote(midiNote, time, dur, isAmbient) {
      const ctx = this.ctx;
      const freq = mtof(midiNote);

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      osc.type = isAmbient ? "triangle" : "sawtooth";
      sub.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      sub.frequency.setValueAtTime(freq * 0.5, time);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      if (isAmbient) {
        filter.frequency.setValueAtTime(260, time);
      } else {
        filter.frequency.setValueAtTime(720, time);
        filter.frequency.exponentialRampToValueAtTime(170, time + dur);
        filter.Q.value = 2.8;
      }

      const env = ctx.createGain();
      const peak = isAmbient ? 0.18 : 0.22;
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(peak, time + (isAmbient ? 0.08 : 0.012));
      env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);

      osc.start(time);
      sub.start(time);
      osc.stop(time + dur + 0.02);
      sub.stop(time + dur + 0.02);
    },

    playArpNote(midiNote, time, dur) {
      const ctx = this.ctx;
      const freq = mtof(midiNote);

      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);

      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 2, time);
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.22;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, time);
      filter.frequency.exponentialRampToValueAtTime(750, time + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.085, time + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      osc.connect(filter);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);
      env.connect(this.delayNode);

      osc.start(time);
      shimmer.start(time);
      osc.stop(time + dur + 0.02);
      shimmer.stop(time + dur + 0.02);
    },

    playLeadNote(midiNote, time, dur) {
      const ctx = this.ctx;
      const freq = mtof(midiNote);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq, time);
      osc1.detune.value = -7;
      osc2.detune.value = 7;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, time);
      filter.frequency.linearRampToValueAtTime(2600, time + Math.min(0.09, dur * 0.35));
      filter.frequency.exponentialRampToValueAtTime(1100, time + dur);
      filter.Q.value = 2.0;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.078, time + 0.022);
      env.gain.setValueAtTime(0.065, time + dur * 0.6);
      env.gain.exponentialRampToValueAtTime(0.0008, time + dur + 0.04);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);
      env.connect(this.delayNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.05);
      osc2.stop(time + dur + 0.05);
    },

    playKick(time, level) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(132, time);
      osc.frequency.exponentialRampToValueAtTime(38, time + 0.13);

      env.gain.setValueAtTime(level, time);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

      osc.connect(env);
      env.connect(this.dryBus);
      osc.start(time);
      osc.stop(time + 0.19);
    },

    playSnare(time, level) {
      const ctx = this.ctx;
      if (!this.noiseBuffer) return;

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1650, time);
      filter.Q.value = 0.9;

      const env = ctx.createGain();
      env.gain.setValueAtTime(level, time);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

      noise.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);
      env.connect(this.delayNode);

      // Subtle body pop
      const body = ctx.createOscillator();
      const bodyEnv = ctx.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(195, time);
      body.frequency.exponentialRampToValueAtTime(95, time + 0.06);
      bodyEnv.gain.setValueAtTime(level * 0.65, time);
      bodyEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      body.connect(bodyEnv);
      bodyEnv.connect(this.dryBus);

      noise.start(time);
      noise.stop(time + 0.15);
      body.start(time);
      body.stop(time + 0.08);
    },

    playHiHat(time, level, isOpen) {
      const ctx = this.ctx;
      if (!this.noiseBuffer) return;

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6800, time);

      const dur = isOpen ? 0.13 : 0.042;
      const env = ctx.createGain();
      env.gain.setValueAtTime(level, time);
      env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      noise.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);

      noise.start(time);
      noise.stop(time + dur + 0.01);
    },

    notifyUI() {
      if (typeof this.onStateChange === "function") {
        this.onStateChange({
          enabled: this.enabled,
          playing: this.isPlaying,
          volume: Math.round(this.volume * 100),
          mode: this.mode,
          track: this.getCurrentTrackInfo()
        });
      }
    }
  };

  global.DOS_BGM_ENGINE = BgmEngine;
})(window);
