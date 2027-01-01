/**
 * Reads the snapshots of Home Assistant's tests: Python values as `syrupy` writes them, such as
 * `dict({'a': <Platform.SENSOR: 'sensor'>})`. Whatever has no counterpart in JSON becomes its text.
 */
export type Value = null | boolean | number | string | Value[] | { [key: string]: Value };

/** A value with the name of its class, such as `StateSnapshot`. */
export interface Named {
  type: string;
  value: Value;
}

const ESCAPES: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0" };
const CLOSING: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
const WORDS: Record<string, Value> = { None: null, True: true, False: false };

class Reader {
  private at = 0;
  private readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  named(): Named {
    this.skip();
    const type = this.match(/[A-Za-z_][\w.]*/y) ?? "";
    return { type, value: type in WORDS ? WORDS[type]! : this.afterName(type) };
  }

  private value(): Value {
    this.skip();
    const char = this.text[this.at]!;
    if (char === "'" || char === '"') return this.strings();
    if (char === "<") return this.angle();
    if (char === "[" || char === "(") return this.items(char);
    if (char === "{") return this.braces();
    const number = this.match(/[-+]?(\d[\d_]*\.?\d*([eE][-+]?\d+)?|inf\b|nan\b)/y);
    if (number !== undefined) {
      const parsed = Number(number.replaceAll("_", ""));
      return Number.isFinite(parsed) ? parsed : number;
    }
    const isBytes = /b['"]/y;
    isBytes.lastIndex = this.at;
    if (isBytes.test(this.text)) {
      this.at++;
      return this.strings();
    }
    const word = this.match(/[A-Za-z_][\w.]*/y);
    if (word === undefined) throw new Error(`Unexpected ${char} at ${this.at}`);
    return word in WORDS ? WORDS[word]! : this.afterName(word);
  }

  /** `dict({…})`, `list([…])`, `datetime.datetime(2026, 1, 1)` or a bare name. */
  private afterName(name: string): Value {
    if (this.text[this.at] !== "(") return name;
    const start = this.at;
    this.at++;
    this.skip();
    if (this.text[this.at] === ")") {
      this.at++;
      return name.toLowerCase().includes("dict") ? {} : [];
    }
    if (/^(dict|list|tuple|set|frozenset|ReadOnlyDict|\w+Snapshot)$/.test(name)) {
      const values: Value[] = [];
      while (this.at < this.text.length && this.text[this.at] !== ")") {
        values.push(this.value());
        this.skip();
        if (this.text[this.at] === ",") this.at++;
        this.skip();
      }
      this.at++;
      // `list([…])` holds one list, `tuple(1, 2)` its values.
      return values.length === 1 ? values[0]! : values;
    }
    // The arguments of any other class can look like anything; only its end matters.
    this.at = start;
    this.skipBrackets();
    return `${name}${this.text.slice(start, this.at)}`;
  }

  private items(open: string): Value[] {
    const list: Value[] = [];
    this.at++;
    for (;;) {
      this.skip();
      if (this.text[this.at] === CLOSING[open]) break;
      list.push(this.value());
      this.skip();
      if (this.text[this.at] === ",") this.at++;
    }
    this.at++;
    return list;
  }

  /** A dictionary, or a set, which has no values. */
  private braces(): Value {
    const object: { [key: string]: Value } = {};
    const list: Value[] = [];
    this.at++;
    for (;;) {
      this.skip();
      if (this.text[this.at] === "}") break;
      const key = this.value();
      this.skip();
      if (this.text[this.at] === ":") {
        this.at++;
        object[typeof key === "string" ? key : JSON.stringify(key)] = this.value();
      } else list.push(key);
      this.skip();
      if (this.text[this.at] === ",") this.at++;
    }
    this.at++;
    return list.length > 0 ? list : object;
  }

  /** `<Platform.SENSOR: 'sensor'>` is its value, `<ANY>` its text. */
  private angle(): Value {
    const start = this.at;
    const head = this.match(/<[\w.|]+: /y);
    if (head) {
      const isFlag = /[-+]?\d+>/y;
      isFlag.lastIndex = this.at;
      const char = this.text[this.at]!;
      if (char === "'" || char === '"' || isFlag.test(this.text)) {
        const value = this.value();
        if (this.text[this.at] === ">") {
          this.at++;
          return value;
        }
      }
    }
    this.at = start;
    let depth = 0;
    do {
      const char = this.text[this.at++];
      if (char === undefined) throw new Error("Unclosed <");
      if (char === "<") depth++;
      if (char === ">") depth--;
    } while (depth > 0);
    return this.text.slice(start, this.at);
  }

  /** Strings that follow each other are one. */
  private strings(): string {
    let result = "";
    while (this.text[this.at] === "'" || this.text[this.at] === '"') {
      result += this.string();
      this.skip();
    }
    return result;
  }

  private string(): string {
    const quote = this.text[this.at]!;
    const isTriple = this.text.startsWith(quote.repeat(3), this.at);
    const end = isTriple ? quote.repeat(3) : quote;
    this.at += end.length;
    let result = "";
    while (!this.text.startsWith(end, this.at)) {
      const char = this.text[this.at++];
      if (char === undefined) throw new Error("Unclosed string");
      result += char === "\\" ? this.escape() : char;
    }
    this.at += end.length;
    return result;
  }

  private escape(): string {
    const char = this.text[this.at++]!;
    const digits = { x: 2, u: 4, U: 8 }[char];
    if (digits === undefined) return ESCAPES[char] ?? char;
    const code = parseInt(this.text.slice(this.at, this.at + digits), 16);
    this.at += digits;
    return String.fromCodePoint(code);
  }

  private skipBrackets(): void {
    let depth = 0;
    do {
      const char = this.text[this.at]!;
      if (char === undefined) throw new Error("Unclosed bracket");
      if (char === "'" || char === '"') {
        this.string();
        continue;
      }
      if (char in CLOSING) depth++;
      if (Object.values(CLOSING).includes(char)) depth--;
      this.at++;
    } while (depth > 0);
  }

  private skip(): void {
    this.match(/\s+/y);
  }

  private match(pattern: RegExp): string | undefined {
    pattern.lastIndex = this.at;
    const found = pattern.exec(this.text)?.[0];
    if (found !== undefined) this.at += found.length;
    return found;
  }
}

export const readPython = (text: string): Named => new Reader(text).named();

export interface Block {
  name: string;
  text: string;
}

/** The blocks of an `.ambr` file. */
export function blocksOf(file: string): Block[] {
  return file
    .split(/^# name: /m)
    .slice(1)
    .map((part) => {
      const end = part.indexOf("\n");
      const text = part.slice(end + 1);
      const close = text.search(/^# ---$/m);
      return { name: part.slice(0, end), text: close < 0 ? text : text.slice(0, close) };
    });
}
