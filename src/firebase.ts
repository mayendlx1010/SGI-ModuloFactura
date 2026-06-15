import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocFromServer,
  writeBatch
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';
import { Pedido } from './types';

// Enums y tipos de error requeridos por la habilidad de Firebase
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}

// Inicialización de Firebase con control de errores si es placeholder
const isPlaceholder = !firebaseConfig || firebaseConfig.apiKey === "PLACEHOLDER_KEY";

let app;
let db: any = null;

if (!isPlaceholder) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  } catch (e) {
    console.warn("Fallo al inicializar Firebase. Se usará el almacenamiento local.", e);
  }
}

// Manejador estricto de errores de Firestore según especificaciones
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Datos semilla para el prototipo de Reportes TechSol
export const PEDIDOS_SEMILLA: Pedido[] = [
  {
    id: "ped_001",
    cliente: "Inversiones Soluciones S.A.C.",
    producto: "Laptop TechSol Work Pro 15",
    cantidad: 5,
    estado: "entregado",
    fecha: "2026-05-10",
    precioUnitario: 3499.00,
    subtotal: 17495.00,
    igv: 3149.10,
    total: 20644.10,
    facturaNro: "F001-0245"
  },
  {
    id: "ped_002",
    cliente: "Constructora Los Andes E.I.R.L.",
    producto: "Router Mesh Wi-Fi 6 Dualband",
    cantidad: 12,
    estado: "entregado",
    fecha: "2026-05-18",
    precioUnitario: 399.00,
    subtotal: 4788.00,
    igv: 861.84,
    total: 5649.84,
    facturaNro: "F001-0246"
  },
  {
    id: "ped_003",
    cliente: "Estudio Contable Ramírez & Asociados",
    producto: "Monitor Curvo 27' 144Hz IPS",
    cantidad: 4,
    estado: "entregado",
    fecha: "2026-05-25",
    precioUnitario: 1099.00,
    subtotal: 4396.00,
    igv: 791.28,
    total: 5187.28,
    facturaNro: "F001-0247"
  },
  {
    id: "ped_004",
    cliente: "Tecnologías del Sur S.A.",
    producto: "Servidor Rack Xeon 32GB",
    cantidad: 1,
    estado: "pendiente",
    fecha: "2026-06-01",
    precioUnitario: 8999.00,
    subtotal: 8999.00,
    igv: 1619.82,
    total: 10618.82,
    facturaNro: "F001-0248"
  },
  {
    id: "ped_005",
    cliente: "Distribuidora Industrial Alianza",
    producto: "Mouse Ergonómico Premium Silent",
    cantidad: 20,
    estado: "entregado",
    fecha: "2026-06-03",
    precioUnitario: 189.00,
    subtotal: 3780.00,
    igv: 680.40,
    total: 4460.40,
    facturaNro: "F001-0249"
  },
  {
    id: "ped_006",
    cliente: "Inversiones Soluciones S.A.C.",
    producto: "Disco SSD NVMe PCIe 4.0 2TB",
    cantidad: 8,
    estado: "pendiente",
    fecha: "2026-06-05",
    precioUnitario: 549.00,
    subtotal: 4392.00,
    igv: 790.56,
    total: 5182.56,
    facturaNro: "F001-0250"
  },
  {
    id: "ped_007",
    cliente: "Consultora Global Innova",
    producto: "Teclado Mecánico Inalámbrico RGB",
    cantidad: 15,
    estado: "entregado",
    fecha: "2026-06-08",
    precioUnitario: 299.00,
    subtotal: 4485.00,
    igv: 807.30,
    total: 5292.30,
    facturaNro: "F001-0251"
  },
  {
    id: "ped_008",
    cliente: "Servicios Médicos San Marcos",
    producto: "Laptop TechSol Work Pro 15",
    cantidad: 3,
    estado: "pendiente",
    fecha: "2026-06-10",
    precioUnitario: 3499.00,
    subtotal: 10497.00,
    igv: 1889.46,
    total: 12386.46,
    facturaNro: "F001-0252"
  },
  {
    id: "ped_009",
    cliente: "Constructora Los Andes E.I.R.L.",
    producto: "Disco SSD NVMe PCIe 4.0 2TB",
    cantidad: 10,
    estado: "entregado",
    fecha: "2026-06-11",
    precioUnitario: 549.00,
    subtotal: 5490.00,
    igv: 988.20,
    total: 6478.20,
    facturaNro: "F001-0253"
  },
  {
    id: "ped_010",
    cliente: "Tecnologías del Sur S.A.",
    producto: "Mouse Ergonómico Premium Silent",
    cantidad: 15,
    estado: "pendiente",
    fecha: "2026-06-12",
    precioUnitario: 189.00,
    subtotal: 2835.00,
    igv: 510.30,
    total: 3345.30,
    facturaNro: "F001-0254"
  },
  {
    id: "ped_011",
    cliente: "Consultora Global Innova",
    producto: "Router Mesh Wi-Fi 6 Dualband",
    cantidad: 5,
    estado: "entregado",
    fecha: "2026-06-13",
    precioUnitario: 399.00,
    subtotal: 1995.00,
    igv: 359.10,
    total: 2354.10,
    facturaNro: "F001-0255"
  },
  {
    id: "ped_012",
    cliente: "Estudio Contable Ramírez & Asociados",
    producto: "Teclado Mecánico Inalámbrico RGB",
    cantidad: 8,
    estado: "pendiente",
    fecha: "2026-06-14",
    precioUnitario: 299.00,
    subtotal: 2392.00,
    igv: 430.56,
    total: 2822.56,
    facturaNro: "F001-0256"
  }
];

