/* JD Plugins – dane wtyczek.
   Wszystkie wartości (zakresy gałek, presety, palety kolorów) są przepisane z kodu źródłowego
   wtyczek: Parameters.cpp / FactoryBanks.cpp / AlbumData.cpp / FactoryPresets.h / PluginEditor.cpp.
   Żeby zmienić tekst na stronie, wystarczy edytować ten plik. */

(function () {
  'use strict';

  /* ---------- krótkie podpowiedzi (tooltips) ---------- */
  const TIP = {
    input: 'Poziom sygnału z gitary',
    gain: 'Ilość przesteru wzmacniacza',
    bass: 'Dół: masa i głębia',
    mid: 'Środek: mięso i przebicie',
    treble: 'Góra: jasność i ostrość',
    presence: 'Atak kostki i blask',
    master: 'Głośność i nasycenie końcówki',
    tight: 'Wycina dudnienie przed przesterem',
    preGain: 'Dodatkowy przester przed wzmacniaczem',
    lowTame: 'Uspokaja dudniący palm mute',
    boostDrive: 'Kopniak do solówek',
    depth: 'Niskie uderzenie kolumny',
    abMix: 'Miesza dwa wzmacniacze naraz',
    sustain: 'Dłuższe wybrzmiewanie dźwięków',
    chorusMix: 'Rozmywa i poszerza dźwięk',
    delayMix: 'Głośność echa',
    reverbMix: 'Ilość pogłosu sali',
    pitch: 'Przestraja o półtony',
    mix: 'Proporcja: czysty / przestrojony',
    gate: 'Wycisza szum między dźwiękami',
    comp: 'Wyrównuje i przedłuża dźwięk',
    boost: 'Pedał podbijający przed wzmacniaczem',
    mod: 'Chorus – szeroki, falujący dźwięk',
    chorus: 'Szeroki, falujący dźwięk',
    delay: 'Echo powtarzające dźwięk',
    reverb: 'Przestrzeń, sala, pogłos',
    limiter: 'Pilnuje, żeby nie przesterować',
    cab: 'Wirtualna kolumna głośnikowa',
    tuner: 'Stroik do gitary',
    pitchOn: 'Inny strój bez przestrajania',
    mode: 'Rytm albo solówka',
    channel: 'Czysty albo przesterowany kanał',
    tuning: 'Twój strój gitary',
    pickup: 'Na jakim przetworniku grasz',
    ampA: 'Główny model wzmacniacza',
    ampB: 'Drugi wzmacniacz równolegle',
    amp: 'Model wzmacniacza',
    cabModel: 'Model kolumny / IR',
    preset: 'Gotowe brzmienie jednym kliknięciem'
  };

  /* ---------- pomocnicze ---------- */
  const k10 = (id, label, def, tip) => ({ id, label, min: 0, max: 10, def, fmt: 'knob', tip: tip || TIP[id] });
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* =====================================================================
     1. TON STUDIO SUITE  (folder: wtyczka_T0N / TON_Studio_Suite_Public)
     ===================================================================== */
  const TON_AMPS = ['Rack Glass (MOSFET)', 'Rack Crunch (EL34)', 'Rectified High-Gain', 'Tri-Channel Rack', 'Open Clean (6L6)'];

  function tonBank(letter, name, sub, col, r, l) {
    const rhythm = {
      gain: r[0], bass: r[1], mid: r[2], treble: r[3], presence: r[4], master: r[5], preGain: r[6], lowTame: r[7],
      gateOn: 1, compOn: 0, boostOn: r[8], modOn: r[9], dlyOn: 0, revOn: 1, limOn: 1, amp: r[10]
    };
    const lead = Object.assign({}, rhythm, { compOn: 1, dlyOn: 1 }, l);
    return { short: letter, name, sub, colors: col, values: rhythm, lead };
  }

  const ton = {
    id: 'ton',
    name: 'TON Studio Suite',
    short: 'TON',
    categories: ['gitara'],
    genre: 'Gothic Doom',
    inspiration: 'Type O Negative · Gothic doom metal',
    forWho: 'Dla gitarzystów grających mroczny, ciężki gothic doom.',
    points: [
      'Cały sprzęt gitarowy w jednej wtyczce',
      '7 banków brzmień, każdy w wersji Rhythm i Lead',
      'Kolory interfejsu zmieniają się z bankiem'
    ],
    stats: [['5', 'Wzmacniaczy'], ['5', 'Kolumn'], ['14', 'Presetów'], ['4×', 'Oversampling']],
    folder: 'wtyczka_T0N',
    layout: 'rig',
    theme: { titleFont: 'gothic', title: 'TON', subtitle: 'Studio Suite', deco: 'arches' },
    modes: ['Rhythm', 'Lead'],
    presetStyle: 'letters',
    presetLabel: 'Bank',
    groups: [
      { title: 'Pre-Amp', knobs: [
        { id: 'preGain', label: 'Pre-Gain', min: 0, max: 18, def: 0, fmt: 'db', tip: TIP.preGain },
        { id: 'lowTame', label: 'Low Tame', min: 0, max: 100, def: 0, fmt: 'pct', tip: TIP.lowTame }
      ] },
      { title: 'Amp', knobs: [
        k10('gain', 'Gain', 7), k10('bass', 'Bass', 5.5), k10('mid', 'Middle', 5), k10('treble', 'Treble', 6),
        k10('presence', 'Presence', 5.5), k10('master', 'Master', 6)
      ] }
    ],
    selects: [{ id: 'amp', label: 'Amp', options: TON_AMPS, tip: TIP.amp }],
    switches: [
      { id: 'gateOn', label: 'Gate', tip: TIP.gate },
      { id: 'compOn', label: 'Comp', tip: TIP.comp },
      { id: 'boostOn', label: 'OD Boost', tip: TIP.boost },
      { id: 'modOn', label: 'Chorus', tip: TIP.mod },
      { id: 'dlyOn', label: 'Delay', tip: TIP.delay },
      { id: 'revOn', label: 'Reverb', tip: TIP.reverb },
      { id: 'limOn', label: 'Limiter', tip: TIP.limiter }
    ],
    chain: [
      ['Gate', 'gateOn'], ['Comp', 'compOn'], ['Pre-Gain'], ['Boost', 'boostOn'], ['Amp'], ['Cab'],
      ['Low Tame'], ['Mod', 'modOn'], ['Delay', 'dlyOn'], ['Reverb', 'revOn'], ['EQ'], ['Limiter', 'limOn']
    ],
    //                      gain bass mid  treb pres mast pre lowT boost mod amp
    presets: [
      tonBank('A', 'Slow & Heavy', 'Rack crunch, sucho, dużo górnego środka',
        { accent: '#9fb0ba', bg: '#0b0c0d', panel: '#17191b', metal: '#8e959b' },
        [6.5, 3.5, 7.0, 6.5, 6.0, 6.0, 3, 60, 0, 0, 1], { gain: 7.0, mid: 7.5, treble: 6.0 }),
      tonBank('B', 'Raw Vault', 'Rack glass, dalszy mikrofon, koncertowy pokój',
        { accent: '#c29a5b', bg: '#0a0907', panel: '#18150f', metal: '#9a8f7c' },
        [6.2, 3.8, 6.0, 6.5, 6.0, 6.5, 2, 75, 0, 0, 0], { gain: 6.6, mid: 7.0, preGain: 3 }),
      tonBank('C', 'Crimson Kisses', 'OD boost, chorus, duża hala',
        { accent: '#d8404f', bg: '#0a0506', panel: '#170c0e', metal: '#bdb1b4' },
        [5.8, 6.5, 5.0, 6.0, 5.5, 6.5, 2, 35, 1, 1, 0], { gain: 6.4, mid: 6.5, treble: 5.8 }),
      tonBank('D', 'Autumn Rust', 'Cieplejsza góra, szeroki chorus, długi pogłos',
        { accent: '#d2843a', bg: '#0a0705', panel: '#1a120c', metal: '#a3876a' },
        [5.8, 6.5, 5.5, 5.8, 6.0, 6.0, 2, 35, 1, 1, 0], { gain: 6.4, mid: 6.8, preGain: 3 }),
      tonBank('E', 'Ash & Collapse', 'Rectified high-gain, ciężka ciemna ściana',
        { accent: '#79aab3', bg: '#0a0c0d', panel: '#171b1e', metal: '#9ea8b1' },
        [5.6, 6.5, 4.8, 6.0, 6.0, 6.0, 2, 40, 1, 0, 2], { gain: 6.4, mid: 6.5 }),
      tonBank('F', 'Green Decay', 'Tri-channel rack, mniej gainu, więcej środka',
        { accent: '#62d27e', bg: '#040504', panel: '#0e120e', metal: '#c3cbc6' },
        [5.8, 5.5, 6.5, 6.0, 5.5, 6.0, 2, 30, 0, 0, 3], { gain: 6.4, mid: 7.5, preGain: 3 }),
      tonBank('G', 'Emerald Grave', 'Zwarty i nowoczesny, długi sustain',
        { accent: '#2fb087', bg: '#040505', panel: '#101413', metal: '#b9b09b' },
        [6.2, 5.5, 5.5, 6.0, 6.0, 6.5, 4, 45, 0, 0, 3], { gain: 6.8, mid: 6.8, modOn: 1 })
    ],
    coverPreset: 2
  };

  /* =====================================================================
     2. DEATH STUDIO SUITE  (folder: wtyczka_death_public)
     ===================================================================== */
  const DEATH_AMPS = ['DS-Pedal > SS Head', 'DS-Pedal > SS Crunch', 'British Tube Lead', 'Hybrid Tube/SS Tight',
    'Valvestate Tight', 'Valvestate Warm', 'Valvestate Hot'];

  // paleta: shadow, base, mid, accent, accent2, light (z AlbumData.cpp)
  function deathEra(n, name, sub, pal, v) {
    return {
      short: String(n), name, sub, palette: pal,
      values: {
        gain: v[0], bass: v[1], mid: v[2], treble: v[3], presence: v[4], master: 5, tight: v[5], boostDrive: v[6],
        boostOn: 0, chorusOn: 0, delayOn: 0, reverbOn: 1, amp: n - 1
      }
    };
  }

  const death = {
    id: 'death',
    name: 'Death Studio Suite',
    short: 'Death',
    categories: ['gitara'],
    genre: 'Death Metal',
    inspiration: 'Death · Klasyczny i techniczny death metal',
    forWho: 'Dla gitarzystów grających klasyczny i techniczny death metal.',
    points: [
      '7 presetów = 7 epok brzmienia zespołu',
      'Shred Boost do solówek i legato',
      'Kolory interfejsu z palety każdej ery'
    ],
    stats: [['7', 'Wzmacniaczy'], ['7', 'Kolumn'], ['7', 'Er brzmienia'], ['IR', 'Własne kolumny']],
    folder: 'wtyczka_death_public',
    layout: 'rig',
    theme: { titleFont: 'metal', title: 'Death', subtitle: 'S t u d i o   S u i t e', deco: 'holo' },
    presetStyle: 'numbers',
    presetLabel: 'Era',
    groups: [
      { title: 'Input / Boost', knobs: [
        { id: 'tight', label: 'Tight', min: 20, max: 400, def: 80, fmt: 'hz', tip: TIP.tight },
        { id: 'boostDrive', label: 'Drive', min: 0, max: 24, def: 9, fmt: 'db', tip: TIP.boostDrive }
      ] },
      { title: 'Amp', knobs: [
        k10('gain', 'Gain', 7), k10('bass', 'Bass', 5), k10('mid', 'Mid', 5), k10('treble', 'Treble', 5),
        k10('presence', 'Presence', 5), k10('master', 'Master', 5)
      ] }
    ],
    selects: [{ id: 'amp', label: 'Amp', options: DEATH_AMPS, tip: TIP.amp }],
    switches: [
      { id: 'boostOn', label: 'Shred Boost', tip: TIP.boost },
      { id: 'chorusOn', label: 'Chorus', tip: TIP.chorus },
      { id: 'delayOn', label: 'Delay', tip: TIP.delay },
      { id: 'reverbOn', label: 'Reverb', tip: TIP.reverb }
    ],
    chain: [['Input'], ['Gate'], ['Boost', 'boostOn'], ['Amp'], ['Cab'], ['Chorus', 'chorusOn'], ['Delay', 'delayOn'], ['Reverb', 'reverbOn'], ['Output']],
    //                                                                                 gain bass mid  treb pres tight drive
    presets: [
      deathEra(1, 'Primal Gore', 'Surowy debiut: brzęczący przester z kostki',
        ['#3c1621', '#433c4a', '#981f2a', '#981f2a', '#335669', '#9a4d79'], [7.5, 5.2, 4.6, 6.4, 6.0, 70, 10]),
      deathEra(2, 'Pale Plague', 'Drugi album: ciaśniej, mocniej, wciąż surowo',
        ['#3b1b24', '#dd6b87', '#c54b64', '#dd6b87', '#3f416b', '#eed6dd'], [7.5, 5.8, 5.4, 6.2, 6.0, 65, 10]),
      deathEra(3, 'False Healer', 'Brytyjska lampa: otwarte, tnące solówki',
        ['#452228', '#456cb1', '#6785bc', '#456cb1', '#d57492', '#cec9da'], [7.5, 5.6, 5.8, 6.4, 6.4, 75, 10]),
      deathEra(4, 'Mortal Frame', 'Techniczny zwrot: zwarty atak, skupiony środek',
        ['#1b1519', '#48383f', '#5c5f79', '#a41e25', '#5c5f79', '#d5d4ea'], [7.5, 5.6, 5.6, 6.4, 6.4, 85, 10]),
      deathEra(5, 'Mind Patterns', 'Płynne, precyzyjne, ekspresyjne solówki',
        ['#0f0d0e', '#0f0d0e', '#5c433e', '#a22c36', '#c06270', '#e7e3e8'], [7.4, 5.6, 5.2, 6.6, 6.6, 80, 10]),
      deathEra(6, 'Emblem', 'Dojrzała era: ciepło, melodyjnie i ciężko',
        ['#1c111a', '#987f88', '#58444e', '#792926', '#392731', '#d0cad9'], [7.5, 5.8, 5.6, 6.2, 6.2, 70, 10]),
      deathEra(7, 'Enduring Flame', 'Ostatnia era: gorąco, mrocznie, śpiewnie',
        ['#21201d', '#8e3b40', '#af3c44', '#cc4049', '#21201d', '#e15143'], [7.8, 6.0, 5.2, 6.4, 6.4, 75, 11])
    ],
    coverPreset: 2
  };

  /* =====================================================================
     3. CORPSE STUDIO SUITE  (folder: wtyczka_corpse_public)
     ===================================================================== */
  const CORPSE_AMPS = ['Brit 800 Hot', 'Florida Classic', 'US Rectified', 'Modern Slam', 'US Triple Rect',
    'Block Letter', 'Cal Mark Lead', 'German Power', 'SS Crunch 130'];
  const CORPSE_TUNINGS = ['E Standard', 'Eb / Half Down', 'D / Drop D', 'C# / Drop C#', 'C / Drop C', 'B / Drop B',
    'A# / Drop A#', 'A / Drop A', 'G# / Drop G#', 'G / Drop G', 'F# / Drop F#', 'F / Drop F'];

  function corpsePreset(n, name, sub, pal, v) {
    const rhythm = {
      ampA: v[0], ampB: v[1], abMix: Math.round(v[2] * 100), gain: v[3], bass: v[4], mid: v[5], treble: v[6],
      presence: v[7], depth: v[8], boostDrive: Math.round(v[9] * 100), tight: v[10],
      gateOn: 1, boostOn: 1, cabOn: 1, chorusOn: 0, delayOn: 0, reverbOn: 1, tuning: 5, pickup: 0
    };
    // wersja LEAD liczona tak jak makeLead() w AlbumData.cpp
    const lead = Object.assign({}, rhythm, {
      gain: Math.min(8.8, rhythm.gain + 0.6),
      mid: clamp(rhythm.mid + 0.8 - (n === 3 ? 0.5 : 0), 0, 10),
      treble: clamp(rhythm.treble - 0.3, 0, 10),
      presence: clamp(rhythm.presence - 0.4 + (n === 1 ? 0.75 : 0), 0, 10),
      bass: clamp(rhythm.bass + (n === 1 ? 0.6 : 0), 0, 10),
      abMix: Math.round(rhythm.abMix * 0.4),
      boostDrive: Math.min(100, rhythm.boostDrive + 10),
      tight: Math.round(rhythm.tight * 0.85),
      delayOn: 1
    });
    return { short: String(n).padStart(2, '0'), name, sub, palette: pal, values: rhythm, lead };
  }

  const corpse = {
    id: 'corpse',
    name: 'Corpse Studio Suite',
    short: 'Corpse',
    categories: ['gitara'],
    genre: 'Brutal Death Metal',
    inspiration: 'Cannibal Corpse · Brutalny death metal z Florydy',
    forWho: 'Dla gitarzystów grających brutalny, nisko strojony death metal.',
    points: [
      '16 presetów, każdy w wersji Rhythm i Lead',
      'Dwa wzmacniacze naraz, jak na płytach',
      'Dopasowanie do stroju (aż do F) i przetwornika'
    ],
    stats: [['9', 'Wzmacniaczy'], ['6', 'Kolumn'], ['32', 'Programy'], ['12', 'Strojów']],
    folder: 'wtyczka_corpse_public',
    layout: 'rig',
    theme: { titleFont: 'gore', title: 'Corpse', subtitle: 'Studio Suite', deco: 'glass' },
    modes: ['Rhythm', 'Lead'],
    presetStyle: 'grid',
    presetLabel: 'Preset',
    groups: [
      { title: 'Pre / Boost', knobs: [
        { id: 'tight', label: 'Tight', min: 20, max: 300, def: 100, fmt: 'hz', tip: TIP.tight },
        { id: 'boostDrive', label: 'Drive', min: 0, max: 100, def: 25, fmt: 'pct', tip: TIP.boostDrive },
        { id: 'abMix', label: 'A/B Mix', min: 0, max: 100, def: 0, fmt: 'pct', tip: TIP.abMix }
      ] },
      { title: 'Amp', knobs: [
        k10('gain', 'Gain', 7), k10('bass', 'Bass', 5.5), k10('mid', 'Mid', 5.5), k10('treble', 'Treble', 6),
        k10('presence', 'Presence', 6), k10('depth', 'Depth', 5.5)
      ] }
    ],
    selects: [
      { id: 'ampA', label: 'Amp A', options: CORPSE_AMPS, tip: TIP.ampA },
      { id: 'ampB', label: 'Amp B', options: CORPSE_AMPS, tip: TIP.ampB },
      { id: 'tuning', label: 'Tuning', options: CORPSE_TUNINGS, tip: TIP.tuning, keep: true },
      { id: 'pickup', label: 'Pickup', options: ['Bridge', 'Both', 'Neck'], tip: TIP.pickup, keep: true }
    ],
    switches: [
      { id: 'gateOn', label: 'Gate', tip: TIP.gate },
      { id: 'boostOn', label: 'Boost', tip: TIP.boost },
      { id: 'cabOn', label: 'Cab', tip: TIP.cab },
      { id: 'chorusOn', label: 'Chorus', tip: TIP.chorus },
      { id: 'delayOn', label: 'Delay', tip: TIP.delay },
      { id: 'reverbOn', label: 'Reverb', tip: TIP.reverb }
    ],
    chain: [['Input'], ['Pickup'], ['Gate', 'gateOn'], ['Tight'], ['Boost', 'boostOn'], ['Amp A+B'], ['Cab', 'cabOn'],
      ['Chorus', 'chorusOn'], ['Delay', 'delayOn'], ['Reverb', 'reverbOn'], ['Output']],
    //  ampA ampB blend gain bass mid treb pres depth drive tight
    presets: [
      corpsePreset(1, 'Reanimated Feast', 'Wczesna era · surowy crunch', ['#2c2934', '#384b5c', '#8f8b93', '#dc8a78', '#384b5c', '#ebdfe4'], [0, 8, .40, 6.8, 6.7, 5.0, 6.8, 6.65, 5.5, .50, 83]),
      corpsePreset(2, 'Cradle Cleaver', 'Wczesna era · mętnie i nisko', ['#1b1710', '#1b1710', '#ac6f66', '#a42e27', '#5d2b1e', '#e9eded'], [1, 8, .40, 7.0, 5.15, 5.0, 4.1, 4.9, 4.0, .43, 78.5]),
      corpsePreset(3, 'Crypt of the Maimed', 'Wczesna era · zimna piła', ['#0c0a0c', '#0c0a0c', '#925f68', '#6e3039', '#888294', '#cbcdd8'], [1, 8, .40, 7.5, 5.65, 2.0, 6.25, 5.5, 4.1, .47, 110]),
      corpsePreset(4, 'Haemorrhage', 'Wczesna era · selektywnie', ['#1b1919', '#1b1919', '#665a58', '#a43d3c', '#503a38', '#e7dddb'], [1, 8, .40, 7.0, 6.6, 4.75, 5.85, 5.95, 4.0, .40, 108.5]),
      corpsePreset(5, 'Abhorrent', 'Klasyczna era · mrocznie i ciężko', ['#07090b', '#07090b', '#c4484e', '#c4484e', '#121818', '#b6b8b2'], [2, 8, .35, 7.2, 5.5, 4.95, 4.7, 4.8, 4.5, .32, 92.5]),
      corpsePreset(6, 'Morbid Gallery', 'Klasyczna era · pełno i ciepło', ['#0a1110', '#3a2f23', '#926a38', '#926a38', '#0a1110', '#d5d0c0'], [4, 8, .40, 7.0, 6.7, 8.5, 6.4, 5.9, 6.2, .44, 94.5]),
      corpsePreset(7, 'Bloodlust', 'Klasyczna era · zwarcie i czysto', ['#313031', '#534f4c', '#76716e', '#72252a', '#9a6558', '#e5d1ca'], [4, 8, .35, 6.8, 4.5, 4.15, 6.55, 6.3, 4.0, .50, 115]),
      corpsePreset(8, 'Gore Fixation', 'Milenijna era · punktowo', ['#1a1a1a', '#1a1a1a', '#a68b7e', '#6e5047', '#8a6d62', '#ede5de'], [4, 8, .40, 7.0, 5.85, 8.1, 7.45, 6.75, 5.95, .42, 103.5]),
      corpsePreset(9, 'Wretched Brood', 'Milenijna era · nasycone', ['#28241f', '#484135', '#b4664d', '#812a23', '#888374', '#ded8c4'], [4, 8, .35, 7.6, 6.9, 5.25, 6.3, 4.85, 5.85, .41, 110.5]),
      corpsePreset(10, 'Deathblow', 'Milenijna era · sucho i mocno', ['#030101', '#090605', '#5f0405', '#5f0405', '#83060a', '#ffffff'], [4, 7, .50, 7.0, 8.05, 8.1, 7.55, 7.3, 7.25, .50, 102.5]),
      corpsePreset(11, 'Gutting Pestilence', 'Milenijna era · ciemna ściana', ['#020202', '#020202', '#2c2121', '#6e1512', '#0a0907', '#452d2d'], [4, 2, .50, 7.2, 7.0, 4.45, 4.6, 4.8, 5.65, .35, 109.5]),
      corpsePreset(12, 'Torment', 'Nowoczesna era · miażdżąco', ['#090909', '#151312', '#462722', '#8d2726', '#642e26', '#8d2726'], [4, 6, .40, 8.3, 7.3, 7.6, 7.7, 7.4, 7.15, .28, 87]),
      corpsePreset(13, 'Realm of Bones', 'Nowoczesna era · dopracowane', ['#06090a', '#121110', '#4d2f17', '#4d2f17', '#06090a', '#664626'], [2, 4, .50, 7.2, 5.6, 3.0, 6.25, 5.45, 4.0, .43, 115]),
      corpsePreset(14, 'Crimson into Black', 'Nowoczesna era · żywo i organicznie', ['#42312a', '#42312a', '#73372f', '#5d332a', '#73372f', '#846454'], [2, 4, .45, 7.6, 7.3, 6.0, 5.4, 5.5, 5.2, .50, 115]),
      corpsePreset(15, 'Unspeakable Brutality', 'Najnowsza era · zwarcie i zajadle', ['#241e13', '#241e13', '#56481c', '#781d20', '#56481c', '#878898'], [2, 5, .50, 7.7, 7.1, 5.9, 6.3, 6.8, 5.5, .38, 106.5]),
      corpsePreset(16, 'Horrid Maelstrom', 'Najnowsza era · gęsto i ciepło', ['#301912', '#61291d', '#763327', '#763327', '#3e363c', '#b66f43'], [2, 5, .45, 7.6, 6.4, 6.95, 6.85, 6.65, 6.25, .34, 105])
    ],
    coverPreset: 0
  };

  /* =====================================================================
     4. DSBM GUITAR RIG  (folder: Claude_wtyczka)
     ===================================================================== */
  const DSBM_CABS = ['Grave 4x12 (Dark)', 'Frost 4x12 (Lead)', 'Rot 4x12 (Heavy)', 'Hollow 2x12 (Clean)', 'Mist 2x12 (Vintage)', 'Cellar 1x12 (Lo-Fi)'];

  function dsbmPreset(n, name, sub, v) {
    const dist = v[0] === 1;
    return {
      short: String(n), name, sub,
      colors: dist
        ? { accent: '#b8404d', bg: '#08090a', panel: '#141618', metal: '#aeb4b9' }
        : { accent: '#aeb4b9', bg: '#0a0c0d', panel: '#16191b', metal: '#d6d8d4' },
      values: {
        channel: v[0], gain: v[1], sustain: v[2], bass: v[3], mid: v[4], treble: v[5], cab: v[6],
        chorusOn: v[7], delayOn: v[8], reverbOn: v[9], chorusMix: v[10], delayMix: v[11], reverbMix: v[12],
        gateOn: 1, pitchOn: 0, limiterOn: 1, tunerOn: 0
      }
    };
  }

  const dsbm = {
    id: 'dsbm',
    name: 'DSBM Guitar Rig',
    short: 'DSBM',
    categories: ['gitara'],
    genre: 'Black Metal',
    inspiration: 'DSBM · Depresyjny, atmosferyczny black metal',
    forWho: 'Dla gitarzystów grających zimny, melancholijny black metal.',
    points: [
      'Dwa kanały: Pale Hollow (czysty) i Bleak Rot (przester)',
      'Wbudowany stroik i przestrojenie ±12 półtonów',
      'Deep Edit: 20 dodatkowych gałek efektów'
    ],
    stats: [['2', 'Kanały'], ['6', 'Kolumn IR'], ['10', 'Presetów'], ['31', 'Gałek']],
    folder: 'Claude_wtyczka',
    layout: 'rig',
    theme: { titleFont: 'frost', title: 'DSBM', subtitle: 'Guitar Rig', deco: 'forest' },
    presetStyle: 'list',
    presetLabel: 'Preset',
    channelSwitch: { id: 'channel', options: ['Pale Hollow', 'Bleak Rot'], tip: TIP.channel },
    groups: [
      { title: 'Amp', knobs: [
        k10('gain', 'Gain', 6), k10('sustain', 'Sustain', 4), k10('bass', 'Bass', 5), k10('mid', 'Middle', 5), k10('treble', 'Treble', 5)
      ] },
      { title: 'Effects', knobs: [
        { id: 'chorusMix', label: 'Chorus', min: 0, max: 100, def: 35, fmt: 'pct', tip: TIP.chorusMix },
        { id: 'delayMix', label: 'Delay', min: 0, max: 100, def: 15, fmt: 'pct', tip: TIP.delayMix },
        { id: 'reverbMix', label: 'Reverb', min: 0, max: 100, def: 20, fmt: 'pct', tip: TIP.reverbMix }
      ] }
    ],
    selects: [{ id: 'cab', label: 'Cabinet', options: DSBM_CABS, tip: TIP.cabModel }],
    switches: [
      { id: 'tunerOn', label: 'Tuner', tip: TIP.tuner },
      { id: 'pitchOn', label: 'Pitch', tip: TIP.pitchOn },
      { id: 'gateOn', label: 'Gate', tip: TIP.gate },
      { id: 'chorusOn', label: 'Chorus', tip: TIP.chorus },
      { id: 'delayOn', label: 'Delay', tip: TIP.delay },
      { id: 'reverbOn', label: 'Reverb', tip: TIP.reverb },
      { id: 'limiterOn', label: 'Limiter', tip: TIP.limiter }
    ],
    chain: [['Input'], ['Tuner', 'tunerOn'], ['Pitch', 'pitchOn'], ['Gate', 'gateOn'], ['Amp'], ['Cab'], ['Chorus', 'chorusOn'],
      ['Delay', 'delayOn'], ['Reverb', 'reverbOn'], ['Volume'], ['Limiter', 'limiterOn']],
    //   ch gain sus  bass mid  treb cab cho dly rev choMix dlyMix revMix
    presets: [
      dsbmPreset(1, 'Depressive Wall', 'Najcięższa ściana', [1, 8.2, 4.5, 6.6, 4.0, 2.8, 0, 0, 1, 1, 25, 16, 30]),
      dsbmPreset(2, 'Pinch & Tap Rhythm', 'Rytm z flażoletami', [1, 7.8, 6.0, 5.0, 6.0, 5.4, 0, 0, 0, 1, 20, 10, 20]),
      dsbmPreset(3, 'DSBM Rhythm', 'Klasyczny rytm', [1, 7.0, 3.5, 5.6, 4.4, 5.0, 2, 0, 0, 1, 25, 10, 18]),
      dsbmPreset(4, 'Pinch & Tap Lead', 'Solo, tapping', [1, 8.4, 7.5, 4.0, 6.8, 5.6, 1, 0, 1, 1, 20, 24, 26]),
      dsbmPreset(5, 'DSBM Lead', 'Śpiewające solo', [1, 7.6, 5.0, 4.4, 6.6, 4.4, 0, 0, 1, 1, 25, 30, 32]),
      dsbmPreset(6, 'Winter Frost', 'Zimny przester', [1, 6.6, 4.0, 3.6, 5.0, 6.6, 1, 1, 1, 1, 42, 22, 38]),
      dsbmPreset(7, 'Murky Clean', 'Mętny czysty', [0, 4.5, 3.0, 6.2, 5.2, 2.8, 4, 1, 1, 1, 30, 14, 34]),
      dsbmPreset(8, 'Melancholic Clean', 'Melancholijny czysty', [0, 3.5, 4.0, 5.0, 4.4, 6.0, 3, 1, 1, 1, 45, 28, 40]),
      dsbmPreset(9, 'Distant Clean Delay', 'Odległe echo', [0, 3.0, 4.5, 4.8, 4.6, 5.6, 3, 1, 1, 1, 30, 38, 45]),
      dsbmPreset(10, 'Glass Clean', 'Szklisty czysty', [0, 2.5, 5.0, 4.2, 4.0, 7.0, 3, 1, 0, 1, 50, 15, 42])
    ],
    coverPreset: 0
  };

  /* =====================================================================
     5. GRAVESHIFT  (folder: wtyczka_pitch / GraveShift)
     ===================================================================== */
  const graveshift = {
    id: 'graveshift',
    name: 'GraveShift',
    short: 'GraveShift',
    categories: ['narzedzia', 'bas', 'gitara'],
    genre: 'Pitch Shifter',
    inspiration: 'Niskie stroje doom i death metalu',
    forWho: 'Dla gitarzystów i basistów, którzy chcą zmienić strój bez przestrajania.',
    points: [
      'Do 12 półtonów w dół lub w górę',
      'Tempo bez zmian, atak kostki zachowany',
      'Mix 50% = efekt oktawera'
    ],
    stats: [['±12', 'Półtonów'], ['2', 'Gałki'], ['23 ms', 'Latencji'], ['0 st', 'Bit-exact']],
    folder: 'wtyczka_pitch',
    layout: 'pitch',
    theme: { titleFont: 'grave', title: 'GraveShift', subtitle: 'Octave  Pitch  Shifter', deco: 'damask' },
    knobs: [
      { id: 'pitch', label: 'Pitch', min: -12, max: 12, def: 0, step: 1, fmt: 'st', bipolar: true, tip: TIP.pitch },
      { id: 'mix', label: 'Mix', min: 0, max: 100, def: 100, fmt: 'pct', tip: TIP.mix }
    ],
    quick: [
      { label: 'Drop D', pitch: -2 },
      { label: 'B Standard', pitch: -5 },
      { label: 'Oktawa w dół', pitch: -12 },
      { label: 'Oktawer', pitch: -12, mix: 50 },
      { label: 'Oktawa w górę', pitch: 12 },
      { label: 'Reset', pitch: 0, mix: 100 }
    ],
    colors: { accent: '#a57aff', bg: '#09080c', panel: '#15111b', metal: '#c9c4d6' },
    presets: []
  };

  window.JD_PLUGINS = [ton, death, corpse, dsbm, graveshift];

  window.JD_FILTERS = [
    { id: 'all', label: 'Wszystkie' },
    { id: 'gitara', label: 'Gitara' },
    { id: 'bas', label: 'Bas' },
    { id: 'narzedzia', label: 'Narzędzia' }
  ];
})();
