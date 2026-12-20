/* JD Plugins – dane wtyczek. Tu zmieniasz teksty i zdjęcia.
   Zdjęcia (assets/shots/*.webp) to prawdziwe okna wtyczek zapisane do PNG przez ich własne
   programy testowe (ten sam kod edytora, który widać w FL Studio). Pusta lista `shots`
   oznacza, że w folderze wtyczki nie ma żadnego zrzutu – strona pokaże wtedy komunikat.
   Trzeci element 'app' = zrzut działającego programu wtyczki (wersja Standalone). */

window.JD_PLUGINS = [
  {
    id: 'ton',
    name: 'TON Studio Suite',
    genre: 'Gothic Doom',
    categories: ['gitara'],
    folder: 'wtyczka_T0N',
    inspiration: 'Type O Negative · Gothic doom metal',
    forWho: 'Dla gitarzystów grających mroczny, ciężki gothic doom.',
    points: [
      'Cały sprzęt gitarowy w jednej wtyczce',
      '7 banków brzmień, każdy w wersji Rhythm i Lead',
      'Kolory interfejsu zmieniają się z bankiem'
    ],
    stats: [
      ['5', 'Wzmacniaczy', 'Modele wzmacniaczy do wyboru'],
      ['5', 'Kolumn', 'Wirtualne kolumny głośnikowe'],
      ['14', 'Presetów', '7 banków × Rhythm i Lead']
    ],
    shots: [
      ['ton-1', 'Bank C · Crimson Kisses'],
      ['ton-2', 'Bank A · Slow & Heavy'],
      ['ton-3', 'Bank D · Autumn Rust (Lead)'],
      ['ton-4', 'Bank F · Green Decay']
    ]
  },
  {
    id: 'death',
    name: 'Death Studio Suite',
    genre: 'Death Metal',
    categories: ['gitara'],
    folder: 'wtyczka_death_public',
    inspiration: 'Death · Klasyczny i techniczny death metal',
    forWho: 'Dla gitarzystów grających klasyczny i techniczny death metal.',
    points: [
      '7 presetów = 7 epok brzmienia zespołu',
      'Shred Boost do solówek i legato',
      'Własne kolumny IR (Load IR)'
    ],
    stats: [
      ['7', 'Wzmacniaczy', 'Osobny model dla każdej epoki'],
      ['7', 'Kolumn', 'Wbudowane kolumny 4x12'],
      ['7', 'Presetów', 'Jeden na każdą erę']
    ],
    shots: [
      ['death-1', 'Preset 3 · False Healer'],
      ['death-2', 'Preset 1 · Primal Gore'],
      ['death-3', 'Preset 5 · Mind Patterns'],
      ['death-4', 'Preset 7 · Enduring Flame']
    ]
  },
  {
    id: 'corpse',
    name: 'Corpse Studio Suite',
    genre: 'Brutal Death Metal',
    categories: ['gitara'],
    folder: 'wtyczka_corpse_public',
    inspiration: 'Cannibal Corpse · Brutalny death metal z Florydy',
    forWho: 'Dla gitarzystów grających brutalny, nisko strojony death metal.',
    points: [
      '16 presetów, każdy w wersji Rhythm i Lead',
      'Dwa wzmacniacze naraz, jak na płytach',
      'Dopasowanie do stroju (aż do F) i przetwornika'
    ],
    stats: [
      ['9', 'Wzmacniaczy', 'Można grać na dwóch naraz (A/B)'],
      ['32', 'Programy', '16 presetów × Rhythm i Lead'],
      ['12', 'Strojów', 'Od E Standard do Drop F']
    ],
    shots: [
      ['corpse-1', 'Preset 01 · Reanimated Feast'],
      ['corpse-2', 'Preset 05 · Abhorrent'],
      ['corpse-3', 'Preset 10 · Deathblow'],
      ['corpse-4', 'Preset 14 · Crimson into Black']
    ]
  },
  {
    id: 'dsbm',
    name: 'DSBM Guitar Rig',
    genre: 'Black Metal',
    categories: ['gitara'],
    folder: 'Claude_wtyczka',
    inspiration: 'DSBM · Depresyjny, atmosferyczny black metal',
    forWho: 'Dla gitarzystów grających zimny, melancholijny black metal.',
    points: [
      'Dwa kanały: Pale Hollow (czysty) i Bleak Rot (przester)',
      'Wbudowany stroik i przestrojenie ±12 półtonów',
      'Deep Edit: 20 dodatkowych gałek efektów'
    ],
    stats: [
      ['2', 'Kanały', 'Czysty i przesterowany'],
      ['6', 'Kolumn IR', 'Plus wczytywanie własnych'],
      ['10', 'Presetów', 'Od najcięższego do czystego']
    ],
    shots: [
      ['dsbm-1', 'Preset 1 · Depressive Wall'],
      ['dsbm-2', 'Deep Edit · Delay']
    ]
  },
  {
    id: 'graveshift',
    name: 'GraveShift',
    genre: 'Pitch Shifter',
    categories: ['narzedzia', 'bas', 'gitara'],
    folder: 'wtyczka_pitch',
    inspiration: 'Niskie stroje doom i death metalu',
    forWho: 'Dla gitarzystów i basistów, którzy chcą zmienić strój bez przestrajania.',
    points: [
      'Do 12 półtonów w dół lub w górę',
      'Tempo bez zmian, atak kostki zachowany',
      'Mix 50% = efekt oktawera'
    ],
    stats: [
      ['±12', 'Półtonów', 'Pełna oktawa w dół i w górę'],
      ['2', 'Gałki', 'Pitch i Mix'],
      ['23 ms', 'Opóźnienia', 'FL Studio kompensuje je samo']
    ],
    shots: [
      ['graveshift-1', 'Okno wtyczki · Pitch 0 st, Mix 100%', 'app']
    ]
  }
];

window.JD_FILTERS = [
  { id: 'all', label: 'Wszystkie', tip: 'Pokaż wszystkie wtyczki' },
  { id: 'gitara', label: 'Gitara', tip: 'Do gitary elektrycznej' },
  { id: 'bas', label: 'Bas', tip: 'Działa też z gitarą basową' },
  { id: 'narzedzia', label: 'Narzędzia', tip: 'Narzędzia studyjne, nie wzmacniacze' }
];
