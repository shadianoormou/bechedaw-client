export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected" | "none";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type Listing = {
  id?: string;
  _id?: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  condition: ListingCondition;
  location: string;
  status: string;
  isFeatured?: boolean;
  views?: number;
  sellerId?: string;
  seller?: {
    id: string;
    name: string;
    image?: string;
    businessName?: string;
  } | null;
  reviews?: { _id:string; rating:number; comment:string }[];
  averageRating?: number;
  createdAt?: string;
};

export type Category = {
  id?: string;
  _id?: string;
  name: string;
  description: string;
  image: string;
  isActive?: boolean;
};
export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  listing?: Listing;
};
export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  sellerStatus: SellerStatus;
  businessName?: string;
  businessDescription?: string;
  phone?: string;
  address?: string;
};

export const idOf = (value: { id?: string; _id?: string }) =>
  value.id ?? value._id ?? "";
