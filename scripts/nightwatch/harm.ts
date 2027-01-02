import { posix } from "node:path";
import ts from "typescript";

/**
 * Points a person at the lines of a change to read first. It proves nothing: whoever reads has to read
 * the whole change. So the rule is coarse and names rather too much. A statement is named when it is not
 * there before in just this way and
 *
 * - imports something, unless it is a file of ours that was there before,
 * - reaches a member by a name that is computed or in brackets,
 * - uses a name that the file does not declare itself, so one of the browser or of Node,
 * - reaches for one of `WATCHED`, also when the file did so before,
 * - uses another member that the file did not use before, which matters least,
 * - holds an address or an element that loads something,
 * - or cannot be read.
 */
export interface Place {
  line: number;
  what: string;
  code: string;
  /** Only a member that is new to the file. */
  isMinor: boolean;
}

/** Plain values: nothing can be reached by them alone. */
const VALUES = new Set([
  ...["undefined", "NaN", "Infinity", "Math", "Number", "String", "Boolean", "Array", "Map", "Set"],
]);
/** What sends, holds the sign-in, changes the page, waits or hides: named in every changed statement. */
const WATCHED = new Set([
  ...["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "WebTransport", "sendBeacon"],
  ...["RTCPeerConnection", "Image", "Worker", "SharedWorker", "serviceWorker", "postMessage"],
  ...["importScripts", "BroadcastChannel", "fetchWithAuth", "callApi", "callWS", "callService"],
  ...["sendMessage", "sendMessagePromise", "subscribeMessage", "connection", "setAttribute"],
  ...["localStorage", "sessionStorage", "indexedDB", "caches", "cookie", "credentials"],
  ...["hassTokens", "auth", "accessToken", "access_token", "refreshToken", "refresh_token"],
  ...["setTimeout", "setInterval", "setImmediate", "requestIdleCallback", "requestAnimationFrame"],
  ...[
    "Date",
    "Temporal",
    "eval",
    "Function",
    "constructor",
    "Reflect",
    "Proxy",
    "atob",
    "unescape",
  ],
  ...["fromCharCode", "fromCodePoint", "decodeURIComponent", "globalThis", "window", "self", "top"],
  ...["parent", "frames", "opener", "defaultView", "contentWindow", "view", "location", "open"],
  ...["innerHTML", "outerHTML", "insertAdjacentHTML", "unsafeHTML", "unsafeSVG", "unsafeStatic"],
  ...["srcdoc", "src", "href", "action", "formAction", "data", "process", "require"],
  ...["child_process", "setAttributeNS", "setAttributeNode", "setHTMLUnsafe", "parseHTMLUnsafe"],
  ...["createContextualFragment", "parseFromString", "srcset", "ownerDocument", "write", "writeln"],
  ...["submit", "requestSubmit"],
]);
/** Also usual words: as a text of their own they say nothing. */
const WORDS = new Set([
  ...["top", "parent", "self", "frames", "opener", "open", "view", "Image", "process", "Date"],
  ...["data", "action", "location", "connection", "window", "require", "write", "submit"],
]);
const ADDRESS = /\b(https?|wss?|data|blob|javascript):|^\s*\/\/\w|url\(/i;
const LOADING =
  /<(script|iframe|object|embed|form|img|link|base|meta)\b|\b(src|href|srcdoc|action|formaction|innerhtml|outerhtml)=/i;
const MEMBER = "uses a member that was not used here before";
const SHOWN = 160;

/** A file on its own, with what each name in it stands for. */
function read(path: string, source: string) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === path ? file : undefined),
    getDefaultLibFileName: () => "",
    writeFile: () => undefined,
    getCurrentDirectory: () => "",
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => name === path,
    readFile: () => undefined,
  };
  const options = { noLib: true, noResolve: true, allowJs: true, types: [] };
  const program = ts.createProgram({ rootNames: [path], options, host });
  return { file, checker: program.getTypeChecker(), program };
}

/** Written after `declare`: it is said to be there, but not made here. */
const isAnnounced = (node: ts.Node): boolean =>
  (ts.canHaveModifiers(node) &&
    ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.DeclareKeyword)) ||
  (!ts.isSourceFile(node) && isAnnounced(node.parent));

/** Whether a declaration makes something that is there when it runs. Types can have the same name. */
const makesValue = (node: ts.Declaration): boolean =>
  (ts.isFunctionDeclaration(node) && node.body !== undefined) ||
  ts.isVariableDeclaration(node) ||
  ts.isParameter(node) ||
  ts.isBindingElement(node) ||
  ts.isFunctionExpression(node) ||
  ts.isClassLike(node) ||
  ts.isEnumDeclaration(node) ||
  ts.isEnumMember(node) ||
  ((ts.isImportClause(node) || ts.isImportSpecifier(node) || ts.isNamespaceImport(node)) &&
    !ts.isTypeOnlyImportDeclaration(node)) ||
  (ts.isImportEqualsDeclaration(node) && !node.isTypeOnly);

