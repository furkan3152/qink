"""The sound of the film about the checker: a lamp, a scan, a buzzer, a fall, and a good note. mix_notabot.py <out.wav>"""
import sys, wave
import numpy as np
R, L = 48000, 8.4; n = int(R * L); t = np.arange(n) / R; g = np.random.default_rng(5); out = np.zeros(n); ax = lambda d: np.arange(int(R * d)) / R; soft = lambda x, k: np.convolve(x, np.ones(k) / k, 'same'); sq = lambda x: np.tanh(4 * np.sin(x))
def put(at, x, v=1.): i = int(at * R); x = x[:max(0, n - i)]; out[i:i + len(x)] += x * v
def bell(f, d=3, c=1.6): x = ax(c); return sum(np.sin(2 * np.pi * f * k * x) / k ** 1.6 * np.exp(-x * d * (1 + .4 * k)) for k in (1, 2, 3.01)) * np.minimum(1, x / .004)
def knock(f=130, d=26): x = ax(.3); return np.sin(2 * np.pi * (f * x - f * x * x)) * np.exp(-x * d)
def tin(f): x = ax(.5); return sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (9 + 5 * i)) for i, k in enumerate((1, 1.47, 2.09, 2.71))) * .4
def tick(f=2400, d=160): x = ax(.05); return (np.sin(2 * np.pi * f * x) + .6 * g.standard_normal(len(x))) * np.exp(-x * d)
def hum(d, f=100): x = ax(d); return (sq(2 * np.pi * f * x) * .3 + np.sin(2 * np.pi * f * 2 * x) * .4) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .05)
def scan(): x = ax(.75); return np.sin(2 * np.pi * np.cumsum(700 + 900 * x / .75 + 30 * np.sin(2 * np.pi * 24 * x)) / R) * np.sin(np.pi * x / .75) ** .6
out += soft(g.standard_normal(n), 300) * .22
put(.33, knock(300, 60), .5); [put(.35 + a, tick(), v) for a, v in ((0, .5), (.17, .35), (.33, .5))]; put(.68, hum(1.55), .035)
[put(.92 + i * .10, np.sin(2 * np.pi * f * ax(.07)) * np.sin(np.pi * ax(.07) / .07), .10) for i, f in enumerate((990, 740, 1320))]
put(1.35, scan(), .10)
for i in range(3): x = ax(.24); put(2.25 + i * .40, (sq(2 * np.pi * 138 * x) + sq(2 * np.pi * 146 * x)) * np.minimum(1, x / .006) * np.minimum(1, (.24 - x) / .02), .20)
put(2.95, knock(210, 30), .8); x = ax(.5); put(2.97, np.sin(2 * np.pi * np.cumsum(900 * np.exp(-x * 3.2)) / R) * np.sin(np.pi * x / .5), .16)
for a, f, v in ((3.52, 520, .5), (3.63, 760, .36), (3.71, 610, .28), (3.82, 930, .2), (3.90, 700, .12)): put(a, tin(f), v); put(a, knock(120, 40), v)
for i in range(7): put(3.56 + i * .06, tick(1500 + 120 * i, 120), .12)
put(3.85, soft(g.standard_normal(int(R * .45)), 12) * np.sin(np.pi * ax(.45) / .45), .5); put(4.30, knock(150, 22), .9)
put(4.5, scan(), .10); [put(5.35 + a, tick(), v) for a, v in ((0, .5), (.17, .3), (.33, .4))]
for i, f in enumerate((392, 523.3, 659.3, 784)): put(5.66 + i * .07, bell(f), .24)
put(5.68, hum(2.6, 120), .03); x = ax(.95); f = 330 + 260 * np.sin(np.pi * np.clip(x / .8, 0, 1)) ** 1.3; ph = 2 * np.pi * np.cumsum(f) / R; put(6.75, (np.sin(ph) + .55 * np.sin(2 * ph) + .35 * np.sin(3 * ph) * (x < .5)) * np.sin(np.pi * x / .95) ** .8, .13)   # a small meow
out *= np.clip((L - t) / .25, 0, 1); out = np.tanh(out * 1.3); out *= .85 / np.abs(out).max(); f = wave.open(sys.argv[1], 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((out * 32767).astype('<i2').tobytes()); f.close()
