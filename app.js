/**
 * TIMER KRAEPELIN - 15 DETIK PER LAP
 * Presisi tinggi menggunakan Web Audio API, Delta Timestamp, dan Wake Lock.
 */

(function () {
  'use strict';

  // --- DOM Elements ---
  const views = {
    setup: document.getElementById('setupView'),
    timer: document.getElementById('timerView'),
    completed: document.getElementById('completedView')
  };

  const flashOverlay = document.getElementById('flashOverlay');
  const prepOverlay = document.getElementById('prepOverlay');
  const prepCounterNumber = document.getElementById('prepCounterNumber');
  const pindahBanner = document.getElementById('pindahBanner');

  // Mode Switcher & Hero Slider Elements
  const brandBadge = document.getElementById('brandBadge');
  const modeSwitcher = document.querySelector('.mode-switcher');
  const tabKraepelin = document.getElementById('tabKraepelin');
  const tabPauli = document.getElementById('tabPauli');
  const heroSliderTrack = document.getElementById('heroSliderTrack');
  const slideKraepelin = document.getElementById('slideKraepelin');
  const slidePauli = document.getElementById('slidePauli');

  // Pauli Setup inputs
  const pauliMinutesInput = document.getElementById('pauliMinutesInput');
  const pauliTotalEstimate = document.getElementById('pauliTotalEstimate');
  const pauliChips = document.querySelectorAll('.pauli-chip');
  const btnDecPauliMin = document.getElementById('btnDecPauliMin');
  const btnIncPauliMin = document.getElementById('btnIncPauliMin');
  const pauliSoundTypeSelect = document.getElementById('pauliSoundTypeSelect');
  const pauliTestAudioBtn = document.getElementById('pauliTestAudioBtn');
  const pauliVolumeSlider = document.getElementById('pauliVolumeSlider');
  const pauliVolumeDisplay = document.getElementById('pauliVolumeDisplay');
  const pauliPrepCountdownCheckbox = document.getElementById('pauliPrepCountdownCheckbox');
  const startPauliBtn = document.getElementById('startPauliBtn');

  // Setup inputs (Kraepelin)
  const totalLapsInput = document.getElementById('totalLapsInput');
  const lapDurationInput = document.getElementById('lapDurationInput');
  const soundTypeSelect = document.getElementById('soundTypeSelect');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeDisplay = document.getElementById('volumeDisplay');
  const prepCountdownCheckbox = document.getElementById('prepCountdownCheckbox');
  const totalTimeEstimate = document.getElementById('totalTimeEstimate');
  const presetChips = document.querySelectorAll('.chip:not(.pauli-chip)');
  const btnDecLaps = document.getElementById('btnDecLaps');
  const btnIncLaps = document.getElementById('btnIncLaps');
  const btnDecDuration = document.getElementById('btnDecDuration');
  const btnIncDuration = document.getElementById('btnIncDuration');
  const testAudioBtn = document.getElementById('testAudioBtn');
  const startTimerBtn = document.getElementById('startTimerBtn');

  // Header & Theme
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const wakeLockStatus = document.getElementById('wakeLockStatus');

  // Active Timer displays
  const currentLapMetaLabel = document.getElementById('currentLapMetaLabel');
  const currentLapBadge = document.getElementById('currentLapBadge');
  const timerStatusBadge = document.getElementById('timerStatusBadge');
  const totalRemainingDisplay = document.getElementById('totalRemainingDisplay');
  const overallProgressBar = document.getElementById('overallProgressBar');
  const timerProgressRing = document.getElementById('timerProgressRing');
  const lapSecondsDisplay = document.getElementById('lapSecondsDisplay');
  const lapSubSeconds = document.getElementById('lapSubSeconds');
  const lapLabelSmall = document.getElementById('lapLabelSmall');
  const pauliMinuteBar = document.getElementById('pauliMinuteBar');
  const pauliMinuteLabel = document.getElementById('pauliMinuteLabel');
  const pauliGarisLabel = document.getElementById('pauliGarisLabel');
  const pauliSegments = document.querySelectorAll('.pauli-seg');
  const lapLinearFill = document.getElementById('lapLinearFill');
  const totalElapsedDisplay = document.getElementById('totalElapsedDisplay');
  const lapsRemainingLabel = document.getElementById('lapsRemainingLabel');
  const lapsRemainingDisplay = document.getElementById('lapsRemainingDisplay');
  const prepInstructionText = document.getElementById('prepInstructionText');

  // Controls
  const togglePlayBtn = document.getElementById('togglePlayBtn');
  const togglePlayText = document.getElementById('togglePlayText');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const prevLapBtn = document.getElementById('prevLapBtn');
  const nextLapBtn = document.getElementById('nextLapBtn');
  const resetSessionBtn = document.getElementById('resetSessionBtn');

  // Summary View
  const completedSubtitle = document.getElementById('completedSubtitle');
  const summaryLabel1 = document.getElementById('summaryLabel1');
  const summaryLabel2 = document.getElementById('summaryLabel2');
  const summaryLabel3 = document.getElementById('summaryLabel3');
  const summaryTotalLaps = document.getElementById('summaryTotalLaps');
  const summaryLapDuration = document.getElementById('summaryLapDuration');
  const summaryTotalTime = document.getElementById('summaryTotalTime');
  const restartSameBtn = document.getElementById('restartSameBtn');
  const backToSetupBtn = document.getElementById('backToSetupBtn');

  // History Modal Elements
  const historyModal = document.getElementById('historyModal');
  const historyModalBtn = document.getElementById('historyModalBtn');
  const closeHistoryBtn = document.getElementById('closeHistoryBtn');
  const closeHistoryFooterBtn = document.getElementById('closeHistoryFooterBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const historyListContainer = document.getElementById('historyListContainer');

  // SVG Circle constant: radius = 105, circumference = 2 * PI * 105 = 659.734
  const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 105;
  timerProgressRing.style.strokeDasharray = `${CIRCLE_CIRCUMFERENCE}`;

  // --- State Variables ---
  let activeMode = 'kraepelin'; // 'kraepelin' | 'pauli'
  let pauliTotalMinutes = 60;
  let totalLaps = 40;
  let lapDurationSec = 15;
  let currentLap = 1;
  let lapRemainingMs = 15000;
  let totalElapsedMs = 0;
  let isPaused = false;
  let isRunning = false;
  let timerInterval = null;
  let lastTimestamp = 0;
  let wakeLock = null;
  let prepTimer = null;
  let isFlashing = false;

  // --- Audio Engine (Triple-redundant: WebAudio Sync-PCM + Native Element + Synth Fallback) ---
  const WOOD_WAV_BASE64 = 'data:audio/wav;base64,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2f/O//3/EwD9//n/AAAXAEYATgBCAFkAbQBtAHkAnADeABUBDQH9ABkBKAE0AWMBlgGGAWcBggGWAXoBbwGGAbUB5AHkAcwB3AH/AR4COgI2Ai4CWwKCAmsCNgIyAlcCWwJCAjICMgI6AkICNgIuAjICPgIyAgsC6AHgAeAB6AHzAdwBsQGWAXYBdgGeAa0BngF+AV8BUwFAATgBQAEsAf0A0gCrALMAxwCcAIQAmABxAC4AEwATABcADwD9/+n/0v++/77/vv+2/7L/o/+P/4D/fP+T/5f/eP9o/1n/Of81/zn/Sf9J/y7/Rf+H/4T/bP+P/5f/h/+X/5f/n//W/+H/yv/W/93/0v/p//X/5f/h//n/NgB8AHUATgB8AMcAvwCgAKcAvwDWAOoA8gABARkBLAFAAU8BYwF2AWMBWwF+AZYBqQHBAdwB4AHYAfABLgI+Ai4CXwJ6Al8CbgKhAsgC6wLrAswCyALQAtQC1ALQAtgC5wL/AiYDLgMPAwMDEgMaA/8C2ALgAgcDEgMSAx4DGgMWAxIDAwMLAyIDMgMuAw8D9wL/Au8C2ALYAsACqQK1Ar0CzALkAswCqQKVAoICkgKlAp0CmQJ+AlMCbgJ+Ak0CQgI+Ag8C9wH/ARcCLgIPAugB8wHsAdAB6AHwAcUBrQGtAYYBXwFnAXYBawFbATQBBQEhAUwBTAFPAVMBQAFIAUABHQEhATgBQAFbAWsBZwFjAUwBNAFIAVsBVwFPAVsBegF6AUwBLAFAAU8BPAEwAUABRAEwATwBYwF6AYYBfgFrAYoBrQGaAZIBngGaAaUBvQHBAdAB5AHcAeQB9wHkAcwB1AHUAeAB/wHwAcgB4AETAiICKgIuAi4CQgJJAjoCHgIHAgMCFwIiAhoCDwIyAmcCYwJnApUCmQKKApICcgJNAk0CNgIPAv8B8AHwAf8B9wHkAcEBoQGxAcEBtQGxAaUBggFzAVsBQAFMAVcBRAEhAQ0BGQEoATABSAFEARUB9gAVATQBIQERARUB9gDLAMcAuwCrALsAvwC/ANoA3gDaAO4A8gDaAMsAvwDHAMsAtwCYAHUAgACvAMMA0gDqANIA2gAFAfkA8gAdASgBMAFAASQBHQEwATwBUwF2AZYBngF2AWMBfgF6AWcBZwFrAXMBcwF2AZYBlgGSAbkBvQGpAbkBoQGWAcgByAG9AfMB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ZQA+ADIAaQCMAGUAJwAPAC4AYQB5AG0AXQB5AKQAjAB1AKcArwB5AHUAlACYAIAAXQBZAIgAkACQALsAvwCnAKcAlAB1AG0AfACgAMMAuwCYAHkAfACcAKsApwCnAIwAkADSAN4AswC7AMMAnACUAKcAjABOAD4ATgBZAG0AmACcAHwAiAC3AM8A1gDWANYAzwCrAJwAwwDeAPIAHQEZAeoA4gD5ABEBOAFbAVcBTAFXAVcBQAEhATABTwFIATABQAFnAYYBdgFEATABVwF2AXMBegGeAbUBpQFrATwBSAFjAWMBdgG5AewB2AG9AcgByAG1Ab0B1AHYAcgBtQHFAdgBwQGlAcEBxQGaAZoByAHkAdgByAHIAcgBvQHMAewB8wH7Af8B0AGpAa0BvQHFAdAB1AGtAYoBqQHUAcgBoQGOAXYBXwFXAWsBhgGSAZoBqQG5AcwBvQFzAVsBfgFfATABRAFPASwBHQEZARUBIQE0AUABSAE0AR0BIQEdAQUB/QANASEBEQHiANoA/QAVAQUB8gDiAOoA9gD2AAEBDQHyANoAwwCcAJgAswCkAKQA1gDmANIAtwCnAMMA3gDSAN4A8gDqAOoA6gDyADABUwEoAQ0BHQE0AU8BYwFvAX4BjgGSAYYBfgF6AXYBegGKAXYBSAFPAYYBsQG5Aa0BigFvAY4BvQHIAb0BoQGSAcEB9wHQAakBwQHMAb0BsQGxAdAB3AGhAYoBzAEHAhoCJgIiAuwBigE0ARUBOAGCAcEBqQFbATwBdgHBAcEBlgFvAWcBpQHwAfcB5AHkAf8BJgI2AvsBrQGOAZYBuQHUAcUBqQGpAbEBngFrAVMBhgG1AY4BPAEkAUQBYwFnAWsBfgGSAYIBTAERASEBbwGhAZoBegFPATgBTAFTAUQBYwGCAWMBMAEVAREBIQFAAUwBNAEZARkBOAFvAYoBXwEwAUQBWwFIAVsBhgGOAYIBawFbAZIB6AHkAX4BGQEBATgBbwFnAVsBcwFvAUQBPAFXAYYBtQGhAVsBKAEkAUgBZwFEARUBAQHeANoABQEhATQBPAEsASgBOAE4AUQBOAEsAV8BigFrAVsBVwFIAV8BegFfATgBJAE0AVMBSAEkASwBPAFAAU8BUwFPAVMBTAEoAQUB8gARAUwBawFzAXMBZwFbAWcBcwFjAUwBSAFEATgBOAEwAR0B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FwAnABcAEwATAAAA4f++/6P/p/+6/67/p/++/6P/aP9k/4T/l/+j/6P/p/+j/4f/i/+r/6P/i/+T/5v/n/+P/2D/XP94/3z/fP9s/0X/Tf90/4D/i/+T/3z/dP+P/5f/j/+X/6v/zv/h/+X/7f/9//3/BwAbAA8A/f8TAD4ARgBCAGEAkACcAIAAgACvAO4AGQERAf0AKAFjAVcBQAFXAXMBhgGWAZYBkgGOAWsBRAFjAYoBggF+AX4BYwFjAYIBdgFzAZYBtQHYAfcB1AGpAaUBngGSAYoBfgF2AYYBjgGKAX4BjgG9AcgBsQGhAYIBWwFIATwBKAEkASwBNAE0ARkB+QD5AAUBBQH9AOoA6gABAQEB3gDDAKsAnACYAJQAlACgAKcAlAB1AHEAmADDAM8A2gD5ABkBKAEoAQ0B6gD9ADABRAE4ASEB7gDiACwBZwFAAR0BQAFfAVMBPAEkAQUBBQEoATwBPAFMAUgBLAE0AUQBMAE4AX4BtQGlAYIBfgGaAZ4BegFnAWcBawFvAVsBQAFIAVsBQAEZAR0BLAENAdYAuwC3AJwAaQBlAJAAqwCYAG0AVQBpAIQAbQBSAHUAmABtADIAOgBKADoAKgAXAP3/6f/l//H/6f/C/7r/2f/G/4v/fP+T/4//fP9o/1X/Sf9o/4v/h/+T/6v/o/++/wAAFwD9/93/0v/K/7r/rv+u/7b/6f8nADIANgA+ACoAOgB1AHkAcQCnANoA5gDmAN4A0gDWAOoA9gDmANIA1gD5ADgBWwFTAVsBhgGKAXMBegGhAaEBegFnAWcBTwE8ASwBEQEZATgBSAFrAZ4BpQGKAXMBbwF2AW8BWwFIATQBJAENAeoAzwC7ALcAuwC3AM8A5gDLALMArwB1AEIARgA+ADIAOgAfABsAKgAXAAcADwAHABMAOgBKAEYAIwD5/wcAJwATAP3/9f/l//n/IwATAO3/AwAuAFIAdQBtAEYAWQCIAJAAlACgAKsArwCkAJQApwDHAMcAuwCvALsAxwC7AKcAoACrALsArwCcAKcAtwCnAJgAqwDLANYAxwDDANYA6gDeAMcAswCMAHEAaQBhAE4ARgA2ABcAAADt/93/8f8HAPH/6f/x/93/6f8AAOH/yv/5/wsA7f/O/6f/m/+y/7b/q/+T/3j/hP+P/3T/dP+E/2j/XP9w/2z/eP+P/5//zv/p/9b/zv/W/87/tv+b/6P/0v/p/93/zv/G/+3/HwAAANL/6f8PACMANgBGADYAHwAnAD4AQgBCAEYARgBOAGUAZQBVAFkAeQCUAJQAnACzAKcAeQBxAJQAnAB1AGkAkAC7ALMAnACkAK8ApACnAJgAeQB8AHwAVQBOAFIANgA6AFIAOgAXAAsAFwA+AGUAgACUAJAAiACcAJQAcQBlAFIAMgAnADYAUgBOACMAAAD9//n//f8TACcAKgAyADYAHwAyAG0AdQBtAIgAgABlAGUASgAuAF0AjACEAGEASgBhAJAAiABxAIwApACQAG0AYQBtAGUAYQBxAHwAhACEAHUAfACkAKQAgABhAFkAaQBtAEYAHwAqAFIATgAjAAAAEwBSAHEANgDx/+n/8f/x//n/CwAjAEIAVQBCABsAHwBKAFUAQgAPANL/xv/d/+X//f8HAOn/4f/1/wMAFwAbABMAHwAnAEIAUgAuABMAMgBGAFIAZQBKAB8AGwAnACoAGwAHAAAACwAyADYAGwAuAEIAHwAjAEoASgA2ABsADwA+AE4AHwAPAC4AXQCEAHkAYQB1AIQAgACcAK8AiABpAHwAmACnAL8AtwCMAIgAnACAAF0AOgALACMAaQBlAC4AHwAyAC4ADwADAAMAAwALABMAAwADAA8ADwAHAP3/6f/l/+n/+f8LAPn/wv+y/8L/xv/W/wMAOgBGADIAQgBdAFIAQgBGAEYAWQB1AHwAkAC3AL8AwwDiAPYA8gD2AO4A6gAFASEBFQH2ANoAzwDPAMcAzwDaAN4A4gDmAO4A4gDLANYA9gDiALcAvwDiAPkA2gCkALcA6gDqANoAwwCQAHUAeQB8AIAAfABhAFUARgAuACoAKgATAAMA+f/5/wMADwAnADIAHwALAAAA9f/9/xcAGwAjAD4AQgA2AD4AUgBZAFUASgBCADoAPgBGADYAOgBZAFkAOgAyAEYATgBGAC4AIwA2AF0AcQBSACcAIwA2AEoAdQCcAIQAPgALACMAWQBxAIQAkACAAIAAlACMAF0AQgBOAGEASgAqABsAMgB1AJgAXQAyAEoAPgAbADoATgA2ADoAOgALAPX/DwAPAOH/1v/t/wMADwAyAEoALgAAAPX/8f/h/+H//f8fABsA9f8AADIANgAqAEIANgATAA8ACwD1/+X/1v/K/9L/3f/p/93/0v/1/w8AAwD9/wAAAwAHAAMAGwA+ADIAFwAjAEYAWQBKAC4ALgBGAFkATgAnABcAFwALAB8AOgAfAP3//f8AAA8AHwAnADIAOgA+AEoAMgAPAA8AFwAfACoAHwAbACoAKgATAPX/4f/p/+X/5f/9//H/uv+X/4v/o/++/77/xv/t/wcAGwATAO3/2f/d/wAASgBlAEYAOgA2ADIASgA2AAMADwAnAA8A7f/d/9n/5f/5/wMA+f/p/93/vv+X/5f/sv++/7r/o/+H/4v/m/+T/5f/n/+b/4v/dP9g/2z/bP9k/4D/q/+2/6f/k/+H/5f/vv/G/5f/bP+X/9n/6f/S/7r/xv/9/xcA7f/G/9n/6f/G/5f/n//S//H/+f/1/+3//f8bABMAAAATADYARgBOAFUAXQBpAGkASgAyAEYAVQBKADoAHwALAB8AFwDp/+n/IwAyABsAEwALAPn/AAAXACcAJwAXAAAA/f/9//n/+f/p/93/9f8AAPX/9f8DAA8AJwAyACcAAwD1/xMAJwAXAA8ABwD1/+H/zv++/9n/7f/p//n/EwAbABcADwAPABsADwDp/8r/1v/9/wMA5f/G/77/wv/G/8L/uv/O/9b/uv+6/+H/+f/p/8b/q/++/w8ASgA6AAsA8f/9/x8ALgAnADIAOgAfAAsAJwBOAE4ALgAfAA8A/f/9//3/CwAuADoAHwALAPX/5f/x/xMAIwAPAP3//f/9/+3/5f/Z/8L/wv/O/9b/5f/l/87/rv/C//n/AwDp/+X/3f/K/8r/xv+6/8L/zv/G/6v/i/94/2T/YP+A/7L/wv+2/6P/n/+2/8b/yv/Z/+X/5f/Z/7b/hP94/3z/fP+P/7r/0v/O/7r/vv/h/+n/1v/S/9n/1v/Z/9L/rv+r/8r/1v/K/7L/l/+n/87/zv++/77/zv/d/87/uv/Z/+X/yv/S//3/EwAbAC4AUgBVACcAFwAuADIAKgAjAAcA/f8LABMAEwAHAAsAIwAbAO3/4f/5/wsACwADAPH/zv/K/wMAKgATAPH/3f/l/wcABwDt//3/FwAHAO3/7f8LACoAGwATACoAEwDZ/77/vv/Z/xsARgBKADYAHwATAA8AAwAHACcAHwD1/+n//f8PACoAMgALAPn/CwATABsANgAqABMAJwBCAD4AMgAqAEYAYQBdAGkAdQBdAFkAVQA2AEoAfABZACMAEwAPABsAMgAfAAAA7f/Z/8b/xv/h//3/4f+u/5//rv/C/8r/tv+T/4//tv/S/77/sv+y/6f/rv+u/5//uv/Z/7r/rv/G/87/1v/h/87/wv/K/7r/rv+y/7L/uv/h//3/9f/x/+3/1v/K/+3/8f/W/9n/2f+y/7r/1v+2/4//l/+H/3D/hP+X/4v/cP9g/3z/l/+E/2z/eP+b/77/0v/K/6v/k/+f/7r/tv/C/+n/4f/W/93/yv/K/+X/1v+6/67/gP9c/4D/tv/S/7r/gP90/4//fP9V/0H/Uf98/5P/eP9V/03/XP9k/1z/ZP90/2z/aP94/2z/Sf9F/3T/m/+T/4T/k/+r/6v/n/+f/4v/Sf8i/0X/gP+j/5P/XP9R/3T/fP9V/zX/Of9J/z3/Iv8u/1X/YP9J/zX/Rf9Z/2D/fP+f/77/2f/O/6f/m/+j/6P/q//K/+3//f8AAAMA9f/S/8L/wv++/8L/xv/K/9L/wv+b/4f/q//G/7r/o/+r/5//h/+b/67/k/9k/1n/aP9s/2j/fP+P/4f/gP9s/2T/hP+T/3z/bP9c/2D/hP+E/2j/aP94/4D/eP9V/0n/ZP9s/2D/YP9k/2j/fP+H/4T/gP+A/3T/bP+A/5P/eP9R/zn/Lv8m/yb/Of9N/1H/YP94/3D/Wf9Z/2z/eP9k/0H/Of9V/3T/k/+T/3j/cP+T/6f/m/94/2T/eP+T/5f/gP9c/2D/k/+u/6v/n/+A/2D/ZP9k/2D/ZP9N/z3/aP+L/4v/j/+H/3T/bP9R/0n/cP+A/3j/fP+E/4D/dP9g/2z/j/+b/4v/bP9k/3j/aP81/zn/aP98/3z/gP94/2z/cP94/2T/Sf9V/4T/l/9s/zX/Of9k/3z/cP9J/zX/Tf9k/2D/bP+A/2j/Rf9N/2j/cP9w/4f/o/+f/4v/dP9Z/2T/k/+2/77/sv+f/5P/h/+E/4T/eP98/3j/Wf9V/3j/n/+y/6P/cP9c/3j/gP+A/3z/cP9k/2T/bP9s/2j/aP9w/3j/m/+u/4v/ZP9w/5P/j/9w/1z/bP+E/4T/eP9w/2z/cP94/3j/cP90/4f/hP94/4v/k/98/3T/l/+j/3T/Vf90/7b/3f++/4f/h//C/+X/2f/K/8r/tv+j/7r/2f/d/9b/zv+2/6P/k/+T/8b/4f/K/77/wv+6/9b/6f/S/77/rv+j/7r/yv+2/6v/q/+r/7b/uv+2/7r/uv+y/7b/xv/Z/+H/zv/S/9b/tv+X/67/0v/h/93/zv/G/9b/8f/x/+X/5f/K/6P/n/+2/8r/2f/Z/87/zv/K/7r/uv+6/77/3f/9//n/9f/9//H/2f/K/77/vv/W/+n/6f/Z/77/sv++/87/wv/C/9L/yv+2/67/q/+y/8L/uv+j/5f/j/+T/6P/q/+j/6v/tv+2/8r/yv+y/7L/xv/O/93/+f/5/+H/wv+j/6P/uv/O/9n/0v+6/77/zv/C/6P/l/+f/7r/2f/S/7b/tv/G/7r/vv/S/87/wv/G/77/wv/h/+X/2f/d/93/1v/O/77/q/+j/67/xv/K/7L/sv/G/7b/m/+X/7b/2f/l/9b/wv/K/+X/9f/l/9n/4f/t/+n/3f/h/+n/3f/Z//X/AADx/+X/4f/p/wcADwADAAMA9f/h/+X/6f/h/9b/wv/G/9b/zv/C/+H/7f/S/77/uv/G/9b/4f/p//n/8f/p//X/6f/G/7b/vv/S/+X/4f/W/9L/xv/K/87/vv/G/9b/0v/S//X/AAD9/wAA/f/1//n/CwAbAAMA0v+6/+H/AwD9//n/DwAbABcACwAAAPn//f8HABsAMgAqAAsAAAD1/9n/0v/W/+X/AAD5/9L/xv/S/93/2f/C/6v/sv/O/9b/vv+n/7b/zv++/7r/0v/S/8b/1v/d/9b/3f/d/9b/+f8PAOn/vv/G/+H/9f/1//X/6f/d/+H/9f/p/9b/5f/l/9L/2f/t/+3/7f/h/8L/uv/K/9L/0v/O/77/uv+y/6P/n/+b/4f/n/++/7b/q/+y/8L/1v/Z/9b/5f/t/+X/5f/p/+n/7f/p/+n/AAAHAPH/5f/x//n//f8AAPn/6f/Z/9b/2f/Z/9n/2f/S/8r/tv+f/7L/zv/C/6v/m/+b/7L/xv+y/6f/tv+y/6f/p/+r/6P/n/+r/8L/tv+X/4//j/+L/5//tv+6/7r/tv+n/6v/vv/K/8r/wv++/7r/sv+y/7r/0v/d/7r/l/+j/7b/tv/G/+H/8f/1//3//f/9//n/5f/Z/+n/7f/h/9b/2f/S/87/4f/5//3/+f/9/wMA8f/t/wMAEwAPAA8AGwAyAEYANgAfABsAGwAnACoAGwATABMAAwDp/9b/1v/x/wAA+f/t/+H/1v/Z/+H/6f/l/+H/4f/Z/87/0v/W/9b/5f/x/+n/1v/C/8r/0v/A/7j/uv+j/5v/sv+6/7r/wP+y/67/vv/G/87/1v/Z/+H/2f/O/9b/3f/W/9L/yv+2/6f/p/+6/77/rv+j/6f/q/+j/4v/gP+X/7L/q/+b/4//h/+T/6P/q/+2/8b/wv+y/7L/vv/O/9n/5f/t//n/9//l/9n/9f8fAB8A+f/l//H/BwATABMADwAHAPH/7f8DAAcA9f/1//3/AAAHAPX/2f/p/wsADwD9//X/9f/t/9n/0v/W/+X/+f/p/87/4//5/+n/0v/G/8L/0v/d/93/7f8AAP3/9f/5/wkAFwAPAAAA+f8DABMAFwAbABkAEwAPAAUA/f/1/+n/6f/x/+n/2//Z/+H/4f/Z/+H/7f/l/9D/0v/t//3/BwAHAAEAAwAHAAMACwATAAMA8f/p/+3//f8LAAsAAwD9//n//f/9/+n/3f/l/+3/4f/K/8T/1v/d/8r/tv+n/67/wv/G/8b/1v/Z/9n/4f/d/9D/1v/d/9b/wP+u/7T/wv/E/8T/zP/O/8b/vv/C/8r/0v/l//X/7f/d/93/3f/b/9n/3f/n//X//f/3/+n/6f/t/+H/5f/1//X/7f/t/+f/5f/t//n//f8AAAMA/f/h/9L/4f/x//X/8f/x//X//f8DABEACwD//wAAAQABABMAGwAHAPn/9f/t/+X/5f/z/wMAAwD3/+3/7f/1//3/AQAHABMAGwAZABMACwADAA0AGwATAA8AGwAbABcAHwAbAA8AEQAXACMALAAjABcAHwAnACcAIwAjACMAFwAXADIANgAqACoAKQAqAEoAYQBSADYALgAwAC4ALAAwADoANgAbAAUADQAjADgAPgA2AC4AKgAjABsAGwAVAA0ABwAFAAAA9f/x//P/+/8AAAAAAAD3/+f/6f/3//H/3//d/+f/6//h/9L/0v/Z/9b/0v/S/8r/wv/E/8D/yP/W/9L/zP/S/9v/2//W/9//5f/S/87/4f/h/9f/2f/b/9n/0v/W/+H/6f/t/+f/xv+0/8r/3f/W/9f/6f/l/9L/xv/K/9b/3f/l/+H/3f/j/+3/7//x/+3/5f/p//X/7f/d/9b/3f/x////+f/1//v//f/5//3////1//H/+f/9//H/6f/x//n/9f/x/+3/6f/v//n/AAAFAAAA9//9/wMA/f/t/+X/4//p//X//f8HAA8ADwAPABMAEwAJAAMAAwAJAAMA+f///wsACwAPAB8AIwAXABsAKgAlAA8AAAAHABUAGwAXAA8ABwAFAA0AGwApACMAGQAhACUAHQAXABcAHwAnACcAIQAdAB8AHQAbABcAFwAXABcAFwAfACcAIwAbAB8AIwAfABcADQALABEADwAPABsAHwAZABUACwABAAcAAwDz//H//f/9//X/8f/1/wAACwALAAUAAwD///f/8f/1//v////v/+H/4f/n/+n/7//v//H//f8AAPX/6//l/+X/7f/3//f/7f/b/9L/0P/X/93/3f/j/+//5//j/+v/5//j/+v/5//d/+P/6//r/+//+f/7//X/7f/l/+X/5f/h/+P/6//n/9n/2//l/+f/6//p/+f/8/////3/+f/5//f/+//1/+//9//z/+X/6//3//3/AQAFAAsABwD9/wAAEQAXAAkAAwAPABUADwAJAAMAAwAHAAsABwAHAAkABwAHAAsADQALAAUABQAHAAcACQAJAAkADQAVABkAFwAZAB0AIQAjAB8AHQAfACMAHwAbABMACwAHAAkACwAVABkAEwAPABcAHwAhACkAMAAsACEAHQAfABkAHQAjABsAEwAVABUAEwANAAUAAwAJAA8AEwAPAAsACwALABMAHwAXAAcABwAJAAkADwARAAcA//8AAAUABwAFAAAA+//7/////f8AAAMAAwAFAAAA8f/z//3///8AAAEA/f8AAAEA+f/1//X/8//v/+3/5f/v//3/AQADAAEAAAD9/wAABQADAAEAAwADAAAABQAFAAcACwALAAEA//8HABEAEwARAA8AFQAZABMACwAPABUAEwANAAkACQAFAAMACQANAAkABwALAAUAAAAHAAkACQAJAAcAAwAHAAcAAwAAAAAAAAD///n/+f/9//3///////v/AAADAPn/7f/t//H/9f/x/+X/6//x/+3/8//5//X/5//Z/9f/4f/v//v/+f/v//X/AwD9//X/DwAnACkAJQAXAAMA+f///wcAAwD9/wMAEQAPAAAA/f/1/+X/9f8bAB0AIQA4ADIAEwAVABkADQARABcAEQAbACkAGQAHAAcAEwAhACEACQD5/wMAGQAlABkACwAJAP//9/8NABkAEQAfACcAFQAPAA8AEQAjACoAHQAZABkABwDx/+v/8////wAA///9/+//7//7/wAABQAHAAAA+f////3/6f/O/8b/1v/f/93/2f/S/9D/1v/b/93/5//x//H/9f/9//X/6//t/+3/6//n/93/6f/x/+P/4f/t//H/9f/7//H/7f/7/wUAAwAPAB0AGQAHAP/////7//n/AAAAAAAAAAAAAAAAAAADAAMAAwADAAAAAAABAAAAAAADAAMAAAAAAAAAAAAAAAAAAQADAAMAAAABAAEAAwABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD9//3/AAADAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAMAAAAAAAAAAAAAAAAAAAABAAMAAwAAAAMAAwAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/f/9////AAAAAAAAAAD///3//f8AAP////8AAAAA/f/9//3//f8AAAAAAAD9/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAD9//3//f/9/wAAAAAAAAEAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAADAAMAAAAAAAAAAAADAAMAAwAAAAAAAwADAAAAAAAAAAAAAQABAAAAAQADAAAAAAAAAAEAAQAAAAAAAwAAAAAAAAAAAAAAAAABAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAwABAAEAAwADAAAAAAAAAAAAAAAAAAMAAQAAAAAAAAAAAAEAAQAAAAEAAQABAAAAAQAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD9//3///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAA//8AAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAP////8AAAAAAAAAAAAAAAD9/wAA/////wAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAAA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD9//3///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////8AAAAAAAD9////AAAAAAAA//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  let audioCtx = null;
  let woodHitAudioBuffer = null;
  let isWoodAudioLoaded = false;
  let garisAudioBuffer = null;
  let pindahAudioBuffer = null;
  let isVoiceAudioLoading = false;
  const GARIS_MP3_BASE64 = 'data:audio/mpeg;base64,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';
  const PINDAH_MP3_BASE64 = 'data:audio/mpeg;base64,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';
  const woodAudioNative = document.getElementById('woodAudioNative');
  if (woodAudioNative) {
    woodAudioNative.src = WOOD_WAV_BASE64;
  }

  // Fast synchronous WAV PCM decoder (instant, 0ms latency, zero async delay)
  function decodeWavSynchronously(context, arrayBuffer) {
    try {
      const dataView = new DataView(arrayBuffer);
      const numChannels = dataView.getUint16(22, true);
      const sampleRate = dataView.getUint32(24, true);
      const bitsPerSample = dataView.getUint16(34, true);

      let pos = 12;
      while (pos < dataView.byteLength - 8) {
        const chunkId = String.fromCharCode(
          dataView.getUint8(pos), dataView.getUint8(pos+1),
          dataView.getUint8(pos+2), dataView.getUint8(pos+3)
        );
        const chunkSize = dataView.getUint32(pos + 4, true);
        if (chunkId === 'data') {
          const dataOffset = pos + 8;
          const numSamples = Math.floor(chunkSize / (numChannels * (bitsPerSample / 8)));
          const audioBuffer = context.createBuffer(numChannels, numSamples, sampleRate);

          for (let ch = 0; ch < numChannels; ch++) {
            const channelData = audioBuffer.getChannelData(ch);
            let offset = dataOffset + ch * 2;
            for (let i = 0; i < numSamples; i++) {
              channelData[i] = dataView.getInt16(offset, true) / 32768.0;
              offset += numChannels * 2;
            }
          }
          return audioBuffer;
        }
        pos += 8 + chunkSize;
      }
    } catch (e) {
      console.warn('WAV sync parse error:', e);
    }
    return null;
  }

  // Base64 to ArrayBuffer in memory
  function base64ToArrayBuffer(base64) {
    const clean = base64.replace(/^data:audio\/\w+;base64,/, '').replace(/\s/g, '');
    const binary = window.atob(clean);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  let keepAliveNode = null;

  // Keep AudioContext awake on mobile devices (Android / WhatsApp In-App WebViews)
  function startAudioKeepAlive() {
    if (!audioCtx || keepAliveNode || audioCtx.state !== 'running') return;
    try {
      const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate, audioCtx.sampleRate);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.00001; // Ultra-low gain anchor keeps mobile DAC and AudioContext powered on
      source.connect(gain);
      gain.connect(audioCtx.destination);
      source.start(0);
      keepAliveNode = source;
    } catch (e) {
      console.warn('Audio keep-alive failed:', e);
    }
  }

  // Master Audio Initializer & Unlocker
  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }

    if (audioCtx) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => {
          startAudioKeepAlive();
        }).catch(() => {});
      } else if (audioCtx.state === 'running') {
        startAudioKeepAlive();
      }

      if (!isWoodAudioLoaded || !woodHitAudioBuffer) {
        const rawBytes = base64ToArrayBuffer(WOOD_WAV_BASE64);
        woodHitAudioBuffer = decodeWavSynchronously(audioCtx, rawBytes);
        isWoodAudioLoaded = true;
      }

      if (!isVoiceAudioLoading && (!garisAudioBuffer || !pindahAudioBuffer)) {
        isVoiceAudioLoading = true;
        if (GARIS_MP3_BASE64.startsWith('data:audio/')) {
          audioCtx.decodeAudioData(base64ToArrayBuffer(GARIS_MP3_BASE64))
            .then(buf => { garisAudioBuffer = buf; })
            .catch(() => {});
        }
        if (PINDAH_MP3_BASE64.startsWith('data:audio/')) {
          audioCtx.decodeAudioData(base64ToArrayBuffer(PINDAH_MP3_BASE64))
            .then(buf => { pindahAudioBuffer = buf; })
            .catch(() => {});
        }
      }
    }

    // Ensure native HTML5 audio element is loaded and ready
    if (woodAudioNative) {
      if (!woodAudioNative.src) {
        woodAudioNative.src = WOOD_WAV_BASE64;
      }
      try {
        woodAudioNative.load();
      } catch (e) {}
    }
  }

  // Pre-unlock on ANY user touch or click
  ['click', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
    document.addEventListener(evt, () => initAudio(), { passive: true });
  });

  // Synthesized Wood Knock Fallback (zero dependency, pure Web Audio)
  function playSynthesizedWoodHit(gainFactor) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(880, now);
      osc1.frequency.exponentialRampToValueAtTime(140, now + 0.05);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1350, now);
      osc2.frequency.exponentialRampToValueAtTime(220, now + 0.035);

      gainNode.gain.setValueAtTime(gainFactor * 1.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.13);
      osc2.stop(now + 0.13);
    } catch (e) {}
  }

  // Play Wood Hard Hit with triple redundancy and volume boost
  function playWoodHit() {
    initAudio();

    const volPercent = parseInt(volumeSlider ? volumeSlider.value : 250, 10) || 250;
    const gainFactor = (volPercent / 100) * 1.8; // Boosted punch

    let played = false;

    // 1. Play through Web Audio API if running and buffer ready
    if (audioCtx && audioCtx.state === 'running' && woodHitAudioBuffer) {
      try {
        const source = audioCtx.createBufferSource();
        source.buffer = woodHitAudioBuffer;
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(gainFactor, audioCtx.currentTime);

        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        source.start(0);
        played = true;
      } catch (err) {
        console.warn('WebAudio play error:', err);
      }
    } else if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        startAudioKeepAlive();
      }).catch(() => {});
    }

    // 2. Play through Native Audio Element (Immediate punch on mobile/WhatsApp)
    if (!played) {
      try {
        if (woodAudioNative) {
          woodAudioNative.currentTime = 0;
          woodAudioNative.volume = 1.0;
          const p = woodAudioNative.play();
          if (p && p.then) {
            p.then(() => { played = true; }).catch(e => {
              playSynthesizedWoodHit(gainFactor);
            });
          } else {
            played = true;
          }
        } else {
          const tempAudio = new Audio(WOOD_WAV_BASE64);
          tempAudio.volume = 1.0;
          tempAudio.play().then(() => { played = true; }).catch(() => {
            playSynthesizedWoodHit(gainFactor);
          });
        }
      } catch (e) {
        playSynthesizedWoodHit(gainFactor);
      }
    }
  }


  // Synthesize Crisp Beep
  function playTone(freq, durationMs, type = 'sine', volume = 0.6) {
    initAudio();
    if (!audioCtx) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      // Smooth attack & decay to avoid speaker click
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume, audioCtx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (durationMs / 1000));

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + (durationMs / 1000) + 0.05);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Double Beep (pip-pip)
  function playDoubleBeep() {
    playTone(950, 100, 'sine', 0.6);
    setTimeout(() => {
      playTone(1200, 150, 'sine', 0.7);
    }, 140);
  }

  // Chime / Bell Tone
  function playBellChime() {
    initAudio();
    if (!audioCtx) return;
    try {
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C Major Chord
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, audioCtx.currentTime + idx * 0.06);

        gain.gain.setValueAtTime(0.001, audioCtx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.35, audioCtx.currentTime + idx * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + idx * 0.06 + 0.8);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(audioCtx.currentTime + idx * 0.06);
        osc.stop(audioCtx.currentTime + idx * 0.06 + 0.85);
      });
    } catch (e) {
      console.warn('Chime error:', e);
    }
  }

  // Consistent Indonesian Voice Cue ("Pindah!" for Kraepelin, "Garis!" for Pauli)
  // Uses embedded MP3 audio so HP and Laptop sound 100% identical
  function speakCue(text) {
    initAudio();
    const isGaris = text.toLowerCase().includes('garis');
    const voiceBuffer = isGaris ? garisAudioBuffer : pindahAudioBuffer;
    const voiceBase64 = isGaris ? GARIS_MP3_BASE64 : PINDAH_MP3_BASE64;
    const volPercent = parseInt(volumeSlider ? volumeSlider.value : 250, 10) || 250;
    const voiceGain = Math.min(3.0, (volPercent / 100) * 1.15);

    if (audioCtx && audioCtx.state === 'running' && voiceBuffer) {
      try {
        const source = audioCtx.createBufferSource();
        source.buffer = voiceBuffer;
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(voiceGain, audioCtx.currentTime);
        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        source.start(0);
        return;
      } catch (e) {}
    }

    if (voiceBase64.startsWith('data:audio/')) {
      try {
        const a = new Audio(voiceBase64);
        a.volume = 1.0;
        const p = a.play();
        if (p && p.catch) {
          p.catch(() => fallbackSpeechSynthesis(text));
        }
        return;
      } catch (e) {}
    }

    fallbackSpeechSynthesis(text);
  }

  function fallbackSpeechSynthesis(text) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(v => v.lang.startsWith('id') || v.lang.startsWith('in'));
      if (idVoice) {
        utterance.voice = idVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  }

  // Play configured cue
  function triggerLapCue(modeOverride, cueWordOverride) {
    const mode = modeOverride || activeMode;
    const soundType = mode === 'pauli' && pauliSoundTypeSelect
      ? pauliSoundTypeSelect.value
      : soundTypeSelect.value;
    const cueWord = cueWordOverride || (mode === 'pauli' ? 'Garis!' : 'Pindah!');
    const isPauliMinuteComplete = mode === 'pauli' && cueWord.toLowerCase().includes('pindah');

    switch (soundType) {
      case 'wood_hit':
        playWoodHit();
        if (isPauliMinuteComplete) {
          setTimeout(() => speakCue('Pindah!'), 100);
        }
        break;
      case 'wood_hit_voice':
        playWoodHit();
        setTimeout(() => speakCue(cueWord), 100);
        break;
      case 'voice_and_beep':
        playTone(1050, 180, 'sine', 0.75);
        speakCue(cueWord);
        break;
      case 'voice_only':
        speakCue(cueWord);
        break;
      case 'beep_loud':
        playTone(1100, 260, 'square', 0.6);
        if (isPauliMinuteComplete) {
          setTimeout(() => speakCue('Pindah!'), 120);
        }
        break;
      case 'beep_double':
        playDoubleBeep();
        if (isPauliMinuteComplete) {
          setTimeout(() => speakCue('Pindah!'), 180);
        }
        break;
      case 'bell':
        playBellChime();
        if (isPauliMinuteComplete) {
          setTimeout(() => speakCue('Pindah!'), 150);
        }
        break;
      case 'mute':
        // Silent
        break;
      default:
        playWoodHit();
        if (isPauliMinuteComplete) {
          setTimeout(() => speakCue('Pindah!'), 100);
        }
        break;
    }

    // Mobile Haptic Vibration Alert
    if (navigator.vibrate) {
      try {
        navigator.vibrate(isPauliMinuteComplete ? 220 : 120);
      } catch (e) {}
    }

    // Trigger Visual High-Contrast Flash
    triggerVisualFlash(mode, cueWord);
  }

  // Completion fanfare
  function playCompletionFanfare() {
    initAudio();
    if (!audioCtx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 280, 'sine', 0.5);
      }, i * 160);
    });

    if ('speechSynthesis' in window) {
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance('Selesai! Tes telah berakhir.');
        u.lang = 'id-ID';
        u.rate = 1.1;
        window.speechSynthesis.speak(u);
      }, 700);
    }
  }

  // Visual Flash on Screen
  function triggerVisualFlash(modeOverride, cueWordOverride) {
    const mode = modeOverride || activeMode;
    const bannerText = cueWordOverride
      ? cueWordOverride.toUpperCase()
      : (mode === 'pauli' ? 'GARIS!' : 'PINDAH!');
    pindahBanner.textContent = bannerText;
    flashOverlay.classList.add('active');
    pindahBanner.style.display = 'block';

    setTimeout(() => {
      flashOverlay.classList.remove('active');
    }, 200);

    setTimeout(() => {
      pindahBanner.style.display = 'none';
    }, 1200);
  }

  // --- Screen Wake Lock API ---
  async function requestWakeLock() {
    if ('wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        if (wakeLockStatus) {
          wakeLockStatus.classList.add('active');
        }
        wakeLock.addEventListener('release', () => {
          if (wakeLockStatus) {
            wakeLockStatus.classList.remove('active');
          }
        });
      } catch (err) {
        console.warn('Wake Lock request failed:', err.message);
      }
    }
  }

  function releaseWakeLock() {
    if (wakeLock !== null) {
      wakeLock.release().then(() => {
        wakeLock = null;
      }).catch(() => {});
    }
  }

  // Re-acquire wake lock if user tabs back
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isRunning && !isPaused) {
      requestWakeLock();
    }
  });

  // --- View Switcher ---
  function showView(viewKey) {
    Object.keys(views).forEach(key => {
      if (key === viewKey) {
        views[key].classList.add('active');
      } else {
        views[key].classList.remove('active');
      }
    });
  }

  // --- Time Formatting Helpers ---
  function formatMinutesSeconds(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  function formatTimeIndonesian(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    if (m === 0) return `${s} detik`;
    if (s === 0) return `${m} menit`;
    return `${m} menit ${s} detik`;
  }

  // Update estimate in Setup Form
  function updateSetupEstimates() {
    const laps = parseInt(totalLapsInput.value, 10) || 1;
    const dur = parseInt(lapDurationInput.value, 10) || 15;
    const totalSec = laps * dur;
    totalTimeEstimate.textContent = `Total: ${laps} kolom (${formatTimeIndonesian(totalSec)})`;
  }

  // --- Stepper & Preset Handlers ---
  btnDecLaps.addEventListener('click', () => {
    let val = parseInt(totalLapsInput.value, 10) || 40;
    if (val > 1) {
      totalLapsInput.value = val - 1;
      syncChips();
      updateSetupEstimates();
    }
  });

  btnIncLaps.addEventListener('click', () => {
    let val = parseInt(totalLapsInput.value, 10) || 40;
    if (val < 200) {
      totalLapsInput.value = val + 1;
      syncChips();
      updateSetupEstimates();
    }
  });

  btnDecDuration.addEventListener('click', () => {
    let val = parseInt(lapDurationInput.value, 10) || 15;
    if (val > 3) {
      lapDurationInput.value = val - 1;
      updateSetupEstimates();
    }
  });

  btnIncDuration.addEventListener('click', () => {
    let val = parseInt(lapDurationInput.value, 10) || 15;
    if (val < 300) {
      lapDurationInput.value = val + 1;
      updateSetupEstimates();
    }
  });

  totalLapsInput.addEventListener('input', () => {
    syncChips();
    updateSetupEstimates();
  });

  lapDurationInput.addEventListener('input', updateSetupEstimates);

  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const laps = chip.getAttribute('data-laps');
      totalLapsInput.value = laps;
      presetChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      updateSetupEstimates();
    });
  });

  function syncChips() {
    const currentVal = totalLapsInput.value;
    presetChips.forEach(chip => {
      if (chip.getAttribute('data-laps') === currentVal) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });
  }

  // --- Mode Switcher (Kraepelin <-> Pauli Smooth Slider) ---
  function switchMode(mode) {
    activeMode = mode === 'pauli' ? 'pauli' : 'kraepelin';
    const isPauli = activeMode === 'pauli';

    if (tabKraepelin && tabPauli) {
      tabKraepelin.classList.toggle('active', !isPauli);
      tabKraepelin.setAttribute('aria-selected', String(!isPauli));
      tabPauli.classList.toggle('active', isPauli);
      tabPauli.setAttribute('aria-selected', String(isPauli));
    }

    if (modeSwitcher) {
      modeSwitcher.classList.toggle('pauli-active', isPauli);
    }

    if (heroSliderTrack) {
      heroSliderTrack.classList.toggle('pauli-active', isPauli);
    }

    if (slideKraepelin && slidePauli) {
      slideKraepelin.classList.toggle('active', !isPauli);
      slidePauli.classList.toggle('active', isPauli);
    }

    if (brandBadge) {
      brandBadge.textContent = isPauli ? 'PAULI' : 'KRAEPELIN';
    }

    localStorage.setItem('kraepelin_active_mode', activeMode);
  }

  if (tabKraepelin) {
    tabKraepelin.addEventListener('click', () => switchMode('kraepelin'));
  }
  if (tabPauli) {
    tabPauli.addEventListener('click', () => switchMode('pauli'));
  }

  // Update estimate in Pauli Setup Form
  function updatePauliEstimates() {
    if (!pauliMinutesInput || !pauliTotalEstimate) return;
    const mins = Math.max(1, parseInt(pauliMinutesInput.value, 10) || 60);
    const totalIntervals = mins * 4;
    pauliTotalEstimate.textContent = `Total: ${mins} menit (${totalIntervals} interval × 15 detik)`;
  }

  function syncPauliChips() {
    if (!pauliMinutesInput) return;
    const currentVal = pauliMinutesInput.value;
    pauliChips.forEach(chip => {
      if (chip.getAttribute('data-minutes') === currentVal) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });
  }

  if (btnDecPauliMin) {
    btnDecPauliMin.addEventListener('click', () => {
      let val = parseInt(pauliMinutesInput.value, 10) || 60;
      if (val > 1) {
        pauliMinutesInput.value = val - 1;
        syncPauliChips();
        updatePauliEstimates();
      }
    });
  }

  if (btnIncPauliMin) {
    btnIncPauliMin.addEventListener('click', () => {
      let val = parseInt(pauliMinutesInput.value, 10) || 60;
      if (val < 120) {
        pauliMinutesInput.value = val + 1;
        syncPauliChips();
        updatePauliEstimates();
      }
    });
  }

  if (pauliMinutesInput) {
    pauliMinutesInput.addEventListener('input', () => {
      syncPauliChips();
      updatePauliEstimates();
    });
  }

  pauliChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const mins = chip.getAttribute('data-minutes');
      pauliMinutesInput.value = mins;
      pauliChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      updatePauliEstimates();
    });
  });

  if (pauliTestAudioBtn) {
    pauliTestAudioBtn.addEventListener('click', () => {
      initAudio();
      triggerLapCue('pauli');
    });
  }

  // Audio test button (Kraepelin)
  testAudioBtn.addEventListener('click', () => {
    initAudio();
    triggerLapCue('kraepelin');
  });

  // --- Volume Booster Controller ---
  function getVolumeDescription(val) {
    if (val < 100) return 'Sedang';
    if (val === 100) return 'Normal (100%)';
    if (val < 180) return 'Keras';
    if (val < 280) return 'Sangat Keras 🔥';
    return 'Maksimal (Keras Banget! ⚡)';
  }

  function updateVolumeDisplay(sourceSlider) {
    const activeSlider = sourceSlider || volumeSlider;
    if (!activeSlider) return;
    const val = parseInt(activeSlider.value, 10);
    if (volumeSlider && volumeSlider.value !== String(val)) volumeSlider.value = val;
    if (pauliVolumeSlider && pauliVolumeSlider.value !== String(val)) pauliVolumeSlider.value = val;
    const text = `${val}% (${getVolumeDescription(val)})`;
    if (volumeDisplay) volumeDisplay.textContent = text;
    if (pauliVolumeDisplay) pauliVolumeDisplay.textContent = text;
    localStorage.setItem('kraepelin_volume', val);
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => updateVolumeDisplay(volumeSlider));
  }
  if (pauliVolumeSlider) {
    pauliVolumeSlider.addEventListener('input', () => updateVolumeDisplay(pauliVolumeSlider));
  }

  // --- Theme Toggle ---
  function toggleTheme() {
    const isDark = document.body.classList.contains('theme-dark');
    if (isDark) {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
      localStorage.setItem('kraepelin_theme', 'light');
    } else {
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark');
      localStorage.setItem('kraepelin_theme', 'dark');
    }
  }

  themeToggleBtn.addEventListener('click', toggleTheme);

  // Restore saved theme
  const savedTheme = localStorage.getItem('kraepelin_theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('theme-dark');
    document.body.classList.add('theme-light');
  }

  // Fullscreen Toggle
  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // --- Start Session Flow (Kraepelin & Pauli) ---
  startTimerBtn.addEventListener('click', () => {
    initAudio();
    activeMode = 'kraepelin';
    totalLaps = Math.max(1, parseInt(totalLapsInput.value, 10) || 40);
    lapDurationSec = Math.max(3, parseInt(lapDurationInput.value, 10) || 15);

    // Save preferences
    localStorage.setItem('kraepelin_laps', totalLaps);
    localStorage.setItem('kraepelin_duration', lapDurationSec);
    localStorage.setItem('kraepelin_sound', soundTypeSelect.value);

    if (prepInstructionText) {
      prepInstructionText.textContent = 'MULAI DARI KOLOM PERTAMA';
    }

    const withPrep = prepCountdownCheckbox.checked;

    if (withPrep) {
      runPrepCountdown(() => {
        startSession();
      });
    } else {
      startSession();
    }
  });

  if (startPauliBtn) {
    startPauliBtn.addEventListener('click', () => {
      initAudio();
      activeMode = 'pauli';
      pauliTotalMinutes = Math.max(1, Math.min(120, parseInt(pauliMinutesInput.value, 10) || 60));
      lapDurationSec = 15;
      totalLaps = pauliTotalMinutes * 4;

      // Save Pauli preferences
      localStorage.setItem('pauli_minutes', pauliTotalMinutes);
      if (pauliSoundTypeSelect) {
        localStorage.setItem('pauli_sound', pauliSoundTypeSelect.value);
      }

      if (prepInstructionText) {
        prepInstructionText.textContent = 'SIAPKAN KERTAS PAULI • GARIS TIAP 15 DETIK';
      }

      const withPrep = pauliPrepCountdownCheckbox ? pauliPrepCountdownCheckbox.checked : true;

      if (withPrep) {
        runPrepCountdown(() => {
          startSession();
        });
      } else {
        startSession();
      }
    });
  }

  // 3-2-1 Preparation Countdown
  function runPrepCountdown(callback) {
    prepOverlay.classList.add('active');
    let count = 3;
    prepCounterNumber.textContent = count;
    playTone(480, 120, 'sine', 0.5);

    if (prepTimer) clearInterval(prepTimer);
    prepTimer = setInterval(() => {
      count--;
      if (count > 0) {
        prepCounterNumber.textContent = count;
        playTone(480, 120, 'sine', 0.5);
      } else if (count === 0) {
        prepCounterNumber.textContent = 'MULAI!';
        playTone(960, 250, 'sine', 0.8);
      } else {
        clearInterval(prepTimer);
        prepOverlay.classList.remove('active');
        callback();
      }
    }, 1000);
  }

  // --- Main Timer Engine ---
  function startSession() {
    currentLap = 1;
    lapRemainingMs = lapDurationSec * 1000;
    totalElapsedMs = 0;
    isPaused = false;
    isRunning = true;

    showView('timer');
    requestWakeLock();
    updateUI();
    setPauseState(false);

    lastTimestamp = performance.now();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(onTimerTick, 30);
  }

  function onTimerTick() {
    if (isPaused || !isRunning) return;

    const now = performance.now();
    const delta = now - lastTimestamp;
    lastTimestamp = now;

    lapRemainingMs -= delta;
    totalElapsedMs += delta;

    if (lapRemainingMs <= 0) {
      // Lap complete!
      if (currentLap >= totalLaps) {
        // Complete the entire session
        finishSession();
        return;
      }

      // Next lap
      const completedLap = currentLap;
      currentLap++;
      lapRemainingMs = lapDurationSec * 1000 + lapRemainingMs; // maintain fractional accuracy
      if (lapRemainingMs <= 0) lapRemainingMs = lapDurationSec * 1000;

      const pauliCue = (activeMode === 'pauli' && completedLap % 4 === 0) ? 'Pindah!' : null;
      triggerLapCue(null, pauliCue);
    }

    updateUI();
  }

  // --- UI Update Renderer ---
  function updateUI() {
    // Digits
    const safeRemainingSec = Math.max(0, lapRemainingMs / 1000);
    const wholeSeconds = Math.ceil(safeRemainingSec);
    const subTenth = Math.floor((safeRemainingSec % 1) * 10);

    lapSecondsDisplay.textContent = wholeSeconds;
    lapSubSeconds.textContent = `.${subTenth}s`;

    // Circular ring progress
    const lapRatio = Math.max(0, Math.min(1, lapRemainingMs / (lapDurationSec * 1000)));
    const ringOffset = CIRCLE_CIRCUMFERENCE * (1 - lapRatio);
    timerProgressRing.style.strokeDashoffset = ringOffset.toFixed(2);

    // Linear lap fill
    lapLinearFill.style.width = `${(lapRatio * 100).toFixed(1)}%`;

    // Overall Progress
    const completedLapsFraction = (currentLap - 1) + (1 - lapRatio);
    const overallFraction = Math.max(0, Math.min(1, completedLapsFraction / totalLaps));
    overallProgressBar.style.width = `${(overallFraction * 100).toFixed(1)}%`;

    // Mode-specific labels & Pauli 4-segment minute indicator
    if (activeMode === 'pauli') {
      const currentMinute = Math.ceil(currentLap / 4);
      const currentGaris = ((currentLap - 1) % 4) + 1;
      const paddedMin = currentMinute.toString().padStart(2, '0');
      const paddedTotalMin = pauliTotalMinutes.toString().padStart(2, '0');

      if (currentLapMetaLabel) currentLapMetaLabel.textContent = 'MENIT BERJALAN';
      currentLapBadge.textContent = `${paddedMin} / ${paddedTotalMin}`;
      lapLabelSmall.textContent = `MENIT ${currentMinute} • GARIS ${currentGaris}/4`;

      if (pauliMinuteBar) pauliMinuteBar.classList.remove('hidden');
      if (pauliMinuteLabel) pauliMinuteLabel.textContent = `MENIT ${currentMinute} / ${pauliTotalMinutes}`;
      if (pauliGarisLabel) pauliGarisLabel.textContent = `GARIS ${currentGaris} / 4 (15s)`;

      const segFillPct = ((1 - lapRatio) * 100).toFixed(1);
      pauliSegments.forEach(seg => {
        const segNum = parseInt(seg.getAttribute('data-seg'), 10);
        const fill = seg.querySelector('.pauli-seg-fill');
        if (segNum < currentGaris) {
          seg.classList.add('done');
          seg.classList.remove('active');
          if (fill) fill.style.width = '100%';
        } else if (segNum === currentGaris) {
          seg.classList.remove('done');
          seg.classList.add('active');
          if (fill) fill.style.width = `${segFillPct}%`;
        } else {
          seg.classList.remove('done', 'active');
          if (fill) fill.style.width = '0%';
        }
      });

      if (lapsRemainingLabel) lapsRemainingLabel.textContent = 'SISA GARIS';
      lapsRemainingDisplay.textContent = `${totalLaps - currentLap} Garis`;
    } else {
      const paddedCurrent = currentLap.toString().padStart(2, '0');
      const paddedTotal = totalLaps.toString().padStart(2, '0');

      if (currentLapMetaLabel) currentLapMetaLabel.textContent = 'KOLOM BERJALAN';
      currentLapBadge.textContent = `${paddedCurrent} / ${paddedTotal}`;
      lapLabelSmall.textContent = `KOLOM ${currentLap}`;

      if (pauliMinuteBar) pauliMinuteBar.classList.add('hidden');
      if (lapsRemainingLabel) lapsRemainingLabel.textContent = 'KOLOM TERSISA';
      lapsRemainingDisplay.textContent = `${totalLaps - currentLap} Kolom`;
    }

    // Total Time Displays
    const totalDurationSec = totalLaps * lapDurationSec;
    const elapsedSec = Math.floor(totalElapsedMs / 1000);
    const remainingTotalSec = Math.max(0, totalDurationSec - elapsedSec);

    totalRemainingDisplay.textContent = formatMinutesSeconds(remainingTotalSec);
    totalElapsedDisplay.textContent = formatMinutesSeconds(elapsedSec);
  }

  // --- Controls Handlers ---
  function setPauseState(paused) {
    isPaused = paused;
    if (isPaused) {
      timerStatusBadge.textContent = 'JEDA';
      timerStatusBadge.classList.add('paused');
      togglePlayText.textContent = 'LANJUT';
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
    } else {
      lastTimestamp = performance.now();
      timerStatusBadge.textContent = 'BERJALAN';
      timerStatusBadge.classList.remove('paused');
      togglePlayText.textContent = 'JEDA';
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
    }
  }

  togglePlayBtn.addEventListener('click', () => {
    initAudio();
    if (!isRunning) return;
    setPauseState(!isPaused);
  });

  // Skip / Next Lap
  nextLapBtn.addEventListener('click', () => {
    initAudio();
    if (!isRunning) return;
    if (currentLap < totalLaps) {
      const completedLap = currentLap;
      currentLap++;
      lapRemainingMs = lapDurationSec * 1000;
      const pauliCue = (activeMode === 'pauli' && completedLap % 4 === 0) ? 'Pindah!' : null;
      triggerLapCue(null, pauliCue);
      updateUI();
    } else {
      finishSession();
    }
  });

  // Previous Lap
  prevLapBtn.addEventListener('click', () => {
    if (!isRunning) return;
    if (currentLap > 1) {
      currentLap--;
      lapRemainingMs = lapDurationSec * 1000;
      updateUI();
    }
  });

  // Reset / Stop Session
  resetSessionBtn.addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin menghentikan sesi tes ini?')) {
      stopSession();
      showView('setup');
    }
  });

  function stopSession() {
    isRunning = false;
    isPaused = false;
    if (timerInterval) clearInterval(timerInterval);
    if (prepTimer) clearInterval(prepTimer);
    prepOverlay.classList.remove('active');
    releaseWakeLock();
  }

  // Finish Session
  function finishSession() {
    stopSession();
    playCompletionFanfare();

    const finalSec = Math.floor(totalElapsedMs / 1000);
    if (activeMode === 'pauli') {
      if (completedSubtitle) completedSubtitle.textContent = 'Seluruh sesi tes Pauli berhasil dikerjakan.';
      if (summaryLabel1) summaryLabel1.textContent = 'TOTAL MENIT';
      summaryTotalLaps.textContent = `${pauliTotalMinutes} Menit`;
      if (summaryLabel2) summaryLabel2.textContent = 'TOTAL GARIS (15s)';
      summaryLapDuration.textContent = `${totalLaps} Garis`;
      if (summaryLabel3) summaryLabel3.textContent = 'TOTAL WAKTU';
      summaryTotalTime.textContent = formatMinutesSeconds(finalSec);
    } else {
      if (completedSubtitle) completedSubtitle.textContent = 'Seluruh kolom Kraepelin berhasil dikerjakan.';
      if (summaryLabel1) summaryLabel1.textContent = 'TOTAL KOLOM';
      summaryTotalLaps.textContent = `${totalLaps} Kolom`;
      if (summaryLabel2) summaryLabel2.textContent = 'DURASI TIAP KOLOM';
      summaryLapDuration.textContent = `${lapDurationSec} Detik`;
      if (summaryLabel3) summaryLabel3.textContent = 'TOTAL WAKTU';
      summaryTotalTime.textContent = formatMinutesSeconds(finalSec);
    }

    saveSessionToHistory();
    showView('completed');
  }

  restartSameBtn.addEventListener('click', () => {
    initAudio();
    const withPrep = activeMode === 'pauli'
      ? (pauliPrepCountdownCheckbox ? pauliPrepCountdownCheckbox.checked : true)
      : prepCountdownCheckbox.checked;
    if (withPrep) {
      runPrepCountdown(() => startSession());
    } else {
      startSession();
    }
  });

  backToSetupBtn.addEventListener('click', () => {
    showView('setup');
  });

  // --- Riwayat Sesi (Session History) Helpers ---
  function saveSessionToHistory() {
    try {
      const history = JSON.parse(localStorage.getItem('kraepelin_history') || '[]');
      const dateStr = new Date().toLocaleString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
      const finalSec = Math.floor(totalElapsedMs / 1000);
      history.unshift({
        mode: activeMode,
        date: dateStr,
        laps: totalLaps,
        minutes: activeMode === 'pauli' ? pauliTotalMinutes : null,
        duration: lapDurationSec,
        totalTime: formatMinutesSeconds(finalSec)
      });
      if (history.length > 20) history.pop();
      localStorage.setItem('kraepelin_history', JSON.stringify(history));
    } catch (e) {
      console.warn('Gagal menyimpan riwayat:', e);
    }
  }

  function renderHistory() {
    if (!historyListContainer) return;
    try {
      const history = JSON.parse(localStorage.getItem('kraepelin_history') || '[]');
      if (history.length === 0) {
        historyListContainer.innerHTML = '<div class="history-empty">Belum ada riwayat latihan. Selesaikan satu sesi untuk melihat catatan di sini.</div>';
        return;
      }
      historyListContainer.innerHTML = history.map(item => {
        const isPauli = item.mode === 'pauli';
        const badge = isPauli ? 'PAULI' : 'KRAEPELIN';
        const titleText = isPauli
          ? `${item.minutes || Math.round(item.laps / 4)} Menit (${item.laps} Garis)`
          : `${item.laps} Kolom (${item.duration}s/kolom)`;
        return `
        <div class="history-item">
          <div class="history-left">
            <span class="history-title"><span class="history-mode-badge">${badge}</span>${titleText}</span>
            <span class="history-date">${item.date}</span>
          </div>
          <div class="history-right">
            <span class="history-time">${item.totalTime}</span>
            <span class="history-tag">SELESAI</span>
          </div>
        </div>
      `;
      }).join('');
    } catch (e) {
      historyListContainer.innerHTML = '<div class="history-empty">Gagal memuat riwayat.</div>';
    }
  }

  function openHistoryModal() {
    renderHistory();
    if (historyModal) historyModal.classList.add('active');
  }

  function closeHistoryModal() {
    if (historyModal) historyModal.classList.remove('active');
  }

  if (historyModalBtn) historyModalBtn.addEventListener('click', openHistoryModal);
  if (closeHistoryBtn) closeHistoryBtn.addEventListener('click', closeHistoryModal);
  if (closeHistoryFooterBtn) closeHistoryFooterBtn.addEventListener('click', closeHistoryModal);

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      if (confirm('Hapus seluruh riwayat latihan?')) {
        localStorage.removeItem('kraepelin_history');
        renderHistory();
      }
    });
  }

  if (historyModal) {
    historyModal.addEventListener('click', (e) => {
      if (e.target === historyModal) {
        closeHistoryModal();
      }
    });
  }

  // --- Keyboard Shortcuts ---
  window.addEventListener('keydown', (e) => {
    // Ignore if user typing in input
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      return;
    }

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        if (isRunning) {
          setPauseState(!isPaused);
        } else if (views.setup.classList.contains('active')) {
          if (activeMode === 'pauli' && startPauliBtn) {
            startPauliBtn.click();
          } else {
            startTimerBtn.click();
          }
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (isRunning) nextLapBtn.click();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (isRunning) prevLapBtn.click();
        break;
      case 'KeyT':
        toggleTheme();
        break;
      case 'KeyF':
        fullscreenBtn.click();
        break;
      case 'Escape':
        if (isRunning) resetSessionBtn.click();
        break;
    }
  });

  // --- Load saved preferences ---
  const savedLaps = localStorage.getItem('kraepelin_laps');
  if (savedLaps) {
    totalLapsInput.value = savedLaps;
    syncChips();
  }

  const savedDuration = localStorage.getItem('kraepelin_duration');
  if (savedDuration) {
    lapDurationInput.value = savedDuration;
  }

  const savedSound = localStorage.getItem('kraepelin_sound');
  if (savedSound && savedSound !== 'voice_and_beep') {
    soundTypeSelect.value = savedSound;
  } else {
    soundTypeSelect.value = 'wood_hit';
  }

  const savedVolume = localStorage.getItem('kraepelin_volume');
  if (savedVolume && volumeSlider) {
    volumeSlider.value = savedVolume;
  }
  updateVolumeDisplay();

  // Load saved Pauli preferences
  const savedPauliMin = localStorage.getItem('pauli_minutes');
  if (savedPauliMin && pauliMinutesInput) {
    pauliMinutesInput.value = savedPauliMin;
    syncPauliChips();
  }

  const savedPauliSound = localStorage.getItem('pauli_sound');
  if (savedPauliSound && pauliSoundTypeSelect) {
    pauliSoundTypeSelect.value = savedPauliSound;
  }

  const savedActiveMode = localStorage.getItem('kraepelin_active_mode');
  if (savedActiveMode === 'pauli') {
    switchMode('pauli');
  } else {
    switchMode('kraepelin');
  }

  updateSetupEstimates();
  updatePauliEstimates();

})();

