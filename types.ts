export interface Mockup {
  id: string;
  type: ProductType;
  imageUrl: string;
  originalPrompt: string;
  status: 'generating' | 'completed' | 'failed';
  timestamp: number;
}

export enum ProductType {
  TSHIRT = 'T-Shirt',
  HOODIE = 'Hoodie',
  MUG = 'Ceramic Mug',
  TOTE = 'Tote Bag',
  CAP = 'Baseball Cap',
  BOTTLE = 'Water Bottle'
}

export interface GenerationConfig {
  logoBase64: string;
  selectedProducts: ProductType[];
}