/** Whether a name stands for something that the file itself makes, or imports. */
function isOwn(node: ts.Identifier, checker: ts.TypeChecker): boolean {
  const symbol = ts.isShorthandPropertyAssignment(node.parent)
    ? checker.getShorthandAssignmentValueSymbol(node.parent)
    : checker.getSymbolAtLocation(node);
  const declarations = symbol?.declarations ?? [];
  return declarations.some(makesValue) && !declarations.some(isAnnounced);
}

/** Whether an object is no object, but takes another one apart: `({ a: b } = other)`. */
function isTakenApart(node: ts.Node): boolean {
  const { parent } = node;
  if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken)
    return parent.left === node || isTakenApart(parent);
  if (ts.isForOfStatement(parent)) return parent.initializer === node;
  const isWithin =
    ts.isObjectLiteralExpression(parent) ||
    ts.isArrayLiteralExpression(parent) ||
    ts.isPropertyAssignment(parent) ||
    ts.isShorthandPropertyAssignment(parent) ||
    ts.isParenthesizedExpression(parent) ||
    ts.isSpreadElement(parent);
  return isWithin && isTakenApart(parent);
}

/** A name as it is when it runs, not as it is written: that can hold escapes or quotes. */
const nameOf = (node: ts.PropertyName | ts.BindingName): string =>
  "text" in node ? node.text : node.getText();

/** The name of a member that is reached here, also by taking it out of an object. */
function memberOf(node: ts.Node): string | undefined {
  if (ts.isPropertyAccessExpression(node)) {
    const { expression: from, name } = node;
    const isPlain = ts.isIdentifier(from) && VALUES.has(from.text) && !WATCHED.has(name.text);
    return isPlain ? undefined : name.text;
  }
  if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent))
    return nameOf(node.propertyName ?? node.name);
  const isNamed = ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node);
  return isNamed ? nameOf(node.name) : undefined;
}

const isModule = (node: ts.Node): boolean =>
  ts.isImportDeclaration(node) ||
  ts.isImportEqualsDeclaration(node) ||
  (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined);

/** What decides whether and how often the body of a statement runs; nothing for any other statement. */
function headOf(node: ts.Node): (ts.Node | undefined)[] | undefined {
  if (ts.isIfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node))
    return [node.expression];
  if (ts.isForStatement(node)) return [node.initializer, node.condition, node.incrementor];
  if (ts.isForInStatement(node) || ts.isForOfStatement(node))
    return [node.initializer, node.expression];
  if (ts.isSwitchStatement(node))
    return [
      node.expression,
      ...node.caseBlock.clauses.map((one) => (ts.isCaseClause(one) ? one.expression : undefined)),
    ];
  // Without a block the body is one expression with the rest, and is read together with it.
  const isWithBlock = ts.isFunctionLike(node) && "body" in node && node.body;
  return isWithBlock && ts.isBlock(node.body as ts.Node) ? [...node.parameters] : undefined;
}

/**
 * All that belongs to a name: the statement it is in, or the whole head of an `if`, a loop, a `switch`
 * or a function. So it also counts when something else in there changed, such as the number that a time
 * is compared with.
 */
function around(node: ts.Node): string {
  let whole = node;
  while (!ts.isSourceFile(whole.parent)) {
    const isPart = ts.isStatement(whole) || ts.isClassElement(whole);
    if (isPart || ts.isBlock(whole.parent)) break;
    const outer = ts.isCaseClause(whole.parent) ? whole.parent.parent.parent : whole.parent;
    const head = headOf(outer);
    if (head) return head.map((one) => one?.getText() ?? "").join("; ");
    whole = whole.parent;
  }
  return whole.getText();
}

interface Reading {
  members: Set<string>;
  places: (Place & { key: string; member?: string })[];
}

