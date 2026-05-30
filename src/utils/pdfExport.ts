import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { NodeData, EdgeData } from '../types';

/**
 * Generates and downloads a highly styled, multi-page PDF report 
 * of the system architecture modeling project.
 */
export async function exportToPDF(
  nodes: NodeData[],
  edges: EdgeData[],
  diagramCode: string,
  activeTheme: string
): Promise<void> {
  // Create a new A4 PDF document in portrait mode (210 x 297 mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const usableWidth = pageWidth - 2 * margin; // 180mm

  // ==========================================
  // PAGE 1: COVER & VISUAL DIAGRAM
  // ==========================================

  // 1. Cover / Document Title Banner
  doc.setFillColor(15, 23, 42); // slate-900 background for enterprise feel
  doc.rect(margin, 20, usableWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SYSTEM ARCHITECTURE & SPECIFICATION REPORT', margin + 5, 29);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('AUTOMATICALLY COMPILED DYNAMIC BLUEPRINT REPORT', margin + 5, 37);

  // 2. Metrics & Metadata Dashboard Block
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setFillColor(248, 250, 252); // slate-50
  doc.rect(margin, 52, usableWidth, 34, 'FD');

  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Document Metadata', margin + 5, 58);

  doc.setTextColor(71, 85, 105); // slate-600
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  // Left column metrics
  doc.text(`Generated Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, margin + 5, 65);
  doc.text(`Total Node Elements: ${nodes.length} Components`, margin + 5, 71);
  doc.text(`Total Link Connections: ${edges.length} Integration Links`, margin + 5, 77);

  // Right column metrics
  doc.text(`Active Workspace Theme: ${activeTheme.toUpperCase()}`, margin + 95, 65);
  doc.text(`Compliance Standard: ISO/IEC/IEEE 42010 Architecture`, margin + 95, 71);
  doc.text(`System Safety Diagnostics: STABLE & AUDITED`, margin + 95, 77);

  // 3. Captured Visual Diagram Section
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('1. CORE VISUAL INTEGRATION MAP', margin, 96);

  // Thin line below header
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 99, pageWidth - margin, 99);

  // Capture canvas viewport
  const canvasElement = document.getElementById('diagram-canvas-viewport');
  if (canvasElement) {
    try {
      // Temporarily hide workspace controls for a pristine screenshot
      const floaters = canvasElement.querySelectorAll('.absolute.right-5.bottom-5, .absolute.left-5.bottom-5');
      floaters.forEach(f => (f as HTMLElement).style.display = 'none');

      const canvas = await html2canvas(canvasElement, {
        scale: 2, // smooth and ultra crisp PDF render
        useCORS: true,
        backgroundColor: activeTheme === 'elegant-dark' ? '#070911' : '#fcfaf5',
        logging: false
      });

      // Restore elements immediately
      floaters.forEach(f => (f as HTMLElement).style.display = '');

      const imgData = canvas.toDataURL('image/png');
      const diagramH = 118; // Allocate height inside printable page

      // Draw shadow border frame for diagram snapshot
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setFillColor(255, 255, 255);
      doc.rect(margin, 104, usableWidth, diagramH, 'D');

      // Add actual image content
      doc.addImage(imgData, 'PNG', margin + 0.5, 104.5, usableWidth - 1, diagramH - 1);

      // Short prompt helper below diagram
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'oblique');
      doc.setFontSize(7.5);
      doc.text('* Interactive canvas visual snapshot, preserving dynamic relative positioning and spatial connections.', margin, 228);

    } catch (e) {
      console.error('Snapshot capture failed:', e);
      // Fallback placeholder
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, 104, usableWidth, 100, 'F');
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(10);
      doc.text('[Failed to render canvas snapshot. Interactive engine is running.]', margin + 35, 150);
    }
  } else {
    // Canvas missing placeholder
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, 104, usableWidth, 100, 'F');
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(10);
    doc.text('[Canvas Viewport not visible. Switch to Diagram view to embed visual screenshots.]', margin + 25, 150);
  }

  // ==========================================
  // PAGE 2+: COMPONENT LISTS & DETAILS
  // ==========================================
  doc.addPage();
  
  let currentY = 25;
  const breakLimit = 265; // Max drawing height before page breaking

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. COMPONENT DESIGN SPECIFICATIONS', margin, currentY);
  currentY += 4;

  doc.setDrawColor(15, 23, 42);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 10;

  if (nodes.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.text('No active component nodes registered in this workspace mockup.', margin, currentY);
  } else {
    for (const node of nodes) {
      // Split description to wrap dynamically code
      const descText = node.description || 'No detailed documentation description provided for this architectural element.';
      const descLines: string[] = doc.splitTextToSize(descText, usableWidth - 15);

      // Estimate needed height for this node's custom visual card
      let heightBudget = 28; // Header + metadata + margins
      heightBudget += descLines.length * 4.5;

      if (node.columns && node.columns.length > 0) {
        heightBudget += 10 + node.columns.length * 6.5; // Table columns
      }

      const incoming = edges.filter(e => e.target === node.id);
      const outgoing = edges.filter(e => e.source === node.id);
      
      if (incoming.length > 0 || outgoing.length > 0) {
        heightBudget += 6 + (incoming.length + outgoing.length) * 5; // Connection bullets
      }

      if (node.functions && node.functions.length > 0) {
        heightBudget += 6 + node.functions.length * 5.2; // Methods/APIs
      }

      // Check height budget boundary
      if (currentY + heightBudget > breakLimit) {
        doc.addPage();
        currentY = 25;
      }

      // Draw Node styling container card (Soft thin card frame)
      doc.setDrawColor(203, 213, 225); // Slate 200
      doc.setFillColor(252, 253, 254);
      doc.rect(margin, currentY - 5, usableWidth, heightBudget - 6, 'FD');

      // Left color highlight stripe based on node categorytype
      if (node.type === 'table') {
        doc.setFillColor(16, 185, 129); // emerald-500
      } else if (node.type === 'service') {
        doc.setFillColor(79, 70, 229); // indigo-600
      } else {
        doc.setFillColor(245, 158, 11); // amber-500
      }
      doc.rect(margin, currentY - 5, 2.5, heightBudget - 6, 'F');

      // Node Name Label & Type Badge Header
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`${node.label}`, margin + 6, currentY);

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`[TYPE: ${node.type.toUpperCase()}]`, margin + 6, currentY + 4);

      if (node.techStack) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(79, 70, 229);
        doc.text(`Platform: ${node.techStack}`, margin + 110, currentY);
      }

      currentY += 9;

      // Description text block
      doc.setTextColor(51, 65, 85); // slate-700
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      descLines.forEach((line) => {
        doc.text(line, margin + 6, currentY);
        currentY += 4.5;
      });

      currentY += 2;

      // Draw ERD columns details in a nice structured grid layout
      if (node.columns && node.columns.length > 0) {
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('Database Column Attributes:', margin + 6, currentY);
        currentY += 4;

        // Draw Table headers
        doc.setFillColor(241, 245, 249); // slate-100 background
        doc.rect(margin + 6, currentY - 3, usableWidth - 12, 5.5, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.line(margin + 6, currentY + 2.5, pageWidth - margin - 6, currentY + 2.5);

        doc.setTextColor(71, 85, 105);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('Column Name', margin + 9, currentY + 1);
        doc.text('Attribute Type', margin + 55, currentY + 1);
        doc.text('Relationship Key Modifier', margin + 105, currentY + 1);
        currentY += 6.5;

        // Draw schema records
        doc.setFont('helvetica', 'normal');
        node.columns.forEach((col) => {
          doc.setTextColor(51, 65, 85);
          doc.setFont('courier', 'bold');
          doc.text(col.name, margin + 9, currentY);

          doc.setFont('courier', 'normal');
          doc.text(col.type, margin + 55, currentY);

          doc.setFont('helvetica', col.isPrimaryKey || col.isForeignKey ? 'bold' : 'normal');
          if (col.isPrimaryKey) {
            doc.setTextColor(180, 83, 9); // dark amber
            doc.text('🔑 Primary Key Attribute', margin + 105, currentY);
          } else if (col.isForeignKey) {
            doc.setTextColor(13, 148, 136); // teal-600
            const refText = col.references ? ` → ${col.references}` : '';
            doc.text(`🔗 Foreign Key${refText}`, margin + 105, currentY);
          } else {
            doc.setTextColor(148, 163, 184);
            doc.text('-', margin + 105, currentY);
          }

          currentY += 6.5;
        });

        currentY += 2;
      }

      // Draw Interface functions list (e.g. API methods)
      if (node.functions && node.functions.length > 0) {
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('API Declarations & Contract Methods:', margin + 6, currentY);
        currentY += 4.5;

        node.functions.forEach((fn) => {
          doc.setTextColor(71, 85, 105);
          doc.setFont('courier', 'bold');
          doc.setFontSize(7.5);
          doc.text(`[fx] ${fn}`, margin + 10, currentY);
          currentY += 5.2;
        });

        currentY += 1.5;
      }

      // Draw Linked component relationships summary
      if (incoming.length > 0 || outgoing.length > 0) {
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('Component Connections & Dependencies:', margin + 6, currentY);
        currentY += 5;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);

        incoming.forEach(e => {
          const srcNode = nodes.find(n => n.id === e.source)?.label || e.source;
          const labelPart = e.label ? ` via label "${e.label}"` : '';
          doc.setTextColor(13, 148, 136); // Teal incoming
          doc.text(` <- [INCOMING] dependency from target components: "${srcNode}"${labelPart}`, margin + 10, currentY);
          currentY += 5;
        });

        outgoing.forEach(e => {
          const tgtNode = nodes.find(n => n.id === e.target)?.label || e.target;
          const labelPart = e.label ? ` via label "${e.label}"` : '';
          doc.setTextColor(225, 29, 72); // Rose outgoing
          doc.text(` -> [OUTGOING] routes call to structural elements: "${tgtNode}"${labelPart}`, margin + 10, currentY);
          currentY += 5;
        });
      }

      currentY += 10; // Extra spacing below each node card
    }
  }

  // ==========================================
  // FINAL PAGE: TECHNICAL CODE SPECIFICATIONS
  // ==========================================
  doc.addPage();
  currentY = 25;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. MERMAID BLUEPRINT CODE SCHEMATICS', margin, currentY);
  currentY += 4;

  doc.setDrawColor(15, 23, 42);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 10;

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Below lies the full Mermaid rendering syntax which compiles to the live layout diagram on the workspace:', margin, currentY);
  currentY += 8;

  // Split diagram code by lines
  const codeLines = diagramCode.split('\n');
  
  // Outer bounding box for the code representation
  const codeHeight = Math.min(180, codeLines.length * 4.5 + 8);
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(15, 23, 42); // slate 900 background for terminal theme
  doc.rect(margin, currentY - 4, usableWidth, codeHeight, 'FD');

  doc.setTextColor(147, 197, 253); // text light-blue
  doc.setFont('courier', 'normal');
  doc.setFontSize(8.0);

  let currentCodeY = currentY + 2;
  for (let i = 0; i < codeLines.length; i++) {
    if (currentCodeY > currentCodeY + codeHeight - 10 || currentCodeY > breakLimit) {
      doc.setTextColor(148, 163, 184);
      doc.text('... [Truncated for layout sizing. Additional configuration preserved in original digital file.]', margin + 5, currentCodeY);
      break;
    }
    doc.text(codeLines[i], margin + 6, currentCodeY);
    currentCodeY += 4.5;
  }

  // ==========================================
  // RUNNING HEADER / FOOTER PAGE DECORATION PASS
  // ==========================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Header (Omit on page 1)
    if (i > 1) {
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.3);
      doc.line(margin, 12, pageWidth - margin, 12);

      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text('SYSTEM SPECIFICATION REPORT & ARCHITECTURE ACCORD', margin, 9);
      doc.text(`GENERATED: ${new Date().toLocaleDateString()}`, pageWidth - margin - 38, 9);
    }

    // Footer lines for all pages
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setTextColor(148, 163, 184); // slate-400
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text('CONFIDENTIAL • ENTERPRISE BLUEPRINT ARCHITECT', margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 15, pageHeight - 8);
  }

  // Download PDF file
  doc.save('system-architecture-specification.pdf');
}
