import { useEffect, useRef, useState } from "react";
import { productApi } from "./services/api";
import type { Product, ProductInput } from "./types/product";

interface CartItem {
  product: Product;
  quantity: number;
}

interface ColorVariant {
  name: string;
  bodyBg: string;
  sleeveBg: string;
  trimBg: string;
  tagBg: string;
  textColor: string;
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

const GARMENT_VARIANTS: ColorVariant[][] = [
  [
    { name: "Dino Mint", bodyBg: "bg-emerald-500", sleeveBg: "bg-emerald-600", trimBg: "bg-amber-300", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Sky Blue", bodyBg: "bg-sky-500", sleeveBg: "bg-sky-600", trimBg: "bg-white", tagBg: "bg-sky-600", textColor: "text-white" },
    { name: "Sunny Yellow", bodyBg: "bg-amber-400", sleeveBg: "bg-amber-500", trimBg: "bg-stone-900", tagBg: "bg-amber-500", textColor: "text-stone-900" },
  ],
  [
    { name: "Pastel Rose", bodyBg: "bg-rose-400", sleeveBg: "bg-rose-500", trimBg: "bg-white", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Lavender", bodyBg: "bg-violet-400", sleeveBg: "bg-violet-500", trimBg: "bg-amber-200", tagBg: "bg-violet-600", textColor: "text-white" },
    { name: "Peach Cream", bodyBg: "bg-orange-300", sleeveBg: "bg-orange-400", trimBg: "bg-white", tagBg: "bg-orange-500", textColor: "text-stone-900" },
  ],
  [
    { name: "Midnight Star", bodyBg: "bg-indigo-600", sleeveBg: "bg-indigo-700", trimBg: "bg-amber-300", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Cloud Blue", bodyBg: "bg-sky-400", sleeveBg: "bg-sky-500", trimBg: "bg-white", tagBg: "bg-sky-600", textColor: "text-white" },
  ],
  [
    { name: "Explorer Red", bodyBg: "bg-red-500", sleeveBg: "bg-red-600", trimBg: "bg-white", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Forest Teal", bodyBg: "bg-teal-500", sleeveBg: "bg-teal-600", trimBg: "bg-amber-200", tagBg: "bg-teal-600", textColor: "text-white" },
  ],
  [
    { name: "Royal Navy", bodyBg: "bg-blue-700", sleeveBg: "bg-blue-800", trimBg: "bg-rose-400", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Soft Sand", bodyBg: "bg-amber-200", sleeveBg: "bg-amber-300", trimBg: "bg-stone-800", tagBg: "bg-amber-600", textColor: "text-stone-900" },
  ],
  [
    { name: "Choco Bear", bodyBg: "bg-amber-700", sleeveBg: "bg-amber-800", trimBg: "bg-amber-200", tagBg: "bg-stone-900", textColor: "text-white" },
    { name: "Mint Cream", bodyBg: "bg-emerald-300", sleeveBg: "bg-emerald-400", trimBg: "bg-stone-800", tagBg: "bg-emerald-600", textColor: "text-stone-900" },
  ],
];

const SAMPLE_KIDS_PRODUCTS: Product[] = [
  {
    id: 101,
    name: "Kaos Dino Explorer Anak",
    category: "Pakaian Harian",
    size: "M",
    price: 89000,
    stock: 12,
    image_url: "",
    created_at: new Date().toISOString(),
  },
  {
    id: 102,
    name: "Gaun Pesta Tutu Ribbon",
    category: "Pesta",
    size: "S",
    price: 145000,
    stock: 7,
    image_url: "",
    created_at: new Date().toISOString(),
  },
  {
    id: 103,
    name: "Piyama Bintang Malam Katun",
    category: "Baju Tidur",
    size: "L",
    price: 95000,
    stock: 15,
    image_url: "",
    created_at: new Date().toISOString(),
  },
  {
    id: 104,
    name: "Jersey Sport Kiddo 23",
    category: "Pakaian Harian",
    size: "M",
    price: 110000,
    stock: 9,
    image_url: "",
    created_at: new Date().toISOString(),
  },
  {
    id: 105,
    name: "Kemeja Pesta Little Prince",
    category: "Pesta",
    size: "XL",
    price: 135000,
    stock: 5,
    image_url: "",
    created_at: new Date().toISOString(),
  },
  {
    id: 106,
    name: "Piyama Beruang Hangat",
    category: "Baju Tidur",
    size: "S",
    price: 85000,
    stock: 11,
    image_url: "",
    created_at: new Date().toISOString(),
  },
];

function KidsGarmentItem({
  product,
  itemIndex,
  isExpanded,
  isInspected,
  isDimmed,
  flipAngle,
  selectedVariantIdx,
  onSelectVariant,
}: {
  product: Product;
  itemIndex: number;
  isExpanded: boolean;
  isInspected: boolean;
  isDimmed: boolean;
  flipAngle: number;
  selectedVariantIdx: number;
  onSelectVariant: (idx: number) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const variants = GARMENT_VARIANTS[itemIndex % GARMENT_VARIANTS.length];
  const activeVariant = variants[selectedVariantIdx % variants.length] || variants[0];

  useEffect(() => {
    setImgError(false);
  }, [product.image_url]);

  const hasRealImage =
    !imgError &&
    Boolean(product.image_url) &&
    product.image_url.trim() !== "" &&
    !product.image_url.includes("placehold.co");

  const jerseyNumber = String((product.id % 89) + 10);

  return (
    <div
      className={`relative flex flex-col items-center select-none rack-item-transition ${
        isDimmed ? "blur-md opacity-30 scale-90 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center -mb-1.5 z-20">
        <div className="w-2.5 h-3.5 border-2 border-stone-400 rounded-t-full border-b-0" />
        <div
          className={`h-2.5 bg-amber-700/85 rounded-full shadow-xs rack-item-transition ${
            isExpanded ? (isInspected ? "w-28 sm:w-36" : "w-24 sm:w-32") : "w-5 sm:w-6"
          }`}
        />

        {isInspected && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute left-[92%] sm:left-full top-2 ml-1.5 sm:ml-3 flex items-start gap-1 sm:gap-1.5 z-30"
          >
            {variants.map((variant, vIdx) => {
              const isSelectedTag = vIdx === selectedVariantIdx;
              return (
                <button
                  key={variant.name}
                  type="button"
                  onClick={() => onSelectVariant(vIdx)}
                  title={`Pilih warna ${variant.name}`}
                  className={`group flex flex-col items-center cursor-pointer focus:outline-none ${
                    vIdx % 2 === 0 ? "animate-tag-sway" : "animate-tag-sway-delayed"
                  }`}
                >
                  <div className="w-0.5 h-3 sm:h-3.5 bg-stone-400" />
                  <div
                    className={`w-6 sm:w-8 h-11 sm:h-14 rounded-md ${variant.tagBg} shadow-md border ${
                      isSelectedTag
                        ? "border-white ring-2 ring-stone-900 scale-110"
                        : "border-white/50 opacity-85 hover:opacity-100"
                    } flex flex-col items-center justify-between py-1 sm:py-1.5 px-0.5 sm:px-1 transition-all`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f7f6f2]" />
                    <span className="text-[6px] sm:text-[7px] font-black tracking-tighter text-white uppercase leading-none text-center">
                      {variant.name.split(" ")[0]}
                    </span>
                    <span className="w-2.5 sm:w-3 h-0.5 bg-white/40 rounded-full" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="perspective-1000">
        {hasRealImage ? (
          <div
            style={
              isInspected
                ? { transform: `rotateY(${flipAngle}deg)` }
                : undefined
            }
            className={`relative preserve-3d rack-item-transition ${
              isExpanded
                ? isInspected
                  ? "w-40 h-48 sm:w-56 sm:h-64"
                  : "w-36 h-44 sm:w-52 sm:h-60"
                : "w-9 h-44 sm:w-12 sm:h-60"
            }`}
          >
            <div className="absolute inset-0 backface-hidden flex items-center justify-center">
              <img
                src={product.image_url}
                alt={product.name}
                onError={() => setImgError(true)}
                className={`w-full h-full mix-blend-multiply drop-shadow-md ${
                  isExpanded ? "object-contain" : "object-cover opacity-90"
                }`}
              />
            </div>

            <div
              style={{ transform: "rotateY(180deg)" }}
              className="absolute inset-0 backface-hidden flex flex-col items-center justify-center"
            >
              <img
                src={product.image_url}
                alt={`${product.name} tampak belakang`}
                className="w-full h-full object-contain mix-blend-multiply scale-x-[-1] brightness-95 drop-shadow-md"
              />
              <span className="absolute bottom-2 px-2 py-0.5 rounded-full bg-stone-900/80 text-white text-[9px] sm:text-[10px] font-bold">
                Belakang • Size {product.size}
              </span>
            </div>
          </div>
        ) : (
          <div
            style={
              isInspected
                ? { transform: `rotateY(${flipAngle}deg)` }
                : undefined
            }
            className={`relative preserve-3d rack-item-transition ${
              isExpanded
                ? isInspected
                  ? "w-40 h-48 sm:w-56 sm:h-64"
                  : "w-36 h-44 sm:w-52 sm:h-60"
                : "w-9 h-44 sm:w-12 sm:h-60"
            }`}
          >
            <div
              className={`absolute inset-0 backface-hidden flex flex-col items-center justify-center rounded-t-3xl rounded-b-2xl shadow-md border-2 border-white/80 ${activeVariant.bodyBg} transition-colors duration-300`}
            >
              <div className="absolute top-0 w-9 sm:w-11 h-3.5 sm:h-4 bg-[#f7f6f2] rounded-b-full border-b border-stone-200" />
              <div className="absolute top-0 w-11 sm:w-13 h-4.5 sm:h-5 rounded-b-full border-b-2 border-white/60 -z-0" />

              {isExpanded && (
                <>
                  <div
                    className={`absolute -left-4 sm:-left-5 top-3.5 sm:top-4 w-5.5 sm:w-7 h-20 sm:h-24 ${activeVariant.sleeveBg} rounded-l-2xl -rotate-12 -z-10 border-l-2 border-white/60 transition-colors duration-300`}
                  />
                  <div
                    className={`absolute -right-4 sm:-right-5 top-3.5 sm:top-4 w-5.5 sm:w-7 h-20 sm:h-24 ${activeVariant.sleeveBg} rounded-r-2xl rotate-12 -z-10 border-r-2 border-white/60 transition-colors duration-300`}
                  />
                </>
              )}

              {isExpanded ? (
                <div className="text-center px-3 sm:px-4 space-y-1.5 sm:space-y-2 mt-2">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-white/90 text-[8px] sm:text-[9px] font-black tracking-widest uppercase text-stone-800 shadow-2xs">
                    {product.category}
                  </span>
                  <p
                    className={`font-black text-sm sm:text-lg tracking-tight leading-tight uppercase ${activeVariant.textColor}`}
                  >
                    KIDDOWEAR
                    <br />
                    <span className="text-[10px] sm:text-xs opacity-90">
                      {activeVariant.name}
                    </span>
                  </p>
                  <div
                    className={`mx-auto w-10 sm:w-12 h-1.5 rounded-full ${activeVariant.trimBg}`}
                  />
                </div>
              ) : (
                <div className="h-full w-full flex flex-col justify-center items-center opacity-50">
                  <div className="w-0.5 h-4/5 bg-black/15 rounded-full" />
                </div>
              )}
            </div>

            <div
              style={{ transform: "rotateY(180deg)" }}
              className={`absolute inset-0 backface-hidden flex flex-col items-center justify-center rounded-t-3xl rounded-b-2xl shadow-md border-2 border-white/80 ${activeVariant.bodyBg} transition-colors duration-300`}
            >
              <div className="absolute top-0 w-9 sm:w-11 h-2 bg-[#f7f6f2] rounded-b-full" />

              <div
                className={`absolute -left-4 sm:-left-5 top-3.5 sm:top-4 w-5.5 sm:w-7 h-20 sm:h-24 ${activeVariant.sleeveBg} rounded-l-2xl -rotate-12 -z-10 border-l-2 border-white/60`}
              />
              <div
                className={`absolute -right-4 sm:-right-5 top-3.5 sm:top-4 w-5.5 sm:w-7 h-20 sm:h-24 ${activeVariant.sleeveBg} rounded-r-2xl rotate-12 -z-10 border-r-2 border-white/60`}
              />

              <div className="text-center space-y-1 mt-1">
                <span className="inline-block px-2 py-0.5 rounded bg-black/15 text-[8px] sm:text-[9px] font-extrabold tracking-widest uppercase text-white">
                  SIZE {product.size}
                </span>
                <p
                  className={`font-black text-3xl sm:text-5xl tracking-tighter ${activeVariant.textColor}`}
                >
                  {jerseyNumber}
                </p>
                <p
                  className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-85 ${activeVariant.textColor}`}
                >
                  Kiddo Original
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"catalog" | "admin">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);

  const [selectedRackIndex, setSelectedRackIndex] = useState<number>(0);
  const [inspectedProductId, setInspectedProductId] = useState<number | null>(null);
  const [flipAngle, setFlipAngle] = useState<number>(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [selectedOrderSize, setSelectedOrderSize] = useState<string>("M");

  const rackItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [filterSize, setFilterSize] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [checkingOut, setCheckingOut] = useState<boolean>(false);

  const [formData, setFormData] = useState<ProductInput>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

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
      setIsPreviewMode(false);
      setSelectedRackIndex(0);
      setInspectedProductId(null);
    } catch {
      const filteredSamples = SAMPLE_KIDS_PRODUCTS.filter((item) => {
        const matchSize = filterSize ? item.size === filterSize : true;
        const matchCat = filterCategory ? item.category === filterCategory : true;
        return matchSize && matchCat;
      });
      setProducts(filteredSamples);
      setIsPreviewMode(true);
      setSelectedRackIndex(0);
      setInspectedProductId(null);
      setError(
        "Mode Pratinjau UI — Server Backend belum aktif. Jalankan Docker/API untuk sinkronisasi PostgreSQL."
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

  useEffect(() => {
    const activeEl = rackItemRefs.current[selectedRackIndex];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [selectedRackIndex, inspectedProductId]);

  const handleInspectGarment = (product: Product, index: number) => {
    setSelectedRackIndex(index);
    setInspectedProductId(product.id);
    setFlipAngle(0);
    setSelectedOrderSize(product.size || "M");
  };

  const handleCloseInspection = () => {
    setInspectedProductId(null);
    setFlipAngle(0);
  };

  const addToCart = (product: Product, overrideSize?: string) => {
    if (product.stock <= 0) return;
    const itemToAdd: Product = overrideSize
      ? { ...product, size: overrideSize }
      : product;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === itemToAdd.id);
      if (existing) {
        if (existing.quantity >= itemToAdd.stock) return prev;
        return prev.map((item) =>
          item.product.id === itemToAdd.id
            ? { ...item, product: itemToAdd, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product: itemToAdd, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (isPreviewMode) {
      alert(
        "Mode pratinjau: Jalankan server Backend agar checkout mengurangi stok PostgreSQL."
      );
      return;
    }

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
      alert("Pesanan berhasil! Stok baju anak di database telah diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses checkout.");
    } finally {
      setCheckingOut(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreviewMode) {
      setError("Tidak dapat menyimpan data baru saat server Backend offline.");
      return;
    }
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
    if (isPreviewMode) return;
    if (!confirm("Yakin ingin menghapus baju anak ini dari katalog?")) return;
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

  const rackItems = products.slice(0, 8);
  const activeRackProduct = rackItems[selectedRackIndex] || rackItems[0];
  const isInspectionActive = inspectedProductId !== null;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f6f2] text-stone-900">
      <header className="sticky top-0 z-30 bg-[#f7f6f2]/95 backdrop-blur-md border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCloseInspection}
            className="flex items-center text-left cursor-pointer shrink-0"
          >
            <span className="font-black text-sm sm:text-lg tracking-wider uppercase text-stone-900">
              KIDDOWEAR
            </span>
          </button>

          <nav className="flex items-center bg-white p-0.5 sm:p-1 rounded-full border border-stone-200 shadow-2xs">
            <button
              onClick={() => setActiveTab("catalog")}
              className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "catalog"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Katalog
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "admin"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Admin
            </button>
          </nav>

          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Buka keranjang belanja"
            className="px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold bg-white border border-stone-200 text-stone-900 hover:bg-stone-100 transition-colors flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
          >
            <svg
              className="w-4 h-4 text-stone-700 sm:hidden"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span className="hidden sm:inline">Keranjang</span>
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-stone-900 text-white text-[11px] sm:text-xs">
              {totalCartItems}
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {error && (
          <div className="mb-4 sm:mb-6 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-sm flex justify-between items-center gap-3">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="font-bold hover:underline shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {activeTab === "catalog" ? (
          <div className="space-y-8 sm:space-y-12">
            {!loading && rackItems.length > 0 && activeRackProduct && (
              <section
                onClick={() => {
                  if (isInspectionActive) handleCloseInspection();
                }}
                className="relative bg-white rounded-3xl border border-stone-200/80 px-2 py-6 sm:px-10 sm:py-12 shadow-xs overflow-hidden"
              >
                <div className="flex items-center justify-center relative mb-6 sm:mb-8 px-2">
                  <span className="font-black text-sm sm:text-lg tracking-[0.22em] uppercase text-stone-900">
                    KIDDOWEAR
                  </span>

                  {isInspectionActive && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCloseInspection();
                      }}
                      className="absolute right-1 sm:right-0 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
                    >
                      ✕ Tutup
                    </button>
                  )}
                </div>

                <div className="relative pt-2 pb-2 sm:pb-4">
                  <div
                    className={`absolute top-2 left-3 right-3 h-1 bg-stone-300 rounded-full transition-opacity duration-300 ${
                      isInspectionActive ? "opacity-30" : "opacity-100"
                    }`}
                  />

                  <div className="flex items-start justify-start md:justify-center gap-1.5 sm:gap-3 overflow-x-auto no-scrollbar pb-4 px-8 sm:px-12">
                    {rackItems.map((item, idx) => {
                      const isExpanded = idx === selectedRackIndex;
                      const isThisInspected = inspectedProductId === item.id;
                      const isDimmed = isInspectionActive && !isThisInspected;

                      return (
                        <div
                          key={item.id}
                          ref={(el) => {
                            rackItemRefs.current[idx] = el;
                          }}
                          onMouseEnter={() => {
                            if (!isInspectionActive) {
                              setSelectedRackIndex(idx);
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectGarment(item, idx);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              handleInspectGarment(item, idx);
                            }
                          }}
                          className={`shrink-0 focus:outline-none cursor-pointer rack-item-transition ${
                            isExpanded
                              ? isThisInspected
                                ? "mx-10 sm:mx-14 scale-105 z-20"
                                : "mx-3 sm:mx-5"
                              : ""
                          }`}
                        >
                          <KidsGarmentItem
                            product={item}
                            itemIndex={idx}
                            isExpanded={isExpanded}
                            isInspected={isThisInspected}
                            isDimmed={isDimmed}
                            flipAngle={isThisInspected ? flipAngle : 0}
                            selectedVariantIdx={selectedVariants[item.id] ?? 0}
                            onSelectVariant={(vIdx) =>
                              setSelectedVariants((prev) => ({
                                ...prev,
                                [item.id]: vIdx,
                              }))
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {!isInspectionActive ? (
                  <div className="mt-2 sm:mt-4 px-3 flex flex-col items-center text-center space-y-2.5 sm:space-y-3">
                    <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-stone-400">
                      {activeRackProduct.name} • {formatRupiah(activeRackProduct.price)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInspectGarment(activeRackProduct, selectedRackIndex);
                      }}
                      className="px-5 sm:px-6 py-2.5 rounded-full border border-stone-300 bg-white hover:bg-stone-900 hover:text-white hover:border-stone-900 text-stone-800 text-[11px] font-extrabold tracking-[0.15em] uppercase transition-all shadow-2xs cursor-pointer"
                    >
                      Lihat Ketersediaan
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1 sm:mt-2 pt-3 sm:pt-4 px-4 flex flex-col items-center text-center space-y-3.5 sm:space-y-4 max-w-md mx-auto"
                  >
                    <div>
                      <h2 className="text-sm sm:text-lg font-black uppercase tracking-[0.12em] text-stone-900">
                        {activeRackProduct.name}
                      </h2>
                      <p className="text-xs sm:text-sm font-bold text-stone-600 mt-0.5">
                        {formatRupiah(activeRackProduct.price)} • Stok:{" "}
                        {activeRackProduct.stock}
                      </p>
                    </div>

                    <div className="w-full max-w-[260px] sm:max-w-xs space-y-1.5">
                      <input
                        type="range"
                        min={0}
                        max={180}
                        value={flipAngle}
                        onChange={(e) => setFlipAngle(Number(e.target.value))}
                        aria-label="Putar tampilan baju depan dan belakang"
                        className="w-full closet-slider"
                      />
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-stone-400">
                        <button
                          type="button"
                          onClick={() => setFlipAngle(0)}
                          className={`cursor-pointer py-1 ${
                            flipAngle < 90 ? "text-stone-900" : ""
                          }`}
                        >
                          Depan
                        </button>
                        <span className="py-1">Geser Putar</span>
                        <button
                          type="button"
                          onClick={() => setFlipAngle(180)}
                          className={`cursor-pointer py-1 ${
                            flipAngle >= 90 ? "text-stone-900" : ""
                          }`}
                        >
                          Belakang
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full pt-1">
                      <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-full">
                        {SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelectedOrderSize(sz)}
                            className={`w-8 h-8 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                              selectedOrderSize === sz
                                ? "bg-stone-900 text-white"
                                : "text-stone-600 hover:text-stone-900"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={activeRackProduct.stock === 0}
                        onClick={() =>
                          addToCart(activeRackProduct, selectedOrderSize)
                        }
                        className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-stone-900 text-white hover:bg-stone-800 disabled:bg-stone-300 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                      >
                        {activeRackProduct.stock === 0
                          ? "Stok Habis"
                          : "+ Masukkan Keranjang"}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            <section className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/80">
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-stone-900">
                    Semua Koleksi Baju Anak
                  </h3>
                  <p className="text-[11px] sm:text-xs text-stone-500">
                    Filter berdasarkan kategori atau ukuran si kecil
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full border border-stone-200 rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium bg-[#f7f6f2] focus:outline-none"
                  >
                    <option value="">Kategori</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterSize}
                    onChange={(e) => setFilterSize(e.target.value)}
                    className="w-full border border-stone-200 rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium bg-[#f7f6f2] focus:outline-none"
                  >
                    <option value="">Ukuran</option>
                    {SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        Size {sz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-16 text-stone-500 text-sm">
                  Menyiapkan lemari baju anak...
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 text-stone-500 text-sm">
                  Tidak ada baju anak yang sesuai dengan filter.
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                  {products.map((item, idx) => {
                    const variants =
                      GARMENT_VARIANTS[idx % GARMENT_VARIANTS.length];
                    const activeVar = variants[0];
                    const hasRealImg =
                      item.image_url &&
                      item.image_url.trim() !== "" &&
                      !item.image_url.includes("placehold.co");

                    return (
                      <div
                        key={item.id}
                        className="group bg-white rounded-2xl sm:rounded-3xl border border-stone-200/80 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                      >
                        {hasRealImg ? (
                          <div className="w-full h-36 sm:h-52 bg-[#f7f6f2] p-3 sm:p-4 flex items-center justify-center overflow-hidden">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://placehold.co/400x400?text=KiddoWear";
                              }}
                              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        ) : (
                          <div className="w-full h-36 sm:h-52 bg-[#f7f6f2] flex flex-col items-center justify-center p-3 sm:p-4">
                            <div
                              className={`w-16 h-20 sm:w-24 sm:h-28 rounded-t-2xl rounded-b-xl ${activeVar.bodyBg} flex items-center justify-center shadow-xs border-2 border-white group-hover:scale-105 transition-transform`}
                            >
                              <span
                                className={`font-black text-[9px] sm:text-[10px] uppercase tracking-wider ${activeVar.textColor}`}
                              >
                                {activeVar.name.split(" ")[0]}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-xs mb-1.5 sm:mb-2">
                              <span className="px-2 py-0.5 rounded-full bg-stone-100 font-semibold text-stone-600 truncate max-w-[90px] sm:max-w-none">
                                {item.category}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 font-bold text-amber-900">
                                {item.size}
                              </span>
                            </div>
                            <h4 className="font-bold text-xs sm:text-base text-stone-900 mb-2 sm:mb-3 leading-snug line-clamp-2">
                              {item.name}
                            </h4>
                          </div>

                          <div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 mb-2.5 sm:mb-3">
                              <span className="font-extrabold text-xs sm:text-base text-stone-900">
                                {formatRupiah(item.price)}
                              </span>
                              <span className="text-[10px] sm:text-xs text-stone-500">
                                Stok: {item.stock}
                              </span>
                            </div>
                            <button
                              disabled={item.stock === 0}
                              onClick={() => addToCart(item)}
                              className="w-full py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold bg-stone-900 text-white hover:bg-stone-700 disabled:bg-stone-300 transition-colors cursor-pointer"
                            >
                              {item.stock === 0 ? "Habis" : "+ Keranjang"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* ADMIN VIEW */
          <div className="space-y-6 sm:space-y-8">
            <form
              onSubmit={handleAdminSubmit}
              className="bg-white p-4 sm:p-6 rounded-3xl border border-stone-200/80 space-y-4"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-stone-900">
                {editingId ? "Edit Koleksi Baju Anak" : "Tambah Baju Anak Baru"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                <input
                  type="text"
                  placeholder="Nama Baju Anak"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
                />
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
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
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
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
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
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
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
                />
                <input
                  type="text"
                  placeholder="URL / Path Foto Baju (opsional)"
                  value={formData.image_url}
                  onChange={(e) =>
                    setFormData({ ...formData, image_url: e.target.value })
                  }
                  className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm bg-[#f7f6f2]"
                />
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "+ Tambah ke Rak"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData(INITIAL_FORM);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-stone-200 text-stone-700"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="bg-white rounded-3xl border border-stone-200/80 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm whitespace-nowrap">
                <thead className="bg-stone-100/80 border-b border-stone-200 text-stone-600">
                  <tr>
                    <th className="p-3 sm:p-4">Produk</th>
                    <th className="p-3 sm:p-4">Kategori</th>
                    <th className="p-3 sm:p-4">Ukuran</th>
                    <th className="p-3 sm:p-4">Harga</th>
                    <th className="p-3 sm:p-4">Stok</th>
                    <th className="p-3 sm:p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="p-3 sm:p-4 font-bold text-stone-900">
                        {item.name}
                      </td>
                      <td className="p-3 sm:p-4">{item.category}</td>
                      <td className="p-3 sm:p-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          {item.size}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 font-semibold">
                        {formatRupiah(item.price)}
                      </td>
                      <td className="p-3 sm:p-4">{item.stock}</td>
                      <td className="p-3 sm:p-4 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(item)}
                          className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(item.id)}
                          className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 hover:bg-rose-200 text-xs font-bold"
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

      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="w-10 h-1 bg-stone-200 rounded-full mx-auto sm:hidden" />
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-extrabold text-base sm:text-lg text-stone-900">
                Keranjang Si Kecil
              </h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="text-sm text-stone-500 py-8 text-center">
                Belum ada baju anak di keranjang.
              </p>
            ) : (
              <>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex justify-between items-center text-xs sm:text-sm bg-[#f7f6f2] p-3 rounded-2xl gap-2"
                    >
                      <div>
                        <p className="font-bold text-stone-900">
                          {item.product.name}
                        </p>
                        <p className="text-[11px] sm:text-xs text-stone-500">
                          {item.quantity} x {formatRupiah(item.product.price)} (Size{" "}
                          {item.product.size})
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setCart((prev) =>
                            prev.filter((c) => c.product.id !== item.product.id)
                          )
                        }
                        className="text-xs font-bold text-rose-600 hover:underline shrink-0"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
                <div className="border-t border-stone-100 pt-3 flex justify-between font-extrabold text-sm sm:text-base text-stone-900">
                  <span>Total Belanja</span>
                  <span>{formatRupiah(totalCartPrice)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="w-full py-3 rounded-full bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50"
                >
                  {checkingOut ? "Memproses Pesanan..." : "Checkout Sekarang"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-stone-200/70 py-4 px-4 mt-8 sm:mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] sm:text-xs text-stone-500 text-center">
          <span>© 2026 KiddoWear • Koleksi Pakaian Anak</span>
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isServerOnline ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            <span>API Server: {isServerOnline ? "Online" : "Offline"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}