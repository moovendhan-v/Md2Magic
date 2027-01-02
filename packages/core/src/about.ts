import { fileURLToPath } from "node:url";
import type { Page } from "./found-plugin.ts";

/** Who makes the apps. Each website points to this one person, so that searches for the name find them all. */
export const PERSON = {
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
};
/** The page at /about, for the app with this name. */
export const aboutPage = (name: string): Page => ({
  path: "/about",
  from: [fileURLToPath(import.meta.url)],
  title: `About ${name} and who makes it: Moovendhan V`,
  description: `${name} is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.`,
  text: `# Built by Moovendhan V

[Moovendhan V](https://profile.cybertechmind.com/about) is an AWS Cloud and Backend Engineer in Puducherry, India, also known as CyberTechMind. ${name} is one of the apps that Moovendhan makes. They are free and open source.

- [Profile](https://profile.cybertechmind.com/about)
- [CyberTechMind, the blog](https://www.cybertechmind.com/)
- [GitHub](https://github.com/moovendhan-v)
- [LinkedIn](https://www.linkedin.com/in/moovendhanv)
- [YouTube](https://www.youtube.com/@CyberTechMind)
- [Md2Magic, all the apps](https://md2magic.cybertechmind.com/)`,
  data: { "@type": "AboutPage", name: `About ${name}`, mainEntity: PERSON },
});
