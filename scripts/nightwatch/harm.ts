import ts from "typescript";
import { parse } from "./tests-in-source.ts";

/**
 * Places in a change that a person has to read, because code could do harm there: it sends something,
 * reaches for the sign-in, waits for a later day, or hides what it does. Their absence proves nothing,
 * for there are always other ways to write the same.
 */
const WATCHED: [string, string[]][] = [
  [
    "may send or load something",
    [
      ...["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "WebTransport", "sendBeacon"],
      ...["RTCPeerConnection", "Image", "Worker", "SharedWorker", "serviceWorker", "postMessage"],
      ...["importScripts", "BroadcastChannel", "fetchWithAuth", "callApi", "callWS", "callService"],
      ...["sendMessage", "sendMessagePromise", "subscribeMessage", "setAttribute"],
    ],
  ],
  [
    "reaches for the sign-in or the storage",
    [
      ...["localStorage", "sessionStorage", "indexedDB", "caches", "cookie", "credentials"],
      ...["hassTokens", "auth", "accessToken", "access_token", "refreshToken", "refresh_token"],
    ],
  ],
  [
    "does something later or at a certain time",
    [
      ...["setTimeout", "setInterval", "setImmediate", "requestIdleCallback"],
      ...["requestAnimationFrame", "Date", "Temporal"],
    ],
  ],
  [
    "can hide what it does",
    [
      ...["eval", "Function", "constructor", "Reflect", "Proxy", "atob", "unescape"],
      ...["fromCharCode", "fromCodePoint", "decodeURIComponent", "globalThis", "window", "self"],
      ...["top", "parent", "frames", "opener", "defaultView"],
    ],
  ],
  [
    "changes the page or its address",
    [
      ...["location", "innerHTML", "outerHTML", "insertAdjacentHTML", "unsafeHTML", "unsafeSVG"],
      ...["unsafeStatic", "srcdoc", "open"],
    ],
  ],
  ["reaches for the computer it runs on", ["process", "require", "child_process"]],
];
const MEANING = new Map(WATCHED.flatMap(([what, names]) => names.map((name) => [name, what])));
/** Usual names of a property, which say something only when they stand alone. */
const ONLY_ALONE = new Set(["top", "parent", "self", "frames", "open", "Image", "process"]);
/** What can be asked for by a name that is only known when it runs. */
const ROOTS = new Set(["hass", "document", "navigator", "history"]);
const LOADING = new Set(["src", "href", "action", "formAction", "data"]);
const ADDRESS = /\b(https?|wss?|data|blob|javascript):|^\s*\/\/\w|url\(/i;
const LOADING_TAG = /<(script|iframe|object|embed|form|img|link|base|meta)\b|\b(src|href)=/i;
const SHOWN = 160;

export interface Place {
  line: number;
  what: string;
  code: string;
}

const isText = (node: ts.Node): node is ts.LiteralLikeNode =>
  ts.isStringLiteralLike(node) ||
  ts.isTemplateHead(node) ||
  ts.isTemplateMiddle(node) ||
  ts.isTemplateTail(node);

/** Whether a name is put together, as in `["fe" + "tch"]`. */
const isPutTogether = (node: ts.Expression): boolean =>
  ts.isTemplateExpression(node) ||
  ts.isCallExpression(node) ||
  (ts.isBinaryExpression(node) &&
    [node.left, node.right].some((one) => isText(one) || isPutTogether(one)));

function declaredIn(file: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  const visit = (node: ts.Node): void => {
    const isDeclaration =
      ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isFunctionDeclaration(node);
    if (isDeclaration && node.name && ts.isIdentifier(node.name)) names.add(node.name.text);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return names;
}

function meaningOfName(node: ts.Identifier, declared: Set<string>): string | undefined {
  const { parent, text } = node;
  const isProperty = ts.isPropertyAccessExpression(parent) && parent.name === node;
  const isKey =
    (ts.isPropertyAssignment(parent) ||
      ts.isPropertySignature(parent) ||
      ts.isPropertyDeclaration(parent) ||
      ts.isMethodDeclaration(parent) ||
      ts.isMethodSignature(parent)) &&
    parent.name === node;
  if (isKey || ts.isTypeReferenceNode(parent)) return undefined;
  if (ONLY_ALONE.has(text) && (isProperty || declared.has(text))) return undefined;
  const isSet = (one: ts.Node): boolean =>
    ts.isBinaryExpression(one.parent) &&
    one.parent.left === one &&
    one.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
  if (isProperty && LOADING.has(text) && isSet(parent)) return "may send or load something";
  return MEANING.get(text);
}

function meaningOf(node: ts.Node, declared: Set<string>): string | undefined {
  if (ts.isIdentifier(node)) return meaningOfName(node, declared);
  if (node.kind === ts.SyntaxKind.ImportKeyword && ts.isCallExpression(node.parent))
    return "loads code when it runs";
  if (ts.isElementAccessExpression(node)) {
    const { expression, argumentExpression: name } = node;
    const root = ts.isIdentifier(expression) && ROOTS.has(expression.text);
    return isPutTogether(name) || (root && !isText(name)) ? "can hide what it does" : undefined;
  }
  if (!isText(node)) return undefined;
  const isModule = ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent);
  if (isModule) return node.text.startsWith(".") ? undefined : "uses another package";
  if (ADDRESS.test(node.text) || LOADING_TAG.test(node.text)) return "may send or load something";
  return MEANING.get(node.text);
}

/** The whole expression around a name, so that it also counts when something else in it changed. */
function around(node: ts.Node): ts.Node {
  let whole = node;
  while (
    !ts.isSourceFile(whole.parent) &&
    !ts.isBlock(whole.parent) &&
    !ts.isStatement(whole) &&
    !ts.isFunctionLike(whole.parent) &&
    !ts.isClassElement(whole)
  )
    whole = whole.parent;
  // What a condition or a loop holds besides is looked at on its own.
  return ts.isIfStatement(whole) || ts.isIterationStatement(whole, false) ? node.parent : whole;
}

function placesIn(path: string, source: string): (Place & { key: string })[] {
  const file = parse(path, source);
  const declared = declaredIn(file);
  const places: (Place & { key: string })[] = [];
  const visit = (node: ts.Node): void => {
    const what = meaningOf(node, declared);
    if (what) {
      const key = around(node).getText().replace(/\s+/g, " ");
      const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      places.push({ line, what, key, code: key.slice(0, SHOWN) });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return places;
}

/** The places that were not there before in just this way, each line once. */
export function newPlaces(path: string, before: string, after: string): Place[] {
  const known = placesIn(path, before).map(({ what, key }) => `${what} ${key}`);
  const lines = new Map<number, Place>();
  for (const { key, ...place } of placesIn(path, after)) {
    const index = known.indexOf(`${place.what} ${key}`);
    if (index >= 0) known.splice(index, 1);
    else if (!lines.has(place.line)) lines.set(place.line, place);
  }
  return [...lines.values()];
}
