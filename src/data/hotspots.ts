export type Hotspot = {
    id: string;
    pageId: string;
    productId?: string; // Legacy: pins one exact variant (name+color+size)
    productName?: string; // New-style: product group; customer picks the color
    productSize?: string; // Optional: lock hotspot to a specific tamaño/talla (customer skips size picker)
    productReferencia?: string; // NEW: locked reference for this hotspot
    xPct: number; // 0..100
    yPct: number; // 0..100
    label?: string; // Optional override label
    type?: "product" | "link" | "video" | "image";
    targetPageId?: string;
    videoUrl?: string;
    imageUrl?: string;
    widthPct?: number;
    heightPct?: number;
};

export const hotspots: Hotspot[] = [];
