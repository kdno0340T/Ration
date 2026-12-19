import { createCollectionHandlers } from "@/lib/api-server";

const handlers = createCollectionHandlers("recipes", {
  orderBy: "name",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
