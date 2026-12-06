import ComingSoon from "@/components/layout/ComingSoon";

export const metadata = {
  title: "My cards coming soon",
  description: "Saved QuickCard designs are reserved for a future release.",
  robots: { index: false },
};

export default function MyCardsPage() {
  return <ComingSoon title="My cards" />;
}
