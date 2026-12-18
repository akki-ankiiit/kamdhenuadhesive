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
  shinex: "cleaner",
};

export default function Calculator({ selected }: { selected?: string }) {
  const mode = selected ? modes[selected] : undefined;
  return (
    <section
      data-bg="light"
      aria-label="Coverage calculator"
      style={{ paddingTop: 88, background: "#fafaf8" }}
    >
      <iframe
        title="Coverage calculator"
        src={`/adhikar-calculator/dist/index.html${mode ? `#${mode}` : ""}`}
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
