// Storyboard Phase 6 "Ujangkeju tukang pinjol" - satu sumber kebenaran shot.
// PLACEHOLDER TIMING: durasi shot dan kata subtitle di bawah ini ESTIMASI
// dari jumlah kata (2.37 kata/detik, pola Kira). BUKAN timing final.
// Setelah VO Kira masuk: ukur Whisper per proyek, lalu ganti
// PLACEHOLDER_WORDS dan startFrame/endFrame tiap shot dengan hasil ukur.
// Jangan render final memakai angka placeholder ini.
import type {
  CharacterId, Pose, Expression, CharacterView, ScreenId, TimeOfDay,
} from "../../../assets/v2/index";

export type EnvId = "kamar" | "warung" | "kafe" | "teras" | "dapur";
export type PropKind =
  | "hp" | "sepatu" | "kopiMahal" | "gelasKopi" | "kalender" | "menuKafe"
  | "kuitansi" | "dompet" | "uang" | "motor" | "bekasParkir" | "sumur"
  | "lubang" | "pohon" | "pisang" | "rumput" | "lampuGantung";

export interface CharSlot {
  id: CharacterId; pose: Pose; expr: Expression;
  /** view baju KDM: front = Siliwangi emas, back = KDM oranye besar */
  view?: CharacterView;
  pos: [number, number, number]; height?: number;
  brandedShoes?: boolean; orangeCase?: boolean;
  /** gerak karakter selama shot: geser x dari-ke (meter) */
  moveX?: [number, number];
}
export interface PropSlot {
  kind: PropKind; pos: [number, number, number];
  scale?: number; rotY?: number; screen?: ScreenId; orangeCase?: boolean;
  n?: number; moveX?: [number, number]; vibrate?: boolean; flutter?: boolean;
}
export interface Shot {
  id: string;
  /** potongan narasi terkunci untuk shot ini */
  text: string;
  env: EnvId; tod: TimeOfDay;
  chars: CharSlot[]; props: PropSlot[];
  /** kamera glide: posisi dan titik lihat awal ke akhir, potong keras antar shot */
  camFrom: [number, number, number]; camTo: [number, number, number];
  lookFrom: [number, number, number]; lookTo: [number, number, number];
  /** min 3 gerakan lingkungan bertujuan, jalan dari detik pertama */
  envMotion: string[];
  sfx: string; music: string;
  note?: string;
}

const U = (pose: Pose, expr: Expression, pos: [number, number, number],
  extra: Partial<CharSlot> = {}): CharSlot =>
  ({ id: "ujangkeju", pose, expr, view: "front", pos, height: 1.72, ...extra });

