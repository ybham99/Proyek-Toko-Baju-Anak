import type { HealthResponse, Product, ProductInput } from "../types/product";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Terjadi kesalahan server (${res.status})`);
  }
  return res.json();
}

export const productApi = {
  async checkHealth(): Promise<HealthResponse> {
    const res = await fetch(`${BASE_URL}/health`);
    return handleResponse<HealthResponse>(res);
  },

  async getAll(filters?: { size?: string; category?: string }): Promise<Product[]> {
    const params = new URLSearchParams();
    if (filters?.size) params.append("size", filters.size);
    if (filters?.category) params.append("category", filters.category);

    const query = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`${BASE_URL}/products${query}`);
    return handleResponse<Product[]>(res);
  },

  async create(payload: ProductInput): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<Product>(res);
  },

  async update(id: number, payload: Partial<ProductInput>): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<Product>(res);
  },

  async remove(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: "DELETE",
    });
    await handleResponse(res);
  },
};