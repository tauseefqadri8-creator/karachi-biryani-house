"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const MENU = [
  { id: 1, name: "Chicken Biryani", price: 350 },
  { id: 2, name: "Beef Biryani", price: 450 },
  { id: 3, name: "Zinger Biryani", price: 500 },
  { id: 4, name: "Family Deal (2 KG)", price: 1800 },
];

type MenuItem = (typeof MENU)[number];

const buttonStyle = { background: "#b71c1c", color: "white", border: "none", padding: "10px 16px", borderRadius: 8, fontSize: 16, cursor: "pointer" };

// Each table's QR code opens "/?table=N". Returns null when N isn't a real table number.
function parseTable(params: { get(name: string): string | null }) {
  const table = Number(params.get("table") || "1");
  return Number.isInteger(table) && table > 0 ? table : null;
}

function TableNumber() {
  return <>{parseTable(useSearchParams()) ?? "-"}</>;
}

export default function Home() {
  const [cart, setCart] = useState<MenuItem[]>([]);
  const [placed, setPlaced] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const addToCart = (item: MenuItem) => {
    setCart((current) => [...current, item]);
    setPlaced(false);
    setError("");
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      setError("Please select an item.");
      return;
    }
    const table = parseTable(new URLSearchParams(window.location.search));
    if (table === null) {
      setError("We could not read your table number. Please scan the QR code on your table again.");
      return;
    }

    setSending(true);
    setError("");
    try {
      await addDoc(collection(db, "orders"), {
        table,
        items: cart.map((item) => item.name),
        total,
        status: "New",
        time: new Date().toLocaleString(),
        createdAt: serverTimestamp(),
      });
      setCart([]);
      setPlaced(true);
      window.scrollTo(0, 0);
    } catch (cause) {
      console.error("Order was not saved", cause);
      setError("Your order was not sent. Please try again, or tell a waiter.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main style={{ fontFamily: "Arial, sans-serif", background: "#fff7e6", color: "#222", minHeight: "100vh", padding: 15 }}>
      <h1 style={{ textAlign: "center", color: "#b71c1c", fontSize: 32, fontWeight: "bold", margin: "16px 0" }}>🍛 Karachi Biryani House</h1>
      <div style={{ background: "#b71c1c", color: "white", padding: "10px 20px", borderRadius: 20, textAlign: "center", fontSize: 20, fontWeight: "bold" }}>
        Table <Suspense fallback="-"><TableNumber /></Suspense>
      </div>

      {placed && (
        <div role="status" style={{ textAlign: "center", background: "#e8f5e9", padding: 30, borderRadius: 15, marginTop: 20 }}>
          <h2 style={{ fontSize: 32, fontWeight: "bold", color: "#2e7d32", margin: "0 0 12px" }}>Your Order Has Been Placed!</h2>
          <p style={{ fontSize: 20 }}>Thank You! Your order is being prepared.</p>
        </div>
      )}

      <p style={{ textAlign: "center", margin: "16px 0" }}>Welcome! Select your favourite biryani.</p>

      {MENU.map((item) => (
        <div key={item.id} style={{ background: "white", borderRadius: 12, padding: 15, margin: "10px 0", boxShadow: "0 2px 8px #ddd", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><b>{item.name}</b><br />{item.price} Rs</div>
          <button onClick={() => addToCart(item)} disabled={sending} aria-label={`Add ${item.name}`} style={buttonStyle}>+ Add</button>
        </div>
      ))}

      <h2 style={{ fontSize: 24, fontWeight: "bold", margin: "20px 0" }}>🛒 Your Order</h2>
      {cart.length === 0 ? <p>Nothing selected yet</p> : cart.map((item, index) => <div key={index}>{item.name} - {item.price} Rs</div>)}
      <h3 style={{ fontSize: 19, fontWeight: "bold", margin: "18px 0" }}>Total: {total} Rs</h3>
      {error && <p role="alert" style={{ color: "#b71c1c", fontWeight: "bold", margin: "0 0 12px" }}>{error}</p>}
      <button onClick={placeOrder} disabled={sending} style={{ ...buttonStyle, opacity: sending ? 0.6 : 1 }}>{sending ? "Sending..." : "Confirm Order"}</button>
    </main>
  );
}
