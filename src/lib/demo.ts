import type { Category, Listing } from "@/lib/types";

export const demoCategories: Category[] = [
  {
    id: "electronics",
    name: "Electronics",
    description: "Useful tech for everyday life",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "furniture",
    name: "Furniture",
    description: "Make room for a new story",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "vehicles",
    name: "Vehicles",
    description: "Find a better way around",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "books",
    name: "Books",
    description: "Good reads deserve another life",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85",
  },
];

export const demoListings: Listing[] = [
  {
    id: "demo-camera",
    title: "Fujifilm X-T30 with 18–55mm lens",
    description:
      "Carefully used mirrorless camera with original accessories and a clean sensor.",
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=88",
    ],
    price: 62500,
    categoryId: "electronics",
    categoryName: "Electronics",
    condition: "like-new",
    location: "Dhanmondi, Dhaka",
    status: "approved",
    isFeatured: true,
    views: 124,
  },
  {
    id: "demo-chair",
    title: "Pair of mid-century accent chairs",
    description:
      "Solid wood frame and soft olive upholstery, in lovely condition.",
    images: [
      "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=88",
    ],
    price: 18500,
    categoryId: "furniture",
    categoryName: "Furniture",
    condition: "used",
    location: "Uttara, Dhaka",
    status: "approved",
    isFeatured: true,
    views: 88,
  },
  {
    id: "demo-phone",
    title: "iPhone 13 · 128 GB · Midnight",
    description: "Battery health 88%, no repairs, box and clear case included.",
    images: [
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=88",
    ],
    price: 38500,
    categoryId: "electronics",
    categoryName: "Electronics",
    condition: "used",
    location: "Gulshan, Dhaka",
    status: "approved",
    isFeatured: true,
    views: 152,
  },
  {
    id: "demo-lamp",
    title: "Handmade ceramic table lamp",
    description: "Warm light, linen shade and a hand-thrown stoneware base.",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=88",
    ],
    price: 7200,
    categoryId: "furniture",
    categoryName: "Home & Living",
    condition: "like-new",
    location: "Banani, Dhaka",
    status: "approved",
    isFeatured: true,
    views: 67,
  },
];
