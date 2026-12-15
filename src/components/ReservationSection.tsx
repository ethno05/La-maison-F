import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, CalendarCheck, CheckCircle2, LogIn } from 'lucide-react';
import {
  DISHES,
  RECEPTION_FORMULAS,
  ReceptionFormula,
} from '../data/cateringData';
import {
  db,
  handleFirestoreError,
  OperationType,
  RESERVATION_CONSTRAINTS,
} from '../lib/firebase';
import { MoroccanLanternMark, ZelligeDivider } from './MoroccanMotifs';

export type EventTypeOption =
  | 'Mariage Royal'
  | 'Réception Privée'
  | "Gala d'Entreprise"
  | 'Baptême & Henné'
  | 'Dîner Sur-Mesure';

const EVENT_TYPES: EventTypeOption[] = [
  'Mariage Royal',
  'Réception Privée',
  "Gala d'Entreprise",
  'Baptême & Henné',
  'Dîner Sur-Mesure',
];

interface ReservationSectionProps {
  user: User | null;
  authReady: boolean;
  selectedFormula: ReceptionFormula['id'];
  onChangeFormula: (formula: ReceptionFormula['id']) => void;
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onSignIn: () => Promise<User | null>;
  onReservationCreated: (referenceCode: string) => void;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

function getMinDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `FTM-${year}-${suffix}`;
}

function generateSafeDocId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `res_${Date.now()}_${rand}`;
}

