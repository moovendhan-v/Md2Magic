import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { AboutPage } from "./about-page";

const aboutLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About md2slides",
  url: new URL("/about", process.env.NEXT_PUBLIC_SITE_URL || BRAND.url).toString(),
  mainEntity: {
    "@type": "Person",
    "@id": "https://profile.cybertechmind.com/#person",
    name: "Moovendhan V",
    alternateName: ["Moovendhan", "CyberTechMind", "moovendhan-v"],
    url: "https://profile.cybertechmind.com/",
    image: "https://profile.cybertechmind.com/images/hero.webp",
    jobTitle: "AWS Cloud & Backend Engineer",
    description: "Moovendhan V (CyberTechMind) is an AWS Cloud & Backend Engineer in Puducherry, India, who builds cloud infrastructure, APIs and developer tools.",
    address: { "@type": "PostalAddress", addressLocality: "Puducherry", addressCountry: "IN" },
    homeLocation: { "@type": "Place", name: "Puducherry, India" },
    worksFor: { "@type": "Organization", name: "MeyiCloud" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Pondicherry University" },
    hasCredential: [
      { "@type": "EducationalOccupationalCredential", name: "AWS Certified DevOps Engineer – Professional", credentialCategory: "certification", recognizedBy: { "@type": "Organization", name: "Amazon Web Services" } },
      { "@type": "EducationalOccupationalCredential", name: "AWS Certified Solutions Architect – Associate", credentialCategory: "certification", recognizedBy: { "@type": "Organization", name: "Amazon Web Services" } },
    ],
    sameAs: ["https://github.com/moovendhan-v", "https://www.linkedin.com/in/moovendhanv", "https://www.youtube.com/@CyberTechMind", "https://www.cybertechmind.com/"],
  },
};

export const metadata: Metadata = {
  title: { absolute: "About md2slides and who makes it: Moovendhan V" },
  description: "md2slides is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutLd).replace(/</g, "\\u003c") }} />
      <AboutPage />
    </>
  );
}
