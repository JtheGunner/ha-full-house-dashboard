import { vi } from "vitest";

/** A picture that is decoded when the test says so. */
export class FakeImage {
  src = "";
  naturalWidth = 0;
  naturalHeight = 0;
  private settle: { resolve: () => void; reject: (error: Error) => void } | undefined;
  private readonly done = new Promise<void>((resolve, reject) => {
    this.settle = { resolve, reject };
  });

  decode = (): Promise<void> => this.done;

  finish(width = 1600, height = 900): void {
    Object.assign(this, { naturalWidth: width, naturalHeight: height });
    this.settle?.resolve();
  }

  fail(): void {
    this.settle?.reject(new Error("The source image cannot be decoded."));
  }
}

/** Every `new Image()` of the code, in the order it was made. */
export class FakeImages {
  readonly all: FakeImage[] = [];

  install(): void {
    this.all.length = 0;
    const { all } = this;
    vi.stubGlobal(
      "Image",
      class extends FakeImage {
        constructor() {
          super();
          all.push(this);
        }
      },
    );
  }

  last(): FakeImage {
    return this.all.at(-1)!;
  }
}