export function ReservationSection({
  user,
  authReady,
  selectedFormula,
  onChangeFormula,
  selectedDishIds,
  onToggleDish,
  onSignIn,
  onReservationCreated,
}: ReservationSectionProps) {
  const [eventType, setEventType] = useState<EventTypeOption>('Mariage Royal');
  const [eventDate, setEventDate] = useState<string>(getDefaultDate);
  const [eventCity, setEventCity] = useState<string>('Casablanca');
  const [guestCount, setGuestCount] = useState<number>(120);
  const [clientName, setClientName] = useState<string>(user?.displayName || '');
  const [clientEmail, setClientEmail] = useState<string>(user?.email || '');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [pendingSignInPrompt, setPendingSignInPrompt] = useState(false);

  // Sync user name/email once when user signs in if fields are empty
  React.useEffect(() => {
    if (user?.displayName && !clientName) setClientName(user.displayName);
    if (user?.email && !clientEmail) setClientEmail(user.email);
  }, [user, clientName, clientEmail]);

  const activeFormula = useMemo(
    () =>
      RECEPTION_FORMULAS.find((f) => f.id === selectedFormula) ||
      RECEPTION_FORMULAS[0],
    [selectedFormula]
  );

  const selectedDishes = useMemo(
    () => DISHES.filter((d) => selectedDishIds.includes(d.id)),
    [selectedDishIds]
  );

  const estimatedTotal = useMemo(() => {
    const safeGuests = Math.min(
      RESERVATION_CONSTRAINTS.GUEST_MAX,
      Math.max(RESERVATION_CONSTRAINTS.GUEST_MIN, guestCount || 10)
    );
    const base = activeFormula.pricePerGuest * safeGuests;
    const extras =
      selectedFormula === 'Sur-Mesure'
        ? selectedDishes.reduce((acc, d) => acc + d.pricePerGuest * safeGuests * 0.35, 0)
        : selectedDishes.length * 40 * safeGuests;
    return Math.min(RESERVATION_CONSTRAINTS.ESTIMATE_MAX, Math.round(base + extras));
  }, [activeFormula, guestCount, selectedDishes, selectedFormula]);

  const validateFields = (): string | null => {
    const cleanName = clientName.trim();
    const cleanEmail = clientEmail.trim();
    const cleanPhone = clientPhone.trim();
    const cleanCity = eventCity.trim();

    if (
      cleanName.length < RESERVATION_CONSTRAINTS.CLIENT_NAME_MIN ||
      cleanName.length > RESERVATION_CONSTRAINTS.CLIENT_NAME_MAX
    ) {
      return 'Veuillez saisir votre nom complet (2 à 100 caractères).';
    }
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanEmail.length > RESERVATION_CONSTRAINTS.CLIENT_EMAIL_MAX
    ) {
      return 'Veuillez saisir une adresse email valide.';
    }
    if (
      cleanPhone.length < RESERVATION_CONSTRAINTS.CLIENT_PHONE_MIN ||
      cleanPhone.length > RESERVATION_CONSTRAINTS.CLIENT_PHONE_MAX
    ) {
      return 'Veuillez indiquer un numéro de téléphone joignable.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || eventDate < getMinDate()) {
      return 'Veuillez choisir une date d’événement future (minimum 48h à l’avance).';
    }
    if (
      cleanCity.length < RESERVATION_CONSTRAINTS.EVENT_CITY_MIN ||
      cleanCity.length > RESERVATION_CONSTRAINTS.EVENT_CITY_MAX
    ) {
      return 'Veuillez indiquer la ville ou le lieu de réception.';
    }
    if (
      !Number.isInteger(guestCount) ||
      guestCount < RESERVATION_CONSTRAINTS.GUEST_MIN ||
      guestCount > RESERVATION_CONSTRAINTS.GUEST_MAX
    ) {
      return `Le nombre de convives doit être compris entre ${RESERVATION_CONSTRAINTS.GUEST_MIN} et ${RESERVATION_CONSTRAINTS.GUEST_MAX}.`;
    }
    if (notes.trim().length > RESERVATION_CONSTRAINTS.NOTES_MAX) {
      return `Votre message ne doit pas dépasser ${RESERVATION_CONSTRAINTS.NOTES_MAX} caractères.`;
    }
    return null;
  };

  const persistReservation = async (activeUser: User) => {
    setSubmitting(true);
    setFormError(null);
    const refCode = generateReferenceCode();
    const docId = generateSafeDocId();
    const path = `reservations/${docId}`;

    const sanitizedDishes = selectedDishes
      .slice(0, RESERVATION_CONSTRAINTS.MAX_SELECTED_DISHES)
      .map((d) => d.name.slice(0, RESERVATION_CONSTRAINTS.DISH_NAME_MAX));

    try {
      await setDoc(doc(db, 'reservations', docId), {
        referenceCode: refCode,
        userId: activeUser.uid,
        clientName: clientName.trim().slice(0, RESERVATION_CONSTRAINTS.CLIENT_NAME_MAX),
        clientEmail: clientEmail.trim().slice(0, RESERVATION_CONSTRAINTS.CLIENT_EMAIL_MAX),
        clientPhone: clientPhone.trim().slice(0, RESERVATION_CONSTRAINTS.CLIENT_PHONE_MAX),
        eventType,
        eventDate,
        eventCity: eventCity.trim().slice(0, RESERVATION_CONSTRAINTS.EVENT_CITY_MAX),
        guestCount,
        formula: selectedFormula,
        selectedDishes: sanitizedDishes,
        estimatedTotal,
        notes: notes.trim().slice(0, RESERVATION_CONSTRAINTS.NOTES_MAX),
        status: 'En attente',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setConfirmedRef(refCode);
      setPendingSignInPrompt(false);
      onReservationCreated(refCode);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationError = validateFields();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    if (!authReady) {
      setFormError('Initialisation de la session en cours, veuillez patienter un instant.');
      return;
    }

    if (!user) {
      setPendingSignInPrompt(true);
      return;
    }

    await persistReservation(user);
  };

  const handleGoogleSignInAndSubmit = async () => {
    setFormError(null);
    try {
      const signedInUser = await onSignIn();
      if (signedInUser) {
        if (!clientName && signedInUser.displayName) setClientName(signedInUser.displayName);
        if (!clientEmail && signedInUser.email) setClientEmail(signedInUser.email);
        await persistReservation(signedInUser);
      }
    } catch {
      setFormError('La connexion Google a été interrompue. Veuillez réessayer.');
    }
  };

  return (
    <section id="reservation" className="bg-[#F6F0E6] text-[#18382C] py-16 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <MoroccanLanternMark className="w-4 h-6" />
            <span className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium">
              Système de Réservation &amp; Devis
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] font-semibold text-[#18382C] text-balance mb-3">
            Réservez Votre Réception sur-Mesure
          </h2>
          <p className="text-sm md:text-base text-[#536B5B] leading-relaxed">
            Indiquez la date, le nombre de convives et vos souhaits culinaires. Notre maître
            d’hôtel vous transmettra une proposition détaillée sous 24 heures ouvrées.
          </p>
        </div>

        <ZelligeDivider color="#C9A86A" className="mb-12" />

        {confirmedRef ? (
          <div className="max-w-2xl mx-auto bg-white border border-[#C9A86A] p-8 md:p-10 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#18382C] mx-auto mb-4" />
            <p className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium mb-2">
              Demande Enregistrée
            </p>
            <h3 className="font-display text-3xl font-semibold text-[#18382C] mb-3">
              Référence {confirmedRef}
            </h3>
            <p className="text-sm text-[#536B5B] leading-relaxed mb-6">
              Votre réservation pour le{' '}
              <span className="font-semibold text-[#18382C] tabular-nums">{eventDate}</span> à{' '}
              <span className="font-semibold text-[#18382C]">{eventCity}</span> ({guestCount}{' '}
              convives · {selectedFormula}) a bien été enregistrée dans votre espace client.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="#suivi"
                className="px-6 py-3 bg-[#18382C] text-[#F6F0E6] text-xs font-semibold tracking-wide hover:bg-[#6E2E32] transition-colors"
              >
                Consulter mon suivi
              </a>
              <button
                type="button"
                onClick={() => setConfirmedRef(null)}
                className="px-5 py-3 border border-[#D8C2A3] text-[#18382C] text-xs font-semibold hover:border-[#C9A86A] transition-colors cursor-pointer"
              >
                Nouvelle réservation
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Form Column */}
            <div className="lg:col-span-8 bg-white border border-[#D8C2A3] p-6 md:p-9 space-y-7">
              {/* Step 1: Event Details */}
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#18382C] pb-3 border-b border-[#D8C2A3] mb-5">
                  01. Votre Événement
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="res-event-type"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Type de réception
                    </label>
                    <select
                      id="res-event-type"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventTypeOption)}
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-formula"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Formule gastronomique
                    </label>
                    <select
                      id="res-formula"
                      value={selectedFormula}
                      onChange={(e) =>
                        onChangeFormula(e.target.value as ReceptionFormula['id'])
                      }
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    >
                      {RECEPTION_FORMULAS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.pricePerGuest} DH / conv.)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-date"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Date souhaitée
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={getMinDate()}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] tabular-nums focus:outline-none focus:border-[#18382C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-city"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Ville ou lieu de réception
                    </label>
                    <input
                      id="res-city"
                      type="text"
                      value={eventCity}
                      onChange={(e) => setEventCity(e.target.value)}
                      placeholder="Ex : Casablanca, Marrakech, Rabat, Fès…"
                      maxLength={RESERVATION_CONSTRAINTS.EVENT_CITY_MAX}
                      required
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    />
                  </div>
                </div>

                {/* Guest Count Slider + Number */}
                <div className="mt-5 pt-4 border-t border-[#D8C2A3]/60">
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="res-guests"
                      className="text-xs font-medium text-[#536B5B]"
                    >
                      Nombre estimé de convives
                    </label>
                    <span className="font-display text-xl font-semibold text-[#18382C] tabular-nums">
                      {guestCount} convives
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input
                      id="res-guests"
                      type="range"
                      min={RESERVATION_CONSTRAINTS.GUEST_MIN}
                      max={800}
                      step={5}
                      value={Math.min(800, guestCount)}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="flex-1 accent-[#18382C] cursor-pointer"
                    />
                    <input
                      type="number"
                      min={RESERVATION_CONSTRAINTS.GUEST_MIN}
                      max={RESERVATION_CONSTRAINTS.GUEST_MAX}
                      value={guestCount}
                      onChange={(e) =>
                        setGuestCount(
                          Math.max(
                            RESERVATION_CONSTRAINTS.GUEST_MIN,
                            Math.min(
                              RESERVATION_CONSTRAINTS.GUEST_MAX,
                              parseInt(e.target.value || '10', 10)
                            )
                          )
                        )
                      }
                      aria-label="Saisir le nombre exact de convives"
                      className="w-24 bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3 py-2 text-sm text-[#18382C] tabular-nums text-right focus:outline-none focus:border-[#18382C]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Client Coordinates */}
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#18382C] pb-3 border-b border-[#D8C2A3] mb-5">
                  02. Vos Coordonnées
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Nom &amp; Prénom
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Salma Benali"
                      maxLength={RESERVATION_CONSTRAINTS.CLIENT_NAME_MAX}
                      required
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-email"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Adresse email
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="vous@exemple.ma"
                      maxLength={RESERVATION_CONSTRAINTS.CLIENT_EMAIL_MAX}
                      required
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-xs font-medium text-[#536B5B] mb-1.5"
                    >
                      Téléphone
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+212 6 61 42 85 90"
                      maxLength={RESERVATION_CONSTRAINTS.CLIENT_PHONE_MAX}
                      required
                      className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="res-notes"
                      className="block text-xs font-medium text-[#536B5B]"
                    >
                      Souhaits particuliers, régimes alimentaires ou scénographie
                    </label>
                    <span className="text-xs text-[#536B5B] tabular-nums">
                      {notes.length}/{RESERVATION_CONSTRAINTS.NOTES_MAX}
                    </span>
                  </div>
                  <textarea
                    id="res-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={RESERVATION_CONSTRAINTS.NOTES_MAX}
                    placeholder="Ex : Cérémonie du henné la veille, option végétarienne pour 10 convives, vaisselle dorée..."
                    className="w-full bg-[#F6F0E6]/60 border border-[#D8C2A3] px-3.5 py-2.5 text-sm text-[#18382C] focus:outline-none focus:border-[#18382C]"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-4 border border-[#6E2E32] bg-[#6E2E32]/8 text-[#6E2E32] text-sm"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {pendingSignInPrompt && !user ? (
                <div className="p-5 bg-[#18382C] text-[#F6F0E6] border border-[#C9A86A]">
                  <p className="font-display text-xl font-semibold mb-1.5">
                    Finaliser l’enregistrement de votre réservation
                  </p>
                  <p className="text-xs text-[#D8C2A3] leading-relaxed mb-4">
                    Connectez-vous en un clic avec Google afin de sécuriser votre dossier,
                    obtenir votre référence FTM et suivre l’avancement de votre devis.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleGoogleSignInAndSubmit}
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#18382C] text-xs font-semibold tracking-wide hover:bg-[#D8C2A3] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <LogIn className="w-4 h-4" />
                      {submitting
                        ? 'Enregistrement...'
                        : 'Continuer avec Google & Confirmer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingSignInPrompt(false)}
                      className="px-4 py-2.5 text-xs text-[#D8C2A3] hover:text-[#F6F0E6] cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-[#536B5B]">
                    {user
                      ? `Connecté en tant que ${user.email}`
                      : 'Votre demande est sans engagement jusqu’à validation du devis.'}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#18382C] text-[#F6F0E6] text-xs md:text-sm font-semibold tracking-wide hover:bg-[#6E2E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    {submitting
                      ? 'Enregistrement en cours...'
                      : 'Confirmer la Demande de Réservation'}
                  </button>
                </div>
              )}
            </div>

            {/* Right Summary Column */}
            <aside className="lg:col-span-4 bg-[#18382C] text-[#F6F0E6] border border-[#C9A86A]/65 p-6 md:p-8 lg:sticky lg:top-24">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C9A86A] mb-2">
                Récapitulatif Estimatif
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#F6F0E6] pb-4 border-b border-[#536B5B]/50 mb-5">
                {activeFormula.name}
              </h3>

              <dl className="space-y-3 text-sm pb-5 border-b border-[#536B5B]/50 mb-5">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D8C2A3]">Événement</dt>
                  <dd className="text-right font-medium">{eventType}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D8C2A3]">Date</dt>
                  <dd className="text-right font-medium tabular-nums">{eventDate}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D8C2A3]">Convives</dt>
                  <dd className="text-right font-medium tabular-nums">{guestCount}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D8C2A3]">Tarif formule</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {activeFormula.pricePerGuest} DH / pers.
                  </dd>
                </div>
              </dl>

              <div className="mb-6">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#C9A86A] mb-2.5">
                  <span>Mets ajoutés depuis la carte</span>
                  <span className="tabular-nums">{selectedDishes.length}</span>
                </div>

                {selectedDishes.length === 0 ? (
                  <p className="text-xs text-[#D8C2A3]/85 leading-relaxed">
                    Aucun met spécifique sélectionné. Vous pouvez en ajouter depuis la{' '}
                    <a href="#carte" className="underline text-[#C9A86A]">
                      carte en ligne
                    </a>
                    .
                  </p>
                ) : (
                  <ul className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {selectedDishes.map((dish) => (
                      <li
                        key={dish.id}
                        className="flex items-center justify-between gap-2 text-xs text-[#F6F0E6] pb-1.5 border-b border-[#536B5B]/35"
                      >
                        <span className="truncate">{dish.name}</span>
                        <button
                          type="button"
                          onClick={() => onToggleDish(dish.id)}
                          className="text-[#C9A86A] hover:text-[#F6F0E6] shrink-0 cursor-pointer"
                          aria-label={`Retirer ${dish.name}`}
                        >
                          Retirer
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-[#C9A86A]/45">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-[#D8C2A3]">
                    Budget indicatif
                  </span>
                  <span className="font-display text-3xl font-semibold text-[#C9A86A] tabular-nums">
                    {estimatedTotal.toLocaleString('fr-FR')} DH
                  </span>
                </div>
                <p className="text-xs text-[#D8C2A3]/80 mt-2 leading-relaxed">
                  Estimation hors frais de déplacement lointain. Devis définitif remis après
                  entretien avec notre maître d’hôtel.
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
