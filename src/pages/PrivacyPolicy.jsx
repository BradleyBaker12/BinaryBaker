import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import {
  sectionEyebrowLightClass,
  sectionHeadingClass,
  sectionSubheadingClass,
  surfaceCardClass,
  surfaceHoverClass
} from "../styles/marketingTokens.js";

const policySections = [
  {
    number: "1",
    title: "Who We Are",
    body: "Binary Baker is a software development studio based in Gauteng, South Africa. We design, build, and maintain websites, custom software systems, e-commerce integrations, and business applications for small and medium-sized businesses.",
    footer: "This Privacy Policy explains how Binary Baker collects, uses, stores, and protects personal information in the course of operating our website and delivering our services. It applies to all visitors to binarybaker.co.za and to clients who engage our services."
  },
  {
    number: "2",
    title: "Legal Basis — POPIA Compliance",
    body: "Binary Baker is subject to the Protection of Personal Information Act, 4 of 2013 (POPIA) of South Africa. We are committed to processing personal information lawfully, fairly, and transparently in accordance with POPIA's conditions for lawful processing.",
    points: [
      "We only collect personal information that is necessary for the purpose it is collected.",
      "We process information with your knowledge and, where required, your consent.",
      "We take reasonable steps to keep information accurate and up to date.",
      "We do not retain information for longer than is necessary for the purpose of collection."
    ]
  },
  {
    number: "3",
    title: "Information We Collect",
    body: "We collect personal information in the following ways:",
    points: [
      "Contact and quote forms: name, email address, phone number, business name, and project details you choose to share.",
      "Newsletter sign-ups: email address and name.",
      "Client onboarding: billing details, business registration information, and technical credentials required to deliver agreed services.",
      "Usage data: anonymised analytics including pages visited, time on page, and referral source, collected via third-party analytics tools.",
      "Communication records: emails, WhatsApp messages, and other correspondence related to project delivery."
    ],
    footer: "We do not collect sensitive personal information such as identity numbers, financial account details, or health information unless explicitly required for a specific service and with your clear consent."
  },
  {
    number: "4",
    title: "How We Use Your Information",
    body: "Personal information collected is used solely for the following purposes:",
    points: [
      "Responding to enquiries and preparing project quotations.",
      "Delivering, managing, and supporting agreed services.",
      "Sending project updates, invoices, and service-related communications.",
      "Sending newsletters or marketing updates where you have subscribed — you may unsubscribe at any time.",
      "Improving our website and service offering through anonymised analytics.",
      "Meeting legal obligations, including record-keeping and tax compliance."
    ],
    footer: "We do not sell, rent, or trade your personal information to any third party for marketing purposes."
  },
  {
    number: "5",
    title: "Client Project Data",
    body: "Where Binary Baker builds, hosts, or maintains a system on your behalf, we may have access to data that you or your customers generate within that system. This data belongs to you as the client.",
    points: [
      "We access client system data only to the extent necessary to deliver and support the agreed service.",
      "We do not use client system data for any purpose beyond service delivery.",
      "Where required, we will enter into a data processing agreement that sets out responsibilities for personal information processed within client systems.",
      "Upon termination of services, client data will be made available for export or transfer as agreed."
    ]
  },
  {
    number: "6",
    title: "Cookies and Tracking",
    body: "Our website uses cookies and similar technologies to improve functionality and understand how visitors interact with our content.",
    points: [
      "Essential cookies: required for basic website functionality such as navigation and form submissions.",
      "Analytics cookies: anonymised data used to understand page performance and visitor behaviour. No personally identifiable information is stored in analytics cookies.",
      "Preference cookies: used to remember settings or choices you make on the site."
    ],
    footer: "You can control or disable cookies through your browser settings. Disabling certain cookies may affect the functionality of some parts of the website."
  },
  {
    number: "7",
    title: "Third-Party Services",
    body: "To operate our website and deliver services, we use third-party tools and platforms. These providers may process personal information on our behalf in accordance with their own privacy policies.",
    points: [
      "Firebase (Google): used for authentication, database hosting, and file storage in client systems.",
      "Email delivery providers: used to send transactional and project-related emails.",
      "Analytics platforms: used for anonymised website usage data.",
      "Payment processors: used for invoicing and payment collection where applicable.",
      "Communication tools: including WhatsApp and email for client correspondence."
    ],
    footer: "We take reasonable steps to ensure that third-party providers maintain appropriate data protection standards. We are not responsible for the privacy practices of external platforms beyond our reasonable control."
  },
  {
    number: "8",
    title: "Data Storage and Security",
    body: "Personal information is stored securely using industry-standard practices. We take the following measures to protect your information:",
    points: [
      "Access to personal data is restricted to authorised personnel only.",
      "Systems that store personal information use encryption and access controls.",
      "We use reputable cloud infrastructure providers with established security certifications.",
      "We regularly review our security practices to address emerging risks."
    ],
    footer: "While we take all reasonable precautions, no system is entirely fail-safe. In the unlikely event of a data breach that affects your personal information, we will notify affected parties in accordance with POPIA requirements."
  },
  {
    number: "9",
    title: "Data Retention",
    body: "We retain personal information only for as long as is necessary for the purpose for which it was collected, or as required by law.",
    points: [
      "Enquiry and quote data: retained for up to 2 years to support follow-up and reference.",
      "Active client data: retained for the duration of the service agreement.",
      "Financial and invoicing records: retained for a minimum of 5 years in compliance with South African tax law.",
      "Newsletter subscriber data: retained until you unsubscribe.",
      "Analytics data: retained in anonymised, aggregated form."
    ],
    footer: "Once information is no longer required, it is securely deleted or anonymised."
  },
  {
    number: "10",
    title: "Sharing of Information",
    body: "We do not share your personal information with third parties except in the following circumstances:",
    points: [
      "With service providers who assist in delivering our services, under strict data processing arrangements.",
      "Where required by law, regulation, or court order.",
      "In the event of a business transfer or acquisition, where client data may form part of the transferred assets — you will be notified in advance.",
      "With your explicit consent for a specific purpose."
    ]
  },
  {
    number: "11",
    title: "Cross-Border Data Transfers",
    body: "Some third-party services we use may store or process data in countries outside of South Africa. Where this occurs, we take steps to ensure that appropriate safeguards are in place, consistent with POPIA's requirements for cross-border transfers of personal information.",
    footer: "This includes engaging only with providers that maintain internationally recognised data protection standards such as GDPR compliance or equivalent frameworks."
  },
  {
    number: "12",
    title: "Your Rights",
    body: "Under POPIA, you have the following rights regarding your personal information:",
    points: [
      "The right to know what personal information we hold about you.",
      "The right to request correction of inaccurate or incomplete information.",
      "The right to request deletion of personal information we no longer have grounds to retain.",
      "The right to object to the processing of your personal information.",
      "The right to withdraw consent where processing is based on consent.",
      "The right to lodge a complaint with the Information Regulator of South Africa."
    ],
    footer: "To exercise any of these rights, contact us at bradley@binarybaker.co.za with sufficient detail to verify your identity and process your request. We will respond within a reasonable timeframe."
  },
  {
    number: "13",
    title: "Children's Privacy",
    body: "Our website and services are not directed at children under the age of 18. We do not knowingly collect personal information from minors. If you believe we have inadvertently collected information from a minor, please contact us immediately and we will take steps to remove it."
  },
  {
    number: "14",
    title: "Changes to This Policy",
    body: "We may update this Privacy Policy from time to time to reflect changes in our practices, services, or legal obligations. When we make material changes, we will update the date at the bottom of this page.",
    footer: "Continued use of our website or services after changes have been published constitutes acceptance of the updated policy. We encourage you to review this page periodically."
  }
];

