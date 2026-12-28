import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppSwitcher } from "@/components/app-switcher";
import { Logo } from "@/components/brand";
import { FileView } from "@/components/file-view";
import { Finder } from "@/components/finder";
import { ShareButton } from "@/components/share";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/user-menu";
import { meQuery } from "@/lib/api";

/** A file of a repository. */
export function FilePage() {
  const { user } = useSuspenseQuery(meQuery).data;
  const { repo, file, version, lang } = useSearch({ from: "/file" });
  const navigate = useNavigate();
  if (!user) return null;
  const header = (
    <header className="flex h-14 shrink-0 items-center gap-1.5 border-b px-3">
      <AppSwitcher />
      <Logo short />
      <span className="mx-2 h-5 w-px shrink-0 bg-border max-sm:mx-1" aria-hidden />
      <Button variant="ghost" size="sm" asChild className="min-w-0 shrink text-muted-foreground"><Link to="/dashboard" search={{ repo }}><ArrowLeft /> <span className="truncate">{repo.split("/")[1]}</span></Link></Button>
      <span className="flex-1" />
      <Finder user={user.login} repo={repo} />
      <ThemeToggle />
      <UserMenu user={user} />
    </header>
  );
  return <FileView repo={repo} file={file} version={version} lang={lang} header={header}
    onVersion={(id) => void navigate({ to: "/file", search: { repo, file, version: id, lang }, resetScroll: false })}
    onLanguage={(to, other) => void navigate({ to: "/file", search: { repo, file: to, lang: other }, resetScroll: false })}
    actions={(about) => <ShareButton repo={repo} {...about} />} />;
}
