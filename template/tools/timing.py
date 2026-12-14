#!/usr/bin/env python3
"""map-kit timing: reads story.json and writes everything time-related for the film.
  - assets/js/cuts.js     VO (voice offset), DUR (film length), ALIGN (beat-plan take -> used take, word by word)
  - assets/js/words.json  caption words of the used take
  - assets/audio/voice.wav the used take, one continuous take, never trimmed (48 kHz)
  - assets/audio/music.wav the music bed: levelled to one steady loudness (raw tracks swing 15+ dB), ducked under dips, faded
  - index.html            voice/music/SFX <audio> tags + every duration
All beat and SFX times in story.json are in NARRATION seconds of the plan take; v() maps them to film time.
usage: python3 tools/timing.py"""
import json, os, re, subprocess
import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(HERE, 'assets', 'audio')
CFG = json.load(open(os.path.join(HERE, 'story.json')))
VC = CFG['voice']; MC = CFG.get('music', {})
VO = CFG.get('vo', 0.1)
USED = json.load(open(os.path.join(HERE, VC['words'])))
PLAN = json.load(open(os.path.join(HERE, VC['plan_words']))) if VC.get('plan_words') else USED
# beats planned on one take, film uses another (a re-record, even with lines added or cut): pair up the words both takes share
import difflib
_n = lambda w: re.sub(r'[^a-z0-9]', '', w['w'].lower())
_sm = difflib.SequenceMatcher(a=[_n(w) for w in PLAN], b=[_n(w) for w in USED], autojunk=False)
_pairs = [(PLAN[m.a + k]['s'], USED[m.b + k]['s']) for m in _sm.get_matching_blocks() for k in range(m.size)]
ALIGN = [(0.0, 0.0)] + [p for p in _pairs if p[0] > 0] + [(PLAN[-1]['e'], USED[-1]['e']), (999.0, 999.0 - PLAN[-1]['e'] + USED[-1]['e'])]
ALIGN = [p for i, p in enumerate(ALIGN) if i == 0 or (p[0] > ALIGN[i - 1][0] and p[1] > ALIGN[i - 1][1])]
def a2(s):
    for (x0, y0), (x1, y1) in zip(ALIGN, ALIGN[1:]):
        if s <= x1: return y0 + (s - x0) / (x1 - x0 or 1) * (y1 - y0)
    return s
def v(s): return a2(s) + VO
VOICE_END = CFG.get('voice_end') or PLAN[-1]['e']
DUR = round(v(VOICE_END) + CFG.get('tail', 1.2), 2)
SR = 48000

def music():
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', os.path.join(HERE, MC['raw']), '-t', str(DUR),
                          '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    y = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    if len(y) < DUR * SR: y = np.pad(y, ((0, int(DUR * SR) - len(y)), (0, 0)))     # short track: silence at the end
    hop = SR // 10; n = len(y) // hop + 1
    pw = np.array([np.mean(y[i * hop:i * hop + hop] ** 2) if i * hop < len(y) else 0.0 for i in range(n)])
    lvl = 10 * np.log10(np.convolve(pw, np.ones(30) / 30, 'same') + 1e-10)       # 3 s RMS
    tt = np.arange(n) / 10
    end_from = v(MC['end_from']) if MC.get('end_from') is not None else DUR + 1
    target = np.where(tt < end_from, MC.get('target_db', -21.0), MC.get('end_db', -22.5))
    g = np.clip(target - lvl, -12, 12); g = np.convolve(np.pad(g, 10, mode='edge'), np.ones(21) / 21, 'valid')   # 2 s smoothing
    pts = [(0, MC.get('start_gain', 1.0))]
    if MC.get('fade_in'): pts = [(0, 0), (MC['fade_in'], 1)]
    for d in MC.get('dips', []):                       # [voice t, hold s, floor] : duck hard under a big beat, recover over 2 s
        t0 = v(d[0]); hold = d[1]; fl = d[2] if len(d) > 2 else 0.09
        pts += [(t0 - 0.15, 1), (t0 + 0.15, fl), (t0 + hold, fl), (t0 + hold + 2, 1)]
    fo = MC.get('fade_out', 1.6); pts += [(DUR - fo, 1), (DUR, 0)]
    pts.sort(); beat = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
    gain = 10 ** (g / 20) * beat * 0.9
    out = (y * np.interp(np.arange(len(y)) / SR, tt, gain)[:, None]).astype(np.float32)
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    os.path.join(A, 'music.wav')], input=out.tobytes(), check=True)

def main():
    open(os.path.join(HERE, 'assets/js/cuts.js'), 'w').write(
        f'// written by tools/timing.py from story.json\nexport const VO = {VO}, DUR = {DUR};\n'
        f'export const ALIGN = {json.dumps([[round(a, 3), round(b, 3)] for a, b in ALIGN])};\n')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', os.path.join(HERE, VC['take']), '-ar', str(SR),
                    os.path.join(A, 'voice.wav')], check=True)
    json.dump(USED, open(os.path.join(HERE, 'assets/js/words.json'), 'w'), indent=0)
    if MC.get('raw'): music()
    sfx = CFG.get('sfx', [])
    tags = '\n'.join(f'      <audio id="sfx-{i:02d}" src="assets/audio/{f}" data-start="{v(s):.2f}" data-duration="{d}" data-media-start="0" data-track-index="{20+i}" data-volume="{vol}"></audio>'
                     for i, (f, s, d, vol) in enumerate(sfx))
    p = os.path.join(HERE, 'index.html'); h = open(p).read()
    h = re.sub(r'\n      <audio id="sfx-\d+"[^\n]*', '', h)
    h = re.sub(r'<audio id="voice"[^>]*>', f'<audio id="voice" src="assets/audio/voice.wav" data-start="{VO}" data-duration="{v(VOICE_END) - VO + 0.3:.2f}" data-media-start="0" data-track-index="10" data-volume="1">', h)
    h = re.sub(r'<audio id="music"[^>]*>', f'<audio id="music" src="assets/audio/music.wav" data-start="0" data-duration="{DUR}" data-media-start="0" data-track-index="11" data-volume="{MC.get("volume", 0.085)}">', h)
    if tags: h = h.replace('</audio>\n    </div>\n    <script>', '</audio>\n' + tags + '\n    </div>\n    <script>', 1)
    h = re.sub(r'data-duration="[\d.]+"( data-width="1080" data-height="1920")', f'data-duration="{DUR}"\\1', h)
    h = re.sub(r'(data-composition-src="compositions/map.html"\s+data-start="0" data-duration=")[\d.]+', f'\\g<1>{DUR}', h)
    h = re.sub(r'tl\.set\(\{\}, \{\}, [\d.]+\)', f'tl.set({{}}, {{}}, {DUR})', h)
    open(p, 'w').write(h)
    m = os.path.join(HERE, 'compositions/map.html'); s = open(m).read()
    s = re.sub(r'data-duration="[\d.]+"', f'data-duration="{DUR}"', s); s = re.sub(r'tl\.set\(\{\}, \{\}, [\d.]+\)', f'tl.set({{}}, {{}}, {DUR})', s)
    open(m, 'w').write(s)
    print('DUR', DUR, '| voice end', round(v(VOICE_END), 2), '| sfx', len(sfx))

if __name__ == '__main__':
    main()
