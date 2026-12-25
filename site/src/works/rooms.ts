/** What the site knows about each room: where the eye should go, which lights are on, and how they fall on the cat. */
export type Vec3 = [number, number, number]
export type Rig = { key: { light: string; from: Vec3; color: string; power: number }[]; rim: { light: string; from: Vec3; color: string; power: number }[]; fill: string }
/** `door`: the same room baked again with the vault door further and further open. */
/** `rig` directions are seen from the cat: x to its left ear on screen right, y up, z towards the viewer. */
export type Room = { id: string; lights: string[]; mix: Record<string, number>; exposure: number; focus: [number, number]; rain: number; rig: Rig; slots: number; bird?: number; door?: string[] }

export const ROOMS: Room[] = [
  {
    id: 'attic', lights: ['lamp', 'moon', 'neon', 'box', 'amb'], mix: { lamp: 1, moon: 1, neon: 1, box: 1.6, amb: 1 }, exposure: 1.6, focus: [262, 150], rain: 1, slots: 0,
    rig: {
      key: [{ light: 'lamp', from: [.75, .85, .55], color: 'ffb050', power: 1.5 }], fill: '42326f',
      rim: [{ light: 'neon', from: [-.95, .20, -.35], color: 'ff4f9a', power: 1.5 }, { light: 'moon', from: [-.9, .45, -.6], color: '9cb8ff', power: 2.6 }],
    },
  },
  {
    id: 'wall', lights: ['lamp', 'moon', 'old', 'amb'], mix: { lamp: 1, moon: 1, old: 1, amb: 1 }, exposure: 1.6, focus: [302, 114], rain: 0, slots: 8,
    rig: {
      key: [{ light: 'lamp', from: [.60, .75, .60], color: 'ffb85a', power: 1.5 }], fill: '42326f',
      rim: [{ light: 'moon', from: [-.90, .40, -.45], color: '8fa6ff', power: 2.2 }, { light: 'old', from: [-.85, -.45, .20], color: '22d8ff', power: .8 }],
    },
  },
  {
    id: 'press', lights: ['lamp', 'moon', 'glow', 'amb'], mix: { lamp: 1, moon: 1, glow: 1, amb: 1 }, exposure: 1.6, focus: [282, 92], rain: 1, slots: 8,
    rig: {
      key: [{ light: 'lamp', from: [.55, .95, .45], color: 'ffae52', power: 1.6 }], fill: '42326f',
      rim: [{ light: 'moon', from: [-.85, .55, -.6], color: '8fa6ff', power: 2.2 }, { light: 'glow', from: [.2, -.7, .3], color: 'ffb01f', power: .8 }],
    },
  },
  {
    id: 'canary', lights: ['lamp', 'moon', 'alarm', 'dawn', 'amb'], mix: { lamp: 1, moon: 1, alarm: 1, dawn: 1, amb: 1 }, exposure: 1.6, focus: [268, 150], rain: 0, slots: 1, bird: .46,
    rig: {
      key: [{ light: 'lamp', from: [.95, .30, .55], color: 'ffb050', power: 1.35 }, { light: 'alarm', from: [.9, .55, .4], color: 'ff2418', power: 2.6 }], fill: '42326f',
      rim: [{ light: 'moon', from: [.35, .65, -.85], color: '9cb8ff', power: 2.4 }, { light: 'dawn', from: [.45, .5, -.8], color: 'ffc02a', power: 3.4 }],
    },
  },
  {
    id: 'cellar', lights: ['lamp', 'cold', 'door', 'amb'], mix: { lamp: 1, cold: 1, door: 1, amb: 1 }, exposure: 1.6, focus: [262, 150], rain: 0, slots: 0, door: Array.from({ length: 10 }, (_, n) => 'cellar_' + String(n + 1).padStart(2, '0')),
    rig: {
      key: [{ light: 'lamp', from: [.70, .55, .65], color: 'ffae52', power: 1.4 }], fill: '42326f',
      rim: [{ light: 'cold', from: [-.80, .60, -.35], color: '9ab4ff', power: 2.4 }, { light: 'door', from: [.35, .20, -.95], color: 'ffc21f', power: 2.2 }],
    },
  },
]
/** `VITE_FRAME` stands in for the size when a picture wider than a room is taken. */
export const [ROOM_W, ROOM_H] = (import.meta.env.VITE_FRAME || '640x300').split('x').map(Number), FLOOR_H = 72
export const roomAt = (id: string) => ROOMS.findIndex(r => r.id === id)
