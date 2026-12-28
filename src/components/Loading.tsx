/* What stands on the page until the app has started. It is part of the page's HTML, so it needs no script.
   app/layout.tsx says on <html> when the start has to be tried again, or did not work. */
import { FileText } from "lucide-react";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading md2docs" className="app-loading grid h-dvh place-items-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-6">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><FileText className="h-7 w-7" /></span>
        <span aria-hidden="true" className="h-[3px] w-28 overflow-hidden rounded-full bg-muted"><span className="app-loading-bar block h-full w-2/5 rounded-full bg-primary" /></span>
        <p className="app-loading-again text-sm text-muted-foreground">A new version is just arriving…</p>
        <p className="app-loading-failed text-sm text-muted-foreground">md2docs could not start. Check your connection, then <a href="" className="font-medium text-primary underline">load the page again</a>.</p>
      </div>
    </div>
  );
}
