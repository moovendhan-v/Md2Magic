"use client";

import { NodeIcon } from "@/components/diagram/node-icon";

const NAMES = ["aws-lambda", "azure-functions", "gcp-cloud-run", "k8s-pod", "postgres", "aws-s3", "docker", "gcp-bigquery", "aws-dynamodb", "k8s-ingress", "redis", "azure-aks", "terraform", "aws-sqs", "cloudflare", "stripe", "gcp-gke", "aws-eks"];

export default function Icons() {
  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3">
      {NAMES.map((n) => <span key={n} title={n} className="grid aspect-square place-items-center rounded-lg bg-white"><svg viewBox="0 0 24 24" className="size-3/5"><NodeIcon name={n} x={0} y={0} size={24} color="#14213d" /></svg></span>)}
    </div>
  );
}