export default function PrivacyPolicy() {
  const page = getSeoRoute("privacyPolicy");
  useSeoPage("privacyPolicy");

  return (
    <MarketingLayout>
      <div className="legal-page-white">

        <HeroSplitSection
          breadcrumbs={page.breadcrumbs}
          eyebrow="Policy"
          title="Privacy Policy"
          description="This page explains what information Binary Baker collects, how it is used, and how to request updates to your data."
          quickSummary={page.quickSummary}
          panel={{
            eyebrow: "Policy Scope",
            title: "Clear and practical data handling guidance.",
            body: "Our policy is written for readability while preserving legal clarity for enquiries and project communications.",
            points: ["Contact form data", "Use limitations", "Access and correction rights"]
          }}
        />

        <nav className="legal-contents" aria-label="On this page"><p>On this page</p>{policySections.map((section, index) => <a key={section.title} href={`#legal-section-${index}`}>{section.title}</a>)}</nav>
        <section className="reveal py-14 sm:py-16">
          <div className={`${surfaceCardClass} p-6 sm:p-8`}>
            <p className={sectionEyebrowLightClass}>Policy Details</p>
            <h2 className={sectionHeadingClass}>How privacy is managed at Binary Baker</h2>
            <div className="mt-6 grid gap-4">
              {policySections.map((section, index) => (
                <article id={`legal-section-${index}`} key={section.title} className={`${surfaceHoverClass} p-5`}>
                  <h3 className={sectionSubheadingClass}>{section.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">{section.body}</p>
                  {section.points && <ul className="legal-points">{section.points.map(point => <li key={point}>{point}</li>)}</ul>}
                  {section.footer && <p className="mt-4 text-sm">{section.footer}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="reveal py-12 sm:py-14">
          <div className={`${surfaceCardClass} p-6 sm:p-8`}>
            <p className={sectionEyebrowLightClass}>Privacy Contact</p>
            <h2 className={sectionHeadingClass}>Requests and updates</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">
              For privacy-related requests, email
              {" "}
              <a className="font-semibold text-deep-blue underline" href="mailto:bradley@binarybaker.co.za">
                bradley@binarybaker.co.za
              </a>
              {" "}
              with enough detail for verification and response.
            </p>
          </div>
        </section>

        <RelatedPages pageId="privacyPolicy" />
      </div>
    </MarketingLayout>
  );
}
