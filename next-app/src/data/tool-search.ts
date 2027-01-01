import { TOOLS, type Tool } from "./tool-registry";

export interface IntentPhrase {
  phrase: string;
  weight?: number;
  hintEn?: string;
  hintHi?: string;
}

export interface ToolSearchMeta {
  slug: string;
  whatEn: string;
  whatHi: string;
  specEn: string;
  specHi: string;
  phrases: IntentPhrase[];
  actions: string[];
  formats: string[];
  keywords: string[];
}

export interface ToolSearchResult {
  tool: Tool;
  meta: ToolSearchMeta;
  score: number;
  matchedHintEn?: string;
  matchedHintHi?: string;
}

const TOOL_SEARCH_META: ToolSearchMeta[] = [
  {
    slug: "passport-photo",
    whatEn: "Print-ready passport size photo sheet with custom copies & background",
    whatHi: "प्रिंट-तैयार पासपोर्ट साइज़ फ़ोटो शीट, अपनी पसंद की प्रतियाँ और पृष्ठभूमि",
    specEn: "35×45 mm · 300 DPI · A4 / 4×6 sheet",
    specHi: "35×45 मिमी · 300 DPI · A4 / 4×6 शीट",
    phrases: [
      { phrase: "passport photo sheet", weight: 150 },
      { phrase: "passport size photo", weight: 145 },
      { phrase: "passport sheet", weight: 140 },
      { phrase: "bulk student photo", weight: 135 },
      { phrase: "class photo sheet", weight: 130 },
      { phrase: "pan photo 51x51", weight: 130 },
      { phrase: "us visa photo", weight: 125 },
      { phrase: "पासपोर्ट फ़ोटो शीट", weight: 150 },
      { phrase: "पासपोर्ट साइज़ फ़ोटो", weight: 145 },
      { phrase: "पासपोर्ट शीट", weight: 140 },
    ],
    actions: ["make", "create", "print", "cut", "sheet", "arrange", "बनाएं", "बनाएँ", "प्रिंट", "शीट", "banao"],
    formats: ["35x45", "35×45", "51x51", "2x2", "300 dpi", "dpi", "a4", "4x6", "jpg", "png"],
    keywords: [
      "passport", "photo", "sheet", "copies", "background", "white", "blue", "bulk", "class",
      "student", "school", "id", "pan", "oci", "visa", "print", "aadhaar", "admit card",
      "पासपोर्ट", "फ़ोटो", "फोटो", "स्कूल", "छात्र", "बल्क", "कक्षा", "पृष्ठभूमि",
    ],
  },
  {
    slug: "exact-kb-photo",
    whatEn: "Resize a single photo or 200 photos to an exact KB target & pixel size",
    whatHi: "एक या 200 फ़ोटो को ठीक KB लक्ष्य और पिक्सेल साइज़ में बदलें",
    specEn: "20 KB · 50 KB · 100 KB · 200×230 px",
    specHi: "20 KB · 50 KB · 100 KB · 200×230 px",
    phrases: [
      { phrase: "50kb photo", weight: 155 },
      { phrase: "50 kb photo", weight: 155 },
      { phrase: "20kb photo", weight: 155 },
      { phrase: "20 kb photo", weight: 155 },
      { phrase: "100kb photo", weight: 155 },
      { phrase: "100 kb photo", weight: 155 },
      { phrase: "exact kb", weight: 150 },
      { phrase: "photo 50 kb", weight: 155 },
      { phrase: "photo 20 kb", weight: 155 },
      { phrase: "photo chhota karo", weight: 145 },
      { phrase: "photo kam kb", weight: 140 },
      { phrase: "resize photo to kb", weight: 145 },
      { phrase: "फ़ोटो छोटा करो", weight: 145 },
      { phrase: "ठीक kb फ़ोटो", weight: 150 },
      { phrase: "50 kb फ़ोटो", weight: 155 },
    ],
    actions: ["resize", "reduce", "shrink", "compress", "fit", "size", "chhota", "kam", "बदलें", "घटाएँ", "छोटा"],
    formats: ["kb", "20kb", "50kb", "100kb", "200kb", "20 kb", "50 kb", "100 kb", "200x230", "jpg", "jpeg"],
    keywords: [
      "exact", "photo", "form", "online", "ssc", "upsc", "neet", "jee", "railway", "exam",
      "admit card", "bulk", "200", "pixel", "pixels", "width", "height", "kb",
      "फ़ोटो", "फोटो", "फ़ॉर्म", "रीसाइज़", "पिक्सेल", "बल्क", "परीक्षा",
    ],
  },
  {
    slug: "signature-maker",
    whatEn: "Clean paper signature to crisp white-background JPG at form size",
    whatHi: "कागज़ के हस्ताक्षर की फ़ोटो को साफ़ सफ़ेद पृष्ठभूमि JPG में बदलें",
    specEn: "140×60 / 300×120 px · 10–20 KB JPG",
    specHi: "140×60 / 300×120 px · 10–20 KB JPG",
    phrases: [
      { phrase: "signature maker", weight: 150 },
      { phrase: "clean signature", weight: 145 },
      { phrase: "signature resize", weight: 145 },
      { phrase: "signature 20kb", weight: 145 },
      { phrase: "signature 10kb", weight: 145 },
      { phrase: "white background signature", weight: 140 },
      { phrase: "हस्ताक्षर मेकर", weight: 150 },
      { phrase: "हस्ताक्षर साफ़", weight: 145 },
      { phrase: "सिग्नेचर", weight: 135 },
    ],
    actions: ["clean", "make", "resize", "crop", "whiten", "साफ़", "बनाएं", "बनाएँ", "रीसाइज़"],
    formats: ["140x60", "300x120", "400x160", "10kb", "20kb", "10 kb", "20 kb", "jpg"],
    keywords: [
      "signature", "sign", "hastakshar", "paper", "white", "background", "form", "exam", "ssc",
      "हस्ताक्षर", "सिग्नेचर", "साइन", "सफ़ेद", "फ़ॉर्म",
    ],
  },
  {
    slug: "photo-signature-joiner",
    whatEn: "Combine photo on top and signature below in one image with optional KB limit",
    whatHi: "ऊपर फ़ोटो और नीचे हस्ताक्षर को एक ही इमेज में जोड़ें (वैकल्पिक KB सीमा के साथ)",
    specEn: "Photo + Sign merged · Optional KB target",
    specHi: "फ़ोटो + हस्ताक्षर एक साथ · वैकल्पिक KB सीमा",
    phrases: [
      { phrase: "join photo signature", weight: 165 },
      { phrase: "photo signature join", weight: 165 },
      { phrase: "signature join", weight: 160 },
      { phrase: "merge photo and signature", weight: 160 },
      { phrase: "combine photo signature", weight: 160 },
      { phrase: "signature jodo", weight: 155 },
      { phrase: "photo signature jodo", weight: 165 },
      { phrase: "photo aur signature jodo", weight: 165 },
      { phrase: "हस्ताक्षर जोड़ो", weight: 160 },
      { phrase: "फ़ोटो और हस्ताक्षर", weight: 155 },
    ],
    actions: ["join", "merge", "combine", "attach", "stitch", "jodo", "जोड़ें", "जोड़ो", "मिलाएं"],
    formats: ["jpg", "kb", "combined"],
    keywords: [
      "photo", "signature", "sign", "joiner", "exam", "form", "combined", "single image",
      "फ़ोटो", "हस्ताक्षर", "सिग्नेचर", "फ़ॉर्म", "एक इमेज",
    ],
  },
  {
    slug: "image-to-pdf",
    whatEn: "Turn one or multiple photos into an ordered A4, 4×6, or fit-to-photo PDF",
    whatHi: "एक या कई फ़ोटो को क्रमबद्ध A4, 4×6 या फ़ोटो-आकार PDF में बदलें",
    specEn: "A4 · 4×6 · Multi-photo → 1 PDF",
    specHi: "A4 · 4×6 · कई फ़ोटो → 1 PDF",
    phrases: [
      { phrase: "a4 pdf", weight: 160 },
      { phrase: "image to pdf", weight: 155 },
      { phrase: "jpg to pdf", weight: 155 },
      { phrase: "png to pdf", weight: 150 },
      { phrase: "photo to pdf", weight: 155 },
      { phrase: "photos to pdf", weight: 155 },
      { phrase: "pdf banao", weight: 145 },
      { phrase: "photo se pdf", weight: 150 },
      { phrase: "इमेज से pdf", weight: 155 },
      { phrase: "फ़ोटो से pdf", weight: 155 },
    ],
    actions: ["convert", "make", "create", "build", "turn", "banao", "बनाएं", "बनाएँ", "बदलें"],
    formats: ["pdf", "a4", "4x6", "jpg", "jpeg", "png"],
    keywords: [
      "image", "photo", "marksheet", "certificate", "aadhaar", "document", "multiple", "order",
      "फ़ोटो", "दस्तावेज़", "मार्कशीट", "प्रमाणपत्र", "आधार",
    ],
  },
  {
    slug: "pdf-compress",
    whatEn: "Shrink a large PDF to fit portal upload limits like 200 KB or 500 KB",
    whatHi: "पोर्टल अपलोड सीमा (200 KB / 500 KB) के लिए बड़ी PDF का साइज़ घटाएँ",
    specEn: "200 KB / 500 KB target · Scanned PDFs",
    specHi: "200 KB / 500 KB लक्ष्य · स्कैन PDF",
    phrases: [
      { phrase: "pdf compress", weight: 155 },
      { phrase: "compress pdf", weight: 155 },
      { phrase: "reduce pdf size", weight: 155 },
      { phrase: "shrink pdf", weight: 150 },
      { phrase: "pdf 200kb", weight: 150 },
      { phrase: "pdf 500kb", weight: 150 },
      { phrase: "pdf chhota karo", weight: 150 },
      { phrase: "pdf छोटा करें", weight: 155 },
      { phrase: "pdf कम करें", weight: 150 },
    ],
    actions: ["compress", "shrink", "reduce", "smaller", "chhota", "कम", "छोटा", "कंप्रेस", "घटाएँ"],
    formats: ["pdf", "200kb", "500kb", "200 kb", "500 kb", "kb"],
    keywords: [
      "pdf", "portal", "upload", "limit", "scan", "scanned", "size", "quality",
      "पोर्टल", "अपलोड", "साइज़", "सीमा",
    ],
  },
  {
    slug: "image-compressor",
    whatEn: "Reduce photo file size with a live quality slider for WhatsApp or email",
    whatHi: "WhatsApp या ईमेल के लिए लाइव क्वालिटी स्लाइडर से फ़ोटो का साइज़ घटाएँ",
    specEn: "Live KB slider · JPG / PNG output",
    specHi: "लाइव KB स्लाइडर · JPG / PNG",
    phrases: [
      { phrase: "compress image", weight: 160 },
      { phrase: "image compressor", weight: 160 },
      { phrase: "compress photo", weight: 155 },
      { phrase: "reduce image size", weight: 150 },
      { phrase: "photo size kam karo", weight: 145 },
      { phrase: "इमेज कंप्रेसर", weight: 160 },
      { phrase: "फ़ोटो कंप्रेस", weight: 155 },
    ],
    actions: ["compress", "reduce", "shrink", "smaller", "kam", "कंप्रेस", "घटाएँ", "छोटा"],
    formats: ["jpg", "jpeg", "png", "kb", "mb"],
    keywords: [
      "image", "photo", "quality", "slider", "whatsapp", "email", "size",
      "इमेज", "फ़ोटो", "क्वालिटी", "साइज़",
    ],
  },
  {
    slug: "file-converter",
    whatEn: "Convert image formats between JPG, PNG, and WebP in your browser",
    whatHi: "ब्राउज़र में फ़ोटो को JPG, PNG और WebP फ़ॉर्मेट के बीच बदलें",
    specEn: "JPG ↔ PNG ↔ WebP",
    specHi: "JPG ↔ PNG ↔ WebP",
    phrases: [
      { phrase: "jpg to png", weight: 160 },
      { phrase: "png to jpg", weight: 160 },
      { phrase: "webp to jpg", weight: 160 },
      { phrase: "webp to png", weight: 155 },
      { phrase: "file converter", weight: 150 },
      { phrase: "image format converter", weight: 150 },
      { phrase: "फ़ाइल कन्वर्टर", weight: 150 },
    ],
    actions: ["convert", "change", "transform", "कन्वर्ट", "बदलें"],
    formats: ["jpg", "jpeg", "png", "webp"],
    keywords: [
      "format", "image", "photo", "transparency", "converter", "file",
      "फ़ॉर्मेट", "फ़ाइल", "इमेज", "पारदर्शिता",
    ],
  },
  {
    slug: "file-tools",
    whatEn: "Merge or split PDFs, plus image resize, rotate, flip & text utilities",
    whatHi: "PDF जोड़ें या अलग करें, साथ में इमेज रीसाइज़, रोटेट और टेक्स्ट टूल",
    specEn: "Merge / Split PDF · Rotate · Text tools",
    specHi: "PDF जोड़ें / बाँटें · रोटेट · टेक्स्ट टूल",
    phrases: [
      { phrase: "merge pdf", weight: 160 },
      { phrase: "split pdf", weight: 160 },
      { phrase: "combine pdf", weight: 155 },
      { phrase: "rotate image", weight: 145 },
      { phrase: "word counter", weight: 145 },
      { phrase: "pdf jodo", weight: 155 },
      { phrase: "pdf alag karo", weight: 155 },
      { phrase: "pdf जोड़ें", weight: 160 },
      { phrase: "pdf अलग करें", weight: 160 },
    ],
    actions: ["merge", "split", "combine", "rotate", "flip", "resize", "count", "जोड़ें", "बाँटें", "अलग"],
    formats: ["pdf", "jpg", "png", "text"],
    keywords: [
      "file", "tools", "pdf", "word", "case", "duplicate", "lines", "text", "image",
      "फ़ाइल", "टूल", "शब्द", "टेक्स्ट",
    ],
  },
  {
    slug: "receipt-bill-maker",
    whatEn: "Create a clean school fee receipt or cyber cafe bill PNG to print or share",
    whatHi: "प्रिंट या WhatsApp के लिए साफ़ स्कूल फ़ीस रसीद या कैफ़े बिल PNG बनाएँ",
    specEn: "Fee Receipt / Cafe Bill · Print-ready PNG",
    specHi: "फ़ीस रसीद / कैफ़े बिल · प्रिंट-रेडी PNG",
    phrases: [
      { phrase: "receipt maker", weight: 155 },
      { phrase: "fee receipt", weight: 155 },
      { phrase: "bill maker", weight: 155 },
      { phrase: "bill banao", weight: 145 },
      { phrase: "raseed banao", weight: 145 },
      { phrase: "रसीद मेकर", weight: 155 },
      { phrase: "फ़ीस रसीद", weight: 155 },
      { phrase: "बिल बनाएँ", weight: 150 },
    ],
    actions: ["make", "create", "generate", "print", "banao", "बनाएं", "बनाएँ", "प्रिंट"],
    formats: ["png", "invoice", "receipt", "bill"],
    keywords: [
      "receipt", "bill", "fee", "school", "cafe", "invoice", "whatsapp", "payment", "raseed",
      "रसीद", "बिल", "फ़ीस", "स्कूल", "कैफ़े",
    ],
  },
  {
    slug: "marks-percentage-calculator",
    whatEn: "Calculate total marks, percentage, division, grade & CBSE CGPA × 9.5",
    whatHi: "कुल अंक, प्रतिशत, श्रेणी, ग्रेड और CBSE CGPA × 9.5 की गणना करें",
    specEn: "Marks % · Division · Grade · CGPA",
    specHi: "अंक % · श्रेणी · ग्रेड · CGPA",
    phrases: [
      { phrase: "marks percentage", weight: 160 },
      { phrase: "percentage calculator", weight: 155 },
      { phrase: "cgpa to percentage", weight: 160 },
      { phrase: "marks calculator", weight: 155 },
      { phrase: "अंक और प्रतिशत", weight: 160 },
      { phrase: "प्रतिशत कैलकुलेटर", weight: 155 },
    ],
    actions: ["calculate", "convert", "check", "निकालें", "गणना"],
    formats: ["%", "cgpa", "9.5"],
    keywords: [
      "marks", "percentage", "percent", "division", "grade", "cbse", "result", "subject", "total",
      "अंक", "प्रतिशत", "श्रेणी", "ग्रेड", "रिज़ल्ट", "विषय",
    ],
  },
  {
    slug: "document-auto-crop",
    whatEn: "Auto-detect 4 corners & straighten photos of Aadhaar, certificates or forms",
    whatHi: "आधार, प्रमाणपत्र या फ़ॉर्म के चारों कोने अपने-आप पहचानें और सीधा करें",
    specEn: "Auto 4-corner crop · Straight JPG / PDF",
    specHi: "ऑटो 4-कोना क्रॉप · सीधा JPG / PDF",
    phrases: [
      { phrase: "document auto crop", weight: 155 },
      { phrase: "auto crop", weight: 145 },
      { phrase: "straighten document", weight: 145 },
      { phrase: "crop aadhaar", weight: 140 },
      { phrase: "दस्तावेज़ ऑटो क्रॉप", weight: 155 },
    ],
    actions: ["crop", "straighten", "align", "trim", "क्रॉप", "सीधा"],
    formats: ["jpg", "pdf"],
    keywords: [
      "document", "corners", "aadhaar", "certificate", "marksheet", "form", "page",
      "दस्तावेज़", "कोने", "आधार", "प्रमाणपत्र", "मार्कशीट",
    ],
  },
  {
    slug: "photo-to-text",
    whatEn: "Extract printed English & Hindi text from a document photo (OCR → copy or .txt)",
    whatHi: "दस्तावेज़ की फ़ोटो से छपा अंग्रेज़ी और हिंदी टेक्स्ट निकालें (OCR → कॉपी या .txt)",
    specEn: "EN + HI OCR · Copy or .txt",
    specHi: "अंग्रेज़ी + हिंदी OCR · कॉपी या .txt",
    phrases: [
      { phrase: "photo to text", weight: 165 },
      { phrase: "image to text", weight: 160 },
      { phrase: "ocr", weight: 150 },
      {
        phrase: "convert pdf to word",
        weight: 165,
        hintEn: "Closest tool: extracts text (OCR → .txt); no direct .docx export",
        hintHi: "सबसे नज़दीकी टूल: फ़ोटो/दस्तावेज़ से टेक्स्ट (.txt) — सीधे .docx नहीं",
      },
      {
        phrase: "pdf to word",
        weight: 165,
        hintEn: "Closest tool: extracts text (OCR → .txt); no direct .docx export",
        hintHi: "सबसे नज़दीकी टूल: फ़ोटो/दस्तावेज़ से टेक्स्ट (.txt) — सीधे .docx नहीं",
      },
      {
        phrase: "pdf to docx",
        weight: 160,
        hintEn: "Closest tool: extracts text (OCR → .txt); no direct .docx export",
        hintHi: "सबसे नज़दीकी टूल: फ़ोटो/दस्तावेज़ से टेक्स्ट (.txt) — सीधे .docx नहीं",
      },
      {
        phrase: "pdf to doc",
        weight: 155,
        hintEn: "Closest tool: extracts text (OCR → .txt); no direct .docx export",
        hintHi: "सबसे नज़दीकी टूल: फ़ोटो/दस्तावेज़ से टेक्स्ट (.txt) — सीधे .docx नहीं",
      },
      { phrase: "फ़ोटो से टेक्स्ट", weight: 165 },
      { phrase: "इमेज से टेक्स्ट", weight: 160 },
    ],
    actions: ["extract", "read", "copy", "ocr", "convert", "निकालें", "पढ़ें"],
    formats: ["txt", "text", "ocr", "word", "docx", "doc"],
    keywords: [
      "photo", "image", "text", "notice", "page", "document", "hindi", "english", "pdf", "word",
      "फ़ोटो", "टेक्स्ट", "दस्तावेज़", "हिंदी", "अंग्रेज़ी",
    ],
  },
  {
    slug: "document-scanner",
    whatEn: "Turn a document photo into a sharp B&W, Grey, or Colour scan (PDF / JPG / 300 DPI)",
    whatHi: "दस्तावेज़ की फ़ोटो को साफ़ B&W, ग्रे या रंगीन स्कैन में बदलें (PDF / JPG / 300 DPI)",
    specEn: "B&W / Grey / Colour · A4–Legal · 300 DPI",
    specHi: "B&W / ग्रे / रंगीन · A4–Legal · 300 DPI",
    phrases: [
      { phrase: "document scanner", weight: 160 },
      { phrase: "scan document", weight: 150 },
      { phrase: "photo to scan", weight: 145 },
      { phrase: "दस्तावेज़ स्कैनर", weight: 160 },
      { phrase: "डॉक्यूमेंट स्कैन", weight: 150 },
    ],
    actions: ["scan", "enhance", "clean", "print", "स्कैन", "प्रिंट"],
    formats: ["pdf", "jpg", "a4", "a3", "a5", "letter", "legal", "300 dpi", "bw"],
    keywords: [
      "scanner", "document", "grey", "colour", "color", "black and white", "sharp",
      "स्कैनर", "दस्तावेज़", "रंगीन", "ग्रे",
    ],
  },
  {
    slug: "document-scan-text-size",
    whatEn: "All-in-one Aadhaar/PAN scan: auto crop, Hindi/English OCR, front+back PDF & exact KB",
    whatHi: "आधार/पैन स्कैन एक जगह: ऑटो क्रॉप, OCR, आगे-पीछे एक PDF और ठीक KB डाउनलोड",
    specEn: "1011×638 card · Front+Back PDF · Exact KB",
    specHi: "1011×638 कार्ड · आगे+पीछे PDF · ठीक KB",
    phrases: [
      { phrase: "aadhaar scan", weight: 160 },
      { phrase: "aadhar scan", weight: 160 },
      { phrase: "pan card scan", weight: 155 },
      { phrase: "front and back pdf", weight: 155 },
      { phrase: "document scan text size", weight: 155 },
      { phrase: "आधार स्कैन", weight: 160 },
      { phrase: "पैन कार्ड स्कैन", weight: 155 },
    ],
    actions: ["scan", "crop", "resize", "extract", "स्कैन", "क्रॉप"],
    formats: ["1011x638", "kb", "pdf", "jpg", "ocr"],
    keywords: [
      "aadhaar", "aadhar", "pan", "card", "front", "back", "id", "exact", "text",
      "आधार", "पैन", "कार्ड", "आगे", "पीछे", "टेक्स्ट",
    ],
  },
];

