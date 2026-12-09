export default function Footer() {
  return (
    <footer
      id="kontak"
      className="bg-[#06140A] text-white border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5">
            <p className="font-editorial text-2xl font-medium tracking-tight text-white">
              Daily Catering Jogja
            </p>
            <p className="mt-3 text-sm text-white/70 max-w-sm leading-relaxed">
              Catering harian rasa rumahan di Yogyakarta. Masak segar setiap
              pagi untuk kebutuhan personal, keluarga, diet sehat, dan kantor.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs font-semibold tracking-wide text-[#39FF14] mb-3">
              Navigasi
            </p>
            <ul className="space-y-2 text-white/75">
              <li>
                <a href="#beranda" className="hover:text-white transition-colors">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#tentang" className="hover:text-white transition-colors">
                  Tentang Kami
                </a>
              </li>
              <li>
                <a href="#cek-area" className="hover:text-white transition-colors">
                  Cek Area Tercover
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm text-white/75">
            <p className="text-xs font-semibold tracking-wide text-[#39FF14] mb-3">
              Dapur & Pengantaran
            </p>
            <p>Jl. Kaliurang Km 6,5, Sleman, DI Yogyakarta</p>
            <p>Senin – Sabtu · 06.00 – 17.00 WIB</p>
            <p className="pt-1 text-white">dailycateringjogja@gmail.com</p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Daily Catering Jogja. Seluruh hak cipta dilindungi.</p>
          <p>Melayani Kota Yogyakarta, Sleman, dan Bantul Utara</p>
        </div>
      </div>
    </footer>
  );
}
