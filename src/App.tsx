import React, { useState, useEffect } from 'react';
import { Pedido } from './types';
import { 
  fetchPedidos, 
  addPedido, 
  updatePedidoEstado, 
  deletePedido, 
  testFirestoreConnection, 
  resetLocalDatabase,
  seedFirestore
} from './firebase';
import ReportOrders from './components/ReportOrders';
import ReportInventory from './components/ReportInventory';
import ReportBilling from './components/ReportBilling';
import AddOrderModal from './components/AddOrderModal';
import { 
  Cloud, 
  CloudOff, 
  Layers, 
  Plus, 
  RotateCcw, 
  Grid, 
  TrendingUp, 
  FileText, 
  HelpCircle,
  Database,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [conexionFirebase, setConexionFirebase] = useState(false);
  const [usarFirebase, setUsarFirebase] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'billing'>('orders');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Inicializar y detectar base de datos
  const cargarInformacion = async (forzarFirebase: boolean) => {
    setLoading(true);
    try {
      const detectado = await testFirestoreConnection();
      setConexionFirebase(detectado);
      
      // Si hay conexión y el usuario/sistema solicita usar Firebase
      const usarDb = forzarFirebase && detectado;
      setUsarFirebase(usarDb);

      const lista = await fetchPedidos(usarDb);
      setPedidos(lista);
    } catch (e) {
      console.error("Error al cargar la información", e);
      triggerToast("Error al sincronizar datos", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Al iniciar, probamos conexión. Si se conecta, priorizamos Firebase.
    cargarInformacion(true);
  }, []);

  const triggerToast = (text: string, type: 'success' | 'info' | 'error') => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  // Manejo de Cambios HU-05
  const handleToggleStatus = async (id: string, currentStatus: 'pendiente' | 'entregado') => {
    const nuevoEstado = currentStatus === 'pendiente' ? 'entregado' : 'pendiente';
    try {
      await updatePedidoEstado(id, nuevoEstado, usarFirebase);
      
      // Actualización optimista del estado local
      setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p));
      triggerToast(`Pedido ${id} actualizado a ${nuevoEstado}`, "success");
    } catch (e) {
      triggerToast("No se pudo cambiar el estado del pedido", "error");
    }
  };

  // Guardar Pedido (Formulario)
  const handleSavePedido = async (nuevoPedido: Omit<Pedido, 'id'>) => {
    try {
      const agregado = await addPedido(nuevoPedido, usarFirebase);
      setPedidos(prev => [...prev, agregado]);
      triggerToast("Nuevo pedido registrado con éxito", "success");
    } catch (e) {
      triggerToast("Error al guardar el pedido en la base de datos", "error");
    }
  };

  // Eliminar Pedido
  const handleDeletePedidoOrdinario = async (id: string) => {
    if (!window.confirm("¿Seguro que desea eliminar este pedido de la auditoría?")) return;
    try {
      await deletePedido(id, usarFirebase);
      setPedidos(prev => prev.filter(p => p.id !== id));
      triggerToast("Pedido eliminado correctamente", "info");
    } catch (e) {
      triggerToast("Fallo al eliminar el registro", "error");
    }
  };

  // Resetear Base de Datos Local
  const handleResetLocal = async () => {
    if (!window.confirm("¿Restaurar la base de datos de auditoría a sus valores semilla iniciales?")) return;
    resetLocalDatabase();
    await cargarInformacion(false);
    triggerToast("Base de datos local re-establecida", "success");
  };

  const handleSeedFirebase = async () => {
    if (!conexionFirebase) {
      triggerToast("Se requiere que Firebase Firestore esté configurado.", "error");
      return;
    }
    if (!window.confirm("¿Sembrar base datos de muestra en tu nube Firestore?")) return;
    setLoading(true);
    await seedFirestore();
    await cargarInformacion(true);
    triggerToast("Se sembraron 12 facturas en Firestore", "success");
  };

  return (
    <div className="h-screen w-full bg-slate-50 flex font-sans overflow-hidden text-slate-900" id="techsol-root-spa">
      
      {/* Sidebar - Professional Polish Style */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0 h-full">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-lg text-white">
              T
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                TechSol
                <span className="text-[10px] font-bold bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">REP</span>
              </h1>
              <p className="text-[10px] text-slate-500">Módulo Administrativo</p>
            </div>
          </div>
        </div>

        {/* Navigation - Dynamic based on state */}
        <nav className="flex-1 py-6 space-y-1">
          <div className="px-6 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widestLabel">Historias de Usuario</div>
          
          <button
            onClick={() => setActiveTab('orders')}
            id="tab-pedidos-estado"
            className={`w-full flex items-center px-6 py-3 text-sm font-semibold transition-all text-left ${
              activeTab === 'orders'
                ? 'bg-blue-600/10 border-r-4 border-blue-500 text-blue-400 font-bold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <span className="mr-3 text-base">📋</span>
            <span>Reporte Pedidos (HU-05)</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            id="tab-inventario-productos"
            className={`w-full flex items-center px-6 py-3 text-sm font-semibold transition-all text-left ${
              activeTab === 'inventory'
                ? 'bg-blue-600/10 border-r-4 border-blue-500 text-blue-400 font-bold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <span className="mr-3 text-base">📦</span>
            <span>Inventario Crítico (HU-06)</span>
          </button>

          <button
            onClick={() => setActiveTab('billing')}
            id="tab-facturacion-sunat"
            className={`w-full flex items-center px-6 py-3 text-sm font-semibold transition-all text-left ${
              activeTab === 'billing'
                ? 'bg-blue-600/10 border-r-4 border-blue-500 text-blue-400 font-bold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <span className="mr-3 text-base">🧾</span>
            <span>Facturación SUNAT (HU-07)</span>
          </button>
        </nav>

        {/* Database Quick Actions in Sidebar Footer */}
        <div className="p-4 bg-slate-950/40 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-slate-450">
            <span className="font-semibold">Mantenimiento</span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">v1.2</span>
          </div>
          
          <button
            onClick={usarFirebase ? handleSeedFirebase : handleResetLocal}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800/80 hover:bg-slate-800 text-xs text-slate-300 py-2 px-3 rounded-lg border border-slate-700/50 transition-all cursor-pointer"
            title={usarFirebase ? "Sembrar datos en Firestore Nube" : "Resetear Base Local"}
          >
            <RotateCcw className="h-3.5 w-3.5 text-blue-400" />
            <span>{usarFirebase ? "Sembrar Firestore" : "Reiniciar Demo"}</span>
          </button>
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-6 text-xs text-slate-500 border-t border-slate-800 bg-slate-950/10">
          TechSol Report Audit @2026<br />
          Régimen MYPE Tributario
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-xs">
          {/* Breadcrumb pathing */}
          <div className="flex items-center text-sm text-slate-500 font-medium">
            <span>TechSol</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-semibold capitalize">
              {activeTab === 'orders' ? 'Reporte de Pedidos' : activeTab === 'inventory' ? 'Inventario Crítico' : 'Facturación SUNAT'}
            </span>
          </div>

          {/* Connected indicators & actions list */}
          <div className="flex items-center gap-4">
            
            {/* Database Engine Selector */}
            <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => cargarInformacion(false)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !usarFirebase 
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>Base Local</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!conexionFirebase) {
                    triggerToast("Configura Firebase en tu proyecto usando la barra lateral o Secrets.", "info");
                    return;
                  }
                  cargarInformacion(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  usarFirebase 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {conexionFirebase ? (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Nube Activa</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-slate-400" />
                    <span>Sin Config</span>
                  </>
                )}
              </button>
            </div>

            {/* Admin Avatar visual */}
            <div className="h-px bg-slate-200 w-4 self-stretch hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 bg-blue-100 border border-blue-200 rounded-full flex items-center justify-center text-xs font-black text-blue-700 shadow-inner">
                AT
              </div>
              <span className="text-sm font-bold text-slate-800 hidden md:block">Admin TechSol</span>
            </div>

          </div>
        </header>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-6">
          
          {/* Header Action Banner */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0 bg-gradient-to-r from-white to-slate-50">
            <div>
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                Consola General de Auditoría
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                {activeTab === 'orders' && "Pedidos por Estado - HU-05"}
                {activeTab === 'inventory' && "Inventario de Productos - HU-06"}
                {activeTab === 'billing' && "Consolidado de Facturación SUNAT - HU-07"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeTab === 'orders' && "Visualiza, aprueba y evalúa el ciclo de distribución de órdenes registradas en TechSol."}
                {activeTab === 'inventory' && "Reporte estadístico de productos más demandados para planificación de stock y logística."}
                {activeTab === 'billing' && "Módulo de liquidación e impuestos tributarios con cálculo de IGV conforme a regulaciones SUNAT."}
              </p>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              id="boton-abrir-crear-pedido"
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-xl text-xs transition-all shadow-sm hover:shadow-md cursor-pointer border border-blue-500/30"
            >
              <Plus className="h-4 w-4" />
              <span>Nueva Venta</span>
            </button>
          </div>

          {/* Main Workspace Frame */}
          <div className="flex-1 min-h-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-4" id="main-loader">
                <div className="h-9 w-9 border-3 border-blue-500/20 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sincronizando base de datos...</p>
              </div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="focus:outline-none"
              >
                {activeTab === 'orders' && (
                  <ReportOrders 
                    pedidos={pedidos} 
                    onToggleStatus={handleToggleStatus}
                    onDeletePedido={handleDeletePedidoOrdinario}
                  />
                )}
                {activeTab === 'inventory' && (
                  <ReportInventory pedidos={pedidos} />
                )}
                {activeTab === 'billing' && (
                  <ReportBilling pedidos={pedidos} />
                )}
              </motion.div>
            )}
          </div>

        </div>

      </main>

      {/* Floater Active Toast message */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className={`p-4 rounded-xl shadow-lg border text-xs font-bold flex items-center space-x-2.5 ${
            statusMessage.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-emerald-100/40' 
              : statusMessage.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200 shadow-rose-100/40'
                : 'bg-blue-50 text-blue-800 border-blue-200 shadow-blue-100/40'
          }`}>
            <span className={`h-2.5 w-2.5 rounded-full ${
              statusMessage.type === 'success' ? 'bg-emerald-500' : statusMessage.type === 'error' ? 'bg-rose-500' : 'bg-blue-500'
            }`} />
            <span>{statusMessage.text}</span>
          </div>
        </div>
      )}

      {/* Order Entry Form Portal */}
      {isAddModalOpen && (
        <AddOrderModal 
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSavePedido}
        />
      )}

    </div>
  );
}
