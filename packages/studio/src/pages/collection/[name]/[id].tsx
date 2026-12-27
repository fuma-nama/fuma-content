import { requireDocument } from "@/lib/config";
import { studioHook } from "@/lib/content/index";
import { Fragment } from "react";
import type { PageProps } from "waku/router";
import { CollectionViewHeader } from "@/components/collection/document/view";
import { requestNotFound } from "waku/router/server";

export default async function Page({ params }: PageProps<"/collection/[name]/[id]">) {
  const { id, name } = params;
  const result = await requireDocument(name, id).catch(() => null);
  if (!result) {
    // it doesn't interrupt rendering, we have to return explicitly
    requestNotFound();
    return null;
  }

  const { collection, document } = result;

  return (
    <>
      <CollectionViewHeader collectionId={name} documentId={id} />
      <Fragment key={id}>
        {await collection.pluginHook(studioHook).pages?.edit?.({ document, collection })}
      </Fragment>
    </>
  );
}

export function getConfig() {
  return {
    render: "dynamic",
  };
}
