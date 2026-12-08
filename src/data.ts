export type Category = 'Todos' | 'Lavado' | 'Protección' | 'Accesorios'

export type Product = {
  id: string
  name: string
  category: Exclude<Category, 'Todos'>
  subtitle: string
  description: string
  image: string
  imageAlt: string
}

export const products: Product[] = [
  { id: 'shampoo', name: 'Shampoo automotriz', category: 'Lavado', subtitle: 'Limpieza exterior', description: 'Una opción de la línea 32 CarWash para acompañar el lavado exterior de tu vehículo.', image: '/images/shampoo.webp', imageAlt: 'Envase de shampoo automotriz 32 CarWash' },
  { id: 'gel', name: 'Gel revividor de neumáticos', category: 'Protección', subtitle: 'Cuidado exterior', description: 'Un producto de cuidado exterior de la línea 32 CarWash. Consultá sus indicaciones en el envase.', image: '/images/gel.webp', imageAlt: 'Envase de gel revividor de neumáticos 32 CarWash' },
  { id: 'mitt', name: 'Manopla de lavado', category: 'Accesorios', subtitle: 'Accesorio', description: 'Accesorio complementario para acompañar tu rutina de lavado.', image: '/images/manopla.webp', imageAlt: 'Manopla de lavado de chenille' },
  { id: 'towel', name: 'Paño de secado', category: 'Accesorios', subtitle: 'Accesorio', description: 'Paño de microfibra para sumar a tu rutina de cuidado automotor.', image: '/images/pano.webp', imageAlt: 'Paño de microfibra para secado' },
  { id: 'pad', name: 'Pad aplicador', category: 'Accesorios', subtitle: 'Accesorio', description: 'Accesorio aplicador para el cuidado del vehículo.', image: '/images/pad.webp', imageAlt: 'Pad aplicador de microfibra' },
]

export const categories: Category[] = ['Todos', 'Lavado', 'Protección', 'Accesorios']

export const links = {
  shop: 'https://tiendadefelipekaisser.mitiendanube.com/',
  instagram: 'https://www.instagram.com/32carwash/',
}

export const site = {
  name: '32 CarWash',
  description: 'Productos de limpieza, mantenimiento y detailing automotor de marca propia y accesorios complementarios. Envíos a todo el país.',
  previewUrl: 'https://tiendadefelipekaisser.mitiendanube.com/',
}
