#!/bin/bash
# npm run final -- <episode>   render final per 150 frame. Aman diulang: potongan yang sudah lengkap dilewati.
# Setelah adegan atau waktu berubah, hapus out/<episode>/potongan/ dahulu.
cd "$(dirname "$0")/.." || exit 1
ID=$1; O=out/$ID; P=$O/potongan; A=public/episode/$ID/audio/campuran.wav
N=$(node -e 'import("./scripts/data.mjs").then(async(m)=>{const d=await m.muat(),e=d.EPISODE[process.argv[1]];if(e)console.log(d.totalFrame(e))})' "$ID")
[ -n "$N" ] || { echo "Episode tidak dikenal: $ID"; exit 1; }
[ -f "$A" ] || { echo "Audio belum ada: npm run audio -- $ID"; exit 1; }
mkdir -p "$P"
utuh() { [ -f "$1" ] && [ "$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -dc 0-9)" = "$2" ]; }
: > "$P/daftar.txt"
for ((a=0;a<N;a+=150)); do b=$((a+149)); ((b>=N)) && b=$((N-1)); n=$((b-a+1)); f=$(printf %05d $a).mp4; echo "file '$f'" >> "$P/daftar.txt"
  utuh "$P/$f" $n && continue
  for coba in 1 2; do npm run -s video -- "$ID" --dari $a --sampai $b --paralel 4 | tail -1; utuh "$O/video.mp4" $n && mv "$O/video.mp4" "$P/$f" && break; done
  utuh "$P/$f" $n || { echo "GAGAL di frame $a"; exit 1; }
done
# waktu frame dihitung ulang (sambungan potongan menambah jeda kecil) dan warna diubah ke BT.709
ffmpeg -v error -y -f concat -safe 0 -i "$P/daftar.txt" -i "$A" -map 0:v -map 1:a -vf "setpts=N/(30*TB),scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" -r 30 -c:v libx264 -preset medium -crf 16 -profile:v high -level 4.0 -c:a aac -b:a 192k -movflags +faststart "$O/final_tmp.mp4" && mv "$O/final_tmp.mp4" "$O/final_1080x1920.mp4" && utuh "$O/final_1080x1920.mp4" $N && echo "FINAL SELESAI $O/final_1080x1920.mp4"
