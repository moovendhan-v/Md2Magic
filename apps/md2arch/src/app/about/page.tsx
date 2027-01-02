import type { Metadata } from "next";
import { About } from "@/features/front/about";
import { Frame } from "@/features/front/front";

const aboutLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About md2arch",
  url: "https://md2arch.cybertechmind.com/about",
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

const title = "About md2arch and who makes it: Moovendhan V";
const description = "md2arch is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", siteName: "md2arch", type: "website", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return (
    <Frame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutLd).replace(/</g, "\\u003c") }} />
      <About />
    </Frame>
  );
}
