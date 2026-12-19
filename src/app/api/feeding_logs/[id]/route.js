import { createItemHandlers } from "@/lib/api-server";

const handlers = createItemHandlers("feeding_logs", {
  allowPut: false,
  allowDelete: false,
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