const STOP_WORDS = new Set([
  "a", "an", "the", "to", "for", "of", "in", "on", "at", "with", "and", "or", "my", "me", "i",
  "want", "need", "how", "do", "can", "into", "from", "karo", "kare", "karna", "hai", "ka", "ki",
  "ke", "ko", "se", "aur", "mein", "me",
]);

function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/(\d+)\s*(kb|mb|dpi|px|mm)\b/gi, "$1 $2")
    .replace(/[^\p{L}\p{N}\s+×x.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const TOOL_BY_SLUG = new Map<string, Tool>(TOOLS.map((t) => [t.slug, t]));
const META_BY_SLUG = new Map<string, ToolSearchMeta>(TOOL_SEARCH_META.map((m) => [m.slug, m]));

export function getToolSearchMeta(slug: string): ToolSearchMeta | undefined {
  return META_BY_SLUG.get(slug);
}

export function searchToolsByIntent(rawQuery: string, limit = 6): ToolSearchResult[] {
  const norm = normalizeQuery(rawQuery);
  if (!norm) return [];

  const compact = norm.replace(/\s+/g, "");
  const allTokens = norm.split(" ").filter(Boolean);
  const meaningfulTokens = allTokens.filter((t) => !STOP_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : allTokens;

  const results: ToolSearchResult[] = [];

  for (const meta of TOOL_SEARCH_META) {
    const tool = TOOL_BY_SLUG.get(meta.slug);
    if (!tool) continue;

    let score = 0;
    let matchedHintEn: string | undefined;
    let matchedHintHi: string | undefined;

    const nameEn = tool.nameEn.toLowerCase();
    const nameHi = tool.nameHi.toLowerCase();

    if (nameEn === norm || nameHi === norm) {
      score += 200;
    } else if (nameEn.includes(norm) || nameHi.includes(norm)) {
      score += 130;
    }

    // 1. Exact phrase matching (highest intent signal)
    for (const p of meta.phrases) {
      const pNorm = normalizeQuery(p.phrase);
      const pCompact = pNorm.replace(/\s+/g, "");
      if (norm === pNorm || compact === pCompact) {
        const w = (p.weight ?? 140) + 40;
        if (w > score) score = Math.max(score, w);
        score += 40;
        if (p.hintEn) matchedHintEn = p.hintEn;
        if (p.hintHi) matchedHintHi = p.hintHi;
      } else if (norm.includes(pNorm) || compact.includes(pCompact)) {
        score += (p.weight ?? 130) + pNorm.split(" ").length * 6;
        if (p.hintEn) matchedHintEn = p.hintEn;
        if (p.hintHi) matchedHintHi = p.hintHi;
      }
    }

    // 2. Format + Action combination
    const actionText = meta.actions.join(" ").toLowerCase();
    const formatText = meta.formats.join(" ").toLowerCase();
    const keywordText = [
      nameEn,
      nameHi,
      tool.titleEn.toLowerCase(),
      tool.titleHi.toLowerCase(),
      meta.whatEn.toLowerCase(),
      meta.whatHi.toLowerCase(),
      meta.specEn.toLowerCase(),
      meta.keywords.join(" ").toLowerCase(),
    ].join(" ");

    let matchedAction = false;
    let matchedFormat = false;
    let matchedTokens = 0;

    for (const tok of tokens) {
      const hasAction = actionText.includes(tok);
      const hasFormat = formatText.includes(tok);
      const hasName = nameEn.includes(tok) || nameHi.includes(tok);
      const hasKw = keywordText.includes(tok);

      if (hasAction) matchedAction = true;
      if (hasFormat) matchedFormat = true;

      if (hasName) {
        score += 32;
        matchedTokens++;
      } else if (hasFormat || hasAction) {
        score += 22;
        matchedTokens++;
      } else if (hasKw) {
        score += 12;
        matchedTokens++;
      }
    }

    if (matchedAction && matchedFormat) {
      score += 65;
    }

    // Must either match a strong phrase or match all meaningful tokens (or >=2 tokens when >=3)
    const passesTokenGate =
      matchedTokens === tokens.length ||
      (tokens.length >= 3 && matchedTokens >= tokens.length - 1 && score >= 45);

    if (score >= 120 || (score > 0 && passesTokenGate)) {
      results.push({ tool, meta, score, matchedHintEn, matchedHintHi });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}
