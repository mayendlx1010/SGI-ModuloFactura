import React, { useMemo } from 'react';
import { Pedido } from '../types';
import { exportInventarioToExcel } from '../utils/exportUtils';
import { jsPDF } from 'jspdf';
import { Box, Award, BarChart3, TrendingUp, Download, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ReportInventoryProps {
  pedidos: Pedido[];
}

export default function ReportInventory({ pedidos }: ReportInventoryProps) {
  // Procesar y agrupar productos más solicitados
  const inventarioAgregado = useMemo(() => {
    const agrupado: { [key: string]: { producto: string; cantidadTotal: number; pedidosCount: number; ingresosTotales: number } } = {};
    
    pedidos.forEach(p => {
      if (!agrupado[p.producto]) {
        agrupado[p.producto] = {
          producto: p.producto,
          cantidadTotal: 0,
          pedidosCount: 0,
          ingresosTotales: 0
        };
      }
      agrupado[p.producto].cantidadTotal += p.cantidad;
      agrupado[p.producto].pedidosCount += 1;
      agrupado[p.producto].ingresosTotales += p.total;
    });

    // Ordenar de mayor cantidad a menor
    return Object.values(agrupado).sort((a, b) => b.cantidadTotal - a.cantidadTotal);
  }, [pedidos]);

  // Encontrar principales estadísticas
  const topProducto = inventarioAgregado[0] || { producto: 'Ninguno', cantidadTotal: 0 };
  const totalUnidadesSolicitadas = inventarioAgregado.reduce((sum, item) => sum + item.cantidadTotal, 0);
  const promedioPorPedido = totalUnidadesSolicitadas > 0 && pedidos.length > 0
    ? (totalUnidadesSolicitadas / pedidos.length).toFixed(1)
    : '0';

  // Obtener el valor máximo para estimar anchos del gráfico de barras SVG
  const maxCantidad = Math.max(...inventarioAgregado.map(i => i.cantidadTotal), 1);

  // Exportar a Excel (HU-08)
  const handleExportExcel = () => {
    exportInventarioToExcel(inventarioAgregado);
  };

  // Exportar PDF simplificado para inventario consolidado (HU-08)
  const handleExportPDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const primaryColor = [26, 54, 93];
    const secondaryColor = [74, 85, 104];
    
    // Franja de membrete
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 15, 'F');
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text('TECHSOL S.A.C. - REPORTE DE INVENTARIO', 15, 10);
    
    // Título principal
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('Análisis Consolidado de Productos Más Solicitados (HU-06)', 15, 30);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text(`Fecha de Emisión: ${new Date().toLocaleString()}`, 15, 36);
    doc.text(`Cantidad de productos catalogados y solicitados: ${inventarioAgregado.length}`, 15, 41);
    
    // Tabla de inventario
    let startY = 55;
    doc.setFillColor(34, 41, 56);
    doc.rect(15, startY - 5, 180, 7, 'F');
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('Rango', 17, startY);
    doc.text('Producto más Solicitado', 32, startY);
    doc.text('Total Unidades', 105, startY);
    doc.text('Pedidos', 135, startY);
    doc.text('Total Facturado (S/)', 155, startY);
    
    startY += 7;
    doc.setFont('Helvetica', 'normal');
    
    inventarioAgregado.forEach((item, index) => {
      if (index % 2 === 0) {
        doc.setFillColor(245, 247, 250);
        doc.rect(15, startY - 4, 180, 5.5, 'F');
      }
      doc.setTextColor(40, 44, 52);
      doc.text(`#${index + 1}`, 18, startY);
      doc.text(item.producto, 32, startY);
      doc.text(item.cantidadTotal.toString(), 110, startY);
      doc.text(item.pedidosCount.toString(), 138, startY);
      doc.text(`S/ ${item.ingresosTotales.toFixed(2)}`, 155, startY);
      
      startY += 6;
    });

    // Diagnosticar conclusiones
    startY += 10;
    doc.setFont('Helvetica', 'bold');
    doc.text('RESUMEN DE RESULTADOS PARA AUDITORÍA:', 15, startY);
    doc.setFont('Helvetica', 'normal');
    doc.text(`- El producto estrella del negocio es "${topProducto.producto}" con ${topProducto.cantidadTotal} unidades.`, 15, startY + 6);
    doc.text(`- Se han distribuido un total acumulado de ${totalUnidadesSolicitadas} unidades de productos tecnológicos.`, 15, startY + 11);
    doc.text(`- El ticket promedio de artículos distribuidos por orden de despacho es de ${promedioPorPedido} unidades.`, 15, startY + 16);

    doc.setFontSize(8);
    doc.setTextColor(115, 125, 140);
    doc.text('TechSol Auditorías Internas @2026. Prototipo de Auditoría e Interfaz.', 15, 285);
    
    doc.save(`Inventario_TechSol_Mas_Solicitados_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="space-y-6" id="reporte-inventario-modulo">
      {/* Bento Grid de Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Desempeño Principal */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-indigo-900 p-6 rounded-2xl text-white shadow-md relative overflow-hidden"
          id="kpi-estrella"
        >
          <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-white">
            <Award className="h-32 w-32" />
          </div>
          <div className="flex items-center space-x-2 bg-indigo-800/40 text-indigo-250 border border-indigo-700/35 w-fit px-3 py-1 rounded-full text-xs font-bold mb-4">
            <Award className="h-3.5 w-3.5" />
            <span>Producto Estrella</span>
          </div>
          <p className="text-indigo-200 text-xs font-semibold uppercase tracking-wider">Más Solicitado (HU-06)</p>
          <h3 className="text-lg font-black mt-1 leading-tight break-words">{topProducto.producto}</h3>
          <p className="text-3xl font-black text-emerald-300 mt-3">{topProducto.cantidadTotal} <span className="text-xs font-normal text-indigo-250">unidades pedidas</span></p>
        </motion.div>

        {/* Volumen Total */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between"
          id="kpi-volumen-despacho"
        >
          <div className="flex justify-between items-center">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Unidades Despachadas</p>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Box className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-800">{totalUnidadesSolicitadas}</h3>
            <p className="text-xs text-slate-400 mt-1">Suma consolidada de inventario en pedidos</p>
          </div>
        </motion.div>

        {/* Promedio de Despacho */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between"
          id="kpi-promedio-pedido"
        >
          <div className="flex justify-between items-center">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Densidad por Pedido</p>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-800">{promedioPorPedido} <span className="text-sm font-normal text-slate-400">uds/pedido</span></h3>
            <p className="text-xs text-slate-400 mt-1">Promedio de artículos por orden de compra</p>
          </div>
        </motion.div>
      </div>

      {/* Panel del Gráfico y la Tabla */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico Bespoke SVG - Productos más Solicitados */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Visualización Gráfica (Suma Unidades)</h3>
            </div>
          </div>

          {inventarioAgregado.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              No hay datos para construir el gráfico de barras.
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {inventarioAgregado.slice(0, 5).map((item, idx) => {
                const porcentaje = (item.cantidadTotal / maxCantidad) * 100;
                return (
                  <div key={item.producto} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate max-w-[240px]">
                        #{idx + 1} - {item.producto}
                      </span>
                      <span className="font-bold text-slate-900">{item.cantidadTotal} uds</span>
                    </div>
                    <div className="relative w-full bg-slate-100 h-6.5 rounded-lg overflow-hidden flex items-center">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${porcentaje}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                        className={`h-full absolute left-0 top-0 rounded-lg ${
                          idx === 0 
                            ? 'bg-gradient-to-r from-blue-500 to-indigo-600' 
                            : idx === 1 
                              ? 'bg-gradient-to-r from-teal-400 to-emerald-500'
                              : 'bg-indigo-400/80'
                        }`}
                      />
                      <span className="relative z-10 pl-3.5 text-[10px] font-black text-white mix-blend-difference">
                        {porcentaje.toFixed(0)}% de demanda máx.
                      </span>
                    </div>
                  </div>
                );
              })}
              <p className="text-[11px] text-slate-450 italic mt-3 text-right">Muestra de los 5 productos más demandados</p>
            </div>
          )}
        </div>

        {/* Tabla Detallada Inventario para Auditoría */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Consolidado General de Demanda</h3>
                <p className="text-[11px] text-slate-400">Total agrupado de artículos y volumen de facturación</p>
              </div>

              {/* Botones Exportar Inventario HU-08 */}
              <div className="flex space-x-1.5 self-end sm:self-auto">
                <button
                  onClick={handleExportPDF}
                  title="Ficha PDF de Inventario Solicitado"
                  className="p-2 text-rose-600 hover:bg-rose-50 border border-rose-100 bg-white rounded-lg transition-all cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleExportExcel}
                  title="Exportar inventario a Excel (.xlsx)"
                  className="flex items-center space-x-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 px-2.5 py-1.5 rounded-lg transition-all font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>XLSX</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-2">Producto</th>
                    <th className="py-2.5 px-2 text-center">Unidades</th>
                    <th className="py-2.5 px-3 text-right">Facturado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {inventarioAgregado.map((item, idx) => (
                    <tr key={item.producto} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2 px-3 font-semibold text-slate-400">
                        #{idx + 1}
                      </td>
                      <td className="py-2 px-2 font-bold text-slate-750 max-w-[150px] truncate" title={item.producto}>
                        {item.producto}
                      </td>
                      <td className="py-2 px-2 text-center font-black text-indigo-650">
                        {item.cantidadTotal}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-800">
                        S/ {item.ingresosTotales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  {inventarioAgregado.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Sin pedidos registrados aún.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
