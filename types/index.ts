export interface ProductImage {
  id?: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductSummary {
  id: string;
  sku: string;
  name: string;
  slug: string;
  regular_price: number;
  offer_price: number | null;
  fabric: string | null;
  colour: string | null;
  occasion: string | null;
  availability: "in_stock" | "out_of_stock" | "made_to_order";
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  wishlist_count: number;
  created_at: string;
  product_images: ProductImage[];
}

export interface ProductDetail extends ProductSummary {
  description: string | null;
  saree_length: string | null;
  blouse_details: string | null;
  work_details: string | null;
  stock_quantity: number;
  status: "draft" | "published" | "archived";
  updated_at: string;
  product_categories: { categories: { name: string; slug: string } | null }[];
}

export interface Taxonomy {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  description: string | null;
  image_path: string;
  destination_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export type StoreSettings = Record<string, string>;
export type ActionState = { error?: string; fieldErrors?: Record<string, string[] | undefined> } | undefined;