// Inicializar localStorage si no hay nada
if (!localStorage.getItem('techsol_pedidos')) {
  localStorage.setItem('techsol_pedidos', JSON.stringify(PEDIDOS_SEMILLA));
}

// Método para verificar conexión a Firestore
export async function testFirestoreConnection(): Promise<boolean> {
  if (isPlaceholder || !db) return false;
  try {
    const testDocRef = doc(db, 'pedidos', 'connection_test_doc');
    await getDocFromServer(testDocRef);
    return true;
  } catch (error) {
    console.log("Servicio Firebase Firestore offline o no configurado. Se usará Local Database.");
    return false;
  }
}

// APIs unificadas que consultan Firebase Firestore, con fallback a localStorage
export async function fetchPedidos(usarFirebase: boolean): Promise<Pedido[]> {
  const collectionPath = 'pedidos';
  if (usarFirebase && db) {
    try {
      const snap = await getDocs(collection(db, collectionPath));
      if (snap.empty) {
        // Sembrar datos iniciales en Firestore para que no empiece vacío
        await seedFirestore();
        const snapRefetched = await getDocs(collection(db, collectionPath));
        return snapRefetched.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Pedido[];
      }
      return snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pedido[];
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, collectionPath);
    }
  } else {
    // Fallback LocalStorage
    const str = localStorage.getItem('techsol_pedidos');
    return str ? JSON.parse(str) : PEDIDOS_SEMILLA;
  }
}

export async function addPedido(pedido: Omit<Pedido, 'id'>, usarFirebase: boolean): Promise<Pedido> {
  const collectionPath = 'pedidos';
  const nuevoId = 'ped_' + Math.random().toString(36).substring(2, 9);
  const pedidoCompleto: Pedido = {
    id: nuevoId,
    ...pedido
  };

  if (usarFirebase && db) {
    try {
      const docRef = await addDoc(collection(db, collectionPath), pedido);
      return {
        ...pedidoCompleto,
        id: docRef.id
      };
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, collectionPath);
    }
  } else {
    // Almacenamiento local
    const actuales = await fetchPedidos(false);
    const actualizados = [...actuales, pedidoCompleto];
    localStorage.setItem('techsol_pedidos', JSON.stringify(actualizados));
    return pedidoCompleto;
  }
}

export async function updatePedidoEstado(id: string, nuevoEstado: 'pendiente' | 'entregado', usarFirebase: boolean): Promise<void> {
  const collectionPath = 'pedidos';
  if (usarFirebase && db) {
    try {
      const docRef = doc(db, collectionPath, id);
      await updateDoc(docRef, { estado: nuevoEstado });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `${collectionPath}/${id}`);
    }
  } else {
    // Almacenamiento local
    const actuales = await fetchPedidos(false);
    const actualizados = actuales.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p);
    localStorage.setItem('techsol_pedidos', JSON.stringify(actualizados));
  }
}

export async function deletePedido(id: string, usarFirebase: boolean): Promise<void> {
  const collectionPath = 'pedidos';
  if (usarFirebase && db) {
    try {
      const docRef = doc(db, collectionPath, id);
      await deleteDoc(docRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `${collectionPath}/${id}`);
    }
  } else {
    // Almacenamiento local
    const actuales = await fetchPedidos(false);
    const actualizados = actuales.filter(p => p.id !== id);
    localStorage.setItem('techsol_pedidos', JSON.stringify(actualizados));
  }
}

export async function seedFirestore(): Promise<void> {
  if (!db) return;
  const collectionPath = 'pedidos';
  try {
    const list = PEDIDOS_SEMILLA;
    // Usamos batch writes
    const batch = writeBatch(db);
    for (const item of list) {
      const docRef = doc(collection(db, collectionPath));
      const { id, ...data } = item;
      batch.set(docRef, data);
    }
    await batch.commit();
    console.log("Base de datos Firebase Firestore sembrada con éxito.");
  } catch (e) {
    console.error("No se pudo sembrar Firestore:", e);
  }
}

export function resetLocalDatabase(): void {
  localStorage.setItem('techsol_pedidos', JSON.stringify(PEDIDOS_SEMILLA));
}
