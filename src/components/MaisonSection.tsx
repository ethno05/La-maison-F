import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { IMAGES, RECEPTION_FORMULAS, ReceptionFormula } from '../data/cateringData';
import { MoroccanLanternMark, ZelligeDivider } from './MoroccanMotifs';

interface MaisonSectionProps {
  selectedFormula: ReceptionFormula['id'];
  onSelectFormula: (formulaId: ReceptionFormula['id']) => void;
}

export function MaisonSection({ selectedFormula, onSelectFormula }: MaisonSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="maison" className="bg-[#F6F0E6] text-[#18382C] py-16 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        {/* Part 1: Maison Heritage Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          {/* Left Arch Photo */}
          <div className="lg:col-span-5">
            <div className="relative border border-[#D8C2A3] p-3 bg-[#EFE7D8]/60 moroccan-arch-frame">
              <div className="overflow-hidden moroccan-arch-frame aspect-[4/4.6] bg-[#18382C]">
                {!imgError ? (
                  <img
                    src={IMAGES.saladesMarocaines}
                    alt="Table de kemia et briouates marocaines dans la céramique de Fès"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#F6F0E6]">
                    <MoroccanLanternMark className="w-8 h-12 mb-3" />
                    <p className="font-display text-xl">Arts de la Table &amp; Kemia</p>
                  </div>
                )}
              </div>
              <div className="pt-3 pb-1 px-2 flex items-center justify-between text-xs text-[#536B5B]">
                <span>Céramiques peintes à la main</span>
                <span>Laiton &amp; lin naturel</span>
              </div>
            </div>
          </div>

          {/* Right Editorial Pillars */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-3">
              <MoroccanLanternMark className="w-4 h-6" />
              <span className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium">
                La Maison F Traiteur Marocain
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-[#18382C] text-balance mb-5">
              Une Signature Culinaire Inspirée des Grandes Tables Royales
            </h2>

            <p className="text-base text-[#536B5B] leading-relaxed mb-8">
              Chaque réception est pensée comme une œuvre d’hospitalité. Nos brigades cuisinent
              à la minute à partir d’épices sourcées au Maroc — safran en pistil, fleur d’oranger
              distillée et amandes de l’Atlas — et dressent vos tables avec la noblesse de
              l’artisanat marocain.
            </p>

            <div className="divide-y divide-[#D8C2A3] border-y border-[#D8C2A3]">
              <div className="py-5">
                <h3 className="font-display text-xl font-semibold text-[#18382C] mb-1.5">
                  01. Cuisine de Transmission &amp; Cuissons Lentes
                </h3>
                <p className="text-sm text-[#536B5B] leading-relaxed">
                  Pastillas feuilletées à la main, tajines confits en terre vernissée et couscous
                  roulés selon le geste traditionnel de Fès.
                </p>
              </div>
              <div className="py-5">
                <h3 className="font-display text-xl font-semibold text-[#18382C] mb-1.5">
                  02. Scénographie, Arches &amp; Arts de la Table
                </h3>
                <p className="text-sm text-[#536B5B] leading-relaxed">
                  Cloches en argent ciselé, verres beldi dorés à l’or fin, lanternes en laiton et
                  faïence impériale accordés à votre lieu de réception.
                </p>
              </div>
              <div className="py-5">
                <h3 className="font-display text-xl font-semibold text-[#18382C] mb-1.5">
                  03. Maîtres d’Hôtel &amp; Cérémonial du Thé
                </h3>
                <p className="text-sm text-[#536B5B] leading-relaxed">
                  Une équipe dédiée en tenue d’apparat assure la fluidité du service, du vin
                  d’honneur jusqu’au service thé à la menthe et pâtisseries fines.
                </p>
              </div>
            </div>
          </div>
        </div>

        <ZelligeDivider color="#C9A86A" className="mb-14" />

        {/* Part 2: Reception Formulas */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium mb-2">
            Nos Formules de Réception
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#18382C] text-balance">
            Quatre Écrins Gastronomiques Adaptés à Votre Événement
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {RECEPTION_FORMULAS.map((formula) => {
            const isSelected = selectedFormula === formula.id;
            return (
              <div
                key={formula.id}
                className={`flex flex-col justify-between p-6 border transition-colors ${
                  isSelected
                    ? 'bg-[#18382C] text-[#F6F0E6] border-[#C9A86A]'
                    : 'bg-white/75 text-[#18382C] border-[#D8C2A3] hover:border-[#C9A86A]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-current/15 mb-4">
                    <h3 className="font-display text-xl font-semibold leading-snug">
                      {formula.name}
                    </h3>
                  </div>

                  <p className="font-display text-3xl font-semibold tabular-nums mb-1">
                    {formula.pricePerGuest} DH
                    <span
                      className={`text-xs font-serif font-normal ml-1.5 ${
                        isSelected ? 'text-[#D8C2A3]' : 'text-[#536B5B]'
                      }`}
                    >
                      / convive
                    </span>
                  </p>
                  <p
                    className={`text-xs mb-4 tabular-nums ${
                      isSelected ? 'text-[#C9A86A]' : 'text-[#6E2E32]'
                    }`}
                  >
                    À partir de {formula.minGuests} convives
                  </p>

                  <p
                    className={`text-sm leading-relaxed mb-5 ${
                      isSelected ? 'text-[#D8C2A3]' : 'text-[#536B5B]'
                    }`}
                  >
                    {formula.summary}
                  </p>

                  <ul className="space-y-2.5 text-xs leading-relaxed mb-6">
                    {formula.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                            isSelected ? 'text-[#C9A86A]' : 'text-[#536B5B]'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectFormula(formula.id)}
                  className={`w-full py-2.5 px-4 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#C9A86A] text-[#18382C]'
                      : 'bg-[#18382C] text-[#F6F0E6] hover:bg-[#6E2E32]'
                  }`}
                >
                  {isSelected ? 'Formule Sélectionnée' : 'Choisir cette Formule'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
