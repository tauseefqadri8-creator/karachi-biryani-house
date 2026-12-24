import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase web config is public by design: every visitor's browser receives it.
// What visitors may read or write is decided by firestore.rules, not by this key.
// public/admin.html has its own copy of this config; keep the two in step.
const firebaseConfig = {
  apiKey: "AIzaSyCfD7PCZfnH-ZBgUIf4vkqzOSu6V7cS88M",
  authDomain: "karachi-biryani-house.firebaseapp.com",
  projectId: "karachi-biryani-house",
  storageBucket: "karachi-biryani-house.firebasestorage.app",
  messagingSenderId: "32846226516",
  appId: "1:32846226516:web:9332d13d56194638ca79c1",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);

export type OrderStatus = "New" | "Ready" | "Done";

export type Order = {
  id: string;
  table: number;
  items: string[];
  total: number;
  status: OrderStatus;
  time: string;
};
