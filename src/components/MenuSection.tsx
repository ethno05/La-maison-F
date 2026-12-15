import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import {
  DISHES,
  DishItem,
  MENU_CATEGORIES,
  MenuCategory,
} from '../data/cateringData';
import { MoroccanArchTop, ZelligeDivider } from './MoroccanMotifs';

interface MenuSectionProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onClearDishes: () => void;
  onProceedToReservation: () => void;
}

export function MenuSection({
  selectedDishIds,
  onToggleDish,
  onClearDishes,
  onProceedToReservation,
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Tout');
  const [dietaryFilter, setDietaryFilter] = useState<'Tous' | 'Signature' | 'Végétarien'>('Tous');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredDishes = useMemo(() => {
    return DISHES.filter((dish) => {
      const catMatch = activeCategory === 'Tout' || dish.category === activeCategory;
      const dietMatch = dietaryFilter === 'Tous' || dish.dietary === dietaryFilter;
      return catMatch && dietMatch;
    });
  }, [activeCategory, dietaryFilter]);

  const photographedDishes = useMemo(
    () => filteredDishes.filter((d) => Boolean(d.image)),
    [filteredDishes]
  );

  const ledgerDishes = useMemo(
    () => filteredDishes.filter((d) => !d.image),
    [filteredDishes]
  );

  const selectedDishes = useMemo(
    () => DISHES.filter((d) => selectedDishIds.includes(d.id)),
    [selectedDishIds]
  );

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const renderSelectButton = (dish: DishItem) => {
    const isSelected = selectedDishIds.includes(dish.id);
    return (
      <button
        type="button"
        onClick={() => onToggleDish(dish.id)}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isSelected
            ? 'bg-[#6E2E32] text-[#F6F0E6]'
            : 'border border-[#18382C] text-[#18382C] hover:bg-[#18382C] hover:text-[#F6F0E6]'
        }`}
      >
        {isSelected ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Sélectionné
          </>
        ) : (
          <>
            <Plus className="w-3.5 h-3.5" />
            Ajouter
          </>
        )}
      </button>
    );
  };

  return (
    <section id="carte" className="bg-[#EFE7D8] text-[#18382C] py-16 lg:py-24 border-y border-[#D8C2A3]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium mb-2">
              La Carte Gastronomique
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-[#18382C] text-balance">
              Composez Votre Menu Traditionnel Sur-Mesure
            </h2>
          </div>
          <p className="text-sm text-[#536B5B] max-w-md leading-relaxed">
            Sélectionnez les plats qui composeront votre réception. Votre choix s’ajoute
            directement à votre demande de réservation et au calcul estimatif.
          </p>
        </div>

        {/* Interactive Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 mb-10 border-b border-[#D8C2A3]">
          <div className="flex flex-wrap items-center gap-2">
            {MENU_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#18382C] text-[#F6F0E6]'
                      : 'bg-[#F6F0E6] text-[#18382C] border border-[#D8C2A3] hover:border-[#C9A86A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 bg-[#F6F0E6] p-1 border border-[#D8C2A3] self-start md:self-auto">
            {(['Tous', 'Signature', 'Végétarien'] as const).map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => setDietaryFilter(diet)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dietaryFilter === diet
                    ? 'bg-[#6E2E32] text-[#F6F0E6]'
                    : 'text-[#536B5B] hover:text-[#18382C]'
                }`}
              >
                {diet}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredDishes.length === 0 && (
          <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-12 text-center mb-10">
            <p className="font-display text-2xl text-[#18382C] mb-2">
              Aucun met ne correspond à ce filtre
            </p>
            <p className="text-sm text-[#536B5B] mb-5">
              Réinitialisez les filtres pour explorer l’ensemble de notre carte marocaine.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Tout');
                setDietaryFilter('Tous');
              }}
              className="px-5 py-2.5 bg-[#18382C] text-[#F6F0E6] text-xs font-semibold cursor-pointer"
            >
              Afficher toute la carte
            </button>
          </div>
        )}

        {/* Featured Photographed Dishes Grid */}
        {photographedDishes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-14">
            {photographedDishes.map((dish) => {
              const imgFailed = failedImages[dish.id];
              return (
                <article
                  key={dish.id}
                  className="bg-[#F6F0E6] border border-[#D8C2A3] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#18382C] border-b border-[#D8C2A3]">
                      {dish.image && !imgFailed ? (
                        <img
                          src={dish.image}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          onError={() => handleImageError(dish.id)}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#F6F0E6]">
                          <MoroccanArchTop className="w-28 mb-2" />
                          <UtensilsCrossed className="w-5 h-5 text-[#C9A86A] mb-2" />
                          <span className="font-display text-lg">{dish.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 pb-4">
                      {/* Unboxed metadata line */}
                      <div className="flex items-center gap-2 text-xs text-[#536B5B] mb-2">
                        <span>{dish.origin}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#6E2E32] font-medium">{dish.dietary}</span>
                      </div>

                      <h3 className="font-display text-2xl font-semibold text-[#18382C] leading-snug mb-2">
                        {dish.name}
                      </h3>

                      <p className="text-sm text-[#536B5B] leading-relaxed">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#D8C2A3]/70 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-display text-2xl font-semibold text-[#18382C] tabular-nums">
                        {dish.pricePerGuest} DH
                      </span>
                      <span className="text-xs text-[#536B5B] ml-1.5">{dish.unitLabel}</span>
                    </div>
                    {renderSelectButton(dish)}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Complementary Artisanal Ledger (Two-column editorial menu) */}
        {ledgerDishes.length > 0 && (
          <div className="bg-[#F6F0E6] border border-[#D8C2A3] p-7 md:p-10 mb-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 mb-6 border-b border-[#D8C2A3]">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#6E2E32] font-medium mb-1">
                  À la Carte &amp; Suggestions du Chef
                </p>
                <h3 className="font-display text-2xl md:text-3xl font-semibold text-[#18382C]">
                  Mets Complémentaires de Tradition
                </h3>
              </div>
              <span className="text-xs text-[#536B5B]">
                Préparation à la demande pour réceptions
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-6">
              {ledgerDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="pb-6 border-b border-[#D8C2A3]/70 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-1">
                      <h4 className="font-display text-xl font-semibold text-[#18382C]">
                        {dish.name}
                      </h4>
                      <span className="font-display text-xl font-semibold text-[#18382C] tabular-nums shrink-0">
                        {dish.pricePerGuest} DH
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#536B5B] mb-2">
                      <span>{dish.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dish.origin}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6E2E32]">{dish.dietary}</span>
                    </div>
                    <p className="text-sm text-[#536B5B] leading-relaxed">{dish.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-[#536B5B]">{dish.unitLabel}</span>
                    {renderSelectButton(dish)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <ZelligeDivider color="#C9A86A" className="mb-10" />

        {/* Live Interactive Selection Bar */}
        <div className="bg-[#18382C] text-[#F6F0E6] border border-[#C9A86A]/60 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A86A] mb-1.5">
              Votre Sélection de Menu ({selectedDishes.length})
            </p>
            {selectedDishes.length === 0 ? (
              <p className="text-sm text-[#D8C2A3]">
                Aucun plat ajouté pour le moment. Cliquez sur « Ajouter » sur les mets de votre
                choix pour personnaliser votre devis.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                {selectedDishes.map((dish) => (
                  <span
                    key={dish.id}
                    className="inline-flex items-center gap-2 text-xs text-[#F6F0E6] border-b border-[#C9A86A]/45 pb-0.5"
                  >
                    <span>{dish.name}</span>
                    <button
                      type="button"
                      onClick={() => onToggleDish(dish.id)}
                      className="text-[#C9A86A] hover:text-[#F6F0E6] cursor-pointer"
                      aria-label={`Retirer ${dish.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {selectedDishes.length > 0 && (
              <button
                type="button"
                onClick={onClearDishes}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs text-[#D8C2A3] hover:text-[#F6F0E6] border border-[#536B5B] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Vider
              </button>
            )}
            <button
              type="button"
              onClick={onProceedToReservation}
              className="px-6 py-3 bg-[#C9A86A] text-[#18382C] text-xs md:text-sm font-semibold tracking-wide hover:bg-[#D8C2A3] transition-colors whitespace-nowrap cursor-pointer"
            >
              Joindre à ma Réservation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
