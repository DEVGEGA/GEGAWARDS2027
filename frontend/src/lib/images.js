const all = import.meta.glob('../assets/images/*.{webp,png,jpg}', { eager: true, import: 'default' })

// img('hero-olumo') returns the file's address, or undefined if it isn't there yet.
export const img = (name) =>
  Object.entries(all).find(([path]) => path.split('/').pop().replace(/\.\w+$/, '') === name)?.[1]