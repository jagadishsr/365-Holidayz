import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { RefreshCw, RotateCcw, Globe2, Layers } from 'lucide-react';
import { ALL_HOLIDAY_TYPES } from '../data/holidayTypes';
import { PackageCard } from '../components/cards/PackageCard';
import { DestinationCard } from '../components/cards/DestinationCard';
import { CTASection } from '../components/common/CTASection';
import { DESTINATION_STOCK_IMAGES, GENERATED_ASSETS } from '../data/stockImages';
import { Destination, Package } from '../types';
import {
  filterActivePackages,
  getPublishedDestinations,
  SheetSyncStatus
} from '../services/googleSheetsPackages';

interface DestinationsPageProps {
  packages: Package[];
  packagesLoading: boolean;
  sheetStatus: SheetSyncStatus;
  onRefreshPackages: () => void;
}

const REGION_DISPLAY_ORDER = [
  'Islands',
  'Far East Asian',
  'Middle East & Mediterranean',
  'Europe',
  'Other Countries'
];

const REGION_EDITORIAL_NOTES: Record<string, string> = {
  Islands: 'Tropical coral lagoons, heritage tea highlands, and overwater retreats across the Indian Ocean & Bali.',
  'Far East Asian': 'Vibrant skylines, coastal karsts, and island-hopping classics across Southeast & Far East Asia.',
  'Middle East & Mediterranean': 'Iconic desert modernity, Red Sea heritage, and transcontinental cultural crossroads.',
  Europe: 'Alpine rail journeys, historic capitals, and panoramic countryside escapes.',
  'Other Countries': 'Caucasus peaks, Silk Road capitals, and emerging short-haul luxury escapes.'
};

