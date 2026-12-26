"""Озвучка слов сайта голосом Piper «Thorsten» (de_DE-thorsten-high, запись CC0).
Нужны ffmpeg и node. Модель: https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high (.onnx и .onnx.json)
  uv run --with "piper-tts<2" design/voice.py путь/de_DE-thorsten-high.onnx [--all]
Делает только недостающие файлы, --all переделывает все."""
import json, subprocess, sys, wave, io
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

root = Path(__file__).resolve().parent.parent
out = root / "public/voice"
out.mkdir(parents=True, exist_ok=True)
clips = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e", "import {CLIPS} from './app/game/clips.js';console.log(JSON.stringify([...CLIPS]))"], cwd=root))
voice = PiperVoice.load(sys.argv[1])
# чуть медленнее и ровнее обычной речи: так короткие слова разборчивее
cfg = SynthesisConfig(length_scale=1.2, noise_scale=0.4, noise_w_scale=0.4)

for text, name in clips:
    f = out / f"{name}.mp3"
    if f.exists() and "--all" not in sys.argv:
        continue
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        # без точки в конце голос обрывает одиночное слово
        voice.synthesize_wav(text if text[-1] in ".?!" else text + ".", w, syn_config=cfg)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-af", "loudnorm=I=-18:TP=-2,apad=pad_dur=0.1", "-ar", "24000", "-ac", "1", "-b:a", "48k", str(f)],
                   input=buf.getvalue(), check=True)
keep = {f"{n}.mp3" for _, n in clips}
for f in out.glob("*.mp3"):
    if f.name not in keep:
        f.unlink()
print(len(clips), "файлов,", sum(f.stat().st_size for f in out.glob("*.mp3")) // 1024, "КБ")
