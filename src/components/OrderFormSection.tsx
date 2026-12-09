import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, MessageCircle } from 'lucide-react';
import {
  CATERING_PACKAGES,
  JOGJA_DELIVERY_AREAS,
} from '../data/cateringData';

interface OrderFormSectionProps {
  selectedPackageId: string;
  onChangePackageId: (id: string) => void;
  selectedArea: string | null;
}

const DURATION_OPTIONS = [
  { id: 'coba-3-hari', label: 'Coba 3 Hari', days: 3, discount: 0 },
  { id: 'mingguan-6-hari', label: 'Mingguan (6 Hari)', days: 6, discount: 0.04 },
  { id: '2-minggu-12-hari', label: '2 Minggu (12 Hari)', days: 12, discount: 0.06 },
  { id: 'bulanan-24-hari', label: 'Bulanan (24 Hari)', days: 24, discount: 0.1 },
];

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function OrderFormSection({
  selectedPackageId,
  onChangePackageId,
  selectedArea,
}: OrderFormSectionProps) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [area, setArea] = useState(selectedArea || JOGJA_DELIVERY_AREAS[1]);
  const [durationId, setDurationId] = useState(DURATION_OPTIONS[1].id);
  const [portionCount, setPortionCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<{
    summaryText: string;
    totalEstimate: number;
    waUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedPkg =
    CATERING_PACKAGES.find((p) => p.id === selectedPackageId) ??
    CATERING_PACKAGES[0];

  useEffect(() => {
    if (selectedArea) {
      setArea(selectedArea);
    }
  }, [selectedArea]);

  useEffect(() => {
    if (selectedPkg.id === 'kantor-event' && portionCount < 10) {
      setPortionCount(10);
    } else if (selectedPkg.id !== 'kantor-event' && portionCount === 10) {
      setPortionCount(1);
    }
  }, [selectedPkg.id]);

  const activeDuration =
    DURATION_OPTIONS.find((d) => d.id === durationId) ?? DURATION_OPTIONS[1];

  const rawTotal =
    selectedPkg.pricePerDay * activeDuration.days * portionCount;
  const totalEstimate = Math.round(rawTotal * (1 - activeDuration.discount));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanWa = whatsapp.replace(/[^\d+]/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('Mohon masukkan nama lengkap Anda.');
      return;
    }

    if (cleanWa.length < 9 || cleanWa.length > 15) {
      setErrorMsg('Mohon masukkan nomor WhatsApp yang valid (9–15 digit).');
      return;
    }

    const summaryText = [
      `Halo Daily Catering Jogja, saya ingin memesan paket:`,
      `• Nama: ${cleanName}`,
      `• No. WhatsApp: ${cleanWa}`,
      `• Paket: ${selectedPkg.name}`,
      `• Jumlah Porsi/Hari: ${portionCount}`,
      `• Durasi: ${activeDuration.label}`,
      `• Area Antar: ${area}`,
      `• Catatan/Pantangan: ${notes.trim() || 'Tidak ada'}`,
      `• Estimasi Total: ${formatRupiah(totalEstimate)}`,
    ].join('\n');

    const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(
      summaryText
    )}`;

    setSubmittedOrder({
      summaryText,
      totalEstimate,
      waUrl,
    });
  };

  const handleCopySummary = async () => {
    if (!submittedOrder) return;
    try {
      await navigator.clipboard.writeText(submittedOrder.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="pesan"
      className="relative bg-white border-t border-[#0A2210]/10 py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Summary & Atmospheric Neon Accent Card */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.06em] text-[#117324] mb-3">
              Konsultasi & Pemesanan
            </p>
            <h2
              className="font-editorial text-[#06140A] font-medium tracking-[-0.02em] leading-[1.12] mb-5"
              style={{
                fontSize: 'clamp(2rem, 3.4vw, 2.85rem)',
                textWrap: 'balance',
              }}
            >
              Sesuaikan paket dengan{' '}
              <span className="italic font-normal">kebutuhan Anda</span>
            </h2>
            <p className="text-[15px] text-[#0A200F]/78 leading-relaxed mb-8">
              Pilih paket, atur durasi langganan, dan beri tahu jika ada alergi
              atau preferensi tingkat kepedasan. Tim dapur kami di Yogyakarta
              siap mengonfirmasi jadwal pengantaran pertama Anda.
            </p>

            {/* Selected Package Live Estimate Box */}
            <div
              className="rounded-2xl p-6 md:p-7 border border-[#0A2210]/12"
              style={{
                background:
                  'linear-gradient(145deg, #FFFFFF 0%, #EEFFEA 58%, #C6FFB8 100%)',
              }}
            >
              <p className="text-xs font-medium text-[#0A200F]/65 mb-1">
                Ringkasan Pilihan Paket
              </p>
              <p className="font-editorial text-2xl font-medium text-[#06140A] mb-4">
                {selectedPkg.name}
              </p>

              <div className="space-y-2 text-sm text-[#0A200F]/80 border-t border-[#0A2210]/10 pt-4">
                <div className="flex justify-between gap-4">
                  <span>Harga Dasar</span>
                  <span className="font-medium tabular-nums">
                    {formatRupiah(selectedPkg.pricePerDay)} / hari
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Durasi & Porsi</span>
                  <span className="font-medium tabular-nums">
                    {activeDuration.days} hari × {portionCount} porsi
                  </span>
                </div>
                {activeDuration.discount > 0 && (
                  <div className="flex justify-between gap-4 text-[#0D7A1E]">
                    <span>Potongan Langganan</span>
                    <span className="font-medium tabular-nums">
                      -{Math.round(activeDuration.discount * 100)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#0A2210]/15 flex items-baseline justify-between gap-4">
                <span className="text-sm font-semibold text-[#06140A]">
                  Estimasi Total
                </span>
                <span className="font-editorial text-2xl md:text-3xl font-semibold text-[#06140A] tabular-nums">
                  {formatRupiah(totalEstimate)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Order Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#0A2210]/12 bg-[#FAFCFA] p-6 sm:p-8 md:p-10">
              {submittedOrder ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="w-6 h-6 text-[#119E28] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-editorial text-2xl font-medium text-[#06140A]">
                        Ringkasan Pesanan Siap Dikirim
                      </h3>
                      <p className="text-sm text-[#0A200F]/75 mt-1">
                        Lanjutkan kirim rincian pesanan ini ke WhatsApp admin
                        Daily Catering Jogja untuk konfirmasi alamat dan jadwal
                        antar.
                      </p>
                    </div>
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-sm text-[#06140A] bg-white border border-[#0A2210]/10 rounded-xl p-5 leading-relaxed">
                    {submittedOrder.summaryText}
                  </pre>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={submittedOrder.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#39FF14] text-[#06140A] text-sm font-semibold hover:bg-[#2EE810] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Konfirmasi via WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white border border-[#0A2210]/15 text-[#06140A] text-sm font-medium hover:bg-[#F1F6F1] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                      <span>{copied ? 'Tersalin' : 'Salin Rincian'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmittedOrder(null)}
                      className="px-4 py-3 text-sm font-medium text-[#0A200F]/70 hover:text-[#06140A] underline-offset-4 hover:underline cursor-pointer"
                    >
                      Ubah Pesanan
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="order-name"
                        className="block text-xs font-semibold text-[#06140A] mb-2"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="order-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Ardiansyah Putra"
                        required
                        className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] placeholder:text-[#0A200F]/40 focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="order-wa"
                        className="block text-xs font-semibold text-[#06140A] mb-2"
                      >
                        Nomor WhatsApp
                      </label>
                      <input
                        id="order-wa"
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="0812-3456-7890"
                        required
                        className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] placeholder:text-[#0A200F]/40 tabular-nums focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="order-package"
                        className="block text-xs font-semibold text-[#06140A] mb-2"
                      >
                        Pilihan Paket
                      </label>
                      <select
                        id="order-package"
                        value={selectedPkg.id}
                        onChange={(e) => onChangePackageId(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                      >
                        {CATERING_PACKAGES.map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} ({pkg.packagePriceLabel})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="order-portion"
                        className="block text-xs font-semibold text-[#06140A] mb-2"
                      >
                        Jumlah Porsi per Hari
                      </label>
                      <input
                        id="order-portion"
                        type="number"
                        min={selectedPkg.id === 'kantor-event' ? 10 : 1}
                        max={200}
                        value={portionCount}
                        onChange={(e) =>
                          setPortionCount(
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] tabular-nums focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#06140A] mb-2">
                      Durasi Langganan
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {DURATION_OPTIONS.map((option) => {
                        const active = option.id === durationId;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setDurationId(option.id)}
                            className={`px-3 py-2.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#06140A] text-white border-[#06140A]'
                                : 'bg-white text-[#0A200F]/80 border-[#0A2210]/15 hover:border-[#0A2210]/35'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-area"
                      className="block text-xs font-semibold text-[#06140A] mb-2"
                    >
                      Area Pengantaran Yogyakarta
                    </label>
                    <select
                      id="order-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                    >
                      {selectedArea &&
                        !JOGJA_DELIVERY_AREAS.includes(selectedArea) && (
                          <option value={selectedArea}>{selectedArea}</option>
                        )}
                      {JOGJA_DELIVERY_AREAS.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="order-notes"
                      className="block text-xs font-semibold text-[#06140A] mb-2"
                    >
                      Catatan Khusus / Pantangan (Opsional)
                    </label>
                    <textarea
                      id="order-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Misal: tidak pedas, alergi udang, ganti nasi merah, atau kirim sebelum jam 11.00 WIB"
                      className="w-full rounded-xl bg-white border border-[#0A2210]/15 px-4 py-3 text-sm text-[#06140A] placeholder:text-[#0A200F]/40 focus:outline-none focus:border-[#119E28] focus:ring-2 focus:ring-[#39FF14]/35"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-[#0A200F]/65">
                      Tidak ada pembayaran di muka sebelum jadwal dikonfirmasi.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#06140A] text-white text-sm font-medium hover:bg-[#0D2E15] transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Buat Rincian Pesanan
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
