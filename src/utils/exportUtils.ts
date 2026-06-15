import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { Pedido } from '../types';

/**
 * Exporta un conjunto de datos a formato Excel (.xlsx)
 */
export function exportPedidosToExcel(pedidos: Pedido[], tituloReporte: string) {
  // Mapeamos los campos a un formato legible en español
  const datosFormateados = pedidos.map((p, idx) => ({
    'N°': idx + 1,
    'Fecha': p.fecha,
    'Factura SUNAT': p.facturaNro,
    'Cliente': p.cliente,
    'Producto': p.producto,
    'Cantidad': p.cantidad,
    'Precio Unitario (S/)': p.precioUnitario.toFixed(2),
    'Subtotal (S/)': p.subtotal.toFixed(2),
    'IGV 18% (S/)': p.igv.toFixed(2),
    'Total (S/)': p.total.toFixed(2),
    'Estado': p.estado.toUpperCase()
  }));

  const ws = XLSX.utils.json_to_sheet(datosFormateados);
  const wb = XLSX.utils.book_new();
  
  // Ajustar anchos de columna automáticamente
  const max_len = datosFormateados.reduce((prev: any, next: any) => {
    Object.keys(next).forEach((k) => {
      const val = next[k] ? next[k].toString() : '';
      prev[k] = Math.max(prev[k] || 0, val.length + 3);
    });
    return prev;
  }, {});
  
  const colWidths = Object.keys(max_len).map((k) => ({ wch: max_len[k] }));
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'ReporteTechSol');
  XLSX.writeFile(wb, `${tituloReporte.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`);
}

/**
 * Exporta el reporte consolidado de inventario a formato Excel
 */
export function exportInventarioToExcel(productosSolicitados: { producto: string; cantidadTotal: number; pedidosCount: number; ingresosTotales: number }[]) {
  const datosFormateados = productosSolicitados.map((p, idx) => ({
    'Rango': idx + 1,
    'Producto': p.producto,
    'Cantidad Total Solicitada': p.cantidadTotal,
    'Número de Pedidos': p.pedidosCount,
    'Monto Total Facturado (S/)': p.ingresosTotales.toFixed(2)
  }));

  const ws = XLSX.utils.json_to_sheet(datosFormateados);
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, 'Inventario_Mas_Solicitados');
  XLSX.writeFile(wb, `Consolidado_Inventario_TechSol_${new Date().toISOString().split('T')[0]}.xlsx`);
}

/**
 * Genera un PDF altamente profesional y diagramado con jsPDF
 */
