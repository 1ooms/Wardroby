export type ItemCategory = 
  | "Tops" 
  | "Bottoms" 
  | "Outerwear" 
  | "Shoes" 
  | "Accessories"
  | "Dresses";

export type ItemCondition = 
  | "New" 
  | "Excellent" 
  | "Good" 
  | "Fair" 
  | "Poor";

export interface WardrobeItem {
  id: string;
  name: string;
  brand: string;
  category: ItemCategory;
  condition: ItemCondition;
  rating: number; // 1 to 5
  notes?: string;
  imageUrl?: string;
  createdAt: number;
}
