"""The sound of the two inks: wet things, and one note for each of them that becomes a chord. mix_sound.py <out.wav>"""
import sys, wave
import numpy as np
R, L = 48000, 10.6; n = int(R * L); t = np.arange(n) / R; g = np.random.default_rng(9); out = np.zeros(n); ax = lambda d: np.arange(int(R * d)) / R; soft = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
def put(at, x, v=1.): i = int(at * R); x = x[:max(0, n - i)]; out[i:i + len(x)] += x * v
def sweep(f0, f1, d, bend=1.): x = ax(d); f = f0 + (f1 - f0) * (x / d) ** bend; return np.sin(2 * np.pi * np.cumsum(f) / R) * np.sin(np.pi * np.clip(x / d, 0, 1)) ** .7
def bloop(f=300, d=.09): x = ax(d * 2); return np.sin(2 * np.pi * (f * x + f * 5 * x * x)) * np.exp(-x * 22) * np.minimum(1, x / .004)
def goo(d, s=1): x = ax(d); w = soft(g.standard_normal(len(x)), 30) * 2; e = np.maximum(0, np.sin(2 * np.pi * (9 * x + 1.5 * np.sin(x * 8)))) ** 2; return (w * e + .25 * np.sin(2 * np.pi * np.cumsum(120 + 90 * e) / R) * e) * np.sin(np.pi * x / d) * s
def tick(f, d=70): x = ax(.07); return np.sin(2 * np.pi * f * x) * np.exp(-x * d)
def bell(f, d=4, c=1.2): x = ax(c); return sum(np.sin(2 * np.pi * f * k * x) / k ** 1.6 * np.exp(-x * d * (1 + .4 * k)) for k in (1, 2, 3.01)) * np.minimum(1, x / .006)
out += soft(g.standard_normal(n), 260) * .35
for a, f in ((.25, 170), (.65, 215)): put(a, goo(.7), .5); put(a + .05, sweep(f, f * 2.2, .5), .16); put(a + .55, bloop(f * 2), .3)
put(.95, bell(329.6), .22); put(1.35, bell(440), .22)
for a in (1.33, 1.75, 4.88, 5.38, 8.64, 8.86): put(a, tick(900), .22); put(a + .10, tick(1300), .16)
put(1.66, sweep(500, 700, .12), .10); put(1.85, sweep(620, 860, .12), .10); put(2.38, sweep(300, 210, .22), .14); put(2.66, sweep(200, 620, .34, 2), .24)
x = ax(.5); put(3.0, np.sin(2 * np.pi * (110 * x - 60 * x * x)) * np.exp(-x * 9), .9); put(3.0, soft(g.standard_normal(len(x)), 7) * np.exp(-x * 14), .9)
for i in range(9): put(3.05 + i * .085, bloop(240 + 60 * ((i * 5) % 7)), .26)
put(3.1, goo(1.5), .9); x = ax(1.7); put(3.1, np.sin(2 * np.pi * np.cumsum(260 + 70 * np.sin(2 * np.pi * (1.2 + 1.6 * x) * x)) / R) * np.sin(np.pi * x / 1.7), .10)
put(4.05, sweep(150, 420, .55), .22); [put(4.55 + i * .03, bell(f), .15) for i, f in enumerate((329.6, 440, 554.4))]
for a, f in ((5.02, 520), (5.44, 470)): put(a, sweep(f, f * 1.25, .14), .10)
x = ax(1.75); tens = np.sin(2 * np.pi * np.cumsum(130 + 210 * (x / 1.75) ** 1.6 + 7 * np.sin(2 * np.pi * 19 * x)) / R); creak = np.maximum(0, np.sin(2 * np.pi * np.cumsum(16 + 26 * x) / R)) ** 6; put(6.0, (tens * .30 + tens * creak * .5) * np.minimum(1, x / .4) * np.where(x < 1.68, 1, 0), .5); put(6.0, goo(1.5), .5)
x = ax(.9); put(7.74, np.sin(2 * np.pi * np.cumsum(150 + 170 * np.exp(-x * 3) * np.sin(2 * np.pi * 9 * x)) / R) * np.exp(-x * 4.2), .60); put(7.80, soft(g.standard_normal(len(x)), 6) * np.exp(-x * 20), .8); [put(7.9 + i * .07, bloop(300 + 50 * i), .22) for i in range(4)]
[put(8.95 + i * .02, bell(f, 3), .14) for i, f in enumerate((220, 329.6, 440, 554.4))]; put(9.55, sweep(420, 120, .7), .20); put(9.6, goo(.8), .6); put(10.22, bloop(180), .4)
out *= np.clip((L - t) / .15, 0, 1); out = np.tanh(out * 1.3); out *= .89 / np.abs(out).max(); f = wave.open(sys.argv[1], 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((out * 32767).astype('<i2').tobytes()); f.close()
