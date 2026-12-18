// Client-safe role helpers.
export const ROLES = ["pet_owner", "vet", "shop", "admin"];
export const ROLE_LABEL = { pet_owner: "Pet owner", vet: "Vet / clinic", shop: "Shop", admin: "Admin" };

/** Where a role lands after login. Vets and shops go to their profile (which also shows the approval status). */
export const homeFor = (role) => ({ admin: "/admin", vet: "/onboarding/vet", shop: "/onboarding/shop" }[role] || "/dashboard");
