import React, { useState } from 'react';
import { Pedido } from '../types';
import { exportPedidosToExcel, exportPedidosToPDF } from '../utils/exportUtils';
import { 
  CheckCircle, 
  Clock, 
  FileText, 
  Grid, 
  Filter, 
  TrendingUp, 
  DollarSign, 
  Zap, 
  Trash2, 
  AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReportOrdersProps {
  pedidos: Pedido[];
  onToggleStatus: (id: string, currentStatus: 'pendiente' | 'entregado') => void;
  onDeletePedido: (id: string) => void;
}

export default function ReportOrders({ pedidos, onToggleStatus, onDeletePedido }: ReportOrdersProps) {
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'pendiente' | 'entregado'>('todos');
  const [busqueda, setBusqueda] = useState('');

  // Filtrado
  const pedidosFiltrados = pedidos.filter(p => {
    const coincideEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
    const coincideBusqueda = 
      p.cliente.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.producto.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.facturaNro.toLowerCase().includes(busqueda.toLowerCase());
    return coincideEstado && coincideBusqueda;
  });

  // Métricas
  const totalPedidos = pedidos.length;
  const entregados = pedidos.filter(p => p.estado === 'entregado').length;
  const pendientes = pedidos.filter(p => p.estado === 'pendiente').length;
  const tasaExito = totalPedidos > 0 ? (entregados / totalPedidos) * 100 : 0;
  
  const montoTotalFiltrado = pedidosFiltrados.reduce((sum, p) => sum + p.total, 0);

  // Exportadores con trigger
  const handleExportExcel = () => {
    exportPedidosToExcel(pedidosFiltrados, `Reporte_Pedidos_Estado_${filtroEstado.toUpperCase()}`);
  };

  const handleExportPDF = () => {
    exportPedidosToPDF(
      pedidosFiltrados, 
      `REPORTE DE PEDIDOS - ESTADO: ${filtroEstado.toUpperCase()}`,
      `Filtro de Estado: ${filtroEstado.toUpperCase()} | Registros coincidentes: ${pedidosFiltrados.length}`
    );
  };

  return (
    <div className="space-y-6" id="reporte-pedidos-modulo">
      {/* Resumen de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* KPI Total */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 hover:shadow-md transition-all duration-300"
          id="kpi-total-pedidos"
        >
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Grid className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Pedidos</p>
            <h3 className="text-2xl font-bold text-slate-800">{totalPedidos}</h3>
            <p className="text-xs text-slate-500 mt-0.5">Frecuencia histórica</p>
          </div>
        </motion.div>

        {/* KPI Entregados */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 hover:shadow-md transition-all duration-300"
          id="kpi-entregados"
        >
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Entregados</p>
            <h3 className="text-2xl font-bold text-slate-800">{entregados}</h3>
            <p className="text-xs text-emerald-600 font-medium mt-0.5">Listo para auditoría</p>
          </div>
        </motion.div>

        {/* KPI Pendientes */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 hover:shadow-md transition-all duration-300"
          id="kpi-pendientes"
        >
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pendientes</p>
            <h3 className="text-2xl font-bold text-slate-800">{pendientes}</h3>
            <p className="text-xs text-amber-600 font-medium mt-0.5">Requiere despacho</p>
          </div>
        </motion.div>

        {/* KPI Tasa de Cumplimiento */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
          id="kpi-tasa-cumplimiento"
        >
          <div className="flex justify-between items-center mb-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Eficiencia Despacho</p>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {tasaExito.toFixed(0)}%
            </span>
          </div>
          <div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${tasaExito}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 font-medium">Porcentaje de pedidos entregados</p>
          </div>
        </motion.div>
      </div>

      {/* Caja de Filtros y Operaciones */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-bold text-slate-800">Criterios de Reporte - HU-05</h2>
          </div>
          
          {/* Botones de acción HU-08 */}
          <div className="flex space-x-2">
            <button 
              onClick={handleExportPDF}
              id="exportar-pdf-pedidos"
              disabled={pedidosFiltrados.length === 0}
              className="flex items-center space-x-2 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <FileText className="h-4 w-4" />
              <span>Exportar PDF</span>
            </button>
            <button 
              onClick={handleExportExcel}
              id="exportar-excel-pedidos"
              disabled={pedidosFiltrados.length === 0}
              className="flex items-center space-x-2 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Exportar Excel</span>
            </button>
          </div>
        </div>

        {/* Buscador e Interruptor de tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Buscar por Cliente o Producto</label>
            <input 
              type="text"
              placeholder="Ej: Inversiones, Laptop, F001..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Estado de Pedido</label>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setFiltroEstado('todos')}
                className={`flex-1 text-center py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filtroEstado === 'todos' 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-550 hover:text-slate-800'
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setFiltroEstado('pendiente')}
                className={`flex-1 text-center py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filtroEstado === 'pendiente' 
                    ? 'bg-white text-amber-700 shadow-sm font-semibold' 
                    : 'text-slate-550 hover:text-amber-600'
                }`}
              >
                Pendientes
              </button>
              <button
                type="button"
                onClick={() => setFiltroEstado('entregado')}
                className={`flex-1 text-center py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filtroEstado === 'entregado' 
                    ? 'bg-white text-emerald-700 shadow-sm font-semibold' 
                    : 'text-slate-550 hover:text-emerald-600'
                }`}
              >
                Entregados
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-3 rounded-xl flex items-center justify-between border border-indigo-100/50">
            <div>
              <p className="text-[10px] font-bold text-indigo-500 uppercase">Total en vista filtrada</p>
              <p className="text-xl font-black text-indigo-955 mt-0.5">S/ {montoTotalFiltrado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="h-8 w-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-600">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de pedidos filtrados */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-4 px-6">Doc Electrónico</th>
                <th className="py-4 px-4">Fecha</th>
                <th className="py-4 px-4">Cliente</th>
                <th className="py-4 px-4">Producto</th>
                <th className="py-4 px-4 text-center">Cant.</th>
                <th className="py-4 px-4 text-right">Monto Total</th>
                <th className="py-4 px-4 text-center">Estado Auditoría</th>
                <th className="py-4 px-6 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <AnimatePresence mode="popLayout">
                {pedidosFiltrados.length === 0 ? (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <td colSpan={8} className="py-12 px-6 text-slate-400">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <AlertCircle className="h-8 w-8 text-slate-300" />
                        <p className="text-sm font-medium">No se encontraron pedidos con los criterios actuales</p>
                        <p className="text-xs text-slate-350">Intenta cambiar el término de búsqueda o agrega nuevos pedidos.</p>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  pedidosFiltrados.map((p) => (
                    <motion.tr
                      key={p.id}
                      layoutId={p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-slate-50/50 transition-all duration-150"
                    >
                      <td className="py-4 px-6 font-mono text-xs font-bold text-slate-700">
                        {p.facturaNro}
                      </td>
                      <td className="py-4 px-4 text-slate-555 whitespace-nowrap">
                        {p.fecha}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-800">
                        {p.cliente}
                      </td>
                      <td className="py-4 px-4 text-slate-650 max-w-xs truncate" title={p.producto}>
                        {p.producto}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-slate-600">
                        {p.cantidad}
                      </td>
                      <td className="py-4 px-4 text-right font-black text-slate-800 whitespace-nowrap">
                        S/ {p.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(p.id, p.estado)}
                          title="Clic para conmutar estado"
                          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            p.estado === 'entregado'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${p.estado === 'entregado' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <span className="capitalize">{p.estado}</span>
                        </button>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => onDeletePedido(p.id)}
                          title="Eliminar registro"
                          className="p-1 px-2.5 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 text-slate-400 border border-slate-100 rounded-lg transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        {/* Info-nota de la HU-05 */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center space-x-2">
            <Zap className="h-4 w-4 text-indigo-500" />
            <span><strong>Tip Profesional:</strong> Haz clic en el botón de estado (<span className="text-amber-600 font-bold">pendiente</span> / <span className="text-emerald-600 font-bold">entregado</span>) para alternar el estado en tiempo real y recalcular los KPIs automáticamente.</span>
          </div>
          <span className="font-mono text-[10px] bg-white border border-slate-200 text-slate-400 px-2 py-0.5 rounded-md">HU-05 & HU-08 Audit</span>
        </div>
      </div>
    </div>
  );
}
