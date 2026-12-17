import localFont from "next/font/local";
import VaniShell from "@/vani/VaniShell";
import Footer from "@/components/Footer/Footer";
import "./globals.css";
import "./atelier.css";
import "./nav.css";
import "./images.css";

const dm = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--dm",
});
const crimson = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/crimson-pro/files/crimson-pro-latin-wght-normal.woff2",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/crimson-pro/files/crimson-pro-latin-wght-italic.woff2",
      style: "italic",
    },
  ],
  weight: "200 900",
  variable: "--crimson",
});
export const metadata = {
  title: {
    default: "Kamdhenu Adhesive | Tile, stone and grout solutions",
    template: "%s | Kamdhenu Adhesive",
  },
  description:
    "Explore tile and natural stone adhesives, calculate coverage and plan your next installation with Kamdhenu Adhesive.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${dm.variable} ${crimson.variable} js-anim w-mod-js`}
    >
      <body
        className={
          process.env.NEXT_PUBLIC_SITE_FILM === "true"
            ? "film-preview"
            : undefined
        }
      >
        <VaniShell>
          {children}
          <Footer />
        </VaniShell>
      </body>
    </html>
  );
}
