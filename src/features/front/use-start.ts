import { useRouter } from "next/navigation";
import { useDocuments } from "@/stores/documents";
import { useUi } from "@/stores/ui";

/** Takes a diagram from this page into the app, next to what is already there. */
export function useStart() {
  const router = useRouter();
  return async (name: string, source: string) => {
    await Promise.all([useDocuments.persist.rehydrate(), useUi.persist.rehydrate()]);
    useDocuments.getState().add({ name, source });
    useUi.getState().set({ welcomed: true });
    router.push("/app");
  };
}
