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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, ee = globalThis, te = ee.trustedTypes, ne = te ? te.emptyScript : "", re = ee.reactiveElementPolyfillSupport, h = (e, t) => e, ie = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ne : null;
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
}, ae = (e, t) => !l(e, t), oe = {
	attribute: !0,
	type: String,
	converter: ie,
	reflect: !1,
	useDefault: !1,
	hasChanged: ae
};
Symbol.metadata ??= Symbol("metadata"), ee.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var g = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = oe) {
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
		return this.elementProperties.get(e) ?? oe;
	}
	static _$Ei() {
		if (this.hasOwnProperty(h("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(h("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(h("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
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
			let i = (n.converter?.toAttribute === void 0 ? ie : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ie : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ae)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
g.elementStyles = [], g.shadowRootOptions = { mode: "open" }, g[h("elementProperties")] = /* @__PURE__ */ new Map(), g[h("finalized")] = /* @__PURE__ */ new Map(), re?.({ ReactiveElement: g }), (ee.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var se = globalThis, ce = (e) => e, _ = se.trustedTypes, le = _ ? _.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ue = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + v, fe = `<${de}>`, y = document, b = () => y.createComment(""), x = (e) => e === null || typeof e != "object" && typeof e != "function", pe = Array.isArray, me = (e) => pe(e) || typeof e?.[Symbol.iterator] == "function", he = "[ 	\n\f\r]", S = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ge = /-->/g, _e = />/g, C = RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ve = /'/g, ye = /"/g, be = /^(?:script|style|textarea|title)$/i, w = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), T = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), xe = /* @__PURE__ */ new WeakMap(), D = y.createTreeWalker(y, 129);
function Se(e, t) {
	if (!pe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return le === void 0 ? t : le.createHTML(t);
}
var Ce = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = S;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === S ? c[1] === "!--" ? o = ge : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = C) : (be.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = C) : o = _e : o === C ? c[0] === ">" ? (o = i ?? S, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? C : c[3] === "\"" ? ye : ve) : o === ye || o === ve ? o = C : o === ge || o === _e ? o = S : (o = C, i = void 0);
		let d = o === C && e[t + 1].startsWith("/>") ? " " : "";
		a += o === S ? n + fe : l >= 0 ? (r.push(s), n.slice(0, l) + ue + n.slice(l) + v + d) : n + v + (l === -2 ? t : d);
	}
	return [Se(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, we = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Ce(t, n);
		if (this.el = e.createElement(l, r), D.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = D.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ue)) {
					let t = u[o++], n = i.getAttribute(e).split(v), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ee : r[1] === "?" ? De : r[1] === "@" ? Oe : A
					}), i.removeAttribute(e);
				} else e.startsWith(v) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (be.test(i.tagName)) {
					let e = i.textContent.split(v), t = e.length - 1;
					if (t > 0) {
						i.textContent = _ ? _.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], b()), D.nextNode(), c.push({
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
function O(e, t, n = e, r) {
	if (t === T) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = x(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = O(e, i._$AS(e, t.values), i, r)), t;
}
var Te = class {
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
		D.currentNode = r;
		let i = D.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new k(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new ke(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = D.nextNode(), a++);
		}
		return D.currentNode = y, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, k = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = O(this, e, t), x(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== T && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? me(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== E && x(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = we.createElement(Se(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Te(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = xe.get(e.strings);
		return t === void 0 && xe.set(e.strings, t = new we(e)), t;
	}
	k(t) {
		pe(this._$AH) || (this._$AH = [], this._$AR());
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
}, A = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = E;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = O(this, e, t, 0), a = !x(e) || e !== this._$AH && e !== T, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = O(this, r[n + o], t, o), s === T && (s = this._$AH[o]), a ||= !x(s) || s !== this._$AH[o], s === E ? e = E : e !== E && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ee = class extends A {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === E ? void 0 : e;
	}
}, De = class extends A {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== E);
	}
}, Oe = class extends A {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = O(this, e, t, 0) ?? E) === T) return;
		let n = this._$AH, r = e === E && n !== E || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== E && (n === E || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, ke = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		O(this, e);
	}
}, Ae = {
	M: ue,
	P: v,
	A: de,
	C: 1,
	L: Ce,
	R: Te,
	D: me,
	V: O,
	I: k,
	H: A,
	N: De,
	U: Oe,
	B: Ee,
	F: ke
};
(0, se.litHtmlPolyfillSupport)?.(we, k), (se.litHtmlVersions ??= []).push("3.3.3");
var je = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new k(t.insertBefore(b(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Me = globalThis, j = class extends g {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = je(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return T;
	}
};
j._$litElement$ = !0, j.finalized = !0, Me.litElementHydrateSupport?.({ LitElement: j }), (0, Me.litElementPolyfillSupport)?.({ LitElement: j }), (Me.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var Ne = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Pe = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Fe = class {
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
}, { I: Ie } = Ae, Le = (e) => e, Re = () => document.createComment(""), M = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new Ie(r.insertBefore(Re(), i), r.insertBefore(Re(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = Le(e).nextSibling;
				Le(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, N = (e, t, n = e) => (e._$AI(t, n), e), ze = {}, Be = (e, t = ze) => e._$AH = t, Ve = (e) => e._$AH, He = (e) => {
	e._$AR(), e._$AA.remove();
}, Ue = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, We = Pe(class extends Fe {
	constructor(e) {
		if (super(e), e.type !== Ne.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = Ve(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = N(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = N(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = N(i[d], a[m]), M(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = N(i[f], a[p]), M(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = Ue(o, p, m), u = Ue(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = M(e, i[d]);
					N(t, a[p]), c[p] = t;
				} else c[p] = N(n, a[p]), M(e, i[d], n), i[t] = null;
				p++;
			} else He(i[f]), f--;
		} else He(i[d]), d++;
		for (; p <= m;) {
			let t = M(e, c[m + 1]);
			N(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && He(e);
		}
		return this.ut = o, Be(e, c), T;
	}
}), Ge = {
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
	card_failed: "Diese Karte lässt sich nicht anzeigen",
	now: "Jetzt",
	target_temperature: "Zieltemperatur",
	heat_to: "Heizen bis",
	cool_to: "Kühlen bis",
	fan_speed: "Lüfterstufe",
	preset: "Voreinstellung",
	swing: "Luftrichtung",
	position: "Position",
	tilt: "Lamellen",
	open: "Öffnen",
	close_cover: "Schliessen",
	stop: "Stopp",
	play: "Abspielen",
	pause: "Pause",
	start: "Start",
	previous: "Zurück",
	next: "Weiter",
	volume: "Lautstärke",
	mute: "Stumm schalten",
	muted: "Stumm",
	louder: "Lauter",
	quieter: "Leiser",
	source: "Quelle",
	return_home: "Zur Station",
	locate: "Suchen",
	suction: "Saugstufe",
	battery: "Batterie",
	lock: "Abschliessen",
	unlock: "Aufschliessen",
	unlock_confirm: "Zum Aufschliessen nochmals tippen",
	lock_needs_code: "Dieses Schloss braucht einen Code. Bediene es in den Home-Assistant-Details.",
	edit_popup: "Pop-up anpassen",
	applies_to: "Gilt für",
	only_this_device: "Nur dieses Gerät",
	all_of_kind: "Alle Geräte dieser Art",
	others_keep_own: "Geräte, die ihren eigenen Inhalt behalten",
	add_text: "Text",
	add_entities: "Entitäten",
	add_cards: "Karte",
	add_another_card: "Weitere Karte",
	text: "Text",
	entities: "Entitäten",
	cards: "Karte",
	entities_by_line: "Entitäten, eine pro Zeile",
	heading_optional: "Überschrift (freiwillig)",
	edit: "Bearbeiten",
	remove: "Entfernen",
	move: "Verschieben",
	show: "Anzeigen",
	hide: "Ausblenden",
	reset: "Auf Standard zurücksetzen",
	save: "Speichern",
	cancel: "Abbrechen",
	discard: "Verwerfen",
	keep_editing: "Weiter bearbeiten",
	discard_question: "Änderungen verwerfen?",
	loading: "Wird geladen …",
	toggle_code: "Zwischen Formular und Code wechseln",
	no_card_editor: "Der Karteneditor von Home Assistant ist hier nicht verfügbar.",
	section_empty: "Dieser Abschnitt ist noch leer. Fülle ihn aus oder entferne ihn.",
	save_failed: "Nicht gespeichert",
	no_connection: "Home Assistant ist nicht erreichbar.",
	not_our_dashboard: "Diese Seite ist kein Full House Dashboard mehr. Vielleicht wurde sie auf manuelle Bearbeitung umgestellt.",
	code_invalid: "Der Code dieser Karte ist noch nicht gültig. Korrigiere ihn oder entferne die Karte.",
	yaml_dashboard: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Ersetze die Pop-ups in deiner Datei damit:",
	strategy_description: "Baut sich aus deinen Räumen und Geräten selbst auf.",
	config_list: "muss eine Liste sein",
	config_color: "muss so aussehen: \"90, 160, 110\"",
	config_section: "muss ein Name oder ein Abschnitt mit einem Typ sein",
	config_section_name: "muss controls, members, history, device oder ein Abschnitt mit einem Typ sein",
	config_section_type: "hat einen unbekannten Typ; möglich sind cards, entities oder text",
	config_cards: "braucht eine Liste von Karten",
	config_entities: "braucht eine Liste von Entitäten wie light.kitchen",
	config_text: "braucht einen Text"
}, Ke = {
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
	card_failed: "This card could not be shown",
	now: "Now",
	target_temperature: "Target temperature",
	heat_to: "Heat to",
	cool_to: "Cool to",
	fan_speed: "Fan speed",
	preset: "Preset",
	swing: "Air direction",
	position: "Position",
	tilt: "Tilt",
	open: "Open",
	close_cover: "Close",
	stop: "Stop",
	play: "Play",
	pause: "Pause",
	start: "Start",
	previous: "Previous",
	next: "Next",
	volume: "Volume",
	mute: "Mute",
	muted: "Muted",
	louder: "Louder",
	quieter: "Quieter",
	source: "Source",
	return_home: "Return to dock",
	locate: "Locate",
	suction: "Suction power",
	battery: "Battery",
	lock: "Lock",
	unlock: "Unlock",
	unlock_confirm: "Tap again to unlock",
	lock_needs_code: "This lock needs a code. Open the Home Assistant details to use it.",
	edit_popup: "Customise popup",
	applies_to: "Applies to",
	only_this_device: "This device only",
	all_of_kind: "All devices of this kind",
	others_keep_own: "Devices that keep their own content",
	add_text: "Text",
	add_entities: "Entities",
	add_cards: "Card",
	add_another_card: "Another card",
	text: "Text",
	entities: "Entities",
	cards: "Card",
	entities_by_line: "Entities, one per line",
	heading_optional: "Heading (optional)",
	edit: "Edit",
	remove: "Remove",
	move: "Move",
	show: "Show",
	hide: "Hide",
	reset: "Reset to default",
	save: "Save",
	cancel: "Cancel",
	discard: "Discard",
	keep_editing: "Keep editing",
	discard_question: "Discard your changes?",
	loading: "Loading …",
	toggle_code: "Switch between form and code",
	no_card_editor: "Home Assistant's card editor is not available here.",
	section_empty: "This section is still empty. Fill it in or remove it.",
	save_failed: "Not saved",
	no_connection: "Home Assistant cannot be reached.",
	not_our_dashboard: "This page is no longer a Full House dashboard. It may have been changed to manual editing.",
	code_invalid: "The code of this card is not valid yet. Correct it or remove the card.",
	yaml_dashboard: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Replace the popups in your file with this:",
	strategy_description: "Builds itself from your rooms and devices.",
	config_list: "must be a list",
	config_color: "must look like \"90, 160, 110\"",
	config_section: "must be a name or a section with a type",
	config_section_name: "must be one of controls, members, history, device or a section with a type",
	config_section_type: "has an unknown type; use cards, entities or text",
	config_cards: "needs a list of cards",
	config_entities: "needs a list of entities such as light.kitchen",
	config_text: "needs a text"
}, qe = {
	en: Ke,
	de: Ge
}, Je = (e) => e.toLowerCase().split("-")[0] ?? "";
function P(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(qe, Je(t)) ? t : "en";
}
function F(e, t) {
	return (qe[Je(P(e))] ?? Ke)[t];
}
// src/core/state.ts
var I = (e) => e.split(".")[0] ?? "", Ye = /* @__PURE__ */ new Set([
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
function Xe(e) {
	return !e || e.state === "unavailable";
}
function L(e) {
	if (!e) return !1;
	if (I(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !Ye.has(e.state);
	}
	return !Ye.has(e.state);
}
var Ze = {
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
}, Qe = {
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
	blind: {
		icon: "mdi:blinds",
		color: "blue"
	},
	shutter: {
		icon: "mdi:window-shutter",
		color: "blue"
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
function $e(e) {
	let t = I(e?.entity_id ?? "");
	if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant" };
	let n = e?.attributes.hvac_modes;
	return t !== "climate" || !Array.isArray(n) || !n.includes("cool") ? {} : {
		icon: "mdi:air-conditioner",
		...(e?.attributes.hvac_action === "cooling" || e?.state === "cool") && { color: "blue" }
	};
}
function et(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? Qe[t] : void 0) ?? Ze[I(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			color: "blue"
		},
		...$e(e)
	}, r = e?.attributes.icon;
	return typeof r == "string" ? {
		...n,
		icon: r
	} : n;
}
function R(e) {
	let t = e?.attributes.rgb_color;
	return [
		"hs",
		"xy",
		"rgb",
		"rgbw",
		"rgbww"
	].includes(String(e?.attributes.color_mode)) && Array.isArray(t) && t.length === 3 && t.every(Number.isFinite) ? t.join(", ") : `var(--fh-${et(e).color})`;
}
function tt(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function nt(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function rt(e, t) {
	if (!t || Xe(t)) return F(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return F(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && I(t.entity_id) === "light") {
		let e = tt(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (I(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${z(e, r)}` : n;
	}
	if (I(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function z(e, t) {
	return `${new Intl.NumberFormat(P(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function it(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = I(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
// src/core/config.ts
var at = [
	"controls",
	"members",
	"history",
	"device"
], B = (e) => typeof e == "string" ? e : e.entity, ot = [
	"controls",
	"members",
	"history",
	"device"
];
function V(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? ot, ...i?.add ?? r?.add ?? []]
	};
}
function st(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ct = (e) => {
	let t = st(e) ? e.entity : e;
	return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
};
function lt(e, t, n) {
	if (typeof e == "string") at.includes(e) || n(t, "config_section_name");
	else {
		if (!st(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(ct) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function ut(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${F(t, n)}`);
	};
	for (let t of ["hide", "room_order"]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(ct) && n("hide", "config_entities");
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(r.color) && n(`rooms.${t}.color`, "config_color");
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => lt(e, `${o}[${t}]`, n));
	}
}
// src/core/home-model.ts
var dt = [
	"90, 160, 110",
	"224, 142, 69",
	"126, 107, 196",
	"64, 156, 190",
	"201, 104, 120",
	"150, 140, 90",
	"88, 124, 200",
	"170, 110, 170"
], ft = [
	"window",
	"door",
	"garage_door",
	"opening"
], pt = [
	"occupancy",
	"presence",
	"motion"
], mt = [
	"vacuum",
	"lawn_mower",
	"fan",
	"humidifier",
	"lock",
	"plant",
	"camera"
], ht = [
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
], gt = /module|target|_pin|moving|still|zone/, _t = 20, H = (e) => e.split(".")[0] ?? "", vt = class {
	constructor(e, t) {
		this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(B));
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
			problems: t.map((e) => e.entity_id).filter((e) => H(e) === "binary_sensor").filter((e) => [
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
		return Object.values(this.hass.areas).filter((e) => !this.config.rooms?.[e.area_id]?.hide).sort((e, t) => n(e.area_id) - n(t.area_id) || e.name.localeCompare(t.name, P(this.hass))).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
			...e,
			color: this.config.rooms?.[e.id]?.color ?? dt[t % dt.length] ?? dt[0]
		}));
	}
	room(e, t) {
		let n = this.hass.areas[e], r = (e) => t.filter((t) => H(t) === e).sort(), i = this.config.rooms?.[e], { lights: a, members: o } = this.lights(r("light")), s = {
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
			openings: r("binary_sensor").filter((e) => ft.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
		let t = e.filter((e) => mt.includes(H(e))), n = new Set(t.filter((e) => H(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => H(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => pt.includes(this.classOf(e))));
		return [...t.filter((e) => !n.has(e)), ...r];
	}
	presence(e) {
		let t = /* @__PURE__ */ new Map(), n = (e) => (gt.test(e) ? 100 : 0) + pt.indexOf(this.classOf(e));
		for (let r of e) {
			if (!pt.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
			t.has(e) && H(n) !== "sensor" || t.set(e, n);
		}
		return [...t.values()];
	}
	weather(e) {
		return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => H(e) === "weather");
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
		return this.siblings(e).some((e) => ht.includes(H(e)) && !t.includes(H(e)));
	}
	belongsToLeadingDevice(e) {
		return this.belongsToOther(e, []);
	}
	isPlantReading(e) {
		return H(e) === "plant" || this.classOf(e) === "moisture";
	}
};
function yt(e, t) {
	return new vt(e, t).build();
}
function bt(e, t) {
	return t.batteries.filter((t) => {
		let n = e.states[t]?.state;
		if (n === void 0) return !1;
		if (H(t) === "binary_sensor") return n === "on";
		let r = Number(n);
		return n.trim() !== "" && Number.isFinite(r) && r <= _t;
	});
}
function xt(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(B);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function St(e, t) {
	let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && H(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
	return Number.isFinite(o) ? Math.round(o) : void 0;
}
// src/core/tokens.ts
var Ct = {
	shared: {
		radius: "20px",
		"radius-control": "14px",
		"radius-chip": "19px",
		"radius-popup": "24px",
		thumb: "#fff",
		"shadow-thumb": "0 0 0 1px rgba(0, 0, 0, 0.25)",
		"radius-thumb": "4px"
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
}, wt = "full-house-tokens";
function Tt(e) {
	return Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" ");
}
function Et() {
	return [`:root { ${Tt(Ct.shared)} ${Tt(Ct.light)} }`, `:root[data-fh-mode="dark"] { ${Tt(Ct.dark)} }`].join("\n");
}
function Dt() {
	if (document.getElementById(wt)) return;
	let e = document.createElement("style");
	e.id = wt, e.textContent = Et(), document.head.append(e);
}
function Ot(e) {
	let t = e.themes?.darkMode ? "dark" : "light";
	document.documentElement.dataset.fhMode !== t && (document.documentElement.dataset.fhMode = t);
}
// src/popup/controller.ts
var U;
function kt() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
function At(e, t, n) {
	U?.isConnected || (U = document.createElement("fh-popup"), kt().appendChild(U)), U.hass = e, U.open(t, n);
}
function jt(e) {
	U?.isConnected && U.hass !== e && (U.hass = e);
}
// src/cards/base-card.ts
var Mt = { type: "custom:full-house" }, Nt = /* @__PURE__ */ new WeakMap();
function Pt(e) {
	return Object.keys(e.entities).filter((e) => e.startsWith("light.")).map((t) => e.states[t]?.attributes.entity_id).join("|");
}
function Ft(e, t) {
	let n = Nt.get(t);
	if (n?.hass === e) return n.home;
	let r = Pt(e), i = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === i && n.groups === r) return n.hass = e, n.home;
	let a = yt(e, t), { entities: o, devices: s, areas: c } = e;
	return Nt.set(t, {
		hass: e,
		groups: r,
		entities: o,
		devices: s,
		areas: c,
		stateCount: i,
		home: a
	}), a;
}
var W = o`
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
`, G = class extends j {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { state: !0 }
		};
	}
	static {
		this.styles = W;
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
		return this.config?.dashboard ?? Mt;
	}
	home(e) {
		return Ft(e, this.dashboard);
	}
	roomOf(e, t) {
		let n = e.entities[t], r = n?.device_id ? e.devices[n.device_id] : void 0, i = n?.area_id ?? r?.area_id;
		return this.home(e).rooms.find((e) => e.id === i);
	}
	popup(e) {
		this.hass && At(this.hass, this.dashboard, e);
	}
	shouldUpdate(e) {
		if (!this.hass || !this.config) return !1;
		if (e.size !== 1 || !e.has("hass")) return !0;
		let t = e.get("hass"), n = this.hass;
		return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.formatEntityState !== n.formatEntityState || this.watched(n).some((e) => t.states[e] !== n.states[e]);
	}
	willUpdate(e) {
		e.has("hass") && this.hass && Ot(this.hass);
	}
	requestUpdate(e, t) {
		super.requestUpdate(e, t), e === "hass" && this.hass && jt(this.hass);
	}
}, It = class extends G {
	static {
		this.styles = [W, o`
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
		if (!e) return E;
		let t = this.watched(e).filter((t) => L(e.states[t]) && !Xe(e.states[t]));
		return t.length === 0 ? w`<div class="surface empty">${F(e, "nothing_active")}</div>` : w`<div class="list">
      ${We(t, (e) => e, (t) => w`<fh-entity-card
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
}, K = {
	TARGET: 1,
	RANGE: 2,
	FAN: 8,
	PRESET: 16,
	SWING: 32
}, q = {
	OPEN: 1,
	CLOSE: 2,
	POSITION: 4,
	STOP: 8,
	TILT_POSITION: 128
}, J = {
	PAUSE: 1,
	VOLUME: 4,
	MUTE: 8,
	PREVIOUS: 16,
	NEXT: 32,
	TURN_ON: 128,
	TURN_OFF: 256,
	VOLUME_STEP: 1024,
	SOURCE: 2048,
	PLAY: 16384
}, Y = {
	PAUSE: 4,
	STOP: 8,
	RETURN: 16,
	SPEED: 32,
	LOCATE: 512,
	START: 8192
}, Lt = {
	SPEED: 1,
	PRESET: 8
};
function X(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
function Rt(e, t, n) {
	let { target_temp_step: r, min_temp: i, max_temp: a } = e.attributes, o = Number(r) > 0 ? Number(r) : .5, s = Number((t + n * o).toFixed(2));
	return Math.min(Number(a ?? 1e400), Math.max(Number(i ?? -1e400), s));
}
// src/core/names.ts
function zt(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Bt(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function Vt(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${zt(t)}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
// src/core/pending.ts
var Ht = 5e3, Ut = class {
	constructor(e) {
		this.host = e, this.chosen = /* @__PURE__ */ new Map(), e.addController(this);
	}
	hostDisconnected() {
		this.forget();
	}
	value(e, t) {
		return this.chosen.get(e) === t && this.chosen.delete(e), this.chosen.get(e) ?? t;
	}
	choose(e, t) {
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), Ht), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
}, Wt = [
	"light",
	"switch",
	"fan",
	"input_boolean"
], Gt = class extends G {
	constructor(...e) {
		super(...e), this.pending = new Ut(this);
	}
	static {
		this.styles = [W, o`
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
	willUpdate(e) {
		super.willUpdate(e);
		let t = e.get("config");
		t && t.entity !== this.config?.entity && this.pending.forget();
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return E;
		let n = e.states[t.entity], r = I(t.entity), i = Bt(n, t.entity), a = t.full_name ? void 0 : this.roomOf(e, t.entity)?.name, o = t.name ?? Vt(i, a), s = Xe(n), c = Wt.includes(r) && !s, l = `circle ${L(n) ? "active" : ""}`, u = w`<ha-icon .icon=${et(n).icon}></ha-icon>`;
		return w`<div class="surface ${s ? "missing" : ""}" style="--color:${R(n)}">
      <div class="head">
        ${c ? w`<button
                class=${l}
                aria-pressed=${n?.state === "on"}
                aria-label="${o}: ${F(e, n?.state === "on" ? "turn_off" : "turn_on")}"
                @click=${() => this.call("homeassistant", "toggle")}
              >
                ${u}
              </button>` : w`<span class=${l}>${u}</span>`}
        <button class="text" @click=${() => this.popup({ entityId: t.entity })}>
          <span class="name">${o}</span>
          <span class="label">${rt(e, n)}</span>
        </button>
      </div>
      ${s || !n ? E : this.control(e, n, o)}
    </div>`;
	}
	control(e, t, n) {
		switch (I(t.entity_id)) {
			case "light": return !nt(t) || t.state !== "on" ? E : w`<fh-slider
          .value=${tt(t) ?? 0}
          .min=${1}
          label="${n}: ${F(e, "brightness")}"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>`;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !X(t, q.POSITION) ? E : w`<fh-slider
          .value=${e}
          label=${n}
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>`;
			}
			case "climate": return this.climateButtons(e, t);
			case "media_player": return !["playing", "paused"].includes(t.state) || !X(t, J.PLAY) && !X(t, J.PAUSE) ? E : w`<div class="buttons">
          <button
            aria-label="${n}: ${F(e, "play_pause")}"
            @click=${() => this.call("media_player", "media_play_pause")}
          >
            <ha-icon .icon=${t.state === "playing" ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
        </div>`;
			default: return E;
		}
	}
	climateButtons(e, t) {
		let n = t.attributes.temperature;
		if (typeof n != "number" || t.state === "off") return E;
		let r = (e) => () => {
			let r = Rt(t, this.pending.value("temperature", n), e);
			this.pending.choose("temperature", r), this.call("climate", "set_temperature", { temperature: r });
		};
		return w`<div class="buttons">
      <button aria-label=${F(e, "decrease")} @click=${r(-1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button @click=${() => this.popup({ entityId: t.entity_id })}>
        ${z(e, this.pending.value("temperature", n))}
      </button>
      <button aria-label=${F(e, "increase")} @click=${r(1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
	}
	call(e, t, n = {}) {
		this.hass?.callService(e, t, {
			entity_id: this.config?.entity,
			...n
		});
	}
};
// src/cards/header-card.ts
function Kt(e) {
	return e < 5 ? "good_night" : e < 11 ? "good_morning" : e < 18 ? "good_afternoon" : "good_evening";
}
var qt = class extends G {
	static {
		this.styles = [W, o`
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
        border-radius: var(--fh-radius-chip);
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
		if (!e) return E;
		let t = this.config?.room ? this.home(e).rooms.find((e) => e.id === this.config?.room) : void 0, n = /* @__PURE__ */ new Date(), r = F(e, Kt(n.getHours())), i = e.user?.name?.split(" ")[0], a = t?.name ?? (i ? `${r}, ${i}` : r), o = new Intl.DateTimeFormat(P(e), {
			weekday: "long",
			day: "numeric",
			month: "long"
		}).format(n), s = t ? this.roomChips(e) : this.homeChips(e);
		return w`<h1>${a}</h1>
      ${t ? E : w`<div class="label">${o}</div>`}
      <div class="chips">${s.map((e) => this.chip(e))}</div>`;
	}
	chip(e) {
		let t = w`<ha-icon .icon=${e.icon}></ha-icon>${e.text}`, { target: n } = e;
		return n ? w`<button
          class="chip surface"
          style="--color:${e.color}"
          @click=${() => this.popup(n)}
        >
          ${t}
        </button>` : w`<span class="chip surface" style="--color:${e.color}">${t}</span>`;
	}
	homeChips(e) {
		let t = this.home(e), n = (t) => t.filter((t) => L(e.states[t])), r = n(t.rooms.flatMap((e) => e.lights)), i = n(t.rooms.flatMap((e) => e.openings)), a = n(t.problems), o = bt(e, t), s = [], c = (t, n, r, i) => {
			if (i.length === 0) return;
			let a = F(e, t === "lights_on" && i.length === 1 ? "light_on" : t);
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
			icon: Jt[l.state] ?? "mdi:weather-partly-cloudy",
			color: "var(--fh-blue)",
			text: `${z(e, u)} ${e.formatEntityState?.(l) ?? ""}`.trim(),
			target: { entityId: l.entity_id }
		}), c("problem", "mdi:alert", "red", a), c("lights_on", "mdi:lightbulb-group", "yellow", r), c("open_now", "mdi:window-open-variant", "yellow", i), c("battery_low", "mdi:battery-alert-variant-outline", "red", o), a.length + i.length + o.length === 0 && s.push({
			icon: "mdi:check-circle",
			color: "var(--fh-green)",
			text: F(e, "all_good")
		}), s;
	}
	roomChips(e) {
		let t = this.home(e).rooms.find((e) => e.id === this.config?.room);
		if (!t) return [];
		let n = [], r = it(e, t.temperature);
		r !== void 0 && t.temperature && n.push({
			icon: "mdi:thermometer",
			color: "var(--fh-red)",
			text: z(e, r),
			target: { entityId: t.temperature }
		});
		let i = it(e, t.humidity);
		i !== void 0 && t.humidity && n.push({
			icon: "mdi:water-percent",
			color: "var(--fh-blue)",
			text: `${Math.round(i)} %`,
			target: { entityId: t.humidity }
		});
		let a = t.presence.find((t) => L(e.states[t]));
		return a && n.push({
			icon: "mdi:motion-sensor",
			color: "var(--fh-green)",
			text: F(e, "presence_on"),
			target: { entityId: a }
		}), n;
	}
}, Jt = {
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
}, Yt = "home", Xt = (e) => `room-${e}`;
function Zt(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
// src/cards/room-card.ts
var Qt = 4, $t = (e) => [
	e.lights,
	e.media,
	e.climates,
	e.covers,
	e.openings,
	e.presence
];
function en(e, t) {
	let n = (t) => Number(!L(e.states[t])), r = $t(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => n(e) - n(t))), i = r.map((e) => e[0]).filter((e) => e !== void 0), a = r.flatMap((e) => e.slice(1));
	return [...i, ...a].slice(0, Qt);
}
var tn = class extends G {
	static {
		this.styles = [W, o`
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
		return [...$t(t).flat(), ...n];
	}
	render() {
		let { hass: e } = this, t = e && this.room(e);
		if (!t) return E;
		let n = [...t.lights, ...t.presence].some((t) => L(e.states[t])), r = it(e, t.temperature);
		return w`<div class="surface" lang=${P(e)}>
      <span class="big ${n ? "active" : ""}" style="--color:${t.color}">
        <ha-icon .icon=${t.icon}></ha-icon>
      </span>
      <button class="open" @click=${() => Zt(this, Xt(t.id))}>
        <span class="name">${t.name}</span>
        ${r === void 0 ? E : w`<span class="label">${z(e, r)}</span>`}
      </button>
      <div class="icons">${en(e, t).map((t) => this.icon(e, t))}</div>
    </div>`;
	}
	icon(e, t) {
		let n = e.states[t], r = I(t) === "light";
		return w`<button
      class="circle ${L(n) ? "active" : ""}"
      style="--color:${R(n)}"
      aria-label="${Bt(n, t)}: ${rt(e, n)}"
      @click=${() => r ? void e.callService("light", "toggle", { entity_id: t }) : this.popup({ entityId: t })}
      @contextmenu=${(e) => {
			e.preventDefault(), this.popup({ entityId: t });
		}}
    >
      <ha-icon .icon=${et(n).icon}></ha-icon>
    </button>`;
	}
}, nn = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, rn = 6, an = class extends j {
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
      border-radius: var(--fh-radius-thumb);
      background: var(--fh-thumb);
      box-shadow: var(--fh-shadow-thumb);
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
		super(), this.pending = new Ut(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.valueText = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return w`<div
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < rn || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		let t = nn[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, on = Object.entries({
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
}).map(([e, t]) => `--${e}: rgb(var(--fh-${t}));`).join(" "), sn = class extends j {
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
      ${a(on)}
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
		e.has("config") && !cn(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? w`${this.card}` : w`<div class="failed">
        ${this.hass ? F(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !cn(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function cn(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
// src/popup/back-button.ts
var ln = "fhPopup", un = 300, dn = (e) => typeof e == "object" && !!e && ln in e, fn = Promise.resolve(), pn = 0;
function mn() {
	let e = (e) => {
		pn === 0 && dn(e) && window.history.back();
	};
	window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
}
var hn = class {
	constructor(e) {
		this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
			dn(e.state) || this.onBack();
		};
	}
	async enter() {
		this.isEntered = !0, pn += 1, await fn, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
	}
	leave() {
		return !this.isEntered || (this.isEntered = !1, --pn, window.removeEventListener("popstate", this.onPopState), !dn(window.history.state)) || (fn = new Promise((e) => {
			let t = () => {
				window.removeEventListener("popstate", t), clearTimeout(n), e();
			}, n = setTimeout(t, un);
			window.addEventListener("popstate", t);
		}), window.history.back()), fn;
	}
	mark() {
		this.isEntered && !dn(window.history.state) && window.history.pushState({ [ln]: !0 }, "");
	}
}, gn = o`
  .panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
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
    gap: 12px;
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
  .buttons {
    display: flex;
    gap: 8px;
  }
  .buttons > * {
    flex: 1;
    min-width: 0;
  }
  button,
  select {
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    min-height: 48px;
    border: 0;
    border-radius: var(--fh-radius-control);
    color: var(--fh-text);
    background: rgba(var(--fh-ink), 0.06);
    cursor: pointer;
    --mdc-icon-size: 22px;
  }
  select {
    width: 100%;
    padding: 0 12px;
  }
  option {
    color: var(--fh-text);
    background: var(--fh-surface);
  }
  button.on {
    background: rgba(var(--color), 0.2);
  }
  button.on ha-icon {
    color: rgb(var(--color));
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media (hover: hover) {
    button:not(.on, :disabled):hover {
      background: rgba(var(--fh-ink), 0.12);
    }
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid rgb(var(--fh-blue));
    outline-offset: 2px;
  }
`, Z = class extends j {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = gn;
	}
	render() {
		let { hass: e } = this, t = e?.states[this.entity];
		if (!e || !t || Xe(t)) return E;
		let n = this.controls(e, t).filter((e) => e !== E);
		return n.length === 0 ? E : w`<div class="panel" style="--color:${R(t)}">${n}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(I(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return w`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e) {
		return e.length === 0 ? E : w`<div class="buttons">
      ${e.map(({ icon: e, label: t, action: n, on: r, disabled: i }) => w`<button
            class=${r ? "on" : ""}
            aria-label=${t}
            title=${t}
            aria-pressed=${r === void 0 ? E : r}
            ?disabled=${i ?? !1}
            @click=${n}
          >
            <ha-icon .icon=${e}></ha-icon>
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i) {
		if (!Array.isArray(t) || t.length < 2) return E;
		let a = t.map(String), o = a.includes(String(n));
		return this.row(e, "", w`<select
        aria-label=${e}
        @change=${(e) => i(e.target.value)}
      >
        ${o ? E : w`<option value="" disabled selected>–</option>`}
        ${a.map((e) => w`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
}, _n = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, vn = class extends Z {
	constructor(...e) {
		super(...e), this.pending = new Ut(this);
	}
	static {
		this.styles = [gn, o`
      .target {
        display: grid;
        place-items: center;
        font-size: 24px;
        font-weight: 600;
      }
    `];
	}
	controls(e, t) {
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${F(e, "now")} ${z(e, r)}` : "";
		return [
			...X(t, K.RANGE) && typeof n.target_temp_low == "number" ? [this.target(e, t, "target_temp_low", F(e, "heat_to"), i), this.target(e, t, "target_temp_high", F(e, "cool_to"), "")] : [this.target(e, t, "temperature", F(e, "target_temperature"), i)],
			this.modes(e, t),
			X(t, K.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : E,
			X(t, K.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : E,
			X(t, K.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : E
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n];
		if (typeof a != "number" || t.state === "off") return n === "temperature" && i ? this.row(i, "", E) : E;
		let o = (e) => () => {
			let r = this.pending.value(n, a);
			this.pending.choose(n, Rt(t, r, e)), this.sendTarget(t, n);
		}, s = (e, t, n) => w`<button aria-label="${r}: ${t}" @click=${o(n)}>
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return this.row(r, i, w`<div class="buttons">
        ${s("mdi:minus", F(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${z(e, this.pending.value(n, a))}</output
        >
        ${s("mdi:plus", F(e, "increase"), 1)}
      </div>`);
	}
	sendTarget(e, t) {
		let n = (t) => this.pending.value(t, Number(e.attributes[t]));
		this.call("set_temperature", t === "temperature" ? { temperature: n(t) } : {
			target_temp_low: n("target_temp_low"),
			target_temp_high: n("target_temp_high")
		});
	}
	modes(e, t) {
		let n = t.attributes.hvac_modes;
		return !Array.isArray(n) || n.length < 2 ? E : this.buttons(n.map(String).map((n) => ({
			icon: _n[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})));
	}
	option(e, t, n, r, i) {
		return this.choice(F(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
}, yn = [
	"curtain",
	"door",
	"gate"
], bn = class extends Z {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = yn.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			X(t, q.POSITION) && typeof n == "number" ? this.slider(F(e, "position"), n, "set_cover_position", "position") : E,
			this.buttons([
				...X(t, q.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: F(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...X(t, q.STOP) ? [{
					icon: "mdi:stop",
					label: F(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...X(t, q.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: F(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			X(t, q.TILT_POSITION) && typeof r == "number" ? this.slider(F(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : E
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, w`<fh-slider
        label=${e}
        value-text="${t} %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
}, xn = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], Sn = class extends Z {
	controls(e, t) {
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = tt(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = xn.includes(String(r.color_mode));
		return [
			w`<button
        class="power ${n ? "on" : ""}"
        @click=${() => this.call(n ? "turn_off" : "turn_on")}
      >
        ${F(e, n ? "turn_off" : "turn_on")}
      </button>`,
			nt(t) ? this.row(F(e, "brightness"), n ? `${a} %` : "–", w`<fh-slider
              label=${F(e, "brightness")}
              value-text="${a} %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : E,
			i.includes("color_temp") ? this.row(F(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", w`<fh-slider
              kind="temperature"
              label=${F(e, "color_temperature")}
              value-text=${typeof c == "number" ? `${c} K` : ""}
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : E,
			i.some((e) => xn.includes(String(e))) ? this.row(F(e, "color"), n && d ? `${Math.round(u)}°` : "–", w`<fh-slider
              kind="hue"
              label=${F(e, "color")}
              value-text="${Math.round(u)}°"
              .max=${360}
              .value=${u}
              @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
            ></fh-slider>`) : E
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
}, Cn = 5e3, wn = class extends Z {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			asking: { state: !0 }
		};
	}
	static {
		this.styles = [gn, o`
      .ask {
        color: var(--fh-surface);
        background: rgb(var(--fh-red));
      }
      .note {
        font-size: 13px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `];
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAsking();
	}
	controls(e, t) {
		return t.attributes.code_format ? [w`<div class="note">${F(e, "lock_needs_code")}</div>`] : ["locked", "locking"].includes(t.state) ? this.asking ? [w`<button class="ask" @click=${this.unlock}>${F(e, "unlock_confirm")}</button>`] : [w`<button @click=${this.ask}>${F(e, "unlock")}</button>`] : [w`<button @click=${() => this.call("lock")}>${F(e, "lock")}</button>`];
	}
	ask() {
		this.asking = !0, this.timer = setTimeout(() => this.stopAsking(), Cn);
	}
	unlock() {
		this.stopAsking(), this.call("unlock");
	}
	stopAsking() {
		clearTimeout(this.timer), this.asking = !1;
	}
}, Tn = {
	"fh-light-controls": Sn,
	"fh-climate-controls": vn,
	"fh-cover-controls": bn,
	"fh-media-controls": class extends Z {
		static {
			this.styles = [gn, o`
      .now {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      img {
        flex: none;
        width: 72px;
        height: 72px;
        object-fit: cover;
        border-radius: var(--fh-radius-control);
      }
      .title {
        font-size: 15px;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .artist {
        font-size: 13px;
        color: var(--fh-text-soft);
        overflow-wrap: anywhere;
      }
      .volume {
        display: flex;
        gap: 8px;
      }
      .volume fh-slider {
        flex: 1;
      }
      .volume button {
        flex: none;
        width: 52px;
      }
    `];
		}
		controls(e, t) {
			return ["off", "standby"].includes(t.state) ? [this.power(e, t, !1)] : [
				this.nowPlaying(t),
				this.playback(e, t),
				this.volume(e, t),
				X(t, J.SOURCE) ? this.choice(F(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e })) : E,
				this.power(e, t, !0)
			];
		}
		nowPlaying(e) {
			let { media_title: t, media_artist: n, media_series_title: r, entity_picture: i } = e.attributes, a = n ?? r;
			return !t && !i ? E : w`<div class="now">
      ${typeof i == "string" ? w`<img
              src=${i}
              alt=""
              @error=${(e) => e.target.remove()}
            />` : E}
      <div>
        <div class="title">${t}</div>
        ${a ? w`<div class="artist">${a}</div>` : E}
      </div>
    </div>`;
		}
		playback(e, t) {
			let n = t.state === "playing", r = [];
			return X(t, J.PREVIOUS) && r.push({
				icon: "mdi:skip-previous",
				label: F(e, "previous"),
				action: () => this.call("media_previous_track")
			}), X(t, n ? J.PAUSE : J.PLAY) && r.push({
				icon: n ? "mdi:pause" : "mdi:play",
				label: F(e, n ? "pause" : "play"),
				action: () => this.call(n ? "media_pause" : "media_play")
			}), X(t, J.NEXT) && r.push({
				icon: "mdi:skip-next",
				label: F(e, "next"),
				action: () => this.call("media_next_track")
			}), this.buttons(r);
		}
		volume(e, t) {
			let n = t.attributes.volume_level, r = t.attributes.is_volume_muted === !0, i = X(t, J.MUTE) ? w`<button
          class=${r ? "on" : ""}
          aria-label=${F(e, "mute")}
          aria-pressed=${r}
          @click=${() => this.call("volume_mute", { is_volume_muted: !r })}
        >
          <ha-icon .icon=${r ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : E;
			if (X(t, J.VOLUME) && typeof n == "number") {
				let t = Math.round(n * 100);
				return this.row(F(e, "volume"), r ? F(e, "muted") : `${t} %`, w`<div class="volume">
          <fh-slider
            label=${F(e, "volume")}
            value-text="${t} %"
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${i}
        </div>`);
			}
			return X(t, J.VOLUME_STEP) ? this.row(F(e, "volume"), r ? F(e, "muted") : "", w`<div class="buttons">
        <button aria-label=${F(e, "quieter")} @click=${() => this.call("volume_down")}>
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button aria-label=${F(e, "louder")} @click=${() => this.call("volume_up")}>
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${i}
      </div>`) : i;
		}
		power(e, t, n) {
			return X(t, n ? J.TURN_OFF : J.TURN_ON) ? w`<button @click=${() => this.call(n ? "turn_off" : "turn_on")}>
      ${F(e, n ? "turn_off" : "turn_on")}
    </button>` : E;
		}
	},
	"fh-vacuum-controls": class extends Z {
		controls(e, t) {
			let n = ["cleaning", "returning"].includes(t.state), r = n && X(t, Y.PAUSE), i = [];
			r ? i.push({
				icon: "mdi:pause",
				label: F(e, "pause"),
				action: () => this.call("pause")
			}) : X(t, Y.START) && i.push({
				icon: "mdi:play",
				label: F(e, "start"),
				disabled: t.state === "cleaning",
				action: () => this.call("start")
			}), X(t, Y.STOP) && i.push({
				icon: "mdi:stop",
				label: F(e, "stop"),
				disabled: !n && t.state !== "paused",
				action: () => this.call("stop")
			}), X(t, Y.RETURN) && i.push({
				icon: "mdi:home-import-outline",
				label: F(e, "return_home"),
				disabled: ["docked", "returning"].includes(t.state),
				action: () => this.call("return_to_base")
			}), X(t, Y.LOCATE) && i.push({
				icon: "mdi:map-marker",
				label: F(e, "locate"),
				action: () => this.call("locate")
			});
			let a = St(e, this.entity);
			return [
				this.buttons(i),
				X(t, Y.SPEED) ? this.choice(F(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : E,
				a === void 0 ? E : this.row(F(e, "battery"), `${a} %`, E)
			];
		}
	},
	"fh-switch-controls": class extends Z {
		controls(e, t) {
			let n = t.state === "on", r = I(this.entity) === "fan", i = Number(t.attributes.percentage ?? 0);
			return [
				w`<button
        class=${n ? "on" : ""}
        @click=${() => this.call(n ? "turn_off" : "turn_on")}
      >
        ${F(e, n ? "turn_off" : "turn_on")}
      </button>`,
				r && X(t, Lt.SPEED) ? this.row(F(e, "fan_speed"), n ? `${Math.round(i)} %` : "–", w`<fh-slider
              label=${F(e, "fan_speed")}
              value-text="${Math.round(i)} %"
              .value=${n ? i : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : E,
				r && X(t, Lt.PRESET) ? this.choice(F(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : E
			];
		}
	},
	"fh-lock-controls": wn
}, En = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"switch",
	"input_boolean",
	"fan",
	"humidifier",
	"lock",
	"weather"
]), Dn = (e) => En.has(I(e));
function On(e, t) {
	switch (I(t)) {
		case "light": return w`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
		case "climate": return w`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
		case "cover": return w`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
		case "media_player": return w`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
		case "vacuum": return w`<fh-vacuum-controls .hass=${e} .entity=${t}></fh-vacuum-controls>`;
		case "switch":
		case "input_boolean":
		case "fan":
		case "humidifier": return w`<fh-switch-controls .hass=${e} .entity=${t}></fh-switch-controls>`;
		case "lock": return w`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
		default: return E;
	}
}
// node_modules/lit-html/directives/keyed.js
var kn = Pe(class extends Fe {
	constructor() {
		super(...arguments), this.key = E;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (Be(e), this.key = t), n;
	}
}), An = o`
  button,
  input,
  textarea {
    font: inherit;
    font-size: 14px;
    color: var(--fh-text);
    border: 0;
    border-radius: var(--fh-radius-control);
    background: rgba(var(--fh-ink), 0.06);
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 14px;
    font-weight: 600;
    cursor: pointer;
    --mdc-icon-size: 20px;
  }
  button.icon {
    flex: none;
    width: 44px;
    padding: 0;
  }
  button.primary {
    color: var(--fh-surface);
    background: rgb(var(--fh-blue));
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  input,
  textarea {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
  }
  textarea {
    min-height: 96px;
    line-height: 1.5;
    resize: vertical;
  }
  label {
    display: grid;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .grow {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .note {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--fh-text-soft);
  }
  :focus-visible {
    outline: 2px solid rgb(var(--fh-blue));
    outline-offset: 2px;
  }
`, jn = 5e3, Mn;
function Nn() {
	return Mn ??= Pn().then((e) => (e.cardEditor || (Mn = void 0), e)), Mn;
}
async function Pn() {
	try {
		await Promise.race([Fn(), In()]);
	} catch (e) {
		console.warn("Full House Dashboard: Home Assistant's card editor is not available", e);
	}
	let e = (e) => customElements.get(e) !== void 0;
	return {
		picker: e("hui-card-picker"),
		cardEditor: e("hui-card-element-editor"),
		form: e("ha-form"),
		yaml: e("ha-yaml-editor")
	};
}
async function Fn() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var In = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), jn)), Ln = {
	config: { views: [] },
	editMode: !0
}, Rn = { views: [] }, zn = class extends j {
	static {
		this.properties = {
			hass: { attribute: !1 },
			cards: { attribute: !1 },
			elements: { state: !0 },
			selected: { state: !0 },
			revision: { state: !0 },
			isInvalid: { state: !0 }
		};
	}
	static {
		this.styles = [An, o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      hui-card-picker {
        display: block;
      }
    `];
	}
	constructor() {
		super(), this.isCodeInvalid = !1, this.codeListener = {
			capture: !0,
			handleEvent: (e) => {
				let { isValid: t } = e.detail;
				t !== void 0 && (this.isCodeInvalid = !t, t ? this.isInvalid && this.changeCards(this.cards) : this.reportInvalid());
			}
		}, this.cards = [], this.selected = 0, this.revision = 0, this.isInvalid = !1;
	}
	connectedCallback() {
		super.connectedCallback(), Nn().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return E;
		if (!t) return w`<p class="note">${F(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return w`${this.cards.length > 0 ? this.list(e) : E}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? w`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${F(e, "add_another_card")}
            </button>` : E}`;
	}
	list(e) {
		return this.cards.map((t, n) => w`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? w`<button
                  class="icon"
                  aria-label="${F(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil"></ha-icon>
                </button>` : E}
          <button
            class="icon"
            aria-label="${F(e, "remove")}: ${t.type}"
            ?disabled=${this.isInvalid && n !== this.selected}
            @click=${() => this.removeCard(n)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`);
	}
	picker(e, t) {
		return t.picker ? w`<hui-card-picker
      .hass=${e}
      .lovelace=${Rn}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? w`<hui-card-element-editor
        .hass=${e}
        .lovelace=${Ln}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			t && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${F(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? w`${kn(this.revision, w`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && Bn(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : w`<p class="note">${F(e, "no_card_editor")}</p>`;
	}
	toggleMode() {
		this.renderRoot.querySelector("hui-card-element-editor")?.toggleMode?.();
	}
	add(e) {
		this.selected = this.cards.length, this.changeCards([...this.cards, e]);
	}
	removeCard(e) {
		this.select(0), this.changeCards(this.cards.filter((t, n) => n !== e));
	}
	changeCards(e) {
		this.cards = e, this.isInvalid = this.isCodeInvalid, this.report();
	}
	reportInvalid() {
		this.isInvalid = !0, this.report();
	}
	select(e) {
		this.selected = e, this.isCodeInvalid = !1, this.revision += 1;
	}
	report() {
		this.dispatchEvent(new CustomEvent("fh-cards-changed", { detail: {
			cards: this.cards,
			isValid: !this.isInvalid
		} }));
	}
}, Bn = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "", Vn = "custom:full-house", Q = class extends Error {
	constructor(e, t) {
		super(t), this.reason = e;
	}
};
function Hn() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function Un(e) {
	if (e instanceof Q) return e;
	let t = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return new Q(/not supported/i.test(t) ? "yaml" : "other", t);
}
async function Wn(e, t, n) {
	try {
		if (!e.callWS) throw new Q("other", F(e, "no_connection"));
		let r = await e.callWS({
			type: "lovelace/config",
			url_path: t
		});
		if (r.strategy?.type !== Vn) throw new Q("other", F(e, "not_our_dashboard"));
		let i = { ...r.strategy }, a = n(i.popups);
		return a ? i.popups = a : delete i.popups, ut(i, e), await e.callWS({
			type: "lovelace/config/save",
			url_path: t,
			config: {
				...r,
				strategy: i
			}
		}), i;
	} catch (e) {
		throw Un(e);
	}
}
// src/core/popup-edit.ts
function Gn(e, t, n) {
	return V(e, n === "entities" ? t : { domains: t?.domains }).sections;
}
function Kn(e, t, n) {
	return V(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
function qn(e, t) {
	let n = er(e, t), r = t.filter((e) => !n.includes(e));
	return [...n.map((e) => ({
		section: e,
		isVisible: !0
	})), ...r.map((e) => ({
		section: e,
		isVisible: !1
	}))].map((e, t) => ({
		key: t,
		...e
	}));
}
var Jn = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function Yn(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var Xn = (e) => e?.sections !== void 0 || e?.add !== void 0;
function Zn(e, t) {
	return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && I(t) === I(e) && Xn(n)).length;
}
function Qn(e, t, n, r, i) {
	let a = I(t), o = rr(er(r, i), er(Kn(t, e, n), i)), s = o ? {} : { sections: r }, c = { ...e?.entities }, l = { ...e?.domains };
	if (c[t] = tr(c[t]), n === "domains") {
		l[a] = {
			...tr(l[a]),
			...s
		};
		for (let [t, n] of Object.entries(c)) {
			if (I(t) !== a || !Xn(n)) continue;
			let r = V(t, e).sections;
			rr(r, V(t, {
				domains: l,
				entities: c
			}).sections) || (c[t] = {
				...tr(n),
				sections: r
			});
		}
	} else {
		let e = !o && (l[a]?.add?.length ?? 0) > 0;
		c[t] = {
			...c[t],
			...s,
			...e && { add: [] }
		};
	}
	return nr({
		domains: nr(l),
		entities: nr(c)
	});
}
function $n(e, t) {
	return at.filter((n) => (n !== "controls" || t) && (n !== "members" || I(e) === "light"));
}
var er = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function tr(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function nr(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var rr = (e, t) => JSON.stringify(e) === JSON.stringify(t), ir = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, ar = /^(true|false|null|yes|no|on|off|y|n)$/i;
function or(e) {
	return typeof e == "string" ? ir.test(e) && !ar.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
var sr = (e) => Object.keys(e).length === 0;
function $(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${or(e)}`;
	if (sr(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${$(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !sr(r) ? `${t}${or(e)}:\n${$(r, n)}` : `${t}${or(e)}: ${$(r)}`).join("\n");
}
// src/popup/editor/section-editor.ts
var cr = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}];
function lr(e) {
	return e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0;
}
var ur = class extends j {
	constructor(...e) {
		super(...e), this.isValid = !0;
	}
	static {
		this.properties = {
			hass: { attribute: !1 },
			section: { attribute: !1 },
			hasForm: { state: !0 },
			entityLines: { state: !0 }
		};
	}
	static {
		this.styles = [An, o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), Nn().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? E : w`<label>
        ${F(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return w`<label>
        ${F(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return w`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return w`<p class="note">${F(e, "loading")}</p>`;
		let n = t.entities.map(B);
		return this.hasForm ? w`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${cr}
        .computeLabel=${(t) => F(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : w`<label>
      ${F(e, "entities_by_line")}
      <textarea
        .value=${this.entityLines ?? n.join("\n")}
        @input=${(e) => {
			this.entityLines = e.target.value, this.change({
				...t,
				entities: this.entityLines.split(/\s+/).filter(Boolean)
			});
		}}
      ></textarea>
    </label>`;
	}
	changeTitle(e) {
		let t = { ...this.section };
		e.trim() === "" ? delete t.title : t.title = e, this.change(t);
	}
	change(e, t = this.isValid) {
		this.isValid = t, this.section = e, this.dispatchEvent(new CustomEvent("fh-section-changed", { detail: {
			section: e,
			isValid: t
		} }));
	}
}, dr = {
	controls: "controls",
	members: "single_lights",
	history: "history",
	device: "also_on_device"
}, fr = [
	{
		section: {
			type: "text",
			text: ""
		},
		icon: "mdi:text"
	},
	{
		section: {
			type: "entities",
			entities: []
		},
		icon: "mdi:format-list-bulleted"
	},
	{
		section: {
			type: "cards",
			cards: []
		},
		icon: "mdi:card-outline"
	}
], pr = class extends j {
	static {
		this.properties = {
			hass: { attribute: !1 },
			dashboard: { attribute: !1 },
			entity: { type: String },
			scope: { state: !0 },
			items: { state: !0 },
			opened: { state: !0 },
			isDirty: { state: !0 },
			isAsking: { state: !0 },
			isSaving: { state: !0 },
			message: { state: !0 },
			yaml: { state: !0 },
			announcement: { state: !0 },
			draggedKey: { state: !0 }
		};
	}
	static {
		this.styles = [An, o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
      }
      fieldset {
        margin: 0;
        padding: 0;
        border: 0;
        display: grid;
        gap: 4px;
      }
      legend {
        padding: 0 0 4px;
        font-size: 14px;
        font-weight: 600;
      }
      fieldset label {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
        font-size: 14px;
        font-weight: 400;
      }
      input[type="radio"] {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: rgb(var(--fh-blue));
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
      li {
        padding: 6px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      li.dragged {
        box-shadow: var(--fh-shadow-popup);
      }
      li .row {
        flex-wrap: nowrap;
      }
      .grow {
        font-size: 14px;
        font-weight: 600;
      }
      .hidden .grow {
        font-weight: 400;
        color: var(--fh-text-soft);
      }
      .handle {
        cursor: grab;
        touch-action: none;
      }
      li button {
        background: none;
      }
      fh-section-editor {
        /* Home Assistant's elements inside must not rise above the footer. */
        isolation: isolate;
        padding: 12px 8px 8px;
      }
      .add button {
        flex: 1;
      }
      .footer {
        position: sticky;
        bottom: 0;
        z-index: 1;
        margin: 0 -16px;
        padding: 12px 16px calc(20px + env(safe-area-inset-bottom, 0px));
        background: var(--fh-background);
        display: grid;
        gap: 10px;
      }
      .footer .row button {
        flex: 1;
      }
      .problem {
        margin: 0;
        font-size: 14px;
        line-height: 1.5;
      }
      pre {
        margin: 0;
        padding: 12px;
        max-height: 220px;
        overflow: auto;
        user-select: all;
        font-size: 12px;
        border-radius: var(--fh-radius-control);
        background: var(--fh-surface);
      }
      .announcement {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    `];
	}
	constructor() {
		super(), this.urlPath = Hn(), this.onUnload = (e) => e.preventDefault(), this.onDrag = (e) => {
			if (this.draggedKey === void 0) return;
			let t = [...this.renderRoot.querySelectorAll("li")].filter((e) => Number(e.dataset.key) !== this.draggedKey).filter((t) => {
				let { top: n, height: r } = t.getBoundingClientRect();
				return n + r / 2 < e.clientY;
			});
			this.move(this.draggedKey, t.length);
		}, this.stopDragging = () => {
			this.draggedKey = void 0, window.removeEventListener("pointermove", this.onDrag), window.removeEventListener("pointerup", this.stopDragging), window.removeEventListener("pointercancel", this.stopDragging);
		}, this.scope = "entities", this.items = [], this.isDirty = !1, this.isAsking = !1, this.isSaving = !1, this.message = "", this.yaml = "", this.announcement = "";
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopDragging(), window.removeEventListener("beforeunload", this.onUnload);
	}
	willUpdate(e) {
		e.has("entity") && this.load(), e.has("isDirty") && (this.isDirty ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload)), e.has("isSaving") && (this.inert = this.isSaving);
	}
	render() {
		let { hass: e } = this;
		return e ? w`${this.scopes(e)}
      <ul @keydown=${this.onKey}>
        ${We(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${fr.map(({ section: t, icon: n }) => w`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${F(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${F(e, "reset")}
      </button>
      ${this.footer(e)}` : E;
	}
	scopes(e) {
		let t = I(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => w`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = Zn(this.entity, this.dashboard.popups);
		return w`<fieldset>
      <legend>${F(e, "applies_to")}</legend>
      ${r("entities", F(e, "only_this_device"))}
      ${r("domains", `${F(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? w`<p class="note">${F(e, "others_keep_own")}: ${i}</p>` : E}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => w`<button
        class="icon"
        aria-label="${F(e, n)}: ${a}"
        title=${F(e, n)}
        aria-expanded=${i === void 0 ? E : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return w`<li
      data-key=${n}
      class="${i ? "" : "hidden"} ${this.draggedKey === n ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${F(e, "move")}: ${a}"
          title=${F(e, "move")}
          @pointerdown=${(e) => this.startDragging(e, n)}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${typeof r == "string" ? s(i ? "mdi:eye" : "mdi:eye-off", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : w`${s(o ? "mdi:chevron-up" : "mdi:pencil", "edit", () => this.open(o ? void 0 : n), o)}
              ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? w`<fh-section-editor
              .hass=${e}
              .section=${r}
              @fh-section-changed=${(e) => this.change(n, {
			section: e.detail.section,
			isInvalid: e.detail.isValid === !1
		})}
            ></fh-section-editor>` : E}
    </li>`;
	}
	footer(e) {
		return this.isAsking ? w`<div class="footer" role="alert">
        <p class="problem">${F(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${F(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${F(e, "discard")}</button>
        </div>
      </div>` : w`<div class="footer">
      ${this.message ? w`<p class="problem" role="alert">${this.message}</p>` : E}
      ${this.yaml ? w`<pre tabindex="0">${this.yaml}</pre>` : E}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${F(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${F(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? F(t, dr[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || F(t, "text") : e.type === "entities" ? F(t, "entities") : [F(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		return $n(this.entity, Dn(this.entity));
	}
	load() {
		let { popups: e } = this.dashboard;
		this.items = qn(Gn(this.entity, e, this.scope), this.available()), this.opened = void 0;
	}
	changeScope(e) {
		this.scope = e, this.isDirty || this.load();
	}
	setItems(e) {
		this.items = e, this.isDirty = !0, this.message = "", this.yaml = "";
	}
	change(e, t) {
		this.setItems(this.items.map((n) => n.key === e ? {
			...n,
			...t
		} : n));
	}
	open(e) {
		let t = this.items.some((e) => e.key === this.opened && e.isInvalid);
		return t ? this.message = this.hass ? F(this.hass, "code_invalid") : "" : this.opened = e, !t;
	}
	add(e) {
		let t = Math.max(-1, ...this.items.map((e) => e.key)) + 1;
		this.open(t) && (this.setItems([...this.items, {
			key: t,
			section: e,
			isVisible: !0
		}]), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-key="${t}"]`)?.scrollIntoView?.({ block: "nearest" })));
	}
	removeItem(e) {
		this.setItems(this.items.filter((t) => t.key !== e));
	}
	automatic() {
		return qn(Kn(this.entity, this.dashboard.popups, this.scope), this.available());
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(Jn(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		let n = this.items.findIndex((t) => t.key === e), r = Math.min(this.items.length - 1, Math.max(0, t));
		n !== r && (this.setItems(Yn(this.items, n, r)), this.announcement = `${this.label(this.items[r].section)}: ${r + 1} / ${this.items.length}`);
	}
	onKey(e) {
		let t = e.target, n = {
			ArrowUp: -1,
			ArrowDown: 1
		}[e.key];
		if (n === void 0 || !t.classList.contains("handle")) return;
		e.preventDefault();
		let r = Number(t.closest("li")?.dataset.key);
		this.move(r, this.items.findIndex((e) => e.key === r) + n), this.updateComplete.then(() => t.focus());
	}
	startDragging(e, t) {
		e.button === 0 && (this.draggedKey = t, window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stopDragging), window.addEventListener("pointercancel", this.stopDragging));
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && lr(e));
		if (t) {
			this.opened = t.key, this.message = F(e, "section_empty");
			return;
		}
		let n = Jn(this.items), r = (e) => Qn(e, this.entity, this.scope, n, this.available());
		this.isSaving = !0;
		try {
			this.finish(await Wn(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof Q && t.reason === "yaml", i = t instanceof Error ? t.message : String(t);
			this.message = n ? F(e, "yaml_dashboard") : `${F(e, "save_failed")}: ${i}`, n && (this.yaml = $({ popups: r(this.dashboard.popups) ?? {} }));
		} finally {
			this.isSaving = !1;
		}
	}
	cancel() {
		this.isDirty ? this.isAsking = !0 : this.finish();
	}
	finish(e) {
		this.isDirty = !1, this.isAsking = !1, this.dispatchEvent(new CustomEvent("fh-editor-close", { detail: { dashboard: e } }));
	}
}, mr = 12, hr = class extends j {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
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
    .edit {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: var(--fh-text-soft);
      background: none;
      --mdc-icon-size: 18px;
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
    /* The buttons of the editor stick to the bottom edge and bring their own space. */
    .body.editing {
      padding-bottom: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }
  `;
	}
	constructor() {
		super(), this.dashboard = Mt, this.backButton = new hn(() => this.goBack()), this.path = "", this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), window.removeEventListener("location-changed", this.onNavigate), this.backButton.leave();
	}
	open(e, t) {
		this.dashboard = e, this.stack = [...this.stack, t];
	}
	close() {
		this.isClosing = !0, this.renderRoot.querySelector("dialog")?.close();
	}
	goBack() {
		this.canLeaveEditor() ? this.isEditing || this.stack.length > 1 ? (this.isEditing ? this.isEditing = !1 : this.stack = this.stack.slice(0, -1), this.backButton.mark()) : this.close() : this.backButton.mark();
	}
	onCancel(e) {
		e.target === e.currentTarget && (this.isEditing || this.stack.length !== 1) && (e.preventDefault(), this.goBack());
	}
	requestClose() {
		this.canLeaveEditor() && this.close();
	}
	canLeaveEditor() {
		let e = this.renderRoot.querySelector("fh-popup-editor");
		return !e?.isDirty || (e.isAsking = !0, !1);
	}
	updated(e) {
		let t = this.renderRoot.querySelector("dialog");
		t && !t.open && t.showModal(), (e.has("stack") || e.has("isEditing")) && (this.renderRoot.querySelector(".body")?.scrollTo({ top: 0 }), this.renderRoot.querySelector("h2")?.focus());
	}
	render() {
		let { hass: e } = this, t = this.stack[this.stack.length - 1];
		return !e || !t ? E : w`<dialog
      aria-labelledby="title"
      @close=${this.onClose}
      @cancel=${this.onCancel}
      @click=${(e) => {
			e.target === e.currentTarget && !this.isEditing && this.close();
		}}
    >
      ${"entityId" in t ? this.entity(e, t.entityId) : this.list(e, t)}
    </dialog>`;
	}
	onClose(e) {
		e.target === e.currentTarget && (!this.isClosing && (this.isEditing || this.stack.length > 1) ? (e.currentTarget.showModal(), this.renderRoot.querySelector("h2")?.focus(), this.goBack()) : (this.stack = [], this.isEditing = !1, this.remove()));
	}
	header(e, t, n, r, i) {
		return w`<header>
      ${this.stack.length > 1 || this.isEditing ? w`<button class="tool" aria-label=${F(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : E}
      ${r}
      <div class="titles">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${i && !this.isEditing ? w`<button
              class="tool"
              aria-label=${F(e, "more")}
              title=${F(e, "more")}
              @click=${() => void this.showDetails(i)}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>` : E}
      <button class="tool" aria-label=${F(e, "close")} @click=${this.requestClose}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </header>`;
	}
	async showDetails(e) {
		let t = document.querySelector("home-assistant");
		this.close(), await this.backButton.leave(), t?.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: e },
			bubbles: !0,
			composed: !0
		}));
	}
	list(e, t) {
		let n = w`<span class="circle"><ha-icon .icon=${t.icon}></ha-icon></span>`;
		return w`${this.header(e, t.title, String(t.entities.length), n)}
      <div class="body">
        <section>${this.entityCards(t.entities, !0)}</section>
        ${t.allOff ? w`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${F(e, "all_lights_off")}
              </button>` : E}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = V(t, this.dashboard.popups), i = w`<span
      class="circle ${L(n) ? "active" : ""}"
      style="--color:${R(n)}"
    >
      <ha-icon .icon=${r.icon ?? et(n).icon}></ha-icon>
    </span>`, a = r.title ?? Bt(n, t);
		return w`${this.header(e, a, rt(e, n), i, t)}
    ${kn(t, w`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, r.sections)}
      </div>`)}`;
	}
	content(e, t, n) {
		return w`${n.map((n) => this.section(e, t, n))}
    ${e.user?.is_admin ? w`<button class="wide edit" @click=${() => this.isEditing = !0}>
            <ha-icon icon="mdi:tune-variant"></ha-icon>${F(e, "edit_popup")}
          </button>` : E}`;
	}
	editor(e) {
		return w`<fh-popup-editor
      .hass=${this.hass}
      .dashboard=${this.dashboard}
      .entity=${e}
      @fh-editor-close=${(e) => {
			this.dashboard = e.detail.dashboard ?? this.dashboard, this.isEditing = !1;
		}}
    ></fh-popup-editor>`;
	}
	section(e, t, n) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = Ft(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? E : this.block(F(e, "single_lights"), this.entityCards(n));
		}
		if (n === "history") return this.block(F(e, "history"), this.card({
			type: "history-graph",
			hours_to_show: 24,
			entities: [t]
		}));
		if (n === "device") {
			let n = xt(e, t, this.dashboard.hide).slice(0, mr);
			return n.length === 0 ? E : this.block(F(e, "also_on_device"), this.card({
				type: "entities",
				entities: n,
				show_header_toggle: !1
			}));
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(B), !0)) : this.block(n.title, w`<div class="text">${n.text}</div>`);
	}
	controls(e, t) {
		if (I(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = On(e, t);
		return n === E ? E : this.block(void 0, n);
	}
	block(e, t) {
		return w`<section>${e ? w`<h3>${e}</h3>` : E}${t}</section>`;
	}
	card(e) {
		return w`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return e.map((e) => w`<fh-entity-card
          .hass=${this.hass}
          .config=${{
			type: "",
			entity: e,
			full_name: t,
			dashboard: this.dashboard
		}}
        ></fh-entity-card>`);
	}
}, gr = "var(--fh-background)", _r = (e) => ({
	type: "heading",
	heading: e,
	heading_style: "title"
});
function vr(e, t, n) {
	let r = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: F(e, "home"),
		path: Yt,
		icon: "mdi:home",
		type: "sections",
		max_columns: 3,
		background: gr,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				r("fh-header-card", { grid_options: { columns: "full" } }),
				_r(F(e, "rooms")),
				...n.map((e) => r("fh-room-card", { room: e.id }))
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [_r(F(e, "active_now")), r("fh-active-card")]
		}] }
	};
}
function yr(e, t, n) {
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
		path: Xt(n.id),
		icon: n.icon,
		subview: !0,
		type: "sections",
		max_columns: 3,
		background: gr,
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
			cards: [_r(F(e, n)), ...r.map((e) => ({
				type: "custom:fh-entity-card",
				entity: e,
				dashboard: t
			}))]
		}))]
	};
}
function br(e, t) {
	ut(e, t);
	let { rooms: n } = yt(t, e);
	return {
		title: e.title ?? F(t, "home"),
		views: [vr(t, e, n), ...n.map((n) => yr(t, e, n))]
	};
}
var xr = class extends HTMLElement {
	static {
		this.noEditor = !0;
	}
	static getCreateSuggestions(e) {
		return {
			title: F(e, "home"),
			icon: "mdi:home"
		};
	}
	static async generate(e, t) {
		return br(e, t);
	}
}, Sr = {
	"fh-slider": an,
	...Tn,
	"fh-popup-editor": pr,
	"fh-section-editor": ur,
	"fh-cards-editor": zn,
	"fh-embedded-card": sn,
	"fh-popup": hr,
	"fh-entity-card": Gt,
	"fh-room-card": tn,
	"fh-header-card": qt,
	"fh-active-card": It,
	"ll-strategy-dashboard-full-house": xr
};
function Cr() {
	Dt(), mn();
	for (let [e, t] of Object.entries(Sr)) customElements.get(e) || customElements.define(e, t);
	window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		get description() {
			return F({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
Cr();
export { Cr as register };
