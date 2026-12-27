import { composeGraph, isCompose } from "./compose.ts";
import { type Graph } from "./graph.ts";
import { type Block, readHcl } from "./hcl.ts";
import { isManifest, kubernetesGraph } from "./kubernetes.ts";
import { isTerraform, terraformGraph } from "./terraform.ts";
import { pageOf } from "./write.ts";
import { readYaml, Unreadable, type Values } from "./yaml.ts";

/**
 * A first diagram from files that describe a system: Docker Compose, Kubernetes and Terraform. All of it happens here,
 * and nothing is sent anywhere. Values such as passwords never get into the page, only names and kinds of connections.
 */
export interface CodeFile { name: string; text: string }
/** What became of one file: what it is, or why it could not be used. */
export interface Checked { name: string; is?: string; wrong?: string }
export interface FromCode {
  files: Checked[];
  /** The Markdown file, if there is something to draw. */
  page?: string;
}

/** Enough for hundreds of services, and still read in a moment. */
export const LARGEST = 500_000;
export const MOST_FILES = 100;
const LARGEST_ALL = 2_000_000;

type Read = { is: string; compose?: Values[]; manifests?: Values[]; blocks?: Block[] };

async function read({ name, text }: CodeFile): Promise<Read> {
  const plain = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (plain.length > LARGEST) throw new Unreadable(`This file is too large. Up to ${LARGEST / 1000} KB can be read.`);
  if (/(^|\/)\.env|\.env$|\.tfvars$|\.tfstate(\.backup)?$/i.test(name)) throw new Unreadable("Not read, because files like this one hold secrets.");
  // Many folders have a variables.tf with nothing in it.
  if (!plain.trim() && !/\.(tf|tofu)$/i.test(name)) throw new Unreadable("This file is empty.");
  if (/\.tf\.json$/i.test(name)) throw new Unreadable("Terraform as JSON cannot be read yet.");
  const terraform = /\.(tf|tofu|hcl)$/i.test(name) || (!/\.(ya?ml|json)$/i.test(name) && /^[ \t]*(resource|module|data|provider|variable|output)[ \t]+"[^"\n]*"[^\n]*\{|^[ \t]*(terraform|locals)[ \t]*\{/m.test(plain));
  if (terraform) {
    const blocks = readHcl(plain);
    if (blocks.length && !isTerraform(blocks)) throw new Unreadable("There is nothing from Terraform in it.");
    return { is: "Terraform", blocks };
  }
  const docs = await readYaml(plain);
  const compose = docs.filter(isCompose);
  const manifests = docs.filter(isManifest);
  if (compose.length) return { is: "Docker Compose", compose };
  if (manifests.length) return { is: "Kubernetes", manifests };
  if (docs.some((d) => "Resources" in d || "AWSTemplateFormatVersion" in d)) throw new Unreadable("CloudFormation cannot be read yet.");
  throw new Unreadable("This is not a Docker Compose file, a Kubernetes manifest or Terraform.");
}

export async function fromCode(files: CodeFile[]): Promise<FromCode> {
  const checked: Checked[] = [];
  const compose: Values[] = [];
  const manifests: Values[] = [];
  const blocks: Block[] = [];
  const used: string[] = [];
  let size = 0;
  for (const [i, file] of files.entries()) {
    try {
      size += file.text.length;
      if (i >= MOST_FILES) throw new Unreadable(`Only the first ${MOST_FILES} files are read.`);
      if (size > LARGEST_ALL) throw new Unreadable(`All files together are too large. Up to ${LARGEST_ALL / 1_000_000} MB can be read.`);
      const found = await read(file);
      compose.push(...(found.compose ?? []));
      manifests.push(...(found.manifests ?? []));
      blocks.push(...(found.blocks ?? []));
      used.push(file.name);
      checked.push({ name: file.name, is: found.is });
    } catch (err) {
      checked.push({ name: file.name, wrong: err instanceof Unreadable ? err.message : "This file could not be read." });
    }
  }
  const graphs: Graph[] = [];
  if (compose.length) graphs.push(composeGraph(compose));
  if (manifests.length) graphs.push(kubernetesGraph(manifests));
  if (blocks.length) graphs.push(terraformGraph(blocks));
  const drawn = graphs.filter((g) => g.boxes.length);
  return { files: checked, ...(drawn.length && { page: pageOf(drawn, used) }) };
}
