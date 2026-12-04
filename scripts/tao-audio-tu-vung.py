# -*- coding: utf-8 -*-
"""Dựng AUDIO từ vựng 3 khóa Kaiwa (giọng Keita) -> public/data/audio/kaiwa-tuvung/<mã>.mp3  +  kaiwa/src/utils/vocabAudio.json (khóa -> tên file).

Vì sao có file thật: giọng đọc của trình duyệt (Web Speech) im bặt trên iPhone, còn thẻ <audio> thì chạy ở mọi điện thoại.

Chạy:  python -I -X utf8 scripts/tao-audio-tu-vung.py            (sinh file còn thiếu rồi soát)
       python -I -X utf8 scripts/tao-audio-tu-vung.py --force     (sinh lại tất cả)
       python -I -X utf8 scripts/tao-audio-tu-vung.py --no-asr    (bỏ bước soát bằng nhận dạng giọng nói)
Cần: edge-tts, ffmpeg; soát cần faster-whisper + fugashi/unidic-lite. Cần mạng (edge-tts gọi dịch vụ đọc của Microsoft; chỉ gửi chữ từ vựng).

Nguồn mỗi từ (khóa "<word>|<reading || word>", đúng cột của kaiwa_lessons):
  1. KHO PHÁ ĐẢO — nếu kho audio-local của Phá Đảo có đúng từ + cách đọc (giọng Keita đã soát tay): chép lại (CHỈ ĐỌC bên đó).
  2. EDGE-TTS — còn lại: giọng ja-JP-KeitaNeural đọc CÁCH ĐỌC KANA (không đọc chữ Hán, để không bị đọc nhầm âm).
     Từ có số / chữ Latin (5つめ, EMS) thì đọc theo kana của dữ liệu trọng âm (いつつめ, イーエムエス).
Mọi file: cắt lặng đầu/cuối, chừa 60 ms đầu, chuẩn hóa đỉnh -3 dB, mp3 mono 64 kbps.
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "data", "audio", "kaiwa-tuvung")
MAN = os.path.join(ROOT, "kaiwa", "src", "utils", "vocabAudio.json")
TRONGAM = os.path.join(ROOT, "kaiwa", "src", "utils", "trongam.json")
KHO = r"C:\Users\Admin\Desktop\phá-đảo-tiếng-nhật\audio-local"
VOICE = "ja-JP-KeitaNeural"

KANA_OK = re.compile(r"^[ぁ-ゖァ-ヺー？！、。 ]+$")


def thu_thap():
    """-> {khóa: {word, reading}} từ data/kaiwa-lessons/*.json."""
    ra = {}
    d = os.path.join(ROOT, "data", "kaiwa-lessons")
    for f in sorted(os.listdir(d)):
        if not f.endswith(".json"):
            continue
        for buoi in json.load(open(os.path.join(d, f), encoding="utf-8"))["lessons"]:
            for v in buoi["vocabulary"]:
                w, r = v["word"].strip(), (v.get("reading") or "").strip()
                ra[f"{w}|{r or w}"] = {"word": w, "reading": r}
    return ra


def kana_trong_am(khoa, tg):
    e = tg.get(khoa)
    if not e:
        return None
    return "".join(k for k, _ in e["c"]) if isinstance(e, dict) else e[0]


def van_ban_doc(khoa, item, tg):
    """Chữ đưa cho giọng đọc: luôn là kana."""
    base = (item["reading"] or item["word"]).replace("〜", "").replace("~", "").strip()
    if KANA_OK.match(base):
        return base
    return kana_trong_am(khoa, tg) or base


def ma_tep(khoa):
    return hashlib.sha1(khoa.encode("utf-8")).hexdigest()[:10] + ".mp3"


def ffmpeg(args):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"] + args, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr.strip())
    return r


def do_dinh(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"max_volume:\s*(-?[\d.]+) dB", r.stderr)
    return float(m.group(1)) if m else None


def chuan_hoa(src, dst):
    """Cắt lặng đầu/cuối, chừa 60 ms đầu, đỉnh -3 dB, mp3 mono 64 kbps."""
    cat = "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB"
    tmp = dst + ".tmp.wav"
    ffmpeg(["-i", src, "-af", f"{cat},areverse,{cat},areverse", "-ac", "1", "-ar", "24000", tmp])
    dinh = do_dinh(tmp)
    gain = (-3.0 - dinh) if dinh is not None else 0.0
    ffmpeg(["-i", tmp, "-af", f"volume={gain:.2f}dB,adelay=60:all=1", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", dst])
    os.remove(tmp)


def doc_kho():
    """Chỉ mục kho Phá Đảo: (chữ, cách đọc) -> đường dẫn mp3 chuẩn."""
    p = os.path.join(KHO, "kho.json")
    if not os.path.exists(p):
        return {}
    ra = {}
    for h, e in json.load(open(p, encoding="utf-8"))["entries"].items():
        f = os.path.join(KHO, "kho", h + ".mp3")
        if e.get("loai") == "tu" and os.path.exists(f):
            ra[(e["khoa"], e["doc"])] = f
    return ra


async def sinh_tts(cac_viec, tmpdir):
    import edge_tts

    sem = asyncio.Semaphore(4)

    async def mot(khoa, van_ban):
        out = os.path.join(tmpdir, ma_tep(khoa) + ".raw.mp3")
        last = "rỗng"
        for lan in range(4):
            try:
                async with sem:
                    await edge_tts.Communicate(van_ban, VOICE).save(out)
                if os.path.getsize(out) > 1000:
                    return khoa, out
            except Exception as ex:  # noqa
                last = ex
            await asyncio.sleep(1 + lan)
        print(f"  LỖI sinh {khoa}: {last}")
        return khoa, None

    return dict(await asyncio.gather(*(mot(k, t) for k, t in cac_viec)))


# ---- soát bằng nhận dạng giọng nói: nghe lại file rồi so với cách đọc mong đợi ----
def hira(s):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def khung(s):
    """Chuỗi kana -> dạng so sánh: hiragana, bỏ dấu câu, gộp trường âm."""
    s = hira(re.sub(r"[\s、。？！?!,.・〜~「」]", "", s))
    s = re.sub(r"([あかさたなはまやらわがざだばぱぁゃ])あ+", r"\1あ", s)
    s = s.replace("ー", "")
    s = re.sub(r"(?<=[おこそとのほもよろをごぞどぼぽょ])う", "", s)
    s = re.sub(r"(?<=[えけせてねへめれげぜでべぺ])い", "", s)
    return s


def doc_pcm(path):
    """mp3 -> mảng float32 16 kHz (tự giải mã bằng ffmpeg: bản PyAV đang cài không khớp faster-whisper)."""
    import numpy as np

    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


def soat_asr(files):
    """files: {khóa: (đường dẫn mp3, kana mong đợi)} -> danh sách lệch."""
    from faster_whisper import WhisperModel
    import fugashi

    tagger = fugashi.Tagger()
    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
    lech = []
    for i, (khoa, (path, mong)) in enumerate(sorted(files.items()), 1):
        segs, _ = model.transcribe(doc_pcm(path), language="ja", beam_size=3, condition_on_previous_text=False, temperature=0.0)
        text = "".join(s.text for s in segs).strip()
        kana = "".join((getattr(t.feature, "kana", None) or t.surface) for t in tagger(text))
        a, b = khung(kana), khung(mong)
        if a != b:
            # cho lệch nhẹ (nhận dạng đoán chữ Hán khác): so theo độ dài chung
            same = sum(1 for x, y in zip(a, b) if x == y)
            if not b or same / max(len(a), len(b)) < 0.7:
                lech.append((khoa, mong, text, kana))
        if i % 50 == 0:
            print(f"  soát {i}/{len(files)}", flush=True)
    return lech


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-asr", action="store_true")
    args = ap.parse_args()

    tg = json.load(open(TRONGAM, encoding="utf-8"))
    tu = thu_thap()
    kho = doc_kho()
    os.makedirs(OUT, exist_ok=True)
    manifest, nguon, can_tts, soat = {}, {}, [], {}

    for khoa, it in sorted(tu.items()):
        dst = os.path.join(OUT, ma_tep(khoa))
        w, r = it["word"], it["reading"]
        src_kho = kho.get((w, r)) or kho.get((w, r or w)) or (kho.get((w, "")) if not r else None)
        if os.path.exists(dst) and not args.force:
            manifest[khoa] = ma_tep(khoa)
            nguon[khoa] = "co-san"
            continue
        if src_kho:
            chuan_hoa(src_kho, dst)
            manifest[khoa] = ma_tep(khoa)
            nguon[khoa] = "kho-pha-dao"
        else:
            can_tts.append((khoa, van_ban_doc(khoa, it, tg)))

    if can_tts:
        print(f"Sinh {len(can_tts)} từ bằng {VOICE} ...", flush=True)
        tmpdir = tempfile.mkdtemp(prefix="kaiwa-tts-")
        try:
            raw = asyncio.run(sinh_tts(can_tts, tmpdir))
            for khoa, path in raw.items():
                if not path:
                    continue
                dst = os.path.join(OUT, ma_tep(khoa))
                chuan_hoa(path, dst)
                manifest[khoa] = ma_tep(khoa)
                nguon[khoa] = "edge-tts"
        finally:
            shutil.rmtree(tmpdir, ignore_errors=True)

    # soát: nghe lại các file edge-tts (file chép từ kho Phá Đảo vốn đã soát tay, chạy lại thì cũng soát luôn cho chắc)
    if not args.no_asr:
        for khoa, n in nguon.items():
            if n in ("edge-tts", "co-san"):
                soat[khoa] = (os.path.join(OUT, manifest[khoa]), kana_trong_am(khoa, tg) or van_ban_doc(khoa, tu[khoa], tg))
        if soat:
            print(f"Soát {len(soat)} file bằng nhận dạng giọng nói ...", flush=True)
            lech = soat_asr(soat)
            print(f"Lệch: {len(lech)}/{len(soat)}")
            for khoa, mong, text, kana in lech:
                print(f"  {khoa}\tmong={mong}\tnghe={text} ({kana})")

    thieu = [k for k in tu if k not in manifest]
    with open(MAN, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(dict(sorted(manifest.items())), fh, ensure_ascii=False, separators=(",", ":"))
        fh.write("\n")
    dem = {}
    for n in nguon.values():
        dem[n] = dem.get(n, 0) + 1
    tong = sum(os.path.getsize(os.path.join(OUT, f)) for f in set(manifest.values()))
    print(f"từ vựng khác nhau: {len(tu)} | có audio: {len(manifest)} | thiếu: {len(thieu)} | nguồn: {dem} | {tong // 1024} KB")
    for k in thieu:
        print("  THIẾU", k)


if __name__ == "__main__":
    main()
