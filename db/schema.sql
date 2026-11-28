CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY, 
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    size VARCHAR(100) NOT NULL,
    price INTEGER NOT NULL,
    stok INTEGER NOT NULL,
    image TEXT,
    created_at TIMESTAMP DEFAUL NOW()
);
INSERT INTO products (name, category, size, price, stok, image) VALUES
('kaos polos hitam', 'pakaian', 'L', 250000, 120, 'kaos-hitam.jpg'), 