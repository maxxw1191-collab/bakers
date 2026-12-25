import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SHOWCASE_GALLERY_CATEGORIES, SHOWCASE_GALLERY_ITEMS } from '../data/bakersData';
import type { ShowcaseGalleryCategory } from '../types';
import { SafeImage } from './SafeImage';

export function GalleryView() {
  const [selectedCategory, setSelectedCategory] = useState<ShowcaseGalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: SHOWCASE_GALLERY_ITEMS.length };
    for (const cat of SHOWCASE_GALLERY_CATEGORIES) {
      if (cat !== 'All') map[cat] = 0;
    }
    for (const item of SHOWCASE_GALLERY_ITEMS) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return SHOWCASE_GALLERY_ITEMS;
    return SHOWCASE_GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const activeItem =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < filteredItems.length
      ? filteredItems[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const handleCategoryChange = (cat: ShowcaseGalleryCategory) => {
    setSelectedCategory(cat);
    setLightboxIndex(null);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-12 lg:px-10 lg:pt-16">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-brass">Editorial Monograph</p>
          <h1 className="mt-2 font-display text-4xl font-medium text-espresso sm:text-5xl">
            Gallery
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
            Moments across our espresso bar, lamination studio, pastry vitrine, dining salon, and
            guest tables—captured on natural morning light.
          </p>
        </div>

        <p className="text-xs tabular-nums text-stone">
          {filteredItems.length} photograph{filteredItems.length === 1 ? '' : 's'} ·{' '}
          {selectedCategory === 'All' ? 'All Collections' : selectedCategory}
        </p>
      </div>

      {/* Interactive Filter Tabs */}
      <div
        className="mt-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
        role="tablist"
        aria-label="Gallery collections"
      >
        {SHOWCASE_GALLERY_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(category)}
              className={`border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                active
                  ? 'border-espresso bg-espresso text-alabaster'
                  : 'border-hairline bg-surface text-stone hover:border-espresso hover:text-espresso'
              }`}
            >
              {category}{' '}
              <span className="ml-1 tabular-nums opacity-75">{counts[category] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive Masonry Grid (round-robin columns so plates read 01-02-03 left-to-right with no adjacent duplicates) */}
      <div
        data-testid="gallery-masonry"
        className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:items-start"
      >
        {[0, 1, 2].map((colIdx) => (
          <div
            key={colIdx}
            className={`flex flex-col gap-6 ${colIdx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
          >
            {filteredItems
              .map((item, idx) => ({ item, idx }))
              .filter(({ idx }) => idx % 3 === colIdx)
              .map(({ item, idx }) => (
                <figure key={item.id}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative block w-full overflow-hidden bg-linen text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
                    aria-label={`Open full view for ${item.title}`}
                  >
                    <SafeImage
                      image={item.image}
                      className={`w-full ${item.heightClass}`}
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Hover contrast scrim overlay */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-espresso/85 via-espresso/20 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <div className="flex justify-end">
                        <span className="flex h-8 w-8 items-center justify-center bg-alabaster/90 text-espresso">
                          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <div>
                        <p className="text-[11px] tracking-wide text-alabaster/80">
                          {item.category} · {item.location}
                        </p>
                        <p className="mt-1 font-display text-2xl font-medium leading-tight text-alabaster">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </button>

                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-medium text-espresso">
                        {item.title}
                      </p>
                      <p className="text-xs text-stone">
                        {item.category} · {item.location}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-stone">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </figcaption>
                </figure>
              ))}
          </div>
        ))}
      </div>

      {/* Full-Screen Image Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-espresso/95 text-alabaster backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox view: ${activeItem.title}`}
          onClick={closeLightbox}
        >
          {/* Top toolbar */}
          <div
            className="flex items-center justify-between border-b border-alabaster/15 px-6 py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs tracking-wide tabular-nums text-alabaster/80">
              {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
              {String(filteredItems.length).padStart(2, '0')}
              <span className="mx-2 text-alabaster/40">·</span>
              <span>{activeItem.category}</span>
            </p>
            <button
              type="button"
              onClick={closeLightbox}
              className="inline-flex h-10 w-10 items-center justify-center text-alabaster/85 transition-colors hover:bg-alabaster/10 hover:text-white cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center image & prev/next controls */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-6 sm:px-16"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={showPrev}
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-alabaster/25 bg-espresso/75 text-alabaster cursor-pointer transition-colors hover:bg-alabaster hover:text-espresso sm:left-6"
              aria-label="Previous photograph"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="max-h-[68vh] w-full max-w-4xl overflow-hidden">
              <SafeImage
                image={activeItem.image}
                className="max-h-[68vh] w-full aspect-[16/10] bg-charcoal"
                imgClassName="object-contain"
                loading="eager"
              />
            </div>

            <button
              type="button"
              onClick={showNext}
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-alabaster/25 bg-espresso/75 text-alabaster cursor-pointer transition-colors hover:bg-alabaster hover:text-espresso sm:right-6"
              aria-label="Next photograph"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Caption bar */}
          <div
            className="border-t border-alabaster/15 px-6 py-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex max-w-4xl flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-medium text-alabaster sm:text-3xl">
                  {activeItem.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-alabaster/75">{activeItem.caption}</p>
              </div>
              <p className="shrink-0 text-xs tabular-nums text-alabaster/60">
                {activeItem.location} · {activeItem.cameraMeta}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
