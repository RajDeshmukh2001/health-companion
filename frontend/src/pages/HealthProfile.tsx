import Allergies from "@/components/health-profile/Allergies";
import MedicalConditions from "@/components/health-profile/MedicalConditions";
import MedicalHistory from "@/components/health-profile/MedicalHistory";
import PersonalHealthInformation from "@/components/health-profile/PersonalHealthInformation";
import { useAuth } from "@/hooks/useAuth";

export default function HealthProfile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <PersonalHealthInformation key={user.id} userId={user.id} />

      <div key={user.id} className="grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
        <MedicalConditions />
        <Allergies />
      </div>

      <MedicalHistory key={`history-${user.id}`} />
    </main>
  );
}
