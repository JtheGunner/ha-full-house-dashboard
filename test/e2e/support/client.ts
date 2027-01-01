interface Answer {
  id?: number;
  type: string;
  success?: boolean;
  result?: unknown;
  event?: unknown;
  error?: { code: string; message: string };
}

interface Waiting {
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
}

/** Home Assistant's WebSocket API, to prepare a test and to check what really happened. */
export class HomeAssistantClient {
  private lastId = 0;
  private readonly waiting = new Map<number, Waiting>();

  private readonly listeners = new Map<number, (event: unknown) => void>();
  private readonly socket: WebSocket;

  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener("message", ({ data }) => this.receive(JSON.parse(String(data))));
    socket.addEventListener("close", () => {
      for (const { reject } of this.waiting.values())
        reject(new Error("Home Assistant closed the connection"));
      this.waiting.clear();
    });
  }

  static connect(url: string, accessToken: string): Promise<HomeAssistantClient> {
    const socket = new WebSocket(`${url.replace(/^http/, "ws")}/api/websocket`);
    return new Promise((resolve, reject) => {
      const onMessage = ({ data }: MessageEvent): void => {
        const { type } = JSON.parse(String(data)) as Answer;
        if (type === "auth_required") {
          socket.send(JSON.stringify({ type: "auth", access_token: accessToken }));
          return;
        }
        socket.removeEventListener("message", onMessage);
        if (type === "auth_ok") resolve(new HomeAssistantClient(socket));
        else reject(new Error(`Home Assistant refused the login: ${type}`));
      };
      socket.addEventListener("message", onMessage);
      socket.addEventListener("error", () => reject(new Error(`No connection to ${url}`)));
    });
  }

  call<T = unknown>(type: string, data: object = {}): Promise<T> {
    return this.send<T>(++this.lastId, type, data);
  }

  /** Hands over every event of this type of Home Assistant until the connection is closed. */
  async subscribe<T>(eventType: string, listener: (event: T) => void): Promise<void> {
    const id = ++this.lastId;
    this.listeners.set(id, listener as (event: unknown) => void);
    await this.send(id, "subscribe_events", { event_type: eventType });
  }

  private async send<T>(id: number, type: string, data: object): Promise<T> {
    const answer = new Promise<unknown>((resolve, reject) => {
      this.waiting.set(id, { resolve, reject });
    });
    this.socket.send(JSON.stringify({ ...data, id, type }));
    try {
      return (await answer) as T;
    } catch (error) {
      throw new Error(`${type} failed`, { cause: error });
    }
  }

  async stateOf(entityId: string): Promise<string | undefined> {
    const states = await this.call<{ entity_id: string; state: string }[]>("get_states");
    return states.find(({ entity_id }) => entity_id === entityId)?.state;
  }

  close(): void {
    this.socket.close();
  }

  private receive({ id = 0, type, success, result, event, error }: Answer): void {
    if (type === "event") this.listeners.get(id)?.(event);
    if (type !== "result") return;
    const waiting = this.waiting.get(id);
    this.waiting.delete(id);
    if (success) waiting?.resolve(result);
    else waiting?.reject(new Error(`${error?.message} (${error?.code})`));
  }
}
