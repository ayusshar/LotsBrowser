import { Suspense } from 'react';
import { LotListPage } from './LotListPage';

// Suspense boundary needed because LotListPage uses useSearchParams
export default function LotsPage() {
  return (
    <Suspense>
      <LotListPage />
    </Suspense>
  );
}
