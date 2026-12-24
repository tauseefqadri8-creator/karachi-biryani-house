"use client";
import { useState, useEffect } from "react";
import { collection, doc, onSnapshot, query, updateDoc, where, writeBatch, type Timestamp } from "firebase/firestore";
import { db, type Order } from "@/lib/firebase";

type KitchenOrder = Order & { createdAt: Timestamp | null };

export default function Kitchen() {
  const [orders, setOrders] = useState<KitchenOrder[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const active = query(collection(db, "orders"), where("status", "in", ["New", "Ready"]));
    return onSnapshot(
      active,
      (snapshot) => {
        const next = snapshot.docs.map((d) => ({ ...d.data({ serverTimestamps: "estimate" }), id: d.id }) as KitchenOrder);
        // Sorted here because sorting in the query would need a composite index in Firebase.
        next.sort((a, b) => (a.createdAt?.toMillis() ?? 0) - (b.createdAt?.toMillis() ?? 0));
        setOrders(next);
        setError("");
      },
      (cause) => {
        console.error("Orders could not be loaded", cause);
        setError("Orders load nahi ho rahe. Page refresh karo.");
      },
    );
  }, []);

  const save = async (change: () => Promise<void>) => {
    try {
      await change();
      setError("");
    } catch (cause) {
      console.error("Order was not updated", cause);
      setError("Order update nahi hua. Dobara try karo.");
    }
  };

  const markReady = (id: string) => save(() => updateDoc(doc(db, "orders", id), { status: "Ready" }));

  // Clearing marks orders as Done instead of deleting them, so they stay on admin.html.
  const clearAll = () => {
    if (!orders?.length || !window.confirm("Sab orders clear kar dein?")) return;
    void save(async () => {
      // Firestore allows at most 500 writes per batch.
      for (let i = 0; i < orders.length; i += 500) {
        const batch = writeBatch(db);
        orders.slice(i, i + 500).forEach((o) => batch.update(doc(db, "orders", o.id), { status: "Done" }));
        await batch.commit();
      }
    });
  };

  return (
    <div style={{ fontFamily: "sans-serif", background: "#222", minHeight: "100vh", padding: 20, color: "white" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>👨‍🍳 KITCHEN SCREEN</h1>
        <button onClick={clearAll} style={{ background: "red", color: "white", border: "none", padding: "10px 20px", borderRadius: 10 }}>Sab Clear Karo</button>
      </div>
      <p>Naye orders khud aa jate hain.</p>

      {error && <p role="alert" style={{ background: "#b71c1c", padding: 12, borderRadius: 10, marginTop: 15, fontWeight: "bold" }}>{error}</p>}
      {orders === null && !error && <h2 style={{ textAlign: "center", marginTop: 50 }}>Orders load ho rahe hain...</h2>}
      {orders?.length === 0 && !error && <h2 style={{ textAlign: "center", marginTop: 50 }}>Koi Order Nahi Hai... 😴</h2>}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 15, marginTop: 15 }}>
        {orders?.map((o) => (
          <div key={o.id} style={{ background: o.status === "Ready" ? "#2E7D32" : "#FFC107", color: o.status === "Ready" ? "white" : "black", padding: 20, borderRadius: 15, width: 250 }}>
            <h2 style={{ margin: 0 }}>TABLE {o.table}</h2>
            <p style={{ fontSize: 13 }}>{o.time}</p>
            <hr />
            {o.items.map((it, j) => <p key={j} style={{ fontSize: 18, fontWeight: "bold", margin: "5px 0" }}>{it}</p>)}
            <hr />
            <b>Total: Rs. {o.total}</b><br />
            <b>Status: {o.status === "Ready" ? "Ready ✅" : "New"}</b><br /><br />
            {o.status === "New" && <button onClick={() => markReady(o.id)} style={{ background: "green", color: "white", border: "none", padding: "10px 20px", borderRadius: 10, fontWeight: "bold", width: "100%" }}>READY KAR DO ✅</button>}
            {o.status === "Ready" && <p>Waiter Le Jaye! 🛎️</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
