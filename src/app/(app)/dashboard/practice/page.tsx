import { requirePageRole } from "@/lib/auth/current-user";
import { getOwnPractice } from "@/lib/services/professional.service";
import { PracticeStudio } from "@/components/dashboard/practice-studio";

export const instant = false;

export default async function PracticePage() {
  const user = await requirePageRole(["PROFESSIONAL"]);
  const practice = await getOwnPractice(user);
  return <PracticeStudio initial={practice} />;
}
