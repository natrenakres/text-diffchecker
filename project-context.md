# Text Diff Checker — Project Context (Rev 1)

## Project Goal

Build a text differences checker app. Accept either pasted text or uploaded files and compute/show differences between two inputs. Support both text and selected binary formats (by extracting text first). Provide a modern, responsive UI and a printable/exportable diff.

---

## Tech Stack

* **Framework**: Next.js 15 (App Router) + TypeScript
* **Styling**: Tailwind CSS v4 (light theme)
* **Diff Engine**: `jsdiff` (line + word/char level)
* **File Text Extraction** (for binary types):

  * PDF: `pdf-parse` (Node) for server-side text extraction
  * DOCX: `mammoth` for server-side text extraction
* **Persistence**: `localStorage` (client-side) for last entered texts and UI preferences only
* **PDF Export**: `jspdf` + `html2canvas` (client-side) to export the highlighted diff view
* **Testing**: Basic unit tests with **Vitest** (utilities + rendering), manual test checklist after each feature

> Rationale: `jsdiff` güçlü ve hafif; PDF/DOCX desteği sadece **metin çıkarımı** ile sınırlı (layout/styling diff yok). PDF export tarafı client-side basit ve hızlı.

---

## Scope & Non-Goals

* **In-scope**

  * Plain text diff (paste + upload)
  * Selected binary formats için metin çıkarımı sonrası diff
  * Git-like **unified** görünüm + satır bazlı vurgulama
  * Kelime/parça bazlı highlight (– kırmızı, + yeşil)
  * PDF olarak export (highlight’lar korunarak)
  * Mobile-first responsive arayüz
* **Out-of-scope (v1)**

  * İkili dosyalarda görsel/layout diff (yalnızca çıkarılan metin kıyaslanır)
  * Çok büyük dosyalarda (>
    5 MB veya > \~100k satır) tam performans garantisi
  * Realtime collaborative edit, versiyonlama, yorum sistemi

---

## Supported Inputs

* **Text-based**: `.txt`, `.md`, `.json`, `.csv`, `.xml`, `.html`, `.ado`
* **Binary (text extraction only)**: `.pdf`, `.docx`
* **Limits**: Maks \~5 MB / dosya. Büyük dosyalarda işlem süresi artabilir; UI’da uyarı gösterilecek.

Note: `.ado` (Stata ado files) are treated as plain text.

---

## Layout Structure

* **Left (50%)**: Original text

  * `<textarea>` (client component)
  * **Import** button (file upload)
* **Right (50%)**: Changed text

  * `<textarea>` (client component)
  * **Import** button (file upload)
* **Center/Bottom**: **Find Differences** primary button
* **Below Results**:

  * Diff output (Git-like unified)
  * **Export to PDF** button

**Styling**

