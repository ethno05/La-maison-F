import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  FileText,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  RESERVATION_CONSTRAINTS,
} from '../lib/firebase';

export type ReservationStatus = 'En attente' | 'Devis envoyé' | 'Confirmée' | 'Annulée';

export interface ReservationRecord {
  id: string;
  referenceCode: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  eventType: string;
  eventDate: string;
  eventCity: string;
  guestCount: number;
  formula: string;
  selectedDishes: string[];
  estimatedTotal: number;
  notes: string;
  status: ReservationStatus;
  adminReply?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

interface ReservationsPortalSectionProps {
  user: User | null;
  authReady: boolean;
  refreshTrigger: number;
  onSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
}

const STATUS_FILTERS: ('Toutes' | ReservationStatus)[] = [
  'Toutes',
  'En attente',
  'Devis envoyé',
  'Confirmée',
  'Annulée',
];

function StatusIndicator({ status }: { status: ReservationStatus }) {
  switch (status) {
    case 'Confirmée':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18382C]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#18382C]" />
          Confirmée
        </span>
      );
    case 'Devis envoyé':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#536B5B]">
          <FileText className="w-3.5 h-3.5 text-[#536B5B]" />
          Devis envoyé
        </span>
      );
    case 'Annulée':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E2E32]">
          <XCircle className="w-3.5 h-3.5 text-[#6E2E32]" />
          Annulée
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E2E32]">
          <Clock className="w-3.5 h-3.5 text-[#6E2E32]" />
          En attente
        </span>
      );
  }
}

