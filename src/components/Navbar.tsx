import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { IMAGES } from '../data/cateringData';

interface NavbarProps {
  selectedCount: number;
  userEmail: string | null;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({ selectedCount, userEmail, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#18382C]/95 backdrop-blur-md border-b border-[#C9A86A]/35 text-[#F6F0E6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
        {/* Zone 1: Left Navigation Links (Desktop) / Menu Toggle (Mobile) */}
        <div className="flex items-center flex-1 justify-start">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F6F0E6] hover:text-[#C9A86A] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav className="hidden lg:flex items-center gap-8 text-sm tracking-wide">
            <a
              href="#maison"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('maison');
              }}
              className="text-[#F6F0E6]/90 hover:text-[#C9A86A] border-b border-transparent hover:border-[#C9A86A] py-1 transition-colors whitespace-nowrap shrink-0"
            >
              La Maison
            </a>
            <a
              href="#carte"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('carte');
              }}
              className="text-[#F6F0E6]/90 hover:text-[#C9A86A] border-b border-transparent hover:border-[#C9A86A] py-1 transition-colors whitespace-nowrap shrink-0"
            >
              La Carte
              {selectedCount > 0 ? (
                <span className="ml-1.5 text-xs text-[#C9A86A] tabular-nums">
                  ({selectedCount})
                </span>
              ) : null}
            </a>
            <a
              href="#galerie"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('galerie');
              }}
              className="text-[#F6F0E6]/90 hover:text-[#C9A86A] border-b border-transparent hover:border-[#C9A86A] py-1 transition-colors whitespace-nowrap shrink-0"
            >
              Galerie
            </a>
          </nav>
        </div>

        {/* Zone 2: Centered Brand Logo Emblem */}
        <div className="shrink-0 flex items-center justify-center">
          <a
            href="#accueil"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('accueil');
            }}
            className="block rounded-full border border-[#C9A86A]/75 p-0.5 bg-[#18382C] shadow-sm hover:border-[#C9A86A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A86A]"
            aria-label="F TRAITEUR MAROCAIN — Retour à l'accueil"
          >
            <img
              src={IMAGES.logo}
              alt="Logo F TRAITEUR MAROCAIN"
              referrerPolicy="no-referrer"
              className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover"
            />
          </a>
        </div>

        {/* Zone 3: Right Navigation Link + Primary CTA */}
        <div className="flex items-center flex-1 justify-end gap-6 lg:gap-8">
          <a
            href="#suivi"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('suivi');
            }}
            className="hidden lg:inline-block text-sm tracking-wide text-[#F6F0E6]/90 hover:text-[#C9A86A] border-b border-transparent hover:border-[#C9A86A] py-1 transition-colors whitespace-nowrap shrink-0"
          >
            {userEmail ? 'Mes Réservations' : 'Espace Client'}
          </a>
          <button
            type="button"
            onClick={() => handleLinkClick('reservation')}
            className="px-4 py-2 md:px-5 md:py-2.5 bg-[#C9A86A] text-[#18382C] text-xs md:text-sm font-semibold tracking-wide hover:bg-[#D8C2A3] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F0E6]"
          >
            Réserver
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#C9A86A]/25 bg-[#18382C] px-6 py-5">
          <nav className="flex flex-col gap-4 text-base">
            <a
              href="#maison"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('maison');
              }}
              className="py-2 border-b border-[#536B5B]/35 text-[#F6F0E6] hover:text-[#C9A86A] transition-colors"
            >
              La Maison
            </a>
            <a
              href="#carte"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('carte');
              }}
              className="py-2 border-b border-[#536B5B]/35 text-[#F6F0E6] hover:text-[#C9A86A] transition-colors"
            >
              La Carte Gastronomique {selectedCount > 0 ? `(${selectedCount})` : ''}
            </a>
            <a
              href="#galerie"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('galerie');
              }}
              className="py-2 border-b border-[#536B5B]/35 text-[#F6F0E6] hover:text-[#C9A86A] transition-colors"
            >
              Galerie des Mets
            </a>
            <a
              href="#suivi"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('suivi');
              }}
              className="py-2 text-[#F6F0E6] hover:text-[#C9A86A] transition-colors"
            >
              {userEmail ? 'Mes Réservations' : 'Espace Client & Suivi'}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