// Posisi aman per set (dari preview Phase 4, karakter di depan meja/dinding):
// kamar lantai y=0.86 billboard, warung z=1.45 depan meja, teras lantai
// porch y=1.08, dapur ibu di pintu kiri.
export const SHOTS: Shot[] = [
  { id: "P01", text: "Kalian pernah ketemu orang yang gajinya belum turun, tapi tagihannya sudah antre duluan?",
    env: "kamar", tod: "pagi",
    chars: [U("phoneStare", "kaget", [0.15, 0.86, -0.55])],
    props: [{ kind: "hp", screen: "notifTagihan", pos: [1.15, 0.95, 0.4], scale: 1.6, vibrate: true },
            { kind: "kuitansi", n: 9, pos: [-1.5, 0.62, -0.9], scale: 1.2 }],
    camFrom: [2.2, 2.2, 5.6], camTo: [1.55, 1.95, 4.7],
    lookFrom: [-0.1, 1.25, -1.0], lookTo: [0.1, 1.2, -0.8],
    envMotion: ["partikel debu di cahaya jendela", "kipas angin berputar", "HP bergetar di kasur", "tirai bergoyang"],
    sfx: "dering notifikasi bertumpuk 3x di kata tagihannya", music: "bed komedi ringan masuk pelan",
    note: "Hook. Label KAMPUNG, JAWA BARAT tampil 4-5 detik pertama saja." },
  { id: "P02", text: "Namanya Ujangkeju.",
    env: "kamar", tod: "pagi",
    chars: [U("boast", "pede", [0, 0.86, -0.4])], props: [],
    camFrom: [0.9, 1.8, 4.2], camTo: [0.35, 1.65, 3.3],
    lookFrom: [0, 1.25, -0.6], lookTo: [0, 1.2, -0.5],
    envMotion: ["debu jendela melayang", "kipas berputar", "cahaya pagi berkedip halus"],
    sfx: "pop kecil saat nama disebut", music: "bed naik sedikit",
    note: "Close medium, Siliwangi emas di dada harus terbaca. View front." },
  { id: "P03", text: "Kerja serabutan, penghasilan pas-pasan, tapi gaya hidupnya kayak direktur.",
    env: "teras", tod: "siang",
    chars: [U("walk", "pede", [-0.9, 1.08, -1.05], { view: "side", moveX: [-0.9, 0.55] }),
            { id: "tetangga", pose: "stand", expr: "netral", pos: [2.75, 0.8, 3.7], height: 1.6 }],
    props: [{ kind: "rumput", n: 9, pos: [-1.8, 0, 1.6] }],
    camFrom: [2.9, 2.4, 7.8], camTo: [2.3, 2.2, 6.9],
    lookFrom: [-0.5, 1.5, -1.4], lookTo: [0.1, 1.45, -1.3],
    envMotion: ["daun pisang bergoyang", "awan berjalan", "partikel debu jalan", "tetangga menoleh"],
    sfx: "langkah kaki santai, burung kampung jauh", music: "bed percaya diri",
    note: "Jalan gaya direktur, view side supaya detail lengan baju terlihat." },
  { id: "P04", text: "HP baru? Pinjol.",
    env: "kamar", tod: "siang",
    chars: [U("selfie", "pede", [-0.62, 0.86, -0.35])],
    props: [{ kind: "hp", screen: "apps", pos: [0.75, 1.15, 0.7], scale: 2.2, flutter: true }],
    camFrom: [1.4, 1.9, 4.6], camTo: [0.9, 1.75, 3.8],
    lookFrom: [0, 1.25, -0.4], lookTo: [0.35, 1.2, 0],
    envMotion: ["kilau layar HP", "debu jendela", "kipas berputar"],
    sfx: "ding aplikasi di kata Pinjol", music: "bed tetap, aksen pluck" },
  { id: "P05", text: "Sepatu branded? Pinjol.",
    env: "teras", tod: "siang",
    chars: [U("walk", "pede", [-0.7, 1.08, -1.05], { view: "side", brandedShoes: true, moveX: [-0.7, 0.7] })],
    props: [{ kind: "sepatu", pos: [0.95, 0.03, 1.7], scale: 1.6, rotY: -0.4 }],
    camFrom: [2.4, 1.7, 6.8], camTo: [1.9, 1.5, 5.9],
    lookFrom: [-0.4, 1.1, -1.0], lookTo: [0.3, 1.0, -0.6],
    envMotion: ["rumput bergoyang", "awan berjalan", "debu jalan naik tiap langkah"],
    sfx: "squeak sepatu baru, ding di kata Pinjol", music: "aksen pluck kedua",
    note: "Sepatu branded mulai shot ini untuk luar rumah." },
  { id: "P06", text: "Nongkrong di kafe? Pinjol juga.",
    env: "kafe", tod: "siang",
    chars: [U("selfie", "pede", [-0.05, 0.86, 1.15], { brandedShoes: true })],
    props: [{ kind: "kopiMahal", pos: [0.8, 0.92, 0.95], scale: 1.25 },
            { kind: "menuKafe", pos: [1.45, 0, -0.25], scale: 0.85, rotY: -0.25 }],
    camFrom: [1.7, 1.98, 5.9], camTo: [1.35, 1.88, 5.1],
    lookFrom: [0.1, 1.18, 0.55], lookTo: [0.15, 1.14, 0.65],
    envMotion: ["uap kopi naik", "lampu gantung bergoyang", "partikel cahaya kafe"],
    sfx: "bunyi cangkir, kamera selfie, ding ketiga", music: "bed jazzy ringan sebentar" },
  { id: "P07", text: "Pokoknya selama aplikasi masih mau ngasih, hidup terasa aman.",
    env: "kamar", tod: "siang",
    chars: [U("sitPhone", "senyum", [-0.6, 0.98, -0.65])],
    props: [{ kind: "hp", screen: "apps", pos: [0.85, 1.0, 0.5], scale: 1.9 }],
    camFrom: [1.8, 2.0, 5.0], camTo: [1.35, 1.85, 4.2],
    lookFrom: [-0.2, 1.15, -0.8], lookTo: [0.1, 1.1, -0.5],
    envMotion: ["kipas berputar", "debu jendela", "selimut naik turun napas"],
    sfx: "napas lega, ding lembut", music: "bed menghangat, rasa aman palsu" },
  { id: "P08", text: "Awalnya cuma pinjam lima ratus ribu, katanya buat kebutuhan mendesak.",
    env: "kamar", tod: "siang",
    chars: [],
    props: [{ kind: "hp", screen: "formDisetujui", pos: [0, 1.05, 1.15], scale: 3.1 }],
    camFrom: [0.55, 1.5, 4.4], camTo: [0.25, 1.35, 3.6],
    lookFrom: [0, 1.1, 0.6], lookTo: [0, 1.05, 0.8],
    envMotion: ["layar HP berdenyut cahaya", "debu melayang di latar", "kipas jauh berputar"],
    sfx: "ketik form, cap DISETUJUI, transfer masuk", music: "bed menahan, satu nada naik",
    note: "Makro layar. Nominal hanya dari narasi: 500.000." },
  { id: "P09", text: "Padahal mendesaknya cuma pengen ganti casing HP.",
    env: "kamar", tod: "siang",
    chars: [U("boast", "pede", [-0.85, 0.86, -0.5], { orangeCase: true })],
    props: [{ kind: "hp", screen: "apps", orangeCase: true, pos: [0.8, 1.1, 0.6], scale: 2.0, flutter: true }],
    camFrom: [1.5, 1.95, 4.7], camTo: [1.0, 1.8, 3.9],
    lookFrom: [0, 1.25, -0.4], lookTo: [0.3, 1.2, -0.1],
    envMotion: ["kilau casing oranye", "debu jendela", "kipas berputar"],
    sfx: "klik casing terpasang, pop bangga", music: "aksen komedi pendek",
    note: "Casing oranye mulai shot ini dan seterusnya." },
  { id: "P10", text: "Bulan depan pinjam lagi satu juta, buat nutup yang kemarin.",
    env: "kamar", tod: "siang",
    chars: [U("phoneStare", "netral", [-1.0, 0.86, -0.55], { orangeCase: true })],
    props: [{ kind: "hp", screen: "jatuhTempo1jt", orangeCase: true, pos: [0.8, 1.05, 0.6], scale: 2.1 }],
    camFrom: [1.6, 1.95, 4.8], camTo: [1.1, 1.8, 4.0],
    lookFrom: [0, 1.2, -0.4], lookTo: [0.3, 1.15, -0.1],
    envMotion: ["notifikasi layar berkedip", "debu jendela", "jam dinding berdetak visual"],
    sfx: "ding jatuh tempo, ding pinjaman baru", music: "bed mulai gelisah, tempo sama" },
  { id: "P11", text: "Bulan depannya lagi pinjam dua juta, buat nutup yang satu juta.",
    env: "kamar", tod: "senja",
    chars: [U("panicPhone", "panik", [-1.0, 0.86, -0.55], { orangeCase: true })],
    props: [{ kind: "hp", screen: "jatuhTempo2jt", orangeCase: true, pos: [0.8, 1.05, 0.6], scale: 2.1, vibrate: true },
            { kind: "kuitansi", n: 12, pos: [1.75, 0.55, -0.7], scale: 1.3 }],
    camFrom: [1.7, 2.0, 4.9], camTo: [1.15, 1.85, 4.1],
    lookFrom: [0, 1.2, -0.4], lookTo: [0.3, 1.15, -0.1],
    envMotion: ["HP bergetar", "kuitansi bergetar di meja", "cahaya senja bergeser"],
    sfx: "dering pendek, kertas berdesir", music: "nada rendah masuk" },
  { id: "P12", text: "Begitu terus, gali lubang tutup lubang, sampai lubangnya lebih dalam dari sumur tetangga.",
    env: "teras", tod: "siang",
    chars: [U("dig", "netral", [-0.35, 0.86, 0.9], { view: "side", brandedShoes: true })],
    props: [{ kind: "lubang", pos: [0.55, 0, 1.15], scale: 1.15 },
            { kind: "sumur", pos: [2.35, 0, 2.9], scale: 0.95 }],
    camFrom: [2.7, 2.5, 7.4], camTo: [2.2, 2.25, 6.5],
    lookFrom: [0.1, 1.0, 0.6], lookTo: [0.35, 0.9, 0.9],
    envMotion: ["tanah beterbangan tiap ayunan sekop", "daun pisang bergoyang", "awan berjalan", "debu jalan"],
    sfx: "sekop menggali ritmis, tanah jatuh", music: "bed perkusi tanah mengikuti galian",
    note: "Metafora visual gali lubang. Sumur tetangga di latar kanan." },
  { id: "P13", text: "Yang lucu, dia hafal semua tanggal jatuh tempo, tapi lupa tanggal gajian sendiri.",
    env: "kamar", tod: "pagi",
    chars: [U("pointUp", "pede", [-0.9, 0.86, -0.45], { orangeCase: true })],
    props: [{ kind: "kalender", pos: [0.8, 1.75, -1.15], scale: 1.25 }],
    camFrom: [1.7, 2.05, 5.0], camTo: [1.25, 1.9, 4.2],
    lookFrom: [0.1, 1.35, -0.7], lookTo: [0.35, 1.3, -0.6],
    envMotion: ["halaman kalender bergetar", "debu jendela", "kipas berputar"],
    sfx: "tap kalender dua kali, bunyi tanya kosong di kata gajian", music: "aksen komedi kering" },
  { id: "P14", text: "Setiap hari HP-nya bunyi.",
    env: "kamar", tod: "pagi",
    chars: [U("phoneStare", "kaget", [-0.95, 0.86, -0.55], { orangeCase: true })],
    props: [{ kind: "hp", screen: "panggilan", orangeCase: true, pos: [0.75, 0.8, 0.55], scale: 1.9, vibrate: true }],
    camFrom: [1.5, 1.9, 4.6], camTo: [1.05, 1.75, 3.9],
    lookFrom: [0, 1.15, -0.4], lookTo: [0.25, 1.05, -0.1],
    envMotion: ["HP bergetar di kasur", "gelombang dering visual", "debu jendela"],
    sfx: "dering panggilan masuk keras", music: "bed berhenti sesaat di dering" },
  { id: "P15", text: "Bukan dari pacar, bukan dari bos, tapi dari nomor tidak dikenal",
    env: "kamar", tod: "pagi", chars: [],
    props: [{ kind: "hp", screen: "notifTagihan", orangeCase: true, pos: [0, 1.05, 1.15], scale: 3.1, vibrate: true }],
    camFrom: [0.5, 1.45, 4.3], camTo: [0.2, 1.32, 3.55],
    lookFrom: [0, 1.1, 0.6], lookTo: [0, 1.05, 0.8],
    envMotion: ["notifikasi bertumpuk muncul", "layar berdenyut", "debu latar melayang"],
    sfx: "notifikasi beruntun makin rapat", music: "bed tipis tegang",
    note: "Makro notifikasi nomor tidak dikenal, tanpa brand/logo/URL." },
  { id: "P16", text: "yang nagih dengan sopan tapi menakutkan.",
    env: "kamar", tod: "pagi",
    chars: [U("panicPhone", "panik", [0, 0.86, -0.45], { orangeCase: true })], props: [],
    camFrom: [0.8, 1.8, 4.1], camTo: [0.3, 1.62, 3.25],
    lookFrom: [0, 1.25, -0.6], lookTo: [0, 1.2, -0.5],
    envMotion: ["keringat menetes visual", "kipas berputar", "cahaya jendela berkedip"],
    sfx: "suara penagih samar sopan, detak jantung pelan", music: "nada tegang ditahan" },
  { id: "P17", text: "Teman-temannya mulai menjauh, karena setiap ketemu ujung-ujungnya minjam seratus ribu.",
    env: "warung", tod: "siang",
    chars: [U("beg", "senyum", [-0.5, 0.86, 1.95], { brandedShoes: true }),
            { id: "teman1", pose: "leave", expr: "kesal", view: "side", pos: [0.75, 0.83, 1.9], height: 1.66, moveX: [1.05, 2.15] },
            { id: "teman2", pose: "shrug", expr: "netral", pos: [0.1, 0.83, 1.85], height: 1.64 }],
    props: [{ kind: "gelasKopi", pos: [-0.35, 0.92, 1.95], scale: 1.1 }],
    camFrom: [1.9, 2.1, 6.3], camTo: [1.5, 1.95, 5.5],
    lookFrom: [-0.2, 1.2, 0.6], lookTo: [0.1, 1.15, 0.8],
    envMotion: ["uap gelas kopi", "lampu gantung bergoyang", "daun luar warung bergerak", "teman berjalan pergi"],
    sfx: "kursi bergeser, langkah menjauh", music: "bed canggung, satu nada turun" },
  { id: "P18", text: "Di warung kopi dia masih bisa ceramah soal investasi dan masa depan.",
    env: "warung", tod: "siang",
    chars: [U("ceramah", "pede", [-0.5, 0.86, 1.95], { brandedShoes: true }),
            { id: "teman2", pose: "shrug", expr: "netral", pos: [0.8, 0.83, 1.9], height: 1.64 }],
    props: [{ kind: "gelasKopi", pos: [0.15, 0.92, 1.95], scale: 1.1 }],
    camFrom: [1.75, 2.05, 6.1], camTo: [1.35, 1.92, 5.3],
    lookFrom: [-0.25, 1.25, 0.6], lookTo: [-0.1, 1.2, 0.7],
    envMotion: ["tangan menggambar grafik di udara", "uap kopi", "lampu gantung bergoyang"],
    sfx: "grafik naik imajiner, tepuk meja pelan", music: "bed ceramah percaya diri" },
  { id: "P19", text: "Katanya, orang pintar itu memanfaatkan uang orang lain.",
    env: "warung", tod: "siang",
    chars: [U("pointUp", "pede", [-0.5, 0.86, 1.95], { brandedShoes: true }),
            { id: "teman1", pose: "shrug", expr: "kesal", pos: [0.78, 0.83, 1.9], height: 1.66 }],
    props: [],
    camFrom: [1.5, 1.95, 5.6], camTo: [1.05, 1.82, 4.85],
    lookFrom: [-0.2, 1.25, 0.7], lookTo: [-0.05, 1.2, 0.8],
    envMotion: ["uap kopi latar", "lampu bergoyang", "partikel debu warung"],
    sfx: "pop di kata pintar", music: "aksen pede" },
  { id: "P20", text: "Padahal yang dimanfaatkan itu dirinya sendiri, sama bunga yang jalan terus tiap hari.",
    env: "warung", tod: "senja",
    chars: [U("phoneStare", "netral", [-0.5, 0.86, 1.95], { orangeCase: true, brandedShoes: true })],
    props: [{ kind: "hp", screen: "jatuhTempo2jt", orangeCase: true, pos: [0.05, 1.08, 2.15], scale: 1.55, rotY: -0.15, vibrate: true }],
    camFrom: [1.25, 2.0, 6.3], camTo: [0.9, 1.9, 5.6],
    lookFrom: [-0.25, 1.2, 1.55], lookTo: [-0.05, 1.16, 1.65],
    envMotion: ["angka cicilan layar berkedip naik", "lampu warung menyala", "uap kopi"],
    sfx: "detik jam, angka naik beruntun", music: "bed gelisah naik perlahan" },
  { id: "P21", text: "Dia bilang pinjol itu solusi.",
    env: "warung", tod: "senja",
    chars: [U("boast", "pede", [-0.5, 0.86, 1.95], { brandedShoes: true }),
            { id: "teman2", pose: "shrug", expr: "kesal", pos: [0.8, 0.83, 1.9], height: 1.64 }],
    props: [],
    camFrom: [1.45, 1.95, 5.5], camTo: [1.0, 1.82, 4.8],
    lookFrom: [-0.1, 1.25, 0.8], lookTo: [0.05, 1.2, 0.9],
    envMotion: ["lampu bergoyang", "uap kopi", "debu senja melayang"],
    sfx: "tepuk dada pelan", music: "aksen yakin, lalu hening pendek" },
  { id: "P22", text: "Solusi apa, masalahnya nambah terus.",
    env: "warung", tod: "senja",
    chars: [U("shrug", "netral", [-0.68, 0.86, 1.95], { brandedShoes: true }),
            { id: "teman1", pose: "shrug", expr: "kesal", pos: [0.12, 0.83, 1.72], height: 1.66 }],
    props: [{ kind: "kuitansi", n: 14, pos: [-0.22, 0.92, 2.15], scale: 0.9 }],
    camFrom: [1.35, 1.98, 6.2], camTo: [1.0, 1.88, 5.5],
    lookFrom: [-0.1, 1.2, 1.5], lookTo: [0.0, 1.16, 1.6],
    envMotion: ["kuitansi bertambah dan bergetar", "lampu bergoyang", "kepala teman geleng"],
    sfx: "kertas kuitansi menumpuk, dengus teman", music: "nada turun sarkas" },
  { id: "P23", text: "Ibunya sampai malu, karena penagih datang ke rumah nanya-nanya ke tetangga.",
    env: "dapur", tod: "siang",
    chars: [{ id: "ibu", pose: "coverFace", expr: "malu", pos: [0.05, 0.84, -0.4], height: 1.68 },
            U("sitSad", "sedih", [0.82, 0.8, 0.45], { orangeCase: true })],
    props: [{ kind: "kuitansi", n: 8, pos: [0.0, 0.95, 0.8], scale: 0.9 }],
    camFrom: [2.05, 2.05, 6.1], camTo: [1.7, 1.92, 5.35],
    lookFrom: [0.3, 1.25, 0.0], lookTo: [0.42, 1.2, 0.2],
    envMotion: ["uap panci dapur", "tirai jendela bergoyang", "partikel cahaya dapur"],
    sfx: "bisik tetangga jauh, pintu berderit", music: "bed meredup, malu",
    note: "Penagih dan tetangga di luar frame dapur jadi sumber suara; shot teras P24 yang menampilkan bekas parkir. Bila stills QA minta penagih terlihat, tambah slot teras terpisah." },
  { id: "P24", text: "Motor satu-satunya dijual buat bayar cicilan,",
    env: "teras", tod: "siang",
    chars: [U("stand", "sedih", [-0.55, 1.08, -0.15], { view: "back", brandedShoes: true, orangeCase: true })],
    props: [{ kind: "motor", pos: [0.55, 0, 0.95], scale: 1.1, rotY: 0.35, moveX: [0.55, 1.8] },
            { kind: "bekasParkir", pos: [0.55, 0.01, 0.95], scale: 1.05 },
            { kind: "kuitansi", n: 6, pos: [-0.1, 0.35, 0.55], scale: 0.9 }],
    camFrom: [2.15, 2.1, 6.7], camTo: [1.8, 1.95, 5.9],
    lookFrom: [-0.05, 1.2, 0.1], lookTo: [0.2, 1.08, 0.3],
    envMotion: ["motor bergeser pergi", "daun pisang bergoyang", "debu jalan tertinggal"],
    sfx: "mesin motor menjauh", music: "bed kehilangan, nada panjang",
    note: "View back: KDM oranye besar terbaca saat menatap motor pergi. Motor hilang setelah shot ini." },
  { id: "P25", text: "sekarang dia jalan kaki tapi tetap posting foto kopi mahal.",
    env: "teras", tod: "siang",
    chars: [U("postCoffee", "pede", [-0.85, 1.08, -1.05], { view: "side", brandedShoes: true, orangeCase: true, moveX: [-0.85, 0.6] })],
    props: [{ kind: "kopiMahal", pos: [1.45, 0.55, 1.2], scale: 1.2 }],
    camFrom: [2.6, 2.3, 7.3], camTo: [2.15, 2.1, 6.4],
    lookFrom: [-0.4, 1.45, -1.2], lookTo: [0.2, 1.4, -1.0],
    envMotion: ["langkah kaki di jalan", "uap kopi", "awan berjalan", "rumput bergoyang"],
    sfx: "langkah kaki, kamera posting, ding like", music: "bed pede lagi, ironis" },
  { id: "P26", text: "Katanya, yang penting gaya dulu, urusan bayar belakangan.",
    env: "teras", tod: "senja",
    chars: [U("boast", "pede", [0, 1.08, -1.05], { brandedShoes: true, orangeCase: true })],
    props: [{ kind: "sepatu", pos: [1.3, 0.02, 1.35], scale: 1.35, rotY: -0.4 }],
    camFrom: [1.9, 2.15, 6.4], camTo: [1.4, 1.98, 5.5],
    lookFrom: [0, 1.5, -1.2], lookTo: [0.1, 1.45, -1.0],
    envMotion: ["angin senja di daun", "partikel emas senja", "awan bergerak"],
    sfx: "pop gaya, koin jatuh jauh", music: "aksen sarkas, jeda sebelum twist" },
  { id: "P27", text: "Sampai suatu hari, semua aplikasinya menolak.",
    env: "kamar", tod: "malam", chars: [],
    props: [{ kind: "hp", screen: "limitDitolak", orangeCase: true, pos: [0, 1.05, 1.15], scale: 3.1 }],
    camFrom: [0.5, 1.45, 4.3], camTo: [0.2, 1.32, 3.55],
    lookFrom: [0, 1.1, 0.6], lookTo: [0, 1.05, 0.8],
    envMotion: ["layar merah berdenyut sekali", "debu malam melayang", "lampu kamar berkedip halus"],
    sfx: "bunyi ditolak, musik berhenti mendadak", music: "hening setengah detik, twist",
    note: "Makro layar ditolak. Payoff melambat mulai sini." },
  { id: "P28", text: "Limit habis, skor kredit hancur, nomornya masuk daftar hitam.",
    env: "kamar", tod: "malam",
    chars: [U("panicPhone", "panik", [-1.0, 0.86, -0.55], { orangeCase: true })],
    props: [{ kind: "hp", screen: "limitDitolak", orangeCase: true, pos: [0.8, 1.05, 0.6], scale: 2.1 },
            { kind: "dompet", pos: [1.7, 0.55, -0.6], scale: 1.3, rotY: -0.4 }],
    camFrom: [1.65, 1.98, 4.85], camTo: [1.2, 1.85, 4.15],
    lookFrom: [0, 1.2, -0.4], lookTo: [0.3, 1.15, -0.1],
    envMotion: ["layar berkedip tiga tahap", "dompet kosong terbuka", "debu malam"],
    sfx: "tiga bunyi gagal berurutan", music: "nada rendah pelan" },
  { id: "P29", text: "Dia duduk di teras, menatap HP yang sekarang sepi.",
    env: "teras", tod: "senja",
    chars: [U("sitSad", "sedih", [0.1, 0.82, -0.7], { orangeCase: true, brandedShoes: true })],
    props: [{ kind: "hp", screen: "sepi", orangeCase: true, pos: [0.7, 0.72, 0.18], scale: 1.3, rotY: -0.12 }],
    camFrom: [1.85, 2.0, 6.3], camTo: [1.5, 1.88, 5.5],
    lookFrom: [0.12, 1.2, -0.65], lookTo: [0.22, 1.15, -0.45],
    envMotion: ["kunang-kunang mulai muncul", "daun bergoyang pelan", "langit senja bergeser"],
    sfx: "jangkrik jauh, angin pelan", music: "bed piano tipis, sepi" },
  { id: "P30", text: "Tidak ada yang menelepon.",
    env: "teras", tod: "senja",
    chars: [U("sitPhone", "netral", [0.2, 0.82, -1.35], { orangeCase: true, brandedShoes: true })],
    props: [{ kind: "hp", screen: "sepi", orangeCase: true, pos: [1.15, 0.7, -0.3], scale: 1.7 }],
    camFrom: [1.9, 2.0, 6.1], camTo: [1.5, 1.88, 5.35],
    lookFrom: [0.25, 1.25, -1.1], lookTo: [0.4, 1.18, -0.9],
    envMotion: ["kunang-kunang melayang", "layar HP tetap gelap", "daun pelan"],
    sfx: "hening, satu jangkrik", music: "satu nada piano" },
  { id: "P31", text: "Tidak ada yang nagih.",
    env: "teras", tod: "malam",
    chars: [U("sitSad", "netral", [-0.35, 0.82, -0.65], { view: "back", orangeCase: true })],
    props: [{ kind: "rumput", n: 7, pos: [1.35, 0, 1.3] }],
    camFrom: [1.95, 2.08, 6.7], camTo: [1.65, 1.95, 5.95],
    lookFrom: [-0.18, 1.24, -0.65], lookTo: [0.02, 1.17, -0.45],
    envMotion: ["kunang-kunang", "jalan kampung kosong", "awan malam berjalan"],
    sfx: "angin malam, tidak ada dering", music: "hening lebih panjang",
    note: "View back dari jauh, jalan kosong tanpa penagih." },
  { id: "P32", text: "Anehnya, dia malah kangen.",
    env: "teras", tod: "malam",
    chars: [U("sitPhone", "kangen", [0, 0.82, -1.3], { orangeCase: true, brandedShoes: true })],
    props: [{ kind: "hp", screen: "sepi", orangeCase: true, pos: [0.95, 0.72, -0.25], scale: 1.6, flutter: true }],
    camFrom: [1.55, 1.95, 5.6], camTo: [1.1, 1.82, 4.8],
    lookFrom: [0.1, 1.28, -1.1], lookTo: [0.2, 1.22, -0.9],
    envMotion: ["kunang-kunang mengelilingi", "layar HP menyala sebentar lalu gelap", "daun pelan"],
    sfx: "senyum kecil, ding sangat pelan seperti ingatan", music: "piano hangat tipis, punchline" },
  { id: "P33", text: "Omongannya soal kaya mendadak, tapi hidupnya dikejar tagihan tiap hari.",
    env: "teras", tod: "pagi",
    chars: [U("boast", "pede", [-0.55, 1.08, -1.05], { brandedShoes: true, orangeCase: true })],
    props: [{ kind: "kuitansi", n: 10, pos: [1.15, 0.9, 0.7], scale: 1.25, flutter: true }],
    camFrom: [2.2, 2.25, 6.9], camTo: [1.75, 2.08, 6.0],
    lookFrom: [-0.1, 1.45, -1.0], lookTo: [0.15, 1.38, -0.8],
    envMotion: ["kuitansi beterbangan", "daun pagi bergoyang", "partikel cahaya pagi"],
    sfx: "kertas beterbangan, dering jauh sekali", music: "bed ringkasan naik" },
  { id: "P34", text: "Di lingkungan kalian ada juga yang kelakuannya kayak Ujangkeju? Tulis di komentar.",
    env: "teras", tod: "pagi",
    chars: [U("pointUp", "senyum", [0, 1.08, -1.0], { brandedShoes: true, orangeCase: true })],
    props: [],
    camFrom: [1.35, 2.0, 5.7], camTo: [0.85, 1.9, 4.9],
    lookFrom: [0, 1.5, -1.1], lookTo: [0, 1.45, -1.0],
    envMotion: ["daun bergoyang", "partikel pagi", "awan berjalan"],
    sfx: "pop ajakan komentar", music: "bed menutup hangat",
    note: "Menghadap kamera, pertanyaan komentar. View front." },
  { id: "P35", text: "",
    env: "teras", tod: "malam",
    chars: [U("sitSad", "kangen", [1.55, 0.82, -1.6], { orangeCase: true })],
    props: [{ kind: "hp", screen: "sepi", orangeCase: true, pos: [-0.9, 0.62, -0.2], scale: 1.25 },
            { kind: "kuitansi", n: 7, pos: [-1.7, 0.45, 0.55], scale: 1.0 }],
    camFrom: [2.4, 2.25, 7.2], camTo: [2.05, 2.12, 6.5],
    lookFrom: [0.2, 1.35, -1.2], lookTo: [0.3, 1.3, -1.1],
    envMotion: ["kunang-kunang", "asap dapur jauh naik", "awan malam"],
    sfx: "chime penutup pelan", music: "bed selesai, ekor reverb",
    note: "End card: judul, CTA komentar, tanda INFOIN AJA. Tanpa subtitle kata." },
];

