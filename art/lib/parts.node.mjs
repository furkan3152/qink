import { readFileSync } from 'node:fs'
const dir = new URL('../glsl/', import.meta.url)
export const parts = Object.fromEntries(['common', 'cat', 'props', 'hats_a', 'hats_b', 'neck', 'face', 'mouth', 'place', 'place_a', 'place_b', 'surface', 'portrait', 'post', 'wet'].map(k => [k, readFileSync(new URL(k + '.glsl', dir), 'utf8')]))
