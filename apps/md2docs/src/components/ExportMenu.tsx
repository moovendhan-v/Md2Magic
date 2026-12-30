//@ts-nocheck
/* One button for every way out of the app. */
import { useState } from "react";
import { findProblems } from "@/lib/checks";
import { waitForPreview, printDocument } from "@/lib/exportActions";
import { Menu, MenuItem, MenuLine } from "@/components/ui/menu";
import { WordIcon, PdfIcon, HtmlIcon } from "@/components/ExportIcons";
import { ChevronDown, ChevronUp, CircleAlert, CircleCheck, Copy, Github, Loader2, Printer, Share2 } from "lucide-react";

export default function ExportMenu({ onExport, busy, web, phone, onShare, onCommit, onCopy }) {
  const [found, setFound] = useState(null); // null while looking
  const look = async () => {
    setFound(null);
    try {
      await waitForPreview();
      const page = document.getElementById("md2docs-measure");
      setFound(page ? await findProblems(page) : []);
    } catch (err) {
      console.error(err);
      setFound(undefined);
    }
  };
  return (
    <Menu label="Export" onOpen={look} panel="w-[min(340px,calc(100vw-24px))] rounded-2xl p-2"
      className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:brightness-105"
      button={(open) => <>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Export{open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</>}>
      <MenuItem title="Md2Docs: Save as Word (.docx)" disabled={!!busy} icon={<WordIcon className="h-6 w-6" />} note="A real .docx that can be edited" onClick={() => onExport("docx")}>Word</MenuItem>
      <MenuItem title="Md2Docs: Save as PDF" disabled={!!busy} icon={<PdfIcon className="h-6 w-6" />} note="Looks like the page, and can be searched" onClick={() => onExport("pdf")}>PDF</MenuItem>
      <MenuItem title="Md2Docs: Save as HTML" disabled={!!busy} icon={<HtmlIcon className="h-6 w-6" />} note="One file that opens in any browser" onClick={() => onExport("html")}>HTML</MenuItem>
      {web && (
        <>
          <MenuLine />
          {phone && <MenuItem icon={<Share2 className="h-4 w-4" />} onClick={onShare}>Share a link</MenuItem>}
          {phone && onCommit && <MenuItem icon={<Github className="h-4 w-4" />} onClick={onCommit}>Commit to GitHub</MenuItem>}
          <MenuItem icon={<Printer className="h-4 w-4" />} onClick={() => printDocument()}>Print</MenuItem>
          <MenuItem icon={<Copy className="h-4 w-4" />} onClick={onCopy}>Copy with its design</MenuItem>
        </>
      )}
      <MenuLine />
      <p role="status" className="flex items-start gap-2 px-2.5 pb-1.5 pt-1 text-[13px] leading-snug text-muted-foreground">
        {found === null ? "Checking the document…" : found === undefined ? "The document could not be checked." : found.length ? (
          <><CircleAlert className="mt-px h-4 w-4 shrink-0 text-primary" /><span>{found.length === 1 ? found[0].text : `${found.length} things to look at. You see them before the export.`}</span></>
        ) : <><CircleCheck className="mt-px h-4 w-4 shrink-0 text-green-600" />Checked: links, pictures and page breaks are fine.</>}
      </p>
    </Menu>
  );
}
