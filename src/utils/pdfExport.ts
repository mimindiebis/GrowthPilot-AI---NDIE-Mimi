import { jsPDF } from 'jspdf';
import type { DiagnosticApiResponse } from '../types/diagnostic';

export function downloadDiagnosticPdf(data: DiagnosticApiResponse): void {
  const { diagnostic, input, generatedAt } = data;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 20;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(48, 40, 62); // Deep Plum #30283E
    doc.text(title, margin, y);
    y += 2;
    doc.setDrawColor(130, 112, 216); // Electric Lilac #8270D8
    doc.setLineWidth(0.6);
    doc.line(margin, y, margin + 28, y);
    y += 6;
  };

  const addParagraph = (
    text: string,
    fontSize = 10,
    color: [number, number, number] = [74, 65, 92],
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth) as string[];
    ensureSpace(lines.length * 4.8 + 3);
    doc.text(lines, margin, y);
    y += lines.length * 4.8 + 2.5;
  };

  // Header Banner (Deep Plum #30283E)
  doc.setFillColor(48, 40, 62);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('GrowthPilot AI — Rapport de diagnostic marketing', margin, 14);

  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(generatedAt));

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(232, 226, 245); // Lavender Mist #E8E2F5
  const companyLabel = input.companyName ? `${input.companyName} · ` : '';
  doc.text(
    `${companyLabel}${input.sector} · ${input.companySize} · ${formattedDate}`,
    margin,
    22,
  );
  doc.setFontSize(8.5);
  doc.setTextColor(183, 169, 232); // Soft Lavender #B7A9E8
  doc.text('Think Growth. Powered by AI.', margin, 28);

  y = 44;

  // 1. Vue d'ensemble
  addSectionTitle("1. Vue d'ensemble & maturité marketing");
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(48, 40, 62);
  doc.text(
    `Score global : ${diagnostic.maturityEvaluation.score} / 100 — Niveau ${diagnostic.maturityEvaluation.level}`,
    margin,
    y,
  );
  y += 6;
  addParagraph(diagnostic.maturityEvaluation.summary);
  addParagraph(`Justification : ${diagnostic.maturityEvaluation.justification}`, 9.5);
  addParagraph(
    `Principale opportunité de croissance : ${diagnostic.maturityEvaluation.topGrowthOpportunity}`,
    9.5,
    [91, 72, 182],
  );
  if (diagnostic.maturityEvaluation.missingInformationNote) {
    addParagraph(
      `Éléments non communiqués : ${diagnostic.maturityEvaluation.missingInformationNote}`,
      9,
      [94, 85, 112],
    );
  }
  y += 2;

  // 2. Analyse stratégique & 5 domaines
  addSectionTitle('2. Analyse stratégique & évaluation des 5 domaines');
  addParagraph(`Points forts : ${diagnostic.strategicAnalysis.strengths.join(' ; ')}`, 9.5);
  addParagraph(`Faiblesses : ${diagnostic.strategicAnalysis.weaknesses.join(' ; ')}`, 9.5);
  addParagraph(`Opportunités : ${diagnostic.strategicAnalysis.opportunities.join(' ; ')}`, 9.5);
  addParagraph(
    `Axes d'amélioration : ${diagnostic.strategicAnalysis.improvementAxes.join(' ; ')}`,
    9.5,
  );
  y += 2;

  for (const domain of diagnostic.domainAnalyses) {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(48, 40, 62);
    doc.text(
      `${domain.domainName} — ${domain.maturityLevel} (${domain.maturityScore}/100)`,
      margin,
      y,
    );
    y += 4.5;
    addParagraph(domain.explanation, 9.2);
  }
  y += 2;

  // 3. Recommandations prioritaires
  addSectionTitle('3. Trois recommandations prioritaires');
  for (const rec of diagnostic.recommendations) {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(48, 40, 62);
    doc.text(`${rec.number}. ${rec.title} [Priorité : ${rec.priority}]`, margin, y);
    y += 5;
    addParagraph(`Problématique : ${rec.identifiedIssue}`, 9.3);
    addParagraph(`Solution : ${rec.proposedSolution}`, 9.3);
    addParagraph(`Actions concrètes : ${rec.concreteActions.join(' · ')}`, 9.3);
    addParagraph(
      `Impact commercial attendu : ${rec.expectedCommercialImpact}`,
      9.3,
      [91, 72, 182],
    );
    y += 1.5;
  }

  if (diagnostic.recommendedServices && diagnostic.recommendedServices.length > 0) {
    addSectionTitle('3 bis. Prestations GrowthPilot AI recommandées');
    for (const svc of diagnostic.recommendedServices) {
      ensureSpace(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(48, 40, 62);
      const priceLabel =
        svc.isStandardized && typeof svc.priceHt === 'number'
          ? ` — ${svc.priceHt} EUR HT (${svc.priceTtc ?? svc.priceHt} EUR TTC)`
          : ' — Accompagnement personnalisé sur devis';
      doc.text(`${svc.serviceName}${priceLabel}`, margin, y);
      y += 4.8;
      addParagraph(`Besoin détecté : ${svc.detectedNeed}`, 9.1);
      addParagraph(`Justification : ${svc.recommendationReason}`, 9.1);
      addParagraph(`Bénéfice attendu : ${svc.expectedBenefit}`, 9.1, [91, 72, 182]);
      y += 1;
    }
  }

  // 4. Plan d'action 30 jours
  addSectionTitle("4. Plan d'action marketing sur 30 jours");
  for (const week of diagnostic.growthPlan30Days) {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(48, 40, 62);
    doc.text(week.weekTitle, margin, y);
    y += 5;
    addParagraph(week.themeSummary, 9.2);

    for (const action of week.actions) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(48, 40, 62);
      doc.text(
        `• ${action.name} (${action.priority} · ${action.estimatedDuration})`,
        margin + 2,
        y,
      );
      y += 4.5;
      addParagraph(
        `${action.description} Objectif : ${action.objective} | KPI : ${action.associatedKpi}`,
        9,
      );
    }
    y += 1.5;
  }

  // 5. KPI recommandés
  addSectionTitle('5. Indicateurs recommandés à suivre');
  const kpis = [
    diagnostic.recommendedKpis.leadsIndicator,
    diagnostic.recommendedKpis.costPerOpportunityIndicator,
    diagnostic.recommendedKpis.conversionRateIndicator,
  ];
  for (const kpi of kpis) {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(48, 40, 62);
    doc.text(`${kpi.label} : ${kpi.targetGuidance}`, margin, y);
    y += 4.5;
    addParagraph(`Suivi recommandé : ${kpi.trackingMethod}`, 9);
  }
  addParagraph(diagnostic.recommendedKpis.disclaimer, 8.5, [94, 85, 112]);

  const safeCompany = (input.companyName || input.sector)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  doc.save(`GrowthPilot-AI-Diagnostic-${safeCompany || 'PME'}.pdf`);
}