* Clean, professional; ample spacing; focus states
* Red (#dc2626-ish) for deletions, Green (#16a34a-ish) for insertions (Tailwind v4 sınıfları ile)
* Monospace font for diff block; soft shadows; rounded corners

---

## UX Details

* **Unified View**: Satır bazlı diff; satırın başında prefix:

  * `-` (original only) kırmızı arka plan/kenar
  * `+` (changed only) yeşil arka plan/kenar
  * ` ` (unchanged) nötr
* **Inline Highlights**: Satır içinde eklenen/çıkarılan bölümler word/char seviyesinde işaretlenecek
* **File Handling**:

  * Text files: client-side okuyup server’a göndermeden diff yapılabilir
  * Binary (PDF/DOCX): dosya server action’a yüklenir → metin çıkarımı → diff
* **Persistence**: Son kullanılan iki metin + view seçenekleri `localStorage`’a kaydedilir (opt-in toggle)
* **Accessibility**: Yüksek kontrast, klavye ile erişilebilirlik, `aria-live` ile sonuç duyurusu

---

## Application Architecture

* **Client Components**

  * Textarea/form state
  * File input (text dosyalarında client-side okuma)
  * Diff görüntüleme (render logic)
  * PDF export (jspdf + html2canvas)
  * LocalStorage sync hook
* **Server Components / Route Handlers**

  * `POST /api/extract-text` (PDF/DOCX → text) — Node ortamında `pdf-parse`, `mammoth`
  * `POST /api/diff` (opsiyonel): Büyük inputlarda server-side `jsdiff` çalıştırma (streaming JSON chunks – v1’de opsiyonel)

**Kurallar**

* Tüm veri yapıları için TypeScript **interface**/**type**
* **Forms & inputs**: Client Components
* **File extraction/diff (binary)**: Server Components / route handlers
* App route’larda **arrow function yok**, `export default function` kullan
* Basit tut; modern, light tema
* Her özellik sonrasında **manual test** iste

---

## Data Contracts (Types)

```ts
export interface TextInput {
  source: "paste" | "file";
  filename?: string;
  mime?: string;
  content: string; // extracted or pasted
}

export interface DiffOptions {
  mode: "line" | "word" | "char";
  ignoreWhitespace?: boolean;
}

export interface DiffHunk {
  lineNumberOriginal: number | null;
  lineNumberChanged: number | null;
  type: "context" | "add" | "del";
  segments: Array<{
    kind: "equal" | "insert" | "delete";
    text: string;
  }>;
}

export interface DiffResult {
  hunks: DiffHunk[];
  summary: {
    added: number;
    deleted: number;
    unchanged: number;
  };
}
```

---

## Packages

* `jsdiff` — diff motoru (line/word/char)
* `pdf-parse` — PDF → text (server)
* `mammoth` — DOCX → text (server)
* `jspdf`, `html2canvas` — highlighted diff’i PDF’e dönüştürme (client)
* `zod` — (opsiyonel) payload validate
* `vitest`, `@testing-library/react`, `@testing-library/user-event` — basic unit tests

---

## Performance Notes

* Büyük girişlerde server-side diff opsiyonu
* Lazy-render: yalnızca görünürdeki diff hunks’ları sanallaştırma (ör. `react-virtualized` v2 hazır olduğunda eklenebilir; v1’de basit sayfalama)
* Debounce input değişimleri; büyük paste olaylarında uyarı

---

## Testing Strategy

* **Unit** (Vitest):

  * `diffUtils` (line/word/char kombinasyonları, ignoreWhitespace)
  * `extractText(pdf|docx)` happy-path + hata senaryoları
  * `localStorage` hook
* **Manual** (her feature sonrası checklist):

  * Paste vs. file upload akışları
  * PDF/DOCX metin çıkarımı ve hata mesajları
  * Unified diff görünümü ve renkler
  * PDF export’ta highlight’ların korunması
  * Responsive (320px–1440px)
  * Büyük dosya uyarıları

---

## Acceptance Criteria (V1)

1. Kullanıcı iki giriş (paste veya file) sağlayabilir.
2. **Find Differences** tıklandığında unified diff üretilir; eklemeler yeşil, silmeler kırmızı, inline highlight görünür.
3. `.txt/.md/.json/.csv/.xml/.html/.ado` doğrudan, `.pdf/.docx` metin çıkarımı sonrası diff yapılır.
4. **Export PDF** çıktısında diff highlight’ları korunur ve sayfalama bozulmaz.
5. `localStorage`’da yalnızca son metinler ve ayarlar saklanır; temizleme butonu vardır.
6. Basit unit testler çalışır; developer’a manual test maddeleri gösterilir.

---

## Risks & Mitigations

* **PDF/DOCX kalitesi**: Metin çıkarımı doğruluğu dosyaya bağlı → kullanıcıya banner ile bilgilendirme
* **Büyük dosyalar**: UI donması → server-side işleme + uyarı + basit sanallaştırma
* **PDF export boyutu**: Büyük diff’lerde dosya ağırlaşabilir → uyarı + sayfa kırımı (page-break) stilleri

---

## Next Steps

* Paketleri ekle ve minimal iskelet oluştur
* Text paste + text file upload akışını bitir
* PDF/DOCX extraction route’u ekle
* Unified diff renderer + renkler
* PDF export butonu
* Unit tests + manual checklist

# Text Diff Checker — Project Context (Rev 1)

## Project Goal

Build a text differences checker app. Accept either pasted text or uploaded files and compute/show differences between two inputs. Support both text and selected binary formats (by extracting text first). Provide a modern, responsive UI and a printable/exportable diff.

---

## Tech Stack

* **Framework**: Next.js 15 (App Router) + TypeScript
* **Styling**: Tailwind CSS v4 (light theme)
* **Diff Engine**: `jsdiff` (line + word/char level)
* **File Text Extraction** (for binary types):

  * PDF: `pdf-parse` (Node) for server-side text extraction
  * DOCX: `mammoth` for server-side text extraction
* **Persistence**: `localStorage` (client-side) for last entered texts and UI preferences only
* **PDF Export**: `jspdf` + `html2canvas` (client-side) to export the highlighted diff view
* **Testing**: Basic unit tests with **Vitest** (utilities + rendering), manual test checklist after each feature

> Rationale: `jsdiff` güçlü ve hafif; PDF/DOCX desteği sadece **metin çıkarımı** ile sınırlı (layout/styling diff yok). PDF export tarafı client-side basit ve hızlı.

---

## Scope & Non-Goals

* **In-scope**

  * Plain text diff (paste + upload)
  * Selected binary formats için metin çıkarımı sonrası diff
  * Git-like **unified** görünüm + satır bazlı vurgulama
  * Kelime/parça bazlı highlight (– kırmızı, + yeşil)
  * PDF olarak export (highlight’lar korunarak)
  * Mobile-first responsive arayüz
* **Out-of-scope (v1)**

  * İkili dosyalarda görsel/layout diff (yalnızca çıkarılan metin kıyaslanır)
  * Çok büyük dosyalarda (>
    5 MB veya > \~100k satır) tam performans garantisi
  * Realtime collaborative edit, versiyonlama, yorum sistemi

---

## Supported Inputs

* **Text-based**: `.txt`, `.md`, `.json`, `.csv`, `.xml`, `.html`
* **Binary (text extraction only)**: `.pdf`, `.docx`
* **Limits**: Maks \~5 MB / dosya. Büyük dosyalarda işlem süresi artabilir; UI’da uyarı gösterilecek.

---

## Layout Structure

* **Left (50%)**: Original text

  * `<textarea>` (client component)
  * **Import** button (file upload)
* **Right (50%)**: Changed text

  * `<textarea>` (client component)
  * **Import** button (file upload)
* **Center/Bottom**: **Find Differences** primary button
* **Below Results**:

  * Diff output (Git-like unified)
  * **Export to PDF** button

**Styling**

* Clean, professional; ample spacing; focus states
* Red (#dc2626-ish) for deletions, Green (#16a34a-ish) for insertions (Tailwind v4 sınıfları ile)
* Monospace font for diff block; soft shadows; rounded corners

---

## UX Details

* **Unified View**: Satır bazlı diff; satırın başında prefix:

  * `-` (original only) kırmızı arka plan/kenar
  * `+` (changed only) yeşil arka plan/kenar
  * ` ` (unchanged) nötr
* **Inline Highlights**: Satır içinde eklenen/çıkarılan bölümler word/char seviyesinde işaretlenecek
* **File Handling**:

  * Text files: client-side okuyup server’a göndermeden diff yapılabilir
  * Binary (PDF/DOCX): dosya server action’a yüklenir → metin çıkarımı → diff
* **Persistence**: Son kullanılan iki metin + view seçenekleri `localStorage`’a kaydedilir (opt-in toggle)
* **Accessibility**: Yüksek kontrast, klavye ile erişilebilirlik, `aria-live` ile sonuç duyurusu

---

## Application Architecture

* **Client Components**

  * Textarea/form state
  * File input (text dosyalarında client-side okuma)
  * Diff görüntüleme (render logic)
  * PDF export (jspdf + html2canvas)
  * LocalStorage sync hook
* **Server Components / Route Handlers**

  * `POST /api/extract-text` (PDF/DOCX → text) — Node ortamında `pdf-parse`, `mammoth`
  * `POST /api/diff` (opsiyonel): Büyük inputlarda server-side `jsdiff` çalıştırma (streaming JSON chunks – v1’de opsiyonel)

**Kurallar**

* Tüm veri yapıları için TypeScript **interface**/**type**
* **Forms & inputs**: Client Components
* **File extraction/diff (binary)**: Server Components / route handlers
* App route’larda **arrow function yok**, `export default function` kullan
* Basit tut; modern, light tema
* Her özellik sonrasında **manual test** iste

---

## Data Contracts (Types)

```ts
export interface TextInput {
  source: "paste" | "file";
  filename?: string;
  mime?: string;
  content: string; // extracted or pasted
}

export interface DiffOptions {
  mode: "line" | "word" | "char";
  ignoreWhitespace?: boolean;
}

export interface DiffHunk {
  lineNumberOriginal: number | null;
  lineNumberChanged: number | null;
  type: "context" | "add" | "del";
  segments: Array<{
    kind: "equal" | "insert" | "delete";
    text: string;
  }>;
}

export interface DiffResult {
  hunks: DiffHunk[];
  summary: {
    added: number;
    deleted: number;
    unchanged: number;
  };
}
```

---

## Packages

* `jsdiff` — diff motoru (line/word/char)
* `pdf-parse` — PDF → text (server)
* `mammoth` — DOCX → text (server)
* `jspdf`, `html2canvas` — highlighted diff’i PDF’e dönüştürme (client)
* `zod` — (opsiyonel) payload validate
* `vitest`, `@testing-library/react`, `@testing-library/user-event` — basic unit tests

---

## Performance Notes

* Büyük girişlerde server-side diff opsiyonu
* Lazy-render: yalnızca görünürdeki diff hunks’ları sanallaştırma (ör. `react-virtualized` v2 hazır olduğunda eklenebilir; v1’de basit sayfalama)
* Debounce input değişimleri; büyük paste olaylarında uyarı

---

## Testing Strategy

* **Unit** (Vitest):

  * `diffUtils` (line/word/char kombinasyonları, ignoreWhitespace)
  * `extractText(pdf|docx)` happy-path + hata senaryoları
  * `localStorage` hook
* **Manual** (her feature sonrası checklist):

  * Paste vs. file upload akışları
  * PDF/DOCX metin çıkarımı ve hata mesajları
  * Unified diff görünümü ve renkler
  * PDF export’ta highlight’ların korunması
  * Responsive (320px–1440px)
  * Büyük dosya uyarıları

---

## Acceptance Criteria (V1)

1. Kullanıcı iki giriş (paste veya file) sağlayabilir.
2. **Find Differences** tıklandığında unified diff üretilir; eklemeler yeşil, silmeler kırmızı, inline highlight görünür.
3. `.txt/.md/.json/.csv/.xml/.html` doğrudan, `.pdf/.docx` metin çıkarımı sonrası diff yapılır.
4. **Export PDF** çıktısında diff highlight’ları korunur ve sayfalama bozulmaz.
5. `localStorage`’da yalnızca son metinler ve ayarlar saklanır; temizleme butonu vardır.
6. Basit unit testler çalışır; developer’a manual test maddeleri gösterilir.

---

## Risks & Mitigations

* **PDF/DOCX kalitesi**: Metin çıkarımı doğruluğu dosyaya bağlı → kullanıcıya banner ile bilgilendirme
* **Büyük dosyalar**: UI donması → server-side işleme + uyarı + basit sanallaştırma
* **PDF export boyutu**: Büyük diff’lerde dosya ağırlaşabilir → uyarı + sayfa kırımı (page-break) stilleri

---

## Next Steps

* Paketleri ekle ve minimal iskelet oluştur
* Text paste + text file upload akışını bitir
* PDF/DOCX extraction route’u ekle
* Unified diff renderer + renkler
* PDF export butonu
* Unit tests + manual checklist
