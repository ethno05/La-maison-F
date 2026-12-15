import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/cateringData';
import { MoroccanArchTop, ZelligeBorderPattern } from './MoroccanMotifs';

interface HeroSectionProps {
  onReserveClick: () => void;
  onExploreMenuClick: () => void;
}

export function HeroSection({ onReserveClick, onExploreMenuClick }: HeroSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section id="accueil" className="relative bg-[#18382C] text-[#F6F0E6] overflow-hidden">
      <ZelligeBorderPattern color="#C9A86A" className="opacity-65" />

      <div className="max-w-[1200px] mx-auto px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A86A] mb-5">
              F Traiteur Marocain · Haute Gastronomie &amp; Réceptions
            </p>

            <h1 className="font-display text-[clamp(2.5rem,4.5vw,4.1rem)] font-semibold leading-[1.08] tracking-tight text-[#F6F0E6] text-balance mb-6">
              L’Art de Recevoir à la Marocaine, entre Palais &amp; Tradition
            </h1>

            <p className="text-base md:text-lg text-[#D8C2A3] leading-relaxed max-w-xl mb-9">
              De la cuisine impériale de Fès aux grandes réceptions contemporaines, notre maison
              orchestre mariages, dîners privés et galas d’entreprise avec une vaisselle d’apparat
              et des saveurs authentiques.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onReserveClick}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C9A86A] text-[#18382C] text-sm font-semibold tracking-wide hover:bg-[#D8C2A3] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F0E6]"
              >
                Réserver un Événement
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreMenuClick}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm text-[#F6F0E6] border-b border-[#C9A86A]/60 hover:border-[#C9A86A] hover:text-[#C9A86A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Découvrir la Carte
              </button>
            </div>
          </div>

          {/* Right Architectural Moroccan Arch Showcase */}
          <div className="lg:col-span-6 flex items-stretch">
            <div className="relative w-full min-h-[340px] lg:min-h-[470px] flex flex-col justify-end">
              {/* Outer Moroccan Arch Frame */}
              <div className="relative w-full h-full border border-[#C9A86A]/60 p-2.5 moroccan-arch-frame bg-[#122B22]">
                <div className="relative w-full h-full overflow-hidden moroccan-arch-frame border border-[#D8C2A3]/30">
                  {!heroImgError ? (
                    <img
                      src={IMAGES.heroBanquet}
                      alt="Banquet royal marocain dresser sous les arches de zellige vert émeraude"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full min-h-[330px] lg:min-h-[450px] object-cover"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[330px] lg:min-h-[450px] bg-gradient-to-b from-[#18382C] via-[#214B3C] to-[#122B22] flex flex-col items-center justify-center p-8 text-center">
                      <MoroccanArchTop className="w-40 mb-4" />
                      <p className="font-display text-2xl text-[#F6F0E6]">
                        F TRAITEUR MAROCAIN
                      </p>
                      <p className="text-sm text-[#D8C2A3] mt-2">
                        Banquet Royal &amp; Arts de la Table
                      </p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#18382C]/85 via-[#18382C]/35 to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-[#F6F0E6]/90 tracking-wide">
                    <span>Scénographie Riad &amp; Argenterie</span>
                    <span className="text-[#C9A86A]">Fès · Marrakech · Casablanca</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Quantitative Proof Strip */}
      <div className="bg-[#F6F0E6] text-[#18382C] border-b border-[#D8C2A3]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-[#D8C2A3]">
            <div className="lg:pr-8">
              <p className="font-display text-2xl md:text-3xl font-semibold text-[#18382C] tabular-nums">
                18 Ans
              </p>
              <p className="text-xs md:text-sm text-[#536B5B] mt-1">
                De savoir-faire gastronomique transmis de génération en génération
              </p>
            </div>
            <div className="lg:px-8">
              <p className="font-display text-2xl md:text-3xl font-semibold text-[#18382C] tabular-nums">
                20 à 800
              </p>
              <p className="text-xs md:text-sm text-[#536B5B] mt-1">
                Convives servis avec maîtrise pour mariages, dîners et galas
              </p>
            </div>
            <div className="lg:px-8">
              <p className="font-display text-2xl md:text-3xl font-semibold text-[#18382C] tabular-nums">
                100 % Frais
              </p>
              <p className="text-xs md:text-sm text-[#536B5B] mt-1">
                Safran de Taliouine, viandes certifiées Halal et cuisson lente
              </p>
            </div>
            <div className="lg:pl-8">
              <p className="font-display text-2xl md:text-3xl font-semibold text-[#6E2E32] tabular-nums">
                Sur-Mesure
              </p>
              <p className="text-xs md:text-sm text-[#536B5B] mt-1">
                Dégustation privée, nappage d’apparat et cérémonial du thé
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
