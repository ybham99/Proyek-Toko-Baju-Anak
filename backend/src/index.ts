import express, { Request, Response } from "express";
import cors from "cors";
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = Number(process.env.FLASK_PORT || process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || "db",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.POSTGRES_DB || "kiddowear_db",
  user: process.env.POSTGRES_USER || "kiddowear_user",
  password: process.env.POSTGRES_PASSWORD || "kiddowear_pass",
});

// 1. Health Check
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "healthy", database: "connected" });
  } catch (err) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
});

// 2. Get All Products (dengan filter opsional ?size=...&category=...)
app.get("/api/products", async (req: Request, res: Response) => {
  try {
    const { size, category } = req.query;
    let query = "SELECT * FROM products WHERE 1=1";
    const params: string[] = [];

    if (typeof size === "string" && size.trim() !== "") {
      params.push(size);
      query += ` AND LOWER(size) = LOWER($${params.length})`;
    }

    if (typeof category === "string" && category.trim() !== "") {
      params.push(category);
      query += ` AND LOWER(category) = LOWER($${params.length})`;
    }

    query += " ORDER BY created_at DESC";
    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data produk" });
  }
});

// 3. Get Product by ID
app.get("/api/products/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil detail produk" });
  }
});

// 4. Create Product
app.post("/api/products", async (req: Request, res: Response) => {
  try {
    const { name, category, size, price, stock, image_url } = req.body;

    if (!name || !category || !size || price === undefined || stock === undefined) {
      return res.status(400).json({
        error: "Field name, category, size, price, dan stock wajib diisi",
      });
    }

    const result = await pool.query(
      `INSERT INTO products (name, category, size, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, category, size, Number(price), Number(stock), image_url || ""]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal menambahkan produk" });
  }
});

// 5. Update Product (mendukung update penuh maupun parsial seperti pengurangan stok)
app.put("/api/products/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existingRes = await pool.query("SELECT * FROM products WHERE id = $1", [id]);

    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }

    const existing = existingRes.rows[0];
    const updatedName = req.body.name ?? existing.name;
    const updatedCategory = req.body.category ?? existing.category;
    const updatedSize = req.body.size ?? existing.size;
    const updatedPrice = req.body.price !== undefined ? Number(req.body.price) : existing.price;
    const updatedStock = req.body.stock !== undefined ? Number(req.body.stock) : existing.stock;
    const updatedImage = req.body.image_url ?? existing.image_url;

    if (updatedPrice < 0 || updatedStock < 0) {
      return res.status(400).json({ error: "Harga dan stok tidak boleh negatif" });
    }

    const result = await pool.query(
      `UPDATE products
       SET name = $1, category = $2, size = $3, price = $4, stock = $5, image_url = $6
       WHERE id = $7
       RETURNING *`,
      [updatedName, updatedCategory, updatedSize, updatedPrice, updatedStock, updatedImage, id]
    );

    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui produk" });
  }
});

// 6. Delete Product
app.delete("/api/products/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }
    res.status(200).json({ message: "Produk berhasil dihapus", id });
  } catch (err) {
    res.status(500).json({ error: "Gagal menghapus produk" });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`KiddoWear Backend running on port ${port}`);
});