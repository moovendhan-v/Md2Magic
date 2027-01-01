import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { AppSwitcher } from "@/components/app-switcher";
import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { meQuery } from "@/lib/api";

/* Who makes the Md2Magic apps, and the blog. All apps have the same page at /about. */

const BLOG = "https://www.cybertechmind.com/";
const PROFILE = "https://profile.cybertechmind.com/";
const POSTS = [
  ["My production-ready TypeScript stack", "Backend", "Nov 2026", "2026/11/production-ready-typescript-full-stack-tech-stack.html"],
  ["AWS Emulator: local AWS with no account and no bill", "AWS", "Nov 2026", "2026/11/aws-emulator-is-here-local-aws-with-no.html"],
  ["What is the HTTP QUERY method?", "APIs", "Jul 2026", "2026/07/http-query-method-explained-rfc-10008.html"],
  ["Cursor vs offset pagination", "Databases", "May 2026", "2026/05/cursor-based-vs-offset-based-pagination.html"],
  ["Secure CI/CD: GitHub OIDC with AWS and Terraform", "DevOps", "Sep 2025", "2025/09/github-oidc-aws-terraform.html"],
];
const BUILT = [
  ["Md2Magic", "One Markdown file as document, slides and diagrams, kept in your GitHub.", "https://md2magic.cybertechmind.com", "bg-primary text-primary-foreground sm:col-span-2"],
  ["md2docs", "Markdown to Word and PDF.", "https://md2docs.cybertechmind.com", "bg-[#f5a81c] text-zinc-950"],
  ["md2slides", "Decks from plain text.", "https://md2slides.cybertechmind.com", "bg-[#2a5cf0] text-white"],
  ["md2arch", "Architecture diagrams from text.", "https://md2arch.cybertechmind.com", "bg-[#7443e6] text-white"],
  ["md2db", "Why every table is there.", "https://md2db.cybertechmind.com", "bg-[#047857] text-white"],
  ["md2api", "API docs that people can try.", "https://md2api.cybertechmind.com", "bg-[#0e7490] text-white"],
  ["md2video", "One Markdown file becomes a film.", "https://md2video.cybertechmind.com", "bg-[#be123c] text-white"],
  ["md2image", "One Markdown file becomes every image.", "https://md2image.cybertechmind.com", "bg-[#a21caf] text-white"],
  ["TaskFlow", "Projects, sprints, chat and docs.", "https://taskflow.cybertechmind.com", "bg-[#c2410c] text-white lg:col-span-3"],
];
const ELSEWHERE = [["GitHub", "https://github.com/moovendhan-v"], ["LinkedIn", "https://www.linkedin.com/in/moovendhanv"], ["YouTube", "https://www.youtube.com/@CyberTechMind/videos"]];

const WIDE = "mx-auto max-w-7xl px-4 sm:px-8";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const DISPLAY = "font-display font-extrabold tracking-tight text-balance";
const BUTTON = `inline-flex h-12 items-center rounded-lg px-6 text-base font-medium transition-colors ${FOCUS}`;
const LINK = `inline-flex min-h-10 items-center gap-1.5 rounded font-medium underline-offset-4 hover:underline ${FOCUS}`;

export function AboutPage() {
  const signedIn = !!useQuery(meQuery).data?.user;
  useEffect(() => {
    const before = document.title;
    document.title = "About Md2Magic and who makes it: Moovendhan V";
    return () => { document.title = before; };
  }, []);
  return (
    <>
      <header className="flex h-14 items-center gap-1.5 px-3">
        <AppSwitcher />
        <Logo />
        <Link to="/docs" className="ml-6 text-sm text-muted-foreground hover:text-foreground max-sm:hidden">Documentation</Link>
        <span className="flex-1" />
        <ThemeToggle />
        <Button variant="outline" className="h-10 px-4" asChild>{signedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}</Button>
      </header>
      <Content />
    </>
  );
}

function Content() {
  return (
    <main className="pb-20 sm:pb-28">
      <section className={`${WIDE} grid gap-6 pt-10 pb-10 sm:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12 lg:pb-14`}>
        <h1 className={`${DISPLAY} text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[1.03]`}>Built by Moovendhan V</h1>
        <div>
          <p className="text-lg leading-relaxed text-muted-foreground">I build cloud infrastructure, APIs and developer tools. On my blog, CyberTechMind, I explain AWS, security and backend development in plain words.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={BLOG} className={`${BUTTON} bg-primary text-primary-foreground hover:bg-primary/85`}>Read the blog</a>
            <a href={PROFILE} className={`${BUTTON} border hover:bg-muted`}>See my profile</a>
          </div>
        </div>
      </section>

      <div className={WIDE}>
        <a href={PROFILE} className={`block overflow-hidden rounded-2xl border bg-white ${FOCUS}`}>
          <img src="/about-banner.webp" width={1584} height={396} alt="Moovendhan V. AWS Cloud: developer, DevOps, security and system design. www.cybertechmind.com" className="h-auto w-full" />
        </a>
      </div>

      <section className={`${WIDE} grid gap-8 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12`}>
        <div>
          <h2 className={`${DISPLAY} text-3xl sm:text-4xl`}>From the blog</h2>
          <a href={BLOG} className={`${LINK} mt-3`}>All posts <ArrowUpRight className="h-4 w-4" aria-hidden /></a>
        </div>
        <ul className="divide-y divide-border border-y">
          {POSTS.map(([title, topic, when, path]) => (
            <li key={path}>
              <a href={BLOG + path} className={`group grid gap-1 rounded py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6 ${FOCUS}`}>
                <span className="text-lg font-medium underline-offset-4 group-hover:underline">{title}</span>
                <span className="text-sm text-muted-foreground">{topic}, {when}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${WIDE} pt-20 sm:pt-28`}>
        <h2 className={`${DISPLAY} text-3xl sm:text-5xl`}>What I have built</h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BUILT.map(([name, text, href, look]) => (
            <li key={name} className={`rounded-2xl ${look}`}>
              <a href={href} className={`flex h-full min-h-44 flex-col justify-between gap-6 rounded-2xl p-6 ${FOCUS}`}>
                <span className="flex items-start justify-between gap-3"><span className="font-display text-2xl font-extrabold tracking-tight">{name}</span><ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden /></span>
                <span className="leading-snug">{text}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-1 text-muted-foreground">You can also find me on {ELSEWHERE.map(([name, href]) => <a key={name} href={href} className={`${LINK} text-foreground`}>{name}</a>)}</p>
      </section>
    </main>
  );
}
