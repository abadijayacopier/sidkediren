import { redirect } from 'next/navigation';

export default function WargaLoginRedirectPage() {
  redirect('/login?tab=warga');
}
