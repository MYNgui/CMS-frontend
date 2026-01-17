const PDFDocument = require("pdfkit");

/**
 * Generate a professional invoice PDF with perfect alignment
 * @param {Response} res - Express response object
 * @param {Object} data - Invoice data
 */
module.exports = function generateInvoicePdf(res, data) {
  const doc = new PDFDocument({ 
    size: "A4", 
    margin: 50,
    bufferPages: true
  });

  // Response headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `inline; filename=Invoice_${data.invoice.invoiceCode}.pdf`
  );

  doc.pipe(res);

  // ===== CONSTANTS =====
  const PAGE = {
    width: 595.28,    // A4 width in points
    height: 841.89,   // A4 height in points
    margin: 50
  };
  
  const CONTENT_WIDTH = PAGE.width - (PAGE.margin * 2); // 495.28
  
  // Colors
  const COLORS = {
    primary: '#2c3e50',
    secondary: '#3498db',
    accent: '#e74c3c',
    lightGray: '#f8f9fa',
    border: '#dee2e6',
    darkGray: '#6c757d',
    text: '#333333'
  };

  // Fonts
  const FONTS = {
    regular: 'Helvetica',
    bold: 'Helvetica-Bold'
  };

  // Current Y position
  let currentY = PAGE.margin;

  // ===== HELPER FUNCTIONS =====
  const formatCurrency = (amount) => {
    const num = parseFloat(amount);
    return `RM ${num.toFixed(2)}`;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-MY', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const addNewPageIfNeeded = (requiredHeight) => {
    if (currentY + requiredHeight > PAGE.height - PAGE.margin) {
      doc.addPage();
      currentY = PAGE.margin;
      return true;
    }
    return false;
  };

  // ===== 1. HEADER SECTION =====
  const drawHeader = () => {
    // Left side - Company Info (40% of width)
    const leftWidth = CONTENT_WIDTH * 0.4;
    let leftY = currentY;
    
    // Company name
    doc.fillColor(COLORS.primary)
       .fontSize(16)
       .font(FONTS.bold)
       .text(data.company?.legalName || 'Company Name', PAGE.margin, leftY);
    
    leftY += 20;
    
    // Company contact info
    doc.fillColor(COLORS.darkGray)
       .fontSize(10)
       .font(FONTS.regular);
    
    if (data.company?.email) {
      doc.text(`Email: ${data.company.email}`, PAGE.margin, leftY);
      leftY += 15;
    }
    
    if (data.company?.phone) {
      doc.text(`Phone: ${data.company.phone}`, PAGE.margin, leftY);
      leftY += 15;
    }
    
    if (data.company?.address) {
      const addressLines = doc.text(data.company.address, PAGE.margin, leftY, {
        width: leftWidth - 10,
        lineGap: 3
      });
      leftY += addressLines * 15;
    }

    // Right side - Invoice Box (60% of width, properly positioned)
    const rightX = PAGE.margin + leftWidth + 20; // Add 20pt gap between columns
    const rightWidth = CONTENT_WIDTH * 0.6 - 20; // Account for the gap
    
    // INVOICE title
    doc.fillColor(COLORS.primary)
       .fontSize(28)
       .font(FONTS.bold)
       .text('INVOICE', rightX, currentY, { 
         align: 'right', 
         width: rightWidth 
       });
    
    // Invoice details box - positioned after title
    const boxY = currentY + 40;
    const boxHeight = 90;
    
    // Draw box border
    doc.rect(rightX, boxY, rightWidth, boxHeight)
       .strokeColor(COLORS.border)
       .lineWidth(1)
       .stroke();
    
    // Invoice details content
    let detailY = boxY + 15;
    const labelWidth = 80;
    const valueWidth = rightWidth - labelWidth - 30; // 30 for padding
    
    doc.fillColor(COLORS.text)
       .fontSize(10);
    
    // Invoice Number
    doc.font(FONTS.bold)
       .text('Invoice Number:', rightX + 15, detailY, { width: labelWidth });
    doc.font(FONTS.regular)
       .text(data.invoice.invoiceCode, rightX + labelWidth + 15, detailY, { 
         width: valueWidth,
         align: 'right' 
       });
    detailY += 20;
    
    // Invoice Date
    doc.font(FONTS.bold)
       .text('Invoice Date:', rightX + 15, detailY, { width: labelWidth });
    doc.font(FONTS.regular)
       .text(formatDate(data.invoice.invoiceDate), rightX + labelWidth + 15, detailY, { 
         width: valueWidth,
         align: 'right' 
       });
    detailY += 20;
    
    // Due Date
    doc.font(FONTS.bold)
       .text('Due Date:', rightX + 15, detailY, { width: labelWidth });
    const dueDate = data.invoice.dueDate ? 
                    formatDate(data.invoice.dueDate) : 
                    formatDate(new Date(new Date(data.invoice.invoiceDate).setDate(new Date(data.invoice.invoiceDate).getDate() + 30)));
    doc.font(FONTS.regular)
       .text(dueDate, rightX + labelWidth + 15, detailY, { 
         width: valueWidth,
         align: 'right' 
       });
    
    // Update currentY to the maximum of left and right heights
    const leftHeight = leftY - currentY;
    const rightHeight = boxY + boxHeight - currentY;
    currentY += Math.max(leftHeight, rightHeight) + 30;
  };

  // ===== 2. CUSTOMER SECTION =====
  const drawCustomerSection = () => {
    addNewPageIfNeeded(100);
    
    doc.fillColor(COLORS.primary)
       .fontSize(12)
       .font(FONTS.bold)
       .text('BILL TO', PAGE.margin, currentY);
    
    currentY += 20;
    
    doc.fillColor(COLORS.text)
       .fontSize(10)
       .font(FONTS.regular);
    
    const customerName = data.customer?.displayName || data.customer?.name || 'Walk-in Customer';
    doc.text(customerName, PAGE.margin, currentY);
    
    currentY += 15;
    
    if (data.customer?.address) {
      const addressLines = doc.text(data.customer.address, PAGE.margin, currentY, {
        width: 250,
        lineGap: 3
      });
      currentY += addressLines * 15;
    }
    
    if (data.customer?.email) {
      doc.text(`Email: ${data.customer.email}`, PAGE.margin, currentY);
      currentY += 15;
    }
    
    if (data.customer?.phone) {
      doc.text(`Phone: ${data.customer.phone}`, PAGE.margin, currentY);
      currentY += 15;
    }
    
    currentY += 30;
  };

  // ===== 3. ITEMS TABLE =====
  const drawItemsTable = () => {
    addNewPageIfNeeded(150);
    
    // Table configuration
    const colWidths = {
      item: 300,      // Item name/description
      qty: 70,        // Quantity
      unitPrice: 90,  // Unit Price
      total: 90       // Total
    };
    
    const tableWidth = colWidths.item + colWidths.qty + colWidths.unitPrice + colWidths.total;
    const tableX = PAGE.margin + (CONTENT_WIDTH - tableWidth) / 2;
    
    // Table Header
    const headerHeight = 25;
    const headerY = currentY;
    
    // Header background
    doc.rect(tableX, headerY, tableWidth, headerHeight)
       .fill(COLORS.primary);
    
    // Header text
    doc.fillColor('#ffffff')
       .fontSize(10)
       .font(FONTS.bold);
    
    let textX = tableX;
    
    // ITEM column
    doc.text('ITEM', textX + 10, headerY + 8, { width: colWidths.item - 20 });
    textX += colWidths.item;
    
    // QTY column
    doc.text('QTY', textX + 5, headerY + 8, { 
      width: colWidths.qty - 10, 
      align: 'center' 
    });
    textX += colWidths.qty;
    
    // UNIT PRICE column
    doc.text('UNIT PRICE', textX + 5, headerY + 8, { 
      width: colWidths.unitPrice - 10, 
      align: 'right' 
    });
    textX += colWidths.unitPrice;
    
    // TOTAL column
    doc.text('TOTAL', textX + 5, headerY + 8, { 
      width: colWidths.total - 10, 
      align: 'right' 
    });
    
    // Table rows
    currentY = headerY + headerHeight;
    const rowHeight = 30;
    
    doc.fillColor(COLORS.text)
       .fontSize(10)
       .font(FONTS.regular);
    
    data.order_detail.forEach((item, index) => {
      addNewPageIfNeeded(rowHeight + 10);
      
      const rowY = currentY;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(tableX, rowY, tableWidth, rowHeight)
           .fill(COLORS.lightGray);
        doc.fillColor(COLORS.text);
      }
      
      // Item name
      textX = tableX;
      doc.text(item.itemName || 'Item', textX + 10, rowY + 10, {
        width: colWidths.item - 20
      });
      textX += colWidths.item;
      
      // Quantity
      doc.text(item.quantity.toString(), textX + 5, rowY + 10, {
        width: colWidths.qty - 10,
        align: 'center'
      });
      textX += colWidths.qty;
      
      // Unit Price
      doc.text(formatCurrency(item.unitPrice), textX + 5, rowY + 10, {
        width: colWidths.unitPrice - 10,
        align: 'right'
      });
      textX += colWidths.unitPrice;
      
      // Total
      doc.font(FONTS.bold)
         .text(formatCurrency(item.total), textX + 5, rowY + 10, {
           width: colWidths.total - 10,
           align: 'right'
         })
         .font(FONTS.regular);
      
      // Row bottom border
      doc.strokeColor(COLORS.border)
         .lineWidth(0.5)
         .moveTo(tableX, rowY + rowHeight)
         .lineTo(tableX + tableWidth, rowY + rowHeight)
         .stroke();
      
      currentY += rowHeight;
    });
    
    // Draw table border
    doc.strokeColor(COLORS.border)
       .lineWidth(1)
       .rect(tableX, headerY, tableWidth, currentY - headerY)
       .stroke();
    
    currentY += 20;
    
    return { tableX, tableWidth, colWidths };
  };

  // ===== 4. TOTALS SECTION =====
  const drawTotals = (tableInfo) => {
    addNewPageIfNeeded(100);
    
    const { tableX, tableWidth, colWidths } = tableInfo;
    const totalsX = tableX + colWidths.item + colWidths.qty;
    const totalsWidth = colWidths.unitPrice + colWidths.total;
    
    // Calculate totals
    const subtotal = data.invoice.subtotal || 
                    data.order_detail.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);
    const taxAmount = data.invoice.taxAmount || 0;
    const totalAmount = data.invoice.totalAmount || subtotal + taxAmount;
    
    // Totals box
    const totalsBoxY = currentY;
    const totalsBoxHeight = taxAmount > 0 ? 80 : 60;
    
    doc.rect(totalsX, totalsBoxY, totalsWidth, totalsBoxHeight)
       .strokeColor(COLORS.border)
       .lineWidth(1)
       .stroke();
    
    let y = totalsBoxY + 15;
    
    // Subtotal
    doc.fillColor(COLORS.text)
       .fontSize(10)
       .font(FONTS.regular)
       .text('Subtotal:', totalsX + 10, y);
    doc.text(formatCurrency(subtotal), totalsX + totalsWidth - 100, y, { align: 'left' });
    y += 20;
    
    // Tax (if any)
    if (taxAmount > 0) {
      doc.text(`Tax:`, totalsX + 10, y);
      doc.text(formatCurrency(taxAmount), totalsX + totalsWidth - 100, y, { align: 'left' });
      y += 20;
    }
    
    // Total
    doc.fontSize(12)
       .font(FONTS.bold)
       .text('TOTAL:', totalsX + 10, y);
    doc.text(formatCurrency(totalAmount), totalsX + totalsWidth - 100, y, { align: 'left' });
    
    currentY = totalsBoxY + totalsBoxHeight + 20;
  };

  // ===== 5. PAYMENT & STATUS SECTION =====
  const drawPaymentStatus = () => {
    addNewPageIfNeeded(60);
    
    // Two-column layout for payment terms and status
    const leftWidth = CONTENT_WIDTH * 0.6;
    const rightWidth = CONTENT_WIDTH * 0.4;
    const rightX = PAGE.margin + leftWidth;
    
    // Payment Terms (left)
    doc.fillColor(COLORS.darkGray)
       .fontSize(10)
       .font(FONTS.bold)
       .text('Payment Terms:', PAGE.margin, currentY);
    
    const terms = data.invoice.paymentTerms || 'Payment due within 30 days';
    doc.font(FONTS.regular)
       .text(terms, PAGE.margin + 80, currentY, {
         width: leftWidth - 80
       });
    
    // Status (right)
    const status = data.invoice.invoiceStatus || 'pending';
    const statusColor = status.toLowerCase() === 'paid' ? '#28a745' : 
                       status.toLowerCase() === 'pending' ? '#ffc107' : COLORS.accent;
    
    doc.fillColor(COLORS.darkGray)
       .fontSize(10)
       .font(FONTS.bold)
       .text('Status:', rightX + 120, currentY, { align: 'left' });
    
    doc.fillColor(statusColor)
       .font(FONTS.bold)
       .text(status.toUpperCase(), rightX, currentY, { align: 'right' });
    
    currentY += 25;
  };

  // ===== 6. FOOTER SECTION =====
  const drawFooter = () => {
    addNewPageIfNeeded(80);
    
    // Thank you message
    doc.fillColor(COLORS.primary)
       .fontSize(12)
       .font(FONTS.bold)
       .text('Thank you for your business!', PAGE.margin, currentY, {
         align: 'center',
         width: CONTENT_WIDTH
       });
    
    currentY += 20;
    
    // Notes (if any)
    if (data.invoice.notes) {
      doc.fillColor(COLORS.darkGray)
         .fontSize(9)
         .font(FONTS.italic)
         .text('Notes:', PAGE.margin, currentY);
      
      doc.font(FONTS.regular)
         .text(data.invoice.notes, PAGE.margin + 35, currentY, {
           width: CONTENT_WIDTH - 40,
           lineGap: 3
         });
      
      currentY += 30;
    }
    
    // Page numbering
    const pages = doc.bufferedPageRange();
    for (let i = 0; i < pages.count; i++) {
      doc.switchToPage(i);
      
      doc.fillColor(COLORS.darkGray)
         .fontSize(8)
         .font(FONTS.regular)
         .text(
           `Page ${i + 1} of ${pages.count}`,
           PAGE.margin,
           currentY + 300,
           { align: 'right' }
         );
    }
  };

  // ===== MAIN EXECUTION =====
  try {
    // Draw all sections
    drawHeader();
    drawCustomerSection();
    const tableInfo = drawItemsTable();
    drawTotals(tableInfo);
    drawPaymentStatus();
    drawFooter();
    
    doc.end();
  } catch (error) {
    console.error('PDF Generation Error:', error);
    
    // Error fallback
    doc.fontSize(12)
       .text('Error generating invoice.', PAGE.margin, 50);
    doc.text('Please contact support.', PAGE.margin, 65);
    doc.end();
  }
};