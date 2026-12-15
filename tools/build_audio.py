#!/usr/bin/env python3
"""Hörtexte zusammensetzen.

Aufruf:  python3 tools/build_audio.py <ordner-mit-spuren>
Erwartet im Ordner die Spuren als <text>-<sprecher>.mp3 (Namen wie in tools/audio-manifest.json).
Schneidet jede Spur an Pausen ≥ 1,3 s (die Sprechpausen sind 1,5 s; kürzere Pausen innerhalb eines Satzes bleiben erhalten) in einzelne Sätze, setzt die Gespräche in der richtigen
Reihenfolge zusammen und schreibt audio/<text>.mp3 (normal) und audio/<text>-lento.mp3 (langsam, 80 %).
Benötigt ffmpeg.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAN = json.loads((ROOT / 'tools' / 'audio-manifest.json').read_text())

def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True)

def split(track: Path, tmp: Path):
    out = run('ffmpeg', '-hide_banner', '-i', str(track), '-af', 'silencedetect=noise=-40dB:d=1.3', '-f', 'null', '-').stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(track)).stdout)
    cuts, pos = [], 0.0
    for s, e in zip(starts, ends):
        if s - pos > 0.3:
            cuts.append((pos, s + 0.15))
        pos = max(e - 0.15, 0)
    if dur - pos > 0.3:
        cuts.append((pos, dur))
    parts = []
    for i, (a, b) in enumerate(cuts):
        p = tmp / f'{track.stem}-{i}.wav'
        run('ffmpeg', '-y', '-hide_banner', '-i', str(track), '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-ar', '44100', '-ac', '1', str(p))
        parts.append(p)
    return parts

def main(src, only=None):
    src = Path(src)
    outdir = ROOT / 'audio'
    outdir.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        gap = tmp / 'gap.wav'
        run('ffmpeg', '-y', '-hide_banner', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.6', str(gap))
        for text, order in MAN['order'].items():
            if only and text != only:
                continue
            pieces = {}
            for spk in set(order):
                f = src / f'{text}-{spk}.mp3'
                if not f.exists():
                    sys.exit(f'Fehlt: {f}')
                pieces[spk] = split(f, tmp)
            seq, used = [], {k: 0 for k in pieces}
            for spk in order:
                if len(order) == 1:
                    # Monolog: ganze Spur
                    seq.extend(pieces[spk]); break
                seq.append(pieces[spk][used[spk]]); used[spk] += 1
                seq.append(gap)
            for spk, n in used.items():
                if len(order) > 1 and n != len(pieces[spk]):
                    print(f'Warnung: {text}-{spk}: {len(pieces[spk])} Abschnitte gefunden, {n} gebraucht')
            lst = tmp / f'{text}.txt'
            lst.write_text(''.join(f"file '{p}'\n" for p in seq))
            full = tmp / f'{text}.wav'
            run('ffmpeg', '-y', '-hide_banner', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(full))
            run('ffmpeg', '-y', '-hide_banner', '-i', str(full), '-codec:a', 'libmp3lame', '-b:a', '64k', str(outdir / f'{text}.mp3'))
            run('ffmpeg', '-y', '-hide_banner', '-i', str(full), '-filter:a', 'atempo=0.8', '-codec:a', 'libmp3lame', '-b:a', '64k', str(outdir / f'{text}-lento.mp3'))
            print('ok', text)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'tracks', sys.argv[2] if len(sys.argv) > 2 else None)
