// Central map of every photo used by the design.
// The original HTML referenced these as /_blob/<hash> (a design-tool CDN). Drop the matching
// files into /public/images (same filenames) and every page picks them up.
export const IMG = {
  dog: "/images/dog.jpg", //        cda1081717e3cd84d65efe6d02524add — happy dog (Bruno / hero / avatars)
  kitten: "/images/kitten.jpg", //  b511ea386a89b0bb3f00dee5f62b09ab — kitten (chatbot split / Milo)
  vetCat: "/images/vet-cat.jpg", // 0e86031bb5db52561fefc7908e76ff06 — vet examining a cat (City Vet Clinic)
  dogVet: "/images/dog-vet.jpg", // d870fe3cfce10f3a1eb31265ca8947fb — dog at the vet (PetCare Grooming & Vet)
  rabbit: "/images/rabbit.png", //  a8ac78a3fce01c84bea121c64079edd4 — rabbit (Coco / Green Valley Vet)
  macaw: "/images/macaw.png", //    2afc045afa0e2cbf382cc6225ff64fb6 — macaw (Kiwi / Exotic & Avian Care)
  dalmatian: "/images/dalmatian.png", // 8c5fee83a69d8ce873390097c3dd1f63 — dalmatian (gallery)
};

export const SPECIES_IMG = { Dog: IMG.dog, Cat: IMG.kitten, Rabbit: IMG.rabbit, Bird: IMG.macaw, Other: IMG.dog };
