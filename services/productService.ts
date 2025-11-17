
import { Product } from '../types';

const MOCK_PRODUCTS: Product[] = [
  { id: '8901234567890', name: 'Maçãs Fuji (Kg)', price: 8.99, imageUrl: 'https://picsum.photos/id/1080/200/200' },
  { id: '8902345678901', name: 'Leite Integral 1L', price: 4.50, imageUrl: 'https://picsum.photos/id/292/200/200' },
  { id: '8903456789012', name: 'Pão de Forma', price: 6.25, imageUrl: 'https://picsum.photos/id/312/200/200' },
  { id: '8904567890123', name: 'Café em Pó 500g', price: 15.80, imageUrl: 'https://picsum.photos/id/30/200/200' },
  { id: '8905678901234', name: 'Arroz Branco 5kg', price: 22.00, imageUrl: 'https://picsum.photos/id/431/200/200' },
  { id: '8906789012345', name: 'Feijão Carioca 1kg', price: 7.99, imageUrl: 'https://picsum.photos/id/454/200/200' },
  { id: '8907890123456', name: 'Óleo de Soja 900ml', price: 9.50, imageUrl: 'https://picsum.photos/id/42/200/200' },
  { id: '8908901234567', name: 'Refrigerante 2L', price: 8.00, imageUrl: 'https://picsum.photos/id/991/200/200' },
  { id: '8909012345678', name: 'Sabonete', price: 2.50, imageUrl: 'https://picsum.photos/id/1025/200/200' },
  { id: '8901122334455', name: 'Shampoo 400ml', price: 18.75, imageUrl: 'https://picsum.photos/id/1069/200/200' },
];

export const getProductById = (id: string): Product | undefined => {
  return MOCK_PRODUCTS.find(p => p.id === id);
};

export const getRandomProduct = (): Product => {
    const randomIndex = Math.floor(Math.random() * MOCK_PRODUCTS.length);
    return MOCK_PRODUCTS[randomIndex];
}

export const getAllProducts = (): Product[] => {
    return MOCK_PRODUCTS;
}
