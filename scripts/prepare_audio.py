"""Create the static speech library from licensed archives (see public/audio/CREDITS.txt).
Usage: python scripts/prepare_audio.py [cache directory]. Requires numpy and soundfile >=0.13.
"""
import io
import json
import re
import sys
import zipfile
from pathlib import Path

import numpy as np
import soundfile as sf

cache = Path(sys.argv[1] if len(sys.argv) > 1 else ".local")
out = Path("public/audio")
out.mkdir(parents=True, exist_ok=True)
data = json.loads(Path("src/course.json").read_text("utf8"))
pinyin = zipfile.ZipFile(cache / "pinyin.zip")
pack = zipfile.ZipFile(cache / "mandarin.zip")
base = {Path(x).stem: x for x in pinyin.namelist() if x.endswith(".mp3")}
words, clips, licenses = {}, {}, {}
pins = dict(data["sounds"])
pins.update(dict(吧="ba5", 喔="o1", 休="xiu1", 嗓="sang3", 寨="zhai4",
                 着="zhe5", 们="men5", 啦="la5", 子="zi3", 么="me5", 嗦="suo1", 卜="bu3"))
# Explicit readings for ambiguous labels or neutral endings.
preferred = {"医生":"yi1sheng1","多少":"duo1shao5","后面":"hou4mian4",
             "前面":"qian2mian4","上面":"shang4mian4"}
origins = {"shtooka_caen_tan":"tan", "shtooka_balm_congcong":"cong"}

def clean(text):
    return re.sub(r"[^一-鿿0-9]", "", text)

def store(filename, content, credit):
    samples, sr = sf.read(io.BytesIO(content), dtype="float32")
    if samples.ndim == 2:
        samples = samples.mean(axis=1)
    if len(samples) < sr * .12 or not np.isfinite(samples).all() or np.max(abs(samples)) < .001:
        raise ValueError(filename)
    # Preserve breaths, plosives and the full final tone. Only shorten prolonged silence.
    voiced = np.flatnonzero(abs(samples) >= np.max(abs(samples)) * .006)
    start = max(0, voiced[0] - round(.10 * sr))
    end = min(len(samples), voiced[-1] + round(.16 * sr))
    samples = samples[start:end]
    samples *= min(.82 / np.max(abs(samples)), .12 / (np.mean(samples**2)**.5))
    dest = out / (filename+".mp3")
    sf.write(dest, samples, sr, format="MP3", subtype="MPEG_LAYER_III", compression_level=.40)
    decoded, rate = sf.read(dest)
    assert rate == sr and abs(len(decoded)-len(samples)) < sr*.08 and np.max(abs(decoded))>.005
    licenses[filename] = credit

for f in pack.namelist():
    if not f.endswith(".flac") or Path(f).parent.name not in origins:
        continue
    py, _, text = Path(f).stem.partition("_")
    text = clean(text)
    if text in preferred and py != preferred[text]:
        continue
    words.setdefault(text, []).append((py, f))

def take(filename, entry):
    py, path = entry
    store(filename, pack.read(path), [origins[Path(path).parent.name], Path(path).name])

targets = {clean(w["zh"]) for w in data["rows"]}
chars = set(re.findall("[一-鿿]", "".join(targets)))
need = {pins[c] for c in chars if c in pins} | {p for w in data["rows"] for p in w["pins"] if p}
need.update(["jiao4","hang2","chang2","zhao2","huan2","yao1","de2","yue4","wei4","wei2"])
for pin in sorted(need):
    if pin == "ba5":
        # Audio-CMN's cmn-ba5.mp3 contains unrelated French conversation.
        take(pin, ("ba5", "audio/shtooka_caen_tan/ba5_吧.flac"))
    elif pin in base:
        store(pin, pinyin.read(base[pin]), ["pinyin",pin+".mp3"])
    elif (cache / "chen" / (pin+".mp3")).is_file():
        store(pin, (cache / "chen" / (pin+".mp3")).read_bytes(), ["chen","cmn-"+pin+".mp3"])
    else:
        entry = next((pair for c in chars for pair in words.get(c,[]) if pins.get(c)==pin==pair[0]),None)
        if entry:
            take(pin,entry)
            continue
        if pin!="me5":
            raise ValueError(pin)
for index, text in enumerate(sorted(targets)):
    if len(text)<2 or not words.get(text):
        continue
    py, path = words[text][0]
    name = "w-"+str(index)
    take(name,(py,path))
    clips[text]=name

# Isolate the naturally unstressed final syllable of 什么, with a short fade-in.
assert licenses[clips["什么"]]==["tan","shen2me5_什么.flac"]
a, sr = sf.read(out/(clips["什么"]+".mp3"))
tail = a[int(sr*.58):].copy()
tail[:300] *= np.linspace(0,1,300)
sf.write(out/"me5.mp3",tail,sr)
licenses["me5"]=["tan","shen2me5_什么.flac (final syllable only)"]

def write_index():
    index = {"words":clips, "chars":{c:p for c,p in pins.items() if p in licenses},
             "syllables":sorted(k for k in licenses if not k.startswith("w-"))}
    Path("src/recordings.json").write_text(json.dumps(index,ensure_ascii=False),"utf8")
    (out/"sources.json").write_text(json.dumps(licenses,ensure_ascii=False,indent=1),"utf8")
    print("clips",len(licenses),"words",len(clips),"characters",len(chars & index["chars"].keys()),"missing",chars-index["chars"].keys())
write_index()
