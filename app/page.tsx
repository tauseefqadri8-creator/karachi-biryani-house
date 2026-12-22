"use client";
import { useState, useEffect } from "react";

const MENU = [
  { id: 1, name: "Chicken Biryani", price: 350, desc: "Full Masala + Raita" },
  { id: 2, name: "Beef Biryani", price: 450, desc: "Special Karachi Style" },
  { id: 3, name: "Chicken Karahi", price: 900, desc: "Desi Ghee Wali" },
  { id: 4, name: "Zinger Burger", price: 550, desc: "Crispy & Spicy" },
  { id: 5, name: "Cold Drink", price: 120, desc: "Chilled" },
];

export default function Home() {
  const [table, setTable] = useState("5");
  const [cart, setCart] = useState<any>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("table");
    if (t) setTable(t);
  }, []);

  const add = (id: number) => setCart((c: any) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const remove = (id: number) => setCart((c: any) => ({ ...c, [id]: Math.max(0, (c[id] || 0) - 1) }));

  const total = MENU.reduce((s, m) => s + (cart[m.id] || 0) * m.price, 0);
 const totalItems: number = (Object.values(cart) as number[]).reduce((a: number, b: number) => a + b, 0);

  const placeOrder = () => {
    const items = MENU.filter(m => cart[m.id] > 0).map(m => `${cart[m.id]} x ${m.name}`);
    const orders = JSON.parse(localStorage.getItem("orders") || "[]");
    orders.push({ table, items, total, time: new Date().toLocaleTimeString(), status: "New" });
    localStorage.setItem("orders", JSON.stringify(orders));
    setDone(true);
    setCart({});
  };

  if (done) return (
    <div style={{ padding: 30, textAlign: "center", fontFamily: "sans-serif", background: "#FFF8E7", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 60 }}>✅</h1>
      <h2>Order Mil Gaya!</h2>
      <p><b>Table No: {table}</b></p>
      <p>Tumhara khana tayyar ho raha hai.<br />Waiter le kar aa jayega.</p>
      <button onClick={() => setDone(false)} style={{ background: "#8B0000", color: "white", border: "none", padding: "12px 25px", borderRadius: 20, fontWeight: "bold" }}>Dobara Order Karo</button>
    </div>
  );

  return (
    <div style={{ fontFamily: "sans-serif", background: "#FFF8E7", minHeight: "100vh", paddingBottom: 100 }}>
      <div style={{ background: "#8B0000", color: "white", padding: 20, textAlign: "center" }}>
        <h1 style={{ margin: 0 }}>🍛 Karachi Biryani House</h1>
        <p style={{ margin: "5px 0", background: "white", color: "#8B0000", display: "inline-block", padding: "5px 15px", borderRadius: 20, fontWeight: "bold" }}>Table No: {table}</p>
      </div>
      <div style={{ padding: 15, maxWidth: 600, margin: "auto" }}>
        <h3>Apna Order Select Karo:</h3>
        {MENU.map(m => (
          <div key={m.id} style={{ background: "white", padding: 15, borderRadius: 12, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><b>{m.name}</b><br /><span style={{ fontSize: 13, color: "#666" }}>{m.desc}</span><br /><b style={{ color: "#8B0000" }}>Rs. {m.price}</b></div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => remove(m.id)} style={{ width: 35, height: 35, borderRadius: "50%", fontSize: 20 }}>-</button>
              <b>{cart[m.id] || 0}</b>
              <button onClick={() => add(m.id)} style={{ width: 35, height: 35, borderRadius: "50%", background: "#8B0000", color: "white", fontSize: 20, border: "none" }}>+</button>
            </div>
          </div>
        ))}
      </div>
      {totalItems > 0 && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "white", padding: 15, boxShadow: "0 -2px 10px rgba(0,0,0,0.2)", textAlign: "center" }}>
          <b>Total: Rs. {total} | {totalItems} Items</b><br />
          <button onClick={placeOrder} style={{ background: "#25D366", color: "white", border: "none", padding: "14px 30px", borderRadius: 25, fontWeight: "bold", fontSize: 16, marginTop: 8, width: "90%" }}>ORDER KARO - Table {table}</button>
        </div>
      )}
    </div>
  );
}