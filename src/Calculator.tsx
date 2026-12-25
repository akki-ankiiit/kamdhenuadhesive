const modes: Record<string, string> = {
  k40: "adhesive",
  k50: "adhesive",
  k60: "adhesive",
  k70: "adhesive",
  k80: "adhesive",
  k90: "adhesive",
  "kamdhenu-x": "adhesive",
  grout: "grout",
  infinia: "grout",
  crystalx: "cleaner",
  shinex: "cleaner",
};

export default function Calculator({ selected }: { selected?: string }) {
  const mode = selected && Object.hasOwn(modes, selected) ? modes[selected] : undefined;
  // Adhikar keeps the original ID for saved Infinia estimates.
  const id = selected === "infinia" ? "infinity" : selected;
  const target = mode && id ? `?product=${encodeURIComponent(id)}#${mode}` : "";
  return (
    <section
      data-bg="light"
      aria-label="Coverage calculator"
      style={{ paddingTop: 88, background: "#fafaf8" }}
    >
      <iframe
        title="Coverage calculator"
        src={`/adhikar-calculator/dist/index.html${target}`}
        style={{
          display: "block",
          width: "100%",
          height: "calc(100dvh - 88px)",
          minHeight: 640,
          border: 0,
        }}
      />
    </section>
  );
}
