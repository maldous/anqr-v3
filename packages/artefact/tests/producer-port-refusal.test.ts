import assert from "node:assert/strict";
import test from "node:test";

import { createArtefactProducer } from "../src/application/produce-artefact.ts";

for (const phase of ["surface", "fill", "fillRect", "pixels", "clock"] as const) {
  test(`producer returns a production refusal when the ${phase} port fails`, async () => {
    const fail = (stage: typeof phase): void => {
      if (phase === stage) {
        if (phase === "clock") throw "clock unavailable";
        throw new Error(`${phase} unavailable`);
      }
    };
    const producer = createArtefactProducer({
      containerFor: () => assert.fail("producing a frame must not select an export container"),
      surfaceFor: (width, height) => {
        fail("surface");
        return {
          width,
          height,
          fill: () => fail("fill"),
          fillRect: () => fail("fillRect"),
          pixels: () => {
            fail("pixels");
            return new Uint8Array(width * height * 4);
          },
        };
      },
      clock: {
        nowMs: () => {
          fail("clock");
          return 123;
        },
      },
    });

    assert.deepEqual(
      await producer.produce({ payload: "Synthetic café test", outputFormat: "png", errorCorrectionLevel: "M" }),
      { ok: false, refusal: { kind: "production-failed", detail: `${phase} unavailable` } },
    );
  });
}
