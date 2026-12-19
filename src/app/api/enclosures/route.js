import { createCollectionHandlers } from "@/lib/api-server";

const handlers = createCollectionHandlers("enclosures", {
  orderBy: "name",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
