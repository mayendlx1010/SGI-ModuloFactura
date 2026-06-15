export interface Pedido {
  id: string;
  cliente: string;
  producto: string;
  cantidad: number;
  estado: 'pendiente' | 'entregado';
  fecha: string; // Formato YYYY-MM-DD
  precioUnitario: number;
  subtotal: number; // cantidad * precioUnitario
  igv: number;      // subtotal * 0.18 (SUNAT IGV 18%)
  total: number;    // subtotal + igv
  facturaNro: string; // Formatos SUNAT: F001-0001, etc.
}

export interface ProductoInfo {
  nombre: string;
  precio: number;
  categoria: string;
}

export const PRODUCTOS_TECHSOL: ProductoInfo[] = [
  { nombre: "Laptop TechSol Work Pro 15", precio: 3499.00, categoria: "Laptops" },
  { nombre: "Servidor Rack Xeon 32GB", precio: 8999.00, categoria: "Servidores" },
  { nombre: "Monitor Curvo 27' 144Hz IPS", precio: 1099.00, categoria: "Monitores" },
  { nombre: "Teclado Mecánico Inalámbrico RGB", precio: 299.00, categoria: "Accesorios" },
  { nombre: "Mouse Ergonómico Premium Silent", precio: 189.00, categoria: "Accesorios" },
  { nombre: "Disco SSD NVMe PCIe 4.0 2TB", precio: 549.00, categoria: "Almacenamiento" },
  { nombre: "Router Mesh Wi-Fi 6 Dualband", precio: 399.00, categoria: "Redes" }
];

export const CLIENTES_MUESTRA: string[] = [
  "Inversiones Soluciones S.A.C.",
  "Constructora Los Andes E.I.R.L.",
  "Estudio Contable Ramírez & Asociados",
  "Tecnologías del Sur S.A.",
  "Distribuidora Industrial Alianza",
  "Consultora Global Innova",
  "Servicios Médicos San Marcos"
];
