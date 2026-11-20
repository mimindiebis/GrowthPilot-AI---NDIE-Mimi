import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Lock,
  Plus,
  Save,
  Settings,
} from 'lucide-react';
import type {
  AdminCommercialService,
  AdminConsultingOffer,
  AdminOverviewResponse,
  ExpertiseDomain,
  OrderStatus,
  QuoteRequestStatus,
} from '../types/commercial';
import { EXPERTISE_DOMAINS } from '../types/commercial';
import { parseJsonResponse } from '../utils/api';
import {
  calculateGrossMargin,
  calculateTtc,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

interface AdminDashboardProps {
  onBackToLanding: () => void;
  onCatalogUpdated: () => void;
}

type AdminTab = 'catalog' | 'operations' | 'margins';

export function AdminDashboard({
  onBackToLanding,
  onCatalogUpdated,
}: AdminDashboardProps) {
  const [adminCode, setAdminCode] = useState('');
  const [authenticatedCode, setAuthenticatedCode] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Paramètres TVA
  const [vatRatePercent, setVatRatePercent] = useState('20');
  const [vatRegimeLabel, setVatRegimeLabel] = useState('');

  // Création nouvelle prestation
  const [showCreateService, setShowCreateService] = useState(false);
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcDomain, setNewSvcDomain] = useState<ExpertiseDomain>('Stratégie marketing');
  const [newSvcPriceHt, setNewSvcPriceHt] = useState('590');
  const [newSvcInternalCost, setNewSvcInternalCost] = useState('220');
  const [newSvcDelay, setNewSvcDelay] = useState('5 à 8 jours ouvrés');
  const [newSvcPresentation, setNewSvcPresentation] = useState('');
  const [newSvcProblem, setNewSvcProblem] = useState('');

  // Filtre rentabilité
  const [marginFilterType, setMarginFilterType] = useState<'all' | 'services' | 'consulting'>('all');

  const fetchOverview = async (code: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { 'x-admin-code': code },
    });
    const data = await parseJsonResponse<AdminOverviewResponse & { error?: string }>(
      res,
      'Accès administrateur refusé.',
    );
    if (!res.ok) {
      throw new Error(data.error || 'Accès administrateur refusé.');
    }
    const parsed = data as AdminOverviewResponse;
    setOverview(parsed);
    setVatRatePercent(String(Math.round(parsed.settings.vatRate * 1000) / 10));
    setVatRegimeLabel(parsed.settings.vatRegimeLabel);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const code = adminCode.trim();
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const payload = await parseJsonResponse<{ ok?: boolean; error?: string }>(
        res,
        'Code administrateur incorrect.',
      );
      if (!res.ok) {
        throw new Error(payload.error || 'Code administrateur incorrect.');
      }
      await fetchOverview(code);
      setAuthenticatedCode(code);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erreur d’authentification.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVat = async () => {
    if (!authenticatedCode) return;
    setFeedback(null);
    const rate = Number(vatRatePercent.replace(',', '.')) / 100;
    if (!Number.isFinite(rate) || rate < 0 || rate > 0.35) {
      setFeedback('Veuillez saisir un taux de TVA valide (entre 0 et 35 %).');
      return;
    }
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify({ vatRate: rate, vatRegimeLabel }),
    });
    if (res.ok) {
      await fetchOverview(authenticatedCode);
      onCatalogUpdated();
      setFeedback('Paramètres TVA mis à jour et propagés au catalogue.');
    }
  };

  const handleUpdateService = async (
    svc: AdminCommercialService,
    patch: Partial<AdminCommercialService>,
  ) => {
    if (!authenticatedCode) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchOverview(authenticatedCode);
      onCatalogUpdated();
      setFeedback(`Prestation « ${svc.name} » enregistrée.`);
    }
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    if (!authenticatedCode) return;
    setFeedback(null);
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify({
        name: newSvcName,
        domain: newSvcDomain,
        priceHt: Number(newSvcPriceHt),
        internalCostHt: Number(newSvcInternalCost),
        estimatedDelay: newSvcDelay,
        presentation: newSvcPresentation,
        problemAddressed: newSvcProblem,
        active: true,
      }),
    });
    if (res.ok) {
      setShowCreateService(false);
      setNewSvcName('');
      setNewSvcPresentation('');
      setNewSvcProblem('');
      await fetchOverview(authenticatedCode);
      onCatalogUpdated();
      setFeedback('Nouvelle prestation ajoutée au catalogue.');
    }
  };

  const handleUpdateConsulting = async (
    offer: AdminConsultingOffer,
    patch: Partial<AdminConsultingOffer>,
  ) => {
    if (!authenticatedCode) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/consulting/${offer.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchOverview(authenticatedCode);
      onCatalogUpdated();
      setFeedback(`Formule « ${offer.name} » mise à jour.`);
    }
  };

  const handleUpdateQuote = async (
    quoteId: string,
    status: QuoteRequestStatus,
    adminNote?: string,
  ) => {
    if (!authenticatedCode) return;
    const res = await fetch(`/api/admin/quotes/${quoteId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify({ status, adminNote }),
    });
    if (res.ok) {
      await fetchOverview(authenticatedCode);
      setFeedback('Statut de la demande de devis mis à jour.');
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    patch: {
      status?: OrderStatus;
      assignedExpertName?: string;
      missionStage?: string;
    },
  ) => {
    if (!authenticatedCode) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': authenticatedCode,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchOverview(authenticatedCode);
      setFeedback('Dossier de commande / mission mis à jour.');
    }
  };

  if (!authenticatedCode || !overview) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5FA] py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5E5570] hover:text-[#30283E]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Retour au site</span>
          </button>

          <form
            onSubmit={handleLogin}
            className="mt-6 rounded-[20px] border border-[#D9DCEB] bg-white p-7 shadow-(--shadow-soft) space-y-5"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
              <Lock className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#5B48B6]">Accès restreint</p>
              <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#30283E]">
                Espace Administration
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#5E5570]">
                Cet espace est réservé au pilotage du catalogue, des tarifs HT/TVA, des demandes de
                devis, des commandes préparées et de la rentabilité.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-access-code"
                className="block text-xs font-semibold text-[#30283E]"
              >
                Code d’accès administrateur
              </label>
              <input
                id="admin-access-code"
                type="password"
                required
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Saisissez le code configuré (ADMIN_ACCESS_CODE)"
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              />
              <p className="mt-1.5 text-[11px] text-[#5E5570]">
                En environnement de démonstration locale, la valeur par défaut est{' '}
                <code className="font-mono text-[#5B48B6]">GROWTHPILOT-ADMIN</code> (modifiable via{' '}
                <code className="font-mono">ADMIN_ACCESS_CODE</code>).
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-[12px] bg-[#8270D8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Vérification…' : 'Déverrouiller l’administration'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Calculs réels de rentabilité à partir des dossiers enregistrés
  const filteredOrders = overview.orders.filter((o) => {
    if (o.status === 'cancelled') return false;
    if (marginFilterType === 'services') return o.orderType === 'standard_services';
    if (marginFilterType === 'consulting') return o.orderType === 'consulting_retainer';
    return true;
  });

  const revenueHtSum = filteredOrders.reduce((acc, o) => acc + o.totalHt, 0);
  const directCostsSum = filteredOrders.reduce(
    (acc, o) =>
      acc +
      o.items.reduce(
        (s, item) =>
          s +
          (item.internalCostHt ?? 0) +
          (item.partnerFeeHt ?? 0) +
          (item.variableFeeHt ?? 0),
        0,
      ),
    0,
  );
  const marginAnalysis = calculateGrossMargin(revenueHtSum, directCostsSum, 0, 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5FA] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B48B6] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour à l’interface client</span>
            </button>
            <h1 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#30283E]">
              Administration commerciale GrowthPilot AI
            </h1>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-[12px] border border-[#D9DCEB] bg-white p-1">
            {[
              { id: 'catalog' as const, label: 'Catalogue & TVA', icon: Settings },
              {
                id: 'operations' as const,
                label: `Devis (${overview.quotes.length}) & Commandes (${overview.orders.length})`,
                icon: ClipboardList,
              },
              { id: 'margins' as const, label: 'Rentabilité & Phases', icon: BarChart3 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'bg-[#8270D8] text-white' : 'text-[#5E5570] hover:text-[#30283E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-[12px] border border-[#B7A9E8] bg-[#E8E2F5]/60 px-4 py-3 text-xs font-medium text-[#30283E]">
            <CheckCircle2 className="h-4 w-4 text-[#5B48B6]" />
            <span>{feedback}</span>
          </div>
        )}

        {/* TAB 1 : CATALOGUE, PRIX, TVA & CONSULTING */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* TVA */}
            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft)">
              <h2 className="text-lg font-bold text-[#30283E]">
                Paramétrage TVA & calcul automatique TTC
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    Taux de TVA (%)
                  </label>
                  <input
                    type="text"
                    value={vatRatePercent}
                    onChange={(e) => setVatRatePercent(e.target.value)}
                    className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    Libellé régime TVA
                  </label>
                  <input
                    type="text"
                    value={vatRegimeLabel}
                    onChange={(e) => setVatRegimeLabel(e.target.value)}
                    className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveVat}
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7]"
                >
                  <Save className="h-4 w-4" />
                  <span>Mettre à jour la TVA</span>
                </button>
              </div>
            </section>

            {/* Prestations Growth Services */}
            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#30283E]">
                    Catalogue Growth Services ({overview.services.length})
                  </h2>
                  <p className="text-xs text-[#5E5570]">
                    Toute modification de tarif ou d’activation s’applique immédiatement sur le
                    site, le configurateur et les recommandations IA.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateService((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-3.5 py-2 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#5B48B6]" />
                  <span>Nouvelle prestation</span>
                </button>
              </div>

              {showCreateService && (
                <form
                  onSubmit={handleCreateService}
                  className="rounded-[16px] border border-[#B7A9E8] bg-[#F7F5FA] p-5 space-y-4"
                >
                  <h3 className="text-sm font-bold text-[#30283E]">
                    Ajouter une prestation au catalogue
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="text"
                      required
                      value={newSvcName}
                      onChange={(e) => setNewSvcName(e.target.value)}
                      placeholder="Nom de la prestation *"
                      className="gp-input px-3 py-2 text-xs sm:col-span-2"
                    />
                    <select
                      value={newSvcDomain}
                      onChange={(e) => setNewSvcDomain(e.target.value as ExpertiseDomain)}
                      className="gp-input px-3 py-2 text-xs"
                    >
                      {EXPERTISE_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      required
                      value={newSvcPriceHt}
                      onChange={(e) => setNewSvcPriceHt(e.target.value)}
                      placeholder="Prix HT (€)"
                      className="gp-input px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      type="number"
                      min="0"
                      value={newSvcInternalCost}
                      onChange={(e) => setNewSvcInternalCost(e.target.value)}
                      placeholder="Coût interne HT (€)"
                      className="gp-input px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={newSvcDelay}
                      onChange={(e) => setNewSvcDelay(e.target.value)}
                      placeholder="Délai estimatif"
                      className="gp-input px-3 py-2 text-xs sm:col-span-2"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={newSvcPresentation}
                    onChange={(e) => setNewSvcPresentation(e.target.value)}
                    placeholder="Présentation de la prestation *"
                    className="gp-input w-full px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newSvcProblem}
                    onChange={(e) => setNewSvcProblem(e.target.value)}
                    placeholder="Problématique traitée *"
                    className="gp-input w-full px-3 py-2 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateService(false)}
                      className="rounded-[10px] border border-[#D9DCEB] bg-white px-3 py-2 text-xs"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="rounded-[10px] bg-[#8270D8] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Créer la prestation
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-[#D9DCEB]">
                {overview.services.map((svc) => (
                  <AdminServiceRow
                    key={svc.id}
                    service={svc}
                    vatRate={overview.settings.vatRate}
                    onSave={handleUpdateService}
                  />
                ))}
              </div>
            </section>

            {/* Offres Growth Consulting */}
            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
              <h2 className="text-lg font-bold text-[#30283E]">
                Formules Growth Consulting (engagement initial 3 mois)
              </h2>
              <div className="divide-y divide-[#D9DCEB]">
                {overview.consultingOffers.map((offer) => (
                  <AdminConsultingRow
                    key={offer.id}
                    offer={offer}
                    vatRate={overview.settings.vatRate}
                    onSave={handleUpdateConsulting}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2 : DEVIS & COMMANDES PRÉPARÉES */}
        {activeTab === 'operations' && (
          <div className="space-y-6">
            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
              <h2 className="text-lg font-bold text-[#30283E]">
                Demandes de devis reçues ({overview.quotes.length})
              </h2>
              {overview.quotes.length === 0 ? (
                <p className="text-sm text-[#5E5570]">
                  Aucune demande de devis soumise pour le moment.
                </p>
              ) : (
                <div className="space-y-4">
                  {overview.quotes.map((quote) => (
                    <AdminQuoteCard
                      key={quote.id}
                      quote={quote}
                      onUpdate={handleUpdateQuote}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
              <h2 className="text-lg font-bold text-[#30283E]">
                Préparations de commandes & abonnements ({overview.orders.length})
              </h2>
              {overview.orders.length === 0 ? (
                <p className="text-sm text-[#5E5570]">
                  Aucune préparation de commande enregistrée pour le moment.
                </p>
              ) : (
                <div className="space-y-4">
                  {overview.orders.map((order) => (
                    <AdminOrderCard
                      key={order.id}
                      order={order}
                      onUpdate={handleUpdateOrder}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3 : RENTABILITÉ & ARCHITECTURE PHASES */}
        {activeTab === 'margins' && (
          <div className="space-y-6">
            <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#30283E]">
                    Indicateurs économiques réels (commandes préparées / actives)
                  </h2>
                  <p className="text-xs text-[#5E5570]">
                    Formule appliquée : Marge brute = Chiffre d’affaires HT − Coûts directs de
                    production (temps interne + partenaires + frais variables).
                  </p>
                </div>

                <div className="inline-flex rounded-[10px] border border-[#D9DCEB] bg-[#F7F5FA] p-1 text-xs">
                  {(
                    [
                      ['all', 'Tous'],
                      ['services', 'Prestations'],
                      ['consulting', 'Consulting 3 mois'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMarginFilterType(val)}
                      className={`rounded-lg px-3 py-1.5 font-semibold ${
                        marginFilterType === val
                          ? 'bg-[#8270D8] text-white'
                          : 'text-[#5E5570] hover:text-[#30283E]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4">
                  <p className="text-xs text-[#5E5570]">Volume dossiers</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#30283E] tabular-nums">
                    {filteredOrders.length}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4">
                  <p className="text-xs text-[#5E5570]">CA HT engagé / préparé</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#30283E] tabular-nums">
                    {formatCurrencyEur(revenueHtSum)}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4">
                  <p className="text-xs text-[#5E5570]">Coûts directs estimés</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#5E5570] tabular-nums">
                    {formatCurrencyEur(marginAnalysis.directProductionCostHt)}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#B7A9E8] bg-[#E8E2F5]/45 p-4">
                  <p className="text-xs font-semibold text-[#5B48B6]">Marge brute HT</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#5B48B6] tabular-nums">
                    {formatCurrencyEur(marginAnalysis.grossMarginHt)}
                  </p>
                  {marginAnalysis.grossMarginPct !== null && (
                    <p className="text-[11px] font-mono text-[#5E5570] tabular-nums">
                      Taux : {marginAnalysis.grossMarginPct} %
                    </p>
                  )}
                </div>
              </div>

              {/* Structure de coût catalogue */}
              <div className="border-t border-[#D9DCEB] pt-5">
                <h3 className="text-sm font-bold text-[#30283E]">
                  Marges unitaires théoriques par prestation du catalogue
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#D9DCEB] text-[#5E5570]">
                        <th className="py-2 pr-4 font-semibold">Prestation</th>
                        <th className="py-2 pr-4 font-semibold">Prix HT</th>
                        <th className="py-2 pr-4 font-semibold">Coûts directs</th>
                        <th className="py-2 pr-4 font-semibold">Marge brute HT</th>
                        <th className="py-2 font-semibold">Taux</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D9DCEB]">
                      {overview.services.map((svc) => {
                        const m = calculateGrossMargin(
                          svc.priceHt,
                          svc.internalCostHt,
                          svc.partnerFeeHt,
                          svc.variableFeeHt,
                        );
                        return (
                          <tr key={svc.id}>
                            <td className="py-2.5 pr-4 font-medium text-[#30283E]">
                              {svc.name}
                            </td>
                            <td className="py-2.5 pr-4 font-mono tabular-nums">
                              {formatCurrencyEur(svc.priceHt)}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-[#5E5570] tabular-nums">
                              {formatCurrencyEur(m.directProductionCostHt)}
                            </td>
                            <td className="py-2.5 pr-4 font-mono font-semibold text-[#5B48B6] tabular-nums">
                              {formatCurrencyEur(m.grossMarginHt)}
                            </td>
                            <td className="py-2.5 font-mono tabular-nums">
                              {m.grossMarginPct !== null ? `${m.grossMarginPct} %` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Séparation claire Phases 1, 2, 3 */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-[20px] border border-[#8270D8] bg-white p-5">
                <p className="text-xs font-semibold text-[#5B48B6]">Phase 1 — Active</p>
                <h3 className="mt-1 text-base font-bold text-[#30283E]">
                  Socle commercial & IA
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5E5570]">
                  Catalogue administré, tarifs HT/TTC dynamiques, recommandations IA reliées au
                  catalogue, configurateur, demandes de devis, préparation de commandes et
                  abonnements 3 mois.
                </p>
              </div>
              <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-5">
                <p className="text-xs font-semibold text-[#5E5570]">Phase 2 — Structurée</p>
                <h3 className="mt-1 text-base font-bold text-[#30283E]">
                  Paiement & Facturation
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5E5570]">
                  Branchement prestataire de paiement (carte bancaire / prélèvement SEPA), factures
                  PDF automatiques et webhooks de confirmation de règlement.
                </p>
              </div>
              <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-5">
                <p className="text-xs font-semibold text-[#5E5570]">Phase 3 — Structurée</p>
                <h3 className="mt-1 text-base font-bold text-[#30283E]">
                  Missions & Experts partenaires
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5E5570]">
                  Affectation d’experts sur dossiers réels, dépôt de livrables client, suivi des
                  rendez-vous et pilotage analytique des reversements partenaires.
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminServiceRow({
  service,
  vatRate,
  onSave,
}: {
  service: AdminCommercialService;
  vatRate: number;
  onSave: (svc: AdminCommercialService, patch: Partial<AdminCommercialService>) => void;
}) {
  const [priceHt, setPriceHt] = useState(String(service.priceHt));
  const [internalCostHt, setInternalCostHt] = useState(String(service.internalCostHt));
  const [active, setActive] = useState(service.active);
  const [estimatedDelay, setEstimatedDelay] = useState(service.estimatedDelay);

  const numericPrice = Number(priceHt) || 0;

  return (
    <div className="py-4 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-4">
        <p className="text-[11px] font-semibold text-[#5B48B6]">{service.domain}</p>
        <p className="text-sm font-bold text-[#30283E]">{service.name}</p>
        <p className="text-xs font-mono text-[#5E5570] tabular-nums">
          TTC ({formatVatPercentage(vatRate)}) :{' '}
          {formatCurrencyEur(calculateTtc(numericPrice, vatRate))}
        </p>
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[11px] text-[#5E5570]">Prix HT (€)</label>
        <input
          type="number"
          min="0"
          value={priceHt}
          onChange={(e) => setPriceHt(e.target.value)}
          className="gp-input mt-1 w-full px-2.5 py-1.5 text-xs font-mono tabular-nums"
        />
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[11px] text-[#5E5570]">Coût interne (€)</label>
        <input
          type="number"
          min="0"
          value={internalCostHt}
          onChange={(e) => setInternalCostHt(e.target.value)}
          className="gp-input mt-1 w-full px-2.5 py-1.5 text-xs font-mono tabular-nums"
        />
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[11px] text-[#5E5570]">Délai estimé</label>
        <input
          type="text"
          value={estimatedDelay}
          onChange={(e) => setEstimatedDelay(e.target.value)}
          className="gp-input mt-1 w-full px-2.5 py-1.5 text-xs"
        />
      </div>

      <div className="lg:col-span-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setActive((a) => !a)}
          className={`rounded-[10px] border px-2.5 py-1.5 text-xs font-semibold ${
            active
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-[#D9DCEB] bg-[#F7F5FA] text-[#5E5570]'
          }`}
        >
          {active ? 'Actif' : 'Inactif'}
        </button>
        <button
          type="button"
          onClick={() =>
            onSave(service, {
              priceHt: Number(priceHt),
              internalCostHt: Number(internalCostHt),
              estimatedDelay,
              active,
            })
          }
          className="rounded-[10px] bg-[#8270D8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
}

function AdminConsultingRow({
  offer,
  vatRate,
  onSave,
}: {
  offer: AdminConsultingOffer;
  vatRate: number;
  onSave: (offer: AdminConsultingOffer, patch: Partial<AdminConsultingOffer>) => void;
}) {
  const [priceHtMonthly, setPriceHtMonthly] = useState(String(offer.priceHtMonthly));
  const [internalCostMonthlyHt, setInternalCostMonthlyHt] = useState(
    String(offer.internalCostMonthlyHt),
  );
  const [active, setActive] = useState(offer.active);

  return (
    <div className="py-4 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <p className="text-sm font-bold text-[#30283E]">{offer.name}</p>
        <p className="text-xs text-[#5E5570]">{offer.tagline}</p>
        <p className="text-[11px] font-mono text-[#5B48B6] tabular-nums">
          Mensuel TTC :{' '}
          {formatCurrencyEur(calculateTtc(Number(priceHtMonthly) || 0, vatRate))} · Engagement 3
          mois : {formatCurrencyEur((Number(priceHtMonthly) || 0) * 3)} HT
        </p>
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[11px] text-[#5E5570]">Mensuel HT (€)</label>
        <input
          type="number"
          min="0"
          value={priceHtMonthly}
          onChange={(e) => setPriceHtMonthly(e.target.value)}
          className="gp-input mt-1 w-full px-2.5 py-1.5 text-xs font-mono tabular-nums"
        />
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[11px] text-[#5E5570]">Coût mensuel (€)</label>
        <input
          type="number"
          min="0"
          value={internalCostMonthlyHt}
          onChange={(e) => setInternalCostMonthlyHt(e.target.value)}
          className="gp-input mt-1 w-full px-2.5 py-1.5 text-xs font-mono tabular-nums"
        />
      </div>

      <div className="lg:col-span-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setActive((a) => !a)}
          className={`rounded-[10px] border px-2.5 py-1.5 text-xs font-semibold ${
            active
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-[#D9DCEB] bg-[#F7F5FA] text-[#5E5570]'
          }`}
        >
          {active ? 'Actif' : 'Inactif'}
        </button>
        <button
          type="button"
          onClick={() =>
            onSave(offer, {
              priceHtMonthly: Number(priceHtMonthly),
              internalCostMonthlyHt: Number(internalCostMonthlyHt),
              active,
            })
          }
          className="rounded-[10px] bg-[#8270D8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
}

function AdminQuoteCard({
  quote,
  onUpdate,
}: {
  quote: AdminOverviewResponse['quotes'][number];
  onUpdate: (quoteId: string, status: QuoteRequestStatus, note?: string) => void;
}) {
  const [status, setStatus] = useState<QuoteRequestStatus>(quote.status);
  const [note, setNote] = useState(quote.adminNote ?? '');

  return (
    <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-semibold text-[#5B48B6]">
            {quote.referenceId}
          </span>{' '}
          <span className="text-sm font-bold text-[#30283E]">
            · {quote.companyName} ({quote.contactName})
          </span>
          <p className="text-xs text-[#5E5570]">
            {quote.contactEmail} · Domaines : {quote.domains.join(', ')}
          </p>
        </div>
        <span className="text-xs text-[#5E5570]">
          {new Date(quote.createdAt).toLocaleDateString('fr-FR')}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[#30283E]">
        <strong>Besoin :</strong> {quote.needSummary} — <strong>Objectifs :</strong>{' '}
        {quote.targetObjectives}
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as QuoteRequestStatus)}
          className="gp-input sm:col-span-3 px-3 py-1.5 text-xs"
        >
          <option value="received">Reçue</option>
          <option value="in_review">En cours d’étude</option>
          <option value="proposal_sent">Proposition envoyée</option>
          <option value="archived">Archivée</option>
        </select>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note conseiller visible dans Mon espace..."
          className="gp-input sm:col-span-7 px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => onUpdate(quote.id, status, note)}
          className="sm:col-span-2 rounded-[10px] bg-[#8270D8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
        >
          Actualiser
        </button>
      </div>
    </div>
  );
}

function AdminOrderCard({
  order,
  onUpdate,
}: {
  order: AdminOverviewResponse['orders'][number];
  onUpdate: (
    orderId: string,
    patch: {
      status?: OrderStatus;
      assignedExpertName?: string;
      missionStage?: string;
    },
  ) => void;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [expert, setExpert] = useState(order.assignedExpertName ?? '');
  const [stage, setStage] = useState(order.missionStage ?? '');

  return (
    <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-semibold text-[#5B48B6]">
            {order.referenceId}
          </span>{' '}
          <span className="text-sm font-bold text-[#30283E]">
            · {order.billingProfile.companyName}
          </span>
          <p className="text-xs text-[#5E5570]">
            {order.items.map((i) => i.name).join(' + ')}
          </p>
        </div>
        <div className="text-right font-mono text-xs tabular-nums">
          <p className="font-bold text-[#30283E]">{formatCurrencyEur(order.totalHt)} HT</p>
          <p className="text-[#5E5570]">{formatCurrencyEur(order.totalTtc)} TTC</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="gp-input sm:col-span-3 px-3 py-1.5 text-xs"
        >
          <option value="prepared_awaiting_payment">En attente de règlement</option>
          <option value="awaiting_kickoff">En attente de lancement</option>
          <option value="in_progress">Mission en cours</option>
          <option value="delivered">Livrée</option>
          <option value="cancelled">Annulée</option>
        </select>
        <input
          type="text"
          value={expert}
          onChange={(e) => setExpert(e.target.value)}
          placeholder="Expert référent affecté (Phase 3)"
          className="gp-input sm:col-span-4 px-3 py-1.5 text-xs"
        />
        <input
          type="text"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          placeholder="Étape mission / livrable..."
          className="gp-input sm:col-span-3 px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() =>
            onUpdate(order.id, {
              status,
              assignedExpertName: expert,
              missionStage: stage,
            })
          }
          className="sm:col-span-2 rounded-[10px] bg-[#8270D8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
        >
          Mettre à jour
        </button>
      </div>
    </div>
  );
}
