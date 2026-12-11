import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Preise',
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