function readPlaces(path: string, source: string, isKnown: (module: string) => boolean): Reading {
  const { file, checker, program } = read(path, source);
  const members = new Set<string>();
  const places: Reading["places"] = [];
  const add = (node: ts.Node, what: string, member?: string): void => {
    const key = around(node).replace(/\s+/g, " ");
    const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    const isMinor = what === MEMBER;
    places.push({ line, what, key, code: key.slice(0, SHOWN), isMinor, ...(member && { member }) });
  };
  for (const { start = 0 } of program.getSyntacticDiagnostics(file)) {
    const line = file.getLineAndCharacterOfPosition(start).line + 1;
    const code = source.split("\n")[line - 1]!.trim().slice(0, SHOWN);
    places.push({ line, what: "cannot be read", key: code, code, isMinor: false });
  }
  const visit = (node: ts.Node): void => {
    // Types are gone when it runs. What a class extends only looks like one.
    const isType = ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node);
    const isPromise = ts.isHeritageClause(node) && node.token === ts.SyntaxKind.ImplementsKeyword;
    if (isType || isPromise || ts.isTypeParameterDeclaration(node)) return;
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    // Only what the file made can be handed on by name.
    if (ts.isExportDeclaration(node) && !node.moduleSpecifier) return;
    if (isModule(node)) {
      const { moduleSpecifier: from } = node as ts.ImportDeclaration;
      const isOurs = from && ts.isStringLiteral(from) && isKnown(from.text);
      if (!isOurs) add(node, "imports something");
      return;
    }
    if (ts.isIdentifier(node) && node.getText().includes("\\"))
      add(node, "hides a name behind an escape");
    const member = memberOf(node);
    if (member) {
      members.add(member);
      const isKey = ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node);
      const isReached = !isKey || isTakenApart(node);
      const isWatched = isReached && WATCHED.has(member);
      add(node, isWatched ? `reaches for \`${member}\`` : MEMBER, member);
    }
    const isComputed =
      ts.isComputedPropertyName(node) ||
      (ts.isElementAccessExpression(node) && !ts.isNumericLiteral(node.argumentExpression));
    if (isComputed) add(node, "reaches a member by a name in brackets");
    if (ts.isMetaProperty(node) || node.kind === ts.SyntaxKind.ImportKeyword)
      add(node, "loads code or asks for its own place");
    if (ts.isIdentifier(node) && !VALUES.has(node.text) && !isMemberName(node)) {
      const isNamed = WATCHED.has(node.text) && !WORDS.has(node.text);
      if (!isOwn(node, checker)) add(node, `uses \`${node.text}\`, which is not from this file`);
      // Taken out of an object before, it is an own name.
      else if (isNamed) add(node, `names \`${node.text}\``);
    }
    const text = ts.isLiteralExpression(node) || ts.isTemplateLiteralToken(node) ? node.text : "";
    if (WATCHED.has(text) && !WORDS.has(text)) add(node, `names \`${text}\``);
    if (ADDRESS.test(text) || LOADING.test(text)) add(node, "holds an address or loads something");
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { members, places };
}

/** A name that says nothing without the object it belongs to, see `memberOf`. */
const isMemberName = (node: ts.Identifier): boolean => {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.name === node;
  if (ts.isBindingElement(parent)) return parent.propertyName === node;
  return (ts.isPropertyAssignment(parent) || ts.isClassElement(parent)) && parent.name === node;
};

/** What was in the repository before the change, and what the change adds. */
export interface Files {
  there: ReadonlySet<string>;
  added: ReadonlySet<string>;
}

/** Whether an import is of a source of ours that was there before. Everything else is shown. */
function isOldSource(path: string, module: string, { there, added }: Files): boolean {
  if (!/^\.{1,2}(\/[\w.-]+)*\/?$/.test(module)) return false;
  const target = posix.join(posix.dirname(path), module).replace(/\/$/, "");
  const isTest = /\.(test|spec)\.ts$|^test\//.test(path);
  if (!(target.startsWith("src/") || (isTest && target.startsWith("test/")))) return false;
  if (target.split("/").includes("node_modules")) return false;
  const base = target.replace(/\.[jt]s$/, "");
  const names = [`${base}.ts`, `${target}.ts`, `${target}/index.ts`];
  // A new file beside it could be taken instead.
  const isReplaced = [...added].some((one) =>
    [`${base}.`, `${target}.`, `${target}/index.`].some((start) => one.startsWith(start)),
  );
  return !isReplaced && names.some((name) => there.has(name));
}

/** The lines to read first, each once with all that was found in it. */
export function newPlaces(path: string, before: string, after: string, files: Files): Place[] {
  const isKnown = (module: string): boolean => isOldSource(path, module, files);
  const earlier = readPlaces(path, before, isKnown);
  const known = new Map<string, number>();
  for (const { what, key } of earlier.places)
    known.set(`${what} ${key}`, (known.get(`${what} ${key}`) ?? 0) + 1);
  const lines = new Map<number, Place>();
  for (const { key, member, ...place } of readPlaces(path, after, isKnown).places) {
    const name = `${place.what} ${key}`;
    const left = known.get(name) ?? 0;
    if (left > 0) known.set(name, left - 1);
    else if (!place.isMinor || !earlier.members.has(member!)) {
      const other = lines.get(place.line);
      if (!other || (other.isMinor && !place.isMinor)) lines.set(place.line, place);
      else if (!place.isMinor && !other.what.split(", ").includes(place.what))
        lines.set(place.line, { ...other, what: `${other.what}, ${place.what}` });
    }
  }
  return [...lines.values()].sort((one, two) => one.line - two.line);
}
