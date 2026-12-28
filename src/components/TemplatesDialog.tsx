// @ts-nocheck
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import TemplateGallery from "@/components/TemplateGallery";

export default function TemplatesDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-6">
        <div className="flex flex-col gap-1 pr-6">
          <DialogTitle className="display text-[22px]">Templates</DialogTitle>
          <p className="text-sm text-muted-foreground">Pick one. Your text stays as it is, and you can change every part of the design afterwards.</p>
        </div>
        <div className="mt-4 max-h-[65vh] overflow-y-auto pr-1">
          <TemplateGallery columns={3} onSelect={() => onOpenChange(false)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
