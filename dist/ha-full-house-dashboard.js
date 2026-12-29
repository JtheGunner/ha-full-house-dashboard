/*!
# Third-party notices

The built file `dist/ha-full-house-dashboard.js` contains the parts below. The build copies this document to the top of that file, so that the licences travel with it.

| Part                                                      | Copyright                        | License                   |
| --------------------------------------------------------- | -------------------------------- | ------------------------- |
| [Figtree](https://github.com/erikdkennedy/figtree) (font) | 2022 The Figtree Project Authors | SIL Open Font License 1.1 |
| [Outfit](https://github.com/Outfitio/Outfit-Fonts) (font) | 2021 The Outfit Project Authors  | SIL Open Font License 1.1 |
| [Lit](https://lit.dev)                                    | 2017 Google LLC                  | BSD 3-Clause              |

The fonts are unchanged subsets as published by [Fontsource](https://fontsource.org).

## Figtree and Outfit

```text
Copyright 2022 The Figtree Project Authors (https://github.com/erikdkennedy/figtree)
Copyright 2021 The Outfit Project Authors (https://github.com/Outfitio/Outfit-Fonts)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

## Lit

```text
BSD 3-Clause License

Copyright (c) 2017 Google LLC. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
*/
// node_modules/@lit/reactive-element/css-tag.js
var ee = globalThis, te = ee.ShadowRoot && (ee.ShadyCSS === void 0 || ee.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, re = Symbol(), ce = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== re) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (te && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = ce.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && ce.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, re), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, re), s = (e, t) => {
	if (te) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = ee.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, c = te ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, e = globalThis, t = e.trustedTypes, ne = t ? t.emptyScript : "", n = e.reactiveElementPolyfillSupport, ie = (e, t) => e, ae = {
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
}, oe = (e, t) => !l(e, t), se = {
	attribute: !0,
	type: String,
	converter: ae,
	reflect: !1,
	useDefault: !1,
	hasChanged: oe
};
Symbol.metadata ??= Symbol("metadata"), e.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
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
		if (this.hasOwnProperty(ie("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(ie("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ie("properties"))) {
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
			let i = (n.converter?.toAttribute === void 0 ? ae : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ae : e.converter;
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
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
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
h.elementStyles = [], h.shadowRootOptions = { mode: "open" }, h[ie("elementProperties")] = /* @__PURE__ */ new Map(), h[ie("finalized")] = /* @__PURE__ */ new Map(), n?.({ ReactiveElement: h }), (e.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var r = globalThis, le = (e) => e, ue = r.trustedTypes, de = ue ? ue.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, et = "$lit$", g = `lit$${Math.random().toFixed(9).slice(2)}$`, tt = "?" + g, nt = `<${tt}>`, _ = document, rt = () => _.createComment(""), v = (e) => e === null || typeof e != "object" && typeof e != "function", it = Array.isArray, at = (e) => it(e) || typeof e?.[Symbol.iterator] == "function", ot = "[ 	\n\f\r]", st = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ct = /-->/g, lt = />/g, y = RegExp(`>|${ot}(?:([^\\s"'>=/]+)(${ot}*=${ot}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ut = /'/g, dt = /"/g, en = /^(?:script|style|textarea|title)$/i, tn = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), b = tn(1), nn = tn(2), x = Symbol.for("lit-noChange"), S = Symbol.for("lit-nothing"), rn = /* @__PURE__ */ new WeakMap(), C = _.createTreeWalker(_, 129);
function an(e, t) {
	if (!it(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return de === void 0 ? t : de.createHTML(t);
}
var on = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = st;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === st ? c[1] === "!--" ? o = ct : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = y) : (en.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = y) : o = lt : o === y ? c[0] === ">" ? (o = i ?? st, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? y : c[3] === "\"" ? dt : ut) : o === dt || o === ut ? o = y : o === ct || o === lt ? o = st : (o = y, i = void 0);
		let d = o === y && e[t + 1].startsWith("/>") ? " " : "";
		a += o === st ? n + nt : l >= 0 ? (r.push(s), n.slice(0, l) + et + n.slice(l) + g + d) : n + g + (l === -2 ? t : d);
	}
	return [an(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, sn = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = on(t, n);
		if (this.el = e.createElement(l, r), C.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = C.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(et)) {
					let t = u[o++], n = i.getAttribute(e).split(g), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? dn : r[1] === "?" ? er : r[1] === "@" ? tr : un
					}), i.removeAttribute(e);
				} else e.startsWith(g) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (en.test(i.tagName)) {
					let e = i.textContent.split(g), t = e.length - 1;
					if (t > 0) {
						i.textContent = ue ? ue.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], rt()), C.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], rt());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === tt) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(g, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += g.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = _.createElement("template");
		return n.innerHTML = e, n;
	}
};
function w(e, t, n = e, r) {
	if (t === x) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = v(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = w(e, i._$AS(e, t.values), i, r)), t;
}
var cn = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? _).importNode(t, !0);
		C.currentNode = r;
		let i = C.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new ln(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new nr(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = C.nextNode(), a++);
		}
		return C.currentNode = _, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, ln = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = S, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = w(this, e, t), v(e) ? e === S || e == null || e === "" ? (this._$AH !== S && this._$AR(), this._$AH = S) : e !== this._$AH && e !== x && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? at(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== S && v(this._$AH) ? this._$AA.nextSibling.data = e : this.T(_.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = sn.createElement(an(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new cn(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = rn.get(e.strings);
		return t === void 0 && rn.set(e.strings, t = new sn(e)), t;
	}
	k(t) {
		it(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(rt()), this.O(rt()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = le(e).nextSibling;
			le(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, un = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = S, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = S;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = w(this, e, t, 0), (a = !v(e) || e !== this._$AH && e !== x) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = w(this, r[n + o], t, o)) === x && (s = this._$AH[o]), a ||= !v(s) || s !== this._$AH[o], s === S ? e = S : e !== S && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === S ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, dn = class extends un {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === S ? void 0 : e;
	}
}, er = class extends un {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== S);
	}
}, tr = class extends un {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = w(this, e, t, 0) ?? S) === x) return;
		let n = this._$AH, r = e === S && n !== S || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== S && (n === S || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, nr = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		w(this, e);
	}
}, rr = {
	M: et,
	P: g,
	A: tt,
	C: 1,
	L: on,
	R: cn,
	D: at,
	V: w,
	I: ln,
	H: un,
	N: er,
	U: tr,
	B: dn,
	F: nr
};
(0, r.litHtmlPolyfillSupport)?.(sn, ln), (r.litHtmlVersions ??= []).push("3.3.3");
var ir = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new ln(t.insertBefore(rt(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
ar = globalThis, T = class extends h {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ir(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return x;
	}
};
T._$litElement$ = !0, T.finalized = !0, ar.litElementHydrateSupport?.({ LitElement: T }), (0, ar.litElementPolyfillSupport)?.({ LitElement: T }), (ar.litElementVersions ??= []).push("4.2.2");
// src/core/locales/de.ts
var or = {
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
	open_now: "offen",
	active_now: "Gerade aktiv",
	nothing_active: "Gerade ist nichts aktiv",
	all_lights_off: "Alle Lichter aus",
	indoors: "Drinnen",
	device_on: "Gerät an",
	devices_on: "Geräte an",
	all_off: "Alles aus",
	heating_on: "Heizung läuft",
	climate_on: "Klima läuft",
	media_on: "Medien laufen",
	brightness: "Helligkeit",
	color_temperature: "Farbtemperatur",
	color: "Farbe",
	color_orange: "Orange",
	color_red: "Rot",
	color_purple: "Violett",
	color_blue: "Blau",
	color_turquoise: "Türkis",
	color_green: "Grün",
	history: "Verlauf",
	controls: "Steuerung",
	single_lights: "Einzelne Lichter",
	also_on_device: "Mehr von diesem Gerät",
	rooms_to_clean: "Einzelne Räume reinigen",
	clean_rooms: "Ausgewählte Räume reinigen",
	rooms_not_assigned: "Um einzelne Räume zu reinigen, ordne die Räume des Saugers in seinen Einstellungen in Home Assistant deinen Bereichen zu.",
	empty_dustbin: "Behälter leeren",
	wash_mop: "Mopp waschen",
	dry_mop: "Mopp trocknen",
	clean_station: "Station reinigen",
	upkeep: "Wartung",
	part_replaced: "Zurücksetzen",
	part_replaced_confirm: "Nochmals tippen",
	close: "Schliessen",
	back: "Zurück",
	more: "Home-Assistant-Details",
	presence_on: "Belegt",
	presence_off: "Leer",
	unavailable: "Nicht verfügbar",
	increase: "Wärmer",
	decrease: "Kühler",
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
	no_answer: "Home Assistant antwortet nicht. Die Änderungen sind vielleicht trotzdem gespeichert.",
	not_our_dashboard: "Diese Seite ist kein Full House Dashboard mehr. Vielleicht wurde sie auf manuelle Bearbeitung umgestellt.",
	code_invalid: "Der Code dieser Karte ist noch nicht gültig. Korrigiere ihn oder entferne die Karte.",
	yaml_dashboard: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Ersetze die Pop-ups in deiner Datei damit:",
	strategy_description: "Baut sich aus deinen Räumen und Geräten selbst auf.",
	general: "Allgemein",
	title: "Titel",
	name: "Name",
	icon: "Symbol",
	path: "Adresse",
	style: "Stil",
	style_focus: "Fokus – was an ist, ist ganz eingefärbt",
	style_air: "Luft – alles schwebt, ruhige Farben",
	weather: "Wetter",
	rooms_note: "Neue Räume erscheinen von selbst. Im Stil Fokus ist der erste der grösste, sobald du sie sortiert hast.",
	no_rooms: "Noch keine Räume. Ordne deine Geräte in Home Assistant Bereichen zu.",
	room_color: "Farbe (sichtbar im Stil Luft)",
	automatic_color: "Automatische Farbe",
	sort_by_name: "Nach Namen sortieren",
	hidden_devices: "Ausgeblendete Geräte",
	hidden_note: "Diese Entitäten erscheinen nirgends im Dashboard.",
	pages_note: "Deine eigenen Seiten. Eine Leiste unten wechselt zwischen ihnen.",
	add_page: "Seite hinzufügen",
	new_page: "Neue Seite",
	sections_note: "Diese Seite besteht aus Abschnitten. Ändere ihren Inhalt im Code des Dashboards.",
	popups: "Pop-ups",
	popups_note: "Hier änderst du Titel und Symbol. Den Inhalt änderst du im Dashboard: Pop-up öffnen und «Pop-up anpassen» wählen.",
	add_popup_device: "Für ein Gerät hinzufügen",
	add_popup_kind: "Für alle Geräte einer Art hinzufügen",
	reset_content: "Inhalt auf Standard zurücksetzen",
	no_form: "Das Formular ist hier nicht verfügbar. Ändere die Einstellungen im Code des Dashboards.",
	not_applied: "Die letzte Änderung gilt noch nicht:",
	pages: "Seiten",
	config_view: "braucht einen Titel",
	config_view_content: "braucht entweder Karten (cards) oder Abschnitte (sections) und einen passenden Typ; Panels und Strategien gehen nicht",
	config_view_segment: "muss ein Text aus Buchstaben (ohne Umlaute), Ziffern, \"-\" und \"_\" sein, zum Beispiel energie; Zahlen gehen nicht",
	config_view_reserved: "darf nicht mit \"room-\" beginnen; diese Pfade gehören den Räumen",
	config_view_path: "kommt doppelt vor; jede Seite braucht einen eigenen Pfad",
	config_style: "muss focus oder air sein",
	config_list: "muss eine Liste sein",
	config_color: "muss so aussehen: \"90, 160, 110\"",
	config_section: "muss ein Name oder ein Abschnitt mit einem Typ sein",
	config_section_name: "muss controls, members, upkeep, history, device oder ein Abschnitt mit einem Typ sein",
	config_section_type: "hat einen unbekannten Typ; möglich sind cards, entities oder text",
	config_cards: "braucht eine Liste von Karten",
	config_entities: "braucht eine Liste von Entitäten wie light.kitchen",
	config_text: "braucht einen Text"
}, 
// src/core/locales/en.ts
sr = {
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
	battery_low: "battery low",
	problem: "problem",
	lights_on: "lights on",
	light_on: "light on",
	open_now: "open",
	active_now: "Active now",
	nothing_active: "Nothing is active right now",
	all_lights_off: "All lights off",
	indoors: "Indoors",
	device_on: "device on",
	devices_on: "devices on",
	all_off: "All off",
	heating_on: "Heating",
	climate_on: "Climate on",
	media_on: "Media on",
	brightness: "Brightness",
	color_temperature: "Colour temperature",
	color: "Colour",
	color_orange: "Orange",
	color_red: "Red",
	color_purple: "Purple",
	color_blue: "Blue",
	color_turquoise: "Turquoise",
	color_green: "Green",
	history: "History",
	controls: "Controls",
	single_lights: "Single lights",
	also_on_device: "More from this device",
	close: "Close",
	back: "Back",
	more: "Home Assistant details",
	presence_on: "Occupied",
	presence_off: "Empty",
	unavailable: "Not available",
	increase: "Warmer",
	decrease: "Cooler",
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
	rooms_to_clean: "Clean single rooms",
	clean_rooms: "Clean selected rooms",
	rooms_not_assigned: "To clean single rooms, assign the rooms of the vacuum to your areas in its settings in Home Assistant.",
	empty_dustbin: "Empty dustbin",
	wash_mop: "Wash mop",
	dry_mop: "Dry mop",
	clean_station: "Clean station",
	upkeep: "Upkeep",
	part_replaced: "Reset",
	part_replaced_confirm: "Tap again",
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
	no_answer: "Home Assistant does not answer. The changes may have been saved all the same.",
	not_our_dashboard: "This page is no longer a Full House dashboard. It may have been changed to manual editing.",
	code_invalid: "The code of this card is not valid yet. Correct it or remove the card.",
	yaml_dashboard: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Replace the popups in your file with this:",
	strategy_description: "Builds itself from your rooms and devices.",
	general: "General",
	title: "Title",
	name: "Name",
	icon: "Icon",
	path: "Address",
	style: "Style",
	style_focus: "Focus – what is on is coloured as a whole",
	style_air: "Air – everything floats, quiet colours",
	weather: "Weather",
	rooms_note: "New rooms appear on their own. In the style Focus, the first one is the largest once you have sorted them.",
	no_rooms: "No rooms yet. Assign your devices to areas in Home Assistant.",
	room_color: "Colour (shows in the style Air)",
	automatic_color: "Automatic colour",
	sort_by_name: "Sort by name",
	hidden_devices: "Hidden devices",
	hidden_note: "These entities do not appear anywhere on the dashboard.",
	pages_note: "Your own pages. A bar at the bottom changes between them.",
	add_page: "Add page",
	new_page: "New page",
	sections_note: "This page consists of sections. Change its content in the code of the dashboard.",
	popups: "Popups",
	popups_note: "Change title and icon here. For the content, open the popup on the dashboard and choose \"Customise popup\".",
	add_popup_device: "Add for a device",
	add_popup_kind: "Add for all devices of a kind",
	reset_content: "Reset content to default",
	no_form: "The form is not available here. Change the settings in the code of the dashboard.",
	not_applied: "The latest change does not count yet:",
	pages: "Pages",
	config_view: "needs a title",
	config_view_content: "needs either cards or sections, and a type that fits; panels and strategies are not possible",
	config_view_segment: "must be a text of letters, digits, \"-\" and \"_\", such as energy; numbers are not possible",
	config_view_reserved: "must not begin with \"room-\"; these paths belong to the rooms",
	config_view_path: "is used twice; every page needs its own path",
	config_style: "must be focus or air",
	config_list: "must be a list",
	config_color: "must look like \"90, 160, 110\"",
	config_section: "must be a name or a section with a type",
	config_section_name: "must be one of controls, members, upkeep, history, device or a section with a type",
	config_section_type: "has an unknown type; use cards, entities or text",
	config_cards: "needs a list of cards",
	config_entities: "needs a list of entities such as light.kitchen",
	config_text: "needs a text"
}, 
// src/core/i18n.ts
cr = {
	en: sr,
	de: or
}, lr = (e) => e.toLowerCase().split("-")[0] ?? "";
function E(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(cr, lr(t)) ? t : "en";
}
function D(e, t) {
	return (cr[lr(E(e))] ?? sr)[t];
}
var ur = (e) => e.charAt(0).toUpperCase() + e.slice(1), 
// src/core/state.ts
O = (e) => e.split(".")[0] ?? "", dr = /* @__PURE__ */ new Set([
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
function k(e) {
	return !e || e.state === "unavailable";
}
function A(e) {
	if (!e) return !1;
	if (O(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !dr.has(e.state);
	}
	return !dr.has(e.state);
}
var ei = {
	light: {
		icon: "mdi:lightbulb-outline",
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
		icon: "mdi:sprout-outline",
		color: "green"
	},
	fan: {
		icon: "mdi:fan",
		color: "green"
	},
	lock: {
		icon: "mdi:lock-outline",
		color: "red"
	},
	camera: {
		icon: "mdi:cctv",
		color: "blue"
	}
}, ti = {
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
		icon: "mdi:water-outline",
		color: "blue"
	},
	battery: {
		icon: "mdi:battery-alert-variant-outline",
		color: "red"
	}
};
function ni(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? ti[t] : void 0) ?? ei[O(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			color: "blue"
		},
		...function(e) {
			let t = O(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = e?.attributes.hvac_modes;
			return t !== "climate" || !Array.isArray(n) || !n.includes("cool") ? {} : {
				icon: "mdi:air-conditioner",
				...(e?.attributes.hvac_action === "cooling" || e?.state === "cool") && { color: "blue" }
			};
		}(e)
	}, r = e?.attributes.icon;
	return typeof r == "string" ? {
		...n,
		icon: r
	} : n;
}
function ri(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function ii(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function j(e, t) {
	if (!t || k(t)) return D(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return D(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && O(t.entity_id) === "light") {
		let e = ri(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (O(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${M(e, r)}` : n;
	}
	if (O(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function M(e, t) {
	return `${new Intl.NumberFormat(E(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function ai(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = O(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
// src/core/navigate.ts
var oi = "home", si = (e) => `room-${e}`;
function ci(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
// src/core/fonts.ts
var li = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", ui = "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF", di = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, ea = [
	di("Full House Figtree", "data:font/woff2;base64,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", li),
	di("Full House Figtree", "data:font/woff2;base64,d09GMgABAAAAACVUABQAAAAAT6QAACTmAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoJ+G5JIHIFWP0hWQVKCTAZgP1NUQVSBHCcqAIN8L2oRCAq6RLBJC4J4ADCwBgE2AiQDhWwEIAWHAAcgDAcb10eTcQsPzgPoCa71QBR1c1H6qfgvEmwwZn5IoW1rTscxWSRkk1OXBbIVaLryuAkq7R323WuTf+CQJp8hEHGEJLM8D7/u+V/7zH0A/SVEKEEVbJCbnP78PD+3P/e9t3pvI0aNdERvgPTGgFGjJXpgwWgJUawvygMsMOtHqiDo9yvfrxjFx8IGTGxQMZCKQf90SM6893f16I5LAhSBaIBb4VqBQxyG8CITbnXlC3OHbhnC4RdEbfqvbPVl6bYE/P/XZbb/6fofjWbxr46tBTIoCP1SFdSOq902XVI09pdljeaPDDRH+Us8m2VQaBygapIKqpRIpi6Mp4/rQFFtmaKEKin69D3+va7W/rcyCSYnSvA/VClKSLlUW1J12WRuk91FcubBPHeLnGrwgFei9vHgQb1oGCro9hbvuJKWoSorbIzlHcxRP86UbL9vvqoGqdFupjrlhYJpiIZphkGVpY711/+lAscHkKYA6Q3GDoYBYSEhXDyIFh2IHgHElBBiwQJixQpiwx7iyAniYibEjQfEiw/Ejz8kQAgkVAQkyixIrHhIohRImgzIHHMh86kgOfIhhUohZRZBypVDlloBWWk1hFYFqbEWst5GyGZbINvsguyxH3LQj5Cf/Qo55BDcEfVwfzsB16wZDkFAcwjDIZYc3hoB22FAb6A9jP0zrgts4w4ERHDmwfPXPR8+9X351j88MTmlXkwWh6R4OnoGAhNTM3MLSysbO0fRTFepj8xPHhCZkA4vqtwCQBCYTw4CtGQnFrb4flQiaJz0cHExaCAAtVqBwOAnPi0rBot7eA0YnVyY9wJdIF6VUfofDmg0LV18YpGYtCAkkMY3XKDGTrgIRo2rcxISbqQ8mD8ggSaXAZV1pXWuZgUIUYmPSwDBhhpHuxjUiIVr2aXe8DDXu3Y1q9GYhU1n0H2bh7mKJvFHdqLWrKRSM4eSI4UJz4iUBXGTGq6FJvl3/pq60CZO22T/5E671hWiQCUiTCk5mELSr+cifSbx/XDcSAZ3BFCzKQvyZobXLpPV61psMJ3TwaoATK/X0RTzH6NnyShEO/OA0XdKLNDGvIsWpp7R8TB15Sfde1FY/ow2t3nlh0rIxMhz7s4g30ApZRIY11ns0b+c35aW8U1No18mZr3axGufpwXNO82JukyNyaHAE5SfFobbUZ/XpqXosmrpBI6GJlWe9pURLg6EIQu9oiwmz8rbuqARt8oTDGDyGdOSGyRMdMtFqiomNRtdL1VqHPE9TVShtOSjzqrpULCqSaK11F1q5C0Y07lCU8cot8YlSWapVMXVROqsTEcn5r5pBBEJWcUijpeQ+GiNKsLQ1oi08p2G6MLqyRgAAmyQ0AAf+jCAACYQwgLWcIAIM+EBb/jAH0EIQTiikYAkJEOJOZiHLOShACVY9OHLMYDVwGxgNNAb6AoZ1t9yQV3vqofRCiPgFGNoyteJQClP5OHT2PTEMm5FutLGixvezs9Tk/kT38xX8WKaY866BU83oMoYvbFwgIRG+znqgDFpTv7HFX1q/wOMsaUiYKluZP8LqQNEzT8wvnOEjMFTykY1wUycFO3pCFNCaRHFNYTSaL/SafneBoqUMm6qmtHCgnluS1PzKvUePZBmGDYs7/Oc4S+CQc5TBAchPLae0AZWDytkdBqBR+qKLhsa6aH5NIf2bGEGjh1POMPgm0nWQG6JwwMEChIsxLaGCRdhUbRtTZQkWc6dRildxptnylJumZUqrEKrsvnee+y1z36DHw3KZQCmaIVBaKAZtdQFV4PCtiKwu8N2QzyTcvJ5DHc9clMB1zhsd6IJjOIUNipsLOAtDjIB78RziDmYcdbOKmFblmOmk8UpViYQgoDKwUCVro2gebTseUVaR/spnKIY5ViKZViOFdiMLWVQXYYQFFBAAQUUUEABBRRQ0LD6AC3j1N0UtxvWDLbmQZSQ1saYaPF3Vkj7PovcUg49LipdXvSkkqwFoAGGvSvuzLCBykwzYaydErWwmIp3x2CKNGN6Atck3O8vhdElEiIUN8e3CyH8IX3/qZESdxzvA52F82jidM/qjYENvi9JiiEwdWr0ETU0zednaGjMpRiQmSvIRk4diYWbV2DELOuyjYB5rDz3lCbJNBVZdJhBbZa7s7I6c4yRDQQZ2I3GcVIDyF848C4EHIIDE4HBQOfXsjsNWxlci1+Vj+NlqhxkDwS89cnXP/3618jYpNq0pLSuDASGRiZCO3uxi5tEKlNEJKfMzVQtWrq8AhB8j73O0KPyiQRv3Sh8RTBAuSGpgFWzJ89eXCMiXPl+cCpQyP83/2vDRbz+//DmwwTV+7wA7gTkr7QA+p+5ZsMui9ijDYad+zxvMQLwb/hfG+mDaDEh4i1YrAx5EECHiIBrUcayFRD2GZvTGg0Cpy2WWtme6XSsUHRuzZUrCBYDIM58KPZLXARo+Wh+y8sk/g4h46sdGmxyPLa4TarbfgpQ3TsKzQSR3kvPJEQwwhuvX6KjrY666KWfYUYb53yzXWV7jOOV//O8CCdwttkfs5/MBoRC4X9qNQS+DqCuOuikqxIDjDDWRFUWeDuCgwC8ou/8+7P6VxVc+DP9P2tqYOrZ1JGppqmfAb69F+Cbq7t/hgCYTGmlVapstNsf6h3Vqs033x0yP7H/Aroh+ak5Yhix/m9xpCNlYFPimoNnLr4s2jLpUNEyn75cenII5DOQx9gCRgrNUEyohBlTpSwsYqWcjaXsLGdrGXsrOFpJbBWRCk5Wm6mKC5qbGh7WcreGl/Wk6kjU8raBn82C7BBgmxC7BNou2E5h9opyULRYP4v3qzi/wCXxsZG/LSLsF2qPcPvM8iMEtIdBdLGQFmYiOfGttV2g5nBGWiDy3LcBaYW4R/8FpA3SANhYuh3SsvJbQTrIB6r+QDqpKzYe6QKCarULgGcBOQdwEDTZBzQ7AWjyA1DdD4BShxLnRh6g+DR6CBgMJ4HAqV5hUoOwIaS7QZHUeTjculJ/MLElyDUV0ne3TvcCG8KhLegCvSUELMQhBaX3E5ufhRODgcFwQMilA5RB1k3ddlNw9WNSQ6bpOZaeA6aJtc4OQTRomghwxGvbZnsca1mgy3KJagOQ+H6Kmix8siCCzSqqkMonk7mJ6Tzl/NqODkR3dlJ1jx7NjGpqYWTtw4fAcaqus9M5+ngKxWAowGuaTJY7vTuiOw4PSaYjHqQ6mmIkc6FAWK08nOIgRCIKKt/+JMbDKYLEuVg60oRS6HmiIpFU23rmvJF/47HZOIXdRArOpVTZZE7i0mAepKMsSJ17xJc/sskCoqg2wu3PUz7U5JcxmVFJXVIZ/mT5FvRZNoqVMgflSuJcKjGNVO6sJUkMpxaXJ8n5tR3tl40iz9zTzk1ObhYVumzTsBMfE7q0kKQ1PK9McPDf9d9QjCRRSn37slwgGWm59wwT2cEUg0SaQBYg1qLVo+syjZpDzZ77xf1nkHMyeLiSSkunUjEKFXKRJuTxIKn2PPxUITNuiSKO3SmwGCWTjz6MH2XEte4CL3+tmWFNTVvfLfz4Q45PvAqnsAfWrBAULmoeu3alA7hSOefwo3cfKnk/LRXWnHFD323X9YuV0dKSlA6g0vWUzRGsETgmyzONxO8+dKAMxIOMnkDhFDa3th7RDdjxCFQeXmaa1klIyJCSQt3nKYlgO/5uT9kEhVNJ8qPnC0i4JcleqcqHNpOpdwD8cKtCk6Yx9y1V0K5QdMxtw7CfbqBbxW6HeFx7dIlQ0hSEk4jKCL4mEqs8R9Udsp35x8nohnNSqMQHltgJbQtQDyXhbTCpTE2qbba5rNyzxinRJ8w4erGNQrlcxAMVD6j0ZCoxTYmSUiCZl4OozWe5yr/NMlliQvLIJVPqAL88fEiS2Ve9JRfUipYpTKaS5qZQiRMgRackozPElSH5Ue+5KMObmo7LiKq8bb47B+XiwxA704ToY2fN/muEyqOnneoQTdZCZWFXqa8/jjssIA8skY94caquwZg6eNEe0+cmkilJ12JKs9R516n+DQ4h+oxniofgVCNUXkw6calOn5DTd4Ef2VUD8c6TZ3Aj+J8HPnqHj/4yon8Jf5yciyggZ5wNfIgOTu0K+yBK+EYbU6CGytqbkfxbQUHSb3syMn1KHdKjaHlEhDzdyiVmRXTI+jRlyIaV0bEz0+0iQqPlO5XxC8Wgark3d1tq/I+5OclsW9rcrZJtnrNFobG2+TIZ+IoPvlHPbRDjL/WRvvTnW1S17JAmTPpIffgJUjhIFfyekfFbfqHyaq3AI98y1e8wER/mkWwqSlkbHbVemUqellPCF/rKi8OO+3zxSY1ZvykaVC1yz8Oe8nuoUYejgBiQvpeuHbhDYD1lC/xLzoi5adNxOV7u7GQTYeWSFHZD3iuxTQjwjDGy68mSIhJnOUllldGCZHmQTuIlqxKkgHOkej9IT61BnrOx5xKT5GX7JCWD7gOzQ/H7JGTUfDeZW1RI5MgDjlBfJj3594JCS7vTs7L2ZCT+VlCQ+Puu9PmSmGXRwYhOC1m/XKi1CHg29ZEfa+EFyUIJqFo6A7PdvTN8Q+Ky5XpNjopDZvM0WLVmaYft5Na2gY6ByvjQPeBH+aQKJtY0NmtkKcIyshVS79mBEXyF9tNZIucQtzlL8xaFZDnJgrf/lZz57dPnEurrFeRZpNDKF5Qu8PPwSC30AHdKJ0C3/f9yR4sAvzC5PCI00Nf/9EOv755y3wApX24SPy8tMzDBVv/h+SdpuEqVlpGdA1+q3krZ0rdVMFczaklgYHnU//L/fVzTlW5SH6Wba7pP801EBZUvC4TXnWflZ9JOpcn/TjufJn92VtEYeyIWmFYTeyLvJmY5sipvBa7Su6HtUtPhE4MeKjUzNiwiMy51Jx4TEBMsvuKREhQdoG8XlOLhWBjP9SJCciIdkl2CbSwjvU02hb11cZK7gQUVVhzoVx4d7VteHBgaWuTX6VMQ7+LhGe/ulOHr65yR4O7pmeAZG/msOAQ0qMDsQMmSqGhJOflEUHpesJS1SDDlhUS65hLubj9bhnztZ5Mw0z3GXTTb11c8W89i0Jd6uXv5KNJrneHHuyBQEZoZ7LYsZicxR5UXJ431XmBm1RY3471HtLOtIsjWSRxt6xIKnAfiSB3PnXHNhFzD0j3O3ikt1Ou80kMSmB0gWRwZKVmYLQ+UKN3Op8haU+RlRV4u7HMomi7zsVeGu91wN5HSRyZO/zeHyBaZXm2c2Eua6uSaDQkGMkiwSQo0cwiNyZuDwMfL3atXurBEzKBsEHYt1cqK9pJ0MDnaWrlsPGaTrANsOm4Xcl/nzLv+WaevtDtH1xNxyU1Y3QgtoMOVfi2T7l4NXnnkoDcWXRcn9l69BPNOXOl/513Jjo2Sf5nW/tYAvnsVBSo8PeMsAKdT7PCXKEQOylLb5zq4e4lizdzC/AUwaEjizK0PJhARIkePcEc7q9nR3EDtsGDHEGVUhmOwgHchebjb1eOWvT7JraeCReGWYrF8ljmojZDosCDfNK+0g7KDP3v97Gv3zJ6bM6f6mPeCt/Nw92wIDWkAoCSpTq45V6AqyMy+0KFq45zg5JEB2caDm76xZeP+uv2y1ki+dQc2HoDMB1pnb9bnOzKNOWs77/6A3z8NJxv8B4MMC4rB1V2yXupVO1Na5+cFd4lO4o3fwxBE59A57w7iEeGNXy1scdDz3umTHnTIU+q1NynIf6/Paema5rkhgRK/7IB4ldivZpEdH9TlLa/EwYPANv7hQWcOvWrLslXwes6SiqTVFXBkTmZFWmHF+FSDfttShzC6YvVKlPiuImTrSkSNXWHlZ/nnWZZPkvys4+dC8Nt053DhXTYyi/1ica2FzKYurL8NkwRLlhjMTPC3liPolrOkIsnWtnbWNna2EOZjbF3oweVDkJfeigPGhkM/JGnwMQuvmRMQLBFJoKLNszI0pBLY/4vXhcrWAe8e/zQ4jPhp8b8ITArWmgTfPjy73ci6BrY9MB9Ya2ojD9pkbH/LWkuuo9MVIG4zgjUPrIObjYVH+ObfFr24ayCoF/A9rooNN4AgSDIuAcwGhkBAM8ccVo8WbvKecKq+OW0AmGfXm6/e26R74Ub7cJQxxadtmgkaghWakdB7D4frnPCTVAI36O485rk2OrvRaw3uyYQCklQqnxtO71APJsI87HZ39mEZ6p0T9Zd1TTV/8wHmdqPOomXOCe7Cemd9naXeuUfd4iP5aK1xkC50TpMnsgyI4awbDPrYNU+l2jtNKiShm3tiBveMfyRZVPZUV+4Zxn3Ch9g3FYWxLwOnIbePuQh5dYNHyHvC7bP/zXq09XGPCYrqemfI2xhv76Ek2ke8RqS3UbVzyM+SDzFiqutZkLfJL/bhGFPCzqaO7QAWbLJPHOWbcYIhSq1uqp6cpkuYjdJcYgxgdv3RTAKY1990IflsNhwi54T1so7wKmarLZ0EmI17NfOPL3wgih4U1DfWrdpUUerK05/w64Y6vBQv0/wyKDez0DMRKmNNC3+6eLEZcCBeYksWFiL3qA0g35SFTgA/TKn/y9Z0RiCJC6isbrDT2ydsRHVtfb3CF6r4z2dPjsA6p/5jU5q2eJx6o7MxKlXg5+ImOeNCbO0/dob31ZXWiXucuPRRzTEG2cfVFXcrUntBYNvSM76VlaNkH7G2eEBjxU6QPdLAT1PqP7I1bQ7are5Eehtaxn+HWoLvTyN7Gg7+OFDx5esFP9zc1X7KWMXni2A/EpSbmjNjtkPWovyYFlzrwRxa0oiX7V6KCpTzuWcsKC+mBWbyb+B4KbPdOFHYois7W0O0iHn3p82rzS65qWVviaH89t4ygMeq0vMFpGdtYdciTnW7YT6lTNjCO6GDFNl7Muxb2KbKKg+Gs8y8AzXx/WjndNfGIm/yItdTiDn1p81TmfKGsmqiY3OEd/jzlfuWwjRPtsw3ZJ1zAySoHguIl/FSynWhLGwZLxW5uOba2JxdSxHXg/6naUQVZZE3Ah6jpxFvM1r7s406J4m3UkXZN1wMRNWEk4638evvpfW0gvzaracf8GOpOF85BAdLK4rZu/+t7tMuzHtkIuftvbTgCDSPIuf3TQsmGbb5cNCvzpq3ArXQl6QqWGx69xklm9ON69PTvB3O+mdI5BQDpDZ4R525NT5bkSl1S8Jn6anCFfnNQdXdjPwfGnjexlvZuda38v3dwO16DleQFyWFJJ2uFj9LQ9FBzH9AEBAYyE2cBeQ2AB0YsSTiLk2mQotV2Oc3R9zwxBt9hkzFThclBhhumgssd5Xr3Oo+f/WCbT73vd+dCI5RmElE8YhfFMlNTTalMXfSlVf5UJNa16me9W9ol3VNN3d3T/ZcW3unXX3VoU4Ng+ARemM7zuM1/hM/6aOaork1D+fZvJlPi8fQW6bLeolXypq7Nq3H69X6sPrX+Hbfsh28o3biLtmb9+798z60j+//9pP9dY/8omVxWNosI5Yly5HlxgpgZbBUrAWsxax9rKOsk6wW1h1WJ6ub1cOOYieyM9jZ7CL2EvYOdjP7PPsx+xX7A7ufPcZBHF2OMceS48hx48RzlJxMzmLOSk4NZyNnB2c/Zz+nidNFIlKHNCPtSSkZQiaTueRychv5N3mGvEq2kx8pBmVBOVJulI8cbHIqEbBBAEBw6kOx8gkZXVH2TgQpdA3as6dKfgqqoTLABiYARQhDjBRkhrmHKBFilSO8hEIKvcaBfEo3PtjX42afh6d0rGxsGk7c+z5lHJENq5HGUwN3mw5bWltoAUlv0B94dutUw4GtwBpfgkVS2cGoouX2JmRNRsPLpAb9VszdQl0iOQOQpKurn2HloWwrRn9cf8+DS/9mXXrQE5QEE7oa1GuwnKxMfz34dOmnutbVcl2vmgBj+mWQrkHgTSq6ur5+PX78+vNJnrAnn1+3v36hYd+WrH0NFwLP87vCu62sutcJQI80aYUphl9ldhnFTcaZj1XiWx0vltI6DE+Nlah/HDv7vG2J0IAxiI7J+j72XqP3Y980Gh3burf5SZ+mAi8arNV/a2fAWaauYO/Y0d//5eMn6KKrAdUYTg5/bznWIBWZxxd7iGHE48cODtP9gzW5er+GLsltf6ULmQLP+bcXOm/XWQM1rsGqYZwDITcarhDSoTV2UsivZE0y18TDiVGySu9JNANxrkKkrq64OLCn1+GD47EHOVRqNnxqX00XBvYRfmAPbiZOjBjrHyZWlGTEhZgzHa2+CzlUVRW5kELzJiYM5FkFywsRhgw3Hk1MMZhowlDxAynIHMzNoKsrKel5AFTZ3KTirW9Agzzky6tgAQ1qWvizpaYEYDqrGA4A4OHAMLwrzsyuEkrpQlw8sevpAXYSpNpAMM2YnHR3r1qymVm3Mv5AnMOtQqWlW9FvwOOf0aQ3NdnaNq1tBjV9y3lYLT+Smsw73lRLAnbe8X6M+B/U4F0y6T1zbaz38eN6R7atUR6tOjXFLigqpuoRMM1JkzFbwdTaAeiR8O9jaQCGI4RjGIETBEKYBvWtpx+zdbW7edImO8basJKHpqfV6joJL7YIE0pBY8Zzw0ohKyNHS3AdGKY1KlOmNqxm+mz1ONLnyUC1dAmOdfac7NjLfZ+/fouLZo+9uHUXo4ZxIKarGaMfX716+oDWvHARNDgzxqOvzm2rwySG98WmdNEhjngGYphNPr9Pjnx81ZOVbjl9vlqwttGO9rudxN7+L18nOJt+6pqwTALjrOtlynwTUwPwlaZ1MCZPWxyUm63yNR2+33rn3ou+z8NVfB6n/8HxAwjHtXekjdjSTqiDTzbZsPmrPhdnvvZ+B18lHtdx6l+URiRVYWFR8byseQku5kqHJU8dGURGPpXcxRswLCwjVilgh3tw1u6eWHkZVNC07sCLefOXMDreTbM72vhc486bNT+gEY6qmWNfeBNqHVI9omiJ8DAMxAdWUGYEthW2Pm0YfI7QGPERIsB1SjT56VmXoDhMyp98d/4vNAMz5sEITbAZGkY028g1Y4mS4drYGW6kwSBeSl0+HNG/ibknUAfH1zEPmMjsTxHzy9QKp1dpOhd94zpN80BKV8k5e7mc1mr5ia4pqecrkEqQ6ylXHTUTjNqfDg1NyKGq6cyXucXFkElXAoOGFTQwM7l/g0y9X4hSgEkRoa9Prp5damg5W66AFKZKrLyujsbqyt+87Ls826d/AdvPEAvoQqIcAXwAVD3AJid7Gej3JxnD3r4a4c+wc+h7936Cb2wnFtm/6+0b4E31vUd3O2cZwRKENK2hhs0A/eYq4dajd6++VWGTak6v5OAYeHk58QefkP2NMPGqtn/7rsf83dv2OwMaFv5hr159miYNZgaAdef+g2cG0H2nu2XYfFUKYvob6jQQU6TbDxH+uf6md7gKmwSelnzfD6Ghruz3t7nDR8IytLqe7o9BPOY6BIbezaGcwGdKRaFvPUruB0rH3vbY+ffILFIFixFm6O2ZRisbPlB0FaA1/M+dZ//YBKzhBVgkL9ogWWLGeznveRcoyXM95LpB3YGIKUPP6zc9Yv7mdc+Tyy0t7u6XL7Y+o77f+i/Q/nern7KNzeUTxtqCPk0TE+PAZFQhA7tqned9UFoao9+v9fH4FhzwaDeYJ5bWJsId9CFhbyyfPxsbZ9tD/L1A8H5N0UROX+dfTjs6PL6Z4WlCTRkZyeW2zKGuOzraFAq4det+Lwg8AoCia8nBt2+1/Z1kL+AQNEtTc/r5/8Bf1Fiwpr/2vNmv0xxNcxeXnBwn7MP101bWOsT8M6dbe4kZkZlgQNOEWk1UpY8NPHmiGw+St4UWmgBt7amOs1izY7q6Ej3vg4EEuW7bObW2R8YrgycSVGhGHkbMgXedbC6ToT35pNUzbz6/ksrzm03ZTzC5G3/i4TmrD8b5TspFZYvSnEBIG0xPj06SuTk52cAS7JkTbIFVnnqS4lWIo0nraPA508uWKW3wN8e34wDH3+A2ymXa3SdAqPcKcj2j3oNYjd6+zRDWLP9AidjJqZm5O67tmvFgYERXIT1uFTYNrCrmjX2bt2x7yDEyeChXj1cadrz4sKhfQlLS4zkYSfvIIXp7580DhcSLsASFnw2zq57otMxa6CMVsBwkqs0baPfoAZ5NFNuG96pPqEmz76FwkjW40dRff918N20FwvS7m3/RTKqodCFmeNPIwVgdCPUg1cCFXt4SVEbcAhcwJrHXr5XKkR/KSz6Lq7bBcroKZtPQQ6Ot50p3G4DlQmI6yMhrK4M3spdLgVerhWPeQOD/Dq2vz8zsxo3AQCBp/IKm5/t10F7y69eJqSmRvnIvR5HopDPto5ouymQQcHjabKk8u8ALqbt1siDgeM23q3fw72/enMxTK3uyiP1OOq1Ry1Gwqr/6PIDwtgDx/7DGxlkYQTAIhLN79E2xX2aoIogqRglsG5AAoMJOeCE1CaZ+s7bK7IwiJSXlkmHuicbHaWLdul0tb0p1fw9zF/wRCk9czjTnP3FTq8yxfpGDDjl815kPDDY+RkRAaBkKXn38zrEMAuZkIBZbGpL4zGpae2KSZevuBwvWmlMvuzq73vePVelMjY0+v3EF1h9/GdEW6OhQBJtN1IiHJke/9IX4m8DTP8Fc6OzufkscV2samwlvPuynnNOAhbguwUUsEpPN2WBI09rjI9MWogiUEWlPvHzc8ejtCprJ4cGOK6dY4v63cV1DI2PjdVkWbt+eVyGRoL2tlhFH+G6IkP55HnUVXFRD7mCvpwwPfzVn2dnNo5VAkZ29kV+gCUhoGtc0+/XXNeSYFZNeyomL8o0NNIFsoYzSq/oYF8hhTSUkn2ZozR3BpKfH5CWsxwN4l+yvPu182edIxUTM0BlO7/kinp5XL166zXagMUw9djO9cssWlopHqtHXkQPXa67HehzIZUm9ApPrXa1X+kG5x8TSJbi0DJa+ioQ94368Emo6adcx7FK9cc9VT8WC+5ux588Suc6NDVFIZop5Q6v9BysC4YDd6spSWETTHE1+6cJSb/O8FJKWU3c55ueiYwj3MVg0JsYF+D83QAihdoDXcnUZ8RoWTnUT4X/ByR0/hNyboVvvjKNO2Rib0kdXIzArx24NdkhNgtnhlqBFV8IjmvUIDrbsIw+eaTpEkj7UxXhX14WDASd7llHNClDPU8/V3X5WMzxuyPzcV5p8/cKw98segXa6kntG7fh7x44NDd39XUNzz569/Crgwxnnbl5rPmkBCNN+ws82lhLNDoWNjdy/3XnPV2p1oyRBy5WEQLXd/nEld19pcOXKywGGJaMZAy+vZHcPMIOJzIHuK1rBuKQgs6piWskSlwk7sZpqarr/EbOZgH2831Q2cEMTd++cGqyGPhr6qiE2oj5vyWIQXFiQBwTAdjUVgeIVHEPUlxziaJdtYDVuiJDhQatZaWvnFpMFnptYjT4N0ujTMoOfeAQez0Q1mwVhKSlI7ft2+gz0rUf8V1JZQGA4hiHEsoM8bm9siBvrHWjbwGjfu+9m3htSCCEMYRjCEIOgjInhYcIuUqmMtBRTD18O8IQiIW/g5TgzCXm+IIn1KQaTibgUeb+j+8sEJRDo6mmTnACZuFrwJAx60dU1wt2ZFo/34cn3f/37dJH/K0SFRMRlReBUXYn6+moiMdraZemdBQJwIgXf+971D/S/f/H8vuDPPvUJTQTmbFRN89kMG1vnyzoY89A4aLBIHhdtGhBN8c30mKb7yNw+q2PsY9XF2ojNtre1rKa12QIrY+YgcExnSvwwUSKdnEwFlyn6fu4Cgri+izQsICiiRIDE3dzEVx60mungXD1DPW0jYy1dK0d3X2I9no9kcuq7tIEewzKJ+QRaDgdp3lbAhlsnVCGD7wsU1Z83y389V1P2n43jvQBf3OyRB8APvTV9TnJtNVHdCmgKAwj4956uxlnPWP/HPUQv4eU/W66i6m7It7nv4Go3oLL7ic0dhyq3Gu6Jb6iIkajCDtTkrD4jbPWXbewMwnSzShQqIKYI3VSiYqZTHQGuy5YCVM3n43VxZ1Q1gWz2GsrlXjPkVZWopWpwXW6GEF9dMV5QsbgZi1MIByIZnOO0eibGqvvH+pqXKEKo240fZuYekRPcjx192SQCdIVSXV0Q4tkJJDJzRm8yrrmPuK4U3VbevYxyTkJ6MsFS/bjONA7eumwH8hWCsgQVqN8L578D+B5cRTeZiZyzwW+oBfAkMBxoD/RIKWTSICHgWUmYcrAgB11BCQXXeaEhtPKh/AVcxCgbXYxGVrk4l8yqJJgRg9ydmNyoSRsZrQshgNYhKtnRCk5SCZEZW+hSYOa9ywWuJy4PTJx3NUBLk6sJQptdLdjWutoIFLt8+DJcHSxIXV1ILq4eRvRdfbjIP4YBJLBRiSLzFQu32HwL5MuikC/XYmWyZRMLtMB8WQrn6UwdYhmK5jMqsbtR4dTEMHqbWFsSZCuSkEJ4W5IomlQPK1cE0tkUr3OVF9TSoRRJUZ51Rs3TEk+NR8mhKLPoTEsUE3LlxIULV39JH7PEmCXktsqdriaNvaDw5CAlSi1Xhlv/HeRNhBKFslNFolhJShSYykpLApRT5ykpQQvZySWLlUaJlHPWufJ5e5fL5CTLINpZdvathVQKg/pixbKj5f3BOXnX28OFG6oPgqs9n4p6zXFiEw==", ui),
	di("Full House Outfit", "data:font/woff2;base64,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", li),
	di("Full House Outfit", "data:font/woff2;base64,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", ui)
].join("\n"), 
// src/core/tokens.ts
ta = {
	base: "#12707a",
	bright: "#6cc7d0"
}, na = {
	yellow: "194, 123, 10",
	green: "61, 138, 85",
	blue: "43, 127, 196",
	red: "190, 74, 50"
}, ra = [
	"90, 160, 110",
	"224, 142, 69",
	"126, 107, 196",
	"64, 156, 190",
	"201, 104, 120",
	"150, 140, 90",
	"88, 124, 200",
	"170, 110, 170"
], ia = {
	accent: "var(--fh-accent-base)",
	"on-accent": "#fff",
	fill: "var(--fh-accent-base)",
	"switch-on": "var(--fh-accent-base)",
	"switch-knob": "#fff",
	...na
}, aa = {
	focus: {
		shared: {
			font: "\"Full House Figtree\", system-ui, sans-serif",
			"weight-title": "700",
			gap: "14px",
			radius: "22px",
			"radius-control": "14px",
			"radius-icon": "50%",
			"radius-small": "50%",
			"radius-popup": "30px",
			"size-bar": "46px",
			"size-scale": "46px",
			"radius-bar": "14px",
			"size-dial": "7px",
			"dial-rest": "var(--fh-track)",
			"size-dial-knob": "27px",
			"opacity-dial-ticks": "1"
		},
		light: {
			background: "#fbfbfc",
			header: "#fbfbfc",
			surface: "#fff",
			"surface-solid": "#fff",
			popup: "#f5f6f8",
			control: "#f1f3f5",
			track: "#d9dde2",
			text: "#15181c",
			"text-soft": "#626a74",
			line: "#eaecef",
			"accent-text": "var(--fh-accent-base)",
			"icon-on": "var(--fh-accent-base)",
			tint: "15%",
			"tint-white": "0%",
			shadow: "0 0 0 1px #e9ebee",
			"shadow-accent": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
			"shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
			backdrop: "rgba(12, 18, 24, 0.32)"
		},
		dark: {
			background: "#101215",
			header: "#101215",
			surface: "#191c20",
			"surface-solid": "#191c20",
			popup: "#15181b",
			control: "#262a30",
			track: "#3a4048",
			text: "#f2f4f6",
			"text-soft": "#a0a8b2",
			line: "#23272c",
			"accent-text": "var(--fh-accent-bright)",
			"icon-on": "var(--fh-accent-base)",
			tint: "24%",
			"tint-white": "45%",
			shadow: "0 0 0 1px #272b31",
			"shadow-accent": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
			"shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
			backdrop: "rgba(0, 0, 0, 0.55)"
		}
	},
	air: {
		shared: {
			font: "\"Full House Outfit\", system-ui, sans-serif",
			"weight-title": "600",
			gap: "16px",
			radius: "28px",
			"radius-control": "99px",
			"radius-icon": "16px",
			"radius-small": "12px",
			"radius-popup": "38px",
			"size-bar": "6px",
			"size-scale": "14px",
			"radius-bar": "7px",
			"size-dial": "26px",
			"dial-rest": "var(--fh-control)",
			"size-dial-knob": "26px",
			"opacity-dial-ticks": "0"
		},
		light: {
			background: "linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 9%, #f6f8f9), #f7f8fa 45%, color-mix(in srgb, var(--fh-accent-base) 5%, #f3f5f7))",
			header: "color-mix(in srgb, var(--fh-accent-base) 7%, #f6f8f9)",
			surface: "linear-gradient(180deg, #fff, rgba(255, 255, 255, 0.82))",
			"surface-solid": "#fff",
			popup: "#f5f8f9",
			control: "#eef1f3",
			track: "#d8dee2",
			text: "#14191c",
			"text-soft": "#5d676e",
			line: "rgba(20, 40, 50, 0.08)",
			"accent-text": "var(--fh-accent-base)",
			"icon-on": "linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))",
			tint: "15%",
			"tint-white": "0%",
			shadow: "0 1px 2px rgba(30, 60, 70, 0.04), 0 6px 14px -4px rgba(30, 60, 70, 0.06), 0 22px 44px -16px rgba(30, 60, 70, 0.16)",
			"shadow-accent": "0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)",
			"shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
			backdrop: "rgba(12, 18, 24, 0.32)"
		},
		dark: {
			background: "linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 26%, #0f1316), #101316 50%, color-mix(in srgb, var(--fh-accent-base) 12%, #101316))",
			header: "color-mix(in srgb, var(--fh-accent-base) 21%, #0f1316)",
			surface: "linear-gradient(180deg, rgba(255, 255, 255, 0.095), rgba(255, 255, 255, 0.06))",
			"surface-solid": "#21272a",
			popup: "#161b1e",
			control: "rgba(255, 255, 255, 0.1)",
			track: "rgba(255, 255, 255, 0.2)",
			text: "#f1f5f6",
			"text-soft": "#a5b0b6",
			line: "rgba(255, 255, 255, 0.09)",
			"accent-text": "var(--fh-accent-bright)",
			"icon-on": "linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))",
			tint: "24%",
			"tint-white": "45%",
			shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 20px 40px -20px rgba(0, 0, 0, 0.5)",
			"shadow-accent": "0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)",
			"shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
			backdrop: "rgba(0, 0, 0, 0.55)"
		}
	}
}, oa = Object.keys(aa), sa = "focus", N = (e) => e.style ?? sa, ca = "full-house-tokens", la = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" ");
function ua(e, t) {
	let { dataset: n } = document.documentElement, r = e.themes?.darkMode ? "dark" : "light", i = N(t);
	n.fhMode !== r && (n.fhMode = r), n.fhStyle !== i && (n.fhStyle = i);
}
// src/core/config.ts
var da = [
	"controls",
	"members",
	"upkeep",
	"history",
	"device"
], P = (e) => typeof e == "string" ? e : e.entity, eo = (e, t) => e.path ?? `page-${t + 1}`, to = da;
function no(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? to, ...i?.add ?? r?.add ?? []]
	};
}
var ro = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e));
function io(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ao = (e) => {
	let t = io(e) ? e.entity : e;
	return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
};
function oo(e, t, n) {
	if (typeof e == "string") da.includes(e) || n(t, "config_section_name");
	else {
		if (!io(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(ao) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function so(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${D(t, n)}`);
	};
	e.style !== void 0 && !oa.includes(e.style) && n("style", "config_style");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(ao) && n("hide", "config_entities");
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = /* @__PURE__ */ new Set([oi]);
	(e.views ?? []).forEach((e, t) => {
		let i = `views[${t}]`;
		if (!io(e) || typeof e.title != "string" || !e.title.trim()) return n(i, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(i, "config_view_content");
		ro(e.path ?? void 0) || n(`${i}.path`, "config_view_segment");
		let a = eo(e, t);
		a.startsWith(si("")) && n(`${i}.path`, "config_view_reserved"), r.has(a) && n(`${i}.path`, "config_view_path"), r.add(a);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => oo(e, `${o}[${t}]`, n));
	}
}
// src/core/home-model.ts
var co = [
	"window",
	"door",
	"garage_door",
	"opening"
], lo = [
	"occupancy",
	"presence",
	"motion"
], uo = [
	"vacuum",
	"lawn_mower",
	"fan",
	"humidifier",
	"lock",
	"plant",
	"camera"
], es = [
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
], ts = /module|target|_pin|moving|still|zone/, ns = 20, rs = [
	"light",
	"climate",
	"cover",
	"media_player",
	...uo,
	"switch",
	"binary_sensor"
], F = (e) => e.split(".")[0] ?? "", is = class {
	constructor(e, t) {
		this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(P));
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
			problems: t.map((e) => e.entity_id).filter((e) => F(e) === "binary_sensor").filter((e) => [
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
		return Object.values(this.hass.areas).filter((e) => !this.config.rooms?.[e.area_id]?.hide).sort((e, t) => n(e.area_id) - n(t.area_id) || e.name.localeCompare(t.name, E(this.hass))).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
			...e,
			color: this.config.rooms?.[e.id]?.color ?? ra[t % ra.length] ?? ra[0]
		}));
	}
	room(e, t) {
		let n = this.hass.areas[e], r = (e) => t.filter((t) => F(t) === e).sort(), i = this.config.rooms?.[e], { lights: a, members: o } = this.lights(r("light").filter((e) => !this.isScreen(e))), s = {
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
			openings: r("binary_sensor").filter((e) => co.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
		let t = e.filter((e) => uo.includes(F(e))), n = new Set(t.filter((e) => F(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => F(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => lo.includes(this.classOf(e))));
		return [...t.filter((e) => !n.has(e)), ...r];
	}
	presence(e) {
		let t = /* @__PURE__ */ new Map(), n = (e) => (ts.test(e) ? 100 : 0) + lo.indexOf(this.classOf(e));
		for (let r of e) {
			if (!lo.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
			t.has(e) && F(n) !== "sensor" || t.set(e, n);
		}
		return [...t.values()];
	}
	weather(e) {
		return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => F(e) === "weather");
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
		return this.siblings(e).some((e) => es.includes(F(e)) && !t.includes(F(e)));
	}
	belongsToLeadingDevice(e) {
		return this.belongsToOther(e, []);
	}
	isScreen(e) {
		return this.siblings(e).some((e) => F(e) === "media_player");
	}
	isPlantReading(e) {
		return F(e) === "plant" || this.classOf(e) === "moisture";
	}
};
function as(e, t) {
	return new is(e, t).build();
}
function os(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(P);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function ss(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
// src/popup/controller.ts
var I, 
// src/cards/base-card.ts
cs = { type: "custom:full-house" }, ls = /* @__PURE__ */ new WeakMap();
function us(e, t) {
	let n = ls.get(t);
	if (n?.hass === e) return n.home;
	let r = function(e) {
		return Object.keys(e.entities).filter((e) => e.startsWith("light.")).map((t) => e.states[t]?.attributes.entity_id).join("|");
	}(e), i = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === i && n.groups === r) return n.hass = e, n.home;
	let a = as(e, t), { entities: o, devices: s, areas: c } = e;
	return ls.set(t, {
		hass: e,
		groups: r,
		entities: o,
		devices: s,
		areas: c,
		stateCount: i,
		home: a
	}), a;
}
var L = o`
  :host {
    display: block;
    color: var(--fh-text);
    font-family: var(--fh-font);
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
  /* Cards of a view fade in together; what is inside a list only when it joins the list. */
  :host {
    animation: appear 0.28s ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  * {
    box-sizing: border-box;
  }
  .surface {
    position: relative;
    color: var(--fh-text);
    background: var(--fh-surface);
    border-radius: var(--fh-radius);
    box-shadow: var(--fh-shadow);
  }
  /* The style "focus": what is on is coloured as a whole, so everything on it turns white. */
  :host([look="focus"]) .surface {
    transition:
      background 0.25s,
      box-shadow 0.25s;
  }
  :host([look="focus"]) .surface.on {
    --fh-text: var(--fh-on-accent);
    --fh-text-soft: rgba(255, 255, 255, 0.86);
    --fh-accent-text: var(--fh-on-accent);
    --fh-control: rgba(255, 255, 255, 0.18);
    --fh-track: rgba(255, 255, 255, 0.34);
    --fh-fill: var(--fh-on-accent);
    --fh-switch-on: var(--fh-on-accent);
    --fh-switch-knob: var(--fh-accent);
    background: var(--fh-accent);
    box-shadow: var(--fh-shadow-accent);
  }
  button {
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    text-align: start;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
  /* A button that covers its whole card. */
  .cover::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: var(--fh-radius);
  }
  .cover:focus-visible {
    outline: none;
  }
  /* Inside the card: on one that is on, the ring is white and would vanish on a light page. */
  .cover:focus-visible::before {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: -5px;
  }
  :host([look="air"][in-list]) .cover:focus-visible::before {
    outline-offset: 4px;
  }
  .icon {
    flex: none;
    display: grid;
    place-items: center;
    --mdc-icon-size: 28px;
    color: var(--fh-text-soft);
    transition: color 0.2s;
  }
  .surface.on .icon {
    color: var(--fh-text);
  }
  /* The style "air": only the icon is coloured, in the colour of its kind while it is off. */
  :host([look="air"]) .icon {
    width: 46px;
    height: 46px;
    border-radius: var(--fh-radius-icon);
    --mdc-icon-size: 24px;
    color: color-mix(in srgb, rgb(var(--color)), #fff var(--fh-tint-white));
    background: color-mix(in srgb, rgb(var(--color)) var(--fh-tint), transparent);
  }
  :host([look="air"]) .surface.on .icon {
    color: var(--fh-on-accent);
    background: var(--fh-icon-on);
    box-shadow: var(--fh-shadow-accent);
  }
  .name {
    display: block;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }
  .label {
    display: block;
    font-size: 14px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    /* One line, so that a card keeps its height with every state; the popup has the full text. */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    :host,
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`, R = class extends T {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { state: !0 },
			look: {
				type: String,
				reflect: !0
			}
		};
	}
	static {
		this.styles = L;
	}
	connectedCallback() {
		super.connectedCallback(), this.hass && this.config && ua(this.hass, this.dashboard);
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
		return this.config?.dashboard ?? cs;
	}
	home(e) {
		return us(e, this.dashboard);
	}
	roomOf(e, t) {
		return ss(e, this.home(e), t);
	}
	popup(e) {
		this.hass && function(e, t, n) {
			I?.isConnected || (I = document.createElement("fh-popup"), (document.querySelector("home-assistant")?.shadowRoot ?? document.body).appendChild(I)), I.hass = e, I.open(t, n);
		}(this.hass, this.dashboard, e);
	}
	shouldUpdate(e) {
		if (!this.hass || !this.config) return !1;
		if (e.size !== 1 || !e.has("hass")) return !0;
		let t = e.get("hass"), n = this.hass;
		return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.formatEntityState !== n.formatEntityState || this.watched(n).some((e) => t.states[e] !== n.states[e]);
	}
	willUpdate(e) {
		e.has("config") && (this.look = N(this.dashboard)), this.hass && ua(this.hass, this.dashboard);
	}
	requestUpdate(e, t) {
		super.requestUpdate(e, t), e === "hass" && this.hass && function(e) {
			I?.isConnected && I.hass !== e && (I.hass = e);
		}(this.hass);
	}
}, 
// node_modules/lit-html/directive.js
ds = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, ec = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), tc = class {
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
}, 
// node_modules/lit-html/directive-helpers.js
{ I: nc } = rr, rc = (e) => e, ic = () => document.createComment(""), ac = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new nc(r.insertBefore(ic(), i), r.insertBefore(ic(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = rc(e).nextSibling;
				rc(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, z = (e, t, n = e) => (e._$AI(t, n), e), oc = {}, sc = (e, t = oc) => e._$AH = t, cc = (e) => {
	e._$AR(), e._$AA.remove();
}, 
// node_modules/lit-html/directives/repeat.js
lc = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, B = ec(class extends tc {
	constructor(e) {
		if (super(e), e.type !== ds.CHILD) throw Error("repeat() can only be used in text expressions");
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
		let i = e._$AH, { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = z(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = z(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = z(i[d], a[m]), ac(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = z(i[f], a[p]), ac(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = lc(o, p, m), u = lc(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = ac(e, i[d]);
					z(t, a[p]), c[p] = t;
				} else c[p] = z(n, a[p]), ac(e, i[d], n), i[t] = null;
				p++;
			} else cc(i[f]), f--;
		} else cc(i[d]), d++;
		for (; p <= m;) {
			let t = ac(e, c[m + 1]);
			z(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && cc(e);
		}
		return this.ut = o, sc(e, c), x;
	}
}), 
// src/cards/device-list.ts
uc = o`
  .devices {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .devices.focus {
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
  .devices.air {
    padding: 4px 18px;
    border-radius: var(--fh-radius);
    background: var(--fh-surface);
    box-shadow: var(--fh-shadow);
  }
  .devices.air > * + * {
    border-top: 1px solid var(--fh-line);
  }
`;
function dc(e, t, n, r = !1) {
	return b`<div class="devices ${N(t)}">
    ${B(n, (e) => e, (n) => b`<fh-entity-card
          in-list
          .hass=${e}
          .config=${{
		type: "",
		entity: n,
		full_name: r,
		dashboard: t
	}}
        ></fh-entity-card>`)}
  </div>`;
}
// src/cards/active-card.ts
var el = class extends R {
	static {
		this.styles = [
			L,
			uc,
			o`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `
		];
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
		if (!e) return S;
		let t = this.watched(e).filter((t) => A(e.states[t]) && !k(e.states[t]));
		return t.length === 0 ? b`<div class="surface empty">${D(e, "nothing_active")}</div>` : dc(e, this.dashboard, t, !0);
	}
}, 
// src/cards/devices-card.ts
tl = class extends R {
	static {
		this.styles = [L, uc];
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched() {
		return this.config?.entities ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		return e && t ? dc(e, this.dashboard, t.entities) : S;
	}
}, 
// src/core/features.ts
V = {
	TARGET: 1,
	RANGE: 2,
	FAN: 8,
	PRESET: 16,
	SWING: 32,
	TURN_OFF: 128,
	TURN_ON: 256
}, H = {
	OPEN: 1,
	CLOSE: 2,
	POSITION: 4,
	STOP: 8,
	TILT_POSITION: 128
}, U = {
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
}, W = {
	PAUSE: 4,
	STOP: 8,
	RETURN: 16,
	SPEED: 32,
	LOCATE: 512,
	START: 8192,
	CLEAN_AREA: 16384
}, nl = {
	SPEED: 1,
	PRESET: 8,
	TURN_OFF: 16,
	TURN_ON: 32
};
function G(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
var rl = {
	light: void 0,
	switch: void 0,
	input_boolean: void 0,
	humidifier: void 0,
	fan: nl,
	climate: V,
	media_player: U
}, il = (e) => ![
	"off",
	"standby",
	"unknown",
	"unavailable"
].includes(e.state);
function al(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function ol(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * al(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
// src/core/pending.ts
var sl = 5e3, cl = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), sl), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
}, 
// src/components/switch.ts
ll = class extends T {
	static {
		this.properties = {
			checked: { type: Boolean },
			label: { type: String },
			device: { attribute: !1 }
		};
	}
	static {
		this.styles = o`
    :host {
      display: block;
      flex: none;
    }
    button {
      position: relative;
      display: block;
      width: 46px;
      height: 28px;
      padding: 0;
      border: 0;
      border-radius: 14px;
      background: var(--fh-track);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background 0.2s;
    }
    /* A finger needs more room than the switch shows. */
    button::before {
      content: "";
      position: absolute;
      inset: -8px -4px;
    }
    button::after {
      content: "";
      position: absolute;
      left: 3px;
      top: 3px;
      width: 22px;
      height: 22px;
      border-radius: 11px;
      background: #fff;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      transition:
        translate 0.25s cubic-bezier(0.3, 1.4, 0.6, 1),
        width 0.15s,
        background 0.2s;
    }
    button:active::after {
      width: 26px;
    }
    button[aria-checked="true"] {
      background: var(--fh-switch-on);
    }
    button[aria-checked="true"]::after {
      translate: 18px 0;
      background: var(--fh-switch-knob);
    }
    button[aria-checked="true"]:active::after {
      translate: 14px 0;
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      button,
      button::after {
        transition: none;
      }
    }
  `;
	}
	constructor() {
		super(), this.pending = new cl(this), this.checked = !1, this.label = "";
	}
	get isOn() {
		return this.pending.value("on", Number(this.checked)) === 1;
	}
	willUpdate(e) {
		(e.has("checked") || e.has("device")) && this.pending.forget();
	}
	render() {
		return b`<button
      role="switch"
      aria-checked=${this.isOn}
      aria-label=${this.label}
      @click=${this.toggle}
    ></button>`;
	}
	toggle() {
		let e = !this.isOn;
		this.pending.choose("on", Number(e)), this.dispatchEvent(new CustomEvent("fh-toggle", { detail: { on: e } }));
	}
};
function ul(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in rl) || e.state === "unavailable") return !1;
		let n = rl[t];
		return !n || G(e, il(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return S;
	let { entity_id: r } = t;
	return b`<fh-switch
    .checked=${il(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(O(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
function K(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function dl(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function eu(e, t) {
	return e.entities[t]?.name || K(e.states[t], t);
}
// src/cards/entity-card.ts
var tu = class extends R {
	constructor(...e) {
		super(...e), this.pending = new cl(this);
	}
	static {
		this.styles = [L, o`
      .surface {
        display: grid;
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      fh-switch {
        grid-area: switch;
        justify-self: end;
        z-index: 1;
      }
      .icon {
        grid-area: icon;
        justify-self: start;
      }
      .text {
        grid-area: text;
        min-width: 0;
      }
      .control {
        grid-area: control;
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 44px;
        z-index: 1;
      }
      .control > * {
        flex: 1;
        min-width: 0;
      }
      .missing {
        opacity: 0.5;
      }
      .control button {
        display: grid;
        place-items: center;
        height: 44px;
        border-radius: var(--fh-radius-control);
        --mdc-icon-size: 22px;
        font-size: 17px;
        font-weight: 600;
      }
      .control button:disabled {
        opacity: 0.4;
        pointer-events: none;
      }
      .control button:not(.step) {
        min-width: max-content;
      }
      .control button.step {
        flex: 0 1 44px;
        min-width: 30px;
        background: var(--fh-control);
        transition: scale 0.12s;
      }
      .control button.step:active {
        scale: 0.94;
      }
      :host([look="focus"]),
      :host([look="focus"]) .surface {
        height: 100%;
      }
      :host([look="focus"]) .surface {
        grid-template:
          "icon switch" minmax(28px, auto)
          "text text" 1fr "control control" auto / auto 1fr;
      }
      :host([look="focus"]) .text {
        align-self: end;
      }
      :host([look="air"]) .surface {
        grid-template: "icon text switch" auto "control control control" auto / auto 1fr auto;
        row-gap: 8px;
      }
      :host([look="air"][in-list]) .surface {
        padding: 13px 0;
        background: none;
        box-shadow: none;
      }
      :host([look="air"][in-list]) .cover::before {
        inset: 4px -8px;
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
		if (!e || !t) return S;
		let n = e.states[t.entity], r = K(n, t.entity), i = t.full_name ? void 0 : this.roomOf(e, t.entity)?.name, a = t.name ?? dl(r, i), o = k(n), s = `surface ${o ? "missing" : ""} ${A(n) ? "on" : ""}`, c = o || !n ? S : this.control(e, n, a);
		return b`<div class=${s} style="--color:${((e) => `var(--fh-${ni(e).color})`)(n)}">
      <span class="icon"><ha-icon .icon=${ni(n).icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: t.entity })}>
        <span class="name">${a}</span>
        <span class="label">${j(e, n)}</span>
      </button>
      ${ul(e, n, a)}
      ${c === S ? S : b`<div class="control">${c}</div>`}
    </div>`;
	}
	control(e, t, n) {
		switch (O(t.entity_id)) {
			case "light": return ii(t) ? b`<fh-slider
          .value=${ri(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${D(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : S;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !G(t, H.POSITION) ? S : b`<fh-slider
          .value=${e}
          label=${n}
          unit=" %"
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>`;
			}
			case "climate": return this.climateButtons(e, t, n);
			case "media_player": return this.player(e, t, n);
			default: return S;
		}
	}
	player(e, t, n) {
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? U.PAUSE : U.PLAY, o = G(t, r ? U.PAUSE | U.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = G(t, U.VOLUME) && c !== void 0;
		return b`${o ? b`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${D(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : S}
    ${l ? b`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${D(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : S}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !G(t, V.TARGET | V.RANGE)) return S;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = ol(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return b`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${D(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : M(e, this.pending.value("temperature", i))}
      </button>
      <button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${D(e, "increase")}"
        @click=${o(1)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>`;
	}
	call(e, t, n = {}) {
		this.hass?.callService(e, t, {
			entity_id: this.config?.entity,
			...n
		});
	}
}, 
// src/core/ha-theme.ts
nu = {
	"primary-color": "accent",
	"accent-color": "accent",
	"info-color": "accent",
	"success-color": "accent",
	"warning-color": "warning",
	"error-color": "danger",
	"state-active-color": "accent",
	"state-light-active-color": "accent",
	"state-switch-active-color": "accent",
	"state-cover-active-color": "accent",
	"state-media_player-active-color": "accent",
	"state-humidifier-on-color": "accent",
	"state-vacuum-active-color": "accent",
	"state-vacuum-error-color": "danger",
	"state-lawn_mower-active-color": "accent",
	"state-lawn_mower-error-color": "danger",
	"state-fan-active-color": "accent",
	"state-climate-heat-color": "accent",
	"state-climate-cool-color": "accent",
	"state-climate-heat-cool-color": "accent",
	"state-climate-auto-color": "accent",
	"state-climate-dry-color": "accent",
	"state-climate-fan_only-color": "accent",
	"state-lock-locked-color": "accent",
	"state-lock-locking-color": "accent",
	"state-lock-unlocking-color": "accent",
	"state-lock-unlocked-color": "danger",
	"state-lock-open-color": "danger",
	"state-lock-opening-color": "accent",
	"state-lock-jammed-color": "danger"
}, ru = {
	accent: "var(--fh-accent-text)",
	warning: "rgb(var(--fh-yellow))",
	danger: "rgb(var(--fh-red))"
}, iu = {
	"--ha-card-background": "var(--fh-surface)",
	"--card-background-color": "var(--fh-surface-solid)",
	"--primary-background-color": "var(--fh-popup)",
	"--secondary-background-color": "var(--fh-control)",
	"--ha-font-family-body": "var(--fh-font)",
	"--divider-color": "var(--fh-line)",
	"--ha-card-border-radius": "var(--fh-radius)",
	"--ha-card-border-width": "0",
	"--ha-card-box-shadow": "var(--fh-shadow)",
	"--ha-card-header-font-size": "18px",
	"--ha-card-header-color": "var(--fh-text)",
	"--masonry-view-card-margin": "0 calc(var(--fh-gap) / 2) var(--fh-gap)",
	"--primary-text-color": "var(--fh-text)",
	"--secondary-text-color": "var(--fh-text-soft)",
	"--state-icon-color": "var(--fh-text-soft)",
	"--ha-switch-background-color": "var(--fh-track)",
	"--ha-switch-border-color": "var(--fh-track)",
	"--ha-switch-thumb-background-color": "var(--fh-switch-knob)",
	"--ha-switch-thumb-border-color": "var(--fh-switch-knob)",
	"--ha-switch-checked-background-color": "var(--fh-switch-on)",
	"--ha-switch-checked-border-color": "var(--fh-switch-on)",
	"--ha-switch-checked-thumb-background-color": "var(--fh-switch-knob)",
	"--ha-switch-checked-thumb-border-color": "var(--fh-switch-knob)",
	...Object.fromEntries(Object.entries(nu).map(([e, t]) => [`--${e}`, ru[t]]))
}, au = Object.entries(iu).map(([e, t]) => `${e}: ${t};`).join(" "), 
// src/core/page.ts
ou = {
	"--app-header-background-color": "var(--fh-header)",
	"--app-header-text-color": "var(--fh-text)",
	"--app-header-border-bottom": "none",
	"font-family": "var(--fh-font)",
	"--ha-section-grid-column-gap": "var(--fh-gap)",
	"--ha-section-grid-row-gap": "var(--fh-gap)"
}, su = /* @__PURE__ */ new WeakMap();
function cu(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function lu(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = su.get(e) ?? /* @__PURE__ */ new Map();
	su.set(e, r);
	for (let [e, i] of Object.entries(t)) {
		let t = r.get(e) ?? {
			users: 0,
			before: n.getPropertyValue(e)
		};
		r.set(e, {
			...t,
			users: t.users + 1
		}), n.setProperty(e, i);
	}
	return () => {
		for (let e of Object.keys(t)) {
			let t = r.get(e);
			t && (t.users > 1 ? r.set(e, {
				...t,
				users: t.users - 1
			}) : (r.delete(e), t.before ? n.setProperty(e, t.before) : n.removeProperty(e)));
		}
	};
}
var uu = (e) => lu(cu(e, "hui-root"), ou), 
// src/cards/header-card.ts
du = {
	night: "good_night",
	morning: "good_morning",
	day: "good_afternoon",
	evening: "good_evening"
}, ed = (e, t, n) => n.rooms.flatMap(t).filter((t) => A(e.states[t])), td = class extends R {
	constructor(...e) {
		super(...e), this.restoreFrame = () => void 0;
	}
	static {
		this.styles = [L, o`
      :host {
        padding: 4px;
      }
      h1 {
        margin: 0;
        font-size: 30px;
        line-height: 1.15;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .date {
        margin-top: 6px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-height: 40px;
        padding: 0 14px;
        border-radius: 99px;
        font-size: 14px;
        font-weight: 500;
        --mdc-icon-size: 18px;
      }
      /* A finger needs more room than the chip shows. */
      button.chip::before {
        content: "";
        position: absolute;
        inset: -2px 0;
      }
      .chip ha-icon {
        color: var(--fh-accent-text);
      }
      .chip:disabled,
      .chip:disabled ha-icon {
        color: var(--fh-text-soft);
        cursor: default;
      }
      .steady {
        display: inline-grid;
      }
      .steady::after {
        content: attr(data-widest);
        height: 0;
        overflow: hidden;
        visibility: hidden;
      }
      .chip.warning ha-icon {
        color: color-mix(in srgb, rgb(var(--fh-red)), #fff var(--fh-tint-white));
      }
      .summary {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        margin-top: 18px;
        padding: 14px 0;
      }
      .figure {
        padding: 4px 8px 4px 18px;
      }
      .figure + .figure {
        border-inline-start: 1px solid var(--fh-line);
      }
      .figure b {
        display: block;
        font-size: 28px;
        line-height: 1.15;
        font-weight: 600;
        letter-spacing: -0.03em;
      }
      button.figure:disabled {
        cursor: default;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), this.restoreFrame = uu(this), this.timer = setInterval(() => this.requestUpdate(), 6e4);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.timer), this.restoreFrame();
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
		if (!e) return S;
		let t = this.config?.room ? this.home(e).rooms.find((e) => e.id === this.config?.room) : void 0, n = /* @__PURE__ */ new Date(), r = D(e, ((e) => du[e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening"])(n.getHours())), i = e.user?.name?.split(" ")[0], a = t?.name ?? (i ? `${r}, ${i}` : r), o = new Intl.DateTimeFormat(E(e), {
			weekday: "long",
			day: "numeric",
			month: "long"
		}).format(n), s = t ? this.roomChips(e) : this.homeChips(e);
		return b`<h1>${a}</h1>
      ${t ? S : b`<div class="label date">${o}</div>`}
      ${t || this.look !== "air" ? S : this.summary(e)}
      <div class="chips">${s.map((e) => this.chip(e))}</div>`;
	}
	chip(e) {
		let t = e.widest ? b`<span class="steady" data-widest=${e.widest}>${e.text}</span>` : e.text, n = b`<ha-icon .icon=${e.icon}></ha-icon>${t}`, { target: r } = e, i = `chip surface ${e.isWarning ? "warning" : ""}`;
		return r ? b`<button class=${i} ?disabled=${e.isIdle} @click=${() => this.popup(r)}>
          ${n}
        </button>` : b`<span class=${i}>${n}</span>`;
	}
	lit(e) {
		return ed(e, (e) => e.lights, this.home(e));
	}
	opened(e) {
		return ed(e, (e) => e.openings, this.home(e));
	}
	summary(e) {
		let t = this.home(e).rooms.map((t) => ai(e, t.temperature)).filter((e) => e !== void 0), n = t.reduce((e, t) => e + t, 0) / t.length, r = (t, n, r, i = !1) => b`<button
        class="figure"
        ?disabled=${r.length === 0}
        @click=${() => this.popup({
			title: ur(D(e, t)),
			icon: n,
			entities: r,
			allOff: i
		})}
      >
        <b>${r.length}</b><span class="label">${ur(D(e, t))}</span>
      </button>`, i = this.lit(e);
		return b`<div class="summary surface">
      <div class="figure">
        <b>${t.length === 0 ? "–" : M(e, n)}</b>
        <span class="label">${D(e, "indoors")}</span>
      </div>
      ${r(i.length === 1 ? "light_on" : "lights_on", "mdi:lightbulb-group-outline", i, !0)}
      ${r("open_now", "mdi:window-open-variant", this.opened(e))}
    </div>`;
	}
	homeChips(e) {
		let t = this.home(e), n = this.lit(e), r = this.opened(e), i = t.problems.filter((t) => A(e.states[t])), a = function(e, t) {
			return t.batteries.filter((t) => {
				let n = e.states[t]?.state;
				if (n === void 0) return !1;
				if (F(t) === "binary_sensor") return n === "on";
				let r = Number(n);
				return n.trim() !== "" && Number.isFinite(r) && r <= ns;
			});
		}(e, t), o = [], s = (t, n, r, i = !1) => {
			if (r.length === 0) return;
			let a = D(e, t);
			o.push({
				icon: n,
				isWarning: i,
				text: `${r.length} ${a}`,
				target: {
					title: ur(a),
					icon: n,
					entities: r
				}
			});
		}, c = t.weather ? e.states[t.weather] : void 0, l = c?.attributes.temperature;
		return c && typeof l == "number" && o.push({
			icon: nd[c.state] ?? "mdi:weather-partly-cloudy",
			text: `${M(e, l)} ${e.formatEntityState?.(c) ?? ""}`.trim(),
			target: { entityId: c.entity_id }
		}), s("problem", "mdi:alert-outline", i, !0), this.look !== "air" && (o.push(...this.lightsChip(e, n)), s("open_now", "mdi:window-open-variant", r)), s("battery_low", "mdi:battery-alert-variant-outline", a, !0), i.length + r.length + a.length === 0 && o.push({
			icon: "mdi:check-circle-outline",
			text: D(e, "all_good")
		}), o;
	}
	lightsChip(e, t) {
		let n = this.home(e).rooms.flatMap((e) => e.lights).length;
		if (n === 0) return [];
		let r = "mdi:lightbulb-group-outline", i = D(e, t.length === 1 ? "light_on" : "lights_on");
		return [{
			icon: r,
			text: `${t.length} ${i}`,
			widest: `${"8".repeat(String(n).length)} ${D(e, "lights_on")}`,
			isIdle: t.length === 0,
			target: {
				title: ur(i),
				icon: r,
				entities: t,
				allOff: !0
			}
		}];
	}
	roomChips(e) {
		let t = this.home(e).rooms.find((e) => e.id === this.config?.room);
		if (!t) return [];
		let n = [], r = ai(e, t.temperature);
		r !== void 0 && t.temperature && n.push({
			icon: "mdi:thermometer",
			text: M(e, r),
			target: { entityId: t.temperature }
		});
		let i = ai(e, t.humidity);
		i !== void 0 && t.humidity && n.push({
			icon: "mdi:water-outline",
			text: `${Math.round(i)} %`,
			target: { entityId: t.humidity }
		});
		let a = t.presence.find((t) => A(e.states[t]));
		return a && n.push({
			icon: "mdi:motion-sensor",
			text: D(e, "presence_on"),
			target: { entityId: a }
		}), n;
	}
}, nd = {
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
}, 
// src/cards/heading-card.ts
rd = class extends R {
	static {
		this.styles = [L, o`
      h2 {
        margin: 12px 4px 4px;
        font-size: 18px;
        line-height: 1.3;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
    `];
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched() {
		return [];
	}
	render() {
		return b`<h2>${this.config?.heading}</h2>`;
	}
}, 
// src/cards/navigation-card.ts
id = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1, ad = class extends R {
	constructor(...e) {
		super(...e), this.restore = [];
	}
	static {
		this.styles = [L, o`
      :host {
        animation: none;
      }
      nav {
        position: fixed;
        z-index: 3;
        inset-inline: var(--ha-sidebar-width, 0px) 0;
        bottom: calc(14px + var(--safe-area-inset-bottom, 0px));
        display: flex;
        justify-content: center;
        padding: 0 14px;
        pointer-events: none;
      }
      .bar {
        display: flex;
        gap: 4px;
        max-width: 100%;
        box-sizing: border-box;
        padding: 6px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface-solid);
        box-shadow: var(--fh-shadow-popup);
        overflow-x: auto;
        scrollbar-width: none;
        pointer-events: auto;
      }
      .page {
        flex: 1 0 auto;
        display: grid;
        justify-items: center;
        gap: 2px;
        min-width: 76px;
        max-width: 140px;
        min-height: 52px;
        padding: 6px 12px;
        box-sizing: border-box;
        border-radius: calc(var(--fh-radius) - 6px);
        color: var(--fh-text-soft);
        font-size: 13px;
        font-weight: 600;
        transition:
          background 0.25s,
          color 0.25s;
        --mdc-icon-size: 22px;
      }
      .page span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .page[aria-current] {
        background: var(--fh-control);
        color: var(--fh-text);
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), this.restore = [uu(this)], this.config?.current !== "home" && this.restore.push(((e) => lu(cu(e, "hui-view-container"), iu))(this)), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (let e of this.restore) e();
		this.releaseSpace?.(), this.releaseSpace = void 0;
	}
	updated() {
		!this.isConnected || this.pages().length < 2 || (this.releaseSpace ??= ((e, t) => lu(cu(e, "hui-view-container"), { "padding-bottom": t }))(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"));
	}
	pages() {
		let { hass: e, config: t } = this;
		return !e || !t ? [] : t.pages.filter((t) => id(t, e));
	}
	getCardSize() {
		return 0;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched() {
		return [];
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return S;
		let n = this.pages();
		return n.length < 2 ? S : b`<nav aria-label=${D(e, "pages")}>
      <div class="bar">
        ${n.map(({ title: e, path: n, icon: r }) => b`<button
              class="page"
              aria-current=${n === t.current ? "page" : S}
              @click=${() => ci(this, n)}
            >
              <ha-icon .icon=${r ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span>${e}</span>
            </button>`)}
      </div>
    </nav>`;
	}
}, 
// src/cards/room-card.ts
od = 3, sd = 5, cd = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, ld = (e) => e.devices.filter((e) => cd.test(e)), ud = (e) => [
	e.lights,
	e.media,
	e.climates,
	e.covers,
	e.openings,
	e.presence
], dd = class extends R {
	static {
		this.styles = [L, o`
      .surface {
        display: flex;
        flex-direction: column;
        min-height: 158px;
        padding: 16px;
        gap: 12px;
        container-type: inline-size;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 600;
      }
      .open {
        margin-top: auto;
      }
      .name {
        font-size: 17px;
        hyphens: auto;
        overflow-wrap: break-word;
      }
      .icons {
        display: flex;
        gap: 8px;
        z-index: 1;
        pointer-events: none;
      }
      .device {
        pointer-events: auto;
        display: grid;
        place-items: center;
        flex: none;
        width: min(40px, calc((100cqw - 16px) / 3));
        aspect-ratio: 1;
        border-radius: var(--fh-radius-small);
        --mdc-icon-size: 20px;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        transition:
          background 0.2s,
          color 0.2s,
          scale 0.12s;
      }
      .device:active {
        scale: 0.92;
      }
      .device.active {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      :host([look="focus"]) .surface.on .device.active {
        color: var(--fh-accent);
        background: var(--fh-on-accent);
      }
      :host([look="focus"]) .top {
        min-height: 28px;
      }
      :host([look="air"]) .surface {
        min-height: 172px;
        padding: 18px;
      }
      :host([look="air"]) .open {
        padding-inline-end: 34px;
      }
      :host([look="air"]) .icons {
        position: absolute;
        right: 14px;
        top: 14px;
        flex-direction: column;
        gap: 6px;
      }
      /* On a phone two icons leave the name its space. */
      @container (width < 200px) {
        :host([look="air"]) .open {
          padding-inline-end: 0;
        }
        :host([look="air"]) .device:nth-child(n + 3) {
          display: none;
        }
      }
      @container (width < 120px) {
        :host([look="air"]) .device:nth-child(n + 2) {
          display: none;
        }
      }
      :host([look="air"]) .device {
        width: 40px;
        --mdc-icon-size: 19px;
      }
    `];
	}
	getGridOptions() {
		return {
			columns: this.config?.wide ? 12 : 6,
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
		return [
			...ud(t).flat(),
			...ld(t),
			...n
		];
	}
	render() {
		let { hass: e } = this, t = e && this.room(e);
		if (!t) return S;
		let n = t.lights.some((t) => A(e.states[t])), r = ai(e, t.temperature), i = r === void 0 ? void 0 : M(e, r), a = this.look === "air", o = [a ? i : void 0, function(e, t) {
			let n = (t) => t.filter((t) => A(e.states[t])), r = n(t.lights).length;
			if (r > 0) return `${r} ${D(e, r === 1 ? "light_on" : "lights_on")}`;
			let i = n(t.climates).map((t) => e.states[t]);
			if (i.length > 0) return D(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
			if (n(t.media).length > 0) return D(e, "media_on");
			let a = n(ld(t)).length;
			return a > 0 ? `${a} ${D(e, a === 1 ? "device_on" : "devices_on")}` : D(e, "all_off");
		}(e, t)].filter(Boolean).join(" · "), s = function(e, t, n) {
			let r = (t) => Number(!A(e.states[t])), i = ud(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
			return [...a, ...o].slice(0, n);
		}(e, t, this.config?.wide ? sd : od);
		return b`<div class="surface ${n ? "on" : ""}" lang=${E(e)}>
      <div class="top">
        <span class="icon" style="--color:${t.color}">
          <ha-icon .icon=${t.icon}></ha-icon>
        </span>
        ${a ? S : b`<span class="temperature">${i}</span>`}
      </div>
      <button class="open cover" @click=${() => ci(this, si(t.id))}>
        <span class="name">${t.name}</span>
        <span class="label">${o}</span>
      </button>
      <div class="icons">${s.map((t) => this.icon(e, t))}</div>
    </div>`;
	}
	icon(e, t) {
		let n = e.states[t], r = O(t) === "light";
		return b`<button
      class="device ${A(n) ? "active" : ""}"
      aria-label="${K(n, t)}: ${j(e, n)}"
      @click=${() => r ? void e.callService("light", "toggle", { entity_id: t }) : this.popup({ entityId: t })}
      @contextmenu=${(e) => {
			e.preventDefault(), this.popup({ entityId: t });
		}}
    >
      <ha-icon .icon=${ni(n).icon}></ha-icon>
    </button>`;
	}
}, 
// src/components/dial.ts
ef = 130, tf = 135, q = 270, nf = 54, rf = (e, t) => {
	let n = (e + tf) * Math.PI / 180, r = (e) => (ef + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, af = `M${rf(0, 96)}A96 96 0 1 1 ${rf(q, 96)}`, of = `M${rf(0, 96)}h0.01`, sf = Array.from({ length: 55 }, (e, t) => {
	let n = t / nf * q;
	return `M${rf(n, 112)}L${rf(n, t % 9 == 0 ? 124 : 118)}`;
}), cf = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, lf = class extends T {
	static {
		this.properties = {
			value: { type: Number },
			min: { type: Number },
			max: { type: Number },
			step: { type: Number },
			label: { type: String },
			note: { type: String },
			format: { attribute: !1 },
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
      position: relative;
      max-width: 260px;
      width: 100%;
      margin: auto;
      container-type: inline-size;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
      fill: none;
      stroke-linecap: round;
    }
    .ring {
      stroke: var(--fh-dial-rest);
      stroke-width: var(--fh-size-dial);
    }
    .value {
      stroke: var(--fh-accent);
      stroke-width: var(--fh-size-dial);
      transition: stroke-dasharray 0.3s ease-out;
    }
    .ticks {
      opacity: var(--fh-opacity-dial-ticks);
      stroke: var(--fh-track);
      stroke-width: 2;
    }
    .ticks .on {
      stroke: var(--fh-accent-text);
    }
    .ticks path {
      transition: stroke 0.3s;
    }
    .knob {
      transform-origin: ${ef}px ${ef}px;
      transition: transform 0.3s ease-out;
    }
    .knob path {
      stroke: var(--fh-accent);
      stroke-width: var(--fh-size-dial-knob);
    }
    .knob path + path {
      stroke: #fff;
      stroke-width: 15px;
    }
    .dragging :is(.value, .knob, .ticks path) {
      transition: none;
    }
    /* Only the ring itself takes the finger; the page still scrolls everywhere else. */
    .touch {
      stroke: transparent;
      stroke-width: 48px;
      pointer-events: stroke;
      touch-action: none;
      cursor: grab;
      outline: none;
    }
    :host([disabled]) :is(svg, output) {
      opacity: 0.4;
    }
    :host([disabled]) :is(.value, .knob) {
      visibility: hidden;
    }
    :host([disabled]) .touch {
      pointer-events: none;
    }
    .dragging .touch {
      cursor: grabbing;
    }
    svg:has(.touch:focus-visible) {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 4px;
      border-radius: var(--fh-radius);
    }
    .center {
      position: absolute;
      inset: 15% 0 0;
      display: grid;
      place-content: center;
      gap: 6px;
      text-align: center;
      pointer-events: none;
    }
    output {
      font-size: clamp(30px, 23cqw, 54px);
      line-height: 1;
      font-weight: var(--fh-weight-title);
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
    }
    .note {
      font-size: 14px;
      color: var(--fh-text-soft);
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
      }
    }
  `;
	}
	constructor() {
		super(), this.pending = new cl(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	get current() {
		return this.dragged ?? this.pending.value("value", this.value);
	}
	shareOf(e) {
		return Math.min(1, Math.max(0, (e - this.min) / (this.max - this.min || 1)));
	}
	render() {
		let e = this.current, t = this.disabled ? 0 : this.shareOf(e), n = this.disabled ? "–" : this.format(e);
		return b`<svg viewBox="0 0 260 226" class=${this.dragged === void 0 ? "" : "dragging"}>
        <g class="ticks">
          ${sf.map((e, n) => nn`<path class=${!this.disabled && n / nf <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${af} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${af} />
        <g class="knob" style="transform:rotate(${t * q}deg)">
          <path d=${of} />
          <path d=${of} />
        </g>
        <path
          class="touch"
          d=${af}
          role="slider"
          tabindex=${this.disabled ? -1 : 0}
          aria-disabled=${this.disabled}
          aria-label=${this.label}
          aria-valuemin=${this.min}
          aria-valuemax=${this.max}
          aria-valuenow=${e}
          aria-valuetext=${n}
          @pointerdown=${this.onDown}
          @pointermove=${this.onMove}
          @pointerup=${this.onUp}
          @pointercancel=${this.onCancel}
          @keydown=${this.onKey}
        />
      </svg>
      <div class="center">
        <output>${n}</output>
        <span class="note">${this.note}</span>
      </div>`;
	}
	toStep(e) {
		let t = Number((Math.round(e / this.step) * this.step).toFixed(2));
		return Math.min(this.max, Math.max(this.min, t));
	}
	valueAt(e) {
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - ef * n, i = e.clientY - t.top - ef * n, a = (Math.atan2(i, r) * 180 / Math.PI - tf + 720) % 360, o = a > 315 ? 0 : Math.min(q, a);
		return this.toStep(this.min + o / q * (this.max - this.min));
	}
	onDown(e) {
		e.button !== 0 || this.disabled || (this.pointerId = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId), this.dragged = this.valueAt(e));
	}
	onMove(e) {
		if (this.pointerId !== e.pointerId || this.dragged === void 0) return;
		let t = this.valueAt(e);
		Math.abs(this.shareOf(t) - this.shareOf(this.dragged)) < .5 && (this.dragged = t);
	}
	onUp(e) {
		this.pointerId === e.pointerId && this.dragged !== void 0 && this.commit(this.dragged);
	}
	onCancel() {
		this.pointerId = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = cf[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, 
// src/components/slider.ts
uf = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, df = 6, ep = class extends T {
	static {
		this.properties = {
			value: { type: Number },
			min: { type: Number },
			max: { type: Number },
			label: { type: String },
			unit: { type: String },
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
      height: max(36px, var(--slider-size, 6px));
      touch-action: pan-y;
    }
    .track {
      position: relative;
      height: 100%;
      cursor: pointer;
      outline: none;
    }
    /* A finger needs more room than the slider takes. */
    .track::before {
      content: "";
      position: absolute;
      inset: -4px 0;
    }
    .bar {
      position: absolute;
      inset: 50% 0 auto;
      height: var(--slider-size, 6px);
      translate: 0 -50%;
      border-radius: var(--slider-radius, 3px);
      overflow: hidden;
      background: var(--fh-track);
    }
    .track:focus-visible .bar {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 3px;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--fh-fill);
      transition: width 0.2s;
    }
    .dragging .fill {
      transition: none;
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 22px;
      height: 22px;
      margin: -11px 0 0 -11px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 6px rgba(20, 30, 40, 0.35);
      transition:
        left 0.2s,
        scale 0.15s;
    }
    .dragging .thumb {
      transition: scale 0.15s;
      scale: 1.15;
    }
    :host([kind="temperature"]) .bar {
      background: linear-gradient(90deg, #ffb35c, #fff3e0 55%, #cfe2ff);
    }
    :host([kind="hue"]) .bar {
      background: linear-gradient(90deg, red, #ff0, lime, cyan, blue, magenta, red);
    }
    :host([kind="temperature"]) .fill,
    :host([kind="hue"]) .fill {
      display: none;
    }
    :host([disabled]) {
      opacity: 0.4;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .fill,
      .thumb,
      .dragging .thumb {
        transition: none;
      }
    }
  `;
	}
	constructor() {
		super(), this.pending = new cl(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return b`<div
      class="track ${this.dragged === void 0 ? "" : "dragging"}"
      role="slider"
      tabindex=${this.disabled ? -1 : 0}
      aria-label=${this.label}
      aria-disabled=${this.disabled}
      aria-valuemin=${this.min}
      aria-valuemax=${this.max}
      aria-valuenow=${Math.round(e)}
      aria-valuetext=${`${Math.round(e)}${this.unit}`}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onCancel}
      @click=${(e) => e.stopPropagation()}
      @keydown=${this.onKey}
    >
      <div class="bar"><div class="fill" style="width:${n}%"></div></div>
      <div class="thumb" style="left:clamp(11px, ${n}%, calc(100% - 11px))"></div>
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < df || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = uf[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, 
// src/popup/embedded-card.ts
tp = class extends T {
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
      ${a(au)}
    }
    .failed {
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      font-size: 14px;
    }
  `;
	}
	willUpdate(e) {
		e.has("config") && !np(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? b`${this.card}` : b`<div class="failed">
        ${this.hass ? D(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !np(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function np(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
// src/popup/back-button.ts
var rp = "fhPopup", ip = 300, ap = (e) => typeof e == "object" && !!e && rp in e, op = Promise.resolve(), sp = 0, cp = class {
	constructor(e) {
		this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
			ap(e.state) || this.onBack();
		};
	}
	async enter() {
		this.isEntered = !0, sp += 1, await op, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
	}
	leave() {
		return !this.isEntered || (this.isEntered = !1, --sp, window.removeEventListener("popstate", this.onPopState), !ap(window.history.state)) || (op = new Promise((e) => {
			let t = () => {
				window.removeEventListener("popstate", t), clearTimeout(n), e();
			}, n = setTimeout(t, ip);
			window.addEventListener("popstate", t);
		}), window.history.back()), op;
	}
	mark() {
		this.isEntered && !ap(window.history.state) && window.history.pushState({ [rp]: !0 }, "");
	}
}, 
// src/popup/controls/base-controls.ts
J = o`
  .panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding: 18px;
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
    font-size: 15px;
    font-weight: 600;
  }
  .value {
    font-weight: 500;
    color: var(--fh-text-soft);
  }
  fh-slider {
    --slider-size: var(--fh-size-bar);
    --slider-radius: var(--fh-radius-bar);
  }
  fh-slider:is([kind="temperature"], [kind="hue"]) {
    --slider-size: var(--fh-size-scale);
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
    background: var(--fh-control);
    cursor: pointer;
    --mdc-icon-size: 22px;
    transition:
      background 0.2s,
      color 0.2s,
      scale 0.12s;
  }
  select {
    width: 100%;
    padding: 0 12px;
  }
  option {
    color: var(--fh-text);
    background: var(--fh-surface-solid);
  }
  button:not(:disabled):active {
    scale: 0.96;
  }
  button.on {
    color: var(--fh-on-accent);
    background: var(--fh-accent);
    box-shadow: var(--fh-shadow-accent);
  }
  .with-text button {
    display: grid;
    justify-items: center;
    gap: 2px;
    padding: 8px 6px;
    font-size: 13px;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  button:disabled,
  select:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media (hover: hover) {
    /* No heavier than a plain "button", so that buttons with a colour of their own keep it. */
    button:where(:not(.on, :disabled):hover) {
      background: color-mix(in srgb, var(--fh-text) 8%, var(--fh-control));
    }
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    button,
    select {
      transition: none;
    }
  }
`, Y = class extends T {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = J;
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || k(t) ? [] : this.controls(e, t).filter((e) => e !== S);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? S : b`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(O(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return b`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e, t = !1) {
		return e.length === 0 ? S : b`<div class="buttons ${t ? "with-text" : ""}">
      ${e.map(({ icon: e, label: n, action: r, on: i, disabled: a }) => b`<button
            class=${i ? "on" : ""}
            aria-label=${n}
            title=${n}
            aria-pressed=${i === void 0 ? S : i}
            ?disabled=${a ?? !1}
            @click=${r}
          >
            <ha-icon .icon=${e}></ha-icon
            >${t ? b`<span>${n.replaceAll("/", "/​")}</span>` : S}
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i, a = !1) {
		if (!Array.isArray(t) || t.length < 2) return S;
		let o = t.map(String), s = o.includes(String(n));
		return this.row(e, "", b`<select
        aria-label=${e}
        ?disabled=${a}
        @change=${(e) => i(e.target.value)}
      >
        ${s ? S : b`<option value="" disabled selected>–</option>`}
        ${o.map((e) => b`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
}, 
// src/popup/controls/climate-controls.ts
lp = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, up = class extends Y {
	constructor(...e) {
		super(...e), this.pending = new cl(this);
	}
	static {
		this.styles = [J, o`
      .target {
        display: grid;
        place-items: center;
        font-size: 24px;
        font-weight: 600;
      }
      .dial-row {
        display: grid;
        grid-template-columns: 52px minmax(0, 1fr) 52px;
        align-items: center;
        gap: 8px;
      }
      .dial-row button {
        height: 52px;
      }
      /* Ring and range share one place, so that a change of the mode moves nothing below. */
      .targets {
        display: grid;
        align-items: center;
        min-height: 172px;
      }
      .targets > * {
        grid-area: 1 / 1;
      }
      .range {
        display: grid;
        gap: 18px;
      }
      .spacer {
        visibility: hidden;
      }
      .buttons.with-text {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
      }
    `];
	}
	controls(e, t) {
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${D(e, "now")} ${M(e, r)}` : "", a = G(t, V.RANGE) && (typeof n.target_temp_low == "number" || !G(t, V.TARGET)), o = a ? [this.target(e, t, "target_temp_low", D(e, "heat_to"), i), this.target(e, t, "target_temp_high", D(e, "cool_to"), "")] : [this.target(e, t, "temperature", D(e, "target_temperature"), i)], s = typeof n.temperature == "number" || G(t, V.TARGET | V.RANGE), c = b`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [b`<div class="targets">
              ${a ? b`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			G(t, V.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : S,
			G(t, V.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : S,
			G(t, V.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : S
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !G(t, n === "temperature" ? V.TARGET : V.RANGE)) return i ? this.row(i, "", S) : S;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, ol(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => b`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? b`<div class="dial-row">
        ${l("mdi:minus", D(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${al(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => M(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", D(e, "increase"), 1)}
      </div>` : this.row(r, i, b`<div class="buttons">
        ${l("mdi:minus", D(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? M(e, this.pending.value(n, a)) : "–"}</output
        >
        ${l("mdi:plus", D(e, "increase"), 1)}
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
		return !Array.isArray(n) || n.length < 2 ? S : this.buttons(n.map(String).map((n) => ({
			icon: lp[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(D(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
}, 
// src/popup/controls/cover-controls.ts
dp = [
	"curtain",
	"door",
	"gate"
], em = class extends Y {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = dp.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			G(t, H.POSITION) && typeof n == "number" ? this.slider(D(e, "position"), n, "set_cover_position", "position") : S,
			this.buttons([
				...G(t, H.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: D(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...G(t, H.STOP) ? [{
					icon: "mdi:stop",
					label: D(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...G(t, H.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: D(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			G(t, H.TILT_POSITION) && typeof r == "number" ? this.slider(D(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : S
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, b`<fh-slider
        label=${e}
        unit=" %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
}, 
// src/popup/controls/fan-controls.ts
tm = class extends Y {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [G(t, nl.SPEED) ? this.row(D(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", b`<fh-slider
              label=${D(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : S, G(t, nl.PRESET) ? this.choice(D(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : S];
	}
}, 
// src/popup/controls/light-controls.ts
nm = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], rm = [
	{
		key: "color_orange",
		shown: "#ff8a3d",
		hs: [25, 90]
	},
	{
		key: "color_red",
		shown: "#f25f5c",
		hs: [358, 90]
	},
	{
		key: "color_purple",
		shown: "#c65bd6",
		hs: [290, 80]
	},
	{
		key: "color_blue",
		shown: "#5b7cf0",
		hs: [225, 85]
	},
	{
		key: "color_turquoise",
		shown: "#35b6b0",
		hs: [176, 80]
	},
	{
		key: "color_green",
		shown: "#6cc04a",
		hs: [105, 80]
	}
], im = class extends Y {
	static {
		this.styles = [J, o`
      .colors {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
      }
      .color {
        flex: none;
        width: 44px;
        min-height: 44px;
        border-radius: var(--fh-radius-small);
      }
    `];
	}
	controls(e, t) {
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = ri(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = nm.includes(String(r.color_mode));
		return [
			ii(t) ? this.row(D(e, "brightness"), n ? `${a} %` : "–", b`<fh-slider
              label=${D(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : S,
			i.includes("color_temp") ? this.row(D(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", b`<fh-slider
              kind="temperature"
              label=${D(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : S,
			i.some((e) => nm.includes(String(e))) ? this.row(D(e, "color"), n && d ? `${Math.round(u)}°` : "–", b`<fh-slider
                kind="hue"
                label=${D(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${rm.map(({ key: t, shown: n, hs: r }) => b`<button
                      class="color"
                      aria-label=${D(e, t)}
                      title=${D(e, t)}
                      style="background:${n}"
                      @click=${() => this.call("turn_on", { hs_color: r })}
                    ></button>`)}
              </div>`) : S
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
}, 
// src/popup/controls/lock-controls.ts
am = 5e3, om = class extends Y {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			asking: { state: !0 }
		};
	}
	static {
		this.styles = [J, o`
      .ask {
        color: var(--fh-on-accent);
        background: rgb(var(--fh-red));
      }
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `];
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAsking();
	}
	controls(e, t) {
		return t.attributes.code_format ? [b`<div class="note">${D(e, "lock_needs_code")}</div>`] : ["locked", "locking"].includes(t.state) ? this.asking ? [b`<button class="ask" @click=${this.unlock}>${D(e, "unlock_confirm")}</button>`] : [b`<button @click=${this.ask}>${D(e, "unlock")}</button>`] : [b`<button @click=${() => this.call("lock")}>${D(e, "lock")}</button>`];
	}
	ask() {
		this.asking = !0, this.timer = setTimeout(() => this.stopAsking(), am);
	}
	unlock() {
		this.stopAsking(), this.call("unlock");
	}
	stopAsking() {
		clearTimeout(this.timer), this.asking = !1;
	}
}, 
// src/popup/controls/media-controls.ts
sm = (e) => ["off", "standby"].includes(e.state), cm = class extends Y {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [J, o`
      .now {
        display: flex;
        align-items: center;
        gap: 14px;
        height: 80px;
      }
      .now > div {
        min-width: 0;
      }
      .picture {
        display: grid;
        place-items: center;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        --mdc-icon-size: 28px;
      }
      img,
      .picture {
        flex: none;
        width: 72px;
        height: 72px;
        object-fit: cover;
        border-radius: var(--fh-radius-control);
      }
      .title {
        font-size: 15px;
        font-weight: 600;
        line-height: 1.25;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        overflow-wrap: anywhere;
      }
      .artist {
        font-size: 14px;
        color: var(--fh-text-soft);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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
		return [
			this.nowPlaying(e, t),
			this.playback(e, t),
			this.volume(e, t),
			G(t, U.SOURCE) ? this.choice(D(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), sm(t)) : S
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return b`<div class="now">
      ${typeof a == "string" && a !== this.broken ? b`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : b`<span class="picture"><ha-icon .icon=${ni(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? b`<div class="artist">${o}</div>` : S}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = sm(t), i = [];
		return G(t, U.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: D(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), G(t, U.PAUSE | U.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: D(e, n ? "pause" : "play"),
			disabled: r || !G(t, n ? U.PAUSE : U.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), G(t, U.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: D(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = sm(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = G(t, U.MUTE) ? b`<button
          class=${o ? "on" : ""}
          aria-label=${D(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : S;
		if (G(t, U.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(D(e, "volume"), o ? D(e, "muted") : typeof n == "number" ? `${t} %` : "–", b`<div class="volume">
          <fh-slider
            label=${D(e, "volume")}
            unit=" %"
            .disabled=${r || typeof n != "number"}
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${s}
        </div>`);
		}
		return G(t, U.VOLUME_STEP) ? this.row(D(e, "volume"), o ? D(e, "muted") : "", b`<div class="buttons">
        <button
          ?disabled=${r}
          aria-label=${D(e, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${r}
          aria-label=${D(e, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${s}
      </div>`) : s;
	}
};
// src/core/preset.ts
function lm(e, t, n) {
	let r = new Set(t.map(P)), i = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.entities)) {
		if (e.states[t.entity_id] === void 0) continue;
		let r = n(t);
		if (!r) continue;
		let a = `${O(t.entity_id)}.${r}`, o = i.get(a);
		(o === void 0 || t.entity_id.length < o.length) && i.set(a, t.entity_id);
	}
	let a = (t) => !r.has(t) && !e.entities[t]?.hidden, o = (e, t) => t.map((t) => i.get(`${e}.${t}`)).filter((e) => e !== void 0);
	return {
		keys: [...i.keys()],
		all: (e, t) => o(e, t).filter(a),
		best: (e, t) => o(e, t).slice(0, 1).filter(a)
	};
}
var um = 10, dm = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", eh = ({ parts: e }) => e.flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]), 
// src/core/air-purifier-preset.ts
th = [
	{
		sensor: "filter_life_remaining",
		resets: []
	},
	{
		sensor: "dust_filter_life_remaining",
		resets: ["reset_dust_filter"]
	},
	{
		sensor: "upper_filter_life_remaining",
		resets: ["reset_upper_filter"]
	}
], X = "class:", nh = [
	["aqi", `${X}pm25`],
	[`${X}pm10`],
	[`${X}temperature`],
	[`${X}humidity`],
	[`${X}carbon_dioxide`]
];
function rh(e, t, n = []) {
	let r = e.entities[t];
	if (O(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = lm(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${X}${r}` : void 0;
	}(e, t, r) : void 0), o = th.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: nh.flatMap((e) => a("sensor", e))
	};
}
// src/core/vacuum-preset.ts
var ih = [
	"cleangenius",
	"cleaning_mode",
	"work_mode",
	"mop_mode",
	"mop_pad_humidity",
	"mop_intensity",
	"water_flow",
	"water_volume",
	"water_amount",
	"cleaning_route"
], ah = [
	{
		keys: [
			"start_auto_empty",
			"empty_dustbin",
			"station_action_empty_dustbin"
		],
		label: "empty_dustbin",
		icon: "mdi:delete-empty-outline"
	},
	{
		keys: ["self_clean", "station_action_wash_mop"],
		label: "wash_mop",
		icon: "mdi:water-sync"
	},
	{
		keys: ["manual_drying", "station_action_dry_mop"],
		label: "dry_mop",
		icon: "mdi:weather-windy"
	},
	{
		keys: ["base_station_cleaning", "station_action_clean_base"],
		label: "clean_station",
		icon: "mdi:shimmer"
	}
], oh = [
	"water_shortage",
	"is_water_shortage",
	"no_water",
	"clean_box_empty",
	"dirty_box_full",
	"clean_fluid_empty",
	"bin_full"
], sh = ["error", "vacuum_error"], ch = [
	...sh,
	"dock_error",
	"low_water_warning",
	"dirty_water_tank_status",
	"dust_bag_status",
	"detergent_status"
], lh = [
	"",
	"0",
	"100",
	"none",
	"ok",
	"no_error",
	"no_warning",
	"installed",
	"disabled",
	"not_available",
	"unknown",
	"unavailable"
], uh = [
	["current_room"],
	["cleaning_progress", "clean_percent"],
	[
		"cleaned_area",
		"cleaning_area",
		"stats_area",
		"clean_area"
	],
	[
		"cleaning_time",
		"stats_time",
		"clean_time"
	],
	[
		"last_clean_end",
		"cleaning_history",
		"last_mission"
	]
], dh = [
	{
		sensors: ["main_brush_left", "main_brush_time_left"],
		resets: [
			"reset_main_brush",
			"reset_main_brush_consumable",
			"reset_vacuum_main_brush"
		]
	},
	{
		sensors: ["side_brush_left", "side_brush_time_left"],
		resets: [
			"reset_side_brush",
			"reset_side_brush_consumable",
			"reset_vacuum_side_brush"
		]
	},
	{
		sensors: ["filter_left", "filter_time_left"],
		resets: [
			"reset_filter",
			"reset_air_filter_consumable",
			"reset_vacuum_filter"
		]
	},
	{
		sensors: ["sensor_dirty_left", "sensor_time_left"],
		resets: [
			"reset_sensor",
			"reset_sensor_consumable",
			"reset_vacuum_sensor_dirty"
		]
	},
	{
		sensors: ["mop_pad_left", "mop_life_time_left"],
		resets: ["reset_mop_pad"]
	},
	{
		sensors: ["strainer_time_left"],
		resets: ["reset_dock_strainer_consumable"]
	},
	{
		sensors: ["cleaning_brush_time_left"],
		resets: ["reset_dock_cleaning_brush_consumable"]
	},
	{
		sensors: ["wheel_dirty_left"],
		resets: ["reset_wheel"]
	},
	{
		sensors: ["washboard_cleaning_left"],
		resets: ["reset_washboard_cleaning"]
	},
	...[
		"fluffing_roller",
		"roller_mop_filter",
		"water_outlet_filter",
		"dirty_water_channel"
	].map((e) => ({
		sensors: [`${e}_dirty_left`],
		resets: [`reset_${e}`]
	})),
	...[
		"tank_filter",
		"silver_ion",
		"detergent",
		"squeegee",
		"scale_inhibitor",
		"deodorizer",
		"onboard_dirty_water_tank"
	].map((e) => ({
		sensors: [`${e}_left`],
		resets: [`reset_${e}`]
	}))
], eg = "lifespan_";
function tg(e, t, n = []) {
	if (O(t) !== "vacuum") return;
	let r = function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	}(e, t), { keys: i, all: a, best: o } = lm(e, n, (e) => rg(e, r) && !function(e, t) {
		if (O(e.entity_id) !== "select") return !1;
		let n = ng(e.entity_id), r = `${ng(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${eg}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: [`reset_${e}`]
	})), c = {
		settings: a("select", ih),
		actions: ah.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", oh), ...a("sensor", ch)],
		readings: uh.flatMap((e) => o("sensor", e)),
		parts: [...dh, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
var ng = (e) => e.slice(e.indexOf(".") + 1), rg = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), ig = ({ settings: e, actions: t, alerts: n }) => [
	...e,
	...t.map(({ entity: e }) => e),
	...n
];
// src/core/device-preset.ts
function ag(e, t, n) {
	switch (O(t)) {
		case "vacuum": {
			let r = tg(e, t, n);
			return r && {
				...r,
				controls: ig(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = rh(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
// src/popup/controls/upkeep-controls.ts
var og = 5e3, sg = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: dm(e, t.sensor)
})), cg = class extends Y {
	constructor(...e) {
		super(...e), this.atOpening = [];
	}
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 },
			asking: { state: !0 }
		};
	}
	static {
		this.styles = [J, o`
      .part {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 6px 10px;
      }
      /* What does not fit is cut; a second line would move the others when a level changes. */
      .part .row {
        grid-template-columns: minmax(0, 1fr);
      }
      .part .caption {
        gap: 6px;
      }
      .part .caption span:first-child {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .part .value {
        flex: none;
      }
      .level {
        height: 6px;
        border-radius: 3px;
        background: var(--fh-track);
        overflow: hidden;
      }
      .level span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--fh-text-soft);
      }
      .due .value {
        color: rgb(var(--fh-red));
      }
      .due .level span {
        background: rgb(var(--fh-red));
      }
      button {
        /* Wide enough for both labels in every language, so that it does not grow when it asks. */
        min-width: 128px;
        padding: 0 8px;
      }
      .ask {
        color: var(--fh-on-accent);
        background: rgb(var(--fh-red));
      }
    `];
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAsking();
	}
	willUpdate(e) {
		e.has("entity") && (this.atOpening = []);
	}
	controls(e) {
		let t = ag(e, this.entity, this.dashboard?.hide);
		if (!t) return [];
		let n = function(e, t) {
			return t.parts.flatMap(({ sensor: t, reset: n }) => {
				let r = e.states[t], i = r && !k(r) && r.state !== "" ? Number(r.state) : NaN;
				if (!Number.isFinite(i)) return [];
				let a = dm(e, t);
				return [{
					sensor: t,
					reset: n,
					value: i,
					isPercent: a,
					isDue: i <= (a ? um : 0)
				}];
			}).sort((e, t) => Number(t.isDue) - Number(e.isDue) || Number(t.isPercent) - Number(e.isPercent) || e.value - t.value);
		}(e, t);
		if (this.atOpening.length === 0) {
			let r = t.keepsUnknownParts ? sg(e, t, n) : [];
			this.atOpening = [...n, ...r];
		}
		return this.atOpening.map((t) => this.level(e, t, n.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = eu(e, t), o = n !== void 0 && this.asking === n, s = D(e, o ? "part_replaced_confirm" : "part_replaced");
		return b`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? j(e, e.states[t]) : "–"}</span>
        </div>
        ${r ? b`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, i?.value ?? 0))}%"></span>
              </div>` : S}
      </div>
      ${n ? b`<button
              class=${o ? "ask" : ""}
              aria-label="${s}: ${a}"
              ?disabled=${e.states[n]?.state === "unavailable"}
              @click=${() => o ? this.reset(n) : this.ask(n)}
            >
              ${s}
            </button>` : S}
    </div>`;
	}
	ask(e) {
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stopAsking(), og);
	}
	reset(e) {
		this.stopAsking(), this.hass?.callService("button", "press", { entity_id: e });
	}
	stopAsking() {
		clearTimeout(this.timer), this.asking = void 0;
	}
}, 
// src/core/vacuum-rooms.ts
lg = 3e3;
async function ug(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), lg);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
// src/popup/controls/index.ts
var dg = {
	"fh-light-controls": im,
	"fh-climate-controls": up,
	"fh-cover-controls": em,
	"fh-media-controls": cm,
	"fh-vacuum-controls": class extends Y {
		static {
			this.properties = {
				hass: { attribute: !1 },
				entity: { type: String },
				dashboard: { attribute: !1 },
				areas: { state: !0 },
				chosen: { state: !0 },
				alertHeight: { state: !0 }
			};
		}
		static {
			this.styles = [J, o`
      .alert {
        min-height: 44px;
        padding: 10px 14px;
        font-weight: 600;
        text-align: start;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: color-mix(in srgb, rgb(var(--fh-red)) 14%, var(--fh-surface-solid));
      }
      .alert.full {
        overflow-y: auto;
        white-space: normal;
      }
      .alert:disabled {
        opacity: 1;
        font-weight: 500;
        color: var(--fh-text-soft);
        background: none;
      }
      .rooms {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        min-height: 48px;
      }
      .rooms button {
        padding: 0 16px;
      }
      .settings {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
        gap: 18px 12px;
      }
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `];
		}
		constructor() {
			super(), this.chosen = [];
		}
		willUpdate(e) {
			e.has("entity") && (this.areas = void 0, this.chosen = [], this.alertHeight = void 0, this.asked = void 0);
			let t = this.hass?.states[this.entity], n = !!t && !k(t) && G(t, W.CLEAN_AREA);
			this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
		}
		async loadAreas(e, t) {
			let n = await ug(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
			t === this.entity && (this.areas = n);
		}
		controls(e, t) {
			let n = tg(e, this.entity, this.dashboard?.hide), r = function(e, t) {
				let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && F(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
				return Number.isFinite(o) ? Math.round(o) : void 0;
			}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : S], a = G(t, W.CLEAN_AREA);
			return a && this.areas === void 0 ? i : [
				...i,
				a ? this.rooms(e) : S,
				this.settings(e, t, n),
				n ? this.station(e, n) : S,
				r === void 0 ? S : this.row(D(e, "battery"), `${r} %`, S)
			];
		}
		mainButtons(e, t) {
			let n = ["cleaning", "returning"].includes(t.state), r = n && G(t, W.PAUSE), i = [];
			return r ? i.push({
				icon: "mdi:pause",
				label: D(e, "pause"),
				action: () => this.call("pause")
			}) : G(t, W.START) && i.push({
				icon: "mdi:play",
				label: D(e, "start"),
				disabled: t.state === "cleaning",
				action: () => this.call("start")
			}), G(t, W.STOP) && i.push({
				icon: "mdi:stop",
				label: D(e, "stop"),
				disabled: !n && t.state !== "paused",
				action: () => this.call("stop")
			}), G(t, W.RETURN) && i.push({
				icon: "mdi:home-import-outline",
				label: D(e, "return_home"),
				disabled: ["docked", "returning"].includes(t.state),
				action: () => this.call("return_to_base")
			}), G(t, W.LOCATE) && i.push({
				icon: "mdi:map-marker-outline",
				label: D(e, "locate"),
				action: () => this.call("locate")
			}), i;
		}
		alert(e, t, n) {
			let r = n.alerts.filter((t) => function(e, t) {
				let n = e.states[t]?.state ?? "";
				return O(t) === "binary_sensor" ? n === "on" : !lh.includes(n);
			}(e, t)), i = r.some((t) => ((e, t) => sh.includes(e.entities[t]?.translation_key ?? ""))(e, t)), a = [...t.state === "error" && !i ? [this.errorText(e, t)] : [], ...r.map((t) => this.alertText(e, t))].join(" · "), { alertHeight: o } = this;
			return b`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : S}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || D(e, "all_good")}
      </button>
    </div>`;
		}
		async toggleAlert(e) {
			let t = e.currentTarget;
			this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
		}
		errorText(e, t) {
			let { error: n } = t.attributes, r = j(e, t);
			return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
		}
		alertText(e, t) {
			let n = eu(e, t);
			if (O(t) === "binary_sensor") return n;
			let r = e.states[t], i = r?.attributes.description;
			return `${n}: ${typeof i == "string" ? i : j(e, r)}`;
		}
		rooms(e) {
			if (this.areas === void 0 || this.areas === "failed") return S;
			if (this.areas.length === 0) return e.user?.is_admin ? b`<div class="note">${D(e, "rooms_not_assigned")}</div>` : S;
			let t = this.areas.map((t) => ({
				id: t,
				name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
			})).sort((t, n) => t.name.localeCompare(n.name, E(e)));
			return this.row(D(e, "rooms_to_clean"), "", b`<div class="rooms">
          ${t.map(({ id: e, name: t }) => {
				let n = this.chosen.includes(e);
				return b`<button
              class=${n ? "on" : ""}
              aria-pressed=${n}
              @click=${() => this.chosen = n ? this.chosen.filter((t) => t !== e) : [...this.chosen, e]}
            >
              ${t}
            </button>`;
			})}
        </div>
        <button
          class="clean"
          ?disabled=${this.chosen.length === 0}
          @click=${() => {
				this.call("clean_area", { cleaning_area_id: this.chosen }), this.chosen = [];
			}}
        >
          ${D(e, "clean_rooms")}
        </button>`);
		}
		settings(e, t, n) {
			let r = [G(t, W.SPEED) ? this.choice(D(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : S, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== S);
			return r.length === 0 ? S : b`<div class="settings">${r}</div>`;
		}
		setting(e, t) {
			let n = e.states[t], r = eu(e, t);
			return n.state === "unavailable" ? this.row(r, "", b`<select aria-label=${r} disabled>
          <option>–</option>
        </select>`) : this.choice(r, n.attributes.options, n.state, (t) => e.formatEntityState?.(n, t) ?? t, (n) => void e.callService("select", "select_option", {
				entity_id: t,
				option: n
			}));
		}
		station(e, t) {
			return this.buttons(t.actions.map(({ entity: t, label: n, icon: r }) => ({
				icon: r,
				label: D(e, n),
				disabled: e.states[t]?.state === "unavailable",
				action: () => void e.callService("button", "press", { entity_id: t })
			})), !0);
		}
	},
	"fh-upkeep-controls": cg,
	"fh-fan-controls": tm,
	"fh-lock-controls": om
}, e_ = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), 
// node_modules/lit-html/directives/keyed.js
t_ = ec(class extends tc {
	constructor() {
		super(...arguments), this.key = S;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (sc(e), this.key = t), n;
	}
}), 
// src/popup/editor/editor-styles.ts
n_ = o`
  button,
  input,
  textarea {
    font: inherit;
    font-size: 14px;
    color: var(--fh-text);
    border: 0;
    border-radius: var(--fh-radius-control);
    background: var(--fh-control);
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
    color: var(--fh-on-accent);
    background: var(--fh-accent);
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
    font-size: 14px;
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
    font-size: 14px;
    line-height: 1.5;
    color: var(--fh-text-soft);
  }
  :focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
`, r_ = o`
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
  .announcement {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`, 
// src/popup/editor/ha-elements.ts
i_ = 5e3, a_;
function o_() {
	return a_ ??= s_().then((e) => (e.cardEditor || (a_ = void 0), e));
}
async function s_() {
	try {
		await Promise.race([c_(), l_()]);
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
async function c_() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var l_ = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), i_)), 
// src/popup/editor/cards-editor.ts
u_ = {
	config: { views: [] },
	editMode: !0
}, d_ = { views: [] }, e1 = class extends T {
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
		this.styles = [n_, o`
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
		super.connectedCallback(), o_().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return S;
		if (!t) return b`<p class="note">${D(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return b`${this.cards.length > 0 ? this.list(e) : S}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? b`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${D(e, "add_another_card")}
            </button>` : this.isInvalid ? b`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${D(e, "discard")}
            </button>` : S}`;
	}
	list(e) {
		return this.cards.map((t, n) => b`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? b`<button
                  class="icon"
                  aria-label="${D(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : S}
          <button
            class="icon"
            aria-label="${D(e, "remove")}: ${t.type}"
            ?disabled=${this.isInvalid && n !== this.selected}
            @click=${() => this.removeCard(n)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`);
	}
	picker(e, t) {
		return t.picker ? b`<hui-card-picker
      .hass=${e}
      .lovelace=${d_}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? b`<hui-card-element-editor
        .hass=${e}
        .lovelace=${u_}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			t1(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${D(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? b`${t_(this.revision, b`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && t1(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : b`<p class="note">${D(e, "no_card_editor")}</p>`;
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
}, t1 = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "", 
// src/core/dashboard-store.ts
n1 = "custom:full-house", Z = class extends Error {
	constructor(e, t) {
		super(t), this.reason = e;
	}
}, r1 = 15e3;
async function i1(e, t) {
	let n, r = new Promise((t, r) => {
		n = setTimeout(() => r(new Z("other", D(e, "no_answer"))), r1);
	});
	try {
		return await Promise.race([t, r]);
	} finally {
		clearTimeout(n);
	}
}
function a1(e) {
	if (e instanceof Z) return e;
	let t = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return new Z(/not supported/i.test(t) ? "yaml" : "other", t);
}
async function o1(e, t, n) {
	try {
		if (!e.callWS) throw new Z("other", D(e, "no_connection"));
		let r = await i1(e, e.callWS({
			type: "lovelace/config",
			url_path: t
		}));
		if (r.strategy?.type !== n1) throw new Z("other", D(e, "not_our_dashboard"));
		let i = { ...r.strategy }, a = n(i.popups);
		return a ? i.popups = a : delete i.popups, so(i, e), await i1(e, e.callWS({
			type: "lovelace/config/save",
			url_path: t,
			config: {
				...r,
				strategy: i
			}
		})), i;
	} catch (e) {
		throw a1(e);
	}
}
function s1(e, t, n) {
	return no(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
function c1(e, t) {
	let n = e0(e, t), r = t.filter((e) => !n.includes(e));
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
var l1 = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function u1(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var d1 = (e) => e?.sections !== void 0 || e?.add !== void 0, e0 = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function t0(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function n0(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var r0 = (e, t) => JSON.stringify(e) === JSON.stringify(t), 
// src/core/yaml.ts
i0 = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, a0 = /^(true|false|null|yes|no|on|off|y|n)$/i;
function o0(e) {
	return typeof e == "string" ? i0.test(e) && !a0.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
var s0 = (e) => Object.keys(e).length === 0;
function c0(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${o0(e)}`;
	if (s0(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${c0(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !s0(r) ? `${t}${o0(e)}:
${c0(r, n)}` : `${t}${o0(e)}: ${c0(r)}`).join("\n");
}
// src/popup/editor/section-editor.ts
var l0 = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], u0 = class extends T {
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
		this.styles = [n_, o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), o_().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? S : b`<label>
        ${D(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return b`<label>
        ${D(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return b`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return b`<p class="note">${D(e, "loading")}</p>`;
		let n = t.entities.map(P);
		return this.hasForm ? b`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${l0}
        .computeLabel=${(t) => D(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : b`<label>
      ${D(e, "entities_by_line")}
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
}, 
// src/popup/editor/sort-controller.ts
d0 = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = ev(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = ev(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
		}, this.onDrag = (e) => {
			if (!this.dragged) return;
			let { list: t, key: n } = this.dragged, r = this.rows(t).filter((t) => {
				let { top: r, height: i } = t.getBoundingClientRect();
				return t.dataset.key !== n && r + i / 2 < e.clientY;
			});
			this.moveTo(t, n, r.length);
		}, this.stop = () => {
			this.dragged && this.host.requestUpdate(), this.dragged = void 0, window.removeEventListener("pointermove", this.onDrag), window.removeEventListener("pointerup", this.stop), window.removeEventListener("pointercancel", this.stop);
		}, e.addController(this);
	}
	hostDisconnected() {
		this.stop();
	}
	isDragged(e, t) {
		return this.dragged?.list === e && this.dragged.key === String(t);
	}
	rows(e) {
		return [...this.host.renderRoot.querySelector(`ul[data-list="${e}"]`)?.children ?? []];
	}
	indexOf(e, t) {
		return this.rows(e).findIndex((e) => e.dataset.key === t);
	}
	moveTo(e, t, n) {
		let r = this.indexOf(e, t), i = Math.min(this.rows(e).length - 1, Math.max(0, n));
		r >= 0 && r !== i && this.move(e, r, i);
	}
};
function ev(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
// src/popup/editor/popup-editor.ts
var tv = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, nv = [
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
], rv = class extends T {
	static {
		this.properties = {
			hass: { attribute: !1 },
			dashboard: { attribute: !1 },
			entity: { type: String },
			urlPath: { attribute: !1 },
			scope: { state: !0 },
			items: { state: !0 },
			opened: { state: !0 },
			isDirty: { state: !0 },
			isAsking: { state: !0 },
			isSaving: { state: !0 },
			message: { state: !0 },
			yaml: { state: !0 },
			announcement: { state: !0 }
		};
	}
	static {
		this.styles = [
			n_,
			r_,
			o`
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
        min-height: 44px;
        font-size: 14px;
        font-weight: 400;
      }
      input[type="radio"] {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--fh-accent);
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
        background: var(--fh-popup);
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
        font-size: 13px;
        border-radius: var(--fh-radius-control);
        background: var(--fh-surface);
      }
    `
		];
	}
	constructor() {
		super(), this.sort = new d0(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.urlPath = null, this.scope = "entities", this.items = [], this.isDirty = !1, this.isAsking = !1, this.isSaving = !1, this.message = "", this.yaml = "", this.announcement = "";
	}
	disconnectedCallback() {
		super.disconnectedCallback(), window.removeEventListener("beforeunload", this.onUnload);
	}
	willUpdate(e) {
		e.has("entity") && this.load(), e.has("isDirty") && (this.isDirty ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload)), e.has("isSaving") && (this.inert = this.isSaving);
	}
	render() {
		let { hass: e } = this;
		return e ? b`${this.scopes(e)}
      <ul data-list="sections" @keydown=${this.sort.onKey}>
        ${B(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${nv.map(({ section: t, icon: n }) => b`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${D(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${D(e, "reset")}
      </button>
      ${this.footer(e)}` : S;
	}
	scopes(e) {
		let t = O(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => b`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && O(t) === O(e) && d1(n)).length;
		}(this.entity, this.dashboard.popups);
		return b`<fieldset>
      <legend>${D(e, "applies_to")}</legend>
      ${r("entities", D(e, "only_this_device"))}
      ${r("domains", `${D(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? b`<p class="note">${D(e, "others_keep_own")}: ${i}</p>` : S}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => b`<button
        class="icon"
        aria-label="${D(e, n)}: ${a}"
        title=${D(e, n)}
        aria-expanded=${i === void 0 ? S : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return b`<li
      data-key=${n}
      class="${i ? "" : "hidden"} ${this.sort.isDragged("sections", n) ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${D(e, "move")}: ${a}"
          title=${D(e, "move")}
          @pointerdown=${this.sort.start}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : b`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
              ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? b`<fh-section-editor
              .hass=${e}
              .section=${r}
              @fh-section-changed=${(e) => this.change(n, {
			section: e.detail.section,
			isInvalid: e.detail.isValid === !1
		})}
            ></fh-section-editor>` : S}
    </li>`;
	}
	footer(e) {
		return this.isAsking ? b`<div class="footer" role="alert">
        <p class="problem">${D(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${D(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${D(e, "discard")}</button>
        </div>
      </div>` : b`<div class="footer">
      ${this.message ? b`<p class="problem" role="alert">${this.message}</p>` : S}
      ${this.yaml ? b`<pre tabindex="0">${this.yaml}</pre>` : S}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${D(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${D(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? D(t, tv[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || D(t, "text") : e.type === "entities" ? D(t, "entities") : [D(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		return function(e, t) {
			return da.filter((n) => (n !== "controls" || t) && (n !== "members" || O(e) === "light") && (n !== "upkeep" || ["vacuum", "fan"].includes(O(e))));
		}(this.entity, ((e) => e_.has(O(e)))(this.entity));
	}
	load() {
		let { popups: e } = this.dashboard;
		this.items = c1((
		// src/core/popup-edit.ts
		function(e, t, n) {
			return no(e, n === "entities" ? t : { domains: t?.domains }).sections;
		})(this.entity, e, this.scope), this.available()), this.opened = void 0;
	}
	changeScope(e) {
		this.scope = e, this.message = "", this.yaml = "", this.isDirty || this.load();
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
		return t ? this.message = this.hass ? D(this.hass, "code_invalid") : "" : this.opened = e, !t;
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
		return c1(s1(this.entity, this.dashboard.popups, this.scope), this.available());
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(l1(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(u1(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = D(e, "section_empty");
			return;
		}
		let n = l1(this.items), r = (e) => function(e, t, n, r, i) {
			let a = O(t), o = r0(e0(r, i), e0(s1(t, e, n), i)), s = o ? {} : { sections: r }, c = { ...e?.entities }, l = { ...e?.domains };
			if (c[t] = t0(c[t]), n === "domains") {
				l[a] = {
					...t0(l[a]),
					...s
				};
				for (let [t, n] of Object.entries(c)) {
					if (O(t) !== a || !d1(n)) continue;
					let r = no(t, e).sections;
					r0(r, no(t, {
						domains: l,
						entities: c
					}).sections) || (c[t] = {
						...t0(n),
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
			return n0({
				domains: n0(l),
				entities: n0(c)
			});
		}(e, this.entity, this.scope, n, this.available());
		this.isSaving = !0;
		try {
			this.finish(await o1(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof Z && t.reason === "yaml", i = t instanceof Error ? t.message : String(t);
			this.message = n ? D(e, "yaml_dashboard") : `${D(e, "save_failed")}: ${i}`, n && (this.yaml = c0({ popups: r(this.dashboard.popups) ?? {} }));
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
}, 
// src/popup/popup.ts
iv = 12, av = class extends T {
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
      background: var(--fh-popup);
      box-shadow: var(--fh-shadow-popup);
      overflow: hidden;
      /* The upper edge is fixed: whatever changes below, the switch stays under the finger. */
      margin: max(24px, calc((100dvh - 860px) / 2)) auto auto;
      font-family: var(--fh-font);
      font-variant-numeric: tabular-nums;
      -webkit-font-smoothing: antialiased;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
      animation: appear 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    dialog::backdrop {
      background: var(--fh-backdrop);
      animation: dim 0.24s ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.97);
      }
    }
    @keyframes slide-in {
      from {
        transform: translateY(100%);
      }
    }
    @keyframes dim {
      from {
        opacity: 0;
      }
    }
    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 18px 14px;
    }
    .circle {
      display: grid;
      place-items: center;
      flex: none;
      width: 48px;
      height: 48px;
      border-radius: var(--fh-radius-icon);
      --mdc-icon-size: 24px;
      color: var(--fh-text-soft);
      background: var(--fh-control);
      transition: color 0.2s;
    }
    .circle.active {
      color: var(--fh-on-accent);
      background: var(--fh-icon-on);
    }
    .titles {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 19px;
      font-weight: 600;
      letter-spacing: -0.01em;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    /* Focused by the popup itself when its content changes; it is no control. */
    h2:focus {
      outline: none;
    }
    .label {
      font-size: 14px;
      text-wrap: balance;
      color: var(--fh-text-soft);
    }
    /* Beside a switch the state changes with a tap and must not add a line. */
    .titles:has(+ fh-switch) .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tool,
    .wide {
      font: inherit;
      color: inherit;
      border: 0;
      cursor: pointer;
      background: var(--fh-control);
    }
    .tool {
      display: grid;
      place-items: center;
      flex: none;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      --mdc-icon-size: 20px;
    }
    .wide {
      min-height: 48px;
      border-radius: var(--fh-radius-control);
      font-size: 14px;
      font-weight: 600;
    }
    .foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0 8px;
    }
    .quiet {
      padding: 0 12px;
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
        background: color-mix(in srgb, var(--fh-text) 8%, var(--fh-control));
      }
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    .body {
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 2px 18px 24px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 20px;
    }
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
    section:has(> [hidden]:last-child) {
      display: none;
    }
    /* Its height is not known yet; what follows would jump from under a finger. */
    section:has(> [loading]) ~ * {
      visibility: hidden;
    }
    h3 {
      margin: 0 2px;
      font-size: 17px;
      font-weight: 600;
    }
    .text {
      padding: 16px 18px;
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
        height: calc(100dvh - 24px);
        max-height: none;
        margin: 24px 0 0;
        border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
      }
      dialog[open] {
        animation: slide-in 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .body {
        flex: 1;
        align-content: start;
        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      }
    }
    /* The buttons of the editor stick to the bottom edge and bring their own space. */
    .body.editing {
      padding-bottom: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
      }
      dialog[open],
      dialog::backdrop {
        animation: none;
      }
    }
    ${uc}
  `;
	}
	constructor() {
		super(), this.dashboard = cs, this.backButton = new cp(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = function() {
			let e = window.location.pathname.split("/")[1] ?? "";
			return e === "" || e === "lovelace" ? null : e;
		}(), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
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
		return !e || !t ? S : b`<dialog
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
		return b`<header>
      ${this.stack.length > 1 || this.isEditing ? b`<button class="tool" aria-label=${D(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : S}
      ${r}
      <div class="titles">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${i && !this.isEditing ? ul(e, e.states[i], t) : S}
      <button class="tool" aria-label=${D(e, "close")} @click=${this.requestClose}>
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
		let n = b`<span class="circle"><ha-icon .icon=${t.icon}></ha-icon></span>`;
		return b`${this.header(e, t.title, String(t.entities.length), n)}
      <div class="body">
        <section>${this.entityCards(t.entities, !0)}</section>
        ${t.allOff ? b`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${D(e, "all_lights_off")}
              </button>` : S}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = no(t, this.dashboard.popups), i = b`<span class="circle ${A(n) ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? ni(n).icon}></ha-icon>
    </span>`, a = ss(e, us(e, this.dashboard), t)?.name, o = r.title ?? dl(K(n, t), a), s = [a, j(e, n)].filter(Boolean).join(" · ");
		return b`${this.header(e, o, s, i, t)}
    ${t_(t, b`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, r.sections)}
      </div>`)}`;
	}
	content(e, t, n) {
		return b`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin ? b`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${D(e, "edit_popup")}
              </button>` : S}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${D(e, "more")}
        </button>
      </div>`;
	}
	editor(e) {
		return b`<fh-popup-editor
      .hass=${this.hass}
      .dashboard=${this.dashboard}
      .entity=${e}
      .urlPath=${this.urlPath}
      @fh-editor-close=${(e) => {
			this.dashboard = e.detail.dashboard ?? this.dashboard, this.isEditing = !1;
		}}
    ></fh-popup-editor>`;
	}
	section(e, t, n, r) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = us(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? S : this.block(D(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return ag(e, t, this.dashboard.hide)?.parts.length ? this.block(D(e, "upkeep"), b`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : S;
		if (n === "history") return this.block(D(e, "history"), this.card({
			type: "history-graph",
			hours_to_show: 24,
			entities: [t]
		}));
		if (n === "device") {
			let n = this.others(e, t, r), i = ag(e, t, this.dashboard.hide) !== void 0, a = n.filter((e) => O(e) === "lock"), o = n.filter((e) => O(e) !== "lock");
			return n.length === 0 ? S : this.block(D(e, "also_on_device"), b`${this.entityCards(a)}
            ${o.length > 0 ? this.card({
				type: "entities",
				entities: i ? o.map((t) => ({
					entity: t,
					name: eu(e, t)
				})) : o,
				show_header_toggle: !1
			}) : S}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(P), !0)) : this.block(n.title, b`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = ag(e, t, r), a = n.includes("controls"), o = n.includes("upkeep"), s = a && o && i && i.parts.length > 0 && i.readings.length > 0 ? i.readings : void 0;
		if (s) {
			let n = this.readings.get(t) ?? s.filter((t) => !k(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let c = i ? [...a ? i.controls : [], ...o ? eh(i) : []] : [];
		return os(e, t, r).filter((e) => !c.includes(e)).slice(0, iv);
	}
	controls(e, t) {
		if (O(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (O(t)) {
				case "light": return b`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
				case "climate": return b`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
				case "cover": return b`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
				case "media_player": return b`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
				case "vacuum": return b`<fh-vacuum-controls
        .hass=${e}
        .entity=${t}
        .dashboard=${n}
      ></fh-vacuum-controls>`;
				case "fan": return b`<fh-fan-controls .hass=${e} .entity=${t}></fh-fan-controls>`;
				case "lock": return b`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
				default: return S;
			}
		}(e, t, this.dashboard);
		return n === S ? S : this.block(void 0, n);
	}
	block(e, t) {
		return b`<section>${e ? b`<h3>${e}</h3>` : S}${t}</section>`;
	}
	card(e) {
		return b`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return !this.hass || e.length === 0 ? S : dc(this.hass, this.dashboard, e, t);
	}
}, 
// src/strategy/dashboard.ts
ov = "var(--fh-background)", sv = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), cv = (e) => [
	e.lights,
	e.climates,
	e.covers,
	e.media,
	e.devices
].flat().length, lv = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function uv(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var dv = class extends HTMLElement {
	static getConfigElement() {
		return document.createElement("fh-settings-editor");
	}
	static getCreateSuggestions(e) {
		return {
			title: D(e, "home"),
			icon: "mdi:home-outline"
		};
	}
	static async generate(e, t) {
		return function(e, t) {
			so(e, t);
			let { rooms: n } = as(t, e), r = [function(e, t, n) {
				let r = (e, n = {}) => ({
					type: `custom:${e}`,
					dashboard: t,
					...n
				});
				return {
					title: t.title ?? D(e, "home"),
					path: oi,
					icon: "mdi:home-outline",
					type: "sections",
					max_columns: 3,
					background: ov,
					sections: [{
						type: "grid",
						column_span: 2,
						cards: [
							r("fh-header-card", { grid_options: { columns: "full" } }),
							sv(t, D(e, "rooms")),
							...function(e, t) {
								if (N(e) !== "focus") return t.map((e) => ({
									room: e,
									wide: !1
								}));
								let n = e.room_order?.length ? t[0] : t.reduce((e, t) => cv(t) > cv(e) ? t : e, t[0]);
								return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
									room: e,
									wide: e === n
								}));
							}(t, n).map(({ room: e, wide: t }) => r("fh-room-card", {
								room: e.id,
								wide: t
							}))
						]
					}],
					sidebar: { sections: [{
						type: "grid",
						cards: [sv(t, D(e, "active_now")), r("fh-active-card")]
					}] }
				};
			}(t, e, n), ...n.map((n) => function(e, t, n) {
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
					path: si(n.id),
					icon: n.icon,
					subview: !0,
					type: "sections",
					max_columns: 3,
					background: ov,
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
						cards: [sv(t, D(e, n)), {
							type: "custom:fh-devices-card",
							entities: r,
							dashboard: t
						}]
					}))]
				};
			}(t, e, n))];
			return {
				title: e.title ?? D(t, "home"),
				views: function(e, t, n, r) {
					let i = [...t, ...n].filter((e) => !e.subview).map(({ title: e, path: t, icon: n, visible: i }) => ({
						title: t === "home" ? r : e,
						path: t,
						icon: n,
						visible: i
					})), a = (t) => ({
						type: "custom:fh-navigation-card",
						dashboard: e,
						pages: i,
						current: t
					}), o = i.length < 2;
					return [...t.map((e) => ({
						...e,
						sections: e.sections.map((e, t) => t === 0 && !o ? {
							...e,
							cards: [...e.cards, a(oi)]
						} : e)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: uv(e.cards ?? [], lv, (e) => ({
									type: "vertical-stack",
									...e.view_layout !== void 0 && { view_layout: e.view_layout },
									cards: [e, t]
								}), t)
							};
							let r = (e) => {
								let { cards: t } = e;
								return Array.isArray(t) ? t : [];
							};
							return {
								...e,
								sections: uv(e.sections, (e) => lv(e) && r(e).some(lv), (e) => ({
									...e,
									cards: [...r(e), t]
								}), {
									type: "grid",
									cards: [t]
								}),
								...!n && typeof e.sidebar == "object" && e.sidebar !== null && { sidebar: {
									...e.sidebar,
									content_label: void 0,
									sidebar_label: void 0
								} }
							};
						}(e, a(e.path), o),
						subview: !0
					}))];
				}(e, r, (e.views ?? []).map((e, t) => ({
					background: ov,
					...e.sections && { type: "sections" },
					...e,
					path: eo(e, t)
				})), D(t, "home"))
			};
		}(e, t);
	}
}, 
// src/core/settings-edit.ts
ey = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0;
function ty(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !ey(e)));
}
function Q(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) ey(n[e]) && delete n[e];
	return n;
}
function ny(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(as(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return as(e, {
		...t,
		rooms: n
	}).rooms.map(({ id: e, name: n, icon: i, color: a }) => ({
		id: e,
		name: n,
		icon: i,
		color: r.get(e) ?? a,
		isHidden: t.rooms?.[e]?.hide === !0
	}));
}
function ry(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) ey(r[e]) && delete r[e];
	return Q(e, { rooms: ty({
		...e.rooms,
		[t]: r
	}) });
}
var iy = (e = []) => e.map((e, t) => ({
	...e,
	path: eo(e, t)
}));
function ay(e, t) {
	return Q(e, { views: t(iy(e.views)) });
}
function oy(e, t, n) {
	let r = (e.views ?? []).map((e, r) => {
		if (r !== t) return e;
		let i = {
			...e,
			...n
		};
		return i.icon || delete i.icon, i;
	});
	return {
		...e,
		views: r
	};
}
function sy(e, t, n, r) {
	let i = {
		...e.popups?.[t]?.[n],
		...r
	};
	return i.title || delete i.title, i.icon || delete i.icon, i.sections || delete i.sections, i.add || delete i.add, {
		...e,
		popups: {
			...e.popups,
			[t]: {
				...e.popups?.[t],
				[n]: i
			}
		}
	};
}
function cy(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = ty(t[e] ?? {});
		ey(n) ? delete t[e] : t[e] = n;
	}
	return Q(e, { popups: t });
}
// src/strategy/settings-editor.ts
var $ = (e) => typeof e == "string" && e.trim() !== "" ? e : "", ly = {
	title: $,
	name: $,
	icon: $,
	path: (e) => $(e).trim(),
	weather: $,
	color: (e) => dy(e)
}, uy = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, ly[e]?.(t) ?? t])), dy = (e) => Array.isArray(e) ? e.join(", ") : void 0, e2 = class extends T {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { state: !0 },
			opened: { state: !0 },
			hasForm: { state: !0 },
			message: { state: !0 },
			announcement: { state: !0 }
		};
	}
	static {
		this.styles = [
			n_,
			r_,
			o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${a(au)}
      }
      details {
        border-radius: var(--fh-radius);
        background: var(--fh-popup);
      }
      summary {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 52px;
        padding: 0 16px;
        border-radius: var(--fh-radius);
        font-size: 17px;
        font-weight: 600;
        cursor: pointer;
        list-style: none;
        --mdc-icon-size: 22px;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary .arrow {
        margin-inline-start: auto;
        transition: transform 0.2s;
      }
      details[open] .arrow {
        transform: rotate(180deg);
      }
      .content,
      .form {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .content {
        padding: 4px 12px 16px;
      }
      .form {
        padding: 12px 8px 8px;
      }
      li ha-icon.room {
        flex: none;
        color: var(--fh-text-soft);
        --mdc-icon-size: 22px;
      }
      li.plain .row {
        padding-inline-start: 10px;
      }
      .kind {
        display: block;
        font-size: 14px;
        font-weight: 400;
        color: var(--fh-text-soft);
      }
      .problem {
        position: sticky;
        top: 0;
        z-index: 2;
        margin: 0;
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.5;
        border-radius: var(--fh-radius-control);
        background: color-mix(in srgb, rgb(var(--fh-red)) 14%, var(--fh-surface-solid));
      }
      @media (prefers-reduced-motion: reduce) {
        summary .arrow {
          transition: none;
        }
      }
    `
		];
	}
	constructor() {
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.sort = new d0(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = iy(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return Q(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, D(e, "new_page"))));
		}, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		so(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), o_().then(({ form: e }) => this.hasForm = e);
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && ua(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? S : this.hasForm === void 0 ? b`<p class="note">${D(e, "loading")}</p>` : this.hasForm ? b`${this.message ? b`<p class="problem" role="alert">${this.message}</p>` : S}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : b`<p class="note">${D(e, "no_form")}</p>`;
	}
	group(e, t, n, r = !1) {
		return b`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${D(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = oa.map((t) => ({
			value: t,
			label: D(e, `style_${t}`)
		}));
		return this.form([
			{
				name: "title",
				label: "title",
				selector: { text: {} }
			},
			{
				name: "style",
				label: "style",
				selector: { select: {
					mode: "dropdown",
					options: n
				} }
			},
			{
				name: "weather",
				label: "weather",
				selector: { entity: { filter: { domain: "weather" } } }
			}
		], {
			title: t.title,
			style: N(t),
			weather: t.weather
		}, (e) => {
			let n = e.style === N({});
			this.change(Q(t, {
				...uy(e),
				...n && { style: void 0 }
			}));
		});
	}
	rooms(e, t) {
		let n = ny(e, t);
		return b`<p class="note">${D(e, n.length > 0 ? "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${B(n, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order ? b`<button
              class="reset-order"
              @click=${() => this.change(Q(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${D(e, "sort_by_name")}
            </button>` : S}`;
	}
	room(e, t, n) {
		let r = t.rooms?.[n.id], i = {
			name: r?.name,
			icon: r?.icon,
			color: ((e) => e === void 0 ? void 0 : String(e).split(",").map(Number))(n.color)
		};
		return this.row({
			list: "rooms",
			key: n.id,
			label: n.name,
			isHidden: n.isHidden,
			isSortable: !0,
			head: b`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(ry(t, n.id, { hide: !n.isHidden }))),
			details: () => b`${this.form([
				{
					name: "name",
					label: "name",
					selector: { text: {} }
				},
				{
					name: "icon",
					label: "icon",
					selector: { icon: {} }
				},
				{
					name: "color",
					label: "room_color",
					selector: { color_rgb: {} }
				}
			], i, (e) => this.change(ry(t, n.id, uy(e))))}
        ${r?.color ? b`<button
                class="reset-color"
                @click=${() => this.change(ry(t, n.id, { color: void 0 }))}
              >
                ${D(e, "automatic_color")}
              </button>` : S}`
		});
	}
	hiddenDevices(e, t) {
		return b`<p class="note">${D(e, "hidden_note")}</p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(P) }, ({ hide: e }) => this.change(function(e, t) {
			return Q(e, { hide: t.map((t) => e.hide?.find((e) => P(e) === t) ?? t) });
		}(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return b`<p class="note">${D(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${B(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${D(e, "add_page")}
      </button>`;
	}
	page(e, t, n, r) {
		let i = String(this.pageKeys[r]);
		return this.row({
			list: "pages",
			key: i,
			label: $(n.title) || D(e, "new_page"),
			isSortable: !0,
			head: n.icon ? b`<ha-icon class="room" .icon=${n.icon}></ha-icon>` : S,
			tools: this.tool("mdi:delete-outline", "remove", n.title, () => this.removePage(t, r)),
			details: () => b`${this.form([
				{
					name: "title",
					label: "title",
					selector: { text: {} }
				},
				{
					name: "icon",
					label: "icon",
					selector: { icon: {} }
				},
				{
					name: "path",
					label: "path",
					selector: { text: {} }
				}
			], {
				title: n.title,
				icon: n.icon,
				path: eo(n, r)
			}, (e) => this.change(oy(t, r, uy(e))))}
        ${n.sections ? b`<p class="note">${D(e, "sections_note")}</p>` : b`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(oy(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	popups(e, t) {
		let n = rs.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(sy(t, e, n, {}));
		};
		return b`<p class="note">${D(e, "popups_note")}</p>
      <ul data-list="popups">
        ${B(function(e) {
			return ["domains", "entities"].flatMap((t) => Object.entries(e?.[t] ?? {}).map(([e, n]) => ({
				scope: t,
				id: e,
				popup: n ?? {}
			})));
		}(t.popups), ({ scope: e, id: t }) => `${e}/${t}`, ({ scope: n, id: r, popup: i }) => this.row({
			list: "popups",
			key: `${n}/${r}`,
			label: n === "domains" ? this.kind(e, r) : K(e.states[r], r),
			note: D(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : K(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], cy({
					...e,
					popups: {
						...e.popups,
						[t]: r
					}
				});
			}(t, n, r))),
			details: () => b`${this.form([{
				name: "title",
				label: "title",
				selector: { text: {} }
			}, {
				name: "icon",
				label: "icon",
				selector: { icon: {} }
			}], {
				title: i.title,
				icon: i.icon
			}, (e) => this.change(sy(t, n, r, uy(e))))}
                ${i.sections || i.add ? b`<button
                        class="reset-content"
                        @click=${() => this.change(sy(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${D(e, "reset_content")}
                      </button>` : S}`
		}))}
      </ul>
      ${this.form([{
			name: "entity",
			label: "add_popup_device",
			selector: { entity: {} }
		}, {
			name: "kind",
			label: "add_popup_kind",
			selector: { select: {
				mode: "dropdown",
				options: n
			} }
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", $(e)) : r("domains", $(t)))}`;
	}
	row({ list: e, key: t, label: n, note: r, isHidden: i = !1, isSortable: a = !1, head: o = S, tools: s, details: c }) {
		let l = `${e}/${t}`, u = this.opened === l;
		return b`<li data-key=${t} class=${[
			i && "hidden",
			!a && "plain",
			this.sort.isDragged(e, t) && "dragged"
		].filter(Boolean).join(" ")}>
      <div class="row">
        ${a ? b`<button
                class="icon handle"
                aria-label="${D(this.hass, "move")}: ${n}"
                title=${D(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : S}
        ${o}
        <span class="grow"
          >${n}${r ? b`<span class="kind">${r}</span>` : S}</span
        >
        ${s}
        ${this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u)}
      </div>
      ${u ? b`<div class="form">${c()}</div>` : S}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return b`<button
      class="icon"
      aria-label="${D(this.hass, t)}: ${n}"
      title=${D(this.hass, t)}
      aria-expanded=${i ?? S}
      @click=${r}
    >
      <ha-icon .icon=${e}></ha-icon>
    </button>`;
	}
	form(e, t, n) {
		let r = Object.fromEntries(e.map(({ name: e, label: t }) => [e, t]));
		return b`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${e.map(({ name: e, selector: t }) => ({
			name: e,
			selector: t
		}))}
      .computeLabel=${({ name: e }) => D(this.hass, r[e])}
      @value-changed=${(r) => {
			r.stopPropagation();
			let { value: i } = r.detail, a = e.map(({ name: e }) => e).filter((e) => JSON.stringify(i[e]) !== JSON.stringify(t[e]));
			a.length > 0 && n(Object.fromEntries(a.map((e) => [e, i[e]])));
		}}
    ></ha-form>`;
	}
	kind(e, t) {
		return e.localize?.(`component.${t}.entity_component._.name`) || t;
	}
	moveRoom(e, t) {
		let { hass: n, config: r } = this;
		if (!n || !r) return;
		let i = u1(ny(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return Q(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = u1(this.pageKeys, e, t), this.change(ay(n, (n) => u1(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0), this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(ay(e, (e) => e.filter((e, n) => n !== t)));
	}
	newPageKey() {
		return this.lastPageKey += 1, this.lastPageKey;
	}
	announce(e, t, n) {
		this.announcement = `${e}: ${t + 1} / ${n}`;
	}
	open(e) {
		return !this.isCodeInvalid && (this.opened = e, !0);
	}
	change(e) {
		let { hass: t } = this;
		if (!t) return;
		this.config = e;
		let n = cy(e);
		try {
			if (this.isCodeInvalid) throw Error(D(t, "code_invalid"));
			so(n, t);
		} catch (e) {
			let n = e instanceof Error ? e.message : String(e);
			this.message = `${D(t, "not_applied")} ${n.replace(/^Full House Dashboard: /, "")}`;
			return;
		}
		this.message = "";
		let r = JSON.stringify(n);
		r !== this.known && (this.known = r, this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: n },
			bubbles: !0,
			composed: !0
		})));
	}
}, 
// src/index.ts
t2 = {
	"fh-slider": ep,
	"fh-switch": ll,
	"fh-dial": lf,
	...dg,
	"fh-popup-editor": rv,
	"fh-section-editor": u0,
	"fh-cards-editor": e1,
	"fh-settings-editor": e2,
	"fh-embedded-card": tp,
	"fh-popup": av,
	"fh-entity-card": tu,
	"fh-room-card": dd,
	"fh-header-card": td,
	"fh-heading-card": rd,
	"fh-devices-card": tl,
	"fh-navigation-card": ad,
	"fh-active-card": el,
	"ll-strategy-dashboard-full-house": dv
};
function n2() {
	(function() {
		if (document.getElementById(ca)) return;
		let e = document.createElement("style");
		e.id = ca, e.textContent = `${ea}
${[`:root { ${la({
			"accent-base": ta.base,
			"accent-bright": ta.bright,
			...ia
		})} }`, ...oa.flatMap((e) => {
			let { shared: t, light: n, dark: r } = aa[e], i = `:root[data-fh-style="${e}"]`;
			return [`${i} { ${la({
				...t,
				...n
			})} }`, `${i}[data-fh-mode="dark"] { ${la(r)} }`];
		})].join("\n")}`, document.head.append(e);
	})(), customElements.get("fh-popup") || function() {
		let e = (e) => {
			sp === 0 && ap(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	}();
	for (let [e, t] of Object.entries(t2)) customElements.get(e) || customElements.define(e, t);
	window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
		get description() {
			return D({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
n2();
export { n2 as register };
