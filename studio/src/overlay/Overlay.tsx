// Teks dan data di atas gambar 3D. Semua animasi dihitung dari frame.
import React from "react";
import { AbsoluteFill } from "remotion";
import { MEREK as M } from "../sistem/merek";
import { jepit, luncur, type Potongan } from "../sistem/hitung";
import { LEBAR, TINGGI, type Overlay as Data } from "../sistem/tipe";

const angka = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);
const muncul = (f: number, a: number, b: number) => Math.min(luncur((f - a + 1) / 8), luncur((b - f) / 6));
/** masuk dengan sedikit melampaui ukuran akhir */
const lenting = (u: number) => { const x = jepit(u); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
const kartu: React.CSSProperties = { background: M.krem, border: `9px solid ${M.tinta}`, borderRadius: 40, color: M.teks, fontFamily: M.font };
const garis = (w: number): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${M.tinta}`, paintOrder: "stroke fill" });

export const Subtitle: React.FC<{ f: number; potongan: Potongan[] }> = ({ f, potongan }) => {
  const p = potongan.find((x) => f >= x.a && f < x.b);
  if (!p) return null;
  return (
    <div style={{ position: "absolute", left: M.aman.sisi, right: M.aman.sisi, bottom: M.aman.bawah, textAlign: "center", fontFamily: M.font, fontWeight: 800, fontSize: 78, lineHeight: 1.08,
      transform: `scale(${0.92 + 0.08 * lenting((f - p.a + 1) / 5)})`, ...garis(16) }}>
      {p.kata.map((k, i) => <span key={i} style={{ color: f >= k.a && f < k.b ? M.sorot : "#ffffff" }}>{k.teks}{i < p.kata.length - 1 ? " " : ""}</span>)}
    </div>
  );
};

/** tulisan logo: selalu tampil di tempat yang sama, di atas semua transisi */
export const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: M.logo, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ ...kartu, borderWidth: 7, borderRadius: 26, padding: "5px 30px 1px", fontSize: 50, fontWeight: 800, lineHeight: 1.2, letterSpacing: 1, whiteSpace: "nowrap" }}>CERITA <span style={{ color: M.utama }}>MARKET</span></div>
  </div>
);

const Cta: React.FC<{ d: Extract<Data, { jenis: "cta" }>; f: number }> = ({ d, f }) => {
  const g = f - d.a, masuk = (n: number) => ({ opacity: luncur((g - n + 1) / 6), transform: `scale(${0.8 + 0.2 * lenting((g - n + 1) / 9)})` });
  const denyut = g > 50 ? 1 + 0.035 * Math.sin((g - 50) * 0.32) : 1;
  return (
    <div style={{ position: "absolute", top: M.aman.atas + 14, left: M.aman.sisi, right: M.aman.sisi, textAlign: "center", fontFamily: M.font, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ ...kartu, padding: "28px 44px 24px", ...masuk(0) }}>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>{d.tanya}</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: M.teksRedup, marginTop: 10 }}>{d.komentar ?? "Tulis di kolom komentar"}</div>
      </div>
      <div style={masuk(22)}>
        <div style={{ background: M.utama, color: "#fff", border: `9px solid ${M.tinta}`, borderRadius: 60, padding: "12px 56px 6px", fontSize: 66, fontWeight: 800, lineHeight: 1.15, transform: `scale(${denyut})` }}>{d.tombol ?? "+ Ikuti CERITA MARKET"}</div>
      </div>
    </div>
  );
};

const Judul: React.FC<{ d: Extract<Data, { jenis: "judul" }>; f: number }> = ({ d, f }) => (
  <div style={{ position: "absolute", top: M.aman.atas, left: M.aman.sisi, right: M.aman.sisi, textAlign: "center", fontFamily: M.font, opacity: muncul(f, d.a, d.b), transform: `scale(${0.8 + 0.2 * lenting((f - d.a + 1) / 9)})` }}>
    {d.kecil ? <div style={{ display: "inline-block", background: M.utama, color: "#fff", border: `7px solid ${M.tinta}`, borderRadius: 24, padding: "2px 30px", fontSize: 42, fontWeight: 700, marginBottom: 14 }}>{d.kecil}</div> : null}
    <div style={{ color: "#fff", fontSize: 108, fontWeight: 800, lineHeight: 1.0, ...garis(20) }}>{d.teks}</div>
  </div>
);

const Angka: React.FC<{ d: Extract<Data, { jenis: "angka" }>; f: number }> = ({ d, f }) => (
  <div style={{ position: "absolute", top: M.aman.atas + 20, left: M.aman.sisi, right: M.aman.sisi, display: "flex", justifyContent: "center", opacity: muncul(f, d.a, d.b) }}>
    <div style={{ ...kartu, padding: "26px 56px 22px", textAlign: "center", transform: `scale(${0.8 + 0.2 * lenting((f - d.a + 1) / 9)})` }}>
      <div style={{ fontSize: 46, fontWeight: 700, color: M.teksRedup, lineHeight: 1.1 }}>{d.label}</div>
      <div style={{ fontSize: 132, fontWeight: 800, lineHeight: 1.05 }}>{d.awalan ?? ""}{angka(d.dari + (d.ke - d.dari) * luncur((f - d.a - 6) / Math.max(1, Math.min(40, d.b - d.a - 20))))}{d.akhiran ?? ""}</div>
      {d.catatan ? <div style={{ fontSize: 32, fontWeight: 700, color: M.teksRedup }}>{d.catatan}</div> : null}
    </div>
  </div>
);

/** grafik batang satu seri: batang terakhir disorot, sumbu mulai dari nol, nilai ditulis langsung */
const Grafik: React.FC<{ d: Extract<Data, { jenis: "grafik" }>; f: number }> = ({ d, f }) => {
  const W = 800, H = 330, maks = Math.max(...d.data.map((x) => x.nilai)), n = d.data.length, lebar = Math.min(120, (W / n) * 0.56);
  return (
    <div style={{ position: "absolute", top: M.aman.atas, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: muncul(f, d.a, d.b) }}>
      <div style={{ ...kartu, padding: "24px 40px 22px", transform: `translateY(${-40 * (1 - luncur((f - d.a + 1) / 10))}px)` }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.1, maxWidth: W }}>{d.judul}</div>
        <svg width={W} height={H + 130} style={{ display: "block", fontFamily: M.font }}>
          {d.data.map((x, i) => {
            const u = luncur((f - d.a - 8 - i * 7) / 16), h = Math.max(1, (x.nilai / maks) * H * u), cx = (W / n) * (i + 0.5), y = 70 + H - h, r = Math.min(10, h);
            return (
              <g key={i}>
                <path d={`M${cx - lebar / 2} ${70 + H}V${y + r}q0 ${-r} ${r} ${-r}H${cx + lebar / 2 - r}q${r} 0 ${r} ${r}V${70 + H}Z`} fill={i === n - 1 ? M.utama : M.redup} />
                <text x={cx} y={y - 14} textAnchor="middle" fontSize={40} fontWeight={800} fill={M.teks} opacity={jepit((u - 0.6) / 0.4)}>{d.awalan ?? ""}{angka(x.nilai)}{d.akhiran ?? ""}</text>
                <text x={cx} y={70 + H + 48} textAnchor="middle" fontSize={38} fontWeight={700} fill={M.teksRedup}>{x.label}</text>
              </g>
            );
          })}
          <line x1={0} x2={W} y1={70 + H} y2={70 + H} stroke={M.tinta} strokeWidth={5} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 30, fontWeight: 700, color: M.teksRedup, lineHeight: 1.1, maxWidth: W }}>{d.catatan}</div>
      </div>
    </div>
  );
};
export const LapisData: React.FC<{ data?: Data[]; f: number }> = ({ data, f }) => (
  <>{(data ?? []).filter((d) => f >= d.a && f < d.b).map((d, i) => d.jenis === "judul" ? <Judul key={i} d={d} f={f} /> : d.jenis === "cta" ? <Cta key={i} d={d} f={f} /> : d.jenis === "angka" ? <Angka key={i} d={d} f={f} /> : <Grafik key={i} d={d} f={f} />)}</>
);
export const EfekLayar: React.FC<{ iris: number; kilat: number }> = ({ iris, kilat }) => (
  <>
    {iris < 1 ? <svg width={LEBAR} height={TINGGI} style={{ position: "absolute" }}><path fillRule="evenodd" fill={M.tinta} d={`M0 0H${LEBAR}V${TINGGI}H0Z M${LEBAR / 2 - 1110 * iris} 900a${1110 * iris} ${1110 * iris} 0 1 0 ${2220 * iris} 0a${1110 * iris} ${1110 * iris} 0 1 0 ${-2220 * iris} 0Z`} /></svg> : null}
    {kilat > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: kilat }} /> : null}
  </>
);
/** garis bantu area aman, hanya untuk pratinjau (props: panduan) */
export const Panduan: React.FC = () => <div style={{ position: "absolute", inset: `${M.aman.atas}px ${M.aman.sisi}px ${M.aman.bawah}px`, border: "4px dashed #ff2d7a" }} />;
