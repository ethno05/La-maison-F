import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MaisonSection } from './components/MaisonSection';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { ReservationsPortalSection } from './components/ReservationsPortalSection';
import { ReservationSection } from './components/ReservationSection';
import { ReceptionFormula } from './data/cateringData';
import { auth, googleProvider } from './lib/firebase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [selectedFormula, setSelectedFormula] =
    useState<ReceptionFormula['id']>('Menu Royal 4 Services');
  const [selectedDishIds, setSelectedDishIds] = useState<string[]>([
    'pastilla-poulet-amandes',
    'tajine-agneau-pruneaux',
  ]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleDish = useCallback((dishId: string) => {
    setSelectedDishIds((prev) =>
      prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId]
    );
  }, []);

  const handleAddDishFromGallery = useCallback((dishId: string) => {
    setSelectedDishIds((prev) => (prev.includes(dishId) ? prev : [...prev, dishId]));
  }, []);

  const handleSelectFormula = useCallback(
    (formulaId: ReceptionFormula['id']) => {
      setSelectedFormula(formulaId);
      scrollToSection('reservation');
    },
    [scrollToSection]
  );

  const handleSignIn = useCallback(async (): Promise<User | null> => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const handleSignOut = useCallback(async (): Promise<void> => {
    await signOut(auth);
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F6F0E6] text-[#18382C]">
        <Navbar
          selectedCount={selectedDishIds.length}
          userEmail={user?.email || null}
          onNavigate={scrollToSection}
        />

        <main className="flex-1">
          <HeroSection
            onReserveClick={() => scrollToSection('reservation')}
            onExploreMenuClick={() => scrollToSection('carte')}
          />

          <MaisonSection
            selectedFormula={selectedFormula}
            onSelectFormula={handleSelectFormula}
          />

          <MenuSection
            selectedDishIds={selectedDishIds}
            onToggleDish={handleToggleDish}
            onClearDishes={() => setSelectedDishIds([])}
            onProceedToReservation={() => scrollToSection('reservation')}
          />

          <GallerySection
            selectedDishIds={selectedDishIds}
            onAddDishFromGallery={handleAddDishFromGallery}
          />

          <ReservationSection
            user={user}
            authReady={authReady}
            selectedFormula={selectedFormula}
            onChangeFormula={setSelectedFormula}
            selectedDishIds={selectedDishIds}
            onToggleDish={handleToggleDish}
            onSignIn={handleSignIn}
            onReservationCreated={() => setRefreshTrigger((n) => n + 1)}
          />

          <ReservationsPortalSection
            user={user}
            authReady={authReady}
            refreshTrigger={refreshTrigger}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
          />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
}
