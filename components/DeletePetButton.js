"use client";
import { useRouter } from "next/navigation";

export default function DeletePetButton({ petId, name }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm(`Delete ${name}'s profile and all vaccination records? This can't be undone.`)) return;
        const res = await fetch(`/api/pets/${petId}`, { method: "DELETE" });
        if (res.ok) { router.push("/dashboard"); router.refresh(); } else alert("Could not delete. Please try again.");
      }}
    >
      Delete
    </button>
  );
}
