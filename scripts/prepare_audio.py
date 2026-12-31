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
data = json.loads(Path("src/data/course.json").read_text("utf8"))
pinyin = zipfile.ZipFile(cache / "pinyin.zip")
pack = zipfile.ZipFile(cache / "mandarin.zip")
base = {Path(x).stem: x for x in pinyin.namelist() if x.endswith(".mp3")}
words, clips, licenses = {}, {}, {}
pins = dict(data["sounds"])
pins.update(dict(吧="ba5", 喔="o1", 休="xiu1", 嗓="sang3", 寨="zhai4",
                 着="zhe5", 们="men5", 啦="la5", 子="zi3", 么="me5", 嗦="suo1", 卜="bu3"))
# Additional characters in the slide extracts and memory tips.
extra_pins = set()
for token in """
拼pin1 辅fu3 导dao3 用yong4 怕pa4 弄nong4 虚xu1 朗lang3 列lie4 称cheng1
向xiang4 规gui1 则ze2 标biao1 省sheng3 嘴zui3 像xiang4 睁zheng1 微wei1 种zhong3
否fou3 定ding4 况kuang4 描miao2 乔qiao2 活huo2 验yan4 广guang3 脏zang1 直zhi2
鼻bi2 矮ai3 区qu1 状zhuang4 朝chao2 胎tai1 顶ding3 丨shu4 容rong2 搭da1
配pei4 许xu3 齿chi3 宁ning2 巢chao2 网wang3 属shu3 土tu3 存cun2 匠jiang4
曲qu3 尺chi3 凶xiong1 路lu4 使shi3 选xuan3 择ze2 当dang1 填tian2 空kong1
重chong2 叠die2 缀zhui4 短duan3 处chu4 低di1 端duan1 引yin3 全quan2 光guang1
象xiang4 甲jia3 刀dao1 进jin4 安an1 妮ni1 田tian2 反fan3 熟shu2 哌pai4
猜cai1 录lu4 确que4 些xie1 遇yu4 判pan4 错cuo4 叉cha1 啊a1 案an4
团tuan2 祥xiang2 阮ruan3 花hua1 琼qiong2 璜huang2 胜sheng4 犭quan3 苗miao2
""".split():
    extra_pins.add(token[1:])
    pins[token[0]] = token[1:]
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
need = extra_pins | {pins[c] for c in chars if c in pins} | {p for w in data["rows"] for p in w["pins"] if p}
need.update(["jiao4","hang2","chang2","zhao2","huan2","yao1","de2","yue4","wei4","wei2"])
for pin in sorted(need):
    if pin == "hu5":
        # The unstressed 呼 in 称呼, excerpted from Yue Tan's recording.
        path = "audio/shtooka_caen_tan/cheng1hu5_称呼.flac"
        a, sr = sf.read(io.BytesIO(pack.read(path)), dtype="float32")
        if a.ndim == 2:
            a = a.mean(axis=1)
        voiced = np.flatnonzero(abs(a) > np.max(abs(a)) * .012)
        a = a[max(0, voiced[-1] - int(sr * .29)):min(len(a), voiced[-1] + int(sr * .12))].copy()
        a[:int(sr * .015)] *= np.linspace(0, 1, int(sr * .015))
        a *= min(.82 / np.max(abs(a)), .12 / (np.mean(a**2)**.5))
        sf.write(out / "hu5.mp3", a, sr, format="MP3", subtype="MPEG_LAYER_III")
        licenses[pin] = ["tan", "cheng1hu5_称呼.flac (final syllable only)"]
    elif pin == "biao1":
        take(pin, (pin, "audio/shtooka_caen_tan/biao1_标.flac"))
    elif pin == "ba5":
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
# Existing URLs are stable. Assign new files by the first card using the word.
legacy = {clean(w["zh"]) for w in data["rows"][:1296]}
names = {text: "w-"+str(i) for i, text in enumerate(sorted(legacy))}
for row in data["rows"][1296:]:
    names.setdefault(clean(row["zh"]), "card-"+str(row["id"]))
for text, name in names.items():
    if len(text)<2 or not words.get(text):
        continue
    py, path = words[text][0]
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
    Path("src/data/recordings.json").write_text(json.dumps(index,ensure_ascii=False),"utf8")
    (out/"sources.json").write_text(json.dumps(licenses,ensure_ascii=False,indent=1),"utf8")
    print("clips",len(licenses),"words",len(clips),"characters",len(chars & index["chars"].keys()),"missing",chars-index["chars"].keys())
write_index()
