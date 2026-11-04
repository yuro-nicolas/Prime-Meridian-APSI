import { BROKER, BROKER_READY, COMPANY, CREDENTIALS, hasValue } from "../lib/siteContent";
import { BrokerPortrait } from "../components/home/BrokerPortrait";
import { ContactCta } from "../components/home/ContactCta";
import { Services } from "../components/home/Services";
import { Content } from "../components/ui/Content";
import { SectionLabel } from "../components/ui/SectionLabel";
import "./AboutUs.css";

// Combines what used to be two separate pages — "About Prime Meridian"
// (/about-us) and "About the Broker" (/about) — into one About Us
// screen. A visitor gets the company and the person behind it in a
// single scroll instead of having to find a second page.
export function AboutUs() {
  return (
    <>
      <section className="section--spaced about-intro">
        <div className="shell">
          <SectionLabel>About us</SectionLabel>
          <div className="about-intro__grid">
            <div>
              <h1 className="heading-xl">About Prime Meridian Realty</h1>
              <p className="about-intro__text">
                {hasValue(COMPANY.established) ? <>Established on <Content value={COMPANY.established} />, Prime Meridian Realty</> : "Prime Meridian Realty"} is
                a real estate professional-services firm providing
                assistance in property transactions, real estate documentation, title transfer, and
                amicable settlement of real estate disputes.
              </p>
              <p className="about-intro__text">
                The firm is committed to ethical practice, regulatory compliance, and professional
                service in the real estate sector. Its approach combines real estate brokerage with
                practical guidance in property-related documentation and dispute resolution.
              </p>
            </div>
            <img
              className="about-intro__photo"
              src="/images/signing-documents-613.webp"
              alt="Someone signing property documents beside a model house"
              width="613"
              height="350"
            />
          </div>
        </div>
      </section>

      <Services />

      <section className="section--spaced">
        <div className="shell about-approach">
          <SectionLabel>Our approach</SectionLabel>
          <h2 className="heading-xl">Our professional-services approach</h2>
          <p className="lede about-approach__text">
            Prime Meridian Realty provides more than commission-based brokerage. The firm combines
            real estate transaction assistance, documentation, and mediation-related services to
            help clients address property matters professionally and responsibly.
          </p>
        </div>
      </section>

      {BROKER_READY && (
        <section className="about-broker band band--white">
          <div className="shell">
            <SectionLabel>Our Proprietor</SectionLabel>
            <div className="about-broker__grid">
              <BrokerPortrait />
              <div>
                <h2 className="heading-xl"><Content value={BROKER.name} /></h2>
                {hasValue(BROKER.title) && <p className="about-broker__title"><Content value={BROKER.title} /></p>}
                {BROKER.bio.filter(hasValue).map((paragraph) => <p className="about-broker__bio" key={paragraph}><Content value={paragraph} /></p>)}
                {CREDENTIALS.length > 0 && (
                  <>
                    <h3 className="about-broker__credentials-title">Professional Credentials</h3>
                    <ul className="about-broker__credentials">
                      {CREDENTIALS.map((c) => <li key={c}><Content value={c} /></li>)}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="about-cta"><ContactCta /></div>
    </>
  );
}
