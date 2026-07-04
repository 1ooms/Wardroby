import { WardrobeItem, ItemCategory, ItemCondition } from "@/types/wardrobe";

const BRANDS = ["Nike", "Adidas", "Zara", "H&M", "Gucci", "Prada", "Uniqlo", "Levis", "Patagonia", "The North Face", "Vans", "Converse", "Ralph Lauren", "Tommy Hilfiger"];
const CONDITIONS: ItemCondition[] = ["New", "Excellent", "Good", "Fair", "Poor"];
const CATEGORIES: ItemCategory[] = ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories", "Dresses"];

const NOUNS: Record<ItemCategory, string[]> = {
  Tops: ["T-Shirt", "Blouse", "Button-up", "Sweater", "Hoodie", "Tank Top", "Polo"],
  Bottoms: ["Jeans", "Chinos", "Shorts", "Skirt", "Sweatpants", "Leggings"],
  Outerwear: ["Jacket", "Coat", "Windbreaker", "Parka", "Blazer"],
  Shoes: ["Sneakers", "Boots", "Sandals", "Loafers", "Heels", "Running Shoes"],
  Accessories: ["Watch", "Belt", "Scarf", "Hat", "Sunglasses", "Necklace"],
  Dresses: ["Maxi Dress", "Midi Dress", "Sundress", "Evening Gown", "Wrap Dress"]
};

const ADJECTIVES = ["Vintage", "Classic", "Modern", "Oversized", "Slim Fit", "Casual", "Formal", "Distressed", "Essential", "Premium"];

export function generateMockWardrobe(count: number = 65): WardrobeItem[] {
  const items: WardrobeItem[] = [];
  
  for (let i = 0; i < count; i++) {
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
    const noun = NOUNS[category][Math.floor(Math.random() * NOUNS[category].length)];
    const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const condition = CONDITIONS[Math.floor(Math.random() * CONDITIONS.length)];
    const rating = Math.floor(Math.random() * 5) + 1;
    
    items.push({
      id: `item_${i + 1}`,
      name: `${adjective} ${noun}`,
      brand,
      category,
      condition,
      rating,
      createdAt: Date.now() - Math.floor(Math.random() * 10000000000), // Random time in the past
    });
  }
  
  // Sort by newest first
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export const mockWardrobe = generateMockWardrobe();
