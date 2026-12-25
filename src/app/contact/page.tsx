import Link from "next/link";
export const metadata = { title: "Contact us" };
export default function Page() {
  return (
    <section data-bg="light" className="wrap section split detail">
      <div>
        <h1>Contact <em>us</em></h1>
        <p>
          For product selection, pack information and technical data sheets,
          contact the Kamdhenu Adhesive customer care team.
        </p>
        <h3>Product support</h3>
        <div className="related">
          <a href="mailto:support@patcorn.in">support@patcorn.in</a>
          <a href="tel:+919770733667">+91 97707 33667</a>
        </div>
        <a
          className="btn"
          href="mailto:support@patcorn.in?subject=Kamdhenu%20dealer%20enquiry"
        >
          Dealer enquiry
        </a>
      </div>
      <div>
        <h3>Kamdhenu Limited</h3>
        <p>
          2nd Floor, Tower A, Building No. 9,
          <br />
          DLF Cyber City, Phase III, Gurugram,
          <br />
          Haryana 122002, India
        </p>
        <div className="related">
          <a href="https://www.kamdhenulimited.com/contact-us">
            Group enquiries
          </a>
          <Link href="/calculator">Calculate coverage</Link>
        </div>
      </div>
    </section>
  );
}
