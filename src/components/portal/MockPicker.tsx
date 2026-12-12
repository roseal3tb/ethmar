import { MOCK_LOGINS, MOCK_PASSWORD } from "@/lib/portal/mock-api";

/** Preview-only account picker. Loaded lazily, and only when the portal runs on sample data. */
export default function MockPicker({
  onPick,
}: {
  onPick: (email: string, password: string) => void;
}) {
  return (
    <div className="p-well mt-4 p-4 text-sm">
      <p className="mb-3 font-bold text-[var(--p-gold-soft)]">نسخة معاينة — اختر حسابًا تجريبيًا</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(MOCK_LOGINS).map(([email, name]) => (
          <button
            key={email}
            type="button"
            onClick={() => onPick(email, MOCK_PASSWORD)}
            className="p-btn-ghost min-h-9 px-3 text-[13px]"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
