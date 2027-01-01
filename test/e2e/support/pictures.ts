import type { Page } from "@playwright/test";
import type { HomeAssistantClient } from "./client";

interface UploadedImage {
  id: string;
}

/** Draws a picture with edges and colours everywhere, so that a shift by one pixel shows. */
export async function drawPicture(page: Page, width: number, height: number): Promise<Buffer> {
  const bytes = await page.evaluate(
    async ([width, height]) => {
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d")!;
      const ground = context.createLinearGradient(0, 0, width, height);
      ground.addColorStop(0, "#1d5c8a");
      ground.addColorStop(0.5, "#e8b04a");
      ground.addColorStop(1, "#7a2f5a");
      context.fillStyle = ground;
      context.fillRect(0, 0, width, height);
      const size = Math.min(width, height);
      for (const [index, color] of ["#ffffff", "#000000", "#57c785"].entries()) {
        context.fillStyle = color;
        context.beginPath();
        context.arc((width * (index + 1)) / 4, (height * (index + 1)) / 8, size / 6, 0, 7);
        context.fill();
      }
      const blob = await canvas.convertToBlob();
      return [...new Uint8Array(await blob.arrayBuffer())];
    },
    [width, height] as const,
  );
  return Buffer.from(bytes);
}

/** Gives the picture to Home Assistant, as its own field does, and returns the id for `image`. */
export async function uploadPicture(picture: Buffer): Promise<string> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  const body = new FormData();
  body.append("file", new Blob([new Uint8Array(picture)], { type: "image/png" }), "drawn.png");
  const response = await fetch(`${url}/api/image/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!response.ok) throw new Error(`The upload failed: ${response.status}`);
  const { id } = (await response.json()) as UploadedImage;
  return `media-source://image_upload/${id}`;
}

/** Removes every uploaded picture; the temporary Home Assistant has none but those of the tests. */
export async function removePictures(client: HomeAssistantClient): Promise<void> {
  for (const { id } of await client.call<UploadedImage[]>("image/list"))
    await client.call("image/delete", { image_id: id });
}
