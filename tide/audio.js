(function () {
  "use strict";

  var PENTATONIC_FREQS = [
    220.0,   // A3
    293.66,  // D4
    329.63,  // E4
    369.99,  // F#4
    440.0,   // A4
    493.88,  // B4
    587.33,  // D5
    659.25,  // E5
    739.99   // F#5
  ];

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function isFiniteNum(v) {
    return typeof v === "number" && Number.isFinite(v);
  }

  function getAudioContextCtor() {
    if (typeof window === "undefined") return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  /**
   * Generate a seamless stereo noise buffer ('pink' or 'brown')
   * with a cosine crossfade at the loop seam to prevent clicks.
   */
  function createSeamlessNoiseBuffer(ctx, durationSec, color) {
    var sampleRate = ctx.sampleRate;
    var length = Math.max(1, Math.floor(sampleRate * durationSec));
    var fadeSamples = Math.min(Math.floor(sampleRate * 0.3), Math.floor(length / 4));
    var totalSamples = length + fadeSamples;
    var buffer = ctx.createBuffer(2, length, sampleRate);

    for (var ch = 0; ch < 2; ch++) {
      var raw = new Float32Array(totalSamples);
      var i;

      if (color === "brown") {
        var lastOut = 0;
        for (i = 0; i < totalSamples; i++) {
          var white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.022 * white) / 1.022;
          raw[i] = lastOut * 3.1;
        }
      } else {
        // Paul Kellet refined pink noise filter
        var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (i = 0; i < totalSamples; i++) {
          var w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        }
      }

      // Soft normalize peak to prevent unexpected headroom loss
      var peak = 0;
      for (i = 0; i < totalSamples; i++) {
        var a = Math.abs(raw[i]);
        if (a > peak) peak = a;
      }
      var norm = peak > 0.0001 ? 0.85 / peak : 1;

      var out = buffer.getChannelData(ch);
      for (i = 0; i < length; i++) {
        out[i] = raw[i] * norm;
      }

      // Crossfade the extra tail onto the beginning for an invisible loop seam
      for (i = 0; i < fadeSamples; i++) {
        var t = i / fadeSamples;
        var fadeIn = Math.sin(t * Math.PI * 0.5);
        var fadeOut = Math.cos(t * Math.PI * 0.5);
        out[i] = out[i] * fadeIn + raw[length + i] * norm * fadeOut;
      }
    }

    return buffer;
  }

  /**
   * Generate a dark, misty coastal impulse response for the ConvolverNode.
   */
  function createCoastalImpulse(ctx, durationSec, decay) {
    var sampleRate = ctx.sampleRate;
    var length = Math.max(1, Math.floor(sampleRate * durationSec));
    var buffer = ctx.createBuffer(2, length, sampleRate);

    for (var ch = 0; ch < 2; ch++) {
      var data = buffer.getChannelData(ch);
      var lp = 0;
      var lpCoeff = 0.16; // Warm dark damping across misty water
      for (var i = 0; i < length; i++) {
        var t = i / length;
        // Soft early bloom (first 40ms) then smooth exponential decay
        var attack = i < sampleRate * 0.04 ? i / (sampleRate * 0.04) : 1;
        var env = attack * Math.pow(1 - t, decay);
        var white = Math.random() * 2 - 1;
        lp += lpCoeff * (white - lp);
        data[i] = lp * env * 0.9;
      }
    }

    return buffer;
  }

  function createNoopController() {
    var vol = 0.78;
    return {
      toggle: function () {
        return Promise.resolve(false);
      },
      setEnabled: function () {
        return Promise.resolve(false);
      },
      isEnabled: function () {
        return false;
      },
      update: function () {},
      playLanternChime: function () {},
      playFoghorn: function () {},
      setVolume: function (v) {
        if (isFiniteNum(v)) vol = clamp(v, 0, 1);
      },
      destroy: function () {}
    };
  }

  function create() {
    var AudioCtx = getAudioContextCtor();
    if (!AudioCtx) {
      return createNoopController();
    }

    var ctx = null;
    var destroyed = false;
    var enabled = false;
    var volume = 0.78;
    var suspendTimer = null;
    var lastFoghornTime = -10;
    var lastChimeTime = -10;

    // Latest acoustic scene parameters
    var scene = {
      tideLevel: 0.5,
      windSpeed: 0.35,
      wavePhase: 0,
      timeOfDay: 19.2
    };

    // Persistent audio graph nodes (initialized lazily on first user gesture)
    var nodes = null;

    function clearSuspendTimer() {
      if (suspendTimer !== null) {
        clearTimeout(suspendTimer);
        suspendTimer = null;
      }
    }

    function ensureGraph() {
      if (destroyed) return false;
      if (ctx && nodes) return true;

      try {
        ctx = new AudioCtx();
      } catch (_err) {
        return false;
      }

      var now = ctx.currentTime;

      // Master bus: warmth lowpass -> gentle safety compressor -> masterGain -> destination
      var masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);

      var compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-10, now);
      compressor.knee.setValueAtTime(18, now);
      compressor.ratio.setValueAtTime(3, now);
      compressor.attack.setValueAtTime(0.012, now);
      compressor.release.setValueAtTime(0.25, now);

      var masterWarmth = ctx.createBiquadFilter();
      masterWarmth.type = "lowpass";
      masterWarmth.frequency.setValueAtTime(9500, now);
      masterWarmth.Q.setValueAtTime(0.5, now);

      masterWarmth.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Shared dark coastal reverb send bus
      var reverbSend = ctx.createGain();
      reverbSend.gain.setValueAtTime(1.0, now);

      var convolver = ctx.createConvolver();
      convolver.buffer = createCoastalImpulse(ctx, 2.8, 2.6);

      var reverbWet = ctx.createGain();
      reverbWet.gain.setValueAtTime(0.55, now);

      reverbSend.connect(convolver);
      convolver.connect(reverbWet);
      reverbWet.connect(masterWarmth);

      // Shared seamless stereo noise buffers
      var brownBuffer = createSeamlessNoiseBuffer(ctx, 10.0, "brown");
      var pinkBuffer = createSeamlessNoiseBuffer(ctx, 9.2, "pink");

      // 1A. Ocean Surf — Deep Rolling Swell (brown noise -> warm lowpass)
      var swellSrc = ctx.createBufferSource();
      swellSrc.buffer = brownBuffer;
      swellSrc.loop = true;

      var swellFilter = ctx.createBiquadFilter();
      swellFilter.type = "lowpass";
      swellFilter.frequency.setValueAtTime(190, now);
      swellFilter.Q.setValueAtTime(0.65, now);

      var swellGain = ctx.createGain();
      swellGain.gain.setValueAtTime(0.26, now);

      swellSrc.connect(swellFilter);
      swellFilter.connect(swellGain);
      swellGain.connect(masterWarmth);

      // 1B. Ocean Surf — Foam & Pebble Wash on Retreat (pink noise -> HP + LP)
      var foamSrc = ctx.createBufferSource();
      foamSrc.buffer = pinkBuffer;
      foamSrc.loop = true;

      var foamHP = ctx.createBiquadFilter();
      foamHP.type = "highpass";
      foamHP.frequency.setValueAtTime(460, now);
      foamHP.Q.setValueAtTime(0.6, now);

      var foamLP = ctx.createBiquadFilter();
      foamLP.type = "lowpass";
      foamLP.frequency.setValueAtTime(1700, now);
      foamLP.Q.setValueAtTime(0.7, now);

      var foamGain = ctx.createGain();
      foamGain.gain.setValueAtTime(0.05, now);

      foamSrc.connect(foamHP);
      foamHP.connect(foamLP);
      foamLP.connect(foamGain);
      foamGain.connect(masterWarmth);

      // 2. Soft Sea Breeze (decorrelated pink noise -> gentle bandpass)
      var breezeSrc = ctx.createBufferSource();
      breezeSrc.buffer = pinkBuffer;
      breezeSrc.loop = true;
      breezeSrc.playbackRate.setValueAtTime(0.83, now);

      var breezeFilter = ctx.createBiquadFilter();
      breezeFilter.type = "bandpass";
      breezeFilter.frequency.setValueAtTime(440, now);
      breezeFilter.Q.setValueAtTime(1.85, now);

      var breezeGain = ctx.createGain();
      breezeGain.gain.setValueAtTime(0.035, now);

      breezeSrc.connect(breezeFilter);
      breezeFilter.connect(breezeGain);
      breezeGain.connect(masterWarmth);

      // Start looping ambient sources (completely silent while masterGain is 0)
      swellSrc.start(now, 0);
      foamSrc.start(now, 1.3);
      breezeSrc.start(now, 4.7);

      nodes = {
        masterGain: masterGain,
        masterWarmth: masterWarmth,
        compressor: compressor,
        reverbSend: reverbSend,
        convolver: convolver,
        reverbWet: reverbWet,
        swellSrc: swellSrc,
        swellFilter: swellFilter,
        swellGain: swellGain,
        foamSrc: foamSrc,
        foamHP: foamHP,
        foamLP: foamLP,
        foamGain: foamGain,
        breezeSrc: breezeSrc,
        breezeFilter: breezeFilter,
        breezeGain: breezeGain
      };

      applySceneToGraph(true);
      return true;
    }

    function applySceneToGraph(immediate) {
      if (!ctx || !nodes || destroyed) return;

      var now = ctx.currentTime;
      var tc = immediate ? 0.015 : 0.11;

      var tide = clamp(scene.tideLevel, 0, 1);
      var wind = clamp(scene.windSpeed, 0, 1);
      var phase = scene.wavePhase;
      var hour = ((scene.timeOfDay % 24) + 24) % 24;

      // Daylight factor: 0 at night, 1 at midday — subtly opens airiness in daytime
      var daylight = clamp(Math.sin(((hour - 5.5) / 13) * Math.PI), 0, 1);

      // Slow breathing wave envelopes
      var swellCycle = 0.5 + 0.5 * Math.sin(phase);
      var swellEnv = Math.pow(swellCycle, 1.35);

      // Foam/pebble wash lags behind the swell crest during retreat
      var foamCycle = 0.5 + 0.5 * Math.sin(phase - 0.95);
      var foamEnv = Math.pow(foamCycle, 2.25);

      // Secondary slow breeze drift
      var breezeDrift = 0.5 + 0.5 * Math.sin(phase * 0.37 + 1.1);

      // Layer 1A: Deep Rolling Swell
      var swellFreq = 115 + swellEnv * (115 + wind * 65) + tide * 45 + daylight * 20;
      var swellLevel = (0.14 + swellEnv * 0.19) * (0.78 + tide * 0.34) * (0.82 + wind * 0.36);

      nodes.swellFilter.frequency.setTargetAtTime(clamp(swellFreq, 80, 460), now, tc);
      nodes.swellGain.gain.setTargetAtTime(clamp(swellLevel, 0.04, 0.44), now, tc);

      // Layer 1B: Foam & Pebble Wash
      var foamCutoff = 1150 + foamEnv * 950 + wind * 550 + daylight * 220;
      var foamLevel = (0.012 + foamEnv * (0.075 + wind * 0.055)) * (1.08 - tide * 0.22);

      nodes.foamLP.frequency.setTargetAtTime(clamp(foamCutoff, 850, 3200), now, tc);
      nodes.foamGain.gain.setTargetAtTime(clamp(foamLevel, 0.005, 0.16), now, tc);

      // Layer 2: Soft Sea Breeze
      var breezeFreq = 310 + wind * 320 + breezeDrift * 130 + daylight * 55;
      var breezeLevel = (0.01 + wind * wind * 0.085 + wind * 0.03) * (0.72 + breezeDrift * 0.38);

      nodes.breezeFilter.frequency.setTargetAtTime(clamp(breezeFreq, 240, 920), now, tc * 1.4);
      nodes.breezeGain.gain.setTargetAtTime(clamp(breezeLevel, 0.004, 0.13), now, tc * 1.4);

      // Subtle master tonal warmth shift between night and day
      var warmthFreq = 7200 + daylight * 3400;
      nodes.masterWarmth.frequency.setTargetAtTime(warmthFreq, now, 0.35);
    }

    function rampMasterTo(targetGain, durationSec) {
      if (!ctx || !nodes) return;
      var now = ctx.currentTime;
      var param = nodes.masterGain.gain;
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(clamp(targetGain, 0, 1), now + durationSec);
    }

    function setEnabled(nextState) {
      var want = Boolean(nextState);

      if (destroyed) {
        return Promise.resolve(false);
      }

      if (want) {
        clearSuspendTimer();
        if (!ensureGraph()) {
          enabled = false;
          return Promise.resolve(false);
        }

        enabled = true;
        var resumePromise;
        try {
          resumePromise = ctx.state === "running" ? Promise.resolve() : ctx.resume();
        } catch (_err) {
          enabled = false;
          return Promise.resolve(false);
        }

        return resumePromise.then(
          function () {
            if (destroyed || !enabled) return false;
            applySceneToGraph(true);
            rampMasterTo(volume, 0.65);
            return true;
          },
          function () {
            enabled = false;
            return false;
          }
        );
      } else {
        enabled = false;
        clearSuspendTimer();
        if (ctx && nodes) {
          rampMasterTo(0, 0.45);
          suspendTimer = setTimeout(function () {
            suspendTimer = null;
            if (!enabled && !destroyed && ctx && ctx.state === "running") {
              ctx.suspend().catch(function () {});
            }
          }, 520);
        }
        return Promise.resolve(false);
      }
    }

    function toggle() {
      return setEnabled(!enabled);
    }

    function isEnabled() {
      return enabled && !destroyed;
    }

    function update(params) {
      if (destroyed || !params || typeof params !== "object") return;

      if (isFiniteNum(params.tideLevel)) scene.tideLevel = clamp(params.tideLevel, 0, 1);
      if (isFiniteNum(params.windSpeed)) scene.windSpeed = clamp(params.windSpeed, 0, 1);
      if (isFiniteNum(params.wavePhase)) scene.wavePhase = params.wavePhase;
      if (isFiniteNum(params.timeOfDay)) scene.timeOfDay = params.timeOfDay;

      if (enabled && ctx && nodes && ctx.state === "running") {
        applySceneToGraph(false);
      }
    }

    /**
     * Warm, resonant D-major pentatonic lantern chime with soft attack,
     * gentle stereo pan, lowpass decay, and misty coastal reverb send.
     */
    function playLanternChime(pitchIndex) {
      if (destroyed || !enabled || !ctx || !nodes || ctx.state !== "running") return;

      var now = ctx.currentTime;
      // Soft debounce to keep rapid clicks silky
      if (now - lastChimeTime < 0.045) return;
      lastChimeTime = now;

      var idx = Math.floor(isFiniteNum(pitchIndex) ? pitchIndex : 0);
      var len = PENTATONIC_FREQS.length;
      var normIdx = ((idx % len) + len) % len;
      var freq = PENTATONIC_FREQS[normIdx];

      // Subtle organic micro-detune (+/- 2.5 cents)
      var detune = (Math.random() - 0.5) * 5;

      // Fundamental sine (marimba/bell body)
      var osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc1.detune.setValueAtTime(detune, now);

      // Warm octave overtone
      var osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc2.detune.setValueAtTime(detune + 3, now);

      var osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.0001, now);
      osc2Gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      osc2Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      // Delicate bell shimmer partial
      var osc3 = ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 2.998, now);

      var osc3Gain = ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.0001, now);
      osc3Gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
      osc3Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      // Voice lowpass filter for warm wooden/glass decay
      var filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(freq * 4.2, 2400), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.25, 420), now + 2.1);
      filter.Q.setValueAtTime(0.7, now);

      // Main voice amplitude envelope (zero click soft attack, serene 2.8s tail)
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.16, now + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.85);

      // Subtle stereo pan mapped gently across the pentatonic register
      var panPos = ((normIdx / (len - 1)) * 2 - 1) * 0.34 + (Math.random() - 0.5) * 0.1;
      var panner = null;
      if (typeof ctx.createStereoPanner === "function") {
        panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(clamp(panPos, -0.45, 0.45), now);
      }

      var wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.48, now);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      osc3.connect(osc3Gain);
      osc3Gain.connect(filter);

      filter.connect(env);
      if (panner) {
        env.connect(panner);
        panner.connect(nodes.masterWarmth);
        panner.connect(wetSend);
      } else {
        env.connect(nodes.masterWarmth);
        env.connect(wetSend);
      }
      wetSend.connect(nodes.reverbSend);

      var stopTime = now + 2.95;
      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(stopTime);
      osc2.stop(stopTime);
      osc3.stop(stopTime);

      osc1.onended = function () {
        try {
          osc1.disconnect();
          osc2.disconnect();
          osc3.disconnect();
          osc2Gain.disconnect();
          osc3Gain.disconnect();
          filter.disconnect();
          env.disconnect();
          wetSend.disconnect();
          if (panner) panner.disconnect();
        } catch (_e) {}
      };
    }

    /**
     * Distant, deeply muted coastal foghorn (~98 Hz fundamental + detuned fifth),
     * heavily lowpassed with a misty echo and reverb tail.
     */
    function playFoghorn() {
      if (destroyed || !enabled || !ctx || !nodes || ctx.state !== "running") return;

      var now = ctx.currentTime;
      // Prevent accidental double-trigger pileups
      if (now - lastFoghornTime < 0.8) return;
      lastFoghornTime = now;

      // Base pitch around 98 Hz (G2) with slight natural variation (94–104 Hz)
      var baseFreq = 98 + (Math.random() - 0.5) * 6;
      var sagFreq = baseFreq * 0.982; // Gentle air-pressure drop at release

      var oscFund = ctx.createOscillator();
      oscFund.type = "sawtooth";
      oscFund.frequency.setValueAtTime(baseFreq, now);
      oscFund.frequency.setValueAtTime(baseFreq, now + 2.2);
      oscFund.frequency.linearRampToValueAtTime(sagFreq, now + 4.8);

      var oscDetune = ctx.createOscillator();
      oscDetune.type = "triangle";
      oscDetune.frequency.setValueAtTime(baseFreq * 0.996, now);
      oscDetune.frequency.setValueAtTime(baseFreq * 0.996, now + 2.2);
      oscDetune.frequency.linearRampToValueAtTime(sagFreq * 0.996, now + 4.8);

      // Soft detuned fifth
      var fifthFreq = baseFreq * 1.498;
      var oscFifth = ctx.createOscillator();
      oscFifth.type = "sawtooth";
      oscFifth.frequency.setValueAtTime(fifthFreq, now);
      oscFifth.frequency.setValueAtTime(fifthFreq, now + 2.2);
      oscFifth.frequency.linearRampToValueAtTime(fifthFreq * 0.982, now + 4.8);

      var fifthGain = ctx.createGain();
      fifthGain.gain.setValueAtTime(0.32, now);

      // Warm sub-octave presence
      var oscSub = ctx.createOscillator();
      oscSub.type = "sine";
      oscSub.frequency.setValueAtTime(baseFreq * 0.5, now);

      var subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.28, now);

      // Heavy two-stage lowpass for deeply muted, kilometers-away brass character
      var lp1 = ctx.createBiquadFilter();
      lp1.type = "lowpass";
      lp1.Q.setValueAtTime(1.1, now);
      lp1.frequency.setValueAtTime(175, now);
      lp1.frequency.linearRampToValueAtTime(340, now + 1.05);
      lp1.frequency.setValueAtTime(325, now + 2.4);
      lp1.frequency.exponentialRampToValueAtTime(140, now + 4.9);

      var lp2 = ctx.createBiquadFilter();
      lp2.type = "lowpass";
      lp2.Q.setValueAtTime(0.6, now);
      lp2.frequency.setValueAtTime(420, now);

      // Haunting slow-bloom amplitude envelope
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.145, now + 0.95);
      env.gain.setValueAtTime(0.135, now + 2.35);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 5.05);

      // Distant water reflection delay -> reverb
      var dryGain = ctx.createGain();
      dryGain.gain.setValueAtTime(0.45, now);

      var wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.85, now);

      var echoDelay = ctx.createDelay(1.0);
      echoDelay.delayTime.setValueAtTime(0.44, now);

      var echoFilter = ctx.createBiquadFilter();
      echoFilter.type = "lowpass";
      echoFilter.frequency.setValueAtTime(380, now);

      var echoGain = ctx.createGain();
      echoGain.gain.setValueAtTime(0.34, now);

      oscFund.connect(lp1);
      oscDetune.connect(lp1);
      oscFifth.connect(fifthGain);
      fifthGain.connect(lp1);
      oscSub.connect(subGain);
      subGain.connect(lp1);

      lp1.connect(lp2);
      lp2.connect(env);

      env.connect(dryGain);
      dryGain.connect(nodes.masterWarmth);

      env.connect(wetSend);
      wetSend.connect(nodes.reverbSend);

      env.connect(echoDelay);
      echoDelay.connect(echoFilter);
      echoFilter.connect(echoGain);
      echoGain.connect(nodes.reverbSend);

      var stopTime = now + 5.2;
      oscFund.start(now);
      oscDetune.start(now);
      oscFifth.start(now);
      oscSub.start(now);

      oscFund.stop(stopTime);
      oscDetune.stop(stopTime);
      oscFifth.stop(stopTime);
      oscSub.stop(stopTime);

      oscFund.onended = function () {
        setTimeout(function () {
          try {
            oscFund.disconnect();
            oscDetune.disconnect();
            oscFifth.disconnect();
            oscSub.disconnect();
            fifthGain.disconnect();
            subGain.disconnect();
            lp1.disconnect();
            lp2.disconnect();
            env.disconnect();
            dryGain.disconnect();
            wetSend.disconnect();
            echoDelay.disconnect();
            echoFilter.disconnect();
            echoGain.disconnect();
          } catch (_e) {}
        }, 700);
      };
    }

    function setVolume(v) {
      if (!isFiniteNum(v)) return;
      volume = clamp(v, 0, 1);
      if (enabled && ctx && nodes && !destroyed) {
        rampMasterTo(volume, 0.12);
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      enabled = false;
      clearSuspendTimer();

      if (ctx && nodes) {
        try {
          rampMasterTo(0, 0.04);
        } catch (_e) {}

        var localCtx = ctx;
        var localNodes = nodes;
        ctx = null;
        nodes = null;

        setTimeout(function () {
          try {
            localNodes.swellSrc.stop();
            localNodes.foamSrc.stop();
            localNodes.breezeSrc.stop();
          } catch (_e) {}
          try {
            localNodes.masterGain.disconnect();
          } catch (_e) {}
          try {
            localCtx.close().catch(function () {});
          } catch (_e) {}
        }, 60);
      }
    }

    return {
      toggle: toggle,
      setEnabled: setEnabled,
      isEnabled: isEnabled,
      update: update,
      playLanternChime: playLanternChime,
      playFoghorn: playFoghorn,
      setVolume: setVolume,
      destroy: destroy
    };
  }

  window.TideAudio = {
    create: create
  };
})();
