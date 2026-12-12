const all = import.meta.glob('../../assets/images/demo/*.{webp,png,jpg}', { eager: true, import: 'default' })

export const demo = (name) =>
  Object.entries(all).find(([path]) => path.split('/').pop().replace(/\.\w+$/, '') === name)?.[1]