import React, { useState, useMemo } from 'react';
import { Pedido } from '../types';
import { exportPedidosToExcel, exportPedidosToPDF } from '../utils/exportUtils';
import { Percent, CalendarCheck, ShieldAlert, Award, FileText, CheckCircle2, BadgePercent, Printer, Download } from 'lucide-react';
import { motion } from 'motion/react';

interface ReportBillingProps {
  pedidos: Pedido[];
}

export default function ReportBilling({ pedidos }: ReportBillingProps) {
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  // Se pre-selecciona Junio (mes actual de la metadata: 2026-06)
  const [selectedMonth, setSelectedMonth] = useState<string>('06');

  const mesesMapping = useMemo(() => [
    { value: '01', label: 'Enero' },
    { value: '02', label: 'Febrero' },
    { value: '03', label: 'Marzo' },
    { value: '04', label: 'Abril' },
    { value: '05', label: 'Mayo' },
    { value: '06', label: 'Junio' },
    { value: '07', label: 'Julio' },
    { value: '08', label: 'Agosto' },
    { value: '09', label: 'Septiembre' },
    { value: '10', label: 'Octubre' },
    { value: '11', label: 'Noviembre' },
    { value: '12', label: 'Diciembre' }
  ], []);

  // Filtrado mensual
  const pedidosMensuales = useMemo(() => {
    return pedidos.filter(p => {
      // Formato YYYY-MM-DD
      const partes = p.fecha.split('-');
      if (partes.length < 2) return false;
      return partes[0] === selectedYear && partes[1] === selectedMonth;
    });
  }, [pedidos, selectedYear, selectedMonth]);

  // Totales de facturación SUNAT (IGV 18%)
  const metricasSUNAT = useMemo(() => {
    let baseImponible = 0;
    let igvConsolidado = 0;
    let totalBruto = 0;
    
    pedidosMensuales.forEach(p => {
      baseImponible += p.subtotal;
      igvConsolidado += p.igv;
      totalBruto += p.total;
    });

    const totalFacturas = pedidosMensuales.length;

    return {
      baseImponible,
      igvConsolidado,
      totalBruto,
      totalFacturas
    };
  }, [pedidosMensuales]);

  // Exportar PDF de SUNAT
  const handleExportPDF = () => {
    const nombreMes = mesesMapping.find(m => m.value === selectedMonth)?.label || 'Mensual';
    exportPedidosToPDF(
      pedidosMensuales,
      `DECLARACION MENSUAL SUNAT - ${nombreMes.toUpperCase()} ${selectedYear}`,
      `SUNAT PDT 621 | Base Imponible: S/ ${metricasSUNAT.baseImponible.toFixed(2)} | IGV: S/ ${metricasSUNAT.igvConsolidado.toFixed(2)}`
    );
  };

  const handleExportExcel = () => {
    const nombreMes = mesesMapping.find(m => m.value === selectedMonth)?.label || 'Mensual';
    exportPedidosToExcel(pedidosMensuales, `SUNAT_Facturas_${nombreMes}_${selectedYear}`);
  };

  return (
    <div className="space-y-6" id="reporte-facturacion-modulo">
      {/* Panel de Controles Mensuales */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <CalendarCheck className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-bold text-slate-800">Generación Mensual SUNAT - HU-07</h2>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Selector de Año */}
            <div>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="2026">Año 2026</option>
                <option value="2025">Año 2025</option>
              </select>
            </div>

            {/* Selector de Mes */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
              {mesesMapping.map((mes) => (
                <button
                  key={mes.value}
                  type="button"
                  onClick={() => setSelectedMonth(mes.value)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    selectedMonth === mes.value
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {mes.label.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Reportes tributarios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Los 3 Totales SUNAT */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Base Imponible */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Imponible Neto</span>
              <h3 className="text-xl font-bold text-slate-800 mt-2">
                S/ {metricasSUNAT.baseImponible.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-450 mt-1">Monto tributable neto</p>
            </div>

            {/* IGV 18% */}
            <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                <BadgePercent className="h-3.5 w-3.5" />
                IGV Consolidado (18%)
              </span>
              <h3 className="text-xl font-bold text-indigo-950 mt-2">
                S/ {metricasSUNAT.igvConsolidado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-indigo-500 font-semibold mt-1">Para declaración PDT 621</p>
            </div>

            {/* Total General */}
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest">Monto Total Facturado</span>
              <h3 className="text-2xl font-black mt-2">
                S/ {metricasSUNAT.totalBruto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-indigo-100/90 mt-1">{metricasSUNAT.totalFacturas} comprobantes electrónicos</p>
            </div>

          </div>

          {/* Listado de Facturación del Mes */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Libro de Ventas Electrónico de {mesesMapping.find(m => m.value === selectedMonth)?.label} {selectedYear}</h3>
                <p className="text-[11px] text-slate-400">Comprobantes válidos asignados para la declaración mensual</p>
              </div>

              {/* Botones de Declaración */}
              <div className="flex space-x-2">
                <button
                  onClick={handleExportPDF}
                  disabled={pedidosMensuales.length === 0}
                  className="p-2 text-rose-600 hover:bg-rose-50 border border-slate-100 bg-white rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Exportar Libro a PDF"
                >
                  <FileText className="h-4 w-4" />
                </button>
                <button
                  onClick={handleExportExcel}
                  disabled={pedidosMensuales.length === 0}
                  className="flex items-center space-x-1 px-3 py-2 text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold rounded-xl transition-all border border-emerald-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar XLSX</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3.5 px-6">SUNAT N° Factura</th>
                    <th className="py-3.5 px-4">Emisión</th>
                    <th className="py-3.5 px-4">RUC / Razón Social</th>
                    <th className="py-3.5 px-4 text-right">Imp. Neto</th>
                    <th className="py-3.5 px-4 text-right">IGV (18%)</th>
                    <th className="py-3.5 px-6 text-right">Monto Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pedidosMensuales.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-3 px-6 font-mono font-bold text-slate-800">
                        {p.facturaNro}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {p.fecha}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {p.cliente}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600">
                        S/ {p.subtotal.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600 italic">
                        S/ {p.igv.toFixed(2)}
                      </td>
                      <td className="py-3 px-6 text-right font-black text-slate-900">
                        S/ {p.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  {pedidosMensuales.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-450 text-xs">
                        No se registran transacciones facturadas para {mesesMapping.find(m => m.value === selectedMonth)?.label} de {selectedYear}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Ficha Declaración PDT 621 SUNAT */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-900 to-slate-950 p-6 rounded-2xl text-white shadow-lg space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-indigo-800/50">
              <Percent className="h-5 w-5 text-emerald-300" />
              <h3 className="text-xs font-black uppercase tracking-widest text-indigo-100">Declarador Auxiliar PDT 621</h3>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Régimen Tributario:</span>
                <span className="font-semibold text-emerald-300">RÉGIMEN MYPE TRIBUTARIO</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Periodo de Renta:</span>
                <span className="font-mono font-bold">{selectedYear} - {selectedMonth}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Tasa de Impuestos:</span>
                <span className="font-semibold">IGV (18.0%), Renta (1.0%)</span>
              </div>
            </div>

            <div className="pt-3 border-t border-indigo-800/50 space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">IGV a Pagar (Débito):</span>
                <span className="font-black text-amber-300">S/ {metricasSUNAT.igvConsolidado.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Pago Cuenta Renta (1.0%):</span>
                <span className="font-bold text-indigo-200">S/ {(metricasSUNAT.baseImponible * 0.01).toFixed(2)}</span>
              </div>
              <div className="bg-indigo-950/70 p-3 rounded-lg flex items-center justify-between text-xs border border-indigo-800/40">
                <span className="font-bold text-slate-350">Presunto Tributo SUNAT:</span>
                <span className="font-black text-rose-300">S/ {(metricasSUNAT.igvConsolidado + (metricasSUNAT.baseImponible * 0.01)).toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-indigo-950/40 p-3 rounded-lg text-[10px] text-indigo-200 leading-relaxed border border-indigo-900/40">
              <ShieldAlert className="h-3.5 w-3.5 text-indigo-300 inline mr-1" />
              <span>Declaración estimada sujeta a compras y retenciones del periodo fiscal {selectedMonth}/{selectedYear}.</span>
            </div>
            
            <button
              onClick={handleExportPDF}
              disabled={pedidosMensuales.length === 0}
              className="w-full flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="h-4.5 w-4.5" />
              <span>Imprimir Ficha SUNAT</span>
            </button>
          </div>
          
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150 text-xs text-slate-500 space-y-2">
            <h4 className="font-bold text-slate-700">Mapeo de Atributos SUNAT (HU-07)</h4>
            <p className="leading-relaxed">
              De acuerdo a la regulación fiscal peruana, se mapea la proporción del impuesto sobre el valor de venta (subtotal):
            </p>
            <ul className="list-disc pl-4 space-y-1 font-mono text-[10.5px]">
              <li><strong>Subtotal:</strong> Base Imponible</li>
              <li><strong>IGV (18%):</strong> Ley de IGV Peruano</li>
              <li><strong>Factura Nro:</strong> Series F (Factura Electrónica)</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
