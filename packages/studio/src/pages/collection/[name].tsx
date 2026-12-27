import { CollectionView } from "@/components/collection/view";
import type { PageProps } from "waku/router";

export default function Page({ params }: PageProps<"/collection/[name]">) {
  return <CollectionView collectionId={params.name} />;
}

export function getConfig() {
  return {
    render: "dynamic",
  };
}
