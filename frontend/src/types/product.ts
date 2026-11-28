export interface Product {
  id: number;
  name: string;
  category: string;
  size: string;
  price: number;
  stock: number;
  image_url: string;
  created_at: string;
}

export type ProductInput = Omit<Product, "id" | "created_at">;

export interface HealthResponse {
  status: "healthy" | "unhealthy";
  database: "connected" | "disconnected";
}