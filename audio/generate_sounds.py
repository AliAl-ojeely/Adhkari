"""Rebuild the three original, local PCM cues. Python standard library only."""
from pathlib import Path
import math, random, struct, wave

RATE = 44100
ROOT = Path(__file__).resolve().parent

def write(name, seconds, sample):
    frames = bytearray()
    for i in range(int(seconds * RATE)):
        value = max(-0.95, min(0.95, sample(i / RATE)))
        frames.extend(struct.pack('<h', round(value * 32767)))
    with wave.open(str(ROOT / name), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(frames)

def bell(t, frequency, duration=.65):
    if t < 0 or t >= duration: return 0
    attack = min(1, t / .008)
    release = min(1, (duration - t) / .05)
    return attack * release * math.exp(-5 * t / duration) * (math.sin(2 * math.pi * frequency * t) + .20 * math.sin(2 * math.pi * frequency * 2 * t))

# Small wooden tap; no recordings, speech, music, or network dependencies.
write('tick.wav', .085, lambda t: .34 * min(1, t / .0015) * math.exp(-75 * t) * (math.sin(2*math.pi*1100*t) + .28*math.sin(2*math.pi*2450*t)))
write('complete.wav', .82, lambda t: .27 * (bell(t, 660, .52) + bell(t - .17, 880, .65)))
write('reminder.wav', 2.8, lambda t: .31 * sum(bell(t - start, tone, .7) for start, tone in [(0,660),(.28,880),(.58,990),(1.45,660),(1.73,880),(2.03,990)]))
print('Generated tick.wav, complete.wav, reminder.wav')