export function exportPedidosToPDF(pedidos: Pedido[], tituloHeader: string, subtitulo: string) {
  const doc = new jsPDF('p', 'mm', 'a4');
  
  // Colores corporativos de TechSol (Azul oscuro / Gris pizarra)
  const primaryColor = [26, 54, 93]; // Deep Blue
  const secondaryColor = [74, 85, 104]; // Slate Gray
  const lightGray = [247, 250, 252];
  const borderGray = [226, 232, 240];
  
  // Agregar membrete y título
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 15, 'F'); // Franja superior azul
  
  // Logo / Título de la empresa
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('TECHSOL S.A.C.', 15, 10);
  
  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(230, 240, 255);
  doc.text('Módulo de Auditoría de Reportes', 150, 10);
  
  // Título del reporte
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(tituloHeader, 15, 30);
  
  // Metadatos del reporte
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text(`Generado por: Auditoría TechSol`, 15, 36);
  doc.text(`Fecha de Emisión: ${new Date().toLocaleString('es-PE')}`, 15, 41);
  doc.text(`Criterio: ${subtitulo}`, 15, 46);
  
  // Línea divisoria
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.line(15, 50, 195, 50);
  
  // Diseñar Tabla de Pedidos
  let startY = 58;
  const colWidths = {
    fecha: 22,
    factura: 23,
    cliente: 48,
    producto: 48,
    cant: 12,
    total: 27
  };
  
  // Cabecera de la Tabla
  doc.setFillColor(34, 41, 56); // Fondo de cabecera oscuro
  doc.rect(15, startY - 5, 180, 7, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Fecha', 16, startY);
  doc.text('Factura', 16 + colWidths.fecha, startY);
  doc.text('Cliente', 16 + colWidths.fecha + colWidths.factura, startY);
  doc.text('Producto', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente, startY);
  doc.text('Cant.', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto, startY);
  doc.text('Total (S/)', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto + colWidths.cant, startY);
  
  startY += 7;
  
  let sumaSubtotal = 0;
  let sumaIgv = 0;
  let sumaTotal = 0;
  
  // Cuerpo de la Tabla
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(33, 37, 41);
  
  pedidos.forEach((p, index) => {
    // Si la tabla supera el tamaño de hoja, agregar nueva página
    if (startY > 265) {
      doc.addPage();
      // Dibujar cabecera nuevamente
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, 210, 10, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(`${tituloHeader} (Continuación)`, 15, 6);
      
      startY = 20;
      doc.setFillColor(34, 41, 56);
      doc.rect(15, startY - 5, 180, 7, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('Fecha', 16, startY);
      doc.text('Factura', 16 + colWidths.fecha, startY);
      doc.text('Cliente', 16 + colWidths.fecha + colWidths.factura, startY);
      doc.text('Producto', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente, startY);
      doc.text('Cant.', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto, startY);
      doc.text('Total (S/)', 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto + colWidths.cant, startY);
      startY += 7;
    }
    
    // Zebra striping
    if (index % 2 === 0) {
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.rect(15, startY - 4, 180, 5.5, 'F');
    }
    
    // Dibujar celdas (recortando textos muy largos para evitar desbordes)
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(40, 44, 52);
    
    doc.text(p.fecha, 16, startY);
    doc.text(p.facturaNro, 16 + colWidths.fecha, startY);
    
    const clienteRecortado = p.cliente.length > 27 ? p.cliente.substring(0, 25) + '...' : p.cliente;
    doc.text(clienteRecortado, 16 + colWidths.fecha + colWidths.factura, startY);
    
    const prodRecortado = p.producto.length > 25 ? p.producto.substring(0, 23) + '...' : p.producto;
    doc.text(prodRecortado, 16 + colWidths.fecha + colWidths.factura + colWidths.cliente, startY);
    
    doc.text(p.cantidad.toString(), 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto + 2, startY);
    
    doc.text(`S/ ${p.total.toFixed(2)}`, 16 + colWidths.fecha + colWidths.factura + colWidths.cliente + colWidths.producto + colWidths.cant + 2, startY);
    
    sumaSubtotal += p.subtotal;
    sumaIgv += p.igv;
    sumaTotal += p.total;
    
    // Dibujar línea inferior sutil de fila
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(15, startY + 1.5, 195, startY + 1.5);
    
    startY += 5.5;
  });
  
  // Agregar bloque de totales y Resumen SUNAT al final
  if (startY > 240) {
    doc.addPage();
    startY = 25;
  }
  
  startY += 5;
  doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.rect(115, startY, 80, 25, 'F');
  doc.setDrawColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(115, startY, 80, 25, 'S');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(33, 37, 41);
  
  doc.text('RESUMEN DE FACTURACIÓN (S/)', 120, startY + 5);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Subtotal Neto:`, 120, startY + 11);
  doc.text(`S/ ${sumaSubtotal.toFixed(2)}`, 175, startY + 11);
  
  doc.text(`IGV Consolidado (18%):`, 120, startY + 16);
  doc.text(`S/ ${sumaIgv.toFixed(2)}`, 175, startY + 16);
  
  doc.setFont('Helvetica', 'bold');
  doc.text(`MONTO TOTAL:`, 120, startY + 21);
  doc.text(`S/ ${sumaTotal.toFixed(2)}`, 175, startY + 21);
  
  // Firma y Pie de página oficiales
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(115, 125, 140);
  doc.text('Este documento es un reporte consolidado emitido como copia del módulo administrativo de TechSol.', 15, 285);
  doc.text('PROTOTIPO DE REPORTES - TECHSOL S.A.C. | Todos los derechos reservados. @2026', 15, 289);
  
  doc.save(`${tituloHeader.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
}
