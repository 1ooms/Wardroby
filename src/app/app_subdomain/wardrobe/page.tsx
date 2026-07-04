"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Search, LayoutGrid, List as ListIcon, Shirt, Image as ImageIcon, ChevronDown } from "lucide-react";
import { WardrobeItem, ItemCategory } from "@/types/wardrobe";
import { useAuth } from "@/context/AuthContext";
import { getItems } from "@/lib/services/wardrobeService";
import { getDB } from "@/lib/db/idb";

export default function WardrobePage() {
  const { user } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  
  const ALL_BRANDS = useMemo(() => Array.from(new Set(items.map(i => i.brand))).sort(), [items]);
  const ALL_CATEGORIES = useMemo(() => Array.from(new Set(items.map(i => i.category))).sort(), [items]);

  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  
  // Initialize filters once items are loaded
  useEffect(() => {
    if (items.length > 0) {
      setSelectedCategories(new Set(ALL_CATEGORIES));
      setSelectedBrands(new Set(ALL_BRANDS));
    }
  }, [items.length]);

  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isBrandOpen, setIsBrandOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchItems = async () => {
      setIsLoading(true);
      try {
        let fetchedItems = await getItems(user?.uid);
        setItems(fetchedItems);
      } catch (error) {
        console.error("Error fetching wardrobe items:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchItems();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
        setIsBrandOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter and Search Logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.brand.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategories.has(item.category);
      const matchesBrand = selectedBrands.has(item.brand);

      return matchesSearch && matchesCategory && matchesBrand;
    });
  }, [searchQuery, selectedCategories, selectedBrands]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  // Reset page when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategories, selectedBrands, itemsPerPage]);

  const toggleCategory = (category: string) => {
    const newSet = new Set(selectedCategories);
    if (newSet.has(category)) newSet.delete(category);
    else newSet.add(category);
    setSelectedCategories(newSet);
  };

  const toggleBrand = (brand: string) => {
    const newSet = new Set(selectedBrands);
    if (newSet.has(brand)) newSet.delete(brand);
    else newSet.add(brand);
    setSelectedBrands(newSet);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-wardrobe-primary">
          Your Wardrobe <span className="text-wardrobe-secondary text-xl font-normal">({filteredItems.length} items)</span>
        </h1>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-md transition-colors ${viewMode === "grid" ? "bg-wardrobe-primary text-white" : "bg-wardrobe-surface text-wardrobe-secondary hover:bg-wardrobe-muted/10 border border-wardrobe-muted/20"}`}
            title="Grid View"
          >
            <LayoutGrid size={20} />
          </button>
          <button 
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-md transition-colors ${viewMode === "list" ? "bg-wardrobe-primary text-white" : "bg-wardrobe-surface text-wardrobe-secondary hover:bg-wardrobe-muted/10 border border-wardrobe-muted/20"}`}
            title="List View"
          >
            <ListIcon size={20} />
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-wardrobe-surface border-2 border-wardrobe-muted/20 p-4 space-y-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-wardrobe-secondary" size={20} />
          <input
            type="text"
            placeholder="Search by name or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-10 pr-4 border-2 border-wardrobe-muted/20 bg-wardrobe-bg focus:border-wardrobe-primary focus:outline-none transition-colors"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 border-t-2 border-wardrobe-muted/10 pt-4" ref={filterRef}>
          <div className="relative">
            <button 
              onClick={() => { setIsCategoryOpen(!isCategoryOpen); setIsBrandOpen(false); }}
              className="w-full sm:w-auto px-4 py-2 bg-wardrobe-bg border border-wardrobe-muted/20 hover:border-wardrobe-primary text-sm font-medium text-wardrobe-primary flex items-center justify-between space-x-2 transition-colors"
            >
              <span>Category {selectedCategories.size > 0 && `(${selectedCategories.size})`}</span>
              <ChevronDown size={16} className={`transition-transform ${isCategoryOpen ? "rotate-180" : ""}`} />
            </button>
            
            {isCategoryOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-wardrobe-surface border border-wardrobe-muted/20 shadow-lg z-20 p-2">
                <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-wardrobe-muted/20">
                  <button onClick={() => setSelectedCategories(new Set(ALL_CATEGORIES))} className="text-xs font-semibold text-wardrobe-primary hover:underline">Select All</button>
                  <button onClick={() => setSelectedCategories(new Set())} className="text-xs font-semibold text-wardrobe-secondary hover:underline">Select None</button>
                </div>
                <div className="flex flex-col space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
                  {ALL_CATEGORIES.map(cat => (
                    <label key={cat} className="flex items-center space-x-3 cursor-pointer hover:bg-wardrobe-bg px-2 py-2 transition-colors select-none">
                      <input 
                        type="checkbox" 
                        checked={selectedCategories.has(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="accent-wardrobe-primary w-4 h-4"
                      />
                      <span className="text-sm font-medium text-wardrobe-text">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button 
              onClick={() => { setIsBrandOpen(!isBrandOpen); setIsCategoryOpen(false); }}
              className="w-full sm:w-auto px-4 py-2 bg-wardrobe-bg border border-wardrobe-muted/20 hover:border-wardrobe-primary text-sm font-medium text-wardrobe-primary flex items-center justify-between space-x-2 transition-colors"
            >
              <span>Brand {selectedBrands.size > 0 && `(${selectedBrands.size})`}</span>
              <ChevronDown size={16} className={`transition-transform ${isBrandOpen ? "rotate-180" : ""}`} />
            </button>

            {isBrandOpen && (
              <div className="absolute left-0 sm:left-auto top-full mt-2 w-64 bg-wardrobe-surface border border-wardrobe-muted/20 shadow-lg z-20 p-2">
                <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-wardrobe-muted/20">
                  <button onClick={() => setSelectedBrands(new Set(ALL_BRANDS))} className="text-xs font-semibold text-wardrobe-primary hover:underline">Select All</button>
                  <button onClick={() => setSelectedBrands(new Set())} className="text-xs font-semibold text-wardrobe-secondary hover:underline">Select None</button>
                </div>
                <div className="flex flex-col space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
                  {ALL_BRANDS.map(brand => (
                    <label key={brand} className="flex items-center space-x-3 cursor-pointer hover:bg-wardrobe-bg px-2 py-2 transition-colors select-none">
                      <input 
                        type="checkbox" 
                        checked={selectedBrands.has(brand)}
                        onChange={() => toggleBrand(brand)}
                        className="accent-wardrobe-primary w-4 h-4"
                      />
                      <span className="text-sm font-medium text-wardrobe-text">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Item Grid/List */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center bg-wardrobe-surface border-2 border-wardrobe-muted/10">
          <div className="w-10 h-10 rounded-full border-4 border-wardrobe-muted/20 border-t-wardrobe-primary animate-spin mb-4"></div>
          <h3 className="text-lg font-medium text-wardrobe-primary">Loading your wardrobe...</h3>
        </div>
      ) : paginatedItems.length === 0 ? (
        <div className="py-20 text-center bg-wardrobe-surface border-2 border-wardrobe-muted/10 border-dashed">
          <Shirt size={48} className="mx-auto text-wardrobe-muted mb-4" />
          <h3 className="text-xl font-medium text-wardrobe-primary">No items found</h3>
          <p className="text-wardrobe-secondary mt-1">Try adjusting your search or filters.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {paginatedItems.map(item => (
            <div key={item.id} className="bg-wardrobe-surface border border-wardrobe-muted/20 group hover:border-wardrobe-primary transition-colors flex flex-col shadow-sm">
              <div className="aspect-square bg-wardrobe-bg flex items-center justify-center text-wardrobe-muted border-b border-wardrobe-muted/20 p-4">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={48} strokeWidth={1} className="group-hover:scale-110 group-hover:text-wardrobe-secondary transition-all duration-500" />
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <span className="text-xs font-semibold text-wardrobe-secondary uppercase tracking-wider mb-1">{item.brand}</span>
                <h3 className="text-sm font-medium text-wardrobe-primary line-clamp-2 leading-tight">{item.name}</h3>
                <div className="mt-auto pt-3 flex items-center justify-between">
                  <span className="text-xs px-2 py-1 bg-wardrobe-bg text-wardrobe-secondary border border-wardrobe-muted/20">{item.category}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col space-y-3">
          {paginatedItems.map(item => (
            <div key={item.id} className="flex bg-wardrobe-surface border border-wardrobe-muted/20 group hover:border-wardrobe-primary transition-colors items-center p-3 shadow-sm">
              <div className="w-16 h-16 bg-wardrobe-bg flex items-center justify-center text-wardrobe-muted border border-wardrobe-muted/20 mr-4 flex-shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={24} strokeWidth={1.5} className="group-hover:text-wardrobe-secondary transition-colors" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-wardrobe-secondary uppercase tracking-wider">{item.brand}</span>
                  <span className="text-xs px-2 py-1 bg-wardrobe-bg text-wardrobe-secondary border border-wardrobe-muted/20">{item.category}</span>
                </div>
                <h3 className="text-base font-medium text-wardrobe-primary truncate mt-1">{item.name}</h3>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {filteredItems.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t-2 border-wardrobe-muted/20 gap-4">
          <div className="flex items-center space-x-2 text-sm text-wardrobe-secondary">
            <span>Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="bg-wardrobe-surface border border-wardrobe-muted/20 text-wardrobe-primary py-1.5 px-3 focus:outline-none focus:border-wardrobe-primary cursor-pointer font-medium"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>items per page</span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-wardrobe-secondary">
              Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredItems.length)} of {filteredItems.length}
            </span>
            <div className="flex space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-4 py-2 bg-wardrobe-surface border border-wardrobe-muted/20 text-wardrobe-primary hover:bg-wardrobe-bg hover:border-wardrobe-primary disabled:opacity-50 disabled:pointer-events-none transition-colors text-sm font-medium"
              >
                Prev
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-4 py-2 bg-wardrobe-surface border border-wardrobe-muted/20 text-wardrobe-primary hover:bg-wardrobe-bg hover:border-wardrobe-primary disabled:opacity-50 disabled:pointer-events-none transition-colors text-sm font-medium"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
