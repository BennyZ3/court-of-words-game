// The Cloudflare entry: pages come from the built site, shared courts from one Durable Object.
import { DurableObject } from "cloudflare:workers";
import site from "../.output/server/index.mjs";
import { CourtHub } from "../src/lib/court/cloud.server";

export class Courts extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.hub = new CourtHub(ctx.storage);
    ctx.blockConcurrencyWhile(() => this.hub.restore());
  }
  fetch(request) {
    return this.hub.connect(request);
  }
}
export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/api/court")
      return env.COURTS.get(env.COURTS.idFromName("courts")).fetch(request);
    return site.fetch(request, env, ctx);
  },
};
