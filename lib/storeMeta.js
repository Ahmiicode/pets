// Client-safe constants/helpers for stores & products.
export const STORE_TYPES = {
  store: "Pet store", pharmacy: "Pet pharmacy", grooming: "Grooming", boarding: "Boarding & daycare", food: "Food & treats", other: "Other",
};
export const PRODUCT_CATEGORIES = { food: "Food", toys: "Toys", health: "Health", grooming: "Grooming", accessories: "Accessories", other: "Other" };

export const price = (n) => `Rs ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(n || 0)}`;
