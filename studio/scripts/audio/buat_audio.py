# Membuat campuran.wav dari rencana JSON (ditulis scripts/audio.mjs): efek suara + musik sintetis, ditambah narasi bila filenya ada.
# Narasi TIDAK pernah dibuat di sini. Bunyi dibuat dengan sfx_gen.py, instruments.py, dan dsp.py milik skill (numpy + scipy).
import json, subprocess, sys
from pathlib import Path
import numpy as np
from dsp import SR, bp, dbg, fades, integrated, modal, ns, place, read_wav, rng, st, true_peak, write_wav
import instruments as I
import sfx_gen as G

R = json.loads(Path(sys.argv[1]).read_text())
N = ns(R["durasi"])


def bunyi(jenis, i):
    r = rng(100 + i)
    if jenis == "wus": return G.whoosh(0.5, r)
    if jenis == "pop": return modal(0.18, [(520, 1, 0.03), (1040, 0.4, 0.015)], r, glide=0.6, glide_tau=0.03)
    if jenis == "langkah": return G.stroll_step(r)
    if jenis == "tepuk": return G.applause(1.4, r)
    if jenis == "dentum": return I.timpani(82, 0.9, r, 1.2)
    if jenis == "koin":
        b = np.zeros((2, ns(0.4)))
        for k in range(3): place(b, G.clink(r, 2400 + 500 * k, 0.2), 0.05 * k, 0.8 ** k)
        return b
    if jenis == "klik": return st(read_wav(R["klik"])[0]) if R.get("klik") else modal(0.08, [(2100, 1, 0.012), (3400, 0.5, 0.008)], r)
    raise SystemExit(f"Jenis sfx tidak dikenal: {jenis}")


def puncak(x, db):
    m = np.max(np.abs(x))
    return st(x) * (dbg(db) / m if m > 0 else 0)


def berkas(p):
    """musik milik pengguna (wav 48 kHz), dipotong sepanjang video dengan pudar di akhir"""
    x = st(read_wav(p)[0])[:, :N]
    b = np.zeros((2, N)); b[:, : x.shape[1]] = x
    return fades(b, 0.02, min(2.0, R["durasi"] / 4))


def musik(suasana):
    """petikan ringan 100 bpm dengan bas dan pad; hangat = C Am F G, tegang = Am F Dm E"""
    b, r, beat = np.zeros((2, N)), rng(7), 0.6
    A = {"hangat": [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])],
         "tegang": [(45, [57, 60, 64]), (41, [57, 60, 65]), (38, [57, 62, 65]), (40, [56, 59, 64])]}[suasana]
    bar = 0
    while bar * 4 * beat < R["durasi"]:
        t0, (bas, c) = bar * 4 * beat, A[bar % 4]
        place(b, I.pad([I.m2f(m) for m in c], 4 * beat, 0.5, r), t0, 0.012)
        for k in (0, 2): place(b, I.pluck(I.m2f(bas), 0.8, r, 1.0, 0.3), t0 + k * beat, 0.5)
        for k in range(8): place(b, I.pluck(I.m2f(c[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12), 0.5, r, 0.6), t0 + k * beat / 2, 0.3)
        for k in (1, 3): place(b, I.brush(0.4, r), t0 + k * beat, 0.3)
        bar += 1
    return fades(b, 0.02, min(0.8, R["durasi"] / 4))


mix = np.zeros((2, N))
suara = None
if R["narasi"]:
    tmp = Path(sys.argv[1]).with_name("narasi_48k.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", R["narasi"], "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(tmp)], check=True)
    v = st(read_wav(str(tmp))[0])
    if v.shape[1] > N: print(f"PERINGATAN: narasi {v.shape[1] / SR:.2f} dtk lebih panjang dari video {R['durasi']:.2f} dtk dan akan terpotong")
    v = v * dbg(-16 - integrated(v)); suara = np.zeros((2, N)); place(suara, v, 0)
    mix += suara
if R["musik"]:
    m = berkas(R["musik"]["file"]) if R["musik"].get("file") else musik(R["musik"]["suasana"]); m *= dbg(-24 + R["musik"].get("db", 0) - integrated(m))
    if suara is not None:  # musik turun 5 dB selama narasi terdengar
        w = ns(0.12); env = np.convolve(np.abs(suara).mean(0), np.ones(w) / w, "same") > dbg(-42)
        halus = ns(0.25); m = m * (1 - (1 - dbg(-5)) * np.convolve(env.astype(float), np.ones(halus) / halus, "same"))
    mix += m
for i, s in enumerate(R["sfx"]): place(mix, puncak(bunyi(s["jenis"], i), -14 + s.get("db", 0)), s["t"])
if not np.any(mix): raise SystemExit("Tidak ada bunyi untuk dicampur")
L = integrated(mix)
g = -15 - L if np.isfinite(L) else 0
batas = dbg(-1.5)
mix = mix * dbg(g)
if np.max(np.abs(mix)) > batas * 0.7:  # pembatas lunak di atas 70 % batas
    a = np.abs(mix); lutut = batas * 0.7; lebih = a > lutut
    mix[lebih] = np.sign(mix[lebih]) * (lutut + (batas - lutut) * np.tanh((a[lebih] - lutut) / (batas - lutut)))
write_wav(R["keluar"], mix)
print(f"campuran: {N / SR:.2f} dtk, {integrated(mix):.1f} LUFS, puncak {true_peak(mix):.1f} dBTP, {len(R['sfx'])} sfx, musik {'ya' if R['musik'] else 'tidak'}, narasi {'ya' if suara is not None else 'TIDAK ADA'}")
