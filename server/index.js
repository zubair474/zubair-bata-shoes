
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");

const products = JSON.parse(
  fs.readFileSync(path.join(root, "src/products.json"), "utf8")
);

const file = path.join(dir, "data/sales.json");

fs.mkdirSync(path.dirname(file), { recursive: true });

const sales = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, "utf8"))
  : [];

const persist = (list) => {
  fs.writeFileSync(file + ".tmp", JSON.stringify(list, null, 2));
  fs.renameSync(file + ".tmp", file);
};

const text = (v) => String(v ?? "").trim().slice(0, 200);

const app = express();

app.use(express.json({ limit: "100kb" }));

// Get all products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// Get sales history
app.get("/api/sales", (req, res) => {
  res.json(sales);
});

// Create new sale
app.post("/api/sales", (req, res) => {
  const { cust = {}, lines = [], discount = 0 } = req.body || {};

  const fail = (error) => res.status(400).json({ error });

  if (!Array.isArray(lines) || !lines.length) {
    return fail("The bill is empty.");
  }

  const items = [];

  for (const [key, l] of lines.entries()) {
    const p = products.find((x) => x.id === l?.id);
    const qty = Number(l?.qty);

    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 100) {
      return fail("Check the shoes and quantities.");
    }

    items.push({
      key,
      id: p.id,
      name: p.name,
      size: text(l.size),
      qty,
      price: p.price,
      unit: Math.round(p.price * (1 - p.off / 100))
    });
  }

  const customer = {
    name: text(cust?.name),
    phone: text(cust?.phone),
    address: text(cust?.address),
    mode: cust?.mode === "Home delivery" ? "Home delivery" : "Shop pickup",
    pay: text(cust?.pay) || "Cash"
  };

  const delivery = customer.mode === "Home delivery";

  if (delivery && (!customer.name || !customer.phone || !customer.address)) {
    return fail("Delivery needs a name, phone and address.");
  }

  const sub = items.reduce((a, l) => a + l.unit * l.qty, 0);
  const list = items.reduce((a, l) => a + l.price * l.qty, 0);

  const disc = Math.round(
    (sub * Math.max(0, Math.min(50, Number(discount) || 0))) / 100
  );

  const fee = delivery ? Math.max(0, Math.round(Number(cust.fee) || 0)) : 0;

  const sale = {
    no: "ZB-" + String(sales.length + 1).padStart(5, "0"),
    date: new Date().toLocaleString(),
    cust: customer,
    lines: items,
    sub,
    disc,
    fee,
    total: sub - disc + fee,
    saved: list - sub + disc,
    status: delivery ? "Pending" : "Collected"
  };

  persist([sale, ...sales]);
  sales.unshift(sale);

  res.status(201).json(sale);
});

// Mark delivery as completed
app.patch("/api/sales/:no/delivered", (req, res) => {
  const sale = sales.find((x) => x.no === req.params.no);

  if (!sale) {
    return res.status(404).json({ error: "Sale not found." });
  }

  sale.status = "Delivered";
  persist(sales);

  res.json(sale);
});

// Serve production frontend
app.use(express.static(path.join(root, "dist")));

const PORT = process.env.PORT || 4000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});
});
