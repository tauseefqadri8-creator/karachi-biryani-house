"use client";
import { useState, useEffect } from "react";

export default function Kitchen() {
  const [orders, setOrders] = useState<any[]>([]);

  const load = () => {
    const o = JSON.parse(localStorage.getItem("orders") || "[]");
    setOrders(o);
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  const markReady = (index: number) => {
    const o = [...orders];
    o[index].status = "Ready ✅";
    localStorage.setItem("orders", JSON.stringify(o));
    setOrders(o);
  };

  const clearAll = () => {
    localStorage.removeItem("orders");
    setOrders([]);
  };

  return (
    <div style={{ fontFamily: "sans-serif", background: "#222", minHeight: "100vh", padding: 20, color: "white" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>👨‍🍳 KITCHEN SCREEN</h1>
        <button onClick={clearAll} style={{ background: "red", color: "white", border: "none", padding: "10px 20px", borderRadius: 10 }}>Sab Clear Karo</button>
      </div>
      <p>Har 2 second me naye orders check hote hain.</p>

      {orders.length === 0 && <h2 style={{ textAlign: "center", marginTop: 50 }}>Koi Order Nahi Hai... 😴</h2>}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 15 }}>
        {orders.map((o, i) => (
          <div key={i} style={{ background: o.status === "Ready ✅" ? "#2E7D32" : "#FFC107", color: o.status === "Ready ✅" ? "white" : "black", padding: 20, borderRadius: 15, width: 250 }}>
            <h2 style={{ margin: 0 }}>TABLE {o.table}</h2>
            <p style={{ fontSize: 13 }}>{o.time}</p>
            <hr />
            {o.items.map((it: string, j: number) => <p key={j} style={{ fontSize: 18, fontWeight: "bold", margin: "5px 0" }}>{it}</p>)}
            <hr />
            <b>Total: Rs. {o.total}</b><br />
            <b>Status: {o.status}</b><br /><br />
            {o.status !== "Ready ✅" && <button onClick={() => markReady(i)} style={{ background: "green", color: "white", border: "none", padding: "10px 20px", borderRadius: 10, fontWeight: "bold", width: "100%" }}>READY KAR DO ✅</button>}
            {o.status === "Ready ✅" && <p>Waiter Le Jaye! 🛎️</p>}
          </div>
        ))}
      </div>
    </div>
  );
}