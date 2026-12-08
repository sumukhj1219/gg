import { paintMeadowPatch } from "./meadow-patch";
import type { PatchPaintReply, PatchPaintRequest } from "./patch-painter";
import type { Ctx } from "./types";

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<PatchPaintRequest>) => void) | null;
  postMessage(message: PatchPaintReply, transfer: Transferable[]): void;
};

scope.onmessage = ({ data: { id, spec, ratio } }) => {
  const canvas = new OffscreenCanvas(Math.ceil(spec.width * ratio), Math.ceil(spec.height * ratio));
  // The painters only use the 2D API surface both contexts share.
  const ctx = canvas.getContext("2d") as unknown as Ctx;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  paintMeadowPatch(ctx, spec, ratio);
  const bitmap = canvas.transferToImageBitmap();
  scope.postMessage({ id, bitmap }, [bitmap]);
};
