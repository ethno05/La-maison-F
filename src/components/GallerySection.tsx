import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { GALLERY_PHOTOS, GalleryPhoto } from '../data/cateringData';
import { MoroccanArchTop } from './MoroccanMotifs';

interface GallerySectionProps {
  selectedDishIds: string[];
  onAddDishFromGallery: (dishId: string) => void;
}

type GalleryFilter = 'Tous' | 'Plats Signatures' | 'Pâtisseries & Thé' | 'Scénographie';

export function GallerySection({
  selectedDishIds,
  onAddDishFromGallery,
}: GallerySectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('Tous');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visiblePhotos = useMemo(() => {
    if (filter === 'Tous') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === filter);
  }, [filter]);

  const activePhoto: GalleryPhoto | null =
    activeIndex !== null && visiblePhotos[activeIndex] ? visiblePhotos[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, visiblePhotos.length]);

  return (
    <section id="galerie" className="bg-[#18382C] text-[#F6F0E6] py-16 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A86A] mb-2">
              Galerie Culinaire &amp; Scénographie
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] font-semibold text-[#F6F0E6] text-balance">
              Nos Plats Traditionnels en Images
            </h2>
          </div>

          {/* Interactive Gallery Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(['Tous', 'Plats Signatures', 'Pâtisseries & Thé', 'Scénographie'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setFilter(tab);
                    setActiveIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab
                      ? 'bg-[#C9A86A] text-[#18382C]'
                      : 'border border-[#536B5B] text-[#D8C2A3] hover:border-[#C9A86A] hover:text-[#F6F0E6]'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        {/* Asymmetric Editorial Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visiblePhotos.map((photo, idx) => {
            const isHeroTile = filter === 'Tous' && idx === 0;
            const imgFailed = failedImages[photo.id];
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative overflow-hidden border border-[#C9A86A]/45 bg-[#122B22] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A86A] ${
                  isHeroTile
                    ? 'md:col-span-2 aspect-[16/10] md:aspect-[16/9]'
                    : 'aspect-[4/4.2] moroccan-arch-frame'
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={photo.image}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <MoroccanArchTop className="w-28 mb-3" />
                    <p className="font-display text-xl text-[#F6F0E6]">{photo.title}</p>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#18382C]/90 via-[#18382C]/25 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                  <p className="text-xs text-[#C9A86A] mb-1">
                    {photo.category} · {photo.region}
                  </p>
                  <h3 className="font-display text-xl md:text-2xl font-semibold text-[#F6F0E6] leading-snug">
                    {photo.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#0E221A]/92 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#18382C] border border-[#C9A86A]/70 text-[#F6F0E6] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#536B5B]/45">
              <div className="text-xs text-[#C9A86A]">
                {activePhoto.category} · {activePhoto.region}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="w-9 h-9 inline-flex items-center justify-center text-[#F6F0E6] hover:text-[#C9A86A] cursor-pointer"
                aria-label="Fermer la galerie"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#122B22] aspect-[16/10] w-full overflow-hidden">
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex! - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#18382C]/85 border border-[#C9A86A]/60 text-[#F6F0E6] flex items-center justify-center hover:bg-[#C9A86A] hover:text-[#18382C] transition-colors cursor-pointer"
                    aria-label="Photo précédente"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex! + 1) % visiblePhotos.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#18382C]/85 border border-[#C9A86A]/60 text-[#F6F0E6] flex items-center justify-center hover:bg-[#C9A86A] hover:text-[#18382C] transition-colors cursor-pointer"
                    aria-label="Photo suivante"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F6F0E6] mb-1">
                  {activePhoto.title}
                </h3>
                <p className="text-sm text-[#D8C2A3] leading-relaxed">
                  {activePhoto.caption}
                </p>
              </div>

              {activePhoto.linkedDishId && (
                <button
                  type="button"
                  onClick={() => {
                    onAddDishFromGallery(activePhoto.linkedDishId!);
                    setActiveIndex(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A86A] text-[#18382C] text-xs font-semibold tracking-wide hover:bg-[#D8C2A3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {selectedDishIds.includes(activePhoto.linkedDishId)
                    ? 'Déjà dans votre sélection'
                    : 'Ajouter à ma sélection'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
