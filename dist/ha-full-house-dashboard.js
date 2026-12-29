/*!
# Third-party notices

The built file `dist/ha-full-house-dashboard.js` contains the parts below. The build copies this document to the top of that file, so that the licences travel with it.

| Part                                                      | Copyright                        | License                   |
| --------------------------------------------------------- | -------------------------------- | ------------------------- |
| [Figtree](https://github.com/erikdkennedy/figtree) (font) | 2022 The Figtree Project Authors | SIL Open Font License 1.1 |
| [Lit](https://lit.dev)                                    | 2017 Google LLC                  | BSD 3-Clause              |

The fonts are unchanged subsets as published by [Fontsource](https://fontsource.org).

## Figtree

```text
Copyright 2022 The Figtree Project Authors (https://github.com/erikdkennedy/figtree)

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
var ee = globalThis, te = ee.ShadowRoot && (ee.ShadyCSS === void 0 || ee.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, re = Symbol(), le = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== re) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (te && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = le.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && le.set(t, e));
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
var ce = class extends HTMLElement {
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
ce.elementStyles = [], ce.shadowRootOptions = { mode: "open" }, ce[ie("elementProperties")] = /* @__PURE__ */ new Map(), ce[ie("finalized")] = /* @__PURE__ */ new Map(), n?.({ ReactiveElement: ce }), (e.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var r = globalThis, ue = (e) => e, de = r.trustedTypes, fe = de ? de.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, pe = "$lit$", h = `lit$${Math.random().toFixed(9).slice(2)}$`, me = "?" + h, he = `<${me}>`, ge = document, _e = () => ge.createComment(""), et = (e) => e === null || typeof e != "object" && typeof e != "function", tt = Array.isArray, nt = (e) => tt(e) || typeof e?.[Symbol.iterator] == "function", rt = "[ 	\n\f\r]", it = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, at = /-->/g, ot = />/g, g = RegExp(`>|${rt}(?:([^\\s"'>=/]+)(${rt}*=${rt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), st = /'/g, ct = /"/g, lt = /^(?:script|style|textarea|title)$/i, ut = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), _ = ut(1), dt = ut(2), v = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), ft = /* @__PURE__ */ new WeakMap(), pt = ge.createTreeWalker(ge, 129);
function mt(e, t) {
	if (!tt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return fe === void 0 ? t : fe.createHTML(t);
}
var ht = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = it;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === it ? c[1] === "!--" ? o = at : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = g) : (lt.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = g) : o = ot : o === g ? c[0] === ">" ? (o = i ?? it, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? g : c[3] === "\"" ? ct : st) : o === ct || o === st ? o = g : o === at || o === ot ? o = it : (o = g, i = void 0);
		let d = o === g && e[t + 1].startsWith("/>") ? " " : "";
		a += o === it ? n + he : l >= 0 ? (r.push(s), n.slice(0, l) + pe + n.slice(l) + h + d) : n + h + (l === -2 ? t : d);
	}
	return [mt(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, gt = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ht(t, n);
		if (this.el = e.createElement(l, r), pt.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = pt.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(pe)) {
					let t = u[o++], n = i.getAttribute(e).split(h), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? rn : r[1] === "?" ? an : r[1] === "@" ? on : nn
					}), i.removeAttribute(e);
				} else e.startsWith(h) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (lt.test(i.tagName)) {
					let e = i.textContent.split(h), t = e.length - 1;
					if (t > 0) {
						i.textContent = de ? de.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], _e()), pt.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], _e());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === me) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(h, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += h.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = ge.createElement("template");
		return n.innerHTML = e, n;
	}
};
function _t(e, t, n = e, r) {
	if (t === v) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = et(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = _t(e, i._$AS(e, t.values), i, r)), t;
}
var en = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? ge).importNode(t, !0);
		pt.currentNode = r;
		let i = pt.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new tn(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new sn(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = pt.nextNode(), a++);
		}
		return pt.currentNode = ge, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, tn = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = y, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = _t(this, e, t), et(e) ? e === y || e == null || e === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : e !== this._$AH && e !== v && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? nt(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== y && et(this._$AH) ? this._$AA.nextSibling.data = e : this.T(ge.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = gt.createElement(mt(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new en(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ft.get(e.strings);
		return t === void 0 && ft.set(e.strings, t = new gt(e)), t;
	}
	k(t) {
		tt(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(_e()), this.O(_e()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ue(e).nextSibling;
			ue(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, nn = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = y, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = y;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = _t(this, e, t, 0), (a = !et(e) || e !== this._$AH && e !== v) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = _t(this, r[n + o], t, o)) === v && (s = this._$AH[o]), a ||= !et(s) || s !== this._$AH[o], s === y ? e = y : e !== y && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, rn = class extends nn {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === y ? void 0 : e;
	}
}, an = class extends nn {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== y);
	}
}, on = class extends nn {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = _t(this, e, t, 0) ?? y) === v) return;
		let n = this._$AH, r = e === y && n !== y || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== y && (n === y || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, sn = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		_t(this, e);
	}
}, cn = {
	M: pe,
	P: h,
	A: me,
	C: 1,
	L: ht,
	R: en,
	D: nt,
	V: _t,
	I: tn,
	H: nn,
	N: an,
	U: on,
	B: rn,
	F: sn
};
(0, r.litHtmlPolyfillSupport)?.(gt, tn), (r.litHtmlVersions ??= []).push("3.3.3");
var ln = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new tn(t.insertBefore(_e(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
un = globalThis, b = class extends ce {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ln(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return v;
	}
};
b._$litElement$ = !0, b.finalized = !0, un.litElementHydrateSupport?.({ LitElement: b }), (0, un.litElementPolyfillSupport)?.({ LitElement: b }), (un.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var dn = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, fn = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), pn = class {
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
{ I: mn } = cn, hn = (e) => e, gn = () => document.createComment(""), _n = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new mn(r.insertBefore(gn(), i), r.insertBefore(gn(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = hn(e).nextSibling;
				hn(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, er = (e, t, n = e) => (e._$AI(t, n), e), tr = {}, nr = (e, t = tr) => e._$AH = t, rr = (e) => {
	e._$AR(), e._$AA.remove();
}, 
// node_modules/lit-html/directives/repeat.js
ir = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, x = fn(class extends pn {
	constructor(e) {
		if (super(e), e.type !== dn.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = er(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = er(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = er(i[d], a[m]), _n(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = er(i[f], a[p]), _n(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = ir(o, p, m), u = ir(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = _n(e, i[d]);
					er(t, a[p]), c[p] = t;
				} else c[p] = er(n, a[p]), _n(e, i[d], n), i[t] = null;
				p++;
			} else rr(i[f]), f--;
		} else rr(i[d]), d++;
		for (; p <= m;) {
			let t = _n(e, c[m + 1]);
			er(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && rr(e);
		}
		return this.ut = o, nr(e, c), v;
	}
}), 
// src/core/locales/de.ts
ar = {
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
	turn_on: "Einschalten",
	turn_off: "Ausschalten",
	turn_off_confirm: "Zum Ausschalten nochmals tippen",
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
	style_lamplight: "Lampenlicht – Räume leuchten im Licht ihrer Lampen",
	style_rooms: "Raumfarben – jeder Raum hat seine eigene",
	style_sky: "Himmel – vor dem Himmel der Tageszeit",
	style_focus: "Einfarbig – eine Farbe für alles, was an ist",
	weather: "Wetter",
	rooms_note: "Neue Räume erscheinen von selbst. Der erste ist der grösste, sobald du sie sortiert hast.",
	no_rooms: "Noch keine Räume. Ordne deine Geräte in Home Assistant Bereichen zu.",
	room_color: "Farbe (sichtbar in Lampenlicht und Raumfarben)",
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
	program: "Programm",
	phase: "Phase",
	resume: "Fortsetzen",
	unloaded: "Ausgeräumt",
	program_running: "Läuft",
	program_paused: "Pausiert",
	program_waiting: "Startet später",
	program_finished: "Fertig",
	program_stopped: "Gestoppt",
	program_off: "Aus",
	done_at: "fertig um",
	not_reachable: "nicht erreichbar",
	needs_you: "braucht dich",
	need_you: "brauchen dich",
	all_done: "Alles erledigt",
	maintenance_due: "Wartung fällig",
	part_left: "übrig",
	part_used: "benutzt",
	needs_care: "Braucht Pflege",
	plant_moisture: "Feuchtigkeit",
	plant_conductivity: "Nährstoffgehalt",
	plant_temperature: "Temperatur",
	plant_humidity: "Luftfeuchtigkeit",
	too_low: "zu niedrig",
	too_high: "zu hoch",
	all_closed: "Alles zu",
	watched: "überwacht",
	door_open: "Tür offen",
	door_lock: "Schloss",
	door_opener: "Antrieb",
	door_contact: "Kontakt",
	without_area: "Weitere",
	no_danger: "Keine Gefahr",
	danger_smoke: "Rauch",
	danger_carbon_monoxide: "Kohlenmonoxid",
	danger_gas: "Gas",
	danger_moisture: "Wasser",
	danger_alarm: "Alarm",
	topic_household: "Haushalt",
	topic_security: "Sicherheit",
	topic_home: "Zuhause",
	topics: "Themen",
	people: "Personen",
	done: "Erledigt",
	reachable_again: "Wieder erreichbar",
	detectors: "Melder",
	all_day: "Ganztägig",
	tomorrow: "Morgen",
	in_time: "in",
	today: "Heute",
	open_task: "Aufgabe offen",
	open_tasks: "Aufgaben offen",
	overdue: "Überfällig",
	no_date: "Ohne Datum",
	nothing_planned: "Nichts geplant",
	no_open_tasks: "Keine offenen Aufgaben",
	calendar_unreadable: "Der Kalender kann nicht gelesen werden",
	tasks_unreadable: "Die Aufgaben können nicht gelesen werden",
	list_unreadable: "Diese Liste kann nicht gelesen werden",
	next_days: "Nächste sieben Tage",
	and_more: "und {count} weitere",
	config_view: "braucht einen Titel",
	config_view_content: "braucht entweder Karten (cards) oder Abschnitte (sections) und einen passenden Typ; Panels und Strategien gehen nicht",
	config_view_segment: "muss ein Text aus Buchstaben (ohne Umlaute), Ziffern, \"-\" und \"_\" sein, zum Beispiel energie; Zahlen gehen nicht",
	config_view_reserved: "darf nicht mit \"room-\" beginnen und nicht der eines Themas sein, zum Beispiel topic-today; diese Pfade gehören den Räumen und Themen",
	config_view_path: "kommt doppelt vor; jede Seite braucht einen eigenen Pfad",
	config_style: "muss lamplight, rooms, sky oder focus sein",
	config_list: "muss eine Liste sein",
	config_color: "muss so aussehen: \"90, 160, 110\"",
	config_section: "muss ein Name oder ein Abschnitt mit einem Typ sein",
	config_section_name: "muss controls, members, upkeep, history, device oder ein Abschnitt mit einem Typ sein",
	config_section_type: "hat einen unbekannten Typ; möglich sind cards, entities oder text",
	config_cards: "braucht eine Liste von Karten",
	config_entities: "braucht eine Liste von Entitäten wie light.kitchen",
	config_topics: "braucht Einträge wie show, leave_out oder hide",
	config_topic: "darf nur today, household und security enthalten",
	config_text: "braucht einen Text"
}, 
// src/core/locales/en.ts
or = {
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
	turn_on: "Switch on",
	turn_off: "Switch off",
	turn_off_confirm: "Tap again to switch off",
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
	style_lamplight: "Lamplight – rooms glow in the light of their lamps",
	style_rooms: "Room colours – every room has its own",
	style_sky: "Sky – in front of the sky of the hour",
	style_focus: "Plain – one colour for what is on",
	weather: "Weather",
	rooms_note: "New rooms appear on their own. The first one is the largest once you have sorted them.",
	no_rooms: "No rooms yet. Assign your devices to areas in Home Assistant.",
	room_color: "Colour (shows in Lamplight and Room colours)",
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
	program: "Program",
	phase: "Phase",
	resume: "Resume",
	unloaded: "Unloaded",
	program_running: "Running",
	program_paused: "Paused",
	program_waiting: "Starts later",
	program_finished: "Finished",
	program_stopped: "Stopped",
	program_off: "Off",
	done_at: "done at",
	not_reachable: "not reachable",
	needs_you: "needs you",
	need_you: "need you",
	all_done: "All done",
	maintenance_due: "Maintenance due",
	part_left: "left",
	part_used: "used",
	needs_care: "Needs care",
	plant_moisture: "Moisture",
	plant_conductivity: "Nutrients",
	plant_temperature: "Temperature",
	plant_humidity: "Humidity",
	too_low: "too low",
	too_high: "too high",
	all_closed: "All closed",
	watched: "watched",
	door_open: "Door open",
	door_lock: "Lock",
	door_opener: "Opener",
	door_contact: "Contact",
	without_area: "Other",
	no_danger: "No danger",
	danger_smoke: "Smoke",
	danger_carbon_monoxide: "Carbon monoxide",
	danger_gas: "Gas",
	danger_moisture: "Water",
	danger_alarm: "Alarm",
	topic_household: "Household",
	topic_security: "Security",
	topic_home: "At home",
	topics: "Topics",
	people: "People",
	done: "Done",
	reachable_again: "Reachable again",
	detectors: "Detectors",
	all_day: "All day",
	tomorrow: "Tomorrow",
	in_time: "in",
	today: "Today",
	open_task: "task open",
	open_tasks: "tasks open",
	overdue: "Overdue",
	no_date: "No date",
	nothing_planned: "Nothing planned",
	no_open_tasks: "No open tasks",
	calendar_unreadable: "The calendar cannot be read",
	tasks_unreadable: "The tasks cannot be read",
	list_unreadable: "This list cannot be read",
	next_days: "Next seven days",
	and_more: "and {count} more",
	config_view: "needs a title",
	config_view_content: "needs either cards or sections, and a type that fits; panels and strategies are not possible",
	config_view_segment: "must be a text of letters, digits, \"-\" and \"_\", such as energy; numbers are not possible",
	config_view_reserved: "must not begin with \"room-\" or be that of a topic, such as topic-today; these paths belong to the rooms and topics",
	config_view_path: "is used twice; every page needs its own path",
	config_style: "must be lamplight, rooms, sky or focus",
	config_list: "must be a list",
	config_color: "must look like \"90, 160, 110\"",
	config_section: "must be a name or a section with a type",
	config_section_name: "must be one of controls, members, upkeep, history, device or a section with a type",
	config_section_type: "has an unknown type; use cards, entities or text",
	config_cards: "needs a list of cards",
	config_entities: "needs a list of entities such as light.kitchen",
	config_topics: "needs entries such as show, leave_out or hide",
	config_topic: "can only contain today, household and security",
	config_text: "needs a text"
}, 
// src/core/i18n.ts
sr = {
	en: or,
	de: ar
}, cr = (e) => e.toLowerCase().split("-")[0] ?? "";
function S(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(sr, cr(t)) ? t : "en";
}
function C(e, t) {
	return (sr[cr(S(e))] ?? or)[t];
}
var w = (e) => e.charAt(0).toUpperCase() + e.slice(1), 
// src/core/navigate.ts
lr = "home", ur = (e) => `room-${e}`, dr = {
	today: "topic-today",
	household: "topic-household",
	security: "topic-security",
	home: "topic-home",
	unassigned: "topic-unassigned",
	found: "topic-found"
};
function fr(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
var pr = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, mr = [pr("Full House Figtree", "data:font/woff2;base64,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", "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"), pr("Full House Figtree", "data:font/woff2;base64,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", "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF")].join("\n"), 
// src/core/color.ts
hr = [
	0,
	0,
	0
], gr = [
	255,
	255,
	255
], _r = 2;
function T(e) {
	let t = /^#(?:([\da-f]{3})|([\da-f]{6}))$/i.exec(e.trim()), n = t?.[2] ?? t?.[1]?.replace(/./g, "$&$&"), r = n ? [
		0,
		2,
		4
	].map((e) => Number.parseInt(n.slice(e, e + 2), 16)) : /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*$/.exec(e)?.slice(1).map(Number);
	if (!r) return;
	let [i, a, o] = r.map((e) => Math.min(255, e));
	return [
		i,
		a,
		o
	];
}
var E = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`;
function ei(e, t, n) {
	let r = (r) => Math.round((e[r] * t + n[r] * (100 - t)) / 100);
	return [
		r(0),
		r(1),
		r(2)
	];
}
function ti(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function ni(e, t) {
	let [n, r] = [ti(e), ti(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function ri(e, t, n) {
	let r = ni(hr, t) > ni(gr, t) ? hr : gr;
	for (let i = 100; i > 0; i -= _r) {
		let a = ei(e, i, r);
		if (ni(a, t) >= n) return a;
	}
	return r;
}
// src/core/time-of-day.ts
var ii = [
	"morning",
	"day",
	"evening",
	"night"
], ai = 6;
function oi(e) {
	return e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening";
}
// src/core/scenes.ts
var si = [
	"lamplight",
	"rooms",
	"sky"
], ci = {
	light: {
		morning: ["#ffd9c2", "#fdeee3"],
		day: ["#c3e2f7", "#e6f3fb"],
		evening: ["#d9d0f0", "#fbe6da"],
		night: ["#cdd3f1", "#e9ebf8"]
	},
	dark: {
		morning: ["#4a2f3a", "#251d25"],
		day: ["#173a52", "#14242f"],
		evening: ["#3c2458", "#2a1c30"],
		night: ["#1a2350", "#131829"]
	}
}, li = {
	light: "#fbfbfc",
	dark: "#101215"
}, ui = {
	light: {
		morning: ["#fdf5ef", "#fbe0cd"],
		day: ["#f3f8fb", "#fdf1cb"],
		evening: ["#faf2f4", "#f5d3c4"],
		night: ["#eef0f8", "#d6dcf0"]
	},
	dark: {
		morning: ["#17130f", "#33241c"],
		day: ["#0f1519", "#2a2a1c"],
		evening: ["#161118", "#3a222c"],
		night: ["#0b0e16", "#26304c"]
	}
}, di = {
	morning: "110px 350px",
	day: "50% -20px",
	evening: "calc(100% - 100px) 320px",
	night: "calc(100% - 190px) 40px"
}, fi = {
	light: {
		morning: {
			text: "#2c1a1c",
			tones: [
				"#f7b48f",
				"#f9d3b4",
				"#e7dfe0"
			],
			hills: "#b98f8c"
		},
		day: {
			text: "#0f2230",
			tones: [
				"#7fc0ea",
				"#b5dcf3",
				"#dcebf1"
			],
			hills: "#7fae9e"
		},
		evening: {
			text: "#2a1636",
			tones: [
				"#cdbbea",
				"#f2c8cb",
				"#fbdfc0"
			],
			hills: "#b085a4"
		},
		night: {
			text: "#141a38",
			tones: [
				"#a5b4e3",
				"#c3ccee",
				"#dfe2f3"
			],
			hills: "#7f8cbf"
		}
	},
	dark: {
		morning: {
			text: "#ffffff",
			tones: [
				"#2f1c2b",
				"#553038",
				"#5b3a3a"
			],
			hills: "#1c1219"
		},
		day: {
			text: "#ffffff",
			tones: [
				"#0c2438",
				"#153c53",
				"#1d4a5c"
			],
			hills: "#0b1f28"
		},
		evening: {
			text: "#ffffff",
			tones: [
				"#15122f",
				"#372044",
				"#5a3040"
			],
			hills: "#170d1e"
		},
		night: {
			text: "#ffffff",
			tones: [
				"#060a1a",
				"#0d142e",
				"#141d3c"
			],
			hills: "#04070f"
		}
	}
}, pi = {
	morning: "#fff0d2",
	day: "#fff6cf",
	evening: "#ffd9a6",
	night: "#f6f8ff"
}, mi = {
	evening: .35,
	night: .9
}, hi = [
	["12% 13%", 1.5],
	["28% 29%", 1],
	["41% 8%", 2],
	["57% 20%", 1],
	["69% 11%", 1.5],
	["83% 31%", 1],
	["93% 18%", 2]
], gi = [
	[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
	[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
	[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
];
100 * (1 - gi.reduce((e, [t]) => e * (1 - t), 1));
var _i = {
	lamplight: function(e, t) {
		let [n, r] = ci[e][t];
		return {
			background: `linear-gradient(180deg, ${n}, ${r} 189px, ${li[e]} 420px)`,
			header: n
		};
	},
	rooms: function(e, t) {
		let [n, r] = ui[e][t], i = (e) => E(ei(T(r), e, T(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
		return {
			background: `radial-gradient(circle at ${di[t]}, ${a})`,
			header: n
		};
	},
	sky: function(e, t) {
		let { text: n, tones: r, hills: i } = fi[e][t], a = T(pi[t]).join(", "), o = `radial-gradient(circle closest-side, ${pi[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = mi[t], c = s ? hi.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
		return {
			background: [
				`${function(e) {
					return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${gi.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
				}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
				...c,
				`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
			].join(", "),
			header: r[0],
			text: n,
			sun: o
		};
	}
}, 
// src/core/tokens.ts
ea = {
	base: "#12707a",
	bright: "#6cc7d0"
}, ta = {
	light: {
		light: "#ffc05c",
		dark: "#ffc05c"
	},
	heat: {
		light: "#9c523b",
		dark: "#cf9079"
	},
	cool: {
		light: "#3b7186",
		dark: "#86b3c4"
	},
	media: {
		light: "#4f6791",
		dark: "#8fa5c9"
	},
	cover: {
		light: "#3f7568",
		dark: "#86afa4"
	}
}, na = "#be4a32", ra = [
	"47, 122, 76",
	"178, 84, 26",
	"106, 86, 184",
	"28, 115, 146",
	"168, 66, 92",
	"122, 108, 40",
	"52, 92, 176",
	"140, 72, 140"
], ia = {
	warning: na,
	"warning-text": "var(--fh-warning)",
	caution: "#c27b0a",
	"on-warning": "#fff"
}, aa = {
	"icon-rest": "var(--fh-text-soft)",
	"round-on": "#fff",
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
}, oa = {
	accent: "var(--fh-text)",
	"accent-text": "var(--fh-text)",
	"on-accent": "var(--fh-surface-solid)",
	fill: "var(--fh-text)",
	"switch-on": "var(--fh-text)",
	"switch-knob": "var(--fh-surface-solid)",
	"icon-on": "var(--fh-text)",
	"shadow-accent": "none"
}, sa = {
	surface: "#fff",
	"surface-solid": "#fff",
	popup: "#f5f6f8",
	control: "#f1f3f5",
	track: "#d9dde2",
	text: "#15181c",
	"text-soft": "#626a74",
	line: "#eaecef",
	"tint-white": "0%",
	shadow: "0 0 0 1px #e9ebee",
	"shadow-solid": "0 0 0 1px #e9ebee",
	"shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
	backdrop: "rgba(12, 18, 24, 0.32)",
	"accent-foreign": ta.media.light
}, ca = { "text-soft": "#535b65" }, la = {
	surface: "#191c20",
	"surface-solid": "#191c20",
	popup: "#15181b",
	control: "#262a30",
	track: "#3a4048",
	text: "#f2f4f6",
	"text-soft": "#a0a8b2",
	line: "#23272c",
	"tint-white": "45%",
	shadow: "0 0 0 1px #272b31",
	"shadow-solid": "0 0 0 1px #272b31",
	"shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
	backdrop: "rgba(0, 0, 0, 0.55)",
	"accent-foreign": ta.media.dark
}, ua = {
	"surface-rest": "rgba(255, 255, 255, 0.58)",
	"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
	"surface-on": "#fff",
	"text-on": "#15181c",
	"text-soft-on": "#5b636d",
	"control-on": "#eef1f4",
	"track-on": "#d5dae0",
	"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
}, da = {
	"surface-rest": "rgba(26, 29, 34, 0.7)",
	"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
	"surface-on": "#2a2f37",
	"text-on": "#f2f4f6",
	"text-soft-on": "#b0b8c2",
	"control-on": "rgba(255, 255, 255, 0.1)",
	"track-on": "rgba(255, 255, 255, 0.2)",
	"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
}, fa = {
	"surface-rest": "var(--fh-surface)",
	"shadow-rest": "var(--fh-shadow)",
	"surface-on": "var(--fh-accent-base)",
	"text-on": "#fff",
	"text-soft-on": "rgba(255, 255, 255, 0.86)",
	"control-on": "rgba(255, 255, 255, 0.18)",
	"track-on": "rgba(255, 255, 255, 0.34)",
	"accent-foreign": "var(--fh-accent-text)",
	"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
}, pa = {
	control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
	track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
	"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
	line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
	shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
	"surface-rest": "var(--fh-surface)",
	"shadow-rest": "var(--fh-shadow)"
}, ma = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", ha = {
	lamplight: {
		shared: {
			...aa,
			...oa
		},
		light: {
			...sa,
			...ca,
			...ua,
			shadow: ma
		},
		dark: {
			...la,
			...da,
			shadow: ma
		}
	},
	rooms: {
		shared: {
			...aa,
			...oa
		},
		light: {
			...sa,
			...ca,
			...ua
		},
		dark: {
			...la,
			...da
		}
	},
	sky: {
		shared: {
			...aa,
			...oa
		},
		light: {
			...sa,
			...ua,
			...pa,
			surface: "rgba(255, 255, 255, 0.4)",
			"surface-on": "rgba(255, 255, 255, 0.95)",
			"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
		},
		dark: {
			...la,
			...da,
			...pa,
			text: "#fff",
			surface: "rgba(255, 255, 255, 0.08)",
			"surface-on": "rgba(255, 255, 255, 0.21)",
			"text-on": "#fff",
			"text-soft-on": "rgba(255, 255, 255, 0.88)",
			"control-on": "rgba(255, 255, 255, 0.14)",
			"track-on": "rgba(255, 255, 255, 0.25)",
			"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.31), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 16px 34px -18px #000"
		}
	},
	focus: {
		shared: {
			...aa,
			accent: "var(--fh-accent-base)",
			"on-accent": "#fff",
			fill: "var(--fh-accent-base)",
			"switch-on": "var(--fh-accent-base)",
			"switch-knob": "#fff",
			"icon-on": "var(--fh-accent-base)",
			"shadow-accent": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
		},
		light: {
			"accent-text": "var(--fh-accent-base)",
			background: "#fbfbfc",
			header: "#fbfbfc",
			...sa,
			...fa
		},
		dark: {
			"accent-text": "var(--fh-accent-bright)",
			background: "#101215",
			header: "#101215",
			...la,
			...fa
		}
	}
}, ga = Object.keys(ha), _a = "lamplight", D = ({ style: e = _a }) => e === "air" ? "lamplight" : e, eo = "full-house-tokens", to = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), O = (e) => e.themes?.darkMode ? "dark" : "light";
function no(e, t) {
	let { dataset: n } = document.documentElement, r = O(e), i = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? oi(t.getHours()) : r < -6 ? "night" : r > ai ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), a = D(t);
	n.fhMode !== r && (n.fhMode = r), n.fhStyle !== a && (n.fhStyle = a), n.fhTime !== i && (n.fhTime = i);
}
// src/core/config.ts
var ro = [
	"controls",
	"members",
	"upkeep",
	"history",
	"device"
], k = (e) => typeof e == "string" ? e : e.entity, A = (e = []) => new Set(e.map(k)), io = [
	"today",
	"household",
	"security"
], ao = (e, t) => e.path ?? `page-${t + 1}`, oo = ro;
function so(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? oo, ...i?.add ?? r?.add ?? []]
	};
}
var co = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e));
function lo(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var uo = (e) => {
	let t = lo(e) ? e.entity : e;
	return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
};
function fo(e, t, n) {
	if (typeof e == "string") ro.includes(e) || n(t, "config_section_name");
	else {
		if (!lo(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(uo) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function po(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${C(t, n)}`);
	};
	e.style !== void 0 && !ga.includes(D(e)) && n("style", "config_style");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(uo) && n("hide", "config_entities"), function(e, t) {
		if (e !== void 0) {
			if (!lo(e)) return t("topics", "config_topics");
			for (let n of [
				"show",
				"used",
				"leave_out",
				"switchable",
				"hide"
			]) {
				let r = e[n];
				if (r !== void 0) {
					if (!Array.isArray(r)) return t(`topics.${n}`, "config_list");
					n === "hide" ? r.every((e) => io.includes(e)) || t("topics.hide", "config_topic") : r.every(uo) || t(`topics.${n}`, "config_entities");
				}
			}
		}
	}(e.topics, n);
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = Object.values(dr), i = /* @__PURE__ */ new Set([lr]);
	(e.views ?? []).forEach((e, t) => {
		let a = `views[${t}]`;
		if (!lo(e) || typeof e.title != "string" || !e.title.trim()) return n(a, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(a, "config_view_content");
		co(e.path ?? void 0) || n(`${a}.path`, "config_view_segment");
		let o = ao(e, t);
		(o.startsWith(ur("")) || r.includes(o)) && n(`${a}.path`, "config_view_reserved"), i.has(o) && n(`${a}.path`, "config_view_path"), i.add(o);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => fo(e, `${o}[${t}]`, n));
	}
}
// src/core/home-model.ts
var mo = [
	"window",
	"door",
	"garage_door",
	"opening"
], ho = [
	"smoke",
	"gas",
	"moisture",
	"carbon_monoxide"
], go = [
	"occupancy",
	"presence",
	"motion"
], _o = [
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
	..._o,
	"switch",
	"binary_sensor"
], j = (e) => e.split(".")[0] ?? "";
function is(e, t) {
	let n = t.room_order ?? [], r = (e) => {
		let t = n.indexOf(e);
		return t < 0 ? n.length : t;
	};
	return Object.values(e.areas).sort((t, n) => r(t.area_id) - r(n.area_id) || t.name.localeCompare(n.name, S(e)));
}
function as(e, t) {
	let n = is(e, t), r = new Map(n.map(({ area_id: e }, t) => [e, t]));
	return (e) => r.get(e ?? "") ?? n.length;
}
var os = (e, { area_id: t, name: n }) => e.rooms?.[t]?.name ?? n, ss = class {
	constructor(e, t) {
		this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(k));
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
			problems: t.map((e) => e.entity_id).filter((e) => j(e) === "binary_sensor").filter((e) => ho.includes(this.classOf(e))),
			weather: this.weather(t)
		};
	}
	rooms(e) {
		return is(this.hass, this.config).filter((e) => !this.config.rooms?.[e.area_id]?.hide).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
			...e,
			color: String(this.config.rooms?.[e.id]?.color ?? ra[t % ra.length] ?? ra[0])
		}));
	}
	room(e, t) {
		let n = this.hass.areas[e], r = (e) => t.filter((t) => j(t) === e).sort(), i = this.config.rooms?.[e], { lights: a, members: o } = this.lights(r("light").filter((e) => !this.isScreen(e))), s = {
			id: e,
			name: os(this.config, n),
			icon: i?.icon ?? n.icon ?? "mdi:home-outline",
			lights: a,
			lightMembers: o,
			climates: r("climate"),
			covers: r("cover"),
			media: r("media_player"),
			devices: this.devices(t),
			presence: this.presence(r("binary_sensor")),
			openings: r("binary_sensor").filter((e) => mo.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
		let t = e.filter((e) => _o.includes(j(e))), n = new Set(t.filter((e) => j(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => j(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => go.includes(this.classOf(e))));
		return [...t.filter((e) => !n.has(e)), ...r];
	}
	presence(e) {
		let t = /* @__PURE__ */ new Map(), n = (e) => (ts.test(e) ? 100 : 0) + go.indexOf(this.classOf(e));
		for (let r of e) {
			if (!go.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
			t.has(e) && j(n) !== "sensor" || t.set(e, n);
		}
		return [...t.values()];
	}
	weather(e) {
		return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => j(e) === "weather");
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
		return this.siblings(e).some((e) => es.includes(j(e)) && !t.includes(j(e)));
	}
	belongsToLeadingDevice(e) {
		return this.belongsToOther(e, []);
	}
	isScreen(e) {
		return this.siblings(e).some((e) => j(e) === "media_player");
	}
	isPlantReading(e) {
		return j(e) === "plant" || this.classOf(e) === "moisture";
	}
};
function cs(e, t) {
	return new ss(e, t).build();
}
function ls(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(k);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function us(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
// src/core/state.ts
var M = (e) => e.split(".")[0] ?? "", ds = /* @__PURE__ */ new Set([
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
function N(e) {
	return !e || e.state === "unavailable";
}
function P(e, t) {
	let n = e.states[t]?.state.trim();
	return n && n !== "unavailable" && n !== "unknown" ? n : void 0;
}
function fs(e, t) {
	let n = Number(t && P(e, t) || NaN);
	return Number.isFinite(n) ? n : void 0;
}
function F(e) {
	if (!e) return !1;
	if (M(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !ds.has(e.state);
	}
	return !ds.has(e.state);
}
var ps = {
	light: {
		icon: "mdi:lightbulb-outline",
		kind: "light"
	},
	climate: {
		icon: "mdi:radiator",
		kind: "heat"
	},
	cover: {
		icon: "mdi:curtains",
		kind: "cover"
	},
	media_player: {
		icon: "mdi:speaker",
		kind: "media"
	},
	vacuum: {
		icon: "mdi:robot-vacuum",
		kind: "cover"
	},
	switch: {
		icon: "mdi:power-socket-eu",
		kind: "media"
	},
	plant: {
		icon: "mdi:sprout-outline",
		kind: "cover"
	},
	fan: {
		icon: "mdi:fan",
		kind: "cover"
	},
	lock: {
		icon: "mdi:lock-outline",
		kind: "media"
	},
	camera: {
		icon: "mdi:cctv",
		kind: "media"
	},
	alarm_control_panel: {
		icon: "mdi:shield-home-outline",
		kind: "media"
	},
	person: {
		icon: "mdi:account-outline",
		kind: "media"
	}
}, ms = {
	window: {
		icon: "mdi:window-closed-variant",
		kind: "media"
	},
	door: {
		icon: "mdi:door",
		kind: "media"
	},
	opening: {
		icon: "mdi:door",
		kind: "media"
	},
	garage_door: {
		icon: "mdi:garage",
		kind: "media"
	},
	garage: {
		icon: "mdi:garage",
		kind: "cover"
	},
	gate: {
		icon: "mdi:gate",
		kind: "cover"
	},
	occupancy: {
		icon: "mdi:motion-sensor",
		kind: "cover"
	},
	presence: {
		icon: "mdi:motion-sensor",
		kind: "cover"
	},
	motion: {
		icon: "mdi:motion-sensor",
		kind: "cover"
	},
	blind: {
		icon: "mdi:blinds",
		kind: "cover"
	},
	shutter: {
		icon: "mdi:window-shutter",
		kind: "cover"
	},
	tv: {
		icon: "mdi:television",
		kind: "media"
	},
	temperature: {
		icon: "mdi:thermometer",
		kind: "media"
	},
	humidity: {
		icon: "mdi:water-outline",
		kind: "media"
	},
	battery: {
		icon: "mdi:battery-alert-variant-outline",
		kind: "media"
	}
}, hs = {
	window: "mdi:window-open-variant",
	door: "mdi:door-open",
	opening: "mdi:door-open",
	garage_door: "mdi:garage-open",
	garage: "mdi:garage-open",
	gate: "mdi:gate-open"
}, gs = (e) => typeof e == "string" ? hs[e] : void 0;
function I(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? ms[t] : void 0) ?? ps[M(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = M(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = ["binary_sensor", "cover"].includes(t) && F(e) ? gs(e?.attributes.device_class) : void 0;
			if (n) return { icon: n };
			let r = e?.attributes.hvac_modes;
			return t !== "climate" || !Array.isArray(r) || !r.includes("cool") ? {} : {
				icon: "mdi:air-conditioner",
				...(e?.attributes.hvac_action === "cooling" || e?.state === "cool") && { kind: "cool" }
			};
		}(e)
	}, r = e?.attributes.icon;
	return typeof r == "string" ? {
		...n,
		icon: r
	} : n;
}
function _s(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function ec(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function L(e, t) {
	if (!t || N(t)) return C(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return C(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && M(t.entity_id) === "light") {
		let e = _s(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (M(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${R(e, r)}` : n;
	}
	if (M(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function R(e, t) {
	return `${new Intl.NumberFormat(S(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
var tc = (e, t) => `${new Intl.NumberFormat(S(e), { maximumFractionDigits: 0 }).format(t)} %`;
function nc(e, t) {
	return new Intl.DateTimeFormat(S(e), {
		timeStyle: "short",
		hourCycle: {
			12: "h12",
			24: "h23"
		}[e.locale?.time_format],
		timeZone: e.config?.time_zone
	}).format(t);
}
function rc(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = M(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
// src/core/preset.ts
function ic(e, t, n) {
	let r = new Set(t.map(k)), i = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.entities)) {
		if (e.states[t.entity_id] === void 0) continue;
		let r = n(t);
		if (!r) continue;
		let a = `${M(t.entity_id)}.${r}`, o = i.get(a);
		(o === void 0 || t.entity_id.length < o.length) && i.set(a, t.entity_id);
	}
	let a = (t) => !r.has(t) && !e.entities[t]?.hidden, o = (e, t) => t.map((t) => i.get(`${e}.${t}`)).filter((e) => e !== void 0);
	return {
		keys: [...i.keys()],
		all: (e, t) => o(e, t).filter(a),
		best: (e, t) => o(e, t).slice(0, 1).filter(a)
	};
}
var ac = 10, oc = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%";
function sc(e, t, n = !1) {
	let r = fs(e, t);
	if (r === void 0) return;
	if (!oc(e, t)) return {
		value: r,
		isPercent: !1,
		isUsed: n,
		isDue: !n && r <= 0
	};
	if (r < 0) return;
	let i = n ? Math.max(0, 100 - r) : r, a = e.states[t]?.attributes.marker_low_level;
	return {
		value: i,
		isPercent: !0,
		isUsed: n,
		isDue: i <= (typeof a == "number" && a >= 0 ? a : ac)
	};
}
function cc(e, t, n = /* @__PURE__ */ new Set()) {
	return t.parts.flatMap((t) => {
		let r = sc(e, t.sensor, n.has(t.sensor));
		return r ? [{
			...t,
			...r
		}] : [];
	}).sort((e, t) => Number(t.isDue) - Number(e.isDue) || Number(t.isPercent) - Number(e.isPercent) || e.value - t.value);
}
var lc = ({ parts: e }) => e.flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]), 
// src/core/air-purifier-preset.ts
uc = [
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
], dc = (e) => uc.find(({ sensor: t }) => t === e)?.resets, fc = "class:", pc = [
	["aqi", `${fc}pm25`],
	[`${fc}pm10`],
	[`${fc}temperature`],
	[`${fc}humidity`],
	[`${fc}carbon_dioxide`]
];
function mc(e, t, n = []) {
	let r = e.entities[t];
	if (M(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = ic(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${fc}${r}` : void 0;
	}(e, t, r) : void 0), o = uc.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: pc.flatMap((e) => a("sensor", e))
	};
}
function z(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function hc(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function gc(e, t) {
	let n = e.entities[t]?.device_id, r = n ? e.devices[n] : void 0;
	return r?.name_by_user || r?.name || z(e.states[t], t);
}
function _c(e, t) {
	return e.entities[t]?.name || z(e.states[t], t);
}
// src/core/vacuum-preset.ts
var el = [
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
], tl = [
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
], nl = [
	"water_shortage",
	"is_water_shortage",
	"no_water",
	"clean_box_empty",
	"dirty_box_full",
	"clean_fluid_empty",
	"bin_full"
], rl = ["error", "vacuum_error"], il = [
	...rl,
	"dock_error",
	"low_water_warning",
	"dirty_water_tank_status",
	"dust_bag_status",
	"detergent_status"
], al = [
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
], ol = [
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
], sl = [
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
], cl = "lifespan_", ll = (e) => e.startsWith(cl) ? [`reset_${e}`] : sl.find(({ sensors: t }) => t.includes(e))?.resets;
function ul(e, t, n = []) {
	if (M(t) !== "vacuum") return;
	let r = function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	}(e, t), { keys: i, all: a, best: o } = ic(e, n, (e) => fl(e, r) && !function(e, t) {
		if (M(e.entity_id) !== "select") return !1;
		let n = dl(e.entity_id), r = `${dl(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${cl}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: ll(e) ?? []
	})), c = {
		settings: a("select", el),
		actions: tl.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", nl), ...a("sensor", il)],
		readings: ol.flatMap((e) => o("sensor", e)),
		parts: [...sl, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
var dl = (e) => e.slice(e.indexOf(".") + 1), fl = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id);
function pl(e, t) {
	let n = e.states[t]?.state ?? "";
	return M(t) === "binary_sensor" ? n === "on" : !al.includes(n);
}
var ml = (e, t) => rl.includes(e.entities[t]?.translation_key ?? "");
function hl(e, t) {
	let n = _c(e, t);
	if (M(t) === "binary_sensor") return n;
	let r = e.states[t], i = r?.attributes.description;
	return `${n}: ${typeof i == "string" ? i : L(e, r)}`;
}
function gl(e, t) {
	let { error: n } = t.attributes, r = L(e, t);
	return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
}
var _l = ({ settings: e, actions: t, alerts: n }) => [
	...e,
	...t.map(({ entity: e }) => e),
	...n
];
// src/core/discovery/appliance-preset.ts
function eu({ facts: e }) {
	let t = (t, n) => e.find((e) => e.platform === "ha_washdata" && e.domain === t && e.key === n)?.id;
	return {
		unload: t("button", "mark_unloaded"),
		maintenance: t("binary_sensor", "maintenance_due")
	};
}
// src/core/discovery/words.ts
var tu = {
	running: /* @__PURE__ */ "running.run.in_use.working.starting.ending.running_maincycle.running_postcycle.smart_grid_run.autocleaning.cycle_filling.cycle_rinsing.cycle_sensing.cycle_soaking.cycle_spinning.cycle_washing.add_drain.detecting.checking_turbidity.dispensing.prewash.soaking.rinsing.softening.spinning.drying.end_cooling.night_dry.shoes_module.cleaning.refreshing.stay.steam.steam_softening.sterilize.anti_wrinkle.wrinkle_care.preheat.preheating.cook.cooking.cooking_in_progress.proofing.cooling.cool_down.temperature_stabilization.melting.extracting_capsule.carbonation.prepareing_fermentation.during_fermentation.during_aging.prepare.printing".split("."),
	paused: [
		"pause",
		"paused",
		"user_paused",
		"delay_paused",
		"smart_grid_pause",
		"rinse_hold",
		"actionrequired",
		"attention"
	],
	waiting: [
		"delay_wait",
		"delay_countdown",
		"delayedstart",
		"smart_delay",
		"waiting_to_start",
		"reserved"
	],
	finished: [
		"finished",
		"finish",
		"complete",
		"completed",
		"done",
		"end",
		"program_ended",
		"running_end",
		"cook_complete",
		"cleaning_is_done",
		"clean"
	],
	stopped: [
		"interrupted",
		"program_interrupted",
		"force_stopped",
		"aborting",
		"aborted",
		"cancel",
		"cancelled",
		"failure",
		"failed",
		"error",
		"exception",
		"hard_stop_or_error",
		"as_pop_up",
		"power_failure",
		"power_fail"
	],
	off: [
		"off",
		"power_off",
		"idle",
		"inactive",
		"ready",
		"standby",
		"sleep",
		"initial",
		"initializing",
		"system_initialize",
		"setting",
		"programmed",
		"stop",
		"stopped"
	]
}, nu = {
	remaining: [
		"remaining",
		"remain",
		"left"
	],
	end: [
		"finish",
		"completion",
		"end"
	]
}, ru = "last", iu = {
	parts: [
		"filter",
		"brush",
		"ink",
		"toner",
		"cartridge",
		"marker",
		"drum",
		"belt",
		"fuser",
		"blade",
		"bag",
		"strainer",
		"mop",
		"roller"
	],
	care: ["drying"],
	left: [
		"left",
		"remaining",
		"remain",
		"marker"
	],
	leftInPercent: ["life"],
	used: [
		"used",
		"usage",
		"saturation"
	]
}, au = [
	"s",
	"min",
	"h",
	"d",
	"w"
], ou = new Map(Object.entries(tu).flatMap(([e, t]) => t.map((t) => [t, e]))), su = (e) => ou.get(e), B = (e, t) => e.split("_").some((e) => t.includes(e)), cu = (e) => B(e, iu.parts), 
// src/core/discovery/abilities.ts
lu = ["vacuum", "lawn_mower"], uu = [
	{
		ability: "cleans",
		domains: lu
	},
	{
		ability: "guards",
		domains: ["alarm_control_panel"]
	},
	{
		ability: "care",
		domains: ["plant"]
	},
	{
		ability: "events",
		domains: ["calendar"]
	},
	{
		ability: "tasks",
		domains: ["todo"]
	},
	{
		ability: "person",
		domains: ["person"]
	}
], du = [
	"lock",
	"cover",
	"light",
	"camera",
	"media_player"
], fu = [
	"garage",
	"gate",
	"door"
], pu = [
	...mo,
	...ho,
	"battery",
	"temperature",
	"humidity",
	"absolute_humidity",
	"illuminance",
	"light",
	"atmospheric_pressure",
	"carbon_dioxide",
	"motion",
	"occupancy",
	"presence",
	"vibration",
	"tamper",
	"connectivity",
	"signal_strength"
], mu = /(^|_)program(_id|_name)?$/, hu = /(^|_)(phase|stage|job_state)(_|$)/;
function gu(e, t = {}) {
	let n = A(t.leave_out), r = {
		shown: new Set([...A(t.show)].filter((e) => !n.has(e))),
		used: A(t.used)
	}, i = [], a = [];
	for (let t of e.things) {
		let e = od(t, r), n = e.found.length > 0;
		for (let o of [
			e,
			td(t),
			...n ? [] : [cd(t, r)],
			dd(t, r)
		]) i.push(...o.found.map((e) => ({
			...e,
			thing: t
		}))), a.push(...o.doubts.map((e) => ({
			...e,
			thing: t
		})));
	}
	return {
		found: i,
		doubts: a
	};
}
var _u = () => ({
	found: [],
	doubts: []
}), ed = (e) => e.map(({ id: e }) => e);
function td({ facts: e }) {
	let t = e.filter(({ category: e }) => !e), n = t.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && ho.includes(t));
	return {
		found: [...uu.map(({ ability: e, domains: n }) => ({
			ability: e,
			entities: ed(t.filter(({ domain: e }) => n.includes(e)))
		})), {
			ability: "danger",
			entities: ed(n)
		}].filter(({ entities: e }) => e.length > 0),
		doubts: []
	};
}
var nd = (e) => e.reduce((e, t) => e && e.key.length <= t.key.length ? e : t, void 0), rd = (e) => ({ key: t }) => t.split("_").includes(e), id = ({ options: e }) => e.filter((e) => su(e)).length;
function ad({ domain: e, deviceClass: t, options: n }) {
	if (e !== "sensor" || t !== "enum") return !1;
	let r = new Set(n.map(su));
	return r.has("running") && (r.has("finished") || r.has("paused") || r.has("waiting"));
}
function od(e, { shown: t }) {
	let { facts: n } = e;
	if (n.some(({ domain: e }) => lu.includes(e))) return _u();
	let r = function(e) {
		let t = e.filter(ad), n = t.filter(({ key: e }) => !hu.test(e)), r = n.length > 0 ? n : t, i = Math.max(...r.map(id));
		return nd(r.filter((e) => id(e) === i));
	}(n);
	if (!r) return _u();
	let i = n.filter((e) => e.domain === "sensor" && e !== r && !fd(e)), a = n.filter(({ domain: e }) => e === "button"), o = (e, t) => nd(e.filter(t))?.id, s = i.filter(({ key: e }) => function(e) {
		if (!B(e, [ru])) return B(e, nu.remaining) ? "remaining" : B(e, nu.end) ? "end" : void 0;
	}(e) && !cu(e)), c = o(s, sd), l = o(s, ({ deviceClass: e }) => e === "timestamp"), u = o(i.filter(({ unit: e }) => e === "%"), rd("progress"));
	if (!c && !l && !u && !t.has(r.id)) return {
		found: [],
		doubts: [{
			entity: r.id,
			question: "is_program"
		}]
	};
	let d = {
		state: r.id,
		remaining: c,
		end: l,
		progress: u,
		program: o(n.filter((e) => e !== r && ["sensor", "select"].includes(e.domain)), ({ key: e }) => mu.test(e)),
		phase: o(i, ({ key: e, deviceClass: t, unit: n }) => hu.test(e) && n === "" && ["", "enum"].includes(t)),
		pause: o(a, rd("pause")),
		resume: o(a, rd("resume")),
		...eu(e)
	};
	return {
		found: [{
			ability: "program",
			entities: Object.values(d).filter((e) => e !== void 0),
			program: d
		}],
		doubts: []
	};
}
var sd = ({ deviceClass: e, unit: t }) => e === "duration" || e === "" && au.includes(t);
function cd({ facts: e }, { shown: t }) {
	let n = e.filter(({ category: e }) => !e);
	if (n.some(({ domain: e }) => es.includes(e) && !du.includes(e))) return _u();
	let r = n.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && mo.includes(t)), i = n.filter((e) => e.domain === "lock" && !ld(e) || e.domain === "cover" && fu.includes(e.deviceClass)), a = (e) => ({
		found: [{
			ability: "opens",
			entities: ed(e)
		}],
		doubts: []
	});
	if (i.length > 0) return a([...i, ...r]);
	if (r.length === 0 || n.some(({ domain: e }) => e !== "lock" && es.includes(e))) return _u();
	if (n.every(ud)) return a(r);
	let o = r.filter(({ id: e }) => t.has(e));
	return {
		found: o.length > 0 ? a(o).found : [],
		doubts: r.filter(({ id: e }) => !t.has(e)).map(({ id: e }) => ({
			entity: e,
			question: "part_of_building"
		}))
	};
}
var ld = rd("child"), ud = ({ domain: e, deviceClass: t }) => (e === "sensor" || e === "binary_sensor") && pu.includes(t);
function dd({ facts: e }, { shown: t, used: n }) {
	let r = [], i = [];
	for (let a of e) {
		let o = fd(a);
		if (!o) continue;
		let { meaning: s, resets: c } = o, l = s === "used" || n.has(a.id);
		if (s === "unclear" && !l && !t.has(a.id)) {
			i.push({
				entity: a.id,
				question: "left_or_used"
			});
			continue;
		}
		let u = e.find(({ domain: e, key: t }) => e === "button" && c?.includes(t))?.id;
		r.push({
			sensor: a.id,
			isUsed: l,
			reset: u
		});
	}
	return r.length === 0 ? {
		found: [],
		doubts: i
	} : {
		found: [{
			ability: "wears",
			entities: r.map(({ sensor: e }) => e),
			parts: r
		}],
		doubts: i
	};
}
function fd(e) {
	if (!pd(e)) return;
	let t = ll(e.key) ?? dc(e.key), n = t ? "left" : function(e, t) {
		let n = t === "%";
		if ((n || au.includes(t)) && cu(e) && !B(e, iu.care)) return B(e, iu.left) ? "left" : B(e, iu.used) ? "used" : n && B(e, iu.leftInPercent) ? "left" : "unclear";
	}(e.key, e.unit);
	return n && {
		meaning: n,
		resets: t
	};
}
var pd = ({ domain: e, deviceClass: t, unit: n }) => e === "sensor" && (t === "" || t === "duration") && (n === "%" || au.includes(n));
// src/core/discovery/inventory.ts
function md(e, t = []) {
	let n = A(t), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = 0, o = (t, o) => {
		if (!e.states[t] || o?.hidden || n.has(t)) return;
		let s = o?.device_id ? e.devices[o.device_id] : void 0, c = function(e, t, n, r, i) {
			let { device_class: a, unit_of_measurement: o, options: s, supported_features: c } = e.states[t].attributes;
			return {
				id: t,
				domain: M(t),
				deviceClass: hd(a),
				unit: hd(o),
				options: Array.isArray(s) ? s.filter((e) => typeof e == "string") : [],
				features: typeof c == "number" ? c : 0,
				key: n?.translation_key ?? "",
				platform: n?.platform ?? "",
				category: n?.entity_category ?? void 0,
				areaId: n?.area_id ?? r ?? void 0,
				position: i
			};
		}(e, t, o, s?.area_id, a++), l = o?.device_id ?? t, u = r.get(l), d = u ?? {
			id: l,
			facts: [],
			areaId: s?.area_id ?? void 0,
			isService: s?.entry_type === "service"
		};
		u || r.set(l, d), d.facts.push(c), d.areaId ??= c.areaId, s && !d.isService && c.areaId && i.add(c.areaId);
	};
	for (let t of Object.values(e.entities)) o(t.entity_id, t);
	for (let t of Object.keys(e.states)) e.entities[t] || o(t);
	return {
		things: [...r.values()],
		realAreas: i
	};
}
var hd = (e) => typeof e == "string" ? e : "", 
// src/core/discovery/layout.ts
gd = [
	"program",
	"cleans",
	"wears",
	"care"
], _d = [
	"opens",
	"guards",
	"danger"
], ef = ["guards", "danger"], tf = 2, nf = 5, rf = "shopping_list", af = [
	"light",
	"climate",
	"cover",
	"media_player",
	"fan",
	"lock",
	"vacuum"
], of = (e, t, n, r) => t.hide?.includes(n) ? [] : e.filter(({ isShown: e, ability: t }) => e && r.includes(t)), sf = (e, t = {}) => ({
	household: of(e, t, "household", gd),
	security: of(e, t, "security", _d)
});
function cf(e, { inventory: t, home: n, topics: r = {}, rooms: i }) {
	let { household: a, security: o } = sf(e, r), s = function(e, t, n) {
		let r = uf(e), i = uf(t);
		if (r && i) {
			let n = [{
				topic: "security",
				household: [],
				security: t
			}, {
				topic: "household",
				household: e,
				security: []
			}];
			return df(e) > df(t) ? n.reverse() : n;
		}
		if (i) return [{
			topic: "security",
			household: e,
			security: t
		}];
		if (r) return [{
			topic: "household",
			household: e,
			security: t
		}];
		let a = lf([...e, ...t]);
		return a.length === 0 || a.length === 1 && ff(a[0], n) ? [] : [{
			topic: "home",
			household: e,
			security: t
		}];
	}(a, o, n), c = (t) => of(e, r, "today", [t]);
	return {
		today: function(e, t, n) {
			let r = A(n.show);
			if (e.length === 0 && !t.some(({ thing: e, entities: t }) => e.facts.some(({ id: e, platform: n }) => t.includes(e) && (n !== rf || r.has(e))))) return;
			let i = (e) => e.flatMap(({ entities: e }) => e);
			return {
				calendars: i(e),
				lists: i(t)
			};
		}(c("events"), c("tasks"), r),
		tiles: s,
		people: s.some(({ security: e }) => e.length > 0) ? hf(t, r) : [],
		unassigned: gf(t, n, i)
	};
}
var lf = (e) => [...new Set(e.map(({ thing: e }) => e))], uf = (e) => lf(e).length >= tf || e.some(({ ability: e }) => ef.includes(e));
function df(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { thing: n, points: r } of e) t.set(n, Math.max(r, t.get(n) ?? r));
	return [...t.values()].sort((e, t) => t - e).slice(0, nf).reduce((e, t) => e + t, 0);
}
function ff({ facts: e }, t) {
	let n = pf(t);
	return e.some(({ id: e }) => n.has(e));
}
var pf = ({ rooms: e }) => new Set(e.flatMap(mf)), mf = (e) => [
	...e.lights,
	...Object.values(e.lightMembers).flat(),
	...e.climates,
	...e.covers,
	...e.media,
	...e.devices,
	...e.presence,
	...e.openings
];
function hf({ things: e }, t) {
	let n = A(t.leave_out);
	return e.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "person" && !n.has(e)).map(({ id: e }) => e);
}
function gf({ things: e }, t, n) {
	let r = pf(t), i = e.flatMap(_f), a = ({ areaId: e }) => !!(e && n?.[e]?.hide);
	return {
		entities: i.filter((e) => !r.has(e.id) && !a(e)).map(({ id: e }) => e),
		isMost: i.filter(({ areaId: e }) => !e).length > i.length / 2
	};
}
function _f({ facts: e, isService: t }) {
	if (t) return [];
	let n = e.some(({ domain: e }) => e === "media_player");
	return e.filter(({ domain: e, category: t }) => !t && af.includes(e) && !(n && e === "light"));
}
// src/core/features.ts
var V = {
	TARGET: 1,
	RANGE: 2,
	FAN: 8,
	PRESET: 16,
	SWING: 32,
	TURN_OFF: 128,
	TURN_ON: 256
}, ep = {
	OPEN: 1,
	CLOSE: 2,
	POSITION: 4,
	STOP: 8,
	TILT_POSITION: 128
}, H = {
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
}, U = {
	PAUSE: 4,
	STOP: 8,
	RETURN: 16,
	SPEED: 32,
	LOCATE: 512,
	START: 8192,
	CLEAN_AREA: 16384
}, tp = { UPDATE: 4 }, np = {
	SPEED: 1,
	PRESET: 8,
	TURN_OFF: 16,
	TURN_ON: 32
};
function W(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
var rp = {
	light: void 0,
	switch: void 0,
	input_boolean: void 0,
	humidifier: void 0,
	fan: np,
	climate: V,
	media_player: H
}, ip = (e) => ![
	"off",
	"standby",
	"unknown",
	"unavailable"
].includes(e.state);
function ap(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function op(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * ap(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
var sp = {
	use: {
		program: 3,
		opens: 3,
		guards: 3,
		events: 3,
		cleans: 2,
		care: 2,
		wears: 2,
		tasks: 2
	},
	reasons: {
		can_act: 1,
		in_room: 1,
		service: -1,
		mirror: -2,
		only_counts: -3,
		device_schedule: -3
	}
}, cp = ["events", "tasks"], lp = ["program", "cleans"], up = ["workday"], dp = [
	...es,
	"switch",
	"valve"
], fp = 3;
function pp(e, t, n = {}) {
	let r = A(n.show), i = function(e, t) {
		let n = new Set(e.filter(({ ability: e, entities: n }) => lp.includes(e) && n.some((e) => t.has(e))).map(({ thing: e }) => e));
		return e.flatMap((e) => (e.ability === "wears" || lp.includes(e.ability)) && n.has(e.thing) ? [{
			entry: e,
			isLeftOut: !0
		}] : [!1, !0].map((n) => ({
			entry: hp(e, (e) => t.has(e) === n),
			isLeftOut: n
		})).filter(({ entry: { entities: e } }) => e.length > 0));
	}(e.filter(({ ability: e }) => e !== "person").flatMap(mp), A(n.leave_out)).map(({ entry: e, isLeftOut: n }) => {
		let r = em(e, t), i = _p(e, r);
		return {
			entry: e,
			isLeftOut: n,
			reasons: r,
			points: i,
			isEnough: !n && (e.ability === "danger" || i >= 2)
		};
	}), a = function(e) {
		let t = /* @__PURE__ */ new Map(), n = e.filter(({ ability: e }) => cp.includes(e)).map((e) => ({
			entry: e,
			fact: gp(e)[0]
		})).sort((e, t) => e.fact.position - t.fact.position).filter(({ entry: e, fact: n }) => {
			let r = `${e.ability} ${n.platform}`, i = (t.get(r) ?? 0) + 1;
			return t.set(r, i), i > 20;
		});
		return new Set(n.map(({ entry: e }) => e));
	}(i.filter(({ isEnough: e }) => e).map(({ entry: e }) => e));
	return i.map(({ entry: e, isLeftOut: t, reasons: n, points: i, isEnough: o }) => {
		let s = a.has(e), c = o && !s, l = !c && !t && e.entities.some((e) => r.has(e)), u = [
			...n,
			...s ? ["too_many"] : [],
			...l ? ["chosen"] : [],
			...t ? ["left_out"] : []
		];
		return {
			...e,
			points: i,
			reasons: u,
			isShown: c || l
		};
	});
}
var mp = (e) => cp.includes(e.ability) ? e.entities.map((t) => ({
	...e,
	entities: [t]
})) : [e], hp = (e, t) => ({
	...e,
	entities: e.entities.filter(t),
	...e.parts && { parts: e.parts.filter(({ sensor: e }) => t(e)) }
}), gp = ({ thing: e, entities: t }) => e.facts.filter(({ id: e }) => t.includes(e));
function _p({ ability: e }, t) {
	let n = sp.use[e];
	return n === void 0 ? 0 : t.reduce((e, t) => e + sp.reasons[t], n);
}
function em(e, { realAreas: t }) {
	let { ability: n, thing: r } = e, i = gp(e), a = {
		can_act: nm(e, i),
		in_room: i.some(({ areaId: e }) => e !== void 0 && t.has(e)),
		service: r.isService,
		mirror: n === "tasks" && !i.some(tm),
		only_counts: n === "events" && i.some(({ platform: e }) => up.includes(e)),
		device_schedule: n === "events" && !r.isService && r.facts.some(({ domain: e, category: t }) => !t && dp.includes(e))
	};
	return Object.keys(a).filter((e) => a[e]);
}
var tm = ({ features: e }) => (e & fp) === fp;
function nm({ ability: e, program: t, parts: n }, r) {
	switch (e) {
		case "program": return !!(t?.pause ?? t?.resume ?? t?.unload);
		case "cleans": return r.some(({ domain: e, features: t }) => e === "vacuum" && (t & (U.START | U.PAUSE)) !== 0);
		case "wears": return !!n?.some(({ reset: e }) => e);
		case "opens": return r.some(({ domain: e }) => e === "lock" || e === "cover");
		case "tasks": return r.some(tm);
		default: return !1;
	}
}
// src/core/discovery/discovery.ts
var rm = {
	left_or_used: "wears",
	part_of_building: "opens",
	is_program: "program"
}, im = /* @__PURE__ */ new WeakMap();
function am(e, t, n) {
	let r = im.get(n);
	if (r) return r;
	let i = function(e, t, n) {
		let { topics: r } = t, i = md(e, t.hide), { found: a, doubts: o } = gu(i, r), s = A(r?.leave_out), c = o.filter(({ entity: e }) => s.has(e)).map(({ thing: e, entity: t, question: n }) => ({
			ability: rm[n],
			thing: e,
			entities: [t]
		})), l = [...pp(a, i, r), ...pp(c, i, r)];
		return {
			layout: cf(l, {
				inventory: i,
				home: n,
				topics: r,
				rooms: t.rooms
			}),
			items: sf(l, r),
			rated: l,
			doubts: o.filter(({ entity: e }) => !s.has(e)),
			rest: lm(i, a, o),
			sockets: um(i, l, r)
		};
	}(e, t, n);
	return im.set(n, i), i;
}
var om = ({ rated: e }) => e.filter(({ isShown: e, program: t }) => e && t), sm = (e, t) => om(e).find(({ program: e }) => e?.state === t), cm = ({ rated: e }, t) => e.flatMap((e) => e.isShown && e.thing === t ? e.parts ?? [] : []);
function lm({ things: e }, t, n) {
	let r = /* @__PURE__ */ new Set([...t.flatMap(({ entities: e }) => e), ...n.map(({ entity: e }) => e)]), i = /* @__PURE__ */ new Map();
	for (let { facts: t } of e) for (let { id: e, platform: n } of t) r.has(e) || i.set(n, (i.get(n) ?? 0) + 1);
	return [...i].map(([e, t]) => ({
		platform: e,
		count: t
	})).sort((e, t) => t.count - e.count);
}
function um({ things: e }, t, n) {
	let r = new Set(om({ rated: t }).map(({ thing: e }) => e.areaId)), i = t.filter(({ program: e }) => e).map(({ thing: e }) => e), a = A(n?.switchable);
	return new Set(e.filter((e) => !i.includes(e) && ((e) => e.some(({ domain: e, deviceClass: t }) => e === "sensor" && t === "power") && !e.some(({ domain: e }) => es.includes(e)))(e.facts)).flatMap(({ facts: e }) => e).filter(({ id: e, domain: t, category: n, areaId: i }) => t === "switch" && !n && r.has(i) && !a.has(e)).map(({ id: e }) => e));
}
// src/core/every-minute.ts
var dm = 6e4, G = class {
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		this.timer = setInterval(() => this.host.requestUpdate(), dm);
	}
	hostDisconnected() {
		clearInterval(this.timer);
	}
}, 
// src/core/topics/machine.ts
fm = "mdi:progress-clock", pm = 6e4, mm = {
	ms: 1,
	s: 1e3,
	min: pm,
	h: 60 * pm,
	d: 1440 * pm,
	w: 10080 * pm
}, hm = 720 * pm, gm = "clean", _m = [
	"none",
	"no_program",
	"not_running"
], eh = ({ program: e, entities: t }) => e ?? { state: t[0] ?? "" };
function th(e, t, n) {
	let r = eh(t), i = oh(e, r), a = e.states[r.state]?.attributes.icon;
	return {
		entity: r.state,
		name: gc(e, r.state),
		icon: typeof a == "string" ? a : fm,
		state: i,
		...function(e, t, n, r) {
			if (n === "unreachable") return {
				figure: w(C(e, "not_reachable")),
				detail: ""
			};
			let i = C(e, `program_${n}`);
			if (n === "off") return {
				figure: i,
				detail: ""
			};
			let a = ch(e, t.program);
			if (n === "finished" || n === "stopped") return {
				figure: i,
				detail: a ?? "",
				program: a
			};
			let [o, s] = sh(e, t, n, r), c = o ?? s, l = {
				running: c,
				waiting: s,
				paused: void 0
			}[n], u = l && nc(e, l), d = n === "waiting" ? void 0 : ch(e, t.phase), f = (c && function(e, t) {
				let n = Math.max(1, Math.round((e.getTime() - t.getTime()) / pm));
				return n < 60 ? `${n} min` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")} h`;
			}(c, r)) ?? d ?? i;
			return {
				figure: f,
				detail: [
					n === "running" || f === i ? void 0 : i,
					a,
					u && `${C(e, "done_at")} ${u}`
				].filter((e) => e !== void 0).join(" · "),
				progress: function(e, t) {
					let n = fs(e, t);
					return n === void 0 ? void 0 : Math.min(100, Math.max(0, n));
				}(e, t.progress),
				program: a,
				phase: d,
				doneAt: u
			};
		}(e, r, i, n)
	};
}
var nh = (e, t) => [
	"running",
	"paused",
	"waiting"
].includes(oh(e, eh(t)));
function rh(e, t) {
	let { maintenance: n } = eh(t), r = n ? e.states[n] : void 0;
	if (r?.state !== "on") return;
	let i = r.attributes.due_tasks;
	return Array.isArray(i) ? i.map((e) => Object(e).name).filter((e) => typeof e == "string") : [];
}
function ih(e, t, n) {
	let r = eh(t);
	if (!["finished", "stopped"].includes(oh(e, r))) return !1;
	let { state: i, last_changed: a } = e.states[r.state];
	return i === gm || !a || n.getTime() - Date.parse(a) < hm;
}
var ah = (e, t, n) => nh(e, t) || ih(e, t, n);
function oh(e, { state: t }) {
	let n = P(e, t);
	return n === void 0 ? "unreachable" : su(n) ?? "off";
}
function sh(e, { state: t, remaining: n, end: r }, i, a) {
	let o = n && e.states[n]?.attributes.unit_of_measurement, s = (fs(e, n) ?? NaN) * (mm[String(o)] ?? NaN), c = [n, t].map((t) => Date.parse(t && e.states[t]?.last_changed || "")), l = i === "running" && Math.max(...c) || a.getTime();
	return [Math.min(l, a.getTime()) + s, Date.parse(r && P(e, r) || "")].map((e) => e > a.getTime() ? new Date(e) : void 0);
}
function ch(e, t) {
	let n = t && P(e, t);
	if (t && n && !_m.includes(n)) return [
		"off",
		"finished",
		"stopped"
	].includes(su(n) ?? "") ? void 0 : L(e, e.states[t]);
}
// src/popup/controller.ts
var K, 
// src/cards/base-card.ts
lh = { type: "custom:full-house" }, uh = /* @__PURE__ */ new WeakMap();
function dh(e, t) {
	let n = uh.get(t);
	if (n?.hass === e) return n.home;
	let r = function(e) {
		return Object.keys(e.entities).filter((e) => e.startsWith("light.")).map((t) => e.states[t]?.attributes.entity_id).join("|");
	}(e), i = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === i && n.groups === r) return n.hass = e, n.home;
	let a = cs(e, t), { entities: o, devices: s, areas: c } = e;
	return uh.set(t, {
		hass: e,
		groups: r,
		entities: o,
		devices: s,
		areas: c,
		stateCount: i,
		home: a
	}), a;
}
var fh = (e, t) => am(e, t, dh(e, t)), q = o`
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
  .surface {
    transition:
      background 0.25s,
      box-shadow 0.25s;
  }
  /* What sits on a card that is on reads the same names and needs no rule of its own. */
  .surface.on {
    --fh-text: var(--fh-text-on);
    --fh-text-soft: var(--fh-text-soft-on);
    --fh-control: var(--fh-control-on);
    --fh-track: var(--fh-track-on);
    color: var(--fh-text);
    background: var(--fh-surface-on);
    box-shadow: var(--fh-shadow-on);
  }
  /* The style "focus": the whole card has the accent, so controls on it turn white. */
  :host([look="focus"]) .surface.on {
    --fh-accent-text: var(--fh-on-accent);
    --fh-fill: var(--fh-on-accent);
    --fh-switch-on: var(--fh-on-accent);
    --fh-switch-knob: var(--fh-accent);
    --fh-icon-on: var(--fh-on-accent);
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
  .icon {
    flex: none;
    display: grid;
    place-items: center;
    --mdc-icon-size: 28px;
    color: var(--fh-icon-rest);
    transition: color 0.2s;
  }
  .surface.on .icon {
    color: var(--fh-icon-on);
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
`, J = class extends b {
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
		this.styles = q;
	}
	connectedCallback() {
		super.connectedCallback(), this.hass && this.config && no(this.hass, this.dashboard);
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
		return this.config?.dashboard ?? lh;
	}
	home(e) {
		return dh(e, this.dashboard);
	}
	discovery(e) {
		return fh(e, this.dashboard);
	}
	roomOf(e, t) {
		return us(e, this.home(e), t);
	}
	popup(e) {
		this.hass && function(e, t, n) {
			K?.isConnected || (K = document.createElement("fh-popup"), (document.querySelector("home-assistant")?.shadowRoot ?? document.body).appendChild(K)), K.hass = e, K.open(t, n);
		}(this.hass, this.dashboard, e);
	}
	shouldUpdate(e) {
		if (!this.hass || !this.config) return !1;
		if (e.size !== 1 || !e.has("hass")) return !0;
		let t = e.get("hass"), n = this.hass;
		return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.formatEntityState !== n.formatEntityState || this.drawn !== this.home(n) || this.watched(n).some((e) => t.states[e] !== n.states[e]);
	}
	willUpdate(e) {
		e.has("config") && (this.look = D(this.dashboard)), this.hass && (no(this.hass, this.dashboard), this.drawn = this.home(this.hass));
	}
	requestUpdate(e, t) {
		super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
			K?.isConnected && K.hass !== e && (K.hass = e);
		}(this.hass), this.isConnected && this.config && no(this.hass, this.dashboard));
	}
}, 
// src/cards/device-list.ts
ph = o`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
`, mh = (e, t, n, r = !1) => x(n, (e) => e, (n) => _`<fh-entity-card
        .hass=${e}
        .config=${{
	type: "",
	entity: n,
	full_name: r,
	dashboard: t
}}
      ></fh-entity-card>`), hh = (...e) => _`<div class="devices">${mh(...e)}</div>`, 
// src/cards/active-card.ts
gh = class extends J {
	static {
		this.styles = [
			q,
			ph,
			o`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	constructor() {
		super(), new G(this);
	}
	devices(e) {
		return this.home(e).rooms.flatMap((e) => [
			...e.media,
			...e.climates,
			...e.devices.filter((e) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(e))
		]);
	}
	watched(e) {
		return [...om(this.discovery(e)).flatMap(({ entities: e }) => e), ...this.devices(e)];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let t = om(this.discovery(e)), n = /* @__PURE__ */ new Date(), r = [...t.filter((t) => nh(e, t)), ...t.filter((t) => ih(e, t, n))], i = new Set(r.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), a = this.devices(e).filter((t) => F(e.states[t]) && !N(e.states[t]) && !i.has(t));
		return r.length + a.length === 0 ? _`<div class="surface empty">${C(e, "nothing_active")}</div>` : _`<div class="devices">
      ${x(r.map(({ program: e }) => e.state), (e) => e, (t) => _`<fh-appliance-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			dashboard: this.dashboard
		}}
          ></fh-appliance-card>`)}
      ${mh(e, this.dashboard, a, !0)}
    </div>`;
	}
}, 
// src/components/progress.ts
_h = o`
  .progress {
    height: 6px;
    border-radius: 3px;
    background: var(--fh-track);
    overflow: hidden;
  }
  .progress.unknown {
    visibility: hidden;
  }
  .progress span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--fh-fill);
    transition: width 0.3s;
  }
  @media (prefers-reduced-motion: reduce) {
    .progress span {
      transition: none;
    }
  }
`;
function eg(e, t) {
	return t === void 0 ? _`<div class="progress unknown"></div>` : _`<div
    class="progress"
    role="progressbar"
    aria-label=${e}
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow=${Math.round(t)}
  >
    <span style="width: ${t}%"></span>
  </div>`;
}
// src/core/accent.ts
var tg = {
	lamplight: {
		light: "#f4eee9",
		dark: "#2a2f37"
	},
	rooms: {
		light: "#f4eee9",
		dark: "#2a2f37"
	},
	sky: {
		light: "#ceb5c5",
		dark: "#7d6363"
	}
}, ng = 4.5, rg = 3, ig = [
	255,
	255,
	255
], ag = [
	21,
	24,
	28
], og = /* @__PURE__ */ new Set([
	"unlocked",
	"open",
	"opening",
	"jammed"
]);
function sg(e, t, n, r) {
	if (t === "focus") return;
	if (e && M(e.entity_id) === "lock" && og.has(e.state)) return na;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = I(e);
	return (i === "light" ? function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	}(e) : void 0) ?? ta[i][n];
}
var cg = ({ state: e }, t, ...n) => e === "stopped" ? na : sg(t, ...n);
function lg(e, t, n, r) {
	return [tg.lamplight, tg[t === "focus" ? "lamplight" : t]].reduce((e, t) => ri(e, T(t[n]), r), e);
}
var ug = (e, t) => `--fh-warning-text: ${E(lg(T(na), e, t, ng))};`;
function dg(e, t, n) {
	let r = e === void 0 ? void 0 : T(e);
	if (!r || t === "focus") return "";
	let i = (e) => lg(r, t, n, e), a = i(rg), o = ni(ig, a) >= ng, s = {
		accent: a,
		"accent-text": i(ng),
		"on-accent": o ? ig : ri(ag, a, ng),
		fill: a,
		"switch-on": a,
		"switch-knob": n === "light" ? ig : ag,
		"icon-on": a
	};
	return Object.entries(s).map(([e, t]) => `--fh-${e}: ${E(t)};`).join(" ");
}
// src/cards/appliance-card.ts
var fg = class extends J {
	static {
		this.styles = [
			q,
			_h,
			o`
      /* In a list with two columns it takes both. */
      :host {
        grid-column: 1 / -1;
      }
      .surface {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      .surface:not(.on) {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
      }
      .missing {
        opacity: 0.5;
      }
      .text {
        display: grid;
        grid-template-columns: minmax(0, 1fr) fit-content(60%);
        align-items: baseline;
        gap: 2px 12px;
      }
      /* One line each, so that the card keeps its height whatever the machine says. */
      .name,
      .figure {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .figure {
        font-size: 24px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
      }
      .label {
        grid-column: 1 / -1;
        min-height: 1.35em;
      }
      .progress {
        grid-column: 1 / -1;
      }
    `
		];
	}
	constructor() {
		super(), new G(this);
	}
	setConfig(e) {
		if (typeof e.entity != "string") throw Error("Full House: an entity is required");
		super.setConfig(e);
	}
	machine(e) {
		return this.config && sm(this.discovery(e), this.config.entity);
	}
	watched(e) {
		return this.machine(e)?.entities ?? [];
	}
	render() {
		let { hass: e } = this, t = e && this.machine(e);
		if (!t) return y;
		let n = /* @__PURE__ */ new Date(), r = th(e, t, n), { entity: i, name: a, figure: o, detail: s, progress: c, state: l } = r, [u, d] = [D(this.dashboard), O(e)], f = cg(r, e.states[i], u, d, this.roomOf(e, i)), p = ah(e, t, n);
		return _`<div class=${`surface ${l === "unreachable" ? "missing" : ""} ${p ? "on" : ""}`} style=${dg(f, u, d)}>
      <span class="icon"><ha-icon .icon=${r.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: i })}>
        <span class="name">${a}</span>
        <span class="figure">${o}</span>
        <span class="label">${s}</span>
      </button>
      ${t.program?.progress ? eg(a, c) : y}
    </div>`;
	}
}, 
// src/cards/devices-card.ts
pg = class extends J {
	static {
		this.styles = [q, ph];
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
		return e && t ? hh(e, this.dashboard, t.entities) : y;
	}
}, 
// src/core/pending.ts
mg = 5e3, hg = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), mg), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
}, 
// src/components/switch.ts
gg = class extends b {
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
		super(), this.pending = new hg(this), this.checked = !1, this.label = "";
	}
	get isOn() {
		return this.pending.value("on", Number(this.checked)) === 1;
	}
	willUpdate(e) {
		(e.has("checked") || e.has("device")) && this.pending.forget();
	}
	render() {
		return _`<button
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
function _g(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in rp) || e.state === "unavailable") return !1;
		let n = rp[t];
		return !n || W(e, ip(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return y;
	let { entity_id: r } = t;
	return _`<fh-switch
    .checked=${ip(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(M(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
// src/cards/entity-card.ts
var e_ = class extends J {
	constructor(...e) {
		super(...e), this.pending = new hg(this);
	}
	static {
		this.styles = [q, o`
      :host,
      .surface {
        height: 100%;
      }
      .surface {
        display: grid;
        grid-template:
          "icon switch" minmax(28px, auto)
          "text text" 1fr "control control" auto / auto 1fr;
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      .surface:not(.on) {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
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
        align-self: end;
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
		if (!e || !t) return y;
		let n = e.states[t.entity], r = z(n, t.entity), i = this.roomOf(e, t.entity), a = t.name ?? hc(r, t.full_name ? void 0 : i?.name), [o, s] = [D(this.dashboard), O(e)], c = dg(sg(n, o, s, i), o, s), l = N(n), u = `surface ${l ? "missing" : ""} ${F(n) ? "on" : ""}`, d = l || !n ? y : this.control(e, n, a);
		return _`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${I(n).icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: t.entity })}>
        <span class="name">${a}</span>
        <span class="label">${L(e, n)}</span>
      </button>
      ${this.isSocket(e, t.entity) ? y : _g(e, n, a)}
      ${d === y ? y : _`<div class="control">${d}</div>`}
    </div>`;
	}
	isSocket(e, t) {
		return M(t) === "switch" && this.discovery(e).sockets.has(t);
	}
	control(e, t, n) {
		switch (M(t.entity_id)) {
			case "light": return ec(t) ? _`<fh-slider
          .value=${_s(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${C(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : y;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !W(t, ep.POSITION) ? y : _`<fh-slider
          .value=${e}
          label=${n}
          unit=" %"
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>`;
			}
			case "climate": return this.climateButtons(e, t, n);
			case "media_player": return this.player(e, t, n);
			default: return y;
		}
	}
	player(e, t, n) {
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? H.PAUSE : H.PLAY, o = W(t, r ? H.PAUSE | H.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = W(t, H.VOLUME) && c !== void 0;
		return _`${o ? _`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${C(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : y}
    ${l ? _`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${C(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : y}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !W(t, V.TARGET | V.RANGE)) return y;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = op(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return _`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${C(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : R(e, this.pending.value("temperature", i))}
      </button>
      <button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${C(e, "increase")}"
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
t_ = {
	"primary-color": "accent",
	"accent-color": "accent",
	"info-color": "accent",
	"success-color": "accent",
	"warning-color": "caution",
	"error-color": "warning",
	"state-active-color": "accent",
	"state-light-active-color": "accent",
	"state-switch-active-color": "accent",
	"state-cover-active-color": "accent",
	"state-media_player-active-color": "accent",
	"state-humidifier-on-color": "accent",
	"state-vacuum-active-color": "accent",
	"state-vacuum-error-color": "warning",
	"state-lawn_mower-active-color": "accent",
	"state-lawn_mower-error-color": "warning",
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
	"state-lock-unlocked-color": "warning",
	"state-lock-open-color": "warning",
	"state-lock-opening-color": "accent",
	"state-lock-jammed-color": "warning"
}, n_ = {
	accent: "var(--fh-accent-foreign)",
	caution: "var(--fh-caution)",
	warning: "var(--fh-warning)"
}, r_ = {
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
	...Object.fromEntries(Object.entries(t_).map(([e, t]) => [`--${e}`, n_[t]]))
}, i_ = Object.entries(r_).map(([e, t]) => `${e}: ${t};`).join(" "), 
// src/core/page.ts
a_ = {
	"--app-header-background-color": "var(--fh-header)",
	"--app-header-text-color": "var(--fh-text)",
	"--app-header-border-bottom": "none",
	"font-family": "var(--fh-font)",
	"--ha-section-grid-column-gap": "var(--fh-gap)",
	"--ha-section-grid-row-gap": "var(--fh-gap)"
}, o_ = /* @__PURE__ */ new WeakMap();
function s_(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
var c_ = {
	position: "fixed",
	top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
	width: "auto",
	height: "auto",
	bottom: "0",
	left: "var(--ha-sidebar-width, 0px)",
	right: "0"
};
function l_(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = o_.get(e) ?? /* @__PURE__ */ new Map();
	o_.set(e, r);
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
function u_(e, t = !0) {
	let n = s_(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [l_(n, a_)];
	return t && i.push(l_(r ?? void 0, c_)), () => i.forEach((e) => e());
}
// src/core/topics/household.ts
var d_ = {
	machine: 0,
	maintenance: 1,
	part: 2,
	plant: 3
}, f_ = "mdi:progress-wrench", p_ = /* @__PURE__ */ new Map([
	["moisture", "plant_moisture"],
	["conductivity", "plant_conductivity"],
	["temperature", "plant_temperature"],
	["humidity", "plant_humidity"],
	["illuminance", "brightness"],
	["brightness", "brightness"]
]), m_ = /* @__PURE__ */ new Map([["low", "too_low"], ["high", "too_high"]]);
function h_(e, t, n, r) {
	let i = __(n), a = i.flatMap((t) => {
		let n = r1(e, t, r);
		return n.length > 0 || !t1(e, t) ? [{
			device: t,
			...i1(e, t, n)
		}] : [];
	}), o = as(e, t), s = a.sort((e, t) => e.rank - t.rank || o(e.device.thing.areaId) - o(t.device.thing.areaId)), c = i.filter((e) => !a.some((t) => t.device === e));
	return {
		machines: i.flatMap(({ machine: t }) => t ? [th(e, t, r)] : []),
		vacuums: i.flatMap(({ cleaners: e }) => e),
		needs: s.filter(({ rank: e }) => e < 1e400).map(({ line: e }) => e),
		fine: s.filter(({ rank: e, line: t }) => e === 1e400 && t.text !== "").map(({ line: e }) => e),
		silent: c.map((t) => ({
			...i1(e, t, []).line,
			text: w(C(e, "not_reachable")),
			level: void 0
		})),
		unreachable: c.length
	};
}
var g_ = (e, t, n) => __(t).filter((t) => t1(e, t) && r1(e, t, n).length === 0).map((t) => ({
	thing: t.thing,
	name: gc(e, n1(t))
}));
function __(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		if (!n.isShown) continue;
		let { thing: e, ability: r, entities: i, program: a, parts: o = [] } = n, s = t.get(e) ?? {
			thing: e,
			cleaners: [],
			plants: [],
			parts: []
		};
		t.set(e, s), a && (s.machine = n), r === "cleans" && s.cleaners.push(...i), r === "care" && s.plants.push(...i), s.parts.push(...o);
	}
	return [...t.values()];
}
var e1 = ({ machine: e, cleaners: t, plants: n }) => [
	...e?.program ? [e.program.state] : [],
	...t,
	...n
];
function t1(e, t) {
	let { machine: n, plants: r, parts: i } = t, a = e1(t), o = n?.program?.maintenance, s = [...i.map(({ sensor: e }) => e), ...o ? [o] : []];
	return a.some((t) => P(e, t) === void 0) || s.some((t) => N(e.states[t])) || a.length === 0 && o1(e, i).length === 0 || r.some((t) => u1(e, t)?.length === 0);
}
function n1(e) {
	let t = e.thing.facts.find(({ domain: e }) => e === "fan");
	return e1(e)[0] ?? t?.id ?? e.parts[0].sensor;
}
function r1(e, t, n) {
	let { thing: r, machine: i, cleaners: a, plants: o, parts: s } = t, c = [];
	if (i && ih(e, i, n)) {
		let { figure: t, state: r } = th(e, i, n);
		c.push({
			text: t,
			rank: d_.machine,
			isWarning: r === "stopped"
		});
	}
	for (let t of a) e.states[t]?.state === "error" && c.push({
		text: l1(e, r, t),
		rank: d_.machine,
		isWarning: !0
	});
	i && rh(e, i) && c.push({
		text: C(e, "maintenance_due"),
		rank: d_.maintenance,
		isWarning: !0
	});
	for (let t of s1(e, s)) c.push({
		text: t,
		rank: d_.part,
		isWarning: !0
	});
	for (let t of o) for (let n of u1(e, t) ?? []) c.push({
		text: n,
		rank: d_.plant,
		isWarning: !0
	});
	return c;
}
function i1(e, t, n) {
	let r = n1(t), i = o1(e, t.parts), [a] = i, o = n.length > 0 ? n.map(({ text: e }) => e) : [...t.plants.map((t) => L(e, e.states[t])), ...i.map(({ text: e }) => e)];
	return {
		rank: Math.min(...n.map(({ rank: e }) => e)),
		line: {
			entity: r,
			name: gc(e, r),
			text: o.join(" · "),
			icon: a1(e, t, r),
			level: n.length === 0 || a?.isDue ? a?.percent : void 0,
			isWarning: n.some(({ isWarning: e }) => e)
		}
	};
}
function a1(e, { machine: t }, n) {
	let r = e.states[n]?.attributes.icon;
	return typeof r == "string" ? r : t ? fm : n.startsWith("sensor.") ? f_ : I(e.states[n]).icon;
}
var o1 = (e, t) => t.map((t) => c1(e, t)).filter((e) => e !== void 0).sort((e, t) => Number(t.isDue) - Number(e.isDue) || (e.percent ?? 1e400) - (t.percent ?? 1e400) || 0), s1 = (e, t) => o1(e, t).filter(({ isDue: e }) => e).map(({ text: e }) => e);
function c1(e, { sensor: t, isUsed: n }) {
	let r = sc(e, t, n);
	if (!r) return;
	let { value: i, isPercent: a, isDue: o } = r, s = a ? tc(e, i) : L(e, e.states[t]), c = `${_c(e, t)} ${s}`;
	return {
		text: n ? `${c} ${C(e, a ? "part_left" : "part_used")}` : c,
		percent: a ? i : void 0,
		isDue: o
	};
}
function l1(e, { facts: t }, n) {
	let r = t.map(({ id: e }) => e).filter((t) => ml(e, t) && pl(e, t));
	return r.length > 0 ? r.map((t) => hl(e, t)).join(" · ") : gl(e, e.states[n]);
}
function u1(e, t) {
	let n = e.states[t];
	if (n?.state !== "problem") return;
	let r = d1(n.attributes), i = r.filter(({ status: e }) => e !== "unavailable");
	if (r.length > 0 && i.length === 0) return [];
	let a = i.flatMap(({ reading: t, status: n }) => {
		if (t === "battery" && n === "low") return [w(C(e, "battery_low"))];
		let [r, i] = [p_.get(t), m_.get(n)];
		return r && i ? [`${C(e, r)} ${C(e, i)}`] : [];
	});
	return a.length > 0 ? a : [C(e, "needs_care")];
}
function d1({ problems: e, problem: t }) {
	return (Array.isArray(e) && e.length > 0 ? e.map((e) => {
		let { sensor_type: t, status: n } = Object(e);
		return [t, n];
	}) : typeof t == "string" ? t.split(", ").map((e) => e.split(" ")) : []).map(([e, t]) => ({
		reading: String(e),
		status: String(t).toLowerCase()
	}));
}
// src/core/topics/security.ts
var f1 = [
	"smoke",
	"carbon_monoxide",
	"gas",
	"alarm",
	"moisture"
];
function p1(e, t, n) {
	let r = n.filter(({ isShown: e }) => e), i = (e) => r.filter((t) => t.ability === e).map(({ thing: e, entities: t }) => ({
		thing: e,
		facts: e.facts.filter(({ id: e }) => t.includes(e))
	})), a = as(e, t);
	return {
		openings: i("opens").flatMap(({ thing: t, facts: n }) => function(e) {
			let t = e.filter(({ domain: e }) => e !== "binary_sensor"), n = e.filter(({ domain: e }) => e === "binary_sensor");
			return t.length === 1 && n.length === 1 ? [[t[0], n[0]]] : e.map((e) => [e]);
		}(n).map(([n, r]) => function(e, t, n, r) {
			let i = P(e, n.id), a = r && P(e, r.id), o = n.domain === "lock", s = i !== void 0 && !r0(n.domain, i), c = a === "on", l = r !== void 0 && a === void 0, u = s || c, d = i === void 0 || l, f = (t) => `${C(e, t)} ${C(e, "not_reachable")}`, p = [
				...c && (o || !s) ? [C(e, "door_open")] : [],
				...s ? [L(e, e.states[n.id])] : [],
				...i === void 0 ? [f(o ? "door_lock" : "door_opener")] : [],
				...l ? [f("door_contact")] : []
			], m = d ? i0(e) : L(e, e.states[n.id]), ee = o ? c ? "mdi:door-open" : t0[i ?? ""] ?? "mdi:lock-open-variant-outline" : gs(n.deviceClass), te = u ? ee : d ? o ? "mdi:lock-question" : "mdi:help-circle-outline" : void 0;
			return {
				...e0(e, t, n),
				shownBy: r && c && !s ? r.id : n.id,
				isWrong: u,
				isUnreachable: d,
				text: u ? p.join(" · ") : m,
				icon: te ?? I(e.states[n.id]).icon,
				isWarning: u && o
			};
		}(e, t, n, r))).sort((e, t) => a(e.areaId) - a(t.areaId)),
		detectors: i("danger").flatMap(({ thing: n, facts: r }) => r.map((r) => function(e, t, n, r) {
			let i = P(e, r.id), a = e0(e, n, r);
			return {
				...a,
				kind: r.deviceClass,
				place: _1(e, t, a.areaId) ?? a.name,
				isWrong: i === "on",
				isUnreachable: i === void 0
			};
		}(e, t, n, r))),
		alarms: i("guards").flatMap(({ thing: t, facts: n }) => n.map((n) => function(e, t, n) {
			let r = P(e, n.id);
			return {
				...e0(e, t, n),
				kind: "alarm",
				place: r === void 0 ? i0(e) : L(e, e.states[n.id]),
				isWrong: r === "triggered",
				isUnreachable: r === void 0,
				isPending: r === "pending"
			};
		}(e, t, n)))
	};
}
var m1 = ({ openings: e }) => e.filter(({ isWrong: e }) => e).map(({ shownBy: e }) => e), h1 = ({ openings: e, detectors: t, alarms: n }) => [
	...e,
	...t,
	...n
].filter(({ isUnreachable: e }) => e), g1 = (e) => e.find(({ isWrong: e }) => e) ?? e.find(({ isPending: e }) => e) ?? e[0], _1 = (e, t, n) => {
	let r = e.areas[n ?? ""];
	return r && os(t, r);
}, e0 = (e, t, { id: n, areaId: r }) => {
	let i = r ?? t.areaId;
	return {
		entity: n,
		thing: t,
		name: e.states[n] ? z(e.states[n], n) : gc(e, n),
		areaId: i !== void 0 && e.areas[i] ? i : void 0
	};
}, t0 = { jammed: "mdi:lock-alert-outline" }, n0 = {
	lock: "locked",
	cover: "closed"
}, r0 = (e, t) => t === (n0[e] ?? "off"), i0 = (e) => w(C(e, "not_reachable"));
function a0(e, { detectors: t, alarms: n }) {
	let r = [...t, ...n].filter(({ isWrong: e }) => e);
	return f1.map((t) => {
		let n = r.filter((e) => e.kind === t);
		return {
			name: C(e, `danger_${t}`),
			places: [...new Set(n.map(({ place: e }) => e))],
			entities: n.map(({ entity: e }) => e)
		};
	}).filter(({ entities: e }) => e.length > 0);
}
var o0 = ({ name: e, places: t }) => `${e}: ${t.join(", ")}`, s0 = ({ alarms: e }) => c0(e.filter(({ isPending: e }) => e)), c0 = (e) => [...new Set(e.map(({ place: e }) => e))], 
// src/core/topics/summary.ts
l0 = {
	household: {
		name: "topic_household",
		icon: "mdi:washing-machine"
	},
	security: {
		name: "topic_security",
		icon: "mdi:shield-home-outline"
	},
	home: {
		name: "topic_home",
		icon: "mdi:home-outline"
	}
};
function u0(e, t, n, r) {
	let i = p1(e, t, n.security), [a, ...o] = a0(e, i), s = g1(i.alarms), c = s?.isWrong || s?.isPending || s?.isUnreachable, l = s && !c ? [s.place] : [], [u, ...d] = [
		...a ? [{
			figure: a.name,
			details: [d0(a.places), ...o.map(o0)]
		}] : [],
		...s0(i).map((e) => ({
			figure: e,
			details: s ? [s.name] : []
		})),
		...f0(e, t, i),
		...p0(e, t, n, r),
		...m0(e, n, i, r)
	], { figure: f, details: p } = u ? {
		figure: u.figure,
		details: [...u.details, ...d.map((e) => e.figure)]
	} : h0(e, n, i);
	return {
		figure: f,
		line: [...p, ...l.filter((e) => e !== f)].join(" · "),
		isWarning: a !== void 0,
		isQuiet: u === void 0
	};
}
var d0 = (e) => [...new Set(e)].join(", ");
function f0(e, t, { openings: n }) {
	let r = n.filter(({ isWrong: e }) => e);
	if (r.length === 0) return [];
	let i = r.map(({ areaId: n, name: r }) => _1(e, t, n) ?? r);
	return [{
		figure: `${r.length} ${C(e, "open_now")}`,
		details: [d0(i)]
	}];
}
function p0(e, t, { household: n }, r) {
	let { needs: i } = h_(e, t, n, r);
	if (i.length === 0) return [];
	let a = C(e, i.length === 1 ? "needs_you" : "need_you");
	return [{
		figure: `${i.length} ${a}`,
		details: [d0(i.map(({ name: e }) => e))]
	}];
}
function m0(e, { household: t }, n, r) {
	let i = new Map([...h1(n), ...g_(e, t, r)].map(({ thing: e, name: t }) => [e, t]));
	return i.size === 0 ? [] : [{
		figure: `${i.size} ${C(e, "not_reachable")}`,
		details: [d0([...i.values()])]
	}];
}
function h0(e, { topic: t, household: n, security: r }, { openings: i, detectors: a, alarms: o }) {
	let s = (t) => [`${t} ${C(e, "watched")}`];
	if (t === "home" && n.length > 0 && r.length > 0) return {
		figure: C(e, "all_good"),
		details: []
	};
	if (t === "household" || r.length === 0) return {
		figure: C(e, "all_done"),
		details: []
	};
	if (i.length > 0) return {
		figure: C(e, "all_closed"),
		details: s(i.length)
	};
	if (a.length > 0) return {
		figure: C(e, "no_danger"),
		details: s(a.length)
	};
	let c = g1(o);
	return {
		figure: c?.place ?? C(e, "all_good"),
		details: c ? [c.name] : []
	};
}
// src/core/topics/watched.ts
var g0 = /* @__PURE__ */ new WeakMap();
function _0(e, t) {
	let n = g0.get(t);
	if (n) return n;
	let r = t.flatMap(({ ability: t, entities: n, thing: { facts: r } }) => [...n, ...r.filter(({ id: n, domain: r }) => t === "cleans" && ml(e, n) || t === "wears" && r === "fan").map(({ id: e }) => e)]), i = [...new Set(r)];
	return g0.set(t, i), i;
}
// src/cards/header-card.ts
var ev = {
	night: "good_night",
	morning: "good_morning",
	day: "good_afternoon",
	evening: "good_evening"
}, tv = (e, t, n) => n.rooms.flatMap(t).filter((t) => F(e.states[t]));
function nv(e, t, { doubts: n }) {
	let r = new Set(n.filter(({ question: e }) => e === "part_of_building").map(({ entity: e }) => e));
	return tv(e, (e) => e.openings, t).filter((e) => r.has(e));
}
var rv = class extends J {
	static {
		this.styles = [q, o`
      :host {
        position: relative;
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
      /* The sun stands beside the first line of the title, which leaves room for it. */
      :host([look="sky"])::before {
        content: "";
        position: absolute;
        top: -24px;
        right: -8px;
        width: 92px;
        height: 92px;
        background: var(--fh-sun);
        pointer-events: none;
      }
      :host([look="sky"]) h1 {
        padding-right: 64px;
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
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
    `];
	}
	constructor() {
		super(), this.restoreFrame = () => void 0, new G(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.restoreFrame = u_(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.restoreFrame();
	}
	watched(e) {
		if (this.config?.title) return [];
		let t = this.home(e), n = [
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
		if (this.config?.room) return n;
		let { household: r, security: i } = this.discovery(e).items;
		return [
			...n,
			..._0(e, r),
			..._0(e, i)
		];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		if (this.config?.title) return _`<h1>${this.config.title}</h1>`;
		let t = this.config?.room ? this.home(e).rooms.find((e) => e.id === this.config?.room) : void 0, n = /* @__PURE__ */ new Date(), r = C(e, ((e) => ev[oi(e)])(n.getHours())), i = e.user?.name?.split(" ")[0], a = t?.name ?? (i ? `${r}, ${i}` : r), o = new Intl.DateTimeFormat(S(e), {
			weekday: "long",
			day: "numeric",
			month: "long"
		}).format(n), s = t ? this.roomChips(e) : this.homeChips(e);
		return _`<h1>${a}</h1>
      ${t ? y : _`<div class="label date">${o}</div>`}
      <div class="chips">${s.map((t) => this.chip(e, t))}</div>`;
	}
	chip(e, t) {
		let n = t.widest ? _`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = _`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i } = t, [a, o] = [D(this.dashboard), O(e)], s = t.kind && (a === "lamplight" || a === "rooms") ? dg(ta[t.kind][o], a, o) : "", c = `chip surface ${t.isWarning ? "warning" : ""}`;
		return i ? _`<button
          class=${c}
          style=${s}
          ?disabled=${t.isIdle}
          @click=${() => this.popup(i)}
        >
          ${r}
        </button>` : _`<span class=${c} style=${s}>${r}</span>`;
	}
	lit(e) {
		return tv(e, (e) => e.lights, this.home(e));
	}
	reports(e) {
		let { dashboard: t } = this, n = this.home(e), r = this.discovery(e), { items: i } = r, a = function(e, t) {
			return t.batteries.filter((t) => {
				let n = e.states[t]?.state;
				if (n === void 0) return !1;
				if (j(t) === "binary_sensor") return n === "on";
				let r = Number(n);
				return n.trim() !== "" && Number.isFinite(r) && r <= ns;
			});
		}(e, n), { isQuiet: o } = u0(e, t, {
			topic: "home",
			...i
		}, /* @__PURE__ */ new Date()), s = o ? void 0 : this.withoutTile(e, r);
		if (t.topics?.hide?.includes("security")) return {
			problems: n.problems.filter((t) => F(e.states[t])),
			openings: tv(e, (e) => e.openings, n),
			batteries: a,
			rest: s,
			isQuiet: o
		};
		let c = p1(e, t, i.security);
		return {
			problems: a0(e, c).flatMap(({ entities: e }) => e),
			openings: [...m1(c), ...nv(e, n, r)],
			batteries: a,
			rest: s,
			isQuiet: o
		};
	}
	withoutTile(e, { items: t, layout: n }) {
		if (n.tiles.length > 0) return;
		let { dashboard: r } = this, i = /* @__PURE__ */ new Date(), a = p1(e, r, t.security);
		if (m1(a).length > 0) return;
		let { needs: o, silent: s } = h_(e, r, t.household, i), [c] = o.length > 0 ? o : [...s, ...h1(a)];
		if (!c) return;
		let { icon: l } = l0[t.household.length > 0 ? "household" : "security"];
		return {
			icon: l,
			text: u0(e, r, {
				topic: "home",
				...t
			}, i).figure,
			target: {
				title: w(C(e, o.length > 0 ? "needs_you" : "not_reachable")),
				icon: l,
				entities: [c.entity]
			}
		};
	}
	homeChips(e) {
		let t = this.home(e), n = this.lit(e), { problems: r, openings: i, batteries: a, rest: o, isQuiet: s } = this.reports(e), c = [], l = (t, n, r, i) => {
			if (r.length === 0) return;
			let a = C(e, t);
			c.push({
				icon: n,
				kind: i,
				isWarning: i === void 0,
				text: `${r.length} ${a}`,
				target: {
					title: w(a),
					icon: n,
					entities: r,
					kind: i
				}
			});
		}, u = t.weather ? e.states[t.weather] : void 0, d = u?.attributes.temperature;
		return u && typeof d == "number" && c.push({
			icon: iv[u.state] ?? "mdi:weather-partly-cloudy",
			kind: "media",
			text: `${R(e, d)} ${e.formatEntityState?.(u) ?? ""}`.trim(),
			target: { entityId: u.entity_id }
		}), l("problem", "mdi:alert-outline", r), c.push(...this.lightsChip(e, n)), l("open_now", "mdi:window-open-variant", i, "cover"), o && c.push(o), l("battery_low", "mdi:battery-alert-variant-outline", a), s && r.length + i.length + a.length === 0 && c.push({
			icon: "mdi:check-circle-outline",
			kind: "cover",
			text: C(e, "all_good")
		}), c;
	}
	lightsChip(e, t) {
		let n = this.home(e).rooms.flatMap((e) => e.lights).length;
		if (n === 0) return [];
		let r = "mdi:lightbulb-group-outline", i = C(e, t.length === 1 ? "light_on" : "lights_on");
		return [{
			icon: r,
			text: `${t.length} ${i}`,
			widest: `${"8".repeat(String(n).length)} ${C(e, "lights_on")}`,
			isIdle: t.length === 0,
			kind: "light",
			target: {
				title: w(i),
				icon: r,
				entities: t,
				kind: "light",
				allOff: !0
			}
		}];
	}
	roomChips(e) {
		let t = this.home(e).rooms.find((e) => e.id === this.config?.room);
		if (!t) return [];
		let n = [], r = rc(e, t.temperature);
		r !== void 0 && t.temperature && n.push({
			icon: "mdi:thermometer",
			kind: "media",
			text: R(e, r),
			target: { entityId: t.temperature }
		});
		let i = rc(e, t.humidity);
		i !== void 0 && t.humidity && n.push({
			icon: "mdi:water-outline",
			kind: "media",
			text: `${Math.round(i)} %`,
			target: { entityId: t.humidity }
		});
		let a = t.presence.find((t) => F(e.states[t]));
		return a && n.push({
			icon: "mdi:motion-sensor",
			kind: "cover",
			text: C(e, "presence_on"),
			target: { entityId: a }
		}), n;
	}
}, iv = {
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
av = o`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`, ov = (e, t = !1) => t ? _`<h3>${e}</h3>` : _`<h2>${e}</h2>`, sv = class extends J {
	static {
		this.styles = [q, av];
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
		return _`<h2>${this.config?.heading}</h2>`;
	}
}, 
// src/cards/line-list.ts
cv = o`
  .page {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fh-gap);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li + li {
    border-top: 1px solid var(--fh-line);
  }
  .line {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 64px;
    padding: 10px 16px;
    border-radius: var(--fh-radius);
  }
  .line:focus-visible {
    outline-offset: -5px;
  }
  .line .icon {
    --mdc-icon-size: 24px;
  }
  /* One line each, so that nothing below moves when a text changes. */
  .line .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .line .label {
    min-height: 1.35em;
  }
  .line.open :is(.icon, .label) {
    font-weight: 600;
    color: var(--fh-text);
  }
  .line.warning :is(.icon, .label) {
    color: var(--fh-warning-text);
  }
  /* In place of the lines, as high as one of them. */
  .empty {
    display: grid;
    align-items: center;
    min-height: 64px;
    padding: 10px 16px;
    font-size: 14px;
    color: var(--fh-text-soft);
  }
  .level {
    width: 56px;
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
  .warning .level span {
    background: var(--fh-warning-text);
  }
`, lv = (e, t, n) => _`<ul class="surface" role="list" lang=${S(e)}>
    ${x(t, ({ entity: e }) => e, ({ entity: e, name: t, text: r, icon: i, level: a, isWarning: o, isOpen: s }) => _`<li>
          <button
            class="line ${s ? "open" : ""} ${o ? "warning" : ""}"
            @click=${() => n(e)}
          >
            <span class="icon"><ha-icon .icon=${i}></ha-icon></span>
            <span>
              <span class="name">${t}</span>
              <span class="label">${r}</span>
            </span>
            ${a === void 0 ? y : _`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, a))}%"></span>
                  </span>`}
          </button>
        </li>`)}
  </ul>`, uv = class {
	constructor() {
		this.shown = [];
	}
	update(e, t) {
		let n = new Map(e.map((e) => [e.entity, e])), r = this.shown.map((e) => n.get(e.entity) ?? t(e)), i = new Set(r.map(({ entity: e }) => e));
		return this.shown = [...r, ...e.filter(({ entity: e }) => !i.has(e))], this.shown;
	}
}, 
// src/cards/household-card.ts
dv = "mdi:check", fv = (e, t) => ({
	...e,
	text: t,
	icon: dv,
	level: void 0,
	isWarning: !1
}), pv = class extends J {
	static {
		this.styles = [
			q,
			av,
			cv
		];
	}
	constructor() {
		super(), this.needs = new uv(), this.silent = new uv(), this.fine = new uv(), new G(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.needs = new uv(), this.silent = new uv(), this.fine = new uv(), this.requestUpdate();
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	items(e) {
		return this.discovery(e).items.household;
	}
	watched(e) {
		return _0(e, this.items(e));
	}
	render() {
		let { hass: e } = this, t = e && this.items(e);
		if (!t || t.length === 0) return y;
		let { needs: n, silent: r, fine: i } = this.lines(e, t), a = (e) => ov(e, this.config?.below_heading), o = (t, n) => n.length === 0 ? y : _`${a(t)} ${lv(e, n, (e) => this.popup({ entityId: e }))}`, s = w(C(e, "needs_you")), c = n.length + r.length === 0;
		return _`<div class="page" style=${ug(D(this.dashboard), O(e))}>
      ${c ? _`${a(s)}
              <div class="surface empty">${C(e, "all_done")}</div>` : o(s, n)}
      ${o(w(C(e, "not_reachable")), r)} ${o(C(e, "all_good"), i)}
    </div>`;
	}
	lines(e, t) {
		let n = h_(e, this.dashboard, t, /* @__PURE__ */ new Date()), r = new Set(t.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), i = /* @__PURE__ */ new Set(), a = (e, t, n) => {
			let a = ({ entity: e }) => r.has(e) && !i.has(e), o = e.update(t.filter(a), n).filter(a);
			for (let { entity: e } of o) i.add(e);
			return o;
		}, o = new Map(n.silent.map((e) => [e.entity, e]));
		return {
			needs: a(this.needs, n.needs, (t) => o.get(t.entity) ?? fv(t, C(e, "done"))),
			silent: a(this.silent, n.silent, (t) => fv(t, C(e, "reachable_again"))),
			fine: a(this.fine, n.fine, (e) => ({
				...e,
				text: "–",
				level: void 0
			}))
		};
	}
}, 
// src/cards/navigation-card.ts
mv = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1, hv = class extends J {
	constructor(...e) {
		super(...e), this.restore = [];
	}
	static {
		this.styles = [q, o`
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
		super.connectedCallback();
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => ao(t, n) === e);
		this.restore = [u_(this, t?.background === void 0)], this.config?.current !== "home" && this.restore.push(((e) => l_(s_(e, "hui-view-container"), r_))(this)), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (let e of this.restore) e();
		this.releaseSpace?.(), this.releaseSpace = void 0;
	}
	updated() {
		!this.isConnected || this.pages().length < 2 || (this.releaseSpace ??= ((e, t) => l_(s_(e, "hui-view-container"), { "padding-bottom": t }))(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"));
	}
	pages() {
		let { hass: e, config: t } = this;
		return !e || !t ? [] : t.pages.filter((t) => mv(t, e));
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
		if (!e || !t) return y;
		let n = this.pages();
		return n.length < 2 ? y : _`<nav aria-label=${C(e, "pages")}>
      <div class="bar">
        ${n.map(({ title: e, path: n, icon: r }) => _`<button
              class="page"
              aria-current=${n === t.current ? "page" : y}
              @click=${() => fr(this, n)}
            >
              <ha-icon .icon=${r ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span>${e}</span>
            </button>`)}
      </div>
    </nav>`;
	}
}, 
// src/core/lamp-light.ts
gv = "#2a1a08", _v = "#3a280c", ey = "linear-gradient(200deg, #fff3dc, #ffdca8 70%)", ty = [
	92,
	50,
	8
], ny = 6, ry = (e) => Math.round(e * 100) / 100, 
// src/core/room-look.ts
iy = 4.5, ay = 3, oy = {
	light: {
		base: "#ffffff",
		rest: 13,
		lit: [30, 42]
	},
	dark: {
		base: "#191c20",
		rest: 20,
		lit: [46, 36]
	}
}, sy = {
	light: "#ffffff",
	dark: "#23262c"
}, cy = {
	light: {
		text: "#15181c",
		soft: "#4b535d"
	},
	dark: {
		text: "#f2f4f6",
		soft: "#c3cad2"
	}
}, ly = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), uy = (e, t, n) => E(t.reduce((e, t) => ri(e, t, n), e));
function dy({ color: e, style: t, mode: n, isLit: r, lamps: i }) {
	let a = T(e);
	return a ? t === "rooms" ? function(e, t, n) {
		let { text: r, soft: i } = cy[t], { base: a, rest: o, lit: s } = oy[t], c = (t, n) => ri(ei(e, t, T(n)), T(i), iy);
		if (!n) {
			let t = c(o, a);
			return ly({
				surface: E(t),
				text: r,
				"text-soft": i,
				"accent-text": r,
				"icon-rest": uy(e, [t], ay)
			});
		}
		let [l, u] = s.map((e) => c(e, sy[t]));
		return ly({
			"surface-on": `linear-gradient(155deg, ${E(l)}, ${E(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": uy(e, [l, u], ay)
		});
	}(a, n, r) : t === "lamplight" ? ly(r ? {
		"surface-on": function(e) {
			return [...e.flatMap((e, t) => {
				let n = e && T(e.color);
				if (!n) return [];
				let { brightness: r } = e, i = ri(n, T(_v), ny).join(", "), a = `${ry(60 + .5 * r)}% ${ry(110 + .7 * r)}%`, o = ry((55 + .4 * r) / 100);
				return `radial-gradient(${a} at ${ty[t % ty.length]}% -12%, rgba(${i}, ${o}), rgba(${i}, 0))`;
			}), ey].join(", ");
		}(i),
		"text-on": gv,
		"text-soft-on": _v,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": gv,
		"icon-on": gv
	} : { "icon-rest": uy(a, [T(oy[n].base)], ay) }) : "" : "";
}
// src/cards/room-card.ts
var fy = 3, py = 5, my = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, hy = (e) => e.devices.filter((e) => my.test(e)), gy = (e) => [
	e.lights,
	e.media,
	e.climates,
	e.covers,
	e.openings,
	e.presence
], _y = class extends J {
	static {
		this.styles = [q, o`
      .surface {
        display: flex;
        flex-direction: column;
        min-height: 158px;
        padding: 16px;
        gap: 12px;
        container-type: inline-size;
        isolation: isolate;
        overflow: hidden;
      }
      /* The icon of the room once more, large and cut off by the tile. */
      .mark {
        position: absolute;
        z-index: -1;
        right: -18px;
        bottom: -26px;
        rotate: -8deg;
        --mdc-icon-size: 132px;
        color: var(--fh-icon-rest);
        opacity: 0.13;
        pointer-events: none;
      }
      .surface.on .mark {
        color: var(--fh-icon-on);
        opacity: 0.2;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 28px;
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
      /* On a coloured tile a white one stands out; the card of "sky" is white itself. */
      :host(:not([look="sky"])) .surface.on .device.active {
        color: var(--fh-accent);
        background: var(--fh-round-on);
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
			...gy(t).flat(),
			...hy(t),
			...n
		];
	}
	render() {
		let { hass: e } = this, t = e && this.room(e);
		if (!t) return y;
		let n = t.lights.some((t) => F(e.states[t])), r = rc(e, t.temperature), i = r === void 0 ? void 0 : R(e, r), a = function(e, t, n) {
			let r = (t) => Number(!F(e.states[t])), i = gy(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
			return [...a, ...o].slice(0, n);
		}(e, t, this.config?.wide ? py : fy), [o, s] = [D(this.dashboard), O(e)], c = t.lights.map((t) => function(e, t) {
			let n = F(e) ? sg(e, "lamplight", t) : void 0;
			return n === void 0 ? void 0 : {
				color: n,
				brightness: _s(e) ?? 100
			};
		}(e.states[t], s)), l = dy({
			color: t.color,
			style: o,
			mode: s,
			isLit: n,
			lamps: c
		}), u = n && o !== "sky" ? "light" : s;
		return _`<div class="surface ${n ? "on" : ""}" style=${l} lang=${S(e)}>
      ${o === "rooms" ? _`<ha-icon class="mark" aria-hidden="true" .icon=${t.icon}></ha-icon>` : y}
      <div class="top">
        <span class="icon">
          <ha-icon .icon=${t.icon}></ha-icon>
        </span>
        <span class="temperature">${i}</span>
      </div>
      <button class="open cover" @click=${() => fr(this, ur(t.id))}>
        <span class="name">${t.name}</span>
        <span class="label">${function(e, t) {
			let n = (t) => t.filter((t) => F(e.states[t])), r = n(t.lights).length;
			if (r > 0) return `${r} ${C(e, r === 1 ? "light_on" : "lights_on")}`;
			let i = n(t.climates).map((t) => e.states[t]);
			if (i.length > 0) return C(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
			if (n(t.media).length > 0) return C(e, "media_on");
			let a = n(hy(t)).length;
			return a > 0 ? `${a} ${C(e, a === 1 ? "device_on" : "devices_on")}` : C(e, "all_off");
		}(e, t)}</span>
      </button>
      <div class="icons">${a.map((n) => this.icon(e, n, t, u))}</div>
    </div>`;
	}
	icon(e, t, n, r) {
		let i = e.states[t], a = D(this.dashboard), o = M(t) === "light";
		return _`<button
      class="device ${F(i) ? "active" : ""}"
      style=${dg(sg(i, a, r, n), a, r)}
      aria-label="${z(i, t)}: ${L(e, i)}"
      @click=${() => o ? void e.callService("light", "toggle", { entity_id: t }) : this.popup({ entityId: t })}
      @contextmenu=${(e) => {
			e.preventDefault(), this.popup({ entityId: t });
		}}
    >
      <ha-icon .icon=${I(i).icon}></ha-icon>
    </button>`;
	}
}, 
// src/cards/security-card.ts
e2 = class extends J {
	static {
		this.styles = [
			q,
			cv,
			o`
      /* Smaller than the title of a section, below which it can stand. */
      h2,
      h3 {
        margin: 12px 4px 8px;
        font-size: 15px;
        line-height: 1.3;
        font-weight: 600;
      }
      section {
        min-width: 0;
      }
      .groups {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
        align-items: start;
        gap: 0 var(--fh-gap);
      }
      .danger {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 14px;
        min-height: 64px;
        padding: 10px 16px;
        font-size: 16px;
        line-height: 1.3;
        font-weight: 600;
      }
      .danger:focus-visible {
        outline-offset: -5px;
      }
      /* Both lines have space at any time, so an alarm moves nothing. */
      .danger .text {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      .danger.warning,
      .danger.warning .icon {
        color: var(--fh-warning-text);
      }
    `
		];
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		let { items: t, layout: n } = this.discovery(e);
		return [..._0(e, t.security), ...n.people];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let { items: t, layout: n } = this.discovery(e);
		if (t.security.length === 0) return y;
		let { danger: r, alarm: i, groups: a, people: o } = function(e, t, n, r) {
			let i = p1(e, t, n), { openings: a, alarms: o } = i, s = g1(o);
			return {
				danger: function(e, t) {
					let { detectors: n, alarms: r } = t, i = [...n, ...r];
					if (i.length === 0) return;
					let a = a0(e, t), o = i.filter(({ isPending: e, isUnreachable: t }) => e || t), s = new Set(i.filter(({ isUnreachable: e }) => e).map(({ thing: e }) => e)), c = [
						...a.map(o0),
						...s0(t),
						...s.size > 0 ? [`${s.size} ${C(e, "not_reachable")}`] : []
					], l = n.length > 0 ? [C(e, "no_danger")] : c0(r), u = a.length > 0 ? a.flatMap(({ entities: e }) => e) : (o.length > 0 ? o : i).map(({ entity: e }) => e);
					return {
						text: (c.length > 0 ? c : l).join(" · "),
						isWarning: a.length > 0,
						entities: u
					};
				}(e, i),
				alarm: s && {
					entity: s.entity,
					name: s.name,
					text: s.place,
					icon: I(e.states[s.entity]).icon,
					isWarning: s.isWrong
				},
				groups: function(e, t, n) {
					let r = /* @__PURE__ */ new Map();
					for (let { entity: i, name: a, text: o, icon: s, isWarning: c, isWrong: l, areaId: u } of n) {
						let n = r.get(u) ?? [];
						r.set(u, n), n.push({
							entity: i,
							name: hc(a, _1(e, t, u)),
							text: o,
							icon: s,
							isWarning: c,
							isOpen: l
						});
					}
					return [...r].map(([n, r]) => ({
						name: _1(e, t, n) ?? C(e, "without_area"),
						lines: r
					}));
				}(e, t, a),
				people: r.map((t) => ({
					entity: t,
					name: z(e.states[t], t),
					text: P(e, t) === void 0 ? C(e, "unavailable") : L(e, e.states[t]),
					icon: I(e.states[t]).icon
				})),
				open: a.filter(({ isWrong: e }) => e).map(({ entity: e }) => e),
				watched: a.length,
				unreachable: new Set(h1(i).map(({ thing: e }) => e)).size
			};
		}(e, this.dashboard, t.security, n.people), s = (t) => lv(e, t, (e) => this.popup({ entityId: e })), c = [...a, {
			name: C(e, "people"),
			lines: o
		}];
		return _`<div class="page" style=${ug(D(this.dashboard), O(e))}>
      ${r ? this.danger(e, r) : y} ${i ? s([i]) : y}
      <div class="groups">
        ${c.filter(({ lines: e }) => e.length > 0).map(({ name: e, lines: t }) => _`<section>
                ${ov(e, this.config?.below_heading)} ${s(t)}
              </section>`)}
      </div>
    </div>`;
	}
	danger(e, { text: t, isWarning: n, entities: r }) {
		let { icon: i } = l0.security, [a, ...o] = r;
		return _`<button class="danger surface ${n ? "warning" : ""}" @click=${() => this.popup(a !== void 0 && o.length === 0 ? { entityId: a } : {
			title: C(e, "detectors"),
			icon: i,
			entities: r
		})}>
      <span class="icon">
        <ha-icon .icon=${n ? "mdi:alert-outline" : i}></ha-icon>
      </span>
      <span class="text">${t}</span>
    </button>`;
	}
}, 
// src/core/topics/events.ts
t2 = 6e4, n2 = 1440 * t2, r2 = 7, i2 = 10, a2 = 3, o2 = "holiday", s2 = /^\d{4}-\d{2}-\d{2}$/, c2 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/, l2 = (e) => Object(e);
function u2(e, t) {
	let { summary: n, ...r } = l2(t), i = typeof n == "string" ? n.trim() : "", [a, o] = [r.start, r.end].map((e) => {
		let { date: t, dateTime: n } = l2(e), r = t ?? n ?? e;
		return typeof r == "string" ? r : "";
	}), s = d2(a) && d2(o);
	if (i !== "" && (s || f2(a) && f2(o))) return {
		calendar: e,
		title: i,
		start: a,
		end: o,
		isAllDay: s
	};
}
var d2 = (e) => s2.test(e) && !Number.isNaN(Date.parse(e)) && n4(e, 0) === e, f2 = (e) => c2.test(e) && !Number.isNaN(Date.parse(e)), p2 = (e) => e.length >= a2 && e.every(({ title: e, isAllDay: t }) => t && /\p{Nd}/u.test(e)) && new Set(e.map(({ title: e }) => e)).size === e.length && new Set(e.map(({ title: e }) => e.replace(/\p{Nd}+/gu, ""))).size === 1;
function m2(e, t, n) {
	let r = Y(e, n), i = ({ isAllDay: e, start: t, end: i }) => e ? i <= r && t < r : Date.parse(i) <= n.getTime();
	return function(e, t) {
		let n = (t, n) => n.title.length - t.title.length || Number(h2(e, t)) - Number(h2(e, n)) || g2(t.calendar, n.calendar);
		return _2(t, ({ isAllDay: e, start: t }) => e ? t : Date.parse(t)).flatMap((e) => {
			let t = [];
			for (let r of [...e].sort(n)) t.some(({ title: e }) => e.startsWith(r.title)) || t.push(r);
			return t;
		});
	}(e, _2(t, ({ calendar: e }) => e).filter((e) => !p2(e)).flat().filter((e) => !i(e))).map((t) => ({
		event: t,
		day: t4(e, t, n),
		time: t.isAllDay ? -1e400 : Date.parse(t.start)
	})).sort((e, t) => g2(e.day, t.day) || g2(e.time, t.time)).map(({ event: e }) => e);
}
var h2 = (e, { calendar: t }) => e.entities[t]?.platform === o2, g2 = (e, t) => e < t ? -1 : +(e > t);
function _2(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r);
		n.set(e, [...n.get(e) ?? [], r]);
	}
	return [...n.values()];
}
var e4 = /* @__PURE__ */ new Map();
function Y(e, t) {
	let n = e.config?.time_zone, r = e4.get(n) ?? new Intl.DateTimeFormat("en-CA", { timeZone: n });
	return e4.set(n, r), r.format(t);
}
function t4(e, t, n) {
	let r = t.isAllDay ? t.start : Y(e, new Date(t.start)), i = Y(e, n);
	return r < i ? i : r;
}
var n4 = (e, t) => new Date(Date.parse(e) + t * n2).toISOString().slice(0, 10);
function r4(e, t, n = "00:00:00") {
	let r = Date.parse(`${t}T${n}Z`), [i, a] = [-864e5, n2].map((t) => new Date(r - i4(e, new Date(r + t)))), o = (t) => t.getTime() + i4(e, t) === r;
	return !o(i) && o(a) ? a : i;
}
function i4(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeStyle: "medium",
		timeZone: e.config?.time_zone
	}).format(t);
	return Date.parse(`${Y(e, t)}T${n}Z`) - Math.floor(t.getTime() / 1e3) * 1e3;
}
function a4(e, t, n) {
	if (t.isAllDay) return C(e, "all_day");
	let r = new Date(t.start);
	return r <= n ? C(e, "now") : nc(e, r);
}
function o4(e, t, n) {
	let r = Y(e, n);
	return t === r ? C(e, "today") : t === n4(r, 1) ? C(e, "tomorrow") : function(e, t, n) {
		let r = t >= n && t < n4(n, 7) ? { weekday: "long" } : {
			weekday: "short",
			day: "numeric",
			month: "short"
		};
		return w(new Intl.DateTimeFormat(S(e), {
			...r,
			timeZone: "UTC"
		}).format(Date.parse(t)));
	}(e, t, r);
}
// src/core/topics/feed.ts
var s4 = 3e4, c4 = class {
	constructor(e) {
		this.source = e, this.feedsOf = /* @__PURE__ */ new WeakMap();
	}
	watch(e, t, n, r) {
		let i = this.feedsOf.get(t) ?? /* @__PURE__ */ new Map();
		this.feedsOf.set(t, i);
		let a = n.map((n) => {
			let r = i.get(n) ?? new l4(this.source, e, t, n);
			return r.follow(e), i.set(n, r), {
				id: n,
				feed: r
			};
		}), o = () => {
			try {
				r(a.map(({ feed: e }) => e.known));
			} catch (e) {
				console.error("Full House Dashboard: a card could not show what it was told", e);
			}
		};
		for (let { feed: e } of a) e.listeners.add(o);
		return o(), () => {
			for (let { id: e, feed: t } of a) !t.listeners.delete(o) || t.listeners.size > 0 || (t.stop(), i.delete(e));
		};
	}
}, l4 = class {
	constructor(e, t, n, r) {
		this.source = e, this.hass = t, this.connection = n, this.id = r, this.known = {
			state: "loading",
			entries: []
		}, this.listeners = /* @__PURE__ */ new Set(), this.turn = 0, this.isReturning = !1, this.onReady = () => {
			this.subscription = void 0, this.isReturning = !0, this.start();
		}, n.addEventListener?.("ready", this.onReady), this.start();
	}
	follow(e) {
		let t = N(this.hass.states[this.id]);
		this.hass = e, t && !N(e.states[this.id]) && (this.isReturning = !0, this.start());
	}
	stop() {
		this.connection.removeEventListener?.("ready", this.onReady), this.end();
	}
	isAway() {
		return this.connection.connected === !1 && this.connection.addEventListener !== void 0;
	}
	end() {
		this.turn += 1, clearTimeout(this.retry), clearTimeout(this.renewal), this.subscription?.then((e) => e()).catch(() => void 0), this.subscription = void 0;
	}
	start() {
		if (this.end(), this.isAway()) return;
		let { turn: e } = this, t = /* @__PURE__ */ new Date();
		this.subscription = this.connection.subscribeMessage((t) => e === this.turn && this.receive(t), this.source.message(this.hass, this.id, t), { resubscribe: this.connection.addEventListener === void 0 }), this.subscription.catch(() => e === this.turn && !this.isAway() && this.fail());
		let n = this.source.renewAt?.(this.hass, t);
		n && (this.renewal = setTimeout(() => this.start(), n.getTime() - t.getTime()));
	}
	receive(e) {
		let t = this.source.read(this.id, e);
		if (!t) return this.fail();
		clearTimeout(this.retry), this.isReturning = !1, this.tell({
			state: "ready",
			entries: t
		});
	}
	fail() {
		clearTimeout(this.retry), this.retry = setTimeout(() => this.start(), s4);
		let e = this.isReturning && this.known.state === "ready";
		this.isReturning = !1, e || this.tell({
			state: "failed",
			entries: []
		});
	}
	tell(e) {
		this.known = e;
		for (let e of this.listeners) e();
	}
}, 
// src/core/topics/event-store.ts
u4 = 28, d4 = (e, t) => n4(Y(e, t), u4), f4 = new c4({
	message: (e, t, n) => ({
		type: "calendar/event/subscribe",
		entity_id: t,
		start: r4(e, Y(e, n)).toISOString(),
		end: r4(e, d4(e, n)).toISOString()
	}),
	read: (e, t) => {
		let { events: n } = Object(t);
		if (Array.isArray(n)) return n.map((t) => u2(e, t)).filter((e) => e !== void 0);
	},
	renewAt: (e, t) => r4(e, n4(Y(e, t), 1))
});
function p4(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? f4.watch(e, e.connection, r, (e) => n(m4(e))) : (n(m4(r.map((t) => function(e, t) {
		if (P(e, t) === void 0) return {
			state: "failed",
			entries: []
		};
		let n = /* @__PURE__ */ new Date(), r = function(e, t) {
			let { message: n, start_time: r, end_time: i, all_day: a } = e.states[t]?.attributes ?? {}, [o, s] = [r, i].map((t) => {
				let [n = "", r = ""] = String(t).split(" ");
				return a === !0 || !f2(`${n}T${r}Z`) ? n : r4(e, n, r).toISOString();
			});
			return u2(t, {
				summary: n,
				start: o,
				end: s
			});
		}(e, t);
		return {
			state: "ready",
			entries: r && t4(e, r, n) < d4(e, n) ? [r] : []
		};
	}(e, t)))), () => void 0);
}
function m4(e) {
	let t = e.length > 0 && e.every(({ state: e }) => e === "failed"), n = e.some(({ state: e }) => e === "loading");
	return {
		state: t ? "failed" : n ? "loading" : "ready",
		events: e.flatMap(({ entries: e }) => e)
	};
}
// src/core/topics/tasks.ts
var h4 = {
	open: "needs_action",
	done: "completed"
};
function g4(e, t) {
	let { uid: n, summary: r, status: i, due: a } = Object(t), o = typeof r == "string" ? r.trim() : "";
	if (!(o === "" || i !== h4.open && i !== h4.done)) return {
		list: e,
		uid: typeof n == "string" && n !== "" ? n : r,
		title: o,
		...typeof a == "string" && e3(a) && { due: a },
		isDone: i === h4.done
	};
}
var _4 = (e) => /(Z|[+-]\d{2}:\d{2})$/.test(e), e3 = (e) => d2(e) || f2(_4(e) ? e : `${e}Z`), t3 = new c4({
	message: (e, t) => ({
		type: "todo/item/subscribe",
		entity_id: t
	}),
	read: (e, t) => function(e, t) {
		if (!Array.isArray(t)) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			let t = g4(e, r);
			t && !n.has(t.uid) && n.set(t.uid, t);
		}
		return [...n.values()];
	}(e, Object(t).items)
});
function n3(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? t3.watch(e, e.connection, r, (e) => n(e.map(({ state: e, entries: t }, n) => ({
		list: r[n],
		state: e,
		tasks: t
	})))) : (n(r.map((e) => ({
		list: e,
		state: "failed",
		tasks: []
	}))), () => void 0);
}
async function r3(e, t, n) {
	await e.callService("todo", "update_item", {
		entity_id: t.list,
		item: t.uid,
		status: n ? h4.done : h4.open
	});
}
var i3 = (e, t) => t.map((t) => fs(e, t.list) === void 0 ? {
	...t,
	state: "failed",
	tasks: []
} : t);
function a3(e, { due: t }) {
	if (t === void 0) return;
	let [n = "", r] = t.split("T");
	if (r === void 0) return { day: n };
	let i = _4(t) ? new Date(t) : r4(e, n, r);
	return {
		day: Y(e, i),
		time: i
	};
}
function o3(e, t) {
	let n = t.filter(({ isDone: e }) => !e);
	return [...n.flatMap((t) => {
		let n = a3(e, t);
		return n ? [{
			task: t,
			day: n.day,
			time: n.time?.getTime() ?? -1e400
		}] : [];
	}).sort((e, t) => g2(e.day, t.day) || g2(e.time, t.time)).map(({ task: e }) => e), ...n.filter(({ due: e }) => e === void 0)];
}
function s3(e, t, n) {
	let r = a3(e, t);
	if (r) return {
		day: o4(e, r.day, n),
		...r.time && { time: nc(e, r.time) },
		isOverdue: !t.isDone && (r.time ? r.time <= n : r.day < Y(e, n))
	};
}
// src/cards/subscription.ts
var c3 = class {
	constructor(e, t, n) {
		this.host = e, this.watch = t, this.idsOf = n, e.addController(this);
	}
	hostConnected() {
		this.follow();
	}
	hostUpdate() {
		this.follow();
	}
	hostDisconnected() {
		this.stop?.(), this.stop = void 0, this.key = void 0;
	}
	follow() {
		let { hass: e } = this.host, t = e && this.idsOf(e);
		if (!t) return;
		let n = t.map((t) => `${t} ${N(e.states[t])}`), r = [e.config?.time_zone, ...n].join();
		if (r === this.key && e.connection) return;
		this.key = r;
		let i = this.stop;
		this.stop = this.watch(e, t, (e) => {
			this.known = e, this.host.requestUpdate();
		}), i?.();
	}
}, 
// src/cards/today-card.ts
l3 = 3, u3 = class extends J {
	static {
		this.styles = [
			q,
			av,
			o`
      .head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: var(--fh-gap);
      }
      .count {
        margin-inline-end: 4px;
        font-size: 14px;
        white-space: nowrap;
        color: var(--fh-text-soft);
      }
      .surface {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        container-type: inline-size;
      }
      ul {
        display: grid;
        margin: 0;
        padding: 6px 16px;
        list-style: none;
      }
      li {
        --line: 1.35;
        display: grid;
        grid-template: "when name" "when label" / 92px minmax(0, 1fr);
        column-gap: 12px;
        padding: 10px 0;
        border-top: 1px solid var(--fh-line);
      }
      li:first-child,
      li[aria-hidden] {
        border-color: transparent;
      }
      /* One line each and always there, so that every row has the same height. */
      li > :is(.when, .name, .label) {
        line-height: var(--line);
        min-height: calc(var(--line) * 1em);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .when {
        /* As high as the larger name beside it, so that both stand on one line. */
        --line: 1.5;
        grid-area: when;
        font-size: 14px;
        font-weight: 600;
        color: var(--fh-text-soft);
      }
      .name {
        grid-area: name;
      }
      .label {
        grid-area: label;
      }
      li.message {
        grid-template-columns: 0 minmax(0, 1fr);
        column-gap: 0;
      }
      .message .name {
        font-weight: 400;
        color: var(--fh-text-soft);
      }
      @container (min-width: 480px) {
        ul {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          padding: 16px 0;
        }
        li,
        li.message {
          grid-template: "when" "name" "label" / minmax(0, 1fr);
          padding: 0 16px;
          border-top: 0;
          border-inline-start: 1px solid var(--fh-line);
        }
      }
    `
		];
	}
	constructor() {
		super(), this.events = new c3(this, p4, (e) => this.today(e)?.calendars), this.tasks = new c3(this, n3, (e) => {
			let t = this.today(e);
			return t && (t.calendars.length > 0 ? [] : t.lists);
		}), new G(this);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	today(e) {
		return this.config && this.discovery(e).layout.today;
	}
	watched(e) {
		let { calendars: t = [], lists: n = [] } = this.today(e) ?? {};
		return [...t, ...n];
	}
	render() {
		let { hass: e } = this, t = e && this.today(e);
		if (!t) return y;
		let n = ((e, t) => t.reduce((t, n) => t + (fs(e, n) ?? 0), 0))(e, t.lists), r = /* @__PURE__ */ new Date(), i = t.calendars.length > 0 ? this.eventRows(e, r) : this.taskRows(e, r), a = typeof i == "string", o = a ? [{ title: C(e, i) }] : i, s = C(e, "today");
		return _`<div class="head">
        <h2>${s}</h2>
        ${n > 0 ? _`<span class="count">
                ${n} ${C(e, n === 1 ? "open_task" : "open_tasks")}
              </span>` : y}
      </div>
      <div class="surface">
        <button
          class="cover"
          aria-label=${s}
          @click=${() => fr(this, dr.today)}
        ></button>
        <ul role="list" lang=${S(e)}>
          ${Array.from({ length: l3 }, (e, t) => {
			let { when: n, title: r, detail: i } = o[t] ?? {};
			return _`<li
              class=${a ? "message" : ""}
              aria-hidden=${o[t] ? y : "true"}
            >
              <span class="when">${n}</span>
              <span class="name">${r}</span>
              <span class="label">${i}</span>
            </li>`;
		})}
        </ul>
      </div>`;
	}
	eventRows(e, t) {
		let { state: n, events: r } = this.events.known ?? {
			state: "loading",
			events: []
		}, i = function(e, t, n) {
			let r = m2(e, t, n), i = r.map((t) => ({
				event: t,
				day: t4(e, t, n),
				rank: h2(e, t) ? 2 : Number(t.isAllDay)
			})).sort((e, t) => g2(e.day, t.day) || e.rank - t.rank).slice(0, 3).map(({ event: e }) => e);
			return r.filter((e) => i.includes(e));
		}(e, r, t);
		return i.length > 0 ? i.map((n) => ({
			title: n.title,
			...function(e, t, n) {
				let r = t4(e, t, n), i = z(e.states[t.calendar], t.calendar), a = a4(e, t, n), o = new Date(t.start);
				return r === Y(e, n) ? {
					when: a,
					detail: !t.isAllDay && o > n ? function(e, t, n) {
						let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / t2)), i = r < 60 ? `${r} min` : `${Math.round(r / 60)} h`;
						return `${C(e, "in_time")} ${i}`;
					}(e, o, n) : i
				} : {
					when: o4(e, r, n),
					detail: t.isAllDay ? i : a
				};
			}(e, n, t)
		})) : n === "loading" ? "loading" : n === "failed" ? "calendar_unreadable" : "nothing_planned";
	}
	taskRows(e, t) {
		let n = i3(e, this.tasks.known ?? []), r = o3(e, n.flatMap(({ tasks: e }) => e)).slice(0, l3);
		return r.length > 0 ? r.map((n) => function(e, t, n) {
			let r = s3(e, t, n), i = z(e.states[t.list], t.list);
			return {
				when: r?.isOverdue ? C(e, "overdue") : r?.day ?? C(e, "no_date"),
				title: t.title,
				detail: r?.time ? `${r.time} · ${i}` : i
			};
		}(e, n, t)) : n.some(({ state: e }) => e === "loading") ? "loading" : n.some(({ state: e }) => e === "failed") ? "tasks_unreadable" : "no_open_tasks";
	}
}, 
// src/popup/controls/ask-controller.ts
d3 = 5e3, f3 = o`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`, p3 = o`
  ${f3}
  /* Both labels lie on each other, so that the button has the same size with either. */
  .asks {
    display: grid;
    place-items: center;
    padding: 0 12px;
  }
  .asks > span,
  .asks::after {
    grid-area: 1 / 1;
  }
  .asks::after {
    content: attr(data-other);
    visibility: hidden;
  }
  .ask {
    color: var(--fh-on-warning);
    background: var(--fh-warning);
  }
`, m3 = class {
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostDisconnected() {
		this.stop();
	}
	stop() {
		clearTimeout(this.timer), this.asking !== void 0 && (this.asking = void 0, this.host.requestUpdate());
	}
	button(e, t, n, { key: r, name: i, isDisabled: a = !1 } = {}) {
		let o = r ?? "", s = this.asking === o && n !== void 0, c = (e) => i ? `${e}: ${i}` : e;
		return _`<button
        class="asks ${s ? "ask" : ""}"
        data-other=${s ? e : n ?? ""}
        aria-label=${i ? c(s ? n : e) : y}
        ?disabled=${a}
        @click=${() => {
			if (n !== void 0 && !s) return this.ask(o);
			this.stop(), t();
		}}
      >
        <span>${s ? n : e}</span>
      </button>
      <span class="said" role="status">${s ? c(n) : ""}</span>`;
	}
	ask(e) {
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stop(), d3), this.host.requestUpdate();
	}
}, 
// src/cards/steady-tasks.ts
h3 = 5, g3 = 6e4, _3 = class {
	constructor(e, t) {
		this.save = e, this.changed = t, this.shown = [], this.reported = [], this.choices = /* @__PURE__ */ new Map();
	}
	update(e, t) {
		this.reported = t;
		let n = new Map(t.map((e) => [e.uid, e])), r = this.shown.map((e) => n.get(e.uid) ?? {
			...e,
			isDone: !0
		}), i = new Set(r.map(({ uid: e }) => e)), a = o3(e, t).filter(({ uid: e }) => !i.has(e)), o = a.slice(0, Math.max(0, h3 - r.length));
		return this.shown = [...r, ...o], {
			lines: this.shown.map((e) => this.withChoice(e)),
			more: a.length - o.length
		};
	}
	withChoice(e) {
		let t = this.choices.get(e.uid);
		return t && !t.isRunning && this.settle(e, t), {
			...e,
			isDone: t?.wanted ?? e.isDone,
			hasFailed: t?.failed !== void 0
		};
	}
	settle(e, t) {
		if (t.wanted !== void 0) {
			let n = e.isDone === t.wanted, r = this.reported !== t.before, i = Date.now() >= t.until;
			if (Number(n) + Number(r) + Number(i) < 2) return;
			t.wanted = void 0;
		}
		t.failed === e.isDone && (t.failed = void 0), t.failed === void 0 && this.choices.delete(e.uid);
	}
	async toggle(e) {
		let t = this.choices.get(e.uid) ?? {
			isRunning: !1,
			until: 0
		};
		this.choices.set(e.uid, t);
		let n = t.wanted;
		if (t.wanted = !(t.wanted ?? e.isDone), t.failed = void 0, this.changed(), !t.isRunning) {
			for (t.isRunning = !0; t.wanted !== n;) {
				let r = t.wanted, i = this.reported;
				try {
					await this.save(e, r), n = r, t.before = i;
				} catch {
					t.wanted === r && (t.failed = r), t.wanted = n;
					break;
				}
			}
			t.isRunning = !1, t.until = Date.now() + g3, this.changed();
		}
	}
}, 
// src/cards/today-page-card.ts
e6 = {
	loading: "loading",
	ready: "nothing_planned",
	failed: "calendar_unreadable"
}, t6 = class extends J {
	static {
		this.styles = [
			q,
			av,
			cv,
			f3,
			o`
      .columns {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
        gap: var(--fh-gap);
      }
      .event {
        grid-template-columns: 76px minmax(0, 1fr);
      }
      .event .when {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        font-weight: 600;
        color: var(--fh-text-soft);
      }
      .fixed {
        grid-template-columns: minmax(0, 1fr);
      }
      .done .name {
        text-decoration: line-through;
        color: var(--fh-text-soft);
      }
      .more {
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	constructor() {
		super(), this.events = new c3(this, p4, (e) => this.today(e)?.calendars), this.tasks = new c3(this, n3, (e) => this.today(e)?.lists), this.steady = /* @__PURE__ */ new Map(), new G(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.steady = /* @__PURE__ */ new Map(), this.requestUpdate();
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	today(e) {
		return this.config && this.discovery(e).layout.today;
	}
	watched(e) {
		let { calendars: t = [], lists: n = [] } = this.today(e) ?? {};
		return [...t, ...n];
	}
	render() {
		let { hass: e } = this, t = e && this.today(e);
		if (!t) return y;
		let n = /* @__PURE__ */ new Date(), r = i3(e, this.tasks.known ?? []).map((t) => this.listView(e, t)), i = r.flatMap(({ lines: e }) => e.filter(({ hasFailed: e }) => e));
		return _`<div class="columns" style=${ug(D(this.dashboard), O(e))}>
        ${t.calendars.length > 0 ? _`<div class="page">${this.days(e, n)}</div>` : y}
        ${r.length > 0 ? _`<div class="page">
                ${x(r, ({ list: e }) => e, (t) => this.list(e, t, n))}
              </div>` : y}
      </div>
      <span class="said" role="status">
        ${i.map(({ title: t }) => `${t}: ${C(e, "save_failed")}`).join(", ")}
      </span>`;
	}
	days(e, t) {
		let { state: n, events: r } = this.events.known ?? {
			state: "loading",
			events: []
		}, i = function(e, t, n) {
			let r = n4(Y(e, n), r2);
			return _2(m2(e, t, n), (t) => t4(e, t, n)).map((t) => ({
				day: t4(e, t[0], n),
				events: t.slice(0, i2),
				more: Math.max(0, t.length - i2)
			})).filter(({ day: e }) => e < r);
		}(e, r, t);
		return i.length === 0 ? _`${ov(C(e, "next_days"))} ${this.empty(e, e6[n])}` : i.map(({ day: n, events: r, more: i }) => _`${ov(o4(e, n, t))}
          <ul class="surface" role="list" lang=${S(e)}>
            ${r.map((n) => this.event(e, n, t))} ${this.more(e, i)}
          </ul>`);
	}
	event(e, t, n) {
		return _`<li>
      <div class="line event">
        <span class="when">${a4(e, t, n)}</span>
        <span>
          <span class="name">${t.title}</span>
          <span class="label">${z(e.states[t.calendar], t.calendar)}</span>
        </span>
      </div>
    </li>`;
	}
	listView(e, { list: t, state: n, tasks: r }) {
		if (n !== "ready") return {
			list: t,
			message: n === "loading" ? "loading" : "list_unreadable",
			lines: [],
			more: 0
		};
		let { lines: i, more: a } = this.steadyOf(t).update(e, r);
		return {
			list: t,
			message: i.length === 0 ? "no_open_tasks" : void 0,
			lines: i,
			more: a
		};
	}
	steadyOf(e) {
		let t = this.steady.get(e);
		if (t) return t;
		let n = new _3((e, t) => r3(this.hass, e, t), () => this.requestUpdate());
		return this.steady.set(e, n), n;
	}
	list(e, t, n) {
		let { list: r, message: i, lines: a, more: o } = t, s = e.states[r], c = s !== void 0 && W(s, tp.UPDATE);
		return _`${ov(z(s, r))}
    ${i ? this.empty(e, i) : _`<ul class="surface" role="list" lang=${S(e)}>
            ${x(a, ({ uid: e }) => e, (t) => _`<li>${this.task(e, t, c, n)}</li>`)}
            ${this.more(e, o)}
          </ul>`}`;
	}
	task(e, t, n, r) {
		let { title: i, isDone: a, hasFailed: o } = t, s = _`<span>
      <span class="name">${i}</span>
      <span class="label">${o ? C(e, "save_failed") : function(e, t, n) {
			let r = s3(e, t, n);
			return r ? [
				r.isOverdue && C(e, "overdue"),
				r.day,
				r.time
			].filter(Boolean).join(" · ") : "";
		}(e, t, r)}</span>
    </span>`, c = `${a ? "done" : ""} ${o ? "warning" : ""}`;
		return n ? _`<button
      class="line ${c}"
      role="checkbox"
      aria-checked=${a}
      @click=${() => void this.steadyOf(t.list).toggle(t)}
    >
      <span class="icon">
        <ha-icon
          .icon=${a ? "mdi:check-circle-outline" : "mdi:checkbox-blank-circle-outline"}
        ></ha-icon>
      </span>
      ${s}
    </button>` : _`<div class="line fixed ${c}">${s}</div>`;
	}
	more(e, t) {
		return t === 0 ? y : _`<li class="more">${C(e, "and_more").replace("{count}", String(t))}</li>`;
	}
	empty(e, t) {
		return _`<div class="surface empty">${C(e, t)}</div>`;
	}
}, 
// src/cards/topic-card.ts
n6 = class extends J {
	static {
		this.styles = [q, o`
      .surface {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        padding: 16px;
      }
      .surface.quiet {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
      }
      /* One line each, so that the tile keeps its height whatever it says. */
      .name,
      .figure {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .figure {
        margin: 2px 0;
        font-size: 24px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
      }
      .label {
        min-height: 1.35em;
      }
      .warning .icon,
      .warning .figure {
        color: var(--fh-warning-text);
      }
    `];
	}
	constructor() {
		super(), new G(this);
	}
	setConfig(e) {
		if (!Object.hasOwn(l0, e.topic ?? "")) throw Error("Full House: a topic is required");
		super.setConfig(e);
	}
	tile(e) {
		let t = this.config?.topic;
		if (!t) return;
		let { layout: n, items: r } = this.discovery(e), i = n.tiles.find((e) => e.topic === t);
		if (i) return i;
		let a = t === "security" ? [] : r.household, o = t === "household" ? [] : r.security;
		return a.length + o.length > 0 ? {
			topic: t,
			household: a,
			security: o
		} : void 0;
	}
	watched(e) {
		let t = this.tile(e);
		return t ? [..._0(e, t.household), ..._0(e, t.security)] : [];
	}
	render() {
		let { hass: e } = this, t = e && this.tile(e);
		if (!t) return y;
		let { name: n, icon: r } = l0[t.topic], { figure: i, line: a, isWarning: o, isQuiet: s } = u0(e, this.dashboard, t, /* @__PURE__ */ new Date());
		return _`<div
      class="surface ${s ? "quiet" : ""} ${o ? "warning" : ""}"
      style=${ug(D(this.dashboard), O(e))}
    >
      <span class="icon"><ha-icon .icon=${r}></ha-icon></span>
      <button class="cover" @click=${() => fr(this, dr[t.topic])}>
        <span class="name">${C(e, n)}</span>
        <span class="figure">${i}</span>
        <span class="label">${a}</span>
      </button>
    </div>`;
	}
}, 
// src/components/dial.ts
r6 = 130, i6 = 135, a6 = 270, o6 = 54, s6 = (e, t) => {
	let n = (e + i6) * Math.PI / 180, r = (e) => (r6 + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, c6 = `M${s6(0, 96)}A96 96 0 1 1 ${s6(a6, 96)}`, l6 = `M${s6(0, 96)}h0.01`, u6 = Array.from({ length: 55 }, (e, t) => {
	let n = t / o6 * a6;
	return `M${s6(n, 112)}L${s6(n, t % 9 == 0 ? 124 : 118)}`;
}), d6 = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, f6 = class extends b {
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
      transform-origin: ${r6}px ${r6}px;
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
		super(), this.pending = new hg(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
		return _`<svg viewBox="0 0 260 226" class=${this.dragged === void 0 ? "" : "dragging"}>
        <g class="ticks">
          ${u6.map((e, n) => dt`<path class=${!this.disabled && n / o6 <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${c6} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${c6} />
        <g class="knob" style="transform:rotate(${t * a6}deg)">
          <path d=${l6} />
          <path d=${l6} />
        </g>
        <path
          class="touch"
          d=${c6}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - r6 * n, i = e.clientY - t.top - r6 * n, a = (Math.atan2(i, r) * 180 / Math.PI - i6 + 720) % 360, o = a > 315 ? 0 : Math.min(a6, a);
		return this.toStep(this.min + o / a6 * (this.max - this.min));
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
		let t = d6[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, 
// src/components/slider.ts
p6 = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, m6 = 6, h6 = class extends b {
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
		super(), this.pending = new hg(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return _`<div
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < m6 || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = p6[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
}, 
// src/popup/embedded-card.ts
g6 = class extends b {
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
      ${a(i_)}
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
		e.has("config") && !_6(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? _`${this.card}` : _`<div class="failed">
        ${this.hass ? C(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !_6(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function _6(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
// src/popup/back-button.ts
var eb = "fhPopup", tb = 300, nb = (e) => typeof e == "object" && !!e && eb in e, rb = Promise.resolve(), ib = 0, ab = class {
	constructor(e) {
		this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
			nb(e.state) || this.onBack();
		};
	}
	async enter() {
		this.isEntered = !0, ib += 1, await rb, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
	}
	leave() {
		return !this.isEntered || (this.isEntered = !1, --ib, window.removeEventListener("popstate", this.onPopState), !nb(window.history.state)) || (rb = new Promise((e) => {
			let t = () => {
				window.removeEventListener("popstate", t), clearTimeout(n), e();
			}, n = setTimeout(t, tb);
			window.addEventListener("popstate", t);
		}), window.history.back()), rb;
	}
	mark() {
		this.isEntered && !nb(window.history.state) && window.history.pushState({ [eb]: !0 }, "");
	}
}, 
// src/popup/controls/base-controls.ts
X = o`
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
`, Z = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = X;
	}
	isUsable(e) {
		return !N(e);
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || !this.isUsable(t) ? [] : this.controls(e, t).filter((e) => e !== y);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? y : _`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(M(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return _`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e, t = !1) {
		return e.length === 0 ? y : _`<div class="buttons ${t ? "with-text" : ""}">
      ${e.map(({ icon: e, label: n, action: r, on: i, disabled: a }) => _`<button
            class=${i ? "on" : ""}
            aria-label=${n}
            title=${n}
            aria-pressed=${i === void 0 ? y : i}
            ?disabled=${a ?? !1}
            @click=${r}
          >
            <ha-icon .icon=${e}></ha-icon
            >${t ? _`<span>${n.replaceAll("/", "/​")}</span>` : y}
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i, a = !1) {
		if (!Array.isArray(t) || t.length < 2) return y;
		let o = t.map(String), s = o.includes(String(n));
		return this.row(e, "", _`<select
        aria-label=${e}
        ?disabled=${a}
        @change=${(e) => i(e.target.value)}
      >
        ${s ? y : _`<option value="" disabled selected>–</option>`}
        ${o.map((e) => _`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
}, 
// src/popup/controls/appliance-controls.ts
ob = class extends Z {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			X,
			_h,
			o`
      .time {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }
      .figure {
        min-width: 0;
        font-size: 30px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        overflow-wrap: anywhere;
      }
      .time .value {
        flex: none;
        font-size: 14px;
      }
      .row .value {
        text-align: end;
      }
      .actions,
      .actions button {
        min-height: 56px;
      }
      .maintenance .caption {
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
      .maintenance .tasks {
        font-size: 14px;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
    `
		];
	}
	constructor() {
		super(), new G(this);
	}
	isUsable() {
		return !0;
	}
	controls(e) {
		let t = fh(e, this.dashboard ?? lh), n = sm(t, this.entity);
		if (!n?.program) return [];
		let r = n.program, i = th(e, n, /* @__PURE__ */ new Date()), a = r.remaining !== void 0 || r.end !== void 0, o = rh(e, n);
		return [
			this.time(e, i),
			r.progress ? eg(i.name, i.progress) : y,
			r.program ? this.line(C(e, "program"), i.program) : y,
			r.phase && a ? this.line(C(e, "phase"), i.phase) : y,
			a ? this.line(w(C(e, "done_at")), i.doneAt) : y,
			r.pause || r.resume || r.unload ? _`<div class="actions">
            ${this.buttons(this.actions(e, r, i.state), !0)}
          </div>` : y,
			o ? this.due(C(e, "maintenance_due"), o) : y,
			...s1(e, cm(t, n.thing)).map((e) => this.due(e))
		];
	}
	line(e, t = "–") {
		return this.row(e, t, y);
	}
	time(e, { state: t, figure: n }) {
		let r = t === "unreachable" ? n : C(e, `program_${t}`);
		return _`<div class="time">
      <span class="figure">${n}</span>
      ${r === n ? y : _`<span class="value">${r}</span>`}
    </div>`;
	}
	actions(e, { pause: t, resume: n, unload: r }, i) {
		let a = (t, n, r) => t && !N(e.states[t]) ? [{
			icon: n,
			label: C(e, r),
			action: () => void e.callService("button", "press", { entity_id: t })
		}] : [];
		return [
			...i === "running" ? a(t, "mdi:pause", "pause") : [],
			...i === "paused" ? a(n, "mdi:play", "resume") : [],
			...a(r, "mdi:check", "unloaded")
		];
	}
	due(e, t = []) {
		return _`<div class="row maintenance">
      <div class="caption">${e}</div>
      ${t.length > 0 ? _`<div class="tasks">${t.join(" · ")}</div>` : y}
    </div>`;
	}
}, 
// src/popup/controls/climate-controls.ts
sb = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, cb = class extends Z {
	constructor(...e) {
		super(...e), this.pending = new hg(this);
	}
	static {
		this.styles = [X, o`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${C(e, "now")} ${R(e, r)}` : "", a = W(t, V.RANGE) && (typeof n.target_temp_low == "number" || !W(t, V.TARGET)), o = a ? [this.target(e, t, "target_temp_low", C(e, "heat_to"), i), this.target(e, t, "target_temp_high", C(e, "cool_to"), "")] : [this.target(e, t, "temperature", C(e, "target_temperature"), i)], s = typeof n.temperature == "number" || W(t, V.TARGET | V.RANGE), c = _`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [_`<div class="targets">
              ${a ? _`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			W(t, V.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : y,
			W(t, V.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : y,
			W(t, V.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : y
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !W(t, n === "temperature" ? V.TARGET : V.RANGE)) return i ? this.row(i, "", y) : y;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, op(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => _`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? _`<div class="dial-row">
        ${l("mdi:minus", C(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${ap(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => R(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", C(e, "increase"), 1)}
      </div>` : this.row(r, i, _`<div class="buttons">
        ${l("mdi:minus", C(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? R(e, this.pending.value(n, a)) : "–"}</output
        >
        ${l("mdi:plus", C(e, "increase"), 1)}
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
		return !Array.isArray(n) || n.length < 2 ? y : this.buttons(n.map(String).map((n) => ({
			icon: sb[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(C(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
}, 
// src/popup/controls/cover-controls.ts
lb = [
	"curtain",
	"door",
	"gate"
], ub = class extends Z {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = lb.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			W(t, ep.POSITION) && typeof n == "number" ? this.slider(C(e, "position"), n, "set_cover_position", "position") : y,
			this.buttons([
				...W(t, ep.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: C(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...W(t, ep.STOP) ? [{
					icon: "mdi:stop",
					label: C(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...W(t, ep.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: C(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			W(t, ep.TILT_POSITION) && typeof r == "number" ? this.slider(C(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : y
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, _`<fh-slider
        label=${e}
        unit=" %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
}, 
// src/popup/controls/fan-controls.ts
db = class extends Z {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [W(t, np.SPEED) ? this.row(C(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", _`<fh-slider
              label=${C(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : y, W(t, np.PRESET) ? this.choice(C(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : y];
	}
}, 
// src/popup/controls/light-controls.ts
fb = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], pb = [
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
], mb = class extends Z {
	static {
		this.styles = [X, o`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = _s(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = fb.includes(String(r.color_mode));
		return [
			ec(t) ? this.row(C(e, "brightness"), n ? `${a} %` : "–", _`<fh-slider
              label=${C(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : y,
			i.includes("color_temp") ? this.row(C(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", _`<fh-slider
              kind="temperature"
              label=${C(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : y,
			i.some((e) => fb.includes(String(e))) ? this.row(C(e, "color"), n && d ? `${Math.round(u)}°` : "–", _`<fh-slider
                kind="hue"
                label=${C(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${pb.map(({ key: t, shown: n, hs: r }) => _`<button
                      class="color"
                      aria-label=${C(e, t)}
                      title=${C(e, t)}
                      style="background:${n}"
                      @click=${() => this.call("turn_on", { hs_color: r })}
                    ></button>`)}
              </div>`) : y
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
}, 
// src/popup/controls/lock-controls.ts
hb = ["locked", "locking"], gb = class extends Z {
	constructor(...e) {
		super(...e), this.question = new m3(this);
	}
	static {
		this.styles = [
			X,
			p3,
			o`
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	controls(e, t) {
		return t.attributes.code_format ? [_`<div class="note">${C(e, "lock_needs_code")}</div>`] : [hb.includes(t.state) ? this.question.button(C(e, "unlock"), () => this.call("unlock"), C(e, "unlock_confirm")) : this.question.button(C(e, "lock"), () => this.call("lock"))];
	}
}, 
// src/popup/controls/media-controls.ts
_b = (e) => ["off", "standby"].includes(e.state), e8 = class extends Z {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [X, o`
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
			W(t, H.SOURCE) ? this.choice(C(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), _b(t)) : y
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return _`<div class="now">
      ${typeof a == "string" && a !== this.broken ? _`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : _`<span class="picture"><ha-icon .icon=${I(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? _`<div class="artist">${o}</div>` : y}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = _b(t), i = [];
		return W(t, H.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: C(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), W(t, H.PAUSE | H.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: C(e, n ? "pause" : "play"),
			disabled: r || !W(t, n ? H.PAUSE : H.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), W(t, H.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: C(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = _b(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = W(t, H.MUTE) ? _`<button
          class=${o ? "on" : ""}
          aria-label=${C(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : y;
		if (W(t, H.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(C(e, "volume"), o ? C(e, "muted") : typeof n == "number" ? `${t} %` : "–", _`<div class="volume">
          <fh-slider
            label=${C(e, "volume")}
            unit=" %"
            .disabled=${r || typeof n != "number"}
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${s}
        </div>`);
		}
		return W(t, H.VOLUME_STEP) ? this.row(C(e, "volume"), o ? C(e, "muted") : "", _`<div class="buttons">
        <button
          ?disabled=${r}
          aria-label=${C(e, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${r}
          aria-label=${C(e, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${s}
      </div>`) : s;
	}
}, 
// src/popup/controls/socket-controls.ts
t8 = class extends Z {
	constructor(...e) {
		super(...e), this.question = new m3(this);
	}
	static {
		this.styles = [X, p3];
	}
	willUpdate() {
		let e = this.hass?.states[this.entity];
		e && ip(e) || this.question.stop();
	}
	controls(e, t) {
		return [ip(t) ? this.question.button(C(e, "turn_off"), () => this.call("turn_off"), C(e, "turn_off_confirm")) : this.question.button(C(e, "turn_on"), () => this.call("turn_on"))];
	}
};
// src/core/device-preset.ts
function n8(e, t, n) {
	switch (M(t)) {
		case "vacuum": {
			let r = ul(e, t, n);
			return r && {
				...r,
				controls: _l(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = mc(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
// src/popup/controls/upkeep-controls.ts
var r8 = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: oc(e, t.sensor)
}));
function i8(e, { sensor: t, value: n, isPercent: r, isUsed: i }) {
	let a = L(e, e.states[t]);
	return i ? r ? `${tc(e, n)} ${C(e, "part_left")}` : `${a} ${C(e, "part_used")}` : a;
}
var a8 = class extends Z {
	constructor(...e) {
		super(...e), this.atOpening = [], this.question = new m3(this);
	}
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			X,
			p3,
			o`
      .part {
        /* Holds what only a screen reader finds, else it would lie outside of the list that scrolls. */
        position: relative;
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
        color: var(--fh-warning);
      }
      .due .level span {
        background: var(--fh-warning);
      }
      .part button {
        /* The same for every part, whatever the language. */
        min-width: 128px;
        padding: 0 8px;
      }
    `
		];
	}
	willUpdate(e) {
		e.has("entity") && (this.atOpening = []);
	}
	controls(e) {
		let t = n8(e, this.entity, this.dashboard?.hide);
		if (!t) return [];
		let n = cc(e, t, A(this.dashboard?.topics?.used));
		if (this.atOpening.length === 0) {
			let r = t.keepsUnknownParts ? r8(e, t, n) : [];
			this.atOpening = [...n, ...r];
		}
		return this.atOpening.map((t) => this.level(e, t, n.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = _c(e, t);
		return _`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? i8(e, i) : "–"}</span>
        </div>
        ${r ? _`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, i?.value ?? 0))}%"></span>
              </div>` : y}
      </div>
      ${n ? this.question.button(C(e, "part_replaced"), () => void e.callService("button", "press", { entity_id: n }), C(e, "part_replaced_confirm"), {
			key: n,
			name: a,
			isDisabled: e.states[n]?.state === "unavailable"
		}) : y}
    </div>`;
	}
}, 
// src/core/vacuum-rooms.ts
o8 = 3e3;
async function s8(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), o8);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
// src/popup/controls/index.ts
var c8 = {
	"fh-light-controls": mb,
	"fh-climate-controls": cb,
	"fh-cover-controls": ub,
	"fh-media-controls": e8,
	"fh-vacuum-controls": class extends Z {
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
			this.styles = [X, o`
      .alert {
        min-height: 44px;
        padding: 10px 14px;
        font-weight: 600;
        text-align: start;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: color-mix(in srgb, var(--fh-warning) 14%, var(--fh-surface-solid));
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
			let t = this.hass?.states[this.entity], n = !!t && !N(t) && W(t, U.CLEAN_AREA);
			this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
		}
		async loadAreas(e, t) {
			let n = await s8(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
			t === this.entity && (this.areas = n);
		}
		controls(e, t) {
			let n = ul(e, this.entity, this.dashboard?.hide), r = function(e, t) {
				let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && j(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
				return Number.isFinite(o) ? Math.round(o) : void 0;
			}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : y], a = W(t, U.CLEAN_AREA);
			return a && this.areas === void 0 ? i : [
				...i,
				a ? this.rooms(e) : y,
				this.settings(e, t, n),
				n ? this.station(e, n) : y,
				r === void 0 ? y : this.row(C(e, "battery"), `${r} %`, y)
			];
		}
		mainButtons(e, t) {
			let n = ["cleaning", "returning"].includes(t.state), r = n && W(t, U.PAUSE), i = [];
			return r ? i.push({
				icon: "mdi:pause",
				label: C(e, "pause"),
				action: () => this.call("pause")
			}) : W(t, U.START) && i.push({
				icon: "mdi:play",
				label: C(e, "start"),
				disabled: t.state === "cleaning",
				action: () => this.call("start")
			}), W(t, U.STOP) && i.push({
				icon: "mdi:stop",
				label: C(e, "stop"),
				disabled: !n && t.state !== "paused",
				action: () => this.call("stop")
			}), W(t, U.RETURN) && i.push({
				icon: "mdi:home-import-outline",
				label: C(e, "return_home"),
				disabled: ["docked", "returning"].includes(t.state),
				action: () => this.call("return_to_base")
			}), W(t, U.LOCATE) && i.push({
				icon: "mdi:map-marker-outline",
				label: C(e, "locate"),
				action: () => this.call("locate")
			}), i;
		}
		alert(e, t, n) {
			let r = n.alerts.filter((t) => pl(e, t)), i = r.some((t) => ml(e, t)), a = [...t.state === "error" && !i ? [gl(e, t)] : [], ...r.map((t) => hl(e, t))].join(" · "), { alertHeight: o } = this;
			return _`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : y}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || C(e, "all_good")}
      </button>
    </div>`;
		}
		async toggleAlert(e) {
			let t = e.currentTarget;
			this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
		}
		rooms(e) {
			if (this.areas === void 0 || this.areas === "failed") return y;
			if (this.areas.length === 0) return e.user?.is_admin ? _`<div class="note">${C(e, "rooms_not_assigned")}</div>` : y;
			let t = this.areas.map((t) => ({
				id: t,
				name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
			})).sort((t, n) => t.name.localeCompare(n.name, S(e)));
			return this.row(C(e, "rooms_to_clean"), "", _`<div class="rooms">
          ${t.map(({ id: e, name: t }) => {
				let n = this.chosen.includes(e);
				return _`<button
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
          ${C(e, "clean_rooms")}
        </button>`);
		}
		settings(e, t, n) {
			let r = [W(t, U.SPEED) ? this.choice(C(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : y, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== y);
			return r.length === 0 ? y : _`<div class="settings">${r}</div>`;
		}
		setting(e, t) {
			let n = e.states[t], r = _c(e, t);
			return n.state === "unavailable" ? this.row(r, "", _`<select aria-label=${r} disabled>
          <option>–</option>
        </select>`) : this.choice(r, n.attributes.options, n.state, (t) => e.formatEntityState?.(n, t) ?? t, (n) => void e.callService("select", "select_option", {
				entity_id: t,
				option: n
			}));
		}
		station(e, t) {
			return this.buttons(t.actions.map(({ entity: t, label: n, icon: r }) => ({
				icon: r,
				label: C(e, n),
				disabled: e.states[t]?.state === "unavailable",
				action: () => void e.callService("button", "press", { entity_id: t })
			})), !0);
		}
	},
	"fh-upkeep-controls": a8,
	"fh-fan-controls": db,
	"fh-lock-controls": gb,
	"fh-appliance-controls": ob,
	"fh-socket-controls": t8
}, l8 = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), u8 = (e, t, n) => sm(fh(e, n), t) !== void 0, d8 = (e, t, n) => fh(e, n).sockets.has(t), f8 = d8, p8 = (e, t, n, r) => f8(e, t, n) && !r.includes("controls") ? ["controls", ...r] : r, 
// node_modules/lit-html/directives/keyed.js
m8 = fn(class extends pn {
	constructor() {
		super(...arguments), this.key = y;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (nr(e), this.key = t), n;
	}
}), 
// src/popup/editor/editor-styles.ts
h8 = o`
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
`, g8 = o`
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
_8 = 5e3, ex;
function tx() {
	return ex ??= nx().then((e) => (e.cardEditor || (ex = void 0), e));
}
async function nx() {
	try {
		await Promise.race([rx(), ix()]);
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
async function rx() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var ix = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), _8)), 
// src/popup/editor/cards-editor.ts
ax = {
	config: { views: [] },
	editMode: !0
}, ox = { views: [] }, sx = class extends b {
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
		this.styles = [h8, o`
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
		super.connectedCallback(), tx().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return y;
		if (!t) return _`<p class="note">${C(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return _`${this.cards.length > 0 ? this.list(e) : y}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? _`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${C(e, "add_another_card")}
            </button>` : this.isInvalid ? _`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${C(e, "discard")}
            </button>` : y}`;
	}
	list(e) {
		return this.cards.map((t, n) => _`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? _`<button
                  class="icon"
                  aria-label="${C(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : y}
          <button
            class="icon"
            aria-label="${C(e, "remove")}: ${t.type}"
            ?disabled=${this.isInvalid && n !== this.selected}
            @click=${() => this.removeCard(n)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`);
	}
	picker(e, t) {
		return t.picker ? _`<hui-card-picker
      .hass=${e}
      .lovelace=${ox}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? _`<hui-card-element-editor
        .hass=${e}
        .lovelace=${ax}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			cx(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${C(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? _`${m8(this.revision, _`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && cx(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : _`<p class="note">${C(e, "no_card_editor")}</p>`;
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
}, cx = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "", 
// src/core/dashboard-store.ts
lx = "custom:full-house", ux = class extends Error {
	constructor(e, t) {
		super(t), this.reason = e;
	}
}, dx = 15e3;
async function fx(e, t) {
	let n, r = new Promise((t, r) => {
		n = setTimeout(() => r(new ux("other", C(e, "no_answer"))), dx);
	});
	try {
		return await Promise.race([t, r]);
	} finally {
		clearTimeout(n);
	}
}
function px(e) {
	if (e instanceof ux) return e;
	let t = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return new ux(/not supported/i.test(t) ? "yaml" : "other", t);
}
async function mx(e, t, n) {
	try {
		if (!e.callWS) throw new ux("other", C(e, "no_connection"));
		let r = await fx(e, e.callWS({
			type: "lovelace/config",
			url_path: t
		}));
		if (r.strategy?.type !== lx) throw new ux("other", C(e, "not_our_dashboard"));
		let i = { ...r.strategy }, a = n(i.popups);
		return a ? i.popups = a : delete i.popups, po(i, e), await fx(e, e.callWS({
			type: "lovelace/config/save",
			url_path: t,
			config: {
				...r,
				strategy: i
			}
		})), i;
	} catch (e) {
		throw px(e);
	}
}
function hx(e, t, n) {
	return so(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
var gx = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function _x(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var e5 = (e) => e?.sections !== void 0 || e?.add !== void 0;
function t5(e, t, n, r, i, a = (e) => e) {
	let o = M(t), s = (e) => n5(a(e), i), c = a5(s(r), s(hx(t, e, n))), l = c ? {} : { sections: r }, u = { ...e?.entities }, d = { ...e?.domains };
	if (u[t] = r5(u[t]), n === "domains") {
		d[o] = {
			...r5(d[o]),
			...l
		};
		for (let [t, n] of Object.entries(u)) {
			if (M(t) !== o || !e5(n)) continue;
			let r = so(t, e).sections;
			a5(r, so(t, {
				domains: d,
				entities: u
			}).sections) || (u[t] = {
				...r5(n),
				sections: r
			});
		}
	} else {
		let e = !c && (d[o]?.add?.length ?? 0) > 0;
		u[t] = {
			...u[t],
			...l,
			...e && { add: [] }
		};
	}
	return i5({
		domains: i5(d),
		entities: i5(u)
	});
}
var n5 = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function r5(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function i5(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var a5 = (e, t) => JSON.stringify(e) === JSON.stringify(t), 
// src/core/yaml.ts
o5 = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, s5 = /^(true|false|null|yes|no|on|off|y|n)$/i;
function c5(e) {
	return typeof e == "string" ? o5.test(e) && !s5.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
var l5 = (e) => Object.keys(e).length === 0;
function u5(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${c5(e)}`;
	if (l5(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${u5(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !l5(r) ? `${t}${c5(e)}:
${u5(r, n)}` : `${t}${c5(e)}: ${u5(r)}`).join("\n");
}
// src/popup/editor/section-editor.ts
var d5 = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], f5 = class extends b {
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
		this.styles = [h8, o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), tx().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? y : _`<label>
        ${C(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return _`<label>
        ${C(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return _`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return _`<p class="note">${C(e, "loading")}</p>`;
		let n = t.entities.map(k);
		return this.hasForm ? _`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${d5}
        .computeLabel=${(t) => C(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : _`<label>
      ${C(e, "entities_by_line")}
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
p5 = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = m5(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = m5(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function m5(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
// src/popup/editor/popup-editor.ts
var h5 = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, g5 = [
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
], _5 = class extends b {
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
			h8,
			g8,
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
		super(), this.sort = new p5(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.complete = (e) => {
			let { hass: t, entity: n, dashboard: r } = this;
			return t ? p8(t, n, r, e) : e;
		}, this.urlPath = null, this.scope = "entities", this.items = [], this.isDirty = !1, this.isAsking = !1, this.isSaving = !1, this.message = "", this.yaml = "", this.announcement = "";
	}
	disconnectedCallback() {
		super.disconnectedCallback(), window.removeEventListener("beforeunload", this.onUnload);
	}
	willUpdate(e) {
		e.has("entity") && this.load(), e.has("isDirty") && (this.isDirty ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload)), e.has("isSaving") && (this.inert = this.isSaving);
	}
	render() {
		let { hass: e } = this;
		return e ? _`${this.scopes(e)}
      <ul data-list="sections" @keydown=${this.sort.onKey}>
        ${x(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${g5.map(({ section: t, icon: n }) => _`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${C(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${C(e, "reset")}
      </button>
      ${this.footer(e)}` : y;
	}
	scopes(e) {
		let t = M(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => _`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && M(t) === M(e) && e5(n)).length;
		}(this.entity, this.dashboard.popups);
		return _`<fieldset>
      <legend>${C(e, "applies_to")}</legend>
      ${r("entities", C(e, "only_this_device"))}
      ${r("domains", `${C(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? _`<p class="note">${C(e, "others_keep_own")}: ${i}</p>` : y}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => _`<button
        class="icon"
        aria-label="${C(e, n)}: ${a}"
        title=${C(e, n)}
        aria-expanded=${i === void 0 ? y : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return _`<li
      data-key=${n}
      class="${i ? "" : "hidden"} ${this.sort.isDragged("sections", n) ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${C(e, "move")}: ${a}"
          title=${C(e, "move")}
          @pointerdown=${this.sort.start}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${r === "controls" && f8(e, this.entity, this.dashboard) ? y : typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : _`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
                ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? _`<fh-section-editor
              .hass=${e}
              .section=${r}
              @fh-section-changed=${(e) => this.change(n, {
			section: e.detail.section,
			isInvalid: e.detail.isValid === !1
		})}
            ></fh-section-editor>` : y}
    </li>`;
	}
	footer(e) {
		return this.isAsking ? _`<div class="footer" role="alert">
        <p class="problem">${C(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${C(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${C(e, "discard")}</button>
        </div>
      </div>` : _`<div class="footer">
      ${this.message ? _`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.yaml ? _`<pre tabindex="0">${this.yaml}</pre>` : y}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${C(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${C(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? C(t, h5[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || C(t, "text") : e.type === "entities" ? C(t, "entities") : [C(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		let { hass: e, entity: t, dashboard: n } = this;
		return function(e, t) {
			return ro.filter((n) => (n !== "controls" || t) && (n !== "members" || M(e) === "light") && (n !== "upkeep" || ["vacuum", "fan"].includes(M(e))));
		}(t, !!e && ((e, t, n) => l8.has(M(t)) || u8(e, t, n) || d8(e, t, n))(e, t, n));
	}
	draft(e) {
		return function(e, t) {
			let n = n5(e, t), r = t.filter((e) => !n.includes(e));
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
		}(this.complete(e), this.available());
	}
	load() {
		let { popups: e } = this.dashboard;
		this.items = this.draft((
		// src/core/popup-edit.ts
		function(e, t, n) {
			return so(e, n === "entities" ? t : { domains: t?.domains }).sections;
		})(this.entity, e, this.scope)), this.opened = void 0;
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
		return t ? this.message = this.hass ? C(this.hass, "code_invalid") : "" : this.opened = e, !t;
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
		return this.draft(hx(this.entity, this.dashboard.popups, this.scope));
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(gx(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(_x(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = C(e, "section_empty");
			return;
		}
		let n = gx(this.items), r = (e) => t5(e, this.entity, this.scope, n, this.available(), this.complete);
		this.isSaving = !0;
		try {
			this.finish(await mx(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof ux && t.reason === "yaml", i = t instanceof Error ? t.message : String(t);
			this.message = n ? C(e, "yaml_dashboard") : `${C(e, "save_failed")}: ${i}`, n && (this.yaml = u5({ popups: r(this.dashboard.popups) ?? {} }));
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
// src/core/surfaces.ts
e7 = o`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`, 
// src/popup/popup.ts
t7 = 12, n7 = "lamplight", r7 = class extends b {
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
      ${e7}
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
    /* Where a tap switches the device, its state changes and must not add a line. */
    .titles:is(.steady, :has(+ fh-switch)) .label {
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
    ${ph}
  `;
	}
	constructor() {
		super(), this.dashboard = lh, this.backButton = new ab(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.isClosing = !1, this.onNavigate = () => {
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
		return !e || !t ? y : _`<dialog
      aria-labelledby="title"
      style=${this.accent(e, t)}
      @close=${this.onClose}
      @cancel=${this.onCancel}
      @click=${(e) => {
			e.target === e.currentTarget && !this.isEditing && this.close();
		}}
    >
      ${"entityId" in t ? this.entity(e, t.entityId) : this.list(e, t)}
    </dialog>`;
	}
	accent(e, t) {
		let [n, r] = [D(this.dashboard), O(e)];
		if (n === "focus") return "";
		if (!("entityId" in t)) return dg(t.kind && ta[t.kind][r], n7, r);
		let i = us(e, dh(e, this.dashboard), t.entityId), a = e.states[t.entityId], o = this.machine(e, t.entityId);
		return dg(o ? cg(th(e, o, /* @__PURE__ */ new Date()), a, n, r, i) : sg(a, n, r, i), n7, r);
	}
	machine(e, t) {
		return sm(fh(e, this.dashboard), t);
	}
	isSocket(e, t) {
		return fh(e, this.dashboard).sockets.has(t);
	}
	onClose(e) {
		e.target === e.currentTarget && (!this.isClosing && (this.isEditing || this.stack.length > 1) ? (e.currentTarget.showModal(), this.renderRoot.querySelector("h2")?.focus(), this.goBack()) : (this.stack = [], this.isEditing = !1, this.remove()));
	}
	header(e, t, n, r, i) {
		let a = i !== void 0 && this.isSocket(e, i), o = a || i !== void 0 && !!this.machine(e, i), s = i && !a && !this.isEditing ? _g(e, e.states[i], t) : y;
		return _`<header>
      ${this.stack.length > 1 || this.isEditing ? _`<button class="tool" aria-label=${C(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : y}
      ${r}
      <div class="titles ${o ? "steady" : ""}">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${s}
      <button class="tool" aria-label=${C(e, "close")} @click=${this.requestClose}>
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
		let n = _`<span class="circle ${t.kind !== void 0 && D(this.dashboard) !== "focus" ? "active" : ""}">
      <ha-icon .icon=${t.icon}></ha-icon>
    </span>`;
		return _`${this.header(e, t.title, String(t.entities.length), n)}
      <div class="body">
        <section>${this.entityCards(t.entities, !0)}</section>
        ${t.allOff ? _`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${C(e, "all_lights_off")}
              </button>` : y}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = so(t, this.dashboard.popups), i = this.machine(e, t), a = /* @__PURE__ */ new Date(), o = i && th(e, i, a), s = _`<span class="circle ${(i ? ah(e, i, a) : F(n)) ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? (o ?? I(n)).icon}></ha-icon>
    </span>`, c = us(e, dh(e, this.dashboard), t)?.name, l = r.title ?? hc(o?.name ?? z(n, t), c), u = [c, L(e, n)].filter(Boolean).join(" · "), d = p8(e, t, this.dashboard, r.sections);
		return _`${this.header(e, l, u, s, t)}
    ${m8(t, _`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, d)}
      </div>`)}`;
	}
	content(e, t, n) {
		return _`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin ? _`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${C(e, "edit_popup")}
              </button>` : y}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${C(e, "more")}
        </button>
      </div>`;
	}
	editor(e) {
		return _`<fh-popup-editor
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
			let n = dh(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? y : this.block(C(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return n8(e, t, this.dashboard.hide)?.parts.length ? this.block(C(e, "upkeep"), _`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : y;
		if (n === "history") return this.block(C(e, "history"), this.card({
			type: "history-graph",
			hours_to_show: 24,
			entities: [t]
		}));
		if (n === "device") {
			let n = this.others(e, t, r), i = n8(e, t, this.dashboard.hide) !== void 0, a = (t) => M(t) === "lock" || this.isSocket(e, t), o = n.filter(a), s = n.filter((e) => !a(e));
			return n.length === 0 ? y : this.block(C(e, "also_on_device"), _`${this.entityCards(o)}
            ${s.length > 0 ? this.card({
				type: "entities",
				entities: i ? s.map((t) => ({
					entity: t,
					name: _c(e, t)
				})) : s,
				show_header_toggle: !1
			}) : y}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(k), !0)) : this.block(n.title, _`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = n8(e, t, r), a = n.includes("controls"), o = n.includes("upkeep"), s = a && o && i && i.parts.length > 0 && i.readings.length > 0 ? i.readings : void 0;
		if (s) {
			let n = this.readings.get(t) ?? s.filter((t) => !N(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let c = this.machine(e, t), l = [...a ? i?.controls ?? c?.entities ?? [] : [], ...o && i ? lc(i) : []];
		return ls(e, t, r).filter((e) => !l.includes(e)).slice(0, t7);
	}
	controls(e, t) {
		if (M(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (M(t)) {
				case "light": return _`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
				case "climate": return _`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
				case "cover": return _`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
				case "media_player": return _`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
				case "vacuum": return _`<fh-vacuum-controls
        .hass=${e}
        .entity=${t}
        .dashboard=${n}
      ></fh-vacuum-controls>`;
				case "fan": return _`<fh-fan-controls .hass=${e} .entity=${t}></fh-fan-controls>`;
				case "lock": return _`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
				case "sensor": return u8(e, t, n) ? _`<fh-appliance-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-appliance-controls>` : y;
				case "switch": return d8(e, t, n) ? _`<fh-socket-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-socket-controls>` : y;
				default: return y;
			}
		}(e, t, this.dashboard);
		return n === y ? y : this.block(void 0, n);
	}
	block(e, t) {
		return _`<section>${e ? _`<h3>${e}</h3>` : y}${t}</section>`;
	}
	card(e) {
		return _`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return !this.hass || e.length === 0 ? y : hh(this.hass, this.dashboard, e, t);
	}
}, 
// src/strategy/view.ts
i7 = "var(--fh-background)", a7 = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), o7 = ({ config: e, header: t, sections: n, ...r }) => ({
	...r,
	subview: !0,
	type: "sections",
	max_columns: 3,
	background: i7,
	sections: [{
		type: "grid",
		column_span: 3,
		cards: [{
			type: "custom:fh-header-card",
			dashboard: e,
			...t,
			grid_options: { columns: "full" }
		}]
	}, ...n]
});
// src/strategy/topic-views.ts
function s7(e, t, { layout: { today: n, tiles: r } }) {
	let i = r.map(({ topic: e }) => ({
		type: "custom:fh-topic-card",
		dashboard: t,
		topic: e
	}));
	return {
		today: n ? [{
			type: "custom:fh-today-card",
			dashboard: t
		}] : [],
		topics: i.length > 0 ? [a7(t, C(e, "topics")), ...i] : []
	};
}
var c7 = (e, t, { layout: { today: n, tiles: r } }) => [...n ? [function(e, t) {
	let n = C(e, "today");
	return o7({
		config: t,
		title: n,
		path: dr.today,
		icon: "mdi:calendar-outline",
		header: { title: n },
		sections: [{
			type: "grid",
			column_span: 3,
			cards: [{
				type: "custom:fh-today-page-card",
				dashboard: t
			}]
		}]
	});
}(e, t)] : [], ...r.map((n) => function(e, t, n) {
	let { name: r, icon: i } = l0[n.topic], a = C(e, r), o = l7(e, t, n), s = u7(e, t, n);
	return o7({
		config: t,
		title: a,
		path: dr[n.topic],
		icon: i,
		header: { title: a },
		sections: n.topic === "household" ? [...o, ...s] : [...s, ...o]
	});
}(e, t, n))];
function l7(e, t, { household: n, security: r }) {
	if (n.length === 0) return [];
	let i = n.flatMap(({ program: e }) => e ? [e.state] : []), a = n.flatMap(({ ability: e, entities: t }) => e === "cleans" ? t : []), o = r.length > 0, s = {
		type: "custom:fh-household-card",
		dashboard: t,
		below_heading: o
	}, c = [...i.map((e) => ({
		type: "custom:fh-appliance-card",
		dashboard: t,
		entity: e
	})), ...a.length > 0 ? [{
		type: "custom:fh-devices-card",
		dashboard: t,
		entities: a
	}] : []], l = a7(t, C(e, o ? "topic_household" : "devices"));
	return c.length === 0 ? [{
		type: "grid",
		cards: [...o ? [l] : [], s]
	}] : [{
		type: "grid",
		cards: [l, ...c]
	}, {
		type: "grid",
		cards: [s]
	}];
}
function u7(e, t, { household: n, security: r }) {
	if (r.length === 0) return [];
	let i = n.length > 0, a = {
		type: "custom:fh-security-card",
		dashboard: t,
		below_heading: i
	};
	return i ? [{
		type: "grid",
		cards: [a7(t, C(e, "topic_security")), a]
	}] : [{
		type: "grid",
		column_span: 3,
		cards: [a]
	}];
}
// src/strategy/dashboard.ts
var d7 = (e) => [
	e.lights,
	e.climates,
	e.covers,
	e.media,
	e.devices
].flat().length;
function f7(e, t, n, { today: r, topics: i }) {
	let a = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: t.title ?? C(e, "home"),
		path: lr,
		icon: "mdi:home-outline",
		type: "sections",
		max_columns: 3,
		background: i7,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				a("fh-header-card", { grid_options: { columns: "full" } }),
				...r,
				a7(t, C(e, "rooms")),
				...function(e, t) {
					let n = e.room_order?.length ? t[0] : t.reduce((e, t) => d7(t) > d7(e) ? t : e, t[0]);
					return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
						room: e,
						wide: e === n
					}));
				}(t, n).map(({ room: e, wide: t }) => a("fh-room-card", {
					room: e.id,
					wide: t
				})),
				...i
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [a7(t, C(e, "active_now")), a("fh-active-card")]
		}] }
	};
}
var p7 = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function m7(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var h7 = class extends HTMLElement {
	static {
		this.registryDependencies = [
			"entities",
			"devices",
			"areas"
		];
	}
	static getConfigElement() {
		return document.createElement("fh-settings-editor");
	}
	static getCreateSuggestions(e) {
		return {
			title: C(e, "home"),
			icon: "mdi:home-outline"
		};
	}
	static async generate(e, t) {
		return function(e, t) {
			po(e, t);
			let n = dh(t, e), r = am(t, e, n), i = [
				f7(t, e, n.rooms, s7(t, e, r)),
				...n.rooms.map((n) => function(e, t, n) {
					let r = [
						["lights", n.lights],
						["climate", n.climates],
						["covers", n.covers],
						["media", n.media],
						["devices", n.devices],
						["sensors", [...n.openings, ...n.presence]]
					];
					return o7({
						config: t,
						title: n.name,
						path: ur(n.id),
						icon: n.icon,
						header: { room: n.id },
						sections: r.filter(([, e]) => e.length > 0).map(([n, r]) => ({
							type: "grid",
							cards: [a7(t, C(e, n)), {
								type: "custom:fh-devices-card",
								entities: r,
								dashboard: t
							}]
						}))
					});
				}(t, e, n)),
				...c7(t, e, r)
			];
			return {
				title: e.title ?? C(t, "home"),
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
							cards: [...e.cards, a(lr)]
						} : e)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: m7(e.cards ?? [], p7, (e) => ({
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
								sections: m7(e.sections, (e) => p7(e) && r(e).some(p7), (e) => ({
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
				}(e, i, (e.views ?? []).map((e, t) => ({
					background: i7,
					...e.sections && { type: "sections" },
					...e,
					path: ao(e, t)
				})), C(t, "home"))
			};
		}(e, t);
	}
}, 
// src/core/settings-edit.ts
g7 = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0;
function _7(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !g7(e)));
}
function Q(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) g7(n[e]) && delete n[e];
	return n;
}
function e9(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(cs(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return cs(e, {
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
function t9(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) g7(r[e]) && delete r[e];
	return Q(e, { rooms: _7({
		...e.rooms,
		[t]: r
	}) });
}
var n9 = (e = []) => e.map((e, t) => ({
	...e,
	path: ao(e, t)
}));
function r9(e, t) {
	return Q(e, { views: t(n9(e.views)) });
}
function i9(e, t, n) {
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
function a9(e, t, n, r) {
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
function o9(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = _7(t[e] ?? {});
		g7(n) ? delete t[e] : t[e] = n;
	}
	return Q(e, { popups: t });
}
// src/strategy/settings-editor.ts
var $ = (e) => typeof e == "string" && e.trim() !== "" ? e : "", s9 = {
	title: $,
	name: $,
	icon: $,
	path: (e) => $(e).trim(),
	weather: $,
	color: (e) => l9(e)
}, c9 = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, s9[e]?.(t) ?? t])), l9 = (e) => Array.isArray(e) ? e.join(", ") : void 0, u9 = class extends b {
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
			h8,
			g8,
			o`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${e7}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${a(i_)}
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
        background: color-mix(in srgb, var(--fh-warning) 14%, var(--fh-surface-solid));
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.sort = new p5(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = n9(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return Q(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, C(e, "new_page"))));
		}, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		po(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), tx().then(({ form: e }) => this.hasForm = e);
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && no(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? y : this.hasForm === void 0 ? _`<p class="note">${C(e, "loading")}</p>` : this.hasForm ? _`${this.message ? _`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : _`<p class="note">${C(e, "no_form")}</p>`;
	}
	group(e, t, n, r = !1) {
		return _`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${C(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = ga.map((t) => ({
			value: t,
			label: C(e, `style_${t}`)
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
			style: D(t),
			weather: t.weather
		}, (e) => {
			let n = (e.style ?? D(t)) === D({});
			this.change(Q(t, {
				...c9(e),
				...n && { style: void 0 }
			}));
		});
	}
	rooms(e, t) {
		let n = e9(e, t);
		return _`<p class="note">${C(e, n.length > 0 ? "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${x(n, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order ? _`<button
              class="reset-order"
              @click=${() => this.change(Q(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${C(e, "sort_by_name")}
            </button>` : y}`;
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
			head: _`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(t9(t, n.id, { hide: !n.isHidden }))),
			details: () => _`${this.form([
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
			], i, (e) => this.change(t9(t, n.id, c9(e))))}
        ${r?.color ? _`<button
                class="reset-color"
                @click=${() => this.change(t9(t, n.id, { color: void 0 }))}
              >
                ${C(e, "automatic_color")}
              </button>` : y}`
		});
	}
	hiddenDevices(e, t) {
		return _`<p class="note">${C(e, "hidden_note")}</p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(k) }, ({ hide: e }) => this.change(function(e, t) {
			return Q(e, { hide: t.map((t) => e.hide?.find((e) => k(e) === t) ?? t) });
		}(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return _`<p class="note">${C(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${x(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${C(e, "add_page")}
      </button>`;
	}
	page(e, t, n, r) {
		let i = String(this.pageKeys[r]);
		return this.row({
			list: "pages",
			key: i,
			label: $(n.title) || C(e, "new_page"),
			isSortable: !0,
			head: n.icon ? _`<ha-icon class="room" .icon=${n.icon}></ha-icon>` : y,
			tools: this.tool("mdi:delete-outline", "remove", n.title, () => this.removePage(t, r)),
			details: () => _`${this.form([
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
				path: ao(n, r)
			}, (e) => this.change(i9(t, r, c9(e))))}
        ${n.sections ? _`<p class="note">${C(e, "sections_note")}</p>` : _`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(i9(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	popups(e, t) {
		let n = rs.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(a9(t, e, n, {}));
		};
		return _`<p class="note">${C(e, "popups_note")}</p>
      <ul data-list="popups">
        ${x(function(e) {
			return ["domains", "entities"].flatMap((t) => Object.entries(e?.[t] ?? {}).map(([e, n]) => ({
				scope: t,
				id: e,
				popup: n ?? {}
			})));
		}(t.popups), ({ scope: e, id: t }) => `${e}/${t}`, ({ scope: n, id: r, popup: i }) => this.row({
			list: "popups",
			key: `${n}/${r}`,
			label: n === "domains" ? this.kind(e, r) : z(e.states[r], r),
			note: C(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : z(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], o9({
					...e,
					popups: {
						...e.popups,
						[t]: r
					}
				});
			}(t, n, r))),
			details: () => _`${this.form([{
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
			}, (e) => this.change(a9(t, n, r, c9(e))))}
                ${i.sections || i.add ? _`<button
                        class="reset-content"
                        @click=${() => this.change(a9(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${C(e, "reset_content")}
                      </button>` : y}`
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
	row({ list: e, key: t, label: n, note: r, isHidden: i = !1, isSortable: a = !1, head: o = y, tools: s, details: c }) {
		let l = `${e}/${t}`, u = this.opened === l;
		return _`<li data-key=${t} class=${[
			i && "hidden",
			!a && "plain",
			this.sort.isDragged(e, t) && "dragged"
		].filter(Boolean).join(" ")}>
      <div class="row">
        ${a ? _`<button
                class="icon handle"
                aria-label="${C(this.hass, "move")}: ${n}"
                title=${C(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : y}
        ${o}
        <span class="grow"
          >${n}${r ? _`<span class="kind">${r}</span>` : y}</span
        >
        ${s}
        ${this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u)}
      </div>
      ${u ? _`<div class="form">${c()}</div>` : y}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return _`<button
      class="icon"
      aria-label="${C(this.hass, t)}: ${n}"
      title=${C(this.hass, t)}
      aria-expanded=${i ?? y}
      @click=${r}
    >
      <ha-icon .icon=${e}></ha-icon>
    </button>`;
	}
	form(e, t, n) {
		let r = Object.fromEntries(e.map(({ name: e, label: t }) => [e, t]));
		return _`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${e.map(({ name: e, selector: t }) => ({
			name: e,
			selector: t
		}))}
      .computeLabel=${({ name: e }) => C(this.hass, r[e])}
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
		let i = _x(e9(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return Q(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = _x(this.pageKeys, e, t), this.change(r9(n, (n) => _x(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0), this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(r9(e, (e) => e.filter((e, n) => n !== t)));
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
		let n = o9(e);
		try {
			if (this.isCodeInvalid) throw Error(C(t, "code_invalid"));
			po(n, t);
		} catch (e) {
			let n = e instanceof Error ? e.message : String(e);
			this.message = `${C(t, "not_applied")} ${n.replace(/^Full House Dashboard: /, "")}`;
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
d9 = {
	"fh-slider": h6,
	"fh-switch": gg,
	"fh-dial": f6,
	...c8,
	"fh-popup-editor": _5,
	"fh-section-editor": f5,
	"fh-cards-editor": sx,
	"fh-settings-editor": u9,
	"fh-embedded-card": g6,
	"fh-popup": r7,
	"fh-entity-card": e_,
	"fh-room-card": _y,
	"fh-header-card": rv,
	"fh-heading-card": sv,
	"fh-devices-card": pg,
	"fh-navigation-card": hv,
	"fh-active-card": gh,
	"fh-appliance-card": fg,
	"fh-today-card": u3,
	"fh-today-page-card": t6,
	"fh-topic-card": n6,
	"fh-household-card": pv,
	"fh-security-card": e2,
	"ll-strategy-dashboard-full-house": h7
};
function f9() {
	(function() {
		if (document.getElementById(eo)) return;
		let e = document.createElement("style");
		e.id = eo, e.textContent = `${mr}
${[
			`:root { ${to({
				"accent-base": ea.base,
				"accent-bright": ea.bright,
				...ia
			})} }`,
			...ga.flatMap((e) => {
				let { shared: t, light: n, dark: r } = ha[e], i = `:root[data-fh-style="${e}"]`;
				return [`${i} { ${to({
					...t,
					...n
				})} }`, `${i}[data-fh-mode="dark"] { ${to(r)} }`];
			}),
			si.flatMap((e) => ["light", "dark"].flatMap((t) => ii.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(_i[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
		].join("\n")}`, document.head.append(e);
	})(), customElements.get("fh-popup") || function() {
		let e = (e) => {
			ib === 0 && nb(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	}();
	for (let [e, t] of Object.entries(d9)) customElements.get(e) || customElements.define(e, t);
	window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
		get description() {
			return C({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
f9();
export { f9 as register };
