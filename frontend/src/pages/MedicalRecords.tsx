import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import MedicalRecordsTable from "@/components/med-records/MedicalRecordsTable";
import MedicalRecordUpload from "@/components/med-records/MedicalRecordUpload";
import { useAuth } from "@/hooks/useAuth";
import { getMedicalRecords } from "@/services/medical-record-service";

export default function MedicalRecords() {
  const { user } = useAuth();
  return user ? <MedicalRecordsContent key={user.id} userId={user.id} /> : null;
}

function MedicalRecordsContent({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const records = useQuery({
    queryKey: ["medical-records", userId, page],
    queryFn: ({ signal }) => getMedicalRecords(page, signal),
  });

  function handleUploadSuccess() {
    setPage(1);
    void queryClient.invalidateQueries({ queryKey: ["dashboard", userId] });

    void queryClient.invalidateQueries({
      queryKey: ["medical-records", userId],
    });
  }

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <MedicalRecordUpload onSuccess={handleUploadSuccess} />

      <MedicalRecordsTable records={records} page={page} onPageChange={setPage} />
    </main>
  );
}