function sortRegions(regions: string[]): string[] {
  return [...regions].sort((a, b) => {
    const idxA = REGION_DISPLAY_ORDER.indexOf(a);
    const idxB = REGION_DISPLAY_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

export const DestinationsPage: React.FC<DestinationsPageProps> = ({
  packages,
  packagesLoading,
  sheetStatus,
  onRefreshPackages
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDest = searchParams.get('destination') || '';
  const initialCat = searchParams.get('category') || searchParams.get('holidayType') || '';
  const initialRegion = searchParams.get('region') || '';
  const initialViewParam = searchParams.get('view');

  const [selectedDestination, setSelectedDestination] = useState<string>(initialDest);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [selectedRegion, setSelectedRegion] = useState<string>(initialRegion);
  const [viewMode, setViewMode] = useState<'destinations' | 'packages'>(() =>
    initialViewParam === 'packages' || Boolean(initialDest || initialCat)
      ? 'packages'
      : 'destinations'
  );

  useEffect(() => {
    const dest = searchParams.get('destination') || '';
    const cat = searchParams.get('category') || searchParams.get('holidayType') || '';
    const reg = searchParams.get('region') || '';
    const viewParam = searchParams.get('view');

    setSelectedDestination(dest);
    setSelectedCategory(cat);
    setSelectedRegion(reg);

    if (dest || cat || viewParam === 'packages') {
      setViewMode('packages');
    } else if (viewParam === 'destinations') {
      setViewMode('destinations');
    }
  }, [searchParams]);

  const activePackages = useMemo(() => filterActivePackages(packages), [packages]);

  const publishedDestinations = useMemo(
    () => getPublishedDestinations(activePackages),
    [activePackages]
  );

  // Dynamic regions derived 100% from the live Google Sheet destinations
  const availableRegions = useMemo(() => {
    const set = new Set<string>();
    publishedDestinations.forEach((d) => {
      if (d.region) set.add(d.region);
    });
    return sortRegions(Array.from(set));
  }, [publishedDestinations]);

  const destinationOptions = useMemo(() => {
    const names = new Set(activePackages.map((p) => p.destination));
    return Array.from(names).sort();
  }, [activePackages]);

  const packagesByDestSlug = useMemo(() => {
    const map = new Map<string, Package[]>();
    for (const pkg of activePackages) {
      const existing = map.get(pkg.destinationSlug) || [];
      existing.push(pkg);
      map.set(pkg.destinationSlug, existing);
    }
    return map;
  }, [activePackages]);

  const filteredDestinations = useMemo(() => {
    return publishedDestinations.filter((dest) => {
      if (selectedRegion && dest.region.toLowerCase() !== selectedRegion.toLowerCase()) {
        return false;
      }
      if (
        selectedDestination &&
        dest.name.toLowerCase() !== selectedDestination.toLowerCase() &&
        dest.slug !== selectedDestination.toLowerCase()
      ) {
        return false;
      }
      if (selectedCategory) {
        const destPkgs = packagesByDestSlug.get(dest.slug) || [];
        return destPkgs.some(
          (p) => p.holidayType.toLowerCase() === selectedCategory.toLowerCase()
        );
      }
      return true;
    });
  }, [publishedDestinations, selectedRegion, selectedDestination, selectedCategory, packagesByDestSlug]);

  const destinationsGroupedByRegion = useMemo(() => {
    const groups = new Map<string, Destination[]>();
    for (const dest of filteredDestinations) {
      const regionKey = dest.region || 'International';
      const list = groups.get(regionKey) || [];
      list.push(dest);
      groups.set(regionKey, list);
    }
    const orderedKeys = sortRegions(Array.from(groups.keys()));
    return orderedKeys.map((region) => ({
      region,
      destinations: groups.get(region) || []
    }));
  }, [filteredDestinations]);

  const filteredPackages = useMemo(() => {
    return activePackages.filter((pkg) => {
      if (selectedRegion && pkg.region.toLowerCase() !== selectedRegion.toLowerCase()) {
        return false;
      }
      if (
        selectedDestination &&
        pkg.destination.toLowerCase() !== selectedDestination.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedCategory &&
        pkg.holidayType.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [activePackages, selectedRegion, selectedDestination, selectedCategory]);

  const syncSearchParams = (
    dest: string,
    cat: string,
    reg: string,
    mode: 'destinations' | 'packages'
  ) => {
    const next = new URLSearchParams();
    if (dest) next.set('destination', dest);
    if (cat) next.set('category', cat);
    if (reg) next.set('region', reg);
    if (mode === 'packages' && !dest && !cat) next.set('view', 'packages');
    setSearchParams(next);
  };

  const handleUpdateFilter = (dest: string, cat: string, reg = selectedRegion) => {
    const nextMode: 'destinations' | 'packages' = dest || cat ? 'packages' : viewMode;
    setSelectedDestination(dest);
    setSelectedCategory(cat);
    setSelectedRegion(reg);
    setViewMode(nextMode);
    syncSearchParams(dest, cat, reg, nextMode);
  };

  const handleSelectRegion = (reg: string) => {
    setSelectedRegion(reg);
    syncSearchParams(selectedDestination, selectedCategory, reg, viewMode);
  };

  const handleSwitchView = (mode: 'destinations' | 'packages') => {
    setViewMode(mode);
    if (mode === 'destinations') {
      setSelectedDestination('');
      setSelectedCategory('');
      syncSearchParams('', '', selectedRegion, 'destinations');
    } else {
      syncSearchParams(selectedDestination, selectedCategory, selectedRegion, 'packages');
    }
  };

  const resetFilters = () => {
    setSelectedDestination('');
    setSelectedCategory('');
    setSelectedRegion('');
    setViewMode('destinations');
    setSearchParams(new URLSearchParams());
  };

  const activeFilterDestination = useMemo(() => {
    if (!selectedDestination) return undefined;
    return publishedDestinations.find(
      (d) =>
        d.name.toLowerCase() === selectedDestination.toLowerCase() ||
        d.slug === selectedDestination.toLowerCase()
    );
  }, [publishedDestinations, selectedDestination]);

  const bannerImage =
    activeFilterDestination?.imageUrl ||
    activeFilterDestination?.galleryImages?.[0] ||
    (activeFilterDestination ? DESTINATION_STOCK_IMAGES[activeFilterDestination.slug] : undefined) ||
    GENERATED_ASSETS.introSeAsia;

  const hasAnyFilter = Boolean(selectedDestination || selectedCategory || selectedRegion);

  const getDestinationSummary = (dest: Destination) => {
    const matching = packagesByDestSlug.get(dest.slug) || [];
    const lowest = matching.reduce((min, pkg) => {
      const v = pkg.inrPrice || pkg.priceValue;
      return v > 0 && v < min ? v : min;
    }, Number.POSITIVE_INFINITY);
    const priceLabel =
      Number.isFinite(lowest) && lowest > 0
        ? `₹${Math.round(lowest).toLocaleString('en-IN')}`
        : undefined;
    return { count: matching.length, priceLabel };
  };

  return (
    <div className="bg-[#FAF9F6]">
      {/* Expansive Destination Hero Banner */}
      <section className="relative h-[50vh] min-h-[360px] bg-[#111827] text-white overflow-hidden">
        <img
          src={bannerImage}
          alt={activeFilterDestination?.name || '365Holidayz Global Destinations'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/45" />
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12 sm:pb-16">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85 mb-3">
            <span>Global Horizons</span>
            <span aria-hidden="true">&middot;</span>
            <span>{publishedDestinations.length} Active Destinations</span>
            <span aria-hidden="true">&middot;</span>
            <span>{activePackages.length} Live Packages</span>
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
            {activeFilterDestination ? activeFilterDestination.name.toUpperCase() : 'DESTINATIONS'}
          </h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mt-3">
            Explore curated international regions, tap any destination to view its dedicated itineraries, or switch to browse all live INR packages.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Regional Navigation + View Toggle Bar */}
        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Top Row: Segmented View Switch & Region Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E2DC] pb-5">
            {/* Segmented Mode Toggle (Eliminates redundant duplicate grids) */}
            <div
              role="tablist"
              aria-label="Browse mode"
              className="inline-flex items-center p-1 rounded-full bg-[#F3F1EC] border border-[#E5E2DC] w-fit shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'destinations'}
                onClick={() => handleSwitchView('destinations')}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'destinations'
                    ? 'bg-[#010048] text-white shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>By Destination ({publishedDestinations.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'packages'}
                onClick={() => handleSwitchView('packages')}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'packages'
                    ? 'bg-[#010048] text-white shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Packages ({activePackages.length})</span>
              </button>
            </div>

            {/* Region Quick Tabs (Live from Google Sheet) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => handleSelectRegion('')}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  !selectedRegion
                    ? 'bg-[#D94E28] text-white border-[#D94E28]'
                    : 'bg-[#FAF9F6] text-[#4B5563] border-[#E5E2DC] hover:border-[#010048]/40 hover:text-[#111827]'
                }`}
              >
                All Regions
              </button>
              {availableRegions.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => handleSelectRegion(reg)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                    selectedRegion === reg
                      ? 'bg-[#D94E28] text-white border-[#D94E28]'
                      : 'bg-[#FAF9F6] text-[#4B5563] border-[#E5E2DC] hover:border-[#010048]/40 hover:text-[#111827]'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Row: Destination & Holiday Category Dropdowns + Sync */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div>
                <label
                  htmlFor="filter-destination"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280] mb-1.5"
                >
                  Jump To Destination
                </label>
                <select
                  id="filter-destination"
                  value={selectedDestination}
                  onChange={(e) => handleUpdateFilter(e.target.value, selectedCategory)}
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] text-sm font-medium text-[#111827] focus:outline-hidden focus:border-[#010048]"
                >
                  <option value="">All Destinations</option>
                  {destinationOptions.map((destName) => (
                    <option key={destName} value={destName}>
                      {destName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-category"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280] mb-1.5"
                >
                  Holiday Style
                </label>
                <select
                  id="filter-category"
                  value={selectedCategory}
                  onChange={(e) => handleUpdateFilter(selectedDestination, e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] text-sm font-medium text-[#111827] focus:outline-hidden focus:border-[#010048]"
                >
                  <option value="">All Holiday Styles</option>
                  {ALL_HOLIDAY_TYPES.map((ht) => (
                    <option key={ht.id} value={ht.title}>
                      {ht.collectionName ? `${ht.collectionName} (${ht.title})` : ht.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E5E2DC] text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}

              {sheetStatus.configured && (
                <button
                  type="button"
                  onClick={onRefreshPackages}
                  title="Sync latest destinations and packages from Google Sheet"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E5E2DC] text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${packagesLoading ? 'animate-spin' : ''}`} />
                  <span>Sync Sheet</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* VIEW 1: Regional Destinations Directory (Each destination shown exactly once — zero duplicates) */}
        {viewMode === 'destinations' ? (
          packagesLoading && publishedDestinations.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-2xl bg-white border border-[#E5E2DC] animate-pulse"
                />
              ))}
            </div>
          ) : destinationsGroupedByRegion.length === 0 ? (
            <div className="p-12 rounded-2xl bg-white border border-[#E5E2DC] text-center space-y-4">
              <p className="font-display text-lg font-bold text-[#111827]">
                No Destinations Match This Filter
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-[#010048] text-white text-xs font-semibold hover:bg-[#D94E28] cursor-pointer"
              >
                Show All Regions
              </button>
            </div>
          ) : (
            <div className="space-y-16">
              {destinationsGroupedByRegion.map(({ region, destinations }) => (
                <div key={region} className="space-y-7">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E2DC] pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D94E28] block">
                        Curated Region
                      </span>
                      <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
                        {region}
                      </h2>
                      {REGION_EDITORIAL_NOTES[region] && (
                        <p className="text-sm text-[#4B5563]">
                          {REGION_EDITORIAL_NOTES[region]}
                        </p>
                      )}
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#6B7280] shrink-0">
                      {String(destinations.length).padStart(2, '0')}{' '}
                      {destinations.length === 1 ? 'Destination' : 'Destinations'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {destinations.map((dest) => {
                      const { count, priceLabel } = getDestinationSummary(dest);
                      return (
                        <DestinationCard
                          key={dest.id}
                          destination={dest}
                          startingPrice={priceLabel}
                          packageCount={count}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* VIEW 2: Filtered Individual Packages Grid */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E2DC] pb-4">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D94E28] block">
                  Live Google Sheet Inventory
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  {selectedDestination
                    ? `${selectedDestination} Packages`
                    : selectedRegion
                      ? `${selectedRegion} Packages`
                      : 'All Active Packages'}
                </h2>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#6B7280]">
                {filteredPackages.length} Active {filteredPackages.length === 1 ? 'Package' : 'Packages'}
              </span>
            </div>

            {packagesLoading && filteredPackages.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-[440px] rounded-2xl bg-white border border-[#E5E2DC] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white border border-[#E5E2DC] text-center space-y-4">
                <p className="font-display text-lg font-bold text-[#111827]">
                  No Active Packages Match This Selection
                </p>
                <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                  We tailor bespoke holidays across all global destinations even when fixed packages are not currently listed.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-6 py-2.5 rounded-full border border-[#E5E2DC] text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] cursor-pointer"
                  >
                    Show All Destinations
                  </button>
                  <Link
                    to="/contact"
                    className="px-6 py-2.5 rounded-full bg-[#010048] text-white text-xs font-semibold hover:bg-[#D94E28]"
                  >
                    Request Custom Trip
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <CTASection />
    </div>
  );
};
