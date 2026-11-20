import { useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  CalendarClock,
  FileText,
  Info,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type {
  ClientRecordsResponse,
  CommercialSettings,
  CompanyBillingProfile,
  PublicCommercialService,
} from '../types/commercial';
import type { UserWorkspaceState } from '../types/diagnostic';
import {
  calculateTtc,
  calculateVatAmount,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';
import { parseJsonResponse } from '../utils/api';

interface ClientCommercialPanelProps {
  workspace: UserWorkspaceState;
  services: PublicCommercialService[];
  settings: CommercialSettings;
  onToggleService: (serviceId: string) => void;
  onInspectService: (service: PublicCommercialService) => void;
  onOpenParcoursA: () => void;
  onOpenParcoursB: () => void;
  onSaveCompanyProfile: (profile: CompanyBillingProfile) => void;
}

const QUOTE_STATUS_LABELS: Record<string, string> = {
  received: 'Demande reçue — en attente d’étude',
  in_review: 'En cours d’étude par un conseiller',
  proposal_sent: 'Proposition commerciale transmise',
  archived: 'Dossier archivé',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  prepared_awaiting_payment: 'Préparée — en attente de règlement (Phase 2)',
  awaiting_kickoff: 'En attente de lancement',
  in_progress: 'Mission en cours',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export function ClientCommercialPanel({
  workspace,
  services,
  settings,
  onToggleService,
  onInspectService,
  onOpenParcoursA,
  onOpenParcoursB,
  onSaveCompanyProfile,
}: ClientCommercialPanelProps) {
  const [records, setRecords] = useState<ClientRecordsResponse>({
    quotes: [],
    orders: [],
    notifications: [],
  });
  const [loadingRecords, setLoadingRecords] = useState(false);

  const [companyName, setCompanyName] = useState(
    workspace.companyProfile?.companyName || workspace.lastDiagnostic?.input.companyName || '',
  );
  const [siretOrVat, setSiretOrVat] = useState(workspace.companyProfile?.siretOrVat || '');
  const [billingAddress, setBillingAddress] = useState(
    workspace.companyProfile?.billingAddress || '',
  );
  const [contactName, setContactName] = useState(workspace.companyProfile?.contactName || '');
  const [contactEmail, setContactEmail] = useState(workspace.companyProfile?.contactEmail || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    let active = true;
    const refs = workspace.trackedReferenceIds;
    if (refs.length === 0) {
      setRecords({ quotes: [], orders: [], notifications: [] });
      return;
    }

    setLoadingRecords(true);
    fetch('/api/client/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referenceIds: refs }),
    })
      .then((res) => (res.ok ? parseJsonResponse<ClientRecordsResponse>(res) : null))
      .then((data: ClientRecordsResponse | null) => {
        if (active && data) setRecords(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingRecords(false);
      });

    return () => {
      active = false;
    };
  }, [workspace.trackedReferenceIds]);

  const selectedServices = services.filter((svc) =>
    workspace.selectedServiceIds.includes(svc.id),
  );
  const totalHt = selectedServices.reduce((s, svc) => s + svc.priceHt, 0);
  const vatAmount = calculateVatAmount(totalHt, settings.vatRate);
  const totalTtc = calculateTtc(totalHt, settings.vatRate);

  const handleSaveProfile = () => {
    onSaveCompanyProfile({
      companyName: companyName.trim(),
      siretOrVat: siretOrVat.trim() || undefined,
      billingAddress: billingAddress.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Ma sélection « Mon accompagnement » */}
      <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 shadow-(--shadow-soft) space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#D9DCEB] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#5B48B6]">Mon accompagnement</p>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#30283E]">
              Prestations sélectionnées ({selectedServices.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenParcoursB}
              className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-3.5 py-2 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]"
            >
              <FileText className="h-3.5 w-3.5 text-[#5B48B6]" />
              <span>Demander un devis</span>
            </button>
            {selectedServices.length > 0 && (
              <button
                type="button"
                onClick={onOpenParcoursA}
                className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#8270D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Préparer ma commande</span>
              </button>
            )}
          </div>
        </div>

        {selectedServices.length === 0 ? (
          <p className="text-sm text-[#5E5570]">
            Vous n’avez pas encore ajouté de prestation à votre sélection. Consultez nos
            recommandations IA ou le catalogue Growth Services pour en ajouter librement.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-2.5">
              {selectedServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#5B48B6]">{svc.domain}</p>
                    <button
                      type="button"
                      onClick={() => onInspectService(svc)}
                      className="text-sm font-bold text-[#30283E] hover:text-[#5B48B6] text-left"
                    >
                      {svc.name}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-sm font-bold text-[#30283E]">
                        {formatCurrencyEur(svc.priceHt)} HT
                      </p>
                      <p className="text-[11px] text-[#5E5570]">
                        {formatCurrencyEur(calculateTtc(svc.priceHt, settings.vatRate))} TTC
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Retirer ${svc.name}`}
                      onClick={() => onToggleService(svc.id)}
                      className="rounded-lg p-1.5 text-[#5E5570] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/45 p-5 space-y-2 text-sm">
              <div className="flex justify-between text-[#5E5570]">
                <span>Total HT</span>
                <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                  {formatCurrencyEur(totalHt)}
                </span>
              </div>
              <div className="flex justify-between text-[#5E5570]">
                <span>TVA ({formatVatPercentage(settings.vatRate)})</span>
                <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                  {formatCurrencyEur(vatAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#D9DCEB] pt-2 font-bold">
                <span>Total TTC</span>
                <span className="font-mono text-base text-[#5B48B6] tabular-nums">
                  {formatCurrencyEur(totalTtc)}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Commandes préparées & Demandes de devis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#30283E]">
              Commandes & abonnements préparés ({records.orders.length})
            </h3>
            {loadingRecords && <span className="text-xs text-[#5E5570]">Actualisation…</span>}
          </div>

          {records.orders.length === 0 ? (
            <p className="text-xs leading-relaxed text-[#5E5570]">
              Aucune préparation de commande enregistrée depuis cet espace.
            </p>
          ) : (
            <div className="space-y-3">
              {records.orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-[14px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[#5B48B6]">
                      {order.referenceId}
                    </span>
                    <span className="font-mono font-bold text-[#30283E] tabular-nums">
                      {formatCurrencyEur(order.totalHt)} HT ({formatCurrencyEur(order.totalTtc)}{' '}
                      TTC)
                    </span>
                  </div>
                  <p className="font-semibold text-[#30283E]">
                    {order.items.map((i) => i.name).join(' + ')}
                  </p>
                  <p className="text-[#5E5570]">
                    Statut :{' '}
                    <strong className="text-[#30283E]">
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </strong>
                  </p>
                  {order.initialCommitmentMonths && (
                    <p className="inline-flex items-center gap-1 text-[#5B48B6] font-medium">
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>
                        Engagement initial : {order.initialCommitmentMonths} mois (
                        {formatCurrencyEur(order.initialCommitmentTotalHt ?? 0)} HT)
                      </span>
                    </p>
                  )}
                  {(order.assignedExpertName || order.missionStage) && (
                    <div className="border-t border-[#D9DCEB] pt-2 text-[#30283E]">
                      {order.assignedExpertName && (
                        <p>
                          <strong>Référent :</strong> {order.assignedExpertName}
                        </p>
                      )}
                      {order.missionStage && (
                        <p>
                          <strong>Avancement :</strong> {order.missionStage}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#30283E]">
              Mes demandes de devis ({records.quotes.length})
            </h3>
            <button
              type="button"
              onClick={onOpenParcoursB}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B48B6] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nouveau devis</span>
            </button>
          </div>

          {records.quotes.length === 0 ? (
            <p className="text-xs leading-relaxed text-[#5E5570]">
              Aucune demande de devis soumise pour cette entreprise.
            </p>
          ) : (
            <div className="space-y-3">
              {records.quotes.map((q) => (
                <div
                  key={q.id}
                  className="rounded-[14px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[#5B48B6]">
                      {q.referenceId}
                    </span>
                    <span className="text-[#5E5570]">
                      {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className="font-semibold text-[#30283E]">{q.needSummary}</p>
                  <p className="text-[#5E5570]">Domaines : {q.domains.join(', ')}</p>
                  <p className="text-[#30283E]">
                    Statut : <strong>{QUOTE_STATUS_LABELS[q.status] || q.status}</strong>
                  </p>
                  {q.adminNote && (
                    <p className="border-t border-[#D9DCEB] pt-1.5 text-[#5B48B6]">
                      Note conseiller : {q.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Notifications réelles + Informations entreprise */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#8270D8]" />
            <h3 className="text-lg font-bold text-[#30283E]">
              Notifications ({records.notifications.length})
            </h3>
          </div>
          {records.notifications.length === 0 ? (
            <p className="text-xs leading-relaxed text-[#5E5570]">
              Aucune notification pour le moment. Les confirmations d’enregistrement et mises à
              jour de devis ou missions s’affichent ici automatiquement.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {records.notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-3 text-xs"
                >
                  <p className="font-semibold text-[#30283E]">{n.title}</p>
                  <p className="mt-1 text-[#5E5570]">{n.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#8270D8]" />
            <h3 className="text-lg font-bold text-[#30283E]">Informations entreprise</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Raison sociale"
              className="gp-input px-3 py-2"
            />
            <input
              type="text"
              value={siretOrVat}
              onChange={(e) => setSiretOrVat(e.target.value)}
              placeholder="SIRET / TVA (facultatif)"
              className="gp-input px-3 py-2"
            />
            <input
              type="text"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Adresse de facturation"
              className="gp-input px-3 py-2 sm:col-span-2"
            />
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Nom du contact"
              className="gp-input px-3 py-2"
            />
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="E-mail professionnel"
              className="gp-input px-3 py-2"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5B48B6]">
              {profileSaved ? 'Informations enregistrées pour vos prochaines démarches.' : ''}
            </span>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-2 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]"
            >
              Enregistrer mes coordonnées
            </button>
          </div>
        </section>
      </div>

      {/* 4. Modules structurés Phase 2 & Phase 3 */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 flex items-start gap-3 text-xs">
          <Info className="h-4 w-4 shrink-0 text-[#8270D8] mt-0.5" />
          <div>
            <p className="font-bold text-[#30283E]">
              Paiements & Factures (Architecture Phase 2)
            </p>
            <p className="mt-1 leading-relaxed text-[#5E5570]">
              Aucune facture ou transaction simulée n’est affichée ici. L’espace est prêt pour
              connecter le prestataire de paiement et l’émission automatique des factures PDF lors
              de la Phase 2.
            </p>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 flex items-start gap-3 text-xs">
          <Info className="h-4 w-4 shrink-0 text-[#8270D8] mt-0.5" />
          <div>
            <p className="font-bold text-[#30283E]">
              Missions, Livrables & Rendez-vous (Architecture Phase 3)
            </p>
            <p className="mt-1 leading-relaxed text-[#5E5570]">
              Les dossiers validés apparaissent ci-dessus avec leur référent et leur étape
              dès qu’un conseiller les met à jour. L’agenda synchronisé et la bibliothèque de
              livrables dédiée seront activés en Phase 3.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
