import React, { useState, useEffect } from 'react';
import { PRODUCTOS_TECHSOL, CLIENTES_MUESTRA, Pedido } from '../types';
import { X, Save, AlertCircle } from 'lucide-react';

interface AddOrderModalProps {
  onClose: () => void;
  onSave: (pedido: Omit<Pedido, 'id'>) => void;
}

export default function AddOrderModal({ onClose, onSave }: AddOrderModalProps) {
  const [cliente, setCliente] = useState('');
  const [useManualCliente, setUseManualCliente] = useState(false);
  
  const [productoSeleccionado, setProductoSeleccionado] = useState(PRODUCTOS_TECHSOL[0].nombre);
  const [cantidad, setCantidad] = useState(1);
  const [estado, setEstado] = useState<'pendiente' | 'entregado'>('pendiente');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  
  // Auto-calcular y visualizar precios en tiempo real para el administrador
  const precioUnitario = PRODUCTOS_TECHSOL.find(p => p.nombre === productoSeleccionado)?.precio || 0;
  const subtotal = cantidad * precioUnitario;
  const igv = subtotal * 0.18;
  const total = subtotal + igv;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente.trim()) return;

    // Generar un correlativo de factura alterno para mantener consistencia SUNAT
    const correlativoAleatorio = Math.floor(Math.random() * 9000) + 1000;
    const facturaNro = `F001-0${correlativoAleatorio}`;

    onSave({
      cliente: cliente.trim(),
      producto: productoSeleccionado,
      cantidad,
      estado,
      fecha,
      precioUnitario,
      subtotal,
      igv,
      total,
      facturaNro
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Cabecera */}
        <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Registrar Nuevo Pedido Admin</h3>
            <p className="text-[10px] text-slate-450">Los totales fiscales e IGV se calculan de manera automática</p>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Cliente */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-500 uppercase">Cliente (TechSol Portfolio)</label>
              <button
                type="button"
                onClick={() => {
                  setUseManualCliente(!useManualCliente);
                  setCliente('');
                }}
                className="text-[10px] text-indigo-600 font-bold hover:underline"
              >
                {useManualCliente ? 'Seleccionar de lista' : 'Ingresar texto libre'}
              </button>
            </div>
            {useManualCliente ? (
              <input
                type="text"
                required
                placeholder="Razón Social del Cliente S.A.C."
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700"
              />
            ) : (
              <select
                required
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700"
              >
                <option value="">-- Elija un Cliente corporativo --</option>
                {CLIENTES_MUESTRA.map((cli) => (
                  <option key={cli} value={cli}>{cli}</option>
                ))}
              </select>
            )}
          </div>

          {/* Producto */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Producto de Catálogo</label>
            <select
              value={productoSeleccionado}
              onChange={(e) => setProductoSeleccionado(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700"
            >
              {PRODUCTOS_TECHSOL.map((prod) => (
                <option key={prod.nombre} value={prod.nombre}>
                  {prod.nombre} (S/ {prod.precio.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          {/* Cantidad y Estado */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Cantidad</label>
              <input
                type="number"
                min="1"
                required
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Estado Inicial</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as 'pendiente' | 'entregado')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700 font-bold"
              >
                <option value="pendiente">Pendiente</option>
                <option value="entregado">Entregado</option>
              </select>
            </div>
          </div>

          {/* Fecha */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Fecha de Orden</label>
            <input
              type="date"
              required
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-700"
            />
          </div>

          {/* Visualizar desglose de montos */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-1.5 text-xs">
            <h4 className="font-bold text-slate-600 mb-1">Previsualización de Facturación:</h4>
            <div className="flex justify-between text-slate-500">
              <span>Precio Catálogo:</span>
              <span>S/ {precioUnitario.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Subtotal Neto:</span>
              <span>S/ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 italic">
              <span>Impuesto IGV (18%):</span>
              <span>S/ {igv.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-black text-slate-900 border-t border-slate-200 pt-1.5 text-sm">
              <span>Total Estimado:</span>
              <span className="text-indigo-650">S/ {total.toFixed(2)}</span>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Registrar Pedido</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
