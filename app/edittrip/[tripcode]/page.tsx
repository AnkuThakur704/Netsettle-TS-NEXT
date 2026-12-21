import EditTripClient from "./EditTripClient";
import { Suspense } from "react";

async function EditTripRoute({ params }: { params: Promise<{ tripcode: string }> }) {
  const { tripcode } = await params;
  return <EditTripClient tripcode={tripcode} />;
}

export default function EditTripPage({ params }: { params: Promise<{ tripcode: string }> }) {
  return <Suspense fallback={<p>Loading...</p>}><EditTripRoute params={params} /></Suspense>;
}
