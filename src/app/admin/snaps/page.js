import AdminSnapsClient from './AdminSnapsClient';

export const metadata = {
  title: 'StreetSnap Review | LostStreet Admin',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AdminSnapsClient />;
}
