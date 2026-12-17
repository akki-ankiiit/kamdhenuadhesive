import Calculator from "@/Calculator";
export const metadata = { title: "Coverage calculator" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  return <Calculator selected={(await searchParams).product} />;
}
