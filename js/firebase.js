// Firebase SDK v13.1.0 (App, Analytics, Auth, Firestore)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjPTdoEJcWd7Y4zGkkfQmace3TXVWgNHg",
  authDomain: "tast-b91f3.firebaseapp.com",
  projectId: "tast-b91f3.firebasestorage.app".replace(".firebasestorage.app", "") === "tast-b91f3" ? "tast-b91f3" : "tast-b91f3",
  storageBucket: "tast-b91f3.firebasestorage.app",
  messagingSenderId: "129487182461",
  appId: "1:129487182461:web:8220dbc061305bf65a2f14",
  measurementId: "G-7X0N67D10R",
};

export const app = initializeApp(firebaseConfig);
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.warn("Analytics skipped:", e.message);
}
export { analytics };
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function registerCustomer({ fullName, phone, city, address, email, password }) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const profile = {
    uid: cred.user.uid,
    fullName,
    phone,
    city,
    address,
    email,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, "customers", cred.user.uid), profile);
  localStorage.setItem("starnine_customer", JSON.stringify({ ...profile, createdAt: Date.now() }));
  return profile;
}

export async function loginCustomer(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, "customers", cred.user.uid));
  const profile = snap.exists() ? snap.data() : { uid: cred.user.uid, email };
  localStorage.setItem("starnine_customer", JSON.stringify(profile));
  return profile;
}

export async function logoutCustomer() {
  await signOut(auth);
  localStorage.removeItem("starnine_customer");
}

export async function saveNewsletter(email) {
  await addDoc(collection(db, "newsletter"), {
    email,
    subscribedAt: serverTimestamp(),
  });
}

export async function saveOrder(items) {
  const user = auth.currentUser;
  const cached = JSON.parse(localStorage.getItem("starnine_customer") || "null");
  const docRef = await addDoc(collection(db, "orders"), {
    uid: user ? user.uid : "guest",
    customerEmail: user ? user.email : (cached?.email || "guest"),
    items,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function syncCatalogSnapshot(products) {
  try {
    await setDoc(doc(db, "store_meta", "catalog_v1"), {
      count: products.length,
      items: products.slice(0, 30),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.warn("Catalog sync note:", e.message);
  }
}

export function watchAuth(cb) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      cb(null);
      return;
    }
    try {
      const snap = await getDoc(doc(db, "customers", user.uid));
      cb(snap.exists() ? snap.data() : { uid: user.uid, email: user.email });
    } catch {
      cb({ uid: user.uid, email: user.email });
    }
  });
}

// Expose bridge for classic app.js
window.StarNineFirebase = {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
  saveNewsletter,
  saveOrder,
  syncCatalogSnapshot,
  watchAuth,
};

import {
  getDocs,
  updateDoc,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

export async function fetchOrders() {
  try {
    const snap = await getDocs(collection(db, "orders"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchOrders:", e.message);
    return [];
  }
}

export async function updateOrderStatus(orderId, status) {
  await updateDoc(doc(db, "orders", orderId), { status, updatedAt: serverTimestamp() });
}

export async function fetchCustomers() {
  try {
    const snap = await getDocs(collection(db, "customers"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchCustomers:", e.message);
    return [];
  }
}

export async function fetchProducts() {
  try {
    const snap = await getDocs(collection(db, "products"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchProducts:", e.message);
    return [];
  }
}

export async function saveProduct(product) {
  if (product.id && !product.id.startsWith("local-")) {
    await setDoc(doc(db, "products", product.id), { ...product, updatedAt: serverTimestamp() }, { merge: true });
    return product.id;
  }
  const ref = await addDoc(collection(db, "products"), { ...product, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateProductPrice(productId, price) {
  await setDoc(doc(db, "products", productId), { price, updatedAt: serverTimestamp() }, { merge: true });
}