export function ReservationsPortalSection({
  user,
  authReady,
  refreshTrigger,
  onSignIn,
  onSignOut,
}: ReservationsPortalSectionProps) {
  const isAdmin = Boolean(
    user?.email && user.emailVerified && user.email === ADMIN_EMAIL
  );

  const [viewMode, setViewMode] = useState<'client' | 'admin'>('client');
  const [statusFilter, setStatusFilter] = useState<'Toutes' | ReservationStatus>('Toutes');
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ReservationStatus>>({});

  useEffect(() => {
    if (isAdmin) {
      setViewMode('admin');
    } else {
      setViewMode('client');
    }
  }, [isAdmin]);

  const fetchReservations = useCallback(async () => {
    if (!authReady || !user) {
      setReservations([]);
      return;
    }

    setLoading(true);
    const path = 'reservations';
    try {
      const q =
        isAdmin && viewMode === 'admin'
          ? query(collection(db, path), limit(100))
          : query(collection(db, path), where('userId', '==', user.uid), limit(50));

      const snapshot = await getDocs(q);
      const items: ReservationRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ReservationRecord, 'id'>),
      }));

      items.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });

      setReservations(items);

      const initialReplies: Record<string, string> = {};
      const initialStatuses: Record<string, ReservationStatus> = {};
      items.forEach((r) => {
        initialReplies[r.id] = r.adminReply || '';
        initialStatuses[r.id] = r.status;
      });
      setReplyDrafts(initialReplies);
      setStatusDrafts(initialStatuses);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  }, [authReady, user, isAdmin, viewMode]);

  useEffect(() => {
    void fetchReservations();
  }, [fetchReservations, refreshTrigger]);

  const filteredReservations = useMemo(() => {
    if (statusFilter === 'Toutes') return reservations;
    return reservations.filter((r) => r.status === statusFilter);
  }, [reservations, statusFilter]);

  const handleClientCancel = async (rec: ReservationRecord) => {
    setActionBusyId(rec.id);
    const path = `reservations/${rec.id}`;
    try {
      await updateDoc(doc(db, 'reservations', rec.id), {
        status: 'Annulée',
        updatedAt: serverTimestamp(),
      });
      await fetchReservations();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminUpdate = async (rec: ReservationRecord) => {
    setActionBusyId(rec.id);
    const path = `reservations/${rec.id}`;
    const nextStatus = statusDrafts[rec.id] || rec.status;
    const nextReply = (replyDrafts[rec.id] || '')
      .trim()
      .slice(0, RESERVATION_CONSTRAINTS.ADMIN_REPLY_MAX);

    try {
      await updateDoc(doc(db, 'reservations', rec.id), {
        status: nextStatus,
        adminReply: nextReply,
        updatedAt: serverTimestamp(),
      });
      await fetchReservations();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminDelete = async (rec: ReservationRecord) => {
    setActionBusyId(rec.id);
    const path = `reservations/${rec.id}`;
    try {
      await deleteDoc(doc(db, 'reservations', rec.id));
      await fetchReservations();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <section
      id="suivi"
      className="bg-[#EFE7D8] text-[#18382C] py-16 lg:py-20 border-t border-[#D8C2A3]"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium mb-2">
              Espace Client &amp; Suivi
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#18382C]">
              {isAdmin && viewMode === 'admin'
                ? 'Administration des Réservations'
                : 'Vos Demandes de Réservation'}
            </h2>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <div className="flex items-center bg-[#F6F0E6] border border-[#D8C2A3] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('admin')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      viewMode === 'admin'
                        ? 'bg-[#18382C] text-[#F6F0E6]'
                        : 'text-[#536B5B]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Vue Traiteur
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('client')}
                    className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      viewMode === 'client'
                        ? 'bg-[#18382C] text-[#F6F0E6]'
                        : 'text-[#536B5B]'
                    }`}
                  >
                    Mes Demandes
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => void fetchReservations()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D8C2A3] bg-[#F6F0E6] text-xs font-medium text-[#18382C] hover:border-[#C9A86A] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualiser
              </button>

              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D8C2A3] bg-[#F6F0E6] text-xs font-medium text-[#6E2E32] hover:border-[#6E2E32] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Déconnexion
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-8 text-center text-sm text-[#536B5B]">
            Chargement de votre espace client...
          </div>
        ) : !user ? (
          <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl font-semibold text-[#18382C] mb-2">
                Retrouvez vos devis et réservations en cours
              </h3>
              <p className="text-sm text-[#536B5B] leading-relaxed">
                Connectez-vous avec votre compte Google pour consulter le statut de vos
                demandes, lire les propositions de notre maître d’hôtel ou modifier une
                réservation en attente.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#18382C] text-[#F6F0E6] text-xs md:text-sm font-semibold tracking-wide hover:bg-[#6E2E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Se connecter avec Google
            </button>
          </div>
        ) : (
          <div>
            {/* Status Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#18382C] text-[#F6F0E6]'
                      : 'bg-[#F6F0E6] text-[#536B5B] border border-[#D8C2A3] hover:text-[#18382C]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-10 text-center text-sm text-[#536B5B]">
                Chargement des dossiers de réservation...
              </div>
            ) : filteredReservations.length === 0 ? (
              <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-10 text-center">
                <p className="font-display text-2xl text-[#18382C] mb-2">
                  Aucune réservation enregistrée
                </p>
                <p className="text-sm text-[#536B5B] mb-5">
                  Utilisez le formulaire ci-dessus pour soumettre votre première demande de
                  réception.
                </p>
                <a
                  href="#reservation"
                  className="inline-block px-5 py-2.5 bg-[#18382C] text-[#F6F0E6] text-xs font-semibold"
                >
                  Créer une demande
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((rec) => {
                  const canClientCancel =
                    rec.userId === user.uid &&
                    (rec.status === 'En attente' || rec.status === 'Devis envoyé');
                  const busy = actionBusyId === rec.id;

                  return (
                    <article
                      key={rec.id}
                      className="bg-[#F6F0E6] border border-[#D8C2A3] p-6"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#D8C2A3]">
                        <div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#536B5B] mb-1">
                            <span className="font-semibold text-[#18382C] tabular-nums">
                              {rec.referenceCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{rec.eventType}</span>
                            <span aria-hidden="true">·</span>
                            <StatusIndicator status={rec.status} />
                          </div>
                          <h3 className="font-display text-2xl font-semibold text-[#18382C]">
                            {rec.formula} — {rec.eventCity}
                          </h3>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <div className="text-left lg:text-right">
                            <p className="text-xs text-[#536B5B]">Date &amp; Convives</p>
                            <p className="text-sm font-semibold text-[#18382C] tabular-nums">
                              {rec.eventDate} · {rec.guestCount} pers.
                            </p>
                          </div>
                          <div className="text-left lg:text-right">
                            <p className="text-xs text-[#536B5B]">Estimation</p>
                            <p className="font-display text-2xl font-semibold text-[#6E2E32] tabular-nums">
                              {rec.estimatedTotal.toLocaleString('fr-FR')} DH
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 text-sm">
                        <div className="lg:col-span-7 space-y-2">
                          <p className="text-xs text-[#536B5B]">
                            Client : <span className="text-[#18382C] font-medium">{rec.clientName}</span> ·{' '}
                            {rec.clientEmail} · {rec.clientPhone}
                          </p>
                          {rec.selectedDishes && rec.selectedDishes.length > 0 && (
                            <p className="text-xs text-[#536B5B]">
                              Mets choisis :{' '}
                              <span className="text-[#18382C]">
                                {rec.selectedDishes.join(' · ')}
                              </span>
                            </p>
                          )}
                          {rec.notes && (
                            <p className="text-xs text-[#536B5B] italic">
                              « {rec.notes} »
                            </p>
                          )}
                          {rec.adminReply && (
                            <div className="mt-3 p-3.5 bg-white border border-[#C9A86A]/60 text-xs text-[#18382C]">
                              <span className="font-semibold text-[#6E2E32]">
                                Réponse de la Maison :
                              </span>{' '}
                              {rec.adminReply}
                            </div>
                          )}
                        </div>

                        <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-between gap-3">
                          {isAdmin && viewMode === 'admin' ? (
                            <div className="w-full space-y-2.5 bg-white p-4 border border-[#D8C2A3]">
                              <div className="flex items-center gap-2">
                                <select
                                  value={statusDrafts[rec.id] || rec.status}
                                  onChange={(e) =>
                                    setStatusDrafts((prev) => ({
                                      ...prev,
                                      [rec.id]: e.target.value as ReservationStatus,
                                    }))
                                  }
                                  aria-label={`Statut pour ${rec.referenceCode}`}
                                  className="flex-1 bg-[#F6F0E6] border border-[#D8C2A3] px-2.5 py-1.5 text-xs text-[#18382C]"
                                >
                                  <option value="En attente">En attente</option>
                                  <option value="Devis envoyé">Devis envoyé</option>
                                  <option value="Confirmée">Confirmée</option>
                                  <option value="Annulée">Annulée</option>
                                </select>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleAdminUpdate(rec)}
                                  className="px-3.5 py-1.5 bg-[#18382C] text-[#F6F0E6] text-xs font-semibold hover:bg-[#6E2E32] cursor-pointer disabled:opacity-60"
                                >
                                  Enregistrer
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleAdminDelete(rec)}
                                  className="p-1.5 text-[#6E2E32] hover:bg-[#6E2E32]/10 cursor-pointer"
                                  aria-label={`Supprimer ${rec.referenceCode}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={replyDrafts[rec.id] ?? ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({
                                    ...prev,
                                    [rec.id]: e.target.value,
                                  }))
                                }
                                maxLength={RESERVATION_CONSTRAINTS.ADMIN_REPLY_MAX}
                                placeholder="Note officielle au client (ex : Dégustation confirmée mardi 15h)..."
                                className="w-full bg-[#F6F0E6] border border-[#D8C2A3] px-2.5 py-1.5 text-xs text-[#18382C]"
                              />
                            </div>
                          ) : (
                            canClientCancel && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleClientCancel(rec)}
                                className="px-4 py-2 border border-[#6E2E32] text-[#6E2E32] text-xs font-medium hover:bg-[#6E2E32] hover:text-[#F6F0E6] transition-colors cursor-pointer disabled:opacity-60"
                              >
                                {busy ? 'Annulation...' : 'Annuler cette demande'}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
