import { redirect } from "next/navigation";

// Clinics now register through the vet signup (licence + registration are reviewed there).
export default function RegisterClinic() {
  redirect("/signup?role=vet");
}
