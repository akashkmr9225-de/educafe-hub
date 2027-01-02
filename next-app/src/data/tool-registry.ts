export type ToolCategory = "photo" | "pdf" | "calculator" | "utility" | "file";

export interface Tool {
  slug: string;
  nameEn: string;
  nameHi: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  category: ToolCategory;
  component: string;
  initFunction: string;
  sectionId: string;
}

export const TOOLS: Tool[] = [
  {
    slug: "passport-photo",
    nameEn: "Passport Photo",
    nameHi: "पासपोर्ट फ़ोटो",
    titleEn: "Passport Size Photo Maker Online Free — 35×45mm Print Sheet, 300 DPI",
    titleHi: "पासपोर्ट साइज़ फ़ोटो मेकर — 35×45 मिमी प्रिंट शीट, 300 DPI",
    descriptionEn: "Make a passport size photo online free: upload one photo and download a print-ready sheet of 35 × 45 mm passport photos at 300 DPI — copies, paper size and background of your choice, no watermark. 2026.",
    descriptionHi: "एक फ़ोटो अपलोड करें और 35 × 45 मिमी पासपोर्ट फ़ोटो की प्रिंट-तैयार शीट डाउनलोड करें — 300 DPI, आपकी पसंद की प्रतियाँ, कागज़ और पृष्ठभूमि, बिना वॉटरमार्क। 2026।",
    category: "photo",
    component: "PassportTool",
    initFunction: "initPassport",
    sectionId: "passport",
  },
  {
    slug: "exact-kb-photo",
    nameEn: "Exact KB Photo",
    nameHi: "ठीक KB फ़ोटो",
    titleEn: "Photo Resizer in KB — Resize Photo to Exact 20KB, 50KB, 100KB for Online Forms",
    titleHi: "KB में फ़ोटो रीसाइज़र — ऑनलाइन फ़ॉर्म के लिए ठीक 20KB, 50KB, 100KB",
    descriptionEn: "Resize a photo to an exact KB size for online forms — pick 20 KB, 50 KB, 100 KB or any target and the download is exactly that size. Single photo or 200 at once, with pixel size (200×230) when the form asks. 2026.",
    descriptionHi: "ऑनलाइन फ़ॉर्म के लिए फ़ोटो को ठीक KB साइज़ में बदलें — 20 KB, 50 KB, 100 KB या कोई भी लक्ष्य चुनें, डाउनलोड ठीक उसी साइज़ का होगा। एक फ़ोटो या एक साथ 200, फ़ॉर्म माँगे तो पिक्सेल साइज़ (200×230) भी। 2026।",
    category: "photo",
    component: "ExactKbTool",
    initFunction: "initKb",
    sectionId: "kb",
  },
  {
    slug: "signature-maker",
    nameEn: "Signature Maker",
    nameHi: "हस्ताक्षर मेकर",
    titleEn: "Signature Resizer Online — Clean Signature for Forms, 10KB–20KB, 140×60 Size",
    titleHi: "सिग्नेचर रीसाइज़र — फ़ॉर्म के लिए साफ़ हस्ताक्षर, 10KB–20KB, 140×60 साइज़",
    descriptionEn: "Signature resizer for online forms: photo of a signature on paper becomes a clean white-background JPG at the form's size — 140×60 pixels, 10 KB–20 KB — ready to upload. 2026.",
    descriptionHi: "ऑनलाइन फ़ॉर्म के लिए सिग्नेचर रीसाइज़र: कागज़ पर हस्ताक्षर की फ़ोटो साफ़ सफ़ेद पृष्ठभूमि वाली JPG बन जाती है — फ़ॉर्म के साइज़ में, 140×60 पिक्सेल, 10 KB–20 KB — अपलोड के लिए तैयार। 2026।",
    category: "photo",
    component: "SignatureTool",
    initFunction: "initSignature",
    sectionId: "signature",
  },
  {
    slug: "photo-signature-joiner",
    nameEn: "Photo + Signature Joiner",
    nameHi: "फ़ोटो + हस्ताक्षर जोड़ने वाला",
    titleEn: "Photo and Signature Joiner Online — Merge Photo + Signature in One Image",
    titleHi: "फ़ोटो और सिग्नेचर जोड़ने वाला टूल — फ़ोटो + हस्ताक्षर एक ही इमेज में",
    descriptionEn: "Photo and signature joiner: put the photo on top and the signature below in one single image for forms that ask for a combined file — with an optional KB limit so the form accepts it. 2026.",
    descriptionHi: "फ़ोटो और सिग्नेचर जोड़ने वाला टूल: ऊपर फ़ोटो और नीचे हस्ताक्षर — एक ही इमेज में, उन फ़ॉर्मों के लिए जो संयुक्त फ़ाइल माँगते हैं — चाहें तो KB सीमा भी, ताकि फ़ॉर्म स्वीकार कर ले। 2026।",
    category: "photo",
    component: "JoinerTool",
    initFunction: "initJoiner",
    sectionId: "joiner",
  },
  {
    slug: "image-to-pdf",
    nameEn: "Image to PDF",
    nameHi: "इमेज → PDF",
    titleEn: "JPG to PDF Converter — Image to PDF Online Free, Multiple Photos to One PDF",
    titleHi: "JPG से PDF कन्वर्टर — कई फ़ोटो की एक PDF, ऑनलाइन मुफ़्त",
    descriptionEn: "JPG to PDF converter: turn photos into one clean PDF in your chosen order — A4, 4×6 or fit-to-photo pages. Marksheets, certificates and Aadhaar photos to PDF in seconds, free. 2026.",
    descriptionHi: "JPG से PDF कन्वर्टर: फ़ोटो को अपने चुने क्रम में एक साफ़ PDF में बदलें — A4, 4×6 या फ़ोटो-आकार के पेज। मार्कशीट, प्रमाणपत्र और आधार की फ़ोटो से PDF कुछ ही सेकंड में, मुफ़्त। 2026।",
    category: "pdf",
    component: "ImageToPdfTool",
    initFunction: "initImageToPdf",
    sectionId: "pdf",
  },
  {
    slug: "pdf-compress",
    nameEn: "PDF Compress",
    nameHi: "PDF छोटा करें",
    titleEn: "Compress PDF Online Free — Reduce PDF Size for Form Uploads (200KB / 500KB)",
    titleHi: "PDF कंप्रेस करें ऑनलाइन मुफ़्त — फ़ॉर्म अपलोड के लिए PDF का साइज़ घटाएँ (200KB / 500KB)",
    descriptionEn: "Compress PDF online free: shrink a large PDF — scanned documents and photo PDFs shrink the most. Pick a quality level to fit portal limits like 200 KB / 500 KB. 2026.",
    descriptionHi: "PDF कंप्रेस करें ऑनलाइन मुफ़्त: बड़ी PDF छोटी करें — स्कैन किए दस्तावेज़ और फ़ोटो PDF सबसे ज़्यादा छोटे होते हैं। 200 KB / 500 KB जैसी पोर्टल सीमाओं के लिए क्वालिटी स्तर चुनें। 2026।",
    category: "pdf",
    component: "PdfCompressTool",
    initFunction: "initPdfCompress",
    sectionId: "pdfcompress",
  },
  {
    slug: "image-compressor",
    nameEn: "Image Compressor",
    nameHi: "इमेज कंप्रेसर",
    titleEn: "Image Compressor Online Free — Reduce Photo Size Without Losing Quality",
    titleHi: "इमेज कंप्रेसर ऑनलाइन मुफ़्त — क्वालिटी खोए बिना फ़ोटो का साइज़ घटाएँ",
    descriptionEn: "Image compressor: reduce a photo's size for WhatsApp or email with a live quality slider — watch the KB drop before you download. JPG or PNG output. 2026.",
    descriptionHi: "इमेज कंप्रेसर: लाइव क्वालिटी स्लाइडर से WhatsApp या ईमेल के लिए फ़ोटो का साइज़ घटाएँ — डाउनलोड से पहले KB घटते हुए देखें। JPG या PNG आउटपुट। 2026।",
    category: "photo",
    component: "ImageCompressorTool",
    initFunction: "initCompressor",
    sectionId: "compress",
  },
  {
    slug: "file-converter",
    nameEn: "File Converter",
    nameHi: "फ़ाइल कन्वर्टर",
    titleEn: "Image Format Converter Online — JPG to PNG, PNG to JPG, WebP to JPG Free",
    titleHi: "इमेज फ़ॉर्मेट कन्वर्टर — JPG से PNG, PNG से JPG, WebP से JPG मुफ़्त",
    descriptionEn: "Image format converter: change a photo between JPG, PNG and WebP in your browser — WebP to JPG for forms that refuse WebP, JPG to PNG when you need transparency. 2026.",
    descriptionHi: "इमेज फ़ॉर्मेट कन्वर्टर: फ़ोटो को JPG, PNG और WebP के बीच अपने ब्राउज़र में ही बदलें — WebP स्वीकार न करने वाले फ़ॉर्मों के लिए WebP से JPG, पारदर्शिता चाहिए तो JPG से PNG। 2026।",
    category: "file",
    component: "ConverterCard",
    initFunction: "initConverter",
    sectionId: "converter",
  },
  {
    slug: "file-tools",
    nameEn: "File Tools",
    nameHi: "फ़ाइल टूल्स",
    titleEn: "Merge PDF & Split PDF Online Free — Plus Image Resize, Rotate and Text Tools",
    titleHi: "PDF जोड़ें और अलग करें ऑनलाइन मुफ़्त — साथ में इमेज रीसाइज़, रोटेट और टेक्स्ट टूल",
    descriptionEn: "Merge PDF and split PDF online free, plus image resize / convert / rotate and text tools (word counter, case changer, duplicate-line remover) — all in your browser, nothing uploaded. 2026.",
    descriptionHi: "PDF जोड़ें और अलग करें ऑनलाइन मुफ़्त, साथ में इमेज रीसाइज़ / कन्वर्ट / रोटेट और टेक्स्ट टूल (शब्द गिनती, केस बदलना, दोहराई पंक्तियाँ हटाना) — सब कुछ आपके ब्राउज़र में, कुछ भी अपलोड नहीं होता। 2026।",
    category: "file",
    component: "FileToolsSection",
    initFunction: "initFileTools",
    sectionId: "filetools",
  },
  {
    slug: "receipt-bill-maker",
    nameEn: "Receipt / Bill Maker",
    nameHi: "रसीद / बिल मेकर",
    titleEn: "Receipt Maker Online Free — School Fee Receipt & Cafe Bill Generator",
    titleHi: "रसीद मेकर ऑनलाइन मुफ़्त — स्कूल फ़ीस रसीद और कैफ़े बिल जेनरेटर",
    descriptionEn: "Receipt maker online free: type the items and download a clean fee receipt or cafe bill image in seconds — ready to print or send on WhatsApp. 2026.",
    descriptionHi: "रसीद मेकर ऑनलाइन मुफ़्त: मदें लिखें और कुछ ही सेकंड में साफ़ फ़ीस रसीद या कैफ़े बिल की इमेज डाउनलोड करें — छापने या WhatsApp पर भेजने के लिए तैयार। 2026।",
    category: "utility",
    component: "ReceiptTool",
    initFunction: "initReceipt",
    sectionId: "receipt",
  },
  {
    slug: "marks-percentage-calculator",
    nameEn: "Marks & Percentage Calculator",
    nameHi: "अंक और प्रतिशत कैलकुलेटर",
    titleEn: "Percentage Calculator from Marks — Total, Division, Grade & CGPA to Percentage",
    titleHi: "अंकों से प्रतिशत कैलकुलेटर — कुल, श्रेणी, ग्रेड और CGPA से प्रतिशत",
    descriptionEn: "Percentage calculator from marks: enter subject marks and get the total, percentage, division and grade — plus a CGPA to percentage converter (CBSE × 9.5). 2026.",
    descriptionHi: "अंकों से प्रतिशत कैलकुलेटर: विषयों के अंक डालें और कुल, प्रतिशत, श्रेणी और ग्रेड पाएँ — साथ में CGPA से प्रतिशत कन्वर्टर (CBSE × 9.5)। 2026।",
    category: "calculator",
    component: "MarksTool",
    initFunction: "initMarks",
    sectionId: "marks",
  },
  {
    slug: "document-auto-crop",
    nameEn: "Document Auto Crop",
    nameHi: "दस्तावेज़ ऑटो क्रॉप",
    titleEn: "Document Auto Crop Online Free — Straighten a Photo of Aadhaar, Certificate, Any Document",
    titleHi: "दस्तावेज़ ऑटो क्रॉप ऑनलाइन मुफ़्त — आधार, प्रमाणपत्र, किसी भी दस्तावेज़ की फ़ोटो सीधी करें",
    descriptionEn: "Document auto crop: upload a photo of any document and its four corners are found automatically — drag to adjust, the page is straightened flat, and you download a clean JPG or PDF. Aadhaar, certificates, marksheets and forms. 2026.",
    descriptionHi: "दस्तावेज़ ऑटो क्रॉप: किसी भी दस्तावेज़ की फ़ोटो डालें, उसके चारों कोने अपने-आप मिल जाते हैं — खींचकर ठीक करें, पेज सीधा-समतल होता है, और साफ़ JPG या PDF डाउनलोड करें। आधार, प्रमाणपत्र, मार्कशीट और फ़ॉर्म। 2026।",
    category: "photo",
    component: "DocCropTool",
    initFunction: "initDocCrop",
    sectionId: "doc-crop",
  },
  {
    slug: "photo-to-text",
    nameEn: "Photo to Text",
    nameHi: "फ़ोटो से टेक्स्ट",
    titleEn: "Photo to Text Online Free — Extract Text from Image (OCR), English & Hindi",
    titleHi: "फ़ोटो से टेक्स्ट ऑनलाइन मुफ़्त — इमेज से टेक्स्ट निकालें (OCR), अंग्रेज़ी और हिंदी",
    descriptionEn: "Photo to text converter: upload a photo of any document, notice or page and extract the printed text — copy it or save it as a .txt file. Works for English and Hindi, right in your browser. 2026.",
    descriptionHi: "फ़ोटो से टेक्स्ट कन्वर्टर: किसी दस्तावेज़, नोटिस या पेज की फ़ोटो डालें और छपा टेक्स्ट निकालें — कॉपी करें या .txt फ़ाइल में सहेजें। अंग्रेज़ी और हिंदी, सीधे आपके ब्राउज़र में। 2026।",
    category: "photo",
    component: "OcrTool",
    initFunction: "initOcr",
    sectionId: "photo-ocr",
  },
  {
    slug: "document-scanner",
    nameEn: "Document Scanner",
    nameHi: "दस्तावेज़ स्कैनर",
    titleEn: "Document Scanner Online Free — Photo to Scan (B&W, Grey, Colour), PDF & JPG Download, Print",
    titleHi: "दस्तावेज़ स्कैनर ऑनलाइन मुफ़्त — फ़ोटो से स्कैन (B&W, ग्रे, रंगीन), PDF और JPG डाउनलोड, प्रिंट",
    descriptionEn: "Document scanner: upload a photo of any document and turn it into a clean, sharp scan — choose B&W, Grey or Colour Enhanced, pick paper size (A4, A3, A5, Letter, Legal), download as PDF or JPG, or print at 300 DPI. All in your browser, nothing uploaded. 2026.",
    descriptionHi: "दस्तावेज़ स्कैनर: किसी दस्तावेज़ की फ़ोटो डालें और उसे साफ़, तेज़ स्कैन में बदलें — B&W, ग्रे या रंगीन चुनें, कागज़ का आकार चुनें (A4, A3, A5, Letter, Legal), PDF या JPG में डाउनलोड करें, या 300 DPI पर प्रिंट करें। सब कुछ आपके ब्राउज़र में, कुछ भी अपलोड नहीं होता। 2026।",
    category: "photo",
    component: "DocScanTool",
    initFunction: "initDocScan",
    sectionId: "doc-scan",
  },
  {
    slug: "document-scan-text-size",
    nameEn: "Document Scan, Text & Size",
    nameHi: "दस्तावेज़ स्कैन, टेक्स्ट और साइज़",
    titleEn: "Document Scan Online Free — Auto Crop Aadhaar, Read Text (OCR), Exact KB & Size Download",
    titleHi: "दस्तावेज़ स्कैन ऑनलाइन मुफ़्त — आधार ऑटो क्रॉप, टेक्स्ट पढ़ें (OCR), ठीक KB और साइज़ डाउनलोड",
    descriptionEn: "Document scan in one place: upload a photo of an Aadhaar card or any document — corners are found automatically, the page is straightened, printed text is read in English and Hindi, and you download at the exact size and KB your form asks. Front and back in one PDF. Nothing is uploaded.",
    descriptionHi: "दस्तावेज़ स्कैन एक ही जगह: आधार कार्ड या किसी भी दस्तावेज़ की फ़ोटो डालें — कोने अपने-आप मिलते हैं, पेज सीधा होता है, छपा टेक्स्ट अंग्रेज़ी और हिंदी में पढ़ा जाता है, और डाउनलोड ठीक उस साइज़ और KB में मिलता है जो फ़ॉर्म माँगता है। आगे-पीछे दोनों एक PDF में। कुछ भी अपलोड नहीं होता।",
    category: "photo",
    component: "DocScanTextSizeTool",
    initFunction: "initDocScanTextSize",
    sectionId: "doc-scan-text-size",
  },
  {
    slug: "student-photo-tracker",
    nameEn: "Student Photo Tracker",
    nameHi: "छात्र फ़ोटो ट्रैकर",
    titleEn: "Student Photo Tracker — Excel List, Click or Gallery Photo, Auto Rename Serial_Name, Continue Any Day",
    titleHi: "छात्र फ़ोटो ट्रैकर — Excel सूची, कैमरा या गैलरी फ़ोटो, ऑटो रीनेम, किसी भी दिन जारी रखें",
    descriptionEn: "Student photo tracker for schools and CBSE: download the Excel template (Serial Number, Student Name, Father's Name, Class, Section optional), tap a student, click with camera or choose from gallery, approve, and the photo auto-saves renamed Serial_Name.jpg. Absent students stay Missing — reopen any day and Continue. ZIP and tracker Excel download when you tap Download. Saved on this device; sign in to also save privately to your account for 30 days.",
    descriptionHi: "स्कूल और CBSE के लिए छात्र फ़ोटो ट्रैकर: Excel टेम्पलेट (क्रम संख्या, छात्र नाम, पिता का नाम, कक्षा, सेक्शन वैकल्पिक) डाउनलोड करें, छात्र पर टैप करें, कैमरा या गैलरी से फ़ोटो चुनें, Approve करें — फ़ोटो Serial_Name.jpg नाम से ऑटो-सेव। अनुपस्थित छात्र Missing रहेंगे, किसी भी दिन Continue करें।",
    category: "photo",
    component: "StudentPhotoTrackerTool",
    initFunction: "initStudentPhotoTracker",
    sectionId: "student-photo-tracker",
  },
];

export function getToolBySlug(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return TOOLS.filter((t) => t.category === category);
}

export function getAllToolSlugs(): string[] {
  return TOOLS.map((t) => t.slug);
}

export const TOOL_COUNT = TOOLS.length;