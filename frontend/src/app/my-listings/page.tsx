import MyListings from '@/components/listings/MyListings';

export const metadata = {
  title: 'İlanlarım - Bir Yuva Bir Dost',
  description: 'Oluşturduğunuz yuva arama ilanlarını bu sayfadan yönetebilirsiniz.',
};

export default function MyListingsPage() {
  return <MyListings />;
}
