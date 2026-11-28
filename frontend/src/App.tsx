import { useEffect, useState } from "react";
import { productApi } from "./services/api";
import type { Product, ProductInput } from "./types/product";

interface CartItem {
  product: Product;
  quantity: number;
}

const CATEGORIES = ["Baju Tidur", "Pakaian Harian", "Pesta"];
const SIZES = ["S", "M", "L", "XL"];

const INITIAL_FORM: ProductInput = {
  name: "",
  category: "Pakaian Harian",
  size: "M",
  price: 0,
  stock: 1,
  image_url: "",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"catalog" | "admin">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter State
  const [filterSize, setFilterSize] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");

  // Cart & Checkout State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [checkingOut, setCheckingOut] = useState<boolean>(false);

  // Admin Form State
  const [formData, setFormData] = useState<ProductInput>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Footer Health Status
  const [isServerOnline, setIsServerOnline] = useState<boolean>(false);

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productApi.getAll({
        size: filterSize || undefined,
        category: filterCategory || undefined,
      });
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error && err.message !== "Failed to fetch"
          ? err.message
          : "Server Backend tidak merespons. Pastikan container Docker atau API sedang berjalan."
      );
    } finally {
      setLoading(false);
    }
  };

  const checkBackendHealth = async () => {
    try {
      const res = await productApi.checkHealth();
      setIsServerOnline(res.status === "healthy");
    } catch {
      setIsServerOnline(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filterSize, filterCategory]);

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  // --- Cart Handlers ---
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOut(true);
    setError(null);
    try {
      for (const item of cart) {
        const newStock = Math.max(0, item.product.stock - item.quantity);
        await productApi.update(item.product.id, { stock: newStock });
      }
      setCart([]);
      setIsCartOpen(false);
      await fetchProducts();
      alert("Pesanan berhasil! Stok produk di database telah diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses checkout.");
    } finally {
      setCheckingOut(false);
    }
  };

  // --- Admin CRUD Handlers ---
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.price < 0 || formData.stock < 0) {
      setError("Pastikan nama baju terisi serta harga dan stok tidak negatif.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (editingId !== null) {
        await productApi.update(editingId, formData);
      } else {
        await productApi.create(formData);
      }
      setFormData(INITIAL_FORM);
      setEditingId(null);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan produk.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      category: product.category,
      size: product.size,
      price: product.price,
      stock: product.stock,
      image_url: product.image_url,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = async (id: number) => {
    if (!confirm("Yakin ingin menghapus baju ini dari katalog?")) return;
    setError(null);
    try {
      await productApi.remove(id);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus produk.");
    }
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-600">KiddoWear</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("catalog")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                activeTab === "catalog"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Katalog Baju
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                activeTab === "admin"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Admin Produk
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-amber-100 text-amber-800 hover:bg-amber-200"
            >
              Keranjang ({totalCartItems})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="font-bold ml-4 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {activeTab === "catalog" ? (
          <>
            {/* Filter Bar */}
            <div className="flex flex-wrap gap-4 mb-6 bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Kategori
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Semua Kategori</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Ukuran
                </label>
                <select
                  value={filterSize}
                  onChange={(e) => setFilterSize(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Semua Ukuran</option>
                  {SIZES.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="text-center py-16 text-slate-500">
                Memuat katalog baju anak...
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-slate-500">
                Tidak ada baju anak yang sesuai dengan filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"
                  >
                    <img
                      src={
                        item.image_url ||
                        "https://placehold.co/400x400?text=KiddoWear"
                      }
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/400x400?text=No+Image";
                      }}
                      className="w-full h-48 object-cover bg-slate-100"
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span>{item.category}</span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded font-semibold text-slate-700">
                            Size {item.size}
                          </span>
                        </div>
                        <h3 className="font-semibold text-slate-800 mb-2">
                          {item.name}
                        </h3>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-bold text-indigo-600">
                            {formatRupiah(item.price)}
                          </span>
                          <span className="text-xs text-slate-500">
                            Stok: {item.stock}
                          </span>
                        </div>
                        <button
                          disabled={item.stock === 0}
                          onClick={() => addToCart(item)}
                          className="w-full py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                          {item.stock === 0 ? "Stok Habis" : "Beli / Pesan"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Admin View */
          <div className="space-y-8">
            <form
              onSubmit={handleAdminSubmit}
              className="bg-white p-6 rounded-xl border border-slate-200 space-y-4"
            >
              <h2 className="text-lg font-semibold">
                {editingId ? "Edit Produk Baju" : "Tambah Produk Baru"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Nama Baju Anak"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={formData.size}
                  onChange={(e) =>
                    setFormData({ ...formData, size: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {SIZES.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Harga (Rp)"
                  min={0}
                  required
                  value={formData.price || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, price: Number(e.target.value) })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Stok"
                  min={0}
                  required
                  value={formData.stock}
                  onChange={(e) =>
                    setFormData({ ...formData, stock: Number(e.target.value) })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  placeholder="URL Gambar (opsional)"
                  value={formData.image_url}
                  onChange={(e) =>
                    setFormData({ ...formData, image_url: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Produk"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData(INITIAL_FORM);
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-200 text-slate-700"
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </form>

            {/* Admin Product Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-3">Produk</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3">Ukuran</th>
                    <th className="p-3">Harga</th>
                    <th className="p-3">Stok</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {products.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">{item.category}</td>
                      <td className="p-3">{item.size}</td>
                      <td className="p-3">{formatRupiah(item.price)}</td>
                      <td className="p-3">{item.stock}</td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(item)}
                          className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(item.id)}
                          className="px-2.5 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 text-xs font-medium"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Simple Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg">Keranjang Belanja</h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                ✕
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Keranjang masih kosong.
              </p>
            ) : (
              <>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.quantity} x {formatRupiah(item.product.price)}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setCart((prev) =>
                            prev.filter((c) => c.product.id !== item.product.id)
                          )
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span>{formatRupiah(totalCartPrice)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-700 disabled:opacity-50"
                >
                  {checkingOut ? "Memproses..." : "Checkout Sekarang"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer with Health Check Indicator */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center text-xs text-slate-500">
          <span>© 2026 KiddoWear Catalog</span>
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isServerOnline ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <span>
              API Server: {isServerOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}