import React from 'react';
import { IMAGES } from '../data/cateringData';
import { ZelligeBorderPattern } from './MoroccanMotifs';

export function Footer() {
  return (
    <footer className="bg-[#18382C] text-[#F6F0E6] border-t border-[#C9A86A]/40">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#536B5B]/45 items-start">
          <div className="md:col-span-5 flex items-start gap-4">
            <img
              src={IMAGES.logo}
              alt="Emblème F TRAITEUR MAROCAIN"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full border border-[#C9A86A]/70 object-cover shrink-0"
            />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F6F0E6] tracking-wide">
                F TRAITEUR MAROCAIN
              </h2>
              <p className="text-xs text-[#C9A86A] mt-0.5 mb-3">
                Haute Gastronomie &amp; Réceptions d’Apparat
              </p>
              <p className="text-sm text-[#D8C2A3] leading-relaxed max-w-sm">
                Mariages royaux, dîners privés et galas d’entreprise orchestrés dans la pure
                tradition culinaire de Fès et Marrakech.
              </p>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A] mb-3">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-[#D8C2A3]">
              <li>
                <a href="#maison" className="hover:text-[#F6F0E6] transition-colors">
                  La Maison &amp; Formules
                </a>
              </li>
              <li>
                <a href="#carte" className="hover:text-[#F6F0E6] transition-colors">
                  La Carte Gastronomique
                </a>
              </li>
              <li>
                <a href="#galerie" className="hover:text-[#F6F0E6] transition-colors">
                  Galerie des Mets
                </a>
              </li>
              <li>
                <a href="#reservation" className="hover:text-[#F6F0E6] transition-colors">
                  Réserver un Événement
                </a>
              </li>
              <li>
                <a href="#suivi" className="hover:text-[#F6F0E6] transition-colors">
                  Espace Client &amp; Suivi
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A] mb-3">
              Salons &amp; Contact
            </p>
            <ul className="space-y-2 text-sm text-[#D8C2A3]">
              <li>contact@f-traiteur-marocain.ma</li>
              <li className="tabular-nums">+212 6 61 42 85 90 · +212 5 22 48 75 90</li>
              <li>Casablanca · Rabat · Marrakech · Fès · Tanger</li>
              <li className="text-xs text-[#D8C2A3]/80 pt-1">
                Dégustations privées sur rendez-vous du mardi au samedi.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8C2A3]/80">
          <p>© {new Date().getFullYear()} F TRAITEUR MAROCAIN. Tous droits réservés.</p>
          <p>Cuisine Marocaine Certifiée Halal · Arts de la Table &amp; Réceptions</p>
        </div>
      </div>
      <ZelligeBorderPattern color="#C9A86A" className="opacity-50" />
    </footer>
  );
}
