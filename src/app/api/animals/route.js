import { createCollectionHandlers } from "@/lib/api-server";

const handlers = createCollectionHandlers("animals", {
  orderBy: "created_at",
  ascending: false,
});

export const GET = handlers.GET;
export const POST = handlers.POST;
