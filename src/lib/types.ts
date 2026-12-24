export interface ProductDTO {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  description: string;
  fabric: string;
  imageUrl: string;
  rating: number;
  reviews: number;
  isNew: boolean;
}

type ProductRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  description: string;
  fabric: string;
  imageUrl: string;
  rating: number;
  reviews: number;
  isNew: boolean;
};

export function toDTO(row: ProductRow): ProductDTO {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    oldPrice: row.oldPrice ?? null,
    description: row.description,
    fabric: row.fabric,
    imageUrl: row.imageUrl,
    rating: row.rating,
    reviews: row.reviews,
    isNew: row.isNew,
  };
}

export interface CommentDTO {
  id: string;
  text: string;
  userName: string;
  createdAt: string;
}

export interface OrderItemDTO {
  id: string;
  qty: number;
  price: number;
  product: ProductDTO;
}

export interface OrderDTO {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItemDTO[];
}
