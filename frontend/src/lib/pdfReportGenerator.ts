import jsPDF from 'jspdf';
import { AnomalyIncident } from '../types';

export const generateIncidentPDF = (incident: AnomalyIncident) => {
  if (!incident) return;

  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 15;

  const checkPageBreak = (heightNeeded: number) => {
    if (y + heightNeeded > pageHeight - margin) {
      doc.addPage();
      y = 15;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900 background
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('LOG FILE ANOMALY EXPLAINER', margin, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`INCIDENT REPORT: ${incident.id || 'INC-UNKNOWN'}`, margin, 19);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin, 19, { align: 'right' });

  y = 35;

  // Title Box
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  
  const titleLines = doc.splitTextToSize(incident.title || 'Anomaly Incident Report', contentWidth - 10);
  doc.text(titleLines, margin + 5, y + 8);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const summaryLines = doc.splitTextToSize(incident.summary || '', contentWidth - 10);
  doc.text(summaryLines, margin + 5, y + 16);

  y += 32;

  // Key Metadata Grid
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

  doc.setFontSize(7.5);
  const colW = contentWidth / 4;

  // Col 1: Severity & Status
  doc.setTextColor(100, 116, 139);
  doc.text('SEVERITY / STATUS', margin + 4, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${incident.severity || 'P2-HIGH'} (${incident.status || 'ACTIVE'})`, margin + 4, y + 14);

  // Col 2: Primary Service
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('PRIMARY SERVICE', margin + colW + 4, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${incident.primaryService || 'unknown'}`, margin + colW + 4, y + 14);

  // Col 3: Anomaly Score
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('ANOMALY SCORE', margin + colW * 2 + 4, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(225, 29, 72); // red-600
  doc.text(`${((incident.anomalyScore || 0) * 100).toFixed(0)}% Isolation Forest`, margin + colW * 2 + 4, y + 14);

  // Col 4: Trace ID
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('TRACE ID', margin + colW * 3 + 4, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${incident.traceId || 'N/A'}`, margin + colW * 3 + 4, y + 14);

  y += 28;

  // Gemini RAG Explanation Section
  if (incident.explanation) {
    checkPageBreak(50);

    doc.setFillColor(236, 254, 255); // cyan-50
    doc.setDrawColor(6, 182, 212); // cyan-500
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 116, 144);
    doc.text('AI Root Cause Analysis (Gemini RAG)', margin, y);

    y += 6;

    // Root cause box
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Identified Root Cause (Confidence: ${((incident.explanation.confidenceScore || 0) * 100).toFixed(0)}%)`, margin, y);
    
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const rcLines = doc.splitTextToSize(incident.explanation.rootCause || '', contentWidth);
    doc.text(rcLines, margin, y);
    y += rcLines.length * 4.5 + 4;

    // Causal chain
    if (incident.explanation.causalChainSummary) {
      checkPageBreak(15);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Causal Chain Flow:', margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(71, 85, 105);
      const chainLines = doc.splitTextToSize(incident.explanation.causalChainSummary, contentWidth);
      doc.text(chainLines, margin, y);
      y += chainLines.length * 4.5 + 4;
    }

    // Impact Assessment
    if (incident.explanation.impactAssessment) {
      checkPageBreak(15);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Impact Assessment:', margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      const impactLines = doc.splitTextToSize(incident.explanation.impactAssessment, contentWidth);
      doc.text(impactLines, margin, y);
      y += impactLines.length * 4.5 + 4;
    }

    // Supporting Evidence
    if (incident.explanation.supportingEvidence && incident.explanation.supportingEvidence.length > 0) {
      checkPageBreak(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Supporting Technical Evidence:', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      incident.explanation.supportingEvidence.forEach((ev) => {
        checkPageBreak(10);
        const evLines = doc.splitTextToSize(`• ${ev}`, contentWidth - 5);
        doc.text(evLines, margin + 2, y);
        y += evLines.length * 4 + 2;
      });
      y += 2;
    }

    // Remediation Steps
    if (incident.explanation.remediationSteps && incident.explanation.remediationSteps.length > 0) {
      checkPageBreak(25);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Recommended Remediation Steps:', margin, y);
      y += 5;

      incident.explanation.remediationSteps.forEach((step) => {
        checkPageBreak(20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(`Step ${step.step}: ${step.action} [Risk: ${step.risk}]`, margin + 2, y);
        y += 4.5;

        if (step.command) {
          doc.setFont('courier', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(30, 41, 59);
          const cmdLines = doc.splitTextToSize(`$ ${step.command}`, contentWidth - 10);
          doc.setFillColor(241, 245, 249);
          doc.rect(margin + 2, y - 3, contentWidth - 4, cmdLines.length * 4 + 3, 'F');
          doc.text(cmdLines, margin + 4, y + 1);
          y += cmdLines.length * 4 + 5;
        } else {
          y += 2;
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
      });
    }

    y += 6;
  }

  // Component Nodes Topology Table
  if (incident.nodes && incident.nodes.length > 0) {
    checkPageBreak(35);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Service Topology & Component Metrics', margin, y);
    y += 6;

    // Table Header
    doc.setFillColor(226, 232, 240);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text('Component Label', margin + 3, y + 5);
    doc.text('Type', margin + 60, y + 5);
    doc.text('Status', margin + 100, y + 5);
    doc.text('Latency', margin + 130, y + 5);
    doc.text('Error Rate', margin + 160, y + 5);
    y += 8;

    doc.setFont('helvetica', 'normal');
    incident.nodes.forEach((node) => {
      checkPageBreak(8);
      doc.setTextColor(15, 23, 42);
      doc.text(node.label || 'N/A', margin + 3, y + 4);
      doc.text(node.type || 'service', margin + 60, y + 4);
      doc.text((node.status || 'healthy').toUpperCase(), margin + 100, y + 4);
      doc.text(`${node.metrics?.latencyMs ?? 0} ms`, margin + 130, y + 4);
      doc.text(`${node.metrics?.errorRate ?? 0}%`, margin + 160, y + 4);
      
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6, margin + contentWidth, y + 6);
      y += 7;
    });

    y += 6;
  }

  // Sample Anomaly Logs
  if (incident.sampleLogs && incident.sampleLogs.length > 0) {
    checkPageBreak(35);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Sample Anomalous Log Entries', margin, y);
    y += 6;

    incident.sampleLogs.forEach((log) => {
      checkPageBreak(22);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      
      const logMsg = log.message || '';
      const wrappedMsg = doc.splitTextToSize(logMsg, contentWidth - 10);
      const boxH = Math.max(16, 10 + wrappedMsg.length * 3.5);

      doc.roundedRect(margin, y, contentWidth, boxH, 1.5, 1.5, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(225, 29, 72); // red
      doc.text(`[${log.level || 'ERROR'}] ${log.timestamp || ''} - Service: ${log.service || 'unknown'}`, margin + 3, y + 4);

      doc.setFont('courier', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(wrappedMsg, margin + 3, y + 9);

      y += boxH + 4;
    });
  }

  // Footer on all pages
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Log File Anomaly Explainer - Automated Incident Report', margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const safeFilename = (incident.id || 'incident').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`Incident_Report_${safeFilename}.pdf`);
};