// ---- PLACEHOLDER timing (estimasi kata, bukan hasil Whisper) ----
export const FPS = 30;
const WORDS_PER_SEC_PLACEHOLDER = 2.37;
export interface TimedShot extends Shot { startFrame: number; endFrame: number }
export const TIMED_SHOTS_PLACEHOLDER: TimedShot[] = (() => {
  let cur = 0;
  return SHOTS.map((s) => {
    const words = s.text.trim() ? s.text.trim().split(/\s+/).length : 0;
    const dur = s.id === "P35" ? 120
      : Math.min(120, Math.max(60, Math.round((words / WORDS_PER_SEC_PLACEHOLDER) * FPS)));
    const t = { ...s, startFrame: cur, endFrame: cur + dur - 1 };
    cur += dur;
    return t;
  });
})();
export const TOTAL_FRAMES_PLACEHOLDER =
  TIMED_SHOTS_PLACEHOLDER[TIMED_SHOTS_PLACEHOLDER.length - 1].endFrame + 1;

export interface WordCue { word: string; startFrame: number; endFrame: number; shotId: string }
/** PLACEHOLDER: kata dibagi rata dalam shot. Ganti total dari Whisper VO asli. */
export const PLACEHOLDER_WORDS: WordCue[] = TIMED_SHOTS_PLACEHOLDER.flatMap((s) => {
  const ws = s.text.trim() ? s.text.trim().split(/\s+/) : [];
  const span = s.endFrame - s.startFrame + 1;
  return ws.map((word, i) => ({
    word, shotId: s.id,
    startFrame: s.startFrame + Math.floor((i * span) / ws.length),
    endFrame: s.startFrame + Math.floor(((i + 1) * span) / ws.length) - 1,
  }));
});
