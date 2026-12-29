// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, f = globalThis, re = f.trustedTypes, ie = re ? re.emptyScript : "", ae = f.reactiveElementPolyfillSupport, p = (e, t) => e, m = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ie : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, oe = (e, t) => !l(e, t), se = {
	attribute: !0,
	type: String,
	converter: m,
	reflect: !1,
	useDefault: !1,
	hasChanged: oe
};
Symbol.metadata ??= Symbol("metadata"), f.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var h = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = se) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? se;
	}
	static _$Ei() {
		if (this.hasOwnProperty(p("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(p("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(p("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? m : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? m : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? oe)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
h.elementStyles = [], h.shadowRootOptions = { mode: "open" }, h[p("elementProperties")] = /* @__PURE__ */ new Map(), h[p("finalized")] = /* @__PURE__ */ new Map(), ae?.({ ReactiveElement: h }), (f.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var g = globalThis, ce = (e) => e, _ = g.trustedTypes, le = _ ? _.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ue = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + v, fe = `<${de}>`, y = document, b = () => y.createComment(""), x = (e) => e === null || typeof e != "object" && typeof e != "function", S = Array.isArray, pe = (e) => S(e) || typeof e?.[Symbol.iterator] == "function", C = "[ 	\n\f\r]", w = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, me = /-->/g, he = />/g, T = RegExp(`>|${C}(?:([^\\s"'>=/]+)(${C}*=${C}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ge = /'/g, _e = /"/g, ve = /^(?:script|style|textarea|title)$/i, E = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), D = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), ye = /* @__PURE__ */ new WeakMap(), k = y.createTreeWalker(y, 129);
function be(e, t) {
	if (!S(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return le === void 0 ? t : le.createHTML(t);
}
var xe = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = w;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === w ? c[1] === "!--" ? o = me : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = T) : (ve.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = T) : o = he : o === T ? c[0] === ">" ? (o = i ?? w, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? T : c[3] === "\"" ? _e : ge) : o === _e || o === ge ? o = T : o === me || o === he ? o = w : (o = T, i = void 0);
		let d = o === T && e[t + 1].startsWith("/>") ? " " : "";
		a += o === w ? n + fe : l >= 0 ? (r.push(s), n.slice(0, l) + ue + n.slice(l) + v + d) : n + v + (l === -2 ? t : d);
	}
	return [be(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, A = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = xe(t, n);
		if (this.el = e.createElement(l, r), k.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = k.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ue)) {
					let t = u[o++], n = i.getAttribute(e).split(v), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ce : r[1] === "?" ? we : r[1] === "@" ? Te : N
					}), i.removeAttribute(e);
				} else e.startsWith(v) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ve.test(i.tagName)) {
					let e = i.textContent.split(v), t = e.length - 1;
					if (t > 0) {
						i.textContent = _ ? _.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], b()), k.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], b());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === de) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(v, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += v.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = y.createElement("template");
		return n.innerHTML = e, n;
	}
};
function j(e, t, n = e, r) {
	if (t === D) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = x(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = j(e, i._$AS(e, t.values), i, r)), t;
}
var Se = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? y).importNode(t, !0);
		k.currentNode = r;
		let i = k.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new M(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ee(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = k.nextNode(), a++);
		}
		return k.currentNode = y, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, M = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = j(this, e, t), x(e) ? e === O || e == null || e === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : e !== this._$AH && e !== D && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? pe(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== O && x(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = A.createElement(be(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Se(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ye.get(e.strings);
		return t === void 0 && ye.set(e.strings, t = new A(e)), t;
	}
	k(t) {
		S(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(b()), this.O(b()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ce(e).nextSibling;
			ce(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, N = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = O, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = O;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = j(this, e, t, 0), a = !x(e) || e !== this._$AH && e !== D, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = j(this, r[n + o], t, o), s === D && (s = this._$AH[o]), a ||= !x(s) || s !== this._$AH[o], s === O ? e = O : e !== O && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ce = class extends N {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === O ? void 0 : e;
	}
}, we = class extends N {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== O);
	}
}, Te = class extends N {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = j(this, e, t, 0) ?? O) === D) return;
		let n = this._$AH, r = e === O && n !== O || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== O && (n === O || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ee = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		j(this, e);
	}
}, De = {
	M: ue,
	P: v,
	A: de,
	C: 1,
	L: xe,
	R: Se,
	D: pe,
	V: j,
	I: M,
	H: N,
	N: we,
	U: Te,
	B: Ce,
	F: Ee
};
(0, g.litHtmlPolyfillSupport)?.(A, M), (g.litHtmlVersions ??= []).push("3.3.3");
var Oe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new M(t.insertBefore(b(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, P = globalThis, F = class extends h {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Oe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return D;
	}
};
F._$litElement$ = !0, F.finalized = !0, P.litElementHydrateSupport?.({ LitElement: F }), (0, P.litElementPolyfillSupport)?.({ LitElement: F }), (P.litElementVersions ??= []).push("4.2.2");
// src/core/locales/de.ts
var ke = {
	home: "Zuhause",
	rooms: "Räume",
	good_morning: "Guten Morgen",
	good_afternoon: "Hallo",
	good_evening: "Guten Abend",
	good_night: "Gute Nacht",
	lights: "Licht",
	climate: "Klima",
	covers: "Vorhänge und Storen",
	media: "Medien",
	devices: "Geräte",
	sensors: "Sensoren",
	all_good: "Alles in Ordnung",
	battery_low: "Batterie schwach",
	problem: "Problem",
	lights_on: "Lichter an",
	light_on: "Licht an",
	open_now: "Offen",
	active_now: "Gerade aktiv",
	nothing_active: "Gerade ist nichts aktiv",
	all_lights_off: "Alle Lichter aus",
	brightness: "Helligkeit",
	color_temperature: "Farbtemperatur",
	color: "Farbe",
	history: "Verlauf",
	controls: "Steuerung",
	single_lights: "Einzelne Lichter",
	also_on_device: "Mehr von diesem Gerät",
	close: "Schliessen",
	back: "Zurück",
	more: "Home-Assistant-Details",
	turn_on: "Einschalten",
	turn_off: "Ausschalten",
	presence: "Anwesenheit",
	presence_on: "Belegt",
	presence_off: "Leer",
	unavailable: "Nicht verfügbar",
	increase: "Wärmer",
	decrease: "Kühler",
	play_pause: "Abspielen oder anhalten",
	card_failed: "Diese Karte lässt sich nicht anzeigen"
}, Ae = {
	home: "Home",
	rooms: "Rooms",
	good_morning: "Good morning",
	good_afternoon: "Hello",
	good_evening: "Good evening",
	good_night: "Good night",
	lights: "Lights",
	climate: "Climate",
	covers: "Covers",
	media: "Media",
	devices: "Devices",
	sensors: "Sensors",
	all_good: "All good",
	battery_low: "Battery low",
	problem: "Problem",
	lights_on: "Lights on",
	light_on: "Light on",
	open_now: "Open",
	active_now: "Active now",
	nothing_active: "Nothing is active right now",
	all_lights_off: "All lights off",
	brightness: "Brightness",
	color_temperature: "Colour temperature",
	color: "Colour",
	history: "History",
	controls: "Controls",
	single_lights: "Single lights",
	also_on_device: "More from this device",
	close: "Close",
	back: "Back",
	more: "Home Assistant details",
	turn_on: "Turn on",
	turn_off: "Turn off",
	presence: "Presence",
	presence_on: "Occupied",
	presence_off: "Empty",
	unavailable: "Not available",
	increase: "Warmer",
	decrease: "Cooler",
	play_pause: "Play or pause",
	card_failed: "This card could not be shown"
}, je = {
	en: Ae,
	de: ke
}, Me = (e) => e.toLowerCase().split("-")[0] ?? "";
function I(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(je, Me(t)) ? t : "en";
}
function L(e, t) {
	return (je[Me(I(e))] ?? Ae)[t];
}
// src/core/state.ts
var R = (e) => e.split(".")[0] ?? "", Ne = /* @__PURE__ */ new Set([
	"off",
	"closed",
	"idle",
	"standby",
	"docked",
	"locked",
	"ok",
	"unavailable",
	"unknown",
	"not_home"
]);
function z(e) {
	return !e || e.state === "unavailable";
}
function B(e) {
	if (!e) return !1;
	if (R(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : e.state !== "off" && !z(e);
	}
	return !Ne.has(e.state);
}
var Pe = {
	light: {
		icon: "mdi:lightbulb",
		color: "yellow"
	},
	climate: {
		icon: "mdi:radiator",
		color: "red"
	},
	cover: {
		icon: "mdi:curtains",
		color: "blue"
	},
	media_player: {
		icon: "mdi:speaker",
		color: "blue"
	},
	vacuum: {
		icon: "mdi:robot-vacuum",
		color: "green"
	},
	switch: {
		icon: "mdi:power-socket-eu",
		color: "blue"
	},
	plant: {
		icon: "mdi:sprout",
		color: "green"
	},
	fan: {
		icon: "mdi:fan",
		color: "green"
	},
	lock: {
		icon: "mdi:lock",
		color: "red"
	},
	camera: {
		icon: "mdi:cctv",
		color: "blue"
	}
}, Fe = {
	window: {
		icon: "mdi:window-closed-variant",
		color: "yellow"
	},
	door: {
		icon: "mdi:door",
		color: "yellow"
	},
	occupancy: {
		icon: "mdi:motion-sensor",
		color: "green"
	},
	presence: {
		icon: "mdi:motion-sensor",
		color: "green"
	},
	motion: {
		icon: "mdi:motion-sensor",
		color: "green"
	},
	tv: {
		icon: "mdi:television",
		color: "blue"
	},
	temperature: {
		icon: "mdi:thermometer",
		color: "red"
	},
	humidity: {
		icon: "mdi:water-percent",
		color: "blue"
	},
	battery: {
		icon: "mdi:battery-alert-variant-outline",
		color: "red"
	}
};
function V(e) {
	let t = e?.attributes.device_class, n = (typeof t == "string" ? Fe[t] : void 0) ?? Pe[R(e?.entity_id ?? "")] ?? {
		icon: "mdi:eye-outline",
		color: "blue"
	}, r = e?.attributes.icon;
	return typeof r == "string" ? {
		...n,
		icon: r
	} : n;
}
function H(e) {
	let t = e?.attributes.rgb_color;
	return [
		"hs",
		"xy",
		"rgb",
		"rgbw",
		"rgbww"
	].includes(String(e?.attributes.color_mode)) && Array.isArray(t) && t.length === 3 && t.every(Number.isFinite) ? t.join(", ") : `var(--fh-${V(e).color})`;
}
function U(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function Ie(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function W(e, t) {
	if (!t || z(t)) return L(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return L(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && R(t.entity_id) === "light") {
		let e = U(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (R(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${G(e, r)}` : n;
	}
	if (R(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function G(e, t) {
	return `${new Intl.NumberFormat(I(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function K(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = R(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
// src/core/home-model.ts
var q = [
	"90, 160, 110",
	"224, 142, 69",
	"126, 107, 196",
	"64, 156, 190",
	"201, 104, 120",
	"150, 140, 90",
	"88, 124, 200",
	"170, 110, 170"
], Le = [
	"window",
	"door",
	"garage_door",
	"opening"
], Re = [
	"occupancy",
	"presence",
	"motion"
], ze = [
	"vacuum",
	"lawn_mower",
	"fan",
	"humidifier",
	"lock",
	"plant",
	"camera"
], Be = [
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"lawn_mower",
	"fan",
	"humidifier",
	"lock",
	"camera"
], Ve = /module|target|_pin|moving|still|zone/, He = 20, J = (e) => e.split(".")[0] ?? "", Ue = class {
	constructor(e, t) {
		this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set(t.hide ?? []);
		for (let t of Object.values(e.entities)) {
			if (!t.device_id) continue;
			let e = this.byDevice.get(t.device_id);
			e ? e.push(t) : this.byDevice.set(t.device_id, [t]);
		}
	}
	build() {
		let e = Object.values(this.hass.entities).filter((e) => !e.hidden && !this.hiddenIds.has(e.entity_id) && this.hass.states[e.entity_id]), t = e.filter((e) => !e.entity_category), n = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = this.areaOf(e);
			if (!t) continue;
			let r = n.get(t);
			r ? r.push(e.entity_id) : n.set(t, [e.entity_id]);
		}
		return {
			rooms: this.rooms(n),
			batteries: this.batteries(e),
			problems: t.map((e) => e.entity_id).filter((e) => J(e) === "binary_sensor").filter((e) => [
				"smoke",
				"gas",
				"moisture",
				"carbon_monoxide"
			].includes(this.classOf(e))),
			weather: this.weather(t)
		};
	}
	rooms(e) {
		let t = this.config.room_order ?? [], n = (e) => {
			let n = t.indexOf(e);
			return n < 0 ? t.length : n;
		};
		return Object.values(this.hass.areas).filter((e) => !this.config.rooms?.[e.area_id]?.hide).sort((e, t) => n(e.area_id) - n(t.area_id) || e.name.localeCompare(t.name, I(this.hass))).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
			...e,
			color: this.config.rooms?.[e.id]?.color ?? q[t % q.length] ?? q[0]
		}));
	}
	room(e, t) {
		let n = this.hass.areas[e], r = (e) => t.filter((t) => J(t) === e).sort(), i = this.config.rooms?.[e], { lights: a, members: o } = this.lights(r("light")), s = {
			id: e,
			name: i?.name ?? n.name,
			icon: i?.icon ?? n.icon ?? "mdi:home-outline",
			lights: a,
			lightMembers: o,
			climates: r("climate"),
			covers: r("cover"),
			media: r("media_player"),
			devices: this.devices(t),
			presence: this.presence(r("binary_sensor")),
			openings: r("binary_sensor").filter((e) => Le.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
			...this.air(n.temperature_entity_id, n.humidity_entity_id, r("sensor"), r("climate"))
		};
		return [
			s.lights,
			s.climates,
			s.covers,
			s.presence,
			s.openings
		].some((e) => e.length > 0) ? s : void 0;
	}
	lights(e) {
		let t = {};
		for (let n of e) {
			let r = this.hass.states[n]?.attributes.entity_id;
			if (!Array.isArray(r)) continue;
			let i = e.filter((e) => e !== n && r.includes(e));
			i.length > 0 && (t[n] = i);
		}
		let n = new Set(Object.values(t).flat());
		return {
			lights: e.filter((e) => !n.has(e)).sort((e, n) => Number(n in t) - Number(e in t)),
			members: t
		};
	}
	devices(e) {
		let t = e.filter((e) => ze.includes(J(e))), n = new Set(t.filter((e) => J(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => J(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => Re.includes(this.classOf(e))));
		return [...t.filter((e) => !n.has(e)), ...r];
	}
	presence(e) {
		let t = /* @__PURE__ */ new Map(), n = (e) => (Ve.test(e) ? 100 : 0) + Re.indexOf(this.classOf(e));
		for (let r of e) {
			if (!Re.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
			let e = this.hass.entities[r]?.device_id ?? r, i = t.get(e);
			(i === void 0 || n(r) < n(i)) && t.set(e, r);
		}
		return [...t.values()];
	}
	air(e, t, n, r) {
		let i = n.filter((e) => !this.siblings(e).some((e) => this.isPlantReading(e))), a = i.filter((e) => this.classOf(e) === "temperature"), o = a.find((e) => this.siblings(e).some((e) => this.classOf(e) === "humidity"));
		return {
			temperature: e ?? o ?? r.find((e) => typeof this.hass.states[e]?.attributes.current_temperature == "number") ?? a[0],
			humidity: t ?? i.find((e) => this.classOf(e) === "humidity")
		};
	}
	batteries(e) {
		let t = /* @__PURE__ */ new Map();
		for (let { entity_id: n, device_id: r } of e) {
			if (this.classOf(n) !== "battery") continue;
			let e = r ?? n;
			t.has(e) && J(n) !== "sensor" || t.set(e, n);
		}
		return [...t.values()];
	}
	weather(e) {
		return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => J(e) === "weather");
	}
	areaOf(e) {
		let t = e.device_id ? this.hass.devices[e.device_id] : void 0;
		return e.area_id ?? t?.area_id ?? void 0;
	}
	classOf(e) {
		let t = this.hass.states[e]?.attributes.device_class;
		return typeof t == "string" ? t : "";
	}
	siblings(e) {
		let t = this.hass.entities[e]?.device_id;
		return t ? (this.byDevice.get(t) ?? []).map((e) => e.entity_id).filter((t) => t !== e) : [];
	}
	belongsToOther(e, t) {
		return this.siblings(e).some((e) => Be.includes(J(e)) && !t.includes(J(e)));
	}
	belongsToLeadingDevice(e) {
		return this.belongsToOther(e, []);
	}
	isPlantReading(e) {
		return J(e) === "plant" || this.classOf(e) === "moisture";
	}
};
function We(e, t) {
	return new Ue(e, t).build();
}
function Ge(e, t) {
	return t.batteries.filter((t) => {
		let n = e.states[t]?.state;
		if (n === void 0) return !1;
		if (J(t) === "binary_sensor") return n === "on";
		let r = Number(n);
		return n.trim() !== "" && Number.isFinite(r) && r <= He;
	});
}
function Ke(e, t) {
	let n = e.entities[t]?.device_id;
	return n ? Object.values(e.entities).filter((r) => r.device_id === n && r.entity_id !== t && !r.hidden && !r.entity_category && e.states[r.entity_id] !== void 0).map((e) => e.entity_id) : [];
}
// src/core/tokens.ts
var qe = {
	shared: {
		radius: "20px",
		"radius-control": "14px",
		"radius-popup": "24px",
		gap: "12px"
	},
	light: {
		background: "#efefef",
		surface: "#fafafa",
		text: "#212121",
		"text-soft": "rgba(33, 33, 33, 0.68)",
		ink: "51, 51, 51",
		shadow: "0 2px 4px 0 rgba(0, 0, 0, 0.16)",
		"shadow-popup": "0 16px 48px rgba(0, 0, 0, 0.3)",
		backdrop: "rgba(0, 0, 0, 0.5)",
		yellow: "255, 145, 1",
		green: "0, 160, 66",
		blue: "61, 90, 254",
		red: "229, 57, 43"
	},
	dark: {
		background: "#121212",
		surface: "#1d1d1d",
		text: "#dddddd",
		"text-soft": "rgba(221, 221, 221, 0.68)",
		ink: "221, 221, 221",
		shadow: "none",
		"shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 16px 48px rgba(0, 0, 0, 0.6)",
		backdrop: "rgba(0, 0, 0, 0.65)",
		yellow: "252, 214, 99",
		green: "128, 201, 148",
		blue: "137, 179, 248",
		red: "241, 139, 130"
	}
}, Je = "full-house-tokens";
function Y(e) {
	return Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" ");
}
function Ye() {
	return [`:root { ${Y(qe.shared)} ${Y(qe.light)} }`, `:root[data-fh-mode="dark"] { ${Y(qe.dark)} }`].join("\n");
}
function Xe() {
	if (document.getElementById(Je)) return;
	let e = document.createElement("style");
	e.id = Je, e.textContent = Ye(), document.head.append(e);
}
function Ze(e) {
	let t = e.themes?.darkMode ? "dark" : "light";
	document.documentElement.dataset.fhMode !== t && (document.documentElement.dataset.fhMode = t);
}
// src/popup/controller.ts
var X;
function Qe() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
function $e(e, t, n) {
	X?.isConnected || (X = document.createElement("fh-popup"), Qe().appendChild(X)), X.hass = e, X.open(t, n);
}
function et(e) {
	X?.isConnected && X.hass !== e && (X.hass = e);
}
// src/cards/base-card.ts
var tt = { type: "custom:full-house" }, nt = /* @__PURE__ */ new WeakMap();
function rt(e, t) {
	let n = nt.get(t), r = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === r) return n.home;
	let i = We(e, t), { entities: a, devices: o, areas: s } = e;
	return nt.set(t, {
		entities: a,
		devices: o,
		areas: s,
		stateCount: r,
		home: i
	}), i;
}
var Z = o`
  :host {
    display: block;
    color: var(--fh-text);
    -webkit-tap-highlight-color: transparent;
  }
  * {
    box-sizing: border-box;
  }
  .surface {
    background: var(--fh-surface);
    border-radius: var(--fh-radius);
    box-shadow: var(--fh-shadow);
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    text-align: start;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid rgb(var(--fh-blue));
    outline-offset: 2px;
  }
  .circle {
    display: grid;
    place-items: center;
    flex: none;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    --mdc-icon-size: 21px;
    color: rgba(var(--fh-ink), 0.45);
    background: rgba(var(--fh-ink), 0.06);
    transition:
      background 0.2s,
      color 0.2s;
  }
  .circle.active {
    color: rgb(var(--color));
    background: rgba(var(--color), 0.2);
  }
  @media (hover: hover) {
    button.circle:hover {
      background: rgba(var(--color, var(--fh-ink)), 0.28);
    }
  }
  .name {
    font-weight: 600;
    font-size: 14px;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .label {
    font-size: 12px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    overflow-wrap: anywhere;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`, Q = class extends F {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { state: !0 }
		};
	}
	static {
		this.styles = Z;
	}
	setConfig(e) {
		this.config = e;
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: "auto"
		};
	}
	get dashboard() {
		return this.config?.dashboard ?? tt;
	}
	home(e) {
		return rt(e, this.dashboard);
	}
	roomOf(e, t) {
		let n = e.entities[t], r = n?.device_id ? e.devices[n.device_id] : void 0, i = n?.area_id ?? r?.area_id;
		return this.home(e).rooms.find((e) => e.id === i);
	}
	popup(e) {
		this.hass && $e(this.hass, this.dashboard, e);
	}
	shouldUpdate(e) {
		if (!this.hass || !this.config) return !1;
		if (e.size !== 1 || !e.has("hass")) return !0;
		let t = e.get("hass"), n = this.hass;
		return !t || t.entities !== n.entities || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.formatEntityState !== n.formatEntityState || this.watched(n).some((e) => t.states[e] !== n.states[e]);
	}
	willUpdate(e) {
		e.has("hass") && this.hass && Ze(this.hass);
	}
	requestUpdate(e, t) {
		super.requestUpdate(e, t), e === "hass" && this.hass && et(this.hass);
	}
}, it = class extends Q {
	static {
		this.styles = [Z, o`
      .list {
        display: grid;
        gap: 8px;
      }
      .empty {
        padding: 18px 16px;
        font-size: 13px;
        color: var(--fh-text-soft);
      }
    `];
	}
	watched(e) {
		return this.home(e).rooms.flatMap((e) => [
			...e.media,
			...e.climates,
			...e.devices.filter((e) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(e))
		]);
	}
	render() {
		let { hass: e } = this;
		if (!e) return O;
		let t = this.watched(e).filter((t) => B(e.states[t]) && !z(e.states[t]));
		return t.length === 0 ? E`<div class="surface empty">${L(e, "nothing_active")}</div>` : E`<div class="list">
      ${t.map((t) => E`<fh-entity-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			full_name: !0,
			dashboard: this.dashboard
		}}
          ></fh-entity-card>`)}
    </div>`;
	}
};
// src/core/names.ts
function at(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function ot(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function st(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${at(t)}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
// src/cards/entity-card.ts
var ct = 5e3, lt = [
	"light",
	"switch",
	"fan",
	"input_boolean"
], ut = class extends Q {
	static {
		this.properties = { chosenTarget: { state: !0 } };
	}
	static {
		this.styles = [Z, o`
      .surface {
        padding: 12px;
        display: grid;
        gap: 12px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .text {
        flex: 1;
        min-width: 0;
        min-height: 42px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .missing {
        opacity: 0.5;
      }
      .buttons {
        display: flex;
        gap: 8px;
      }
      .buttons button {
        flex: 1;
        display: grid;
        place-items: center;
        height: 42px;
        border-radius: var(--fh-radius-control);
        background: rgba(var(--fh-ink), 0.06);
        --mdc-icon-size: 20px;
        font-weight: 600;
      }
      @media (hover: hover) {
        .buttons button:hover {
          background: rgba(var(--fh-ink), 0.12);
        }
      }
    `];
	}
	setConfig(e) {
		if (typeof e.entity != "string") throw Error("Full House: an entity is required");
		super.setConfig(e);
	}
	watched() {
		return this.config ? [this.config.entity] : [];
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.forgetTarget();
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.hass?.states[this.config?.entity ?? ""]?.attributes.temperature;
		this.chosenTarget !== void 0 && t === this.chosenTarget && this.forgetTarget();
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return O;
		let n = e.states[t.entity], r = R(t.entity), i = ot(n, t.entity), a = t.full_name ? void 0 : this.roomOf(e, t.entity)?.name, o = t.name ?? st(i, a), s = z(n), c = lt.includes(r) && !s, l = `circle ${B(n) ? "active" : ""}`, u = E`<ha-icon .icon=${V(n).icon}></ha-icon>`;
		return E`<div class="surface ${s ? "missing" : ""}" style="--color:${H(n)}">
      <div class="head">
        ${c ? E`<button
                class=${l}
                aria-pressed=${n?.state === "on"}
                aria-label="${o}: ${L(e, n?.state === "on" ? "turn_off" : "turn_on")}"
                @click=${() => this.call("homeassistant", "toggle")}
              >
                ${u}
              </button>` : E`<span class=${l}>${u}</span>`}
        <button class="text" @click=${() => this.popup({ entityId: t.entity })}>
          <span class="name">${o}</span>
          <span class="label">${W(e, n)}</span>
        </button>
      </div>
      ${t.compact || s || !n ? O : this.control(e, n, o)}
    </div>`;
	}
	control(e, t, n) {
		switch (R(t.entity_id)) {
			case "light": return !Ie(t) || t.state !== "on" ? O : E`<fh-slider
          .value=${U(t) ?? 0}
          .min=${1}
          label="${n}: ${L(e, "brightness")}"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>`;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e == "number" ? E`<fh-slider
          .value=${e}
          label=${n}
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>` : O;
			}
			case "climate": return this.climateButtons(e, t);
			case "media_player": return ["playing", "paused"].includes(t.state) ? E`<div class="buttons">
          <button
            aria-label="${n}: ${L(e, "play_pause")}"
            @click=${() => this.call("media_player", "media_play_pause")}
          >
            <ha-icon .icon=${t.state === "playing" ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
        </div>` : O;
			default: return O;
		}
	}
	climateButtons(e, t) {
		let n = t.attributes.temperature;
		if (typeof n != "number" || t.state === "off") return O;
		let r = Number(t.attributes.target_temp_step), i = r > 0 ? r : .5, a = Number(t.attributes.min_temp ?? -1e400), o = Number(t.attributes.max_temp ?? 1e400), s = (e) => () => {
			let t = this.chosenTarget ?? n, r = Math.min(o, Math.max(a, Number((t + e).toFixed(2))));
			this.chooseTarget(r), this.call("climate", "set_temperature", { temperature: r });
		};
		return E`<div class="buttons">
      <button aria-label=${L(e, "decrease")} @click=${s(-i)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button @click=${() => this.popup({ entityId: t.entity_id })}>
        ${G(e, this.chosenTarget ?? n)}
      </button>
      <button aria-label=${L(e, "increase")} @click=${s(i)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
	}
	chooseTarget(e) {
		clearTimeout(this.confirmTimer), this.chosenTarget = e, this.confirmTimer = setTimeout(() => this.forgetTarget(), ct);
	}
	forgetTarget() {
		clearTimeout(this.confirmTimer), this.chosenTarget = void 0;
	}
	call(e, t, n = {}) {
		this.hass?.callService(e, t, {
			entity_id: this.config?.entity,
			...n
		});
	}
};
// src/cards/header-card.ts
function dt(e) {
	return e < 5 ? "good_night" : e < 11 ? "good_morning" : e < 18 ? "good_afternoon" : "good_evening";
}
var ft = class extends Q {
	static {
		this.styles = [Z, o`
      :host {
        padding: 4px;
      }
      h1 {
        margin: 0;
        font-size: 24px;
        line-height: 1.25;
        font-weight: 700;
      }
      .label {
        font-size: 14px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 38px;
        padding: 0 14px;
        border-radius: 19px;
        font-size: 13px;
        font-weight: 600;
        --mdc-icon-size: 18px;
      }
      .chip ha-icon {
        color: rgb(var(--color));
      }
      @media (hover: hover) {
        button.chip:hover {
          background: color-mix(in srgb, rgb(var(--fh-ink)) 8%, var(--fh-surface));
        }
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), this.timer = setInterval(() => this.requestUpdate(), 6e4);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.timer);
	}
	watched(e) {
		let t = this.home(e);
		return [
			...t.rooms.flatMap((e) => [
				...e.lights,
				...e.openings,
				...e.presence,
				...[e.temperature, e.humidity].filter((e) => e !== void 0)
			]),
			...t.batteries,
			...t.problems,
			t.weather ?? ""
		];
	}
	render() {
		let { hass: e } = this;
		if (!e) return O;
		let t = this.config?.room ? this.home(e).rooms.find((e) => e.id === this.config?.room) : void 0, n = /* @__PURE__ */ new Date(), r = L(e, dt(n.getHours())), i = e.user?.name?.split(" ")[0], a = t?.name ?? (i ? `${r}, ${i}` : r), o = new Intl.DateTimeFormat(I(e), {
			weekday: "long",
			day: "numeric",
			month: "long"
		}).format(n), s = t ? this.roomChips(e) : this.homeChips(e);
		return E`<h1>${a}</h1>
      ${t ? O : E`<div class="label">${o}</div>`}
      <div class="chips">${s.map((e) => this.chip(e))}</div>`;
	}
	chip(e) {
		let t = E`<ha-icon .icon=${e.icon}></ha-icon>${e.text}`, { target: n } = e;
		return n ? E`<button
          class="chip surface"
          style="--color:${e.color}"
          @click=${() => this.popup(n)}
        >
          ${t}
        </button>` : E`<span class="chip surface" style="--color:${e.color}">${t}</span>`;
	}
	homeChips(e) {
		let t = this.home(e), n = (t) => t.filter((t) => B(e.states[t])), r = n(t.rooms.flatMap((e) => e.lights)), i = n(t.rooms.flatMap((e) => e.openings)), a = n(t.problems), o = Ge(e, t), s = [], c = (t, n, r, i) => {
			if (i.length === 0) return;
			let a = L(e, t === "lights_on" && i.length === 1 ? "light_on" : t);
			s.push({
				icon: n,
				color: `var(--fh-${r})`,
				text: `${i.length} ${a}`,
				target: {
					title: a,
					icon: n,
					entities: i,
					allOff: t === "lights_on"
				}
			});
		}, l = t.weather ? e.states[t.weather] : void 0, u = l?.attributes.temperature;
		return l && typeof u == "number" && s.push({
			icon: pt[l.state] ?? "mdi:weather-partly-cloudy",
			color: "var(--fh-blue)",
			text: `${G(e, u)} ${e.formatEntityState?.(l) ?? ""}`.trim(),
			target: { entityId: l.entity_id }
		}), c("problem", "mdi:alert", "red", a), c("lights_on", "mdi:lightbulb-group", "yellow", r), c("open_now", "mdi:window-open-variant", "yellow", i), c("battery_low", "mdi:battery-alert-variant-outline", "red", o), a.length + i.length + o.length === 0 && s.push({
			icon: "mdi:check-circle",
			color: "var(--fh-green)",
			text: L(e, "all_good")
		}), s;
	}
	roomChips(e) {
		let t = this.home(e).rooms.find((e) => e.id === this.config?.room);
		if (!t) return [];
		let n = [], r = K(e, t.temperature);
		r !== void 0 && t.temperature && n.push({
			icon: "mdi:thermometer",
			color: "var(--fh-red)",
			text: G(e, r),
			target: { entityId: t.temperature }
		});
		let i = K(e, t.humidity);
		i !== void 0 && t.humidity && n.push({
			icon: "mdi:water-percent",
			color: "var(--fh-blue)",
			text: `${Math.round(i)} %`,
			target: { entityId: t.humidity }
		});
		let a = t.presence.find((t) => B(e.states[t]));
		return a && n.push({
			icon: "mdi:motion-sensor",
			color: "var(--fh-green)",
			text: L(e, "presence_on"),
			target: { entityId: a }
		}), n;
	}
}, pt = {
	"clear-night": "mdi:weather-night",
	cloudy: "mdi:weather-cloudy",
	fog: "mdi:weather-fog",
	lightning: "mdi:weather-lightning",
	"lightning-rainy": "mdi:weather-lightning-rainy",
	partlycloudy: "mdi:weather-partly-cloudy",
	pouring: "mdi:weather-pouring",
	rainy: "mdi:weather-rainy",
	snowy: "mdi:weather-snowy",
	sunny: "mdi:weather-sunny",
	windy: "mdi:weather-windy"
};
// src/core/navigate.ts
function mt(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
// src/cards/room-card.ts
var ht = 4, gt = (e) => [
	e.lights,
	e.media,
	e.climates,
	e.covers,
	e.openings,
	e.presence
];
function _t(e, t) {
	let n = (t) => Number(!B(e.states[t])), r = gt(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => n(e) - n(t))), i = r.map((e) => e[0]).filter((e) => e !== void 0), a = r.flatMap((e) => e.slice(1));
	return [...i, ...a].slice(0, ht);
}
var vt = class extends Q {
	static {
		this.styles = [Z, o`
      .surface {
        position: relative;
        aspect-ratio: 1;
        overflow: hidden;
        container-type: inline-size;
      }
      .open {
        position: absolute;
        inset: 0;
        width: 100%;
        padding: 14px 58px 14px 14px;
        border-radius: inherit;
        display: flex;
        flex-direction: column;
      }
      .name {
        font-size: clamp(12px, 9cqw, 16px);
        hyphens: auto;
        overflow-wrap: break-word;
      }
      .label {
        font-size: clamp(11px, 7.5cqw, 13px);
      }
      .big {
        position: absolute;
        left: -10%;
        bottom: -10%;
        width: 58%;
        aspect-ratio: 1;
        border-radius: 50%;
        display: grid;
        place-items: center;
        --mdc-icon-size: 30cqw;
        color: rgba(var(--color), 0.5);
        background: rgba(var(--color), 0.12);
        transition:
          background 0.2s,
          color 0.2s;
      }
      .big.active {
        color: rgb(var(--color));
        background: rgba(var(--color), 0.28);
      }
      .icons {
        position: absolute;
        inset: 0 8px 0 auto;
        display: grid;
        grid-template-rows: repeat(4, 1fr);
        align-items: center;
        pointer-events: none;
      }
      .icons .circle {
        pointer-events: auto;
        width: min(42px, 21cqw);
        height: min(42px, 21cqw);
        --mdc-icon-size: min(21px, 11cqw);
      }
    `];
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: "auto",
			min_columns: 3
		};
	}
	room(e) {
		return this.home(e).rooms.find((e) => e.id === this.config?.room);
	}
	watched(e) {
		let t = this.room(e);
		if (!t) return [];
		let n = [t.temperature, t.humidity].filter((e) => e !== void 0);
		return [...gt(t).flat(), ...n];
	}
	render() {
		let { hass: e } = this, t = e && this.room(e);
		if (!t) return O;
		let n = [...t.lights, ...t.presence].some((t) => B(e.states[t])), r = K(e, t.temperature);
		return E`<div class="surface" lang=${I(e)}>
      <span class="big ${n ? "active" : ""}" style="--color:${t.color}">
        <ha-icon .icon=${t.icon}></ha-icon>
      </span>
      <button class="open" @click=${() => mt(this, t.id)}>
        <span class="name">${t.name}</span>
        ${r === void 0 ? O : E`<span class="label">${G(e, r)}</span>`}
      </button>
      <div class="icons">${_t(e, t).map((t) => this.icon(e, t))}</div>
    </div>`;
	}
	icon(e, t) {
		let n = e.states[t], r = R(t) === "light";
		return E`<button
      class="circle ${B(n) ? "active" : ""}"
      style="--color:${H(n)}"
      aria-label="${ot(n, t)}: ${W(e, n)}"
      @click=${() => r ? void e.callService("light", "toggle", { entity_id: t }) : this.popup({ entityId: t })}
      @contextmenu=${(e) => {
			e.preventDefault(), this.popup({ entityId: t });
		}}
    >
      <ha-icon .icon=${V(n).icon}></ha-icon>
    </button>`;
	}
}, yt = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, bt = 6, xt = class extends F {
	static {
		this.properties = {
			value: { type: Number },
			min: { type: Number },
			max: { type: Number },
			label: { type: String },
			valueText: {
				type: String,
				attribute: "value-text"
			},
			kind: {
				type: String,
				reflect: !0
			},
			disabled: {
				type: Boolean,
				reflect: !0
			},
			dragged: { state: !0 }
		};
	}
	static {
		this.styles = o`
    :host {
      display: block;
      height: var(--slider-height, 42px);
      border-radius: var(--fh-radius-control);
      touch-action: pan-y;
    }
    .track {
      position: relative;
      height: 100%;
      border-radius: inherit;
      overflow: hidden;
      cursor: pointer;
      background: rgba(var(--color), 0.2);
    }
    .track:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: rgb(var(--color));
      transition: width 0.2s;
    }
    .dragging .fill,
    .dragging .thumb {
      transition: none;
    }
    .thumb {
      display: none;
      position: absolute;
      top: 6px;
      bottom: 6px;
      width: 8px;
      margin-left: -4px;
      border-radius: 4px;
      background: #fff;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
      transition: left 0.2s;
    }
    :host([kind="temperature"]) .track {
      background: linear-gradient(90deg, #ffb35c, #fff3e0 55%, #cfe2ff);
    }
    :host([kind="hue"]) .track {
      background: linear-gradient(90deg, red, #ff0, lime, cyan, blue, magenta, red);
    }
    :host([kind="temperature"]) .fill,
    :host([kind="hue"]) .fill {
      display: none;
    }
    :host([kind="temperature"]) .thumb,
    :host([kind="hue"]) .thumb {
      display: block;
    }
    :host([disabled]) {
      opacity: 0.4;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .fill,
      .thumb {
        transition: none;
      }
    }
  `;
	}
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.valueText = "", this.kind = "fill", this.disabled = !1;
	}
	render() {
		let e = this.dragged ?? this.value, t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return E`<div
      class="track ${this.dragged === void 0 ? "" : "dragging"}"
      role="slider"
      tabindex=${this.disabled ? -1 : 0}
      aria-label=${this.label}
      aria-valuemin=${this.min}
      aria-valuemax=${this.max}
      aria-valuenow=${Math.round(e)}
      aria-valuetext=${this.valueText || String(Math.round(e))}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onCancel}
      @click=${(e) => e.stopPropagation()}
      @keydown=${this.onKey}
    >
      <div class="fill" style="width:${n}%"></div>
      <div class="thumb" style="left:clamp(10px, ${n}%, calc(100% - 10px))"></div>
    </div>`;
	}
	valueAt(e) {
		let t = this.getBoundingClientRect(), n = Math.min(1, Math.max(0, (e.clientX - t.left) / (t.width || 1)));
		return Math.round(this.min + n * (this.max - this.min));
	}
	onDown(e) {
		e.button === 0 && (this.start = {
			x: e.clientX,
			pointerId: e.pointerId
		}, e.currentTarget.setPointerCapture(e.pointerId));
	}
	onMove(e) {
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < bt || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		let t = yt[e.key], n;
		t !== void 0 && (n = this.value + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.value = e, this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, St = Object.entries({
	"primary-color": "blue",
	"accent-color": "yellow",
	"info-color": "blue",
	"success-color": "green",
	"warning-color": "yellow",
	"error-color": "red",
	"state-active-color": "yellow",
	"state-light-active-color": "yellow",
	"state-switch-active-color": "blue",
	"state-cover-active-color": "blue",
	"state-media_player-active-color": "blue",
	"state-humidifier-on-color": "blue",
	"state-vacuum-active-color": "green",
	"state-vacuum-error-color": "red",
	"state-lawn_mower-active-color": "green",
	"state-lawn_mower-error-color": "red",
	"state-fan-active-color": "green",
	"state-climate-heat-color": "red",
	"state-climate-cool-color": "blue",
	"state-climate-heat-cool-color": "green",
	"state-climate-auto-color": "green",
	"state-climate-dry-color": "yellow",
	"state-climate-fan_only-color": "green",
	"state-lock-locked-color": "green",
	"state-lock-locking-color": "yellow",
	"state-lock-unlocking-color": "yellow",
	"state-lock-unlocked-color": "red",
	"state-lock-open-color": "red",
	"state-lock-opening-color": "yellow",
	"state-lock-jammed-color": "red"
}).map(([e, t]) => `--${e}: rgb(var(--fh-${t}));`).join(" "), Ct = class extends F {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { attribute: !1 },
			card: { state: !0 },
			failed: { state: !0 }
		};
	}
	static {
		this.styles = o`
    :host {
      display: block;
      min-width: 0;
      --ha-card-background: var(--fh-surface);
      --card-background-color: var(--fh-surface);
      --primary-background-color: var(--fh-background);
      --ha-card-border-radius: var(--fh-radius);
      --ha-card-border-width: 0;
      --ha-card-box-shadow: var(--fh-shadow);
      --primary-text-color: var(--fh-text);
      --secondary-text-color: var(--fh-text-soft);
      --state-icon-color: var(--fh-text-soft);
      ${a(St)}
    }
    .failed {
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      font-size: 13px;
    }
  `;
	}
	willUpdate(e) {
		e.has("config") && !wt(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? E`${this.card}` : E`<div class="failed">
        ${this.hass ? L(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !wt(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function wt(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
// src/popup/light-controls.ts
var Tt = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], Et = class extends F {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = o`
    .panel {
      display: grid;
      gap: 16px;
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      box-shadow: var(--fh-shadow);
    }
    .row {
      display: grid;
      gap: 6px;
    }
    .caption {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
    }
    .value {
      font-weight: 400;
      color: var(--fh-text-soft);
    }
    fh-slider {
      --slider-height: 52px;
    }
    .power {
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      min-height: 48px;
      border: 0;
      border-radius: var(--fh-radius-control);
      cursor: pointer;
      color: var(--fh-text);
      background: rgba(var(--fh-ink), 0.06);
    }
    .power.on {
      background: rgba(var(--color), 0.2);
    }
    .power:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
  `;
	}
	render() {
		let { hass: e } = this, t = e?.states[this.entity];
		if (!e || !t) return O;
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = U(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = Tt.includes(String(r.color_mode));
		return E`<div class="panel" style="--color:${H(t)}">
      <button
        class="power ${n ? "on" : ""}"
        @click=${() => this.call(n ? "turn_off" : "turn_on")}
      >
        ${L(e, n ? "turn_off" : "turn_on")}
      </button>
      ${Ie(t) ? this.row(L(e, "brightness"), n ? `${a} %` : "–", E`<fh-slider
                label=${L(e, "brightness")}
                value-text="${a} %"
                .value=${n ? a : 0}
                .min=${1}
                @fh-change=${this.change((e) => ({ brightness_pct: e }))}
              ></fh-slider>`) : O}
      ${i.includes("color_temp") ? this.row(L(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", E`<fh-slider
                kind="temperature"
                label=${L(e, "color_temperature")}
                value-text=${typeof c == "number" ? `${c} K` : ""}
                .min=${o}
                .max=${s}
                .value=${typeof c == "number" ? c : (o + s) / 2}
                @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
              ></fh-slider>`) : O}
      ${i.some((e) => Tt.includes(String(e))) ? this.row(L(e, "color"), n && d ? `${Math.round(u)}°` : "–", E`<fh-slider
                kind="hue"
                label=${L(e, "color")}
                value-text="${Math.round(u)}°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>`) : O}
    </div>`;
	}
	row(e, t, n) {
		return E`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
	call(e, t = {}) {
		this.hass?.callService("light", e, {
			entity_id: this.entity,
			...t
		});
	}
}, Dt = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ot = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: kt } = De, At = {}, jt = (e, t = At) => e._$AH = t, Mt = Dt(class extends Ot {
	constructor() {
		super(...arguments), this.key = O;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (jt(e), this.key = t), n;
	}
}), Nt = [
	"controls",
	"members",
	"history",
	"device"
], Pt = [
	"controls",
	"members",
	"history",
	"device"
];
function Ft(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? Pt, ...i?.add ?? r?.add ?? []]
	};
}
function $(e, t) {
	throw Error(`Full House Dashboard: ${e} ${t}`);
}
function It(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Lt(e, t) {
	if (typeof e == "string") Nt.includes(e) || $(t, `must be one of ${Nt.join(", ")} or a section with a type`);
	else switch (It(e) || $(t, "must be a name or a section with a type"), e.type) {
		case "cards":
			Array.isArray(e.cards) || $(t, "needs a list of cards");
			return;
		case "entities":
			Array.isArray(e.entities) || $(t, "needs a list of entities");
			return;
		case "text":
			typeof e.text != "string" && $(t, "needs a text");
			return;
		default: $(t, "has an unknown type; use cards, entities or text");
	}
}
function Rt(e) {
	for (let t of ["hide", "room_order"]) e[t] !== void 0 && !Array.isArray(e[t]) && $(t, "must be a list");
	for (let [t, n] of Object.entries(e.rooms ?? {})) n?.color !== void 0 && !/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(n.color) && $(`rooms.${t}.color`, "must look like \"90, 160, 110\"");
	for (let t of ["domains", "entities"]) for (let [n, r] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let i = r?.[e];
		if (i === void 0) continue;
		let a = `popups.${t}.${n}.${e}`;
		Array.isArray(i) || $(a, "must be a list"), i.forEach((e, t) => Lt(e, `${a}[${t}]`));
	}
}
// src/popup/popup.ts
var zt = {
	climate: [{ type: "target-temperature" }, { type: "climate-hvac-modes" }],
	cover: [{ type: "cover-open-close" }, { type: "cover-position" }],
	media_player: [{ type: "media-player-playback" }, { type: "media-player-volume-slider" }],
	vacuum: [{
		type: "vacuum-commands",
		commands: [
			"start_pause",
			"stop",
			"locate",
			"return_home"
		]
	}],
	fan: [{ type: "toggle" }],
	switch: [{ type: "toggle" }],
	lock: [{ type: "lock-commands" }]
}, Bt = 12, Vt = class extends F {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 }
		};
	}
	static {
		this.styles = o`
    dialog {
      width: min(560px, calc(100vw - 32px));
      max-width: none;
      max-height: min(860px, calc(100dvh - 48px));
      padding: 0;
      border: 0;
      border-radius: var(--fh-radius-popup);
      color: var(--fh-text);
      background: var(--fh-background);
      box-shadow: var(--fh-shadow-popup);
      overflow: hidden;
      font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
      animation: appear 0.18s ease-out;
    }
    dialog::backdrop {
      background: var(--fh-backdrop);
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(16px);
      }
    }
    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 16px 12px;
    }
    .circle {
      display: grid;
      place-items: center;
      flex: none;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      --mdc-icon-size: 23px;
      color: rgba(var(--fh-ink), 0.45);
      background: rgba(var(--fh-ink), 0.06);
    }
    .circle.active {
      color: rgb(var(--color));
      background: rgba(var(--color), 0.2);
    }
    .titles {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 18px;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    /* Focused by the popup itself when its content changes; it is no control. */
    h2:focus {
      outline: none;
    }
    .label {
      font-size: 13px;
      color: var(--fh-text-soft);
    }
    .tool,
    .wide {
      font: inherit;
      color: inherit;
      border: 0;
      cursor: pointer;
      background: rgba(var(--fh-ink), 0.06);
    }
    .tool {
      display: grid;
      place-items: center;
      flex: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      --mdc-icon-size: 20px;
    }
    .wide {
      min-height: 48px;
      border-radius: var(--fh-radius-control);
      font-size: 14px;
      font-weight: 600;
    }
    @media (hover: hover) {
      .tool:hover,
      .wide:hover {
        background: rgba(var(--fh-ink), 0.12);
      }
    }
    button:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
    .body {
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4px 16px 20px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 20px;
    }
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }
    h3 {
      margin: 0 4px;
      font-size: 14px;
      font-weight: 600;
    }
    .text {
      padding: 14px 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      box-shadow: var(--fh-shadow);
      font-size: 14px;
      line-height: 1.5;
      white-space: pre-line;
    }
    @media (max-width: 600px) {
      dialog {
        width: 100vw;
        max-height: calc(100dvh - 24px);
        margin: auto 0 0;
        border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
      }
      .body {
        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      }
    }
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }
  `;
	}
	constructor() {
		super(), this.dashboard = tt, this.stack = [];
	}
	open(e, t) {
		this.dashboard = e, this.stack = [...this.stack, t];
	}
	close() {
		this.renderRoot.querySelector("dialog")?.close();
	}
	updated(e) {
		let t = this.renderRoot.querySelector("dialog");
		t && !t.open && t.showModal(), e.has("stack") && (this.renderRoot.querySelector(".body")?.scrollTo({ top: 0 }), this.renderRoot.querySelector("h2")?.focus());
	}
	render() {
		let { hass: e } = this, t = this.stack[this.stack.length - 1];
		return !e || !t ? O : E`<dialog
      aria-labelledby="title"
      @close=${this.onClose}
      @click=${(e) => {
			e.target === e.currentTarget && this.close();
		}}
    >
      ${"entityId" in t ? this.entity(e, t.entityId) : this.list(e, t)}
    </dialog>`;
	}
	onClose(e) {
		e.target === e.currentTarget && (this.stack = [], this.remove());
	}
	header(e, t, n, r, i) {
		return E`<header>
      ${this.stack.length > 1 ? E`<button
              class="tool"
              aria-label=${L(e, "back")}
              @click=${() => this.stack = this.stack.slice(0, -1)}
            >
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : O}
      ${r}
      <div class="titles">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${i ? E`<button
              class="tool"
              aria-label=${L(e, "more")}
              title=${L(e, "more")}
              @click=${() => this.showDetails(i)}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>` : O}
      <button class="tool" aria-label=${L(e, "close")} @click=${() => this.close()}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </header>`;
	}
	showDetails(e) {
		let t = document.querySelector("home-assistant");
		this.close(), t?.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: e },
			bubbles: !0,
			composed: !0
		}));
	}
	list(e, t) {
		let n = E`<span class="circle"><ha-icon .icon=${t.icon}></ha-icon></span>`;
		return E`${this.header(e, t.title, String(t.entities.length), n)}
      <div class="body">
        <section>${this.entityCards(t.entities, !0)}</section>
        ${t.allOff ? E`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${L(e, "all_lights_off")}
              </button>` : O}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = Ft(t, this.dashboard.popups), i = E`<span
      class="circle ${B(n) ? "active" : ""}"
      style="--color:${H(n)}"
    >
      <ha-icon .icon=${r.icon ?? V(n).icon}></ha-icon>
    </span>`, a = r.title ?? ot(n, t);
		return E`${this.header(e, a, W(e, n), i, t)}
    ${Mt(t, E`<div class="body">
        ${r.sections.map((n) => this.section(e, t, n))}
      </div>`)}`;
	}
	section(e, t, n) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = rt(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? O : this.block(L(e, "single_lights"), this.entityCards(n));
		}
		if (n === "history") return this.block(L(e, "history"), this.card({
			type: "history-graph",
			hours_to_show: 24,
			entities: [t]
		}));
		if (n === "device") {
			let n = Ke(e, t).slice(0, Bt);
			return n.length === 0 ? O : this.block(L(e, "also_on_device"), this.card({
				type: "entities",
				entities: n,
				show_header_toggle: !1
			}));
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities, !0)) : this.block(n.title, E`<div class="text">${n.text}</div>`);
	}
	controls(e, t) {
		let n = R(t);
		if (n === "light") return E`<section>
        <fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>
      </section>`;
		if (n === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let r = zt[n];
		return r ? this.block(void 0, this.card({
			type: "tile",
			entity: t,
			features: r
		})) : O;
	}
	block(e, t) {
		return E`<section>${e ? E`<h3>${e}</h3>` : O}${t}</section>`;
	}
	card(e) {
		return E`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return e.map((e) => E`<fh-entity-card
          .hass=${this.hass}
          .config=${{
			type: "",
			entity: e,
			full_name: t,
			dashboard: this.dashboard
		}}
        ></fh-entity-card>`);
	}
}, Ht = "var(--fh-background)", Ut = "home", Wt = (e) => ({
	type: "heading",
	heading: e,
	heading_style: "title"
});
function Gt(e, t, n) {
	let r = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: L(e, "home"),
		path: Ut,
		icon: "mdi:home",
		type: "sections",
		max_columns: 3,
		background: Ht,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				r("fh-header-card", { grid_options: { columns: "full" } }),
				Wt(L(e, "rooms")),
				...n.map((e) => r("fh-room-card", { room: e.id }))
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [Wt(L(e, "active_now")), r("fh-active-card")]
		}] }
	};
}
function Kt(e, t, n) {
	let r = [
		["lights", n.lights],
		["climate", n.climates],
		["covers", n.covers],
		["media", n.media],
		["devices", n.devices],
		["sensors", [...n.openings, ...n.presence]]
	];
	return {
		title: n.name,
		path: n.id,
		icon: n.icon,
		subview: !0,
		type: "sections",
		max_columns: 3,
		background: Ht,
		sections: [{
			type: "grid",
			column_span: 3,
			cards: [{
				type: "custom:fh-header-card",
				dashboard: t,
				room: n.id,
				grid_options: { columns: "full" }
			}]
		}, ...r.filter(([, e]) => e.length > 0).map(([n, r]) => ({
			type: "grid",
			cards: [Wt(L(e, n)), ...r.map((e) => ({
				type: "custom:fh-entity-card",
				entity: e,
				dashboard: t
			}))]
		}))]
	};
}
function qt(e, t) {
	Rt(e);
	let { rooms: n } = We(t, e);
	return {
		title: e.title ?? L(t, "home"),
		views: [Gt(t, e, n), ...n.map((n) => Kt(t, e, n))]
	};
}
// src/index.ts
var Jt = {
	"fh-slider": xt,
	"fh-light-controls": Et,
	"fh-embedded-card": Ct,
	"fh-popup": Vt,
	"fh-entity-card": ut,
	"fh-room-card": vt,
	"fh-header-card": ft,
	"fh-active-card": it,
	"ll-strategy-dashboard-full-house": class extends HTMLElement {
		static {
			this.noEditor = !0;
		}
		static getCreateSuggestions(e) {
			return {
				title: L(e, "home"),
				icon: "mdi:home"
			};
		}
		static async generate(e, t) {
			return qt(e, t);
		}
	}
};
function Yt() {
	Xe();
	for (let [e, t] of Object.entries(Jt)) customElements.get(e) || customElements.define(e, t);
	window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		description: "Builds itself from your rooms and devices."
	});
}
Yt();
export { Yt as register };
