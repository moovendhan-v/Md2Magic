import type { ShareList, SharedFile } from "./shared-file.js";

/** Where shared files and the lists of them are kept. */
export class SharesService {
  constructor(
    private readonly files: DurableObjectNamespace<SharedFile>,
    private readonly lists: DurableObjectNamespace<ShareList>,
  ) {}

  file(id: string) {
    return this.files.getByName(id);
  }

  /** `owner` is a person's number at GitHub. */
  list(owner: string) {
    return this.lists.getByName(owner);
  }
}
