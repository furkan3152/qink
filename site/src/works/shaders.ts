import { parts } from './gl'
/** Every shader of the collection. Large, so only pages that draw a cat live load it. */
const files = import.meta.glob('../../../art/glsl/*.glsl', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
for (const [k, v] of Object.entries(files)) parts[k.split('/').pop()!.replace('.glsl', '')] = v
