import { redirect } from "next/navigation";
import { products } from "./content";

export default function Calculator({ selected }: { selected?: string }) {
  if (!selected || !products.some((product) => product.slug === selected)) {
    redirect("/#products");
  }
  // Adhikar keeps the original ID for saved Infinia estimates.
  const id = selected === "infinia" ? "infinity" : selected;
  return (
    <section
      data-bg="light"
      aria-label="Coverage calculator"
      style={{ paddingTop: 88, background: "#fafaf8" }}
    >
      {/* The embedded calculator can set its content height before Next hydrates. */}
      <iframe
        suppressHydrationWarning
        title="Coverage calculator"
        src={`/adhikar-calculator/dist/index.html?product=${encodeURIComponent(id)}`}
        style={{
          display: "block",
          width: "100%",
          minHeight: "calc(100dvh - 88px)",
          border: 0,
        }}
      />
    </section>
  );
}
