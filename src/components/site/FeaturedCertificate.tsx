import { useEffect, useRef, useState } from "react";
import { Check, Download, FileText, Link2, Share2, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import logo from "@/assets/ethmar-logo.png";
import ksuLogo from "@/assets/ksu-spp-lockup.png";
import {
  certificateUrl,
  featuredPeriod,
  type FeaturedMonth,
  type FeaturedPerson,
} from "@/data/featured";

const W = 1600;
const H = 900;

// Canvas cannot read CSS variables, so the brand colours are listed once here (same values as
// --emerald, --gold, --ivory in styles.css).
const BRAND = {
  green: "#063B2D",
  gold: "#C6A45C",
  goldText: "#83682F",
  ivory: "#F6F5EF",
} as const;

// Brand icon drawn inline: lucide-react removed its Linkedin icon in v1.0.1.
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`${type} unavailable`))),
      type,
      quality,
    ),
  );
}

// Single-page A4 landscape PDF wrapping the certificate as a JPEG, written without a PDF library.
async function canvasToPdf(canvas: HTMLCanvasElement) {
  const jpeg = new Uint8Array(await (await toBlob(canvas, "image/jpeg", 0.95)).arrayBuffer());
  // A4 landscape in points; the 16:9 certificate is centred with an ivory margin.
  const pw = 842;
  const ph = 595;
  const iw = 802;
  const ih = Math.round(((iw * canvas.height) / canvas.width) * 100) / 100;
  const ix = (pw - iw) / 2;
  const iy = Math.round(((ph - ih) / 2) * 100) / 100;
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (d: Uint8Array | string) => {
    const bytes = typeof d === "string" ? enc.encode(d) : d;
    parts.push(bytes);
    length += bytes.length;
  };
  const obj = (n: number, ...body: (Uint8Array | string)[]) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    body.forEach(push);
    push("\nendobj\n");
  };
  const content = `q 0.965 0.961 0.937 rg 0 0 ${pw} ${ph} re f Q q ${iw} 0 0 ${ih} ${ix} ${iy} cm /Im0 Do Q`;
  push("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
  );
  obj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    "\nendstream",
  );
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const xref = length;
  push(
    `xref\n0 6\n0000000000 65535 f \n${offsets
      .slice(1)
      .map((o) => `${String(o).padStart(10, "0")} 00000 n \n`)
      .join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

function shareText(person: FeaturedPerson, month: FeaturedMonth) {
  const period = featuredPeriod(month);
  if (person.group === "committee")
    return period
      ? `${person.name} من اللجان المتميّزة لشهر ${period} في مبادرة إثمار`
      : `${person.name} من اللجان المتميّزة في مبادرة إثمار`;
  return period ? `من متميّزي شهر ${period} في مبادرة إثمار` : "من متميّزي مبادرة إثمار";
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// Recognition certificate — original Ethmar wordmark and site palette.
async function paint(canvas: HTMLCanvasElement, person: FeaturedPerson, month: FeaturedMonth) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const verifyUrl = certificateUrl(month, person.id);
  const [ethmar, ksu, qr] = await Promise.all([
    loadImage(logo),
    loadImage(ksuLogo),
    qrCanvas(verifyUrl),
  ]);
  // Load each weight the certificate draws, with sample text, so canvas never falls back mid-render.
  const sample = `${person.name} ${person.title} متميّزو إثمار شهادة تكريم تُمنح تقديرًا`;
  // A font that fails to load falls back to sans-serif instead of blocking the certificate.
  await Promise.allSettled([
    document.fonts.load('900 64px "Thmanyah Sans"', sample),
    document.fonts.load('700 56px "Thmanyah Sans"', sample),
    document.fonts.load('400 32px "Thmanyah Sans"', sample),
    document.fonts.load(
      '500 21px "Thmanyah Sans"',
      "@ETHMAR_SPP ethmarspp.vercel.app/featured 0123456789",
    ),
  ]);
  await document.fonts.ready.catch(() => undefined);
  canvas.width = W * 2;
  canvas.height = H * 2;
  ctx.scale(2, 2);
  const { green, gold, goldText, ivory } = BRAND;
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, W, H);
  // Fine double rules and open corners, with no heavy outer bars.
  ctx.strokeStyle = green;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, W - 76, H - 76);
  ctx.lineWidth = 2.5;
  const corners: [number, number, number, number][] = [
    [49, 49, 1, 1],
    [1551, 49, -1, 1],
    [49, 851, 1, -1],
    [1551, 851, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 32);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 32, y);
    ctx.stroke();
  }
  function drawLogo(
    img: CanvasImageSource,
    width: number,
    height: number,
    cx: number,
    cy: number,
    maxW: number,
    maxH: number,
  ) {
    const scale = Math.min(maxW / width, maxH / height);
    ctx!.drawImage(
      img,
      cx - (width * scale) / 2,
      cy - (height * scale) / 2,
      width * scale,
      height * scale,
    );
  }
  // Same actual wordmark as Wordmark.tsx, not a redrawn logo.
  ctx.save();
  ctx.globalAlpha = 0.035;
  drawLogo(ethmar, ethmar.width, ethmar.height, 800, 480, 760, 290);
  ctx.restore();
  drawLogo(ethmar, ethmar.width, ethmar.height, 184, 132, 182, 72);
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  function text(
    value: string,
    y: number,
    size: number,
    color: string,
    weight = 400,
    family = '"Thmanyah Sans"',
    max = 1300,
  ) {
    // Shrink long lines to fit instead of squeezing the letters (canvas maxWidth squashes them).
    let s = size;
    ctx!.font = `${weight} ${s}px ${family}, sans-serif`;
    while (s > size * 0.6 && ctx!.measureText(value).width > max) {
      s -= 1;
      ctx!.font = `${weight} ${s}px ${family}, sans-serif`;
    }
    ctx!.fillStyle = color;
    ctx!.fillText(value, W / 2, y, max);
  }
  function rule(y: number, length: number) {
    ctx!.strokeStyle = gold;
    ctx!.lineWidth = 1.2;
    ctx!.beginPath();
    ctx!.moveTo(800 - length / 2, y);
    ctx!.lineTo(800 + length / 2, y);
    ctx!.stroke();
  }
  const period = featuredPeriod(month);
  text("شهادة تكريم", 220, 27, goldText, 700);
  text("متميّزو إثمار", 289, 72, green, 900);
  rule(350, 280);
  if (period) text(`شهر ${period}`, 386, 29, green, 700);
  text("تُمنح هذه الشهادة إلى", 437, 32, goldText);
  text(person.name, 527, 62, green, 700, undefined, 1200);
  rule(585, 650);
  if (person.title.trim()) text(person.title, 625, 29, green, 700);
  text("تقديرًا للتميّز والجهود المبذولة في مبادرة إثمار،", 700, 32, green);
  text("وامتنانًا للعطاء والمساهمة في تحقيق أهدافها.", 743, 32, green);
  // Only a white KSU lockup exists in the repository. Tint its alpha mask
  // for this light surface without changing the original artwork or source file.
  const tinted = document.createElement("canvas");
  tinted.width = ksu.width;
  tinted.height = ksu.height;
  const tc = tinted.getContext("2d");
  if (!tc) throw new Error("Logo canvas unavailable");
  tc.drawImage(ksu, 0, 0);
  tc.globalCompositeOperation = "source-in";
  tc.fillStyle = green;
  tc.fillRect(0, 0, tinted.width, tinted.height);
  drawLogo(tinted, tinted.width, tinted.height, 1440, 132, 132, 79);
  // Verification: the QR opens this certificate's own page on the official site.
  ctx.drawImage(qr, 1444, 746, 84, 84);
  ctx.textAlign = "right";
  ctx.fillStyle = goldText;
  ctx.font = '700 17px "Thmanyah Sans", sans-serif';
  ctx.fillText("امسح الرمز للتحقق من الشهادة", 1428, 778);
  ctx.direction = "ltr";
  ctx.font = '500 14px "Thmanyah Sans", sans-serif';
  ctx.fillText(verifyUrl.replace(/^https?:\/\//, ""), 1428, 804);
  ctx.textAlign = "left";
  ctx.fillStyle = green;
  ctx.font = '500 21px "Thmanyah Sans", sans-serif';
  ctx.fillText("@ETHMAR_SPP", 92, 824);
}

async function qrCanvas(url: string) {
  const { default: QRCode } = await import("qrcode");
  const c = document.createElement("canvas");
  await QRCode.toCanvas(c, url, {
    margin: 0,
    width: 336,
    errorCorrectionLevel: "M",
    color: { dark: BRAND.green, light: BRAND.ivory },
  });
  return c;
}

export function CertificateModal({
  person,
  month,
  onClose,
}: {
  person: FeaturedPerson;
  month: FeaturedMonth;
  onClose: () => void;
}) {
  // Radix mounts dialog content after the first commit, so a plain ref is still
  // null when an effect first runs. A callback ref re-runs painting once the canvas exists.
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const png = useRef<Blob | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "png" | "pdf">("");
  const [copied, setCopied] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  useEffect(() => {
    if (!canvas) return;
    let active = true;
    setReady(false);
    png.current = null;
    void paint(canvas, person, month)
      .then(() => toBlob(canvas, "image/png"))
      .then((blob) => {
        if (!active) return;
        png.current = blob;
        setReady(true);
      })
      .catch(() => {
        if (active) setError("تعذّر عرض الشهادة. حاول إعادة فتحها.");
      });
    return () => {
      active = false;
    };
  }, [canvas, person, month]);
  useEffect(() => {
    try {
      const probe = new File([""], "c.png", { type: "image/png" });
      setCanShareFiles("share" in navigator && Boolean(navigator.canShare?.({ files: [probe] })));
    } catch {
      setCanShareFiles(false);
    }
  }, []);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);
  const baseName = `شهادة-إثمار-${person.name}`;
  const shareUrl = () => certificateUrl(month, person.id);
  async function downloadPng() {
    if (!ready || !png.current) return;
    setError("");
    saveBlob(png.current, `${baseName}.png`);
  }
  async function downloadPdf() {
    if (!ready || !canvas) return;
    setBusy("pdf");
    setError("");
    try {
      saveBlob(await canvasToPdf(canvas), `${baseName}.pdf`);
    } catch {
      setError("تعذّر إنشاء ملف PDF. حاول مرة أخرى.");
    } finally {
      setBusy("");
    }
  }
  async function shareImage() {
    if (!ready || !png.current) return;
    setError("");
    const file = new File([png.current], `${baseName}.png`, { type: "image/png" });
    try {
      await navigator.share({ files: [file], title: "شهادة إثمار" });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      // Share sheet refused: fall back to saving the image.
      saveBlob(png.current, `${baseName}.png`);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setError("");
      setCopied(true);
    } catch {
      setError("تعذّر نسخ الرابط. يمكنك نسخه من شريط العنوان.");
    }
  }
  const action =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-sm font-bold transition hover:bg-mint";
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-deep/80 backdrop-blur-sm" />
        <Dialog.Content
          dir="rtl"
          className="fixed left-1/2 top-1/2 z-[91] max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-ivory p-4 text-emerald shadow-2xl sm:p-6"
        >
          <Dialog.Title className="mb-4 pe-10 font-display text-lg font-bold">
            شهادة تكريم — {person.name}
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            معاينة شهادة التكريم وخيارات التحميل والمشاركة
          </Dialog.Description>
          <Dialog.Close
            aria-label="إغلاق"
            className="absolute end-4 top-4 grid size-9 place-items-center rounded-full border border-gold/50"
          >
            <X className="size-5" />
          </Dialog.Close>
          <div className="relative aspect-video overflow-hidden rounded-xl border border-gold/40 bg-ivory">
            <canvas
              ref={setCanvas}
              role="img"
              className={`h-full w-full ${ready ? "" : "invisible"}`}
              aria-label={`شهادة تكريم ${person.name}`}
            />
            {!ready && !error && (
              <p className="absolute inset-0 grid place-items-center text-sm">
                جاري تجهيز الشهادة...
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-3 text-center text-sm text-red-800">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={downloadPng}
              disabled={!ready}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald px-5 py-2 text-sm font-bold text-ivory disabled:opacity-50"
            >
              <Download className="size-4" />
              تحميل صورة
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              disabled={!ready || busy === "pdf"}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald px-5 py-2 text-sm font-bold text-ivory disabled:opacity-50"
            >
              <FileText className="size-4" />
              {busy === "pdf" ? "جاري التحضير..." : "تحميل PDF"}
            </button>
            {canShareFiles && (
              <button type="button" className={action} onClick={shareImage} disabled={!ready}>
                <Share2 className="size-4" />
                مشاركة الصورة
              </button>
            )}
            <button
              type="button"
              className={action}
              aria-label="مشاركة على X"
              onClick={() =>
                window.open(
                  `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText(person, month))}&url=${encodeURIComponent(shareUrl())}`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
            >
              X
            </button>
            <button
              type="button"
              className={action}
              aria-label="مشاركة على LinkedIn"
              onClick={() =>
                window.open(
                  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl())}`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
            >
              <LinkedinIcon className="size-4" />
            </button>
            <button type="button" className={action} onClick={copy}>
              {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
              {copied ? "تم النسخ" : "نسخ الرابط"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
