import { useEffect, useRef, useState } from "react";
import { Check, Download, Link2, Linkedin, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import logo from "@/assets/ethmar-logo.png";
import ksuLogo from "@/assets/ksu-spp-lockup.png";
import { featuredPeriod, type FeaturedMonth, type FeaturedPerson } from "@/data/featured";

const W = 1600;
const H = 900;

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
  const [ethmar, ksu] = await Promise.all([loadImage(logo), loadImage(ksuLogo)]);
  await Promise.all([
    document.fonts.load("800 64px Cairo"),
    document.fonts.load("700 56px Cairo"),
    document.fonts.load("400 32px Tajawal"),
    document.fonts.load("700 30px Tajawal"),
  ]);
  await document.fonts.ready;
  canvas.width = W * 2;
  canvas.height = H * 2;
  ctx.scale(2, 2);
  const green = "#063B2D";
  const gold = "#C6A45C";
  const ivory = "#F6F5EF";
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
  for (const [x, y, dx, dy] of [[49, 49, 1, 1], [1551, 49, -1, 1], [49, 851, 1, -1], [1551, 851, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 32);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 32, y);
    ctx.stroke();
  }
  function drawLogo(img: CanvasImageSource, width: number, height: number, cx: number, cy: number, maxW: number, maxH: number) {
    const scale = Math.min(maxW / width, maxH / height);
    ctx!.drawImage(img, cx - width * scale / 2, cy - height * scale / 2, width * scale, height * scale);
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
  function text(value: string, y: number, size: number, color: string, weight = 400, family = "Tajawal", max = 1300) {
    ctx!.fillStyle = color;
    ctx!.font = `${weight} ${size}px ${family}, sans-serif`;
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
  text("شهادة تكريم", 220, 27, "#83682F", 700);
  text("متميزين إثمار", 289, 72, green, 800, "Cairo");
  rule(350, 280);
  if (period) text(`شهر ${period}`, 386, 29, green, 700);
  text("تُمنح هذه الشهادة إلى", 437, 32, "#83682F");
  text(person.name, 527, 62, green, 700, "Cairo", 1200);
  rule(585, 650);
  text(person.title, 625, 29, green, 700);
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
  ctx.direction = "ltr";
  ctx.textAlign = "left";
  ctx.fillStyle = green;
  ctx.font = "500 21px Tajawal, sans-serif";
  ctx.fillText("@ETHMAR_SPP", 92, 824);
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (canvas)
      void paint(canvas, person, month)
        .then(() => {
          if (active) setReady(true);
        })
        .catch(() => {
          if (active) setError("تعذّر عرض الشهادة. حاول إعادة فتحها.");
        });
    return () => {
      active = false;
    };
  }, [person, month]);
  const shareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("c", person.id);
    return url.toString();
  };
  async function download() {
    const canvas = canvasRef.current;
    if (!ready || !canvas) return;
    setBusy(true);
    setError("");
    try {
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG unavailable"))), "image/png"),
      );
      const filename = `شهادة-إثمار-${person.name}.png`;
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "شهادة إثمار" });
          return;
        } catch (e) {
          if (e instanceof Error && e.name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setError("تعذّر تحميل الشهادة. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
    } catch {
      setError("تعذّر نسخ الرابط. يمكنك نسخه من شريط العنوان.");
    }
  }
  const action =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#C6A45C]/50 px-4 py-2 text-sm font-bold transition hover:bg-[#C8DED3]";
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#031F19]/80 backdrop-blur-sm" />
        <Dialog.Content
          dir="rtl"
          className="fixed left-1/2 top-1/2 z-[91] max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#F6F5EF] p-4 text-[#063B2D] shadow-2xl sm:p-6"
        >
          <Dialog.Title className="mb-4 pe-10 font-display text-lg font-bold">
            شهادة تكريم — {person.name}
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            معاينة شهادة التكريم وخيارات التحميل والمشاركة
          </Dialog.Description>
          <Dialog.Close
            aria-label="إغلاق"
            className="absolute end-4 top-4 grid size-9 place-items-center rounded-full border border-[#C6A45C]/50"
          >
            <X className="size-5" />
          </Dialog.Close>
          <div className="relative aspect-video overflow-hidden rounded-xl border border-[#C6A45C]/40 bg-[#E8EBE4]">
            <canvas
              ref={canvasRef}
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
              onClick={download}
              disabled={!ready || busy}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#063B2D] px-5 py-2 text-sm font-bold text-[#F6F5EF] disabled:opacity-50"
            >
              <Download className="size-4" />
              {busy ? "جاري التحضير..." : "تحميل الشهادة"}
            </button>
            <button
              type="button"
              className={action}
              aria-label="مشاركة على X"
              onClick={() =>
                window.open(
                  `https://twitter.com/intent/tweet?text=${encodeURIComponent((featuredPeriod(month) ? `من متميزي شهر ${featuredPeriod(month)} في مبادرة إثمار` : "من متميزي مبادرة إثمار"))}&url=${encodeURIComponent(shareUrl())}`,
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
              <Linkedin className="size-4" />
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
