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
// \0rolldown/runtime.js
var en = Object.defineProperty, e = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) en(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || en(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, 
// node_modules/@lit/reactive-element/css-tag.js
s9, i, a, o, s, c, l, u, d, f = e((() => {
	s9 = globalThis, i = s9.ShadowRoot && (s9.ShadyCSS === void 0 || s9.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, a = Symbol(), o = /* @__PURE__ */ new WeakMap(), s = class {
		constructor(e, t, n) {
			if (this._$cssResult$ = !0, n !== a) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
			this.cssText = e, this.t = t;
		}
		get styleSheet() {
			let e = this.o, t = this.t;
			if (i && e === void 0) {
				let n = t !== void 0 && t.length === 1;
				n && (e = o.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && o.set(t, e));
			}
			return e;
		}
		toString() {
			return this.cssText;
		}
	}, c = (e) => new s(typeof e == "string" ? e : e + "", void 0, a), l = (e, ...t) => {
		let n = e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
			if (!0 === e._$cssResult$) return e.cssText;
			if (typeof e == "number") return e;
			throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
		})(n) + e[r + 1], e[0]);
		return new s(n, e, a);
	}, u = (e, t) => {
		if (i) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
		else for (let n of t) {
			let t = document.createElement("style"), r = s9.litNonce;
			r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
		}
	}, d = i ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
		let t = "";
		for (let n of e.cssRules) t += n.cssText;
		return c(t);
	})(e) : e;
})), 
// node_modules/@lit/reactive-element/reactive-element.js
p, m, h, g, _, v, ee, te, ne, re, ie, ae, oe, se, ce, le = e((() => {
	f(), {is: p, defineProperty: m, getOwnPropertyDescriptor: h, getOwnPropertyNames: g, getOwnPropertySymbols: _, getPrototypeOf: v} = Object, ee = globalThis, te = ee.trustedTypes, ne = te ? te.emptyScript : "", re = ee.reactiveElementPolyfillSupport, ie = (e, t) => e, ae = {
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
	}, oe = (e, t) => !p(e, t), se = {
		attribute: !0,
		type: String,
		converter: ae,
		reflect: !1,
		useDefault: !1,
		hasChanged: oe
	}, Symbol.metadata ??= Symbol("metadata"), ee.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap(), ce = class extends HTMLElement {
		static addInitializer(e) {
			this._$Ei(), (this.l ??= []).push(e);
		}
		static get observedAttributes() {
			return this.finalize(), this._$Eh && [...this._$Eh.keys()];
		}
		static createProperty(e, t = se) {
			if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
				let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
				r !== void 0 && m(this.prototype, e, r);
			}
		}
		static getPropertyDescriptor(e, t, n) {
			let { get: r, set: i } = h(this.prototype, e) ?? {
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
			let e = v(this);
			e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
		}
		static finalize() {
			if (this.hasOwnProperty(ie("finalized"))) return;
			if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ie("properties"))) {
				let e = this.properties, t = [...g(e), ..._(e)];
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
				for (let e of n) t.unshift(d(e));
			} else e !== void 0 && t.push(d(e));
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
			return u(e, this.constructor.elementStyles), e;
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
	}, ce.elementStyles = [], ce.shadowRootOptions = { mode: "open" }, ce[ie("elementProperties")] = /* @__PURE__ */ new Map(), ce[ie("finalized")] = /* @__PURE__ */ new Map(), re?.({ ReactiveElement: ce }), (ee.reactiveElementVersions ??= []).push("2.1.2");
}));
// node_modules/lit-html/lit-html.js
function ue(e, t) {
	if (!Ce(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return he === void 0 ? t : he.createHTML(t);
}
function de(e, t, n = e, r) {
	if (t === ct) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = Se(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = de(e, i._$AS(e, t.values), i, r)), t;
}
var fe, pe, me, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, et, tt, nt, rt, it, at, ot, y, st, ct, b, lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St = e((() => {
	fe = globalThis, pe = (e) => e, me = fe.trustedTypes, he = me ? me.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ge = "$lit$", _e = `lit$${Math.random().toFixed(9).slice(2)}$`, ve = "?" + _e, ye = `<${ve}>`, be = document, xe = () => be.createComment(""), Se = (e) => e === null || typeof e != "object" && typeof e != "function", Ce = Array.isArray, we = (e) => Ce(e) || typeof e?.[Symbol.iterator] == "function", Te = "[ 	\n\f\r]", Ee = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, et = /-->/g, tt = />/g, nt = RegExp(`>|${Te}(?:([^\\s"'>=/]+)(${Te}*=${Te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, it = /"/g, at = /^(?:script|style|textarea|title)$/i, ot = (e) => (t, ...n) => ({
		_$litType$: e,
		strings: t,
		values: n
	}), y = ot(1), st = ot(2), ot(3), ct = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), lt = /* @__PURE__ */ new WeakMap(), ut = be.createTreeWalker(be, 129), dt = (e, t) => {
		let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = Ee;
		for (let t = 0; t < n; t++) {
			let n = e[t], s, c, l = -1, u = 0;
			for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === Ee ? c[1] === "!--" ? o = et : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = nt) : (at.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = nt) : o = tt : o === nt ? c[0] === ">" ? (o = i ?? Ee, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? nt : c[3] === "\"" ? it : rt) : o === it || o === rt ? o = nt : o === et || o === tt ? o = Ee : (o = nt, i = void 0);
			let d = o === nt && e[t + 1].startsWith("/>") ? " " : "";
			a += o === Ee ? n + ye : l >= 0 ? (r.push(s), n.slice(0, l) + ge + n.slice(l) + _e + d) : n + _e + (l === -2 ? t : d);
		}
		return [ue(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
	}, ft = class e {
		constructor({ strings: t, _$litType$: n }, r) {
			let i;
			this.parts = [];
			let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = dt(t, n);
			if (this.el = e.createElement(l, r), ut.currentNode = this.el.content, n === 2 || n === 3) {
				let e = this.el.content.firstChild;
				e.replaceWith(...e.childNodes);
			}
			for (; (i = ut.nextNode()) !== null && c.length < s;) {
				if (i.nodeType === 1) {
					if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ge)) {
						let t = u[o++], n = i.getAttribute(e).split(_e), r = /([.?@])?(.*)/.exec(t);
						c.push({
							type: 1,
							index: a,
							name: r[2],
							strings: n,
							ctor: r[1] === "." ? gt : r[1] === "?" ? _t : r[1] === "@" ? vt : ht
						}), i.removeAttribute(e);
					} else e.startsWith(_e) && (c.push({
						type: 6,
						index: a
					}), i.removeAttribute(e));
					if (at.test(i.tagName)) {
						let e = i.textContent.split(_e), t = e.length - 1;
						if (t > 0) {
							i.textContent = me ? me.emptyScript : "";
							for (let n = 0; n < t; n++) i.append(e[n], xe()), ut.nextNode(), c.push({
								type: 2,
								index: ++a
							});
							i.append(e[t], xe());
						}
					}
				} else if (i.nodeType === 8) {
					if (i.data === ve) c.push({
						type: 2,
						index: a
					});
					else {
						let e = -1;
						for (; (e = i.data.indexOf(_e, e + 1)) !== -1;) c.push({
							type: 7,
							index: a
						}), e += _e.length - 1;
					}
				}
				a++;
			}
		}
		static createElement(e, t) {
			let n = be.createElement("template");
			return n.innerHTML = e, n;
		}
	}, pt = class {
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
			let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? be).importNode(t, !0);
			ut.currentNode = r;
			let i = ut.nextNode(), a = 0, o = 0, s = n[0];
			for (; s !== void 0;) {
				if (a === s.index) {
					let t;
					s.type === 2 ? t = new mt(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new yt(i, this, e)), this._$AV.push(t), s = n[++o];
				}
				a !== s?.index && (i = ut.nextNode(), a++);
			}
			return ut.currentNode = be, r;
		}
		p(e) {
			let t = 0;
			for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
		}
	}, mt = class e {
		get _$AU() {
			return this._$AM?._$AU ?? this._$Cv;
		}
		constructor(e, t, n, r) {
			this.type = 2, this._$AH = b, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
			e = de(this, e, t), Se(e) ? e === b || e == null || e === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : e !== this._$AH && e !== ct && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? we(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
		}
		O(e) {
			return this._$AA.parentNode.insertBefore(e, this._$AB);
		}
		T(e) {
			this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
		}
		_(e) {
			this._$AH !== b && Se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(be.createTextNode(e)), this._$AH = e;
		}
		$(e) {
			let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ft.createElement(ue(n.h, n.h[0]), this.options)), n);
			if (this._$AH?._$AD === r) this._$AH.p(t);
			else {
				let e = new pt(r, this), n = e.u(this.options);
				e.p(t), this.T(n), this._$AH = e;
			}
		}
		_$AC(e) {
			let t = lt.get(e.strings);
			return t === void 0 && lt.set(e.strings, t = new ft(e)), t;
		}
		k(t) {
			Ce(this._$AH) || (this._$AH = [], this._$AR());
			let n = this._$AH, r, i = 0;
			for (let a of t) i === n.length ? n.push(r = new e(this.O(xe()), this.O(xe()), this, this.options)) : r = n[i], r._$AI(a), i++;
			i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
		}
		_$AR(e = this._$AA.nextSibling, t) {
			for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
				let t = pe(e).nextSibling;
				pe(e).remove(), e = t;
			}
		}
		setConnected(e) {
			this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
		}
	}, ht = class {
		get tagName() {
			return this.element.tagName;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		constructor(e, t, n, r, i) {
			this.type = 1, this._$AH = b, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = b;
		}
		_$AI(e, t = this, n, r) {
			let i = this.strings, a = !1;
			if (i === void 0) e = de(this, e, t, 0), (a = !Se(e) || e !== this._$AH && e !== ct) && (this._$AH = e);
			else {
				let r = e, o, s;
				for (e = i[0], o = 0; o < i.length - 1; o++) (s = de(this, r[n + o], t, o)) === ct && (s = this._$AH[o]), a ||= !Se(s) || s !== this._$AH[o], s === b ? e = b : e !== b && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
			}
			a && !r && this.j(e);
		}
		j(e) {
			e === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
		}
	}, gt = class extends ht {
		constructor() {
			super(...arguments), this.type = 3;
		}
		j(e) {
			this.element[this.name] = e === b ? void 0 : e;
		}
	}, _t = class extends ht {
		constructor() {
			super(...arguments), this.type = 4;
		}
		j(e) {
			this.element.toggleAttribute(this.name, !!e && e !== b);
		}
	}, vt = class extends ht {
		constructor(e, t, n, r, i) {
			super(e, t, n, r, i), this.type = 5;
		}
		_$AI(e, t = this) {
			if ((e = de(this, e, t, 0) ?? b) === ct) return;
			let n = this._$AH, r = e === b && n !== b || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== b && (n === b || r);
			r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
		}
		handleEvent(e) {
			typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
		}
	}, yt = class {
		constructor(e, t, n) {
			this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		_$AI(e) {
			de(this, e);
		}
	}, bt = {
		M: ge,
		P: _e,
		A: ve,
		C: 1,
		L: dt,
		R: pt,
		D: we,
		V: de,
		I: mt,
		H: ht,
		N: _t,
		U: vt,
		B: gt,
		F: yt
	}, (0, fe.litHtmlPolyfillSupport)?.(ft, mt), (fe.litHtmlVersions ??= []).push("3.3.3"), xt = (e, t, n) => {
		let r = n?.renderBefore ?? t, i = r._$litPart$;
		if (i === void 0) {
			let e = n?.renderBefore ?? null;
			r._$litPart$ = i = new mt(t.insertBefore(xe(), e), e, void 0, n ?? {});
		}
		return i._$AI(e), i;
	};
})), 
// node_modules/lit-element/lit-element.js
Ct, x, wt = e((() => {
	le(), le(), St(), St(), Ct = globalThis, x = class extends ce {
		constructor() {
			super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
		}
		createRenderRoot() {
			let e = super.createRenderRoot();
			return this.renderOptions.renderBefore ??= e.firstChild, e;
		}
		update(e) {
			let t = this.render();
			this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = xt(t, this.renderRoot, this.renderOptions);
		}
		connectedCallback() {
			super.connectedCallback(), this._$Do?.setConnected(!0);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this._$Do?.setConnected(!1);
		}
		render() {
			return ct;
		}
	}, x._$litElement$ = !0, x.finalized = !0, Ct.litElementHydrateSupport?.({ LitElement: x }), (0, Ct.litElementPolyfillSupport)?.({ LitElement: x }), (Ct.litElementVersions ??= []).push("4.2.2");
})), 
// node_modules/lit-html/is-server.js
Tt = e((() => {})), 
// node_modules/lit/index.js
S = e((() => {
	le(), St(), wt(), Tt();
}));
// node_modules/lit-html/directive.js
S();
var Et = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, n = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), tn = class {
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
};
// node_modules/lit-html/directive-helpers.js
St();
var { I: nn } = bt, rn = (e) => e, an = () => document.createComment(""), on = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new nn(r.insertBefore(an(), i), r.insertBefore(an(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = rn(e).nextSibling;
				rn(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, sn = (e, t, n = e) => (e._$AI(t, n), e), cn = {}, ln = (e, t = cn) => e._$AH = t, un = (e) => {
	e._$AR(), e._$AA.remove();
};
// node_modules/lit-html/directives/repeat.js
St();
var dn = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, fn = n(class extends tn {
	constructor(e) {
		if (super(e), e.type !== Et.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = sn(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = sn(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = sn(i[d], a[m]), on(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = sn(i[f], a[p]), on(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = dn(o, p, m), u = dn(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = on(e, i[d]);
					sn(t, a[p]), c[p] = t;
				} else c[p] = sn(n, a[p]), on(e, i[d], n), i[t] = null;
				p++;
			} else un(i[f]), f--;
		} else un(i[d]), d++;
		for (; p <= m;) {
			let t = on(e, c[m + 1]);
			sn(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && un(e);
		}
		return this.ut = o, ln(e, c), ct;
	}
}), pn, mn, hn, gn, _n, vn, yn, bn, xn, Sn, Cn, wn = e((() => {
	pn = {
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
	}, mn = {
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
	}, hn = "last", gn = {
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
		],
		measure: [
			"life",
			"lifetime",
			"lifespan",
			"time",
			"hour",
			"hours",
			"day",
			"days",
			"minutes",
			"percent",
			"percentage",
			"level"
		]
	}, _n = [
		...gn.left,
		...gn.used,
		...gn.measure
	].filter((e) => !gn.parts.includes(e)), vn = [
		"s",
		"min",
		"h",
		"d",
		"w"
	], yn = new Map(Object.entries(pn).flatMap(([e, t]) => t.map((t) => [t, e]))), bn = (e) => yn.get(e), xn = (e, t) => e.split("_").some((e) => t.includes(e)), Sn = (e) => xn(e, gn.parts), Cn = (e) => e.split("_").filter((e) => !_n.includes(e)).join("_") || e;
}));
// src/core/discovery/meanings.ts
function Tn(e) {
	if (e.category && !cr(e)) return;
	let t = new Set(e.key.split("_")), n = ur.find(({ domains: n = tr, fits: r }) => n.includes(e.domain) && r(e, t));
	return n && {
		field: n.field,
		name: n.name
	};
}
function En(e) {
	if (!nr.includes(e.domain) || e.category || cr(e)) return !1;
	let t = new Set(e.key.split("_"));
	return dr.some(({ fits: n }) => n(e, t));
}
var er, tr, nr, rr, ir, ar, or, sr, cr, lr, ur, dr, fr, pr = e((() => {
	wn(), er = [
		"activity",
		"health",
		"technology",
		"development",
		"energy",
		"media",
		"environment"
	], tr = ["sensor"], nr = ["sensor", "binary_sensor"], rr = [
		"kcal",
		"cal",
		"kJ"
	], ir = [
		"bit/s",
		"kbit/s",
		"Mbit/s",
		"Gbit/s",
		"B/s",
		"kB/s",
		"MB/s",
		"GB/s"
	], ar = vn.filter((e) => e !== "d" && e !== "w"), or = [
		"aqi",
		"pm1",
		"pm25",
		"pm10",
		"ozone",
		"nitrogen_dioxide",
		"sulphur_dioxide"
	], sr = [
		"volume_storage",
		"volume",
		"volume_flow_rate",
		"water",
		"gas",
		"monetary",
		"ph",
		"precipitation"
	], cr = (e) => e.domain === "binary_sensor" && e.deviceClass === "problem", lr = (e, ...t) => t.some((t) => e.has(t)), ur = [
		{
			field: "technology",
			name: "fault",
			domains: ["binary_sensor"],
			fits: cr
		},
		{
			field: "activity",
			name: "steps",
			fits: (e, t) => e.unit === "steps" || t.has("steps")
		},
		{
			field: "activity",
			name: "floors",
			fits: (e, t) => lr(t, "floors", "flights")
		},
		{
			field: "activity",
			name: "calories",
			fits: (e, t) => t.has("active") && (rr.includes(e.unit) || t.has("calories"))
		},
		{
			field: "activity",
			name: "minutes",
			fits: (e, t) => lr(t, "active", "activity") && ar.includes(e.unit)
		},
		{
			field: "activity",
			name: "distance",
			fits: (e, t) => e.deviceClass === "distance" || [
				"km",
				"mi",
				"m",
				"ft"
			].includes(e.unit) && t.has("distance")
		},
		{
			field: "health",
			name: "weight",
			fits: (e) => e.deviceClass === "weight" && [
				"kg",
				"lb",
				"st"
			].includes(e.unit)
		},
		{
			field: "health",
			name: "glucose",
			fits: (e) => e.deviceClass === "blood_glucose_concentration"
		},
		{
			field: "health",
			name: "pulse",
			fits: (e, t) => e.unit === "bpm" || t.has("heart")
		},
		{
			field: "health",
			name: "sleep",
			fits: (e, t) => t.has("sleep")
		},
		{
			field: "health",
			name: "body",
			fits: (e, t) => lr(t, "body", "bmi")
		},
		{
			field: "health",
			name: "breath",
			fits: (e, t) => lr(t, "respiratory", "oxygen")
		},
		{
			field: "health",
			name: "pressure",
			fits: (e, t) => t.has("blood") && t.has("pressure")
		},
		{
			field: "technology",
			name: "storage",
			fits: (e) => e.deviceClass === "data_size"
		},
		{
			field: "technology",
			name: "traffic",
			fits: (e) => e.deviceClass === "data_rate" || ir.includes(e.unit)
		},
		{
			field: "technology",
			name: "load",
			fits: (e, t) => e.unit === "%" && lr(t, "cpu", "memory", "ram", "disk", "load", "swap")
		},
		{
			field: "technology",
			name: "latency",
			fits: (e) => e.unit === "ms"
		},
		{
			field: "energy",
			name: "grid",
			fits: (e, t) => ["energy", "power"].includes(e.deviceClass) && !rr.includes(e.unit) && lr(t, "grid", "import", "export", "solar", "production", "tariff")
		},
		{
			field: "energy",
			name: "power",
			fits: (e) => e.deviceClass === "power"
		},
		{
			field: "energy",
			name: "energy",
			fits: (e) => e.deviceClass === "energy" && [
				"Wh",
				"kWh",
				"MWh",
				"GWh"
			].includes(e.unit)
		},
		{
			field: "environment",
			name: "air",
			fits: (e) => or.includes(e.deviceClass)
		},
		{
			field: "environment",
			name: "pollen",
			fits: (e, t) => t.has("pollen")
		},
		{
			field: "environment",
			name: "uv",
			fits: (e, t) => t.has("uv")
		},
		{
			field: "environment",
			name: "carbon",
			fits: (e, t) => e.unit === "gCO2eq/kWh" || t.has("carbon") && t.has("intensity")
		},
		{
			field: "development",
			name: "repositories",
			domains: nr,
			fits: (e, t) => lr(t, "repository", "repositories")
		},
		{
			field: "development",
			name: "changes",
			domains: nr,
			fits: (e, t) => lr(t, "commit", "commits", "branch", "branches")
		},
		{
			field: "development",
			name: "reviews",
			domains: nr,
			fits: (e, t) => t.has("pull")
		},
		{
			field: "development",
			name: "tickets",
			domains: nr,
			fits: (e, t) => lr(t, "issue", "issues", "ticket", "tickets")
		},
		{
			field: "development",
			name: "releases",
			domains: nr,
			fits: (e, t) => lr(t, "release", "releases")
		},
		{
			field: "development",
			name: "builds",
			domains: nr,
			fits: (e, t) => lr(t, "build", "builds", "pipeline", "ci")
		},
		{
			field: "development",
			name: "popularity",
			domains: nr,
			fits: (e, t) => lr(t, "stars", "forks")
		},
		{
			field: "media",
			name: "player",
			domains: ["media_player"],
			fits: () => !0
		}
	], dr = ur.filter(({ field: e }) => e === "health"), fr = (e) => sr.includes(e.deviceClass);
})), 
// src/core/locales/cs.ts
mr, hr = e((() => {
	mr = {
		home: "Domov",
		rooms: "Místnosti",
		good_morning: "Dobré ráno",
		good_afternoon: "Dobrý den",
		good_evening: "Dobrý večer",
		good_night: "Dobrou noc",
		lights: "Světla",
		climate: "Klima",
		covers: "Rolety",
		media: "Média",
		devices: "Zařízení",
		sensors: "Senzory",
		no_robots: "Momentálně žádní roboti",
		no_devices_left: "Už tu není žádné zařízení ani robot",
		devices_missing: "Vyberte zařízení",
		room_missing: "Vyberte místnost",
		room_unknown: "Tato místnost už neexistuje",
		room_empty: "Tato místnost je skrytá nebo nemá žádná zařízení k zobrazení",
		all_good: "Vše v pořádku",
		switch_to_dark: "Přepnout na tmavý režim",
		switch_to_light: "Přepnout na světlý režim",
		count_batteries_low: {
			one: "{count} slabá baterie",
			few: "{count} slabé baterie",
			many: "{count} slabé baterie",
			other: "{count} slabých baterií"
		},
		title_batteries_low: {
			one: "Slabá baterie",
			few: "Slabé baterie",
			many: "Slabé baterie",
			other: "Slabé baterie"
		},
		count_problems: {
			one: "{count} problém",
			few: "{count} problémy",
			many: "{count} problému",
			other: "{count} problémů"
		},
		title_problems: {
			one: "Problém",
			few: "Problémy",
			many: "Problémy",
			other: "Problémy"
		},
		lights_on: {
			one: "{count} světlo svítí",
			few: "{count} světla svítí",
			many: "{count} světla svítí",
			other: "{count} světel svítí"
		},
		title_lights_on: {
			one: "Rozsvícené světlo",
			few: "Rozsvícená světla",
			many: "Rozsvícená světla",
			other: "Rozsvícená světla"
		},
		count_open: {
			one: "{count} otevřené",
			few: "{count} otevřené",
			many: "{count} otevřeného",
			other: "{count} otevřených"
		},
		title_open: "Otevřené",
		count_hints: {
			one: "{count} upozornění",
			few: "{count} upozornění",
			many: "{count} upozornění",
			other: "{count} upozornění"
		},
		no_hints: "Momentálně žádná upozornění",
		count_suggestions: {
			one: "{count} návrh",
			few: "{count} návrhy",
			many: "{count} návrhu",
			other: "{count} návrhů"
		},
		part_due: "{part}: je čas na údržbu",
		show_less: "Zobrazit méně",
		active_now: "Právě aktivní",
		nothing_active: "Právě není nic aktivního",
		all_lights_off: "Zhasnout všechna světla",
		devices_on: {
			one: "{count} zapnuté zařízení",
			few: "{count} zapnutá zařízení",
			many: "{count} zapnutého zařízení",
			other: "{count} zapnutých zařízení"
		},
		all_off: "Vše vypnuto",
		heating_on: "Topí se",
		climate_on: "Klimatizace běží",
		media_on: "Přehrává se",
		brightness: "Jas",
		color_temperature: "Teplota barvy",
		color: "Barva",
		color_orange: "Oranžová",
		color_red: "Červená",
		color_purple: "Fialová",
		color_blue: "Modrá",
		color_turquoise: "Tyrkysová",
		color_green: "Zelená",
		history: "Historie",
		controls: "Ovládání",
		single_lights: "Jednotlivá světla",
		also_on_device: "Další z tohoto zařízení",
		close: "Zavřít",
		back: "Zpět",
		more: "Podrobnosti v Home Assistantu",
		presence_on: "Obsazeno",
		presence_off: "Prázdno",
		unavailable: "Nedostupné",
		increase: "Tepleji",
		decrease: "Chladněji",
		card_failed: "Tuto kartu se nepodařilo zobrazit",
		now: "Nyní",
		now_degrees: "Nyní {value}",
		target_temperature: "Cílová teplota",
		heat_to: "Topit na",
		cool_to: "Chladit na",
		fan_speed: "Rychlost ventilátoru",
		preset: "Předvolba",
		swing: "Směr proudění vzduchu",
		position: "Pozice",
		tilt: "Náklon",
		open: "Otevřít",
		close_cover: "Zavřít",
		stop: "Zastavit",
		play: "Přehrát",
		pause: "Pozastavit",
		start: "Spustit",
		previous: "Předchozí",
		next: "Další",
		volume: "Hlasitost",
		mute: "Ztlumit",
		muted: "Ztlumeno",
		louder: "Hlasitěji",
		quieter: "Tišeji",
		source: "Zdroj",
		return_home: "Návrat do doku",
		locate: "Lokalizovat",
		rooms_to_clean: "Úklid jednotlivých místností",
		clean_rooms: "Uklidit vybrané místnosti",
		rooms_not_assigned: "Chcete-li uklízet jednotlivé místnosti, přiřaďte místnosti vysavače ke svým oblastem v jeho nastavení v Home Assistantu.",
		empty_dustbin: "Vyprázdnit nádobu na prach",
		wash_mop: "Umýt mop",
		dry_mop: "Vysušit mop",
		clean_station: "Vyčistit stanici",
		upkeep: "Údržba",
		part_replaced: "Resetovat",
		part_replaced_confirm: "Klepněte znovu",
		suction: "Sací výkon",
		battery: "Baterie",
		lock: "Zamknout",
		unlock: "Odemknout",
		unlock_confirm: "Odemknete dalším klepnutím",
		lock_needs_code: "Tento zámek vyžaduje kód. Ovládejte ho v podrobnostech v Home Assistantu.",
		turn_on: "Zapnout",
		turn_off: "Vypnout",
		turn_off_confirm: "Vypnete dalším klepnutím",
		edit_popup: "Přizpůsobit vyskakovací okno",
		applies_to: "Platí pro",
		only_this_device: "Jen toto zařízení",
		all_of_kind: "Všechna zařízení tohoto druhu",
		others_keep_own: "Zařízení, která si ponechají vlastní obsah",
		add_text: "Text",
		add_entities: "Entity",
		add_cards: "Karta",
		add_another_card: "Další karta",
		text: "Text",
		entities: "Entity",
		cards: "Karta",
		entities_by_line: "Entity, každá na samostatném řádku",
		heading_optional: "Nadpis (volitelný)",
		edit: "Upravit",
		remove: "Odebrat",
		move: "Přesunout",
		show: "Zobrazit",
		hide: "Skrýt",
		reset: "Obnovit výchozí",
		save: "Uložit",
		cancel: "Zrušit",
		discard: "Zahodit",
		keep_editing: "Pokračovat v úpravách",
		discard_question: "Zahodit změny?",
		loading: "Načítání…",
		toggle_code: "Přepnout mezi formulářem a kódem",
		no_card_editor: "Editor karet Home Assistantu tu není k dispozici.",
		section_empty: "Tato sekce je zatím prázdná. Vyplňte ji, nebo ji odeberte.",
		save_failed: "Neuloženo",
		no_connection: "K Home Assistantu se nelze připojit.",
		no_answer: "Home Assistant neodpovídá. Změny se přesto mohly uložit.",
		not_our_dashboard: "Tato stránka už není ovládacím panelem Full House.",
		code_invalid: "Kód této karty zatím není platný. Opravte ho, nebo kartu odeberte.",
		yaml_dashboard: "Tento ovládací panel je uložen v souboru YAML, který Home Assistant nemůže měnit. Nahraďte vyskakovací okna (popups) ve svém souboru tímto:",
		yaml_settings: "Tento ovládací panel je uložen v souboru YAML, který Home Assistant nemůže měnit. Vložte toto na nejvyšší úroveň svého souboru místo případného stávajícího bloku full_house:",
		dashboard_settings: "Nastavení ovládacího panelu",
		strategy_description: "Sestaví se sám z vašich místností a zařízení.",
		card_room_name: "Full House – místnost",
		card_room_description: "Přehledně zobrazí jednu místnost s jejími nejdůležitějšími zařízeními.",
		card_entity_name: "Full House – zařízení",
		card_entity_description: "Zobrazí jedno zařízení s jeho obvyklým ovládáním.",
		card_devices_name: "Full House – seznam zařízení",
		card_devices_description: "Zobrazí seznam zařízení s jejich spínači a ovládacími prvky.",
		card_heading_name: "Full House – nadpis",
		card_heading_description: "Zobrazí nadpis skupiny karet.",
		card_header_name: "Full House – záhlaví",
		card_header_description: "Zobrazí pozdrav nebo místnost a to, co je právě důležité.",
		card_active_name: "Full House – právě aktivní",
		card_active_description: "Zobrazí vše, co právě běží, kromě světel.",
		card_hints_name: "Full House – upozornění",
		card_hints_description: "Zobrazí, co vyžaduje pozornost: nebezpečí, poruchy, údržbu, rostliny a slabé baterie.",
		general: "Obecné",
		title: "Titulek",
		name: "Název",
		icon: "Ikona",
		path: "Adresa",
		style: "Styl",
		style_lamplight: "Světlo lamp – místnosti září ve světle svých lamp",
		style_rooms: "Barvy místností – každá místnost má svou",
		style_sky: "Obloha – na pozadí oblohy podle denní doby",
		style_focus: "Jednoduchý – jedna barva pro vše, co je zapnuté",
		style_theme: "Motiv – v barvách vašeho motivu Home Assistantu",
		accent_color: "Barva toho, co je zapnuté",
		standard_color: "Standardní barva",
		theme_color: "Použít barvu motivu místo barev lamp",
		weather: "Počasí",
		rooms_note: "Nové místnosti se objeví samy. Jakmile je seřadíte, bude první z nich největší.",
		rooms_note_taken_over: "Místnosti si na ovládacím panelu uspořádáváte sami. Název, ikona a barva platí pro všechny karty.",
		no_rooms: "Zatím žádné místnosti. Přiřaďte svá zařízení k oblastem v Home Assistantu.",
		room_color: "Barva (viditelná ve stylech Světlo lamp a Barvy místností)",
		automatic_color: "Automatická barva",
		sort_by_name: "Seřadit podle názvu",
		hidden_devices: "Skrytá zařízení",
		hidden_note: "Tyto entity se na ovládacím panelu nikde neobjeví.",
		hidden_note_taken_over: "Tyto entity chybí v počtech, vyskakovacích oknech a automatických tlačítkách. Ze seznamů na svých stránkách je odeberte sami.",
		left_out_hints: "Vynechaná upozornění",
		left_out_hints_note: "Upozornění na tyto entity se nezobrazují, například na baterii, díl nebo rostlinu. Nebezpečí se zobrazí vždy.",
		pages_note: "Vaše vlastní stránky. Zobrazuje je i lišta dole.",
		add_page: "Přidat stránku",
		new_page: "Nová stránka",
		sections_note: "Tato stránka se skládá ze sekcí. Její obsah změníte v kódu ovládacího panelu.",
		popups: "Vyskakovací okna",
		popups_note: "Zde změníte titulek a ikonu. Chcete-li změnit obsah, otevřete okno na ovládacím panelu a zvolte „Přizpůsobit vyskakovací okno“.",
		add_popup_device: "Přidat pro zařízení",
		add_popup_kind: "Přidat pro všechna zařízení určitého druhu",
		reset_content: "Obnovit výchozí obsah",
		no_form: "Formulář tu není k dispozici. Změňte nastavení v kódu ovládacího panelu.",
		not_applied: "Poslední změna zatím neplatí: {details}",
		pages: "Stránky",
		bar: "Lišta",
		bar_home: "Domů",
		bar_note: "Lišta dole přepíná mezi těmito stránkami. „Domů“ je vždy první. Skrytá stránka chybí jen v liště.",
		bar_empty: "Lišta se objeví, jakmile bude kromě „Domů“ ještě nějaká stránka.",
		default_order: "Výchozí pořadí",
		program: "Program",
		phase: "Fáze",
		resume: "Pokračovat",
		unloaded: "Vyloženo",
		program_running: "Běží",
		program_paused: "Pozastaveno",
		program_waiting: "Spustí se později",
		program_finished: "Dokončeno",
		program_stopped: "Zastaveno",
		program_off: "Vypnuto",
		done_at: "dokončení {time}",
		title_done_at: "Dokončení",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} bez spojení",
			few: "{count} bez spojení",
			many: "{count} bez spojení",
			other: "{count} bez spojení"
		},
		title_not_reachable: "Bez spojení",
		device_not_reachable: "Bez spojení",
		count_need_you: {
			one: "{count} vyžaduje pozornost",
			few: "{count} vyžadují pozornost",
			many: "{count} vyžaduje pozornost",
			other: "{count} vyžaduje pozornost"
		},
		need_you_names: {
			one: "pozornost vyžaduje: {names}",
			few: "pozornost vyžadují: {names}",
			many: "pozornost vyžadují: {names}",
			other: "pozornost vyžadují: {names}"
		},
		title_needs_you: "Vyžaduje pozornost",
		all_done: "Vše hotovo",
		maintenance_due: "Je čas na údržbu",
		part_left: "zbývá {amount}",
		part_used: "spotřebováno {amount}",
		needs_care: "Potřebuje péči",
		plant_moisture_low: "Příliš nízká vlhkost půdy",
		plant_moisture_high: "Příliš vysoká vlhkost půdy",
		plant_conductivity_low: "Příliš málo živin",
		plant_conductivity_high: "Příliš mnoho živin",
		plant_temperature_low: "Příliš nízká teplota",
		plant_temperature_high: "Příliš vysoká teplota",
		plant_humidity_low: "Příliš nízká vlhkost vzduchu",
		plant_humidity_high: "Příliš vysoká vlhkost vzduchu",
		plant_brightness_low: "Příliš málo světla",
		plant_brightness_high: "Příliš mnoho světla",
		device_battery_low: "Slabá baterie",
		all_closed: "Vše zavřeno",
		count_watched: {
			one: "{count} pod dohledem",
			few: "{count} pod dohledem",
			many: "{count} pod dohledem",
			other: "{count} pod dohledem"
		},
		door_open: "Otevřené dveře",
		window_open: "Otevřené okno",
		door_lock_silent: "Zámek bez spojení",
		door_opener_silent: "Pohon bez spojení",
		door_contact_silent: "Senzor otevření bez spojení",
		without_area: "Ostatní",
		no_danger: "Žádné nebezpečí",
		danger_smoke: "Kouř",
		danger_carbon_monoxide: "Oxid uhelnatý",
		danger_gas: "Plyn",
		danger_moisture: "Voda",
		danger_alarm: "Poplach",
		topic_household: "Domácnost",
		topic_security: "Zabezpečení",
		topic_home: "Doma",
		topics: "Témata",
		people: "Osoby",
		at_home: "doma",
		away: "mimo domov",
		name_at_home: "{name} je doma",
		name_away: "{name} je mimo domov",
		count_at_home: {
			one: "{count} doma",
			few: "{count} doma",
			many: "{count} doma",
			other: "{count} doma"
		},
		nobody_home: "Nikdo není doma",
		count_unsure: {
			one: "{count} nejistá",
			few: "{count} nejisté",
			many: "{count} nejisté",
			other: "{count} nejistých"
		},
		not_sure: "Není jisté",
		not_assigned: "Nepřiřazeno",
		assign_devices: "Přiřaďte svá zařízení k oblastem v Home Assistantu a stanou se z nich místnosti.",
		devices_without_room: {
			one: "{count} zařízení bez místnosti",
			few: "{count} zařízení bez místnosti",
			many: "{count} zařízení bez místnosti",
			other: "{count} zařízení bez místnosti"
		},
		done: "Hotovo",
		reachable_again: "Spojení obnoveno",
		detectors: "Detektory",
		all_day: "Celý den",
		tomorrow: "Zítra",
		in_minutes: "za {value} min",
		in_hours: "za {value} h",
		today: "Dnes",
		open_tasks: {
			one: "{count} nesplněný úkol",
			few: "{count} nesplněné úkoly",
			many: "{count} nesplněného úkolu",
			other: "{count} nesplněných úkolů"
		},
		overdue: "Po termínu",
		no_date: "Bez termínu",
		nothing_planned: "Nic v plánu",
		no_open_tasks: "Žádné nesplněné úkoly",
		calendar_unreadable: "Některý kalendář nelze načíst",
		tasks_unreadable: "Úkoly nelze načíst",
		list_unreadable: "Tento seznam nelze načíst",
		next_days: "Příštích sedm dní",
		more_events: {
			one: "a ještě {count}",
			few: "a ještě {count}",
			many: "a ještě {count}",
			other: "a ještě {count}"
		},
		more_tasks: {
			one: "a ještě {count}",
			few: "a ještě {count}",
			many: "a ještě {count}",
			other: "a ještě {count}"
		},
		more_hints: {
			one: "a ještě {count}",
			few: "a ještě {count}",
			many: "a ještě {count}",
			other: "a ještě {count}"
		},
		parts_and_more: {
			one: "{first} a ještě {count}",
			few: "{first} a ještě {count}",
			many: "{first} a ještě {count}",
			other: "{first} a ještě {count}"
		},
		sources_and_more: {
			one: "{first} a ještě {count}",
			few: "{first} a ještě {count}",
			many: "{first} a ještě {count}",
			other: "{first} a ještě {count}"
		},
		more_devices: {
			one: "a ještě {count}",
			few: "a ještě {count}",
			many: "a ještě {count}",
			other: "a ještě {count}"
		},
		leave_out: "Vynechat",
		level_left: "Kolik zbývá",
		level_used: "Kolik je spotřebováno",
		add_switch: "Přidat spínač",
		remove_switch: "Odebrat spínač",
		found: "Co bylo nalezeno",
		found_note: "Toto vybral ovládací panel sám. Zde vidíte proč a můžete výběr opravit. Vaše volba se uloží hned. Co zde vynecháte, zůstane ve své místnosti.",
		found_note_read: "Toto vybral ovládací panel sám. Zde vidíte proč. Změnit to mohou jen správci.",
		found_note_read_by_hand: "Toto je výsledek automatického výběru. Změnit to mohou jen správci. Nové dlaždice, karty a stránky se už neobjevují samy, protože se tento ovládací panel upravuje ručně.",
		found_note_editing: "Toto je výsledek automatického výběru. Chcete-li ho zde opravit, dokončete úpravy ovládacího panelu.",
		found_note_fixed: "Tento ovládací panel nemá vlastní nastavení, takže zde nelze nic vybírat. Stránka ukazuje výsledek automatického výběru.",
		found_note_by_hand: "Toto je výsledek automatického výběru. Můžete ho opravit a vaše volba bude hned platit pro karty, které na ovládacím panelu máte. Nové dlaždice, karty a stránky se už neobjevují samy, protože panel nyní upravujete ručně.",
		found_no_tile: "Váš ovládací panel nemá pro tato zařízení dlaždici ani seznam tématu Zabezpečení nebo Domácnost, který by je vždy zobrazoval. Co má místnost, zůstává v ní.",
		found_no_tile_but_header: "Váš ovládací panel nemá pro tato zařízení dlaždici ani seznam tématu Zabezpečení nebo Domácnost, který by je vždy zobrazoval. Co má místnost, zůstává v ní. Když tato zařízení vyžadují pozornost, upozorní na to karta záhlaví.",
		found_no_tile_but_header_and_hints: "Váš ovládací panel nemá pro tato zařízení dlaždici ani seznam tématu Zabezpečení nebo Domácnost, který by je vždy zobrazoval. Co má místnost, zůstává v ní. Když tato zařízení vyžadují pozornost, upozorní na to karta záhlaví a karta upozornění.",
		found_alone: "Jediné zařízení nedostane vlastní téma. Zůstává ve své místnosti, a když vyžaduje pozornost, dozvíte se to na domovské stránce.",
		found_nothing: "Pro témata se zatím nic nenašlo. Pračky, okna, rostliny, kalendáře a podobně se tu objeví samy.",
		found_suggested: "Mohlo by se hodit",
		found_suggested_note: "Toto ovládací panel rozpoznal, ale neví, zda to chcete vidět.",
		field_activity: "Aktivita",
		field_health: "Zdraví",
		field_technology: "Technika",
		field_development: "Vývoj",
		field_energy: "Energie",
		field_media: "Média",
		field_environment: "Prostředí",
		found_recognised: "Rozpoznáno, stránka přibude později",
		found_accepted: "Přijato, stránka přibude později",
		found_left_out_with_field: "Vynecháno spolu se svou kategorií",
		found_private_device: "Soukromé zařízení",
		found_no_page: "Zatím bez stránky",
		found_browser: "Prohlížeč, který zobrazuje ovládací panel",
		found_browsers: {
			one: "{count} prohlížeč",
			few: "{count} prohlížeče",
			many: "{count} prohlížeče",
			other: "{count} prohlížečů"
		},
		found_field_sources: {
			one: "{count} zdroj",
			few: "{count} zdroje",
			many: "{count} zdroje",
			other: "{count} zdrojů"
		},
		found_field_devices: {
			one: "{count} zařízení nebo projekt",
			few: "{count} zařízení nebo projekty",
			many: "{count} zařízení nebo projektu",
			other: "{count} zařízení nebo projektů"
		},
		found_integrations: {
			one: "{count} integrace, {things}",
			few: "{count} integrace, {things}",
			many: "{count} integrace, {things}",
			other: "{count} integrací, {things}"
		},
		found_measures: "Měří {what}, nehodí se k žádnému tématu",
		class_volume_storage: "úroveň naplnění",
		class_volume: "objem",
		class_volume_flow_rate: "průtok",
		class_water: "spotřebu vody",
		class_gas: "spotřebu plynu",
		class_monetary: "náklady",
		class_ph: "pH",
		class_precipitation: "srážky",
		class_pressure: "tlak",
		found_where: "Kam to patří?",
		leave_all_out: "Vynechat vše",
		add_source: "Přidat",
		found_shown: "Zobrazeno",
		found_none: "Zatím nic",
		found_unsure: "Nejisté",
		found_unsure_note: "Toto ovládací panel rozpoznal jen zčásti, a proto to v tématech nepoužívá. Klepnutím na název si zařízení prohlédnete.",
		found_sockets: "Zásuvky spotřebičů",
		found_sockets_note: "Tyto zásuvky a spínače měří spotřebu, nebo spínají jiné, které ji měří. Samy spínají spotřebič s programem, nebo ho možná napájejí, protože jsou oba ve stejné místnosti nebo jeden z nich žádnou nemá. Dokud nezvolíte jinak, nemají jejich karty spínač, protože by jediné klepnutí mohlo přerušit program. Se spínačem na kartě se klepnutím spíná bez dotazu.",
		found_left_out: "Vynecháno",
		found_program: "Pracuje podle programu",
		found_cleans: "Uklízí samostatně",
		found_mows: "Seká trávu samostatně",
		found_wears: "Má díly k výměně",
		found_part: "Díl k výměně",
		found_opens: "Může zůstat otevřené",
		found_guards: "Střeží domov",
		found_danger: "Varuje před nebezpečím",
		found_care: "Rostlina, o kterou se pečuje",
		found_events: "Kalendář",
		found_tasks: "Seznam úkolů",
		found_person: "Osoba",
		found_chosen: "Vybráno vámi",
		found_read_left: "Čte se jako to, co zbývá",
		found_read_used: "Čte se jako to, co je spotřebováno",
		found_no_switch: "Bez spínače na kartě",
		found_has_switch: "Spínač na kartě",
		found_ask_level: "Udává tato hodnota, kolik z dílu zbývá, nebo kolik je spotřebováno? Co zbývá, časem klesá, co je spotřebováno, roste.",
		found_ask_building: "Je to okno nebo dveře vašeho domova? Může to patřit i k zařízení, například k lednici, nebo k autu.",
		found_ask_program: "Je to domácí spotřebič, například pračka? Může to být i tiskárna nebo počítač.",
		found_by_user: "Vynecháno vámi",
		found_default_list: "Tento seznam vytváří Home Assistant sám. V tématu Dnes se objeví, jakmile bude k dispozici kalendář nebo jiný seznam.",
		found_today_gone: "Váš ovládací panel už nemá kartu pro dnešek",
		found_too_many: "Tato služba jich má více než {count} a zobrazuje se jen prvních {count}",
		found_counting: "Čísla týdnů a podobné položky se vynechávají",
		found_only_counts: "Jen počítá dny, například pracovní, a neobsahuje vaše události",
		found_schedule: "Časový plán zařízení, ne váš kalendář",
		found_mirror: "Úkoly tu nelze zároveň přidávat i mazat, takže jde nejspíš jen o kopii úkolů z jiné služby",
		found_service: "Patří ke službě, ne k zařízení ve vaší domácnosti",
		found_topic_hidden: "Toto téma je skryté v kódu ovládacího panelu, v části topics: hide",
		found_no_topic: "Chcete to vidět, ale zatím pro to není žádné téma",
		found_presence_automatic: "Automaticky",
		found_presence_asked: "Tento pomocník říká, zda je někdo doma. Koho se týká? Vynechte ho, pokud se netýká nikoho konkrétního.",
		found_presence_for: "Nyní říká, zda je {name} doma",
		found_helpers: {
			one: "{count} pomocník pro přítomnost",
			few: "{count} pomocníci pro přítomnost",
			many: "{count} pomocníka pro přítomnost",
			other: "{count} pomocníků pro přítomnost"
		},
		found_checking: "Zdroje se ověřují",
		found_source: "Zdroj: {name}",
		found_combines: "Spojuje více zdrojů",
		found_helper: "Pomocník pro přítomnost",
		found_agreed: "Spolehlivé zdroje se shodují",
		found_steady: "Stabilní, změny za 7 dní: {count}",
		found_used: "Používá to automatizace nebo pomocník",
		found_disputed: "Není jisté, zdroje si odporují",
		found_person_itself: "Osoba v Home Assistant",
		found_source_unknown: "teď nic nehlásí",
		found_source_stale: "déle než den žádná nová poloha",
		found_source_jumpy: {
			one: "mění se příliš často, {count}× za 7 dní",
			few: "mění se příliš často, {count}× za 7 dní",
			many: "mění se příliš často, {count}× za 7 dní",
			other: "mění se příliš často, {count}× za 7 dní"
		},
		found_source_no_history: "méně než dva dny historie",
		found_now_in: "Nyní zobrazeno v",
		found_now_without_tile: "Nyní zahrnuto, bez vlastní dlaždice",
		found_now_left_out: "Nyní vynecháno",
		found_with_device: "Vynecháno spolu se zařízením",
		found_settled: "Vyřešeno jinou volbou",
		found_not_saved: "Neuloženo, viz níže",
		found_yaml: "Tento ovládací panel je uložen v souboru YAML, který Home Assistant nemůže měnit. Vložte toto do svého souboru pod strategy:, místo topics, pokud tam už je.",
		found_same_kind: "{things} stejného druhu",
		found_programs: {
			one: "{count} spotřebič",
			few: "{count} spotřebiče",
			many: "{count} spotřebiče",
			other: "{count} spotřebičů"
		},
		found_cleaners: {
			one: "{count} robot",
			few: "{count} roboti",
			many: "{count} robota",
			other: "{count} robotů"
		},
		found_worn: {
			one: "{count} zařízení s díly k výměně",
			few: "{count} zařízení s díly k výměně",
			many: "{count} zařízení s díly k výměně",
			other: "{count} zařízení s díly k výměně"
		},
		found_parts: {
			one: "{count} díl k výměně",
			few: "{count} díly k výměně",
			many: "{count} dílu k výměně",
			other: "{count} dílů k výměně"
		},
		found_openings: {
			one: "{count} okno, dveře nebo zámek",
			few: "{count} okna, dveře a zámky",
			many: "{count} okna, dveří a zámku",
			other: "{count} oken, dveří a zámků"
		},
		found_alarms: {
			one: "{count} alarm",
			few: "{count} alarmy",
			many: "{count} alarmu",
			other: "{count} alarmů"
		},
		found_detectors: {
			one: "{count} detektor",
			few: "{count} detektory",
			many: "{count} detektoru",
			other: "{count} detektorů"
		},
		found_plants: {
			one: "{count} rostlina",
			few: "{count} rostliny",
			many: "{count} rostliny",
			other: "{count} rostlin"
		},
		found_calendars: {
			one: "{count} kalendář",
			few: "{count} kalendáře",
			many: "{count} kalendáře",
			other: "{count} kalendářů"
		},
		found_lists: {
			one: "{count} seznam úkolů",
			few: "{count} seznamy úkolů",
			many: "{count} seznamu úkolů",
			other: "{count} seznamů úkolů"
		},
		found_contacts: {
			one: "{count} senzor otevření",
			few: "{count} senzory otevření",
			many: "{count} senzoru otevření",
			other: "{count} senzorů otevření"
		},
		found_socket_list: {
			one: "{count} zásuvka",
			few: "{count} zásuvky",
			many: "{count} zásuvky",
			other: "{count} zásuvek"
		},
		found_people: {
			one: "{count} osoba",
			few: "{count} osoby",
			many: "{count} osoby",
			other: "{count} osob"
		},
		found_devices: {
			one: "{count} zařízení",
			few: "{count} zařízení",
			many: "{count} zařízení",
			other: "{count} zařízení"
		},
		found_entities: {
			one: "{count} entita",
			few: "{count} entity",
			many: "{count} entity",
			other: "{count} entit"
		},
		further_values: {
			one: "{count} další hodnota",
			few: "{count} další hodnoty",
			many: "{count} další hodnoty",
			other: "{count} dalších hodnot"
		},
		of_integrations: {
			one: "{values} z {count} integrace",
			few: "{values} ze {count} integrací",
			many: "{values} z {count} integrace",
			other: "{values} z {count} integrací"
		},
		and_without_integration: {
			one: "{values} a {count} bez integrace",
			few: "{values} a {count} bez integrace",
			many: "{values} a {count} bez integrace",
			other: "{values} a {count} bez integrace"
		},
		without_integration: "Bez integrace",
		found_rest_note: "Pro tyto položky nemají témata využití. Patří k nim i světla, topení a další zařízení z vašich místností, která tam zůstávají. Ostatní, například hodnoty z telefonu, tabletu nebo auta, o vašem domově moc neříkají a zde se jen počítají. Není to chyba.",
		found_link_note: "Podívejte se, proč se něco zobrazuje nebo vynechává, a opravte to.",
		found_unsaved: "Nejdříve uložte změny. Otevřením této stránky o ně přijdete.",
		room: "Místnost",
		entity: "Entita",
		attribute: "Atribut",
		attribute_note: "Prázdné: stav",
		room_note: "Místnosti jsou oblasti se zařízeními v Home Assistantu",
		as_room: "Prázdné: jako u místnosti",
		as_device: "Prázdné: jako u zařízení",
		room_color_note: "Bez výběru: jako u místnosti. Styly Obloha, Jednoduchý a Motiv barvy místností nezobrazují.",
		wide: "Dvojnásobná šířka",
		subtitle: "Druhý řádek",
		subtitle_note: "Prázdné: co se v místnosti děje, například „2 světla svítí“",
		subtitle_entity: "Druhý řádek z entity",
		subtitle_entity_note: "Zobrazí se, když je text výše prázdný",
		hide_subtitle: "Skrýt druhý řádek",
		value_entity: "Hodnota vpravo nahoře",
		value_note: "Prázdné: teplota v místnosti",
		hide_value: "Skrýt hodnotu",
		buttons: "Tlačítka (bez vlastních: automatický výběr)",
		hide_buttons: "Skrýt tlačítka",
		buttons_take_over: "Začít od automatického výběru",
		buttons_automatic: "Zpět na automatický výběr",
		tap: "Klepnutí",
		tap_room_note: "Výchozí: otevře stránku místnosti, nebo vyskakovací okno s jejími zařízeními, pokud stránka není",
		tap_button_note: "Výchozí: přepne světlo, spustí scénu nebo skript, stiskne tlačítko a u všeho ostatního otevře vyskakovací okno. Podržení otevře vyskakovací okno v prohlížečích, které ho hlásí.",
		tap_device_note: "Výchozí: otevře vyskakovací okno",
		device_name_note: "Prázdné: název zařízení bez názvu jeho místnosti",
		robots: "Všichni roboti",
		robots_note: "Roboti, kteří vysávají, vytírají nebo sekají trávu, podle výběru v části „Co bylo nalezeno“. Výběrem zařízení výše se tato volba vypne.",
		full_name: "Zobrazit celý název",
		full_name_note: "I s názvem místnosti",
		device_color_note: "Bez výběru: barva zařízení. Styly Jednoduchý a Motiv si ponechávají vlastní barvu.",
		hide_control: "Skrýt posuvník a tlačítka",
		hide_control_note: "Spínač zůstane",
		areas_note: "Prázdné: všechny místnosti",
		exclude: "Nikdy nezobrazovat",
		header_room_note: "Prázdné: pozdrav a stav celého domova",
		greeting_note: "Prázdné: pozdrav",
		hide_date: "Skrýt datum",
		hide_chips: "Skrýt pod titulkem",
		hide_chips_note: "Ostatní se objeví, když mají co sdělit",
		chip_people: "Kdo je doma",
		chip_dark_mode: "Přepínač světlého a tmavého režimu",
		chip_hints: "Upozornění (když je jejich karta níže)",
		chip_problems: "Problémy (bez karty upozornění)",
		chip_openings: "Otevřená okna a dveře",
		chip_device: "Zařízení, která vyžadují pozornost nebo jsou bez spojení",
		chip_batteries: "Slabé baterie (bez karty upozornění)",
		chip_temperature: "Teplota",
		chip_humidity: "Vlhkost",
		chip_presence: "Přítomnost",
		hints_card_note: "Tato karta nemá vlastní nastavení. Co vynecháte v nastavení ovládacího panelu, chybí i zde.",
		heading: "Nadpis",
		config_required: "chybí",
		config_view: "potřebuje titulek",
		config_view_content: "potřebuje buď karty (cards), nebo sekce (sections) a odpovídající typ; panely a strategie nejsou možné",
		config_view_segment: "musí být text z písmen (bez diakritiky), číslic, \"-\" a \"_\", například energie; čísla nejsou možná",
		config_view_reserved: "nesmí začínat na \"room-\" ani být cestou tématu, například topic-today; tyto cesty patří místnostem a tématům",
		config_view_path: "se opakuje; každá stránka potřebuje vlastní cestu",
		config_style: "musí být lamplight, rooms, sky, focus nebo theme",
		config_list: "musí být seznam",
		config_color: "musí mít tvar \"90, 160, 110\"",
		config_section: "musí být název nebo sekce s typem",
		config_section_name: "musí být controls, members, upkeep, history, device nebo sekce s typem",
		config_section_type: "má neznámý typ; použijte cards, entities nebo text",
		config_cards: "potřebuje seznam karet",
		config_entities: "potřebuje seznam entit, například light.kitchen",
		config_topics: "potřebuje položky jako show, leave_out nebo hide",
		config_presence: "potřebuje položky jako person.ada: binary_sensor.ada_home",
		config_fields: "potřebuje položky jako development: show nebo health: leave_out",
		config_sources: "potřebuje položky jako github: development nebo github: leave_out",
		config_hints: "potřebuje položku leave_out",
		config_topic: "smí obsahovat jen today, household a security",
		config_bar: "potřebuje položky jako hide nebo order",
		config_paths: "musí být seznam cest jako topic-today",
		config_text: "potřebuje text",
		config_flag: "musí být true nebo false",
		config_entity: "potřebuje entitu, například light.kitchen",
		config_areas: "potřebuje seznam ID oblastí",
		config_action: "potřebuje akci, například action: toggle",
		config_buttons: "potřebuje seznam položek s entitou",
		config_list_of: "musí být seznam složený z:"
	};
})), 
// src/core/locales/da.ts
gr, _r = e((() => {
	gr = {
		home: "Hjem",
		rooms: "Rum",
		good_morning: "Godmorgen",
		good_afternoon: "Hej",
		good_evening: "Godaften",
		good_night: "Godnat",
		lights: "Lys",
		climate: "Klima",
		covers: "Gardiner og persienner",
		media: "Medier",
		devices: "Enheder",
		sensors: "Sensorer",
		no_robots: "Ingen robotter i øjeblikket",
		no_devices_left: "Her er ikke flere maskiner eller robotter",
		devices_missing: "Vælg enheder",
		room_missing: "Vælg et rum",
		room_unknown: "Rummet findes ikke længere",
		room_empty: "Rummet er skjult eller har ingen enheder at vise",
		all_good: "Alt er i orden",
		switch_to_dark: "Skift til mørk tilstand",
		switch_to_light: "Skift til lys tilstand",
		count_batteries_low: {
			one: "{count} lavt batteri",
			other: "{count} lave batterier"
		},
		title_batteries_low: {
			one: "Lavt batteri",
			other: "Lave batterier"
		},
		count_problems: {
			one: "{count} problem",
			other: "{count} problemer"
		},
		title_problems: {
			one: "Problem",
			other: "Problemer"
		},
		lights_on: {
			one: "{count} lampe tændt",
			other: "{count} lamper tændt"
		},
		title_lights_on: {
			one: "Tændt lampe",
			other: "Tændte lamper"
		},
		count_open: {
			one: "{count} åben",
			other: "{count} åbne"
		},
		title_open: "Åbent",
		count_hints: {
			one: "{count} meddelelse",
			other: "{count} meddelelser"
		},
		no_hints: "Ingen meddelelser lige nu",
		count_suggestions: {
			one: "{count} forslag",
			other: "{count} forslag"
		},
		part_due: "{part}: tid til vedligeholdelse",
		show_less: "Vis færre",
		active_now: "Aktivt nu",
		nothing_active: "Intet er aktivt lige nu",
		all_lights_off: "Sluk alt lys",
		devices_on: {
			one: "{count} enhed tændt",
			other: "{count} enheder tændt"
		},
		all_off: "Alt er slukket",
		heating_on: "Varmen er tændt",
		climate_on: "Klima tændt",
		media_on: "Medier tændt",
		brightness: "Lysstyrke",
		color_temperature: "Farvetemperatur",
		color: "Farve",
		color_orange: "Orange",
		color_red: "Rød",
		color_purple: "Lilla",
		color_blue: "Blå",
		color_turquoise: "Turkis",
		color_green: "Grøn",
		history: "Historik",
		controls: "Betjening",
		single_lights: "Enkelte lamper",
		also_on_device: "Mere fra denne enhed",
		close: "Luk",
		back: "Tilbage",
		more: "Detaljer i Home Assistant",
		presence_on: "Nogen er her",
		presence_off: "Tomt",
		unavailable: "Utilgængelig",
		increase: "Varmere",
		decrease: "Køligere",
		card_failed: "Kortet kunne ikke vises",
		now: "Nu",
		now_degrees: "Nu {value}",
		target_temperature: "Måltemperatur",
		heat_to: "Varm op til",
		cool_to: "Køl ned til",
		fan_speed: "Blæserhastighed",
		preset: "Forudindstilling",
		swing: "Luftretning",
		position: "Position",
		tilt: "Hældning",
		open: "Åbn",
		close_cover: "Luk",
		stop: "Stop",
		play: "Afspil",
		pause: "Pause",
		start: "Start",
		previous: "Forrige",
		next: "Næste",
		volume: "Lydstyrke",
		mute: "Slå lyden fra",
		muted: "Lydløs",
		louder: "Skru op",
		quieter: "Skru ned",
		source: "Kilde",
		return_home: "Tilbage til dock",
		locate: "Lokalisér",
		rooms_to_clean: "Rengør enkelte rum",
		clean_rooms: "Rengør valgte rum",
		rooms_not_assigned: "Hvis du vil rengøre enkelte rum, skal du knytte støvsugerens rum til dine områder i dens indstillinger i Home Assistant.",
		empty_dustbin: "Tøm beholderen",
		wash_mop: "Vask moppen",
		dry_mop: "Tør moppen",
		clean_station: "Rengør stationen",
		upkeep: "Vedligeholdelse",
		part_replaced: "Nulstil",
		part_replaced_confirm: "Tryk igen",
		suction: "Sugestyrke",
		battery: "Batteri",
		lock: "Lås",
		unlock: "Lås op",
		unlock_confirm: "Tryk igen for at låse op",
		lock_needs_code: "Låsen kræver en kode. Åbn detaljerne i Home Assistant for at betjene den.",
		turn_on: "Tænd",
		turn_off: "Sluk",
		turn_off_confirm: "Tryk igen for at slukke",
		edit_popup: "Tilpas pop op-vindue",
		applies_to: "Gælder for",
		only_this_device: "Kun denne enhed",
		all_of_kind: "Alle enheder af denne slags",
		others_keep_own: "Enheder, der beholder deres eget indhold",
		add_text: "Tekst",
		add_entities: "Entiteter",
		add_cards: "Kort",
		add_another_card: "Endnu et kort",
		text: "Tekst",
		entities: "Entiteter",
		cards: "Kort",
		entities_by_line: "Entiteter, én pr. linje",
		heading_optional: "Overskrift (valgfri)",
		edit: "Redigér",
		remove: "Fjern",
		move: "Flyt",
		show: "Vis",
		hide: "Skjul",
		reset: "Nulstil til standard",
		save: "Gem",
		cancel: "Annullér",
		discard: "Kassér",
		keep_editing: "Fortsæt redigering",
		discard_question: "Vil du kassere dine ændringer?",
		loading: "Indlæser …",
		toggle_code: "Skift mellem formular og kode",
		no_card_editor: "Home Assistants korteditor er ikke tilgængelig her.",
		section_empty: "Dette afsnit er stadig tomt. Udfyld det, eller fjern det.",
		save_failed: "Ikke gemt",
		no_connection: "Der er ingen forbindelse til Home Assistant.",
		no_answer: "Home Assistant svarer ikke. Ændringerne er måske gemt alligevel.",
		not_our_dashboard: "Denne side er ikke længere et Full House-betjeningspanel.",
		code_invalid: "Kortets kode er ikke gyldig endnu. Ret den, eller fjern kortet.",
		yaml_dashboard: "Dette betjeningspanel ligger i en YAML-fil, som Home Assistant ikke kan ændre. Erstat pop op-vinduerne i din fil med dette:",
		yaml_settings: "Dette betjeningspanel ligger i en YAML-fil, som Home Assistant ikke kan ændre. Indsæt dette på øverste niveau i din fil i stedet for en eventuel eksisterende blok full_house:",
		dashboard_settings: "Indstillinger for betjeningspanel",
		strategy_description: "Bygger sig selv op ud fra dine rum og enheder.",
		card_room_name: "Full House Rum",
		card_room_description: "Viser et rum og dets vigtigste enheder i ét overblik.",
		card_entity_name: "Full House Enhed",
		card_entity_description: "Viser en enhed med dens sædvanlige betjening.",
		card_devices_name: "Full House Enhedsliste",
		card_devices_description: "Viser en liste over enheder med deres afbrydere og betjening.",
		card_heading_name: "Full House Overskrift",
		card_heading_description: "Viser titlen på en gruppe kort.",
		card_header_name: "Full House Sidehoved",
		card_header_description: "Viser en hilsen eller et rum med det, der er vigtigt lige nu.",
		card_active_name: "Full House Aktivt nu",
		card_active_description: "Viser alt undtagen lys, der er i gang lige nu.",
		card_hints_name: "Full House Meddelelser",
		card_hints_description: "Viser det, der har brug for dig: farer, fejl, vedligeholdelse, planter og lave batterier.",
		general: "Generelt",
		title: "Titel",
		name: "Navn",
		icon: "Ikon",
		path: "Adresse",
		style: "Stil",
		style_lamplight: "Lampelys – rummene gløder i skæret fra deres lamper",
		style_rooms: "Rumfarver – hvert rum har sin egen",
		style_sky: "Himmel – med himlen på det tidspunkt af dagen som baggrund",
		style_focus: "Enkel – én farve til det, der er tændt",
		style_theme: "Tema – i farverne fra dit Home Assistant-tema",
		accent_color: "Farve på det, der er tændt",
		standard_color: "Standardfarve",
		theme_color: "Brug temaets farve i stedet for lampernes",
		weather: "Vejr",
		rooms_note: "Nye rum dukker op af sig selv. Når du har sorteret dem, er det første størst.",
		rooms_note_taken_over: "Du placerer selv rummene på betjeningspanelet. Navn, ikon og farve gælder for alle kort.",
		no_rooms: "Ingen rum endnu. Knyt dine enheder til områder i Home Assistant.",
		room_color: "Farve (ses i Lampelys og Rumfarver)",
		automatic_color: "Automatisk farve",
		sort_by_name: "Sortér efter navn",
		hidden_devices: "Skjulte enheder",
		hidden_note: "Disse entiteter vises ingen steder på betjeningspanelet.",
		hidden_note_taken_over: "Disse entiteter tælles ikke med og mangler i pop op-vinduer og blandt automatiske knapper. Du skal selv fjerne dem fra lister på dine sider.",
		left_out_hints: "Udeladte meddelelser",
		left_out_hints_note: "Meddelelser om disse entiteter vises ikke, for eksempel om et batteri, en del eller en plante. Farer vises altid.",
		pages_note: "Dine egne sider. Menulinjen nederst viser dem også.",
		add_page: "Tilføj side",
		new_page: "Ny side",
		sections_note: "Denne side består af afsnit. Ret indholdet i betjeningspanelets kode.",
		popups: "Pop op-vinduer",
		popups_note: "Her retter du titel og ikon. Hvis du vil rette indholdet, skal du åbne pop op-vinduet på betjeningspanelet og vælge ”Tilpas pop op-vindue”.",
		add_popup_device: "Tilføj for en enhed",
		add_popup_kind: "Tilføj for alle enheder af en slags",
		reset_content: "Nulstil indholdet til standard",
		no_form: "Formularen er ikke tilgængelig her. Ret indstillingerne i betjeningspanelets kode.",
		not_applied: "Den seneste ændring gælder ikke endnu: {details}",
		pages: "Sider",
		bar: "Menulinje",
		bar_home: "Start",
		bar_note: "Menulinjen nederst skifter mellem disse sider. »Start« er altid først. En skjult side mangler kun på menulinjen.",
		bar_empty: "Menulinjen vises, så snart der er en side ud over »Start«.",
		default_order: "Standardrækkefølge",
		program: "Program",
		phase: "Fase",
		resume: "Genoptag",
		unloaded: "Tømt",
		program_running: "Kører",
		program_paused: "På pause",
		program_waiting: "Starter senere",
		program_finished: "Færdig",
		program_stopped: "Stoppet",
		program_off: "Slukket",
		done_at: "færdig kl. {time}",
		title_done_at: "Færdig kl.",
		minutes_left: "{value} min.",
		hours_left: "{value} t.",
		count_not_reachable: {
			one: "{count} kan ikke nås",
			other: "{count} kan ikke nås"
		},
		title_not_reachable: "Kan ikke nås",
		device_not_reachable: "Kan ikke nås",
		count_need_you: {
			one: "{count} har brug for dig",
			other: "{count} har brug for dig"
		},
		need_you_names: {
			one: "har brug for dig: {names}",
			other: "har brug for dig: {names}"
		},
		title_needs_you: "Har brug for dig",
		all_done: "Alt er klaret",
		maintenance_due: "Trænger til vedligeholdelse",
		part_left: "{amount} tilbage",
		part_used: "{amount} brugt",
		needs_care: "Trænger til pleje",
		plant_moisture_low: "Jorden er for tør",
		plant_moisture_high: "Jorden er for våd",
		plant_conductivity_low: "For lidt næring",
		plant_conductivity_high: "For meget næring",
		plant_temperature_low: "Temperaturen er for lav",
		plant_temperature_high: "Temperaturen er for høj",
		plant_humidity_low: "Luftfugtigheden er for lav",
		plant_humidity_high: "Luftfugtigheden er for høj",
		plant_brightness_low: "For lidt lys",
		plant_brightness_high: "For meget lys",
		device_battery_low: "Lavt batteri",
		all_closed: "Alt er lukket",
		count_watched: {
			one: "{count} overvåges",
			other: "{count} overvåges"
		},
		door_open: "Døren er åben",
		window_open: "Vinduet er åbent",
		door_lock_silent: "Låsen kan ikke nås",
		door_opener_silent: "Portåbneren kan ikke nås",
		door_contact_silent: "Åbningssensoren kan ikke nås",
		without_area: "Øvrige",
		no_danger: "Ingen fare",
		danger_smoke: "Røg",
		danger_carbon_monoxide: "Kulilte",
		danger_gas: "Gas",
		danger_moisture: "Vand",
		danger_alarm: "Alarm",
		topic_household: "Husholdning",
		topic_security: "Sikkerhed",
		topic_home: "Hjemme",
		topics: "Emner",
		people: "Personer",
		at_home: "hjemme",
		away: "ikke hjemme",
		name_at_home: "{name} er hjemme",
		name_away: "{name} er ikke hjemme",
		count_at_home: {
			one: "{count} hjemme",
			other: "{count} hjemme"
		},
		nobody_home: "Ingen hjemme",
		count_unsure: {
			one: "{count} usikker",
			other: "{count} usikre"
		},
		not_sure: "Ikke sikkert",
		not_assigned: "Ikke tildelt",
		assign_devices: "Knyt dine enheder til områder i Home Assistant, så bliver de til rum.",
		devices_without_room: {
			one: "{count} enhed uden rum",
			other: "{count} enheder uden rum"
		},
		done: "Færdig",
		reachable_again: "Kan nås igen",
		detectors: "Detektorer",
		all_day: "Hele dagen",
		tomorrow: "I morgen",
		in_minutes: "om {value} min.",
		in_hours: "om {value} t.",
		today: "I dag",
		open_tasks: {
			one: "{count} åben opgave",
			other: "{count} åbne opgaver"
		},
		overdue: "Overskredet",
		no_date: "Ingen dato",
		nothing_planned: "Intet planlagt",
		no_open_tasks: "Ingen åbne opgaver",
		calendar_unreadable: "En kalender kan ikke læses",
		tasks_unreadable: "Opgaverne kan ikke læses",
		list_unreadable: "Listen kan ikke læses",
		next_days: "De næste syv dage",
		more_events: {
			one: "og {count} mere",
			other: "og {count} mere"
		},
		more_tasks: {
			one: "og {count} mere",
			other: "og {count} mere"
		},
		more_hints: {
			one: "og {count} mere",
			other: "og {count} mere"
		},
		parts_and_more: {
			one: "{first} og {count} mere",
			other: "{first} og {count} mere"
		},
		sources_and_more: {
			one: "{first} og {count} mere",
			other: "{first} og {count} mere"
		},
		more_devices: {
			one: "og {count} mere",
			other: "og {count} mere"
		},
		leave_out: "Udelad",
		level_left: "Det, der er tilbage",
		level_used: "Det, der er brugt",
		add_switch: "Tilføj en afbryder",
		remove_switch: "Fjern afbryderen",
		found: "Hvad der blev fundet",
		found_note: "Det har betjeningspanelet selv valgt. Her kan du se hvorfor, og du kan rette det. Dit valg gemmes med det samme. Det, du udelader her, bliver i sit rum.",
		found_note_read: "Det har betjeningspanelet selv valgt. Her kan du se hvorfor. Kun administratorer kan ændre det.",
		found_note_read_by_hand: "Det her er, hvad det automatiske valg finder. Kun administratorer kan ændre det. Nye fliser, kort og sider dukker ikke længere op af sig selv, fordi dette betjeningspanel redigeres manuelt.",
		found_note_editing: "Det her er, hvad det automatiske valg finder. Afslut redigeringen af betjeningspanelet for at rette det her.",
		found_note_fixed: "Dette betjeningspanel har ingen egne indstillinger, så der kan ikke vælges noget her. Siden viser, hvad det automatiske valg finder.",
		found_note_by_hand: "Det her er, hvad det automatiske valg finder. Du kan rette det, og dit valg gælder med det samme for de kort, der er på dit betjeningspanel. Nye fliser, kort og sider dukker ikke længere op af sig selv, fordi du nu redigerer det manuelt.",
		found_no_tile: "Dit betjeningspanel har ingen flise til disse enheder og ingen liste fra Sikkerhed eller Husholdning, der altid viser dem. Det, der har et rum, bliver dér.",
		found_no_tile_but_header: "Dit betjeningspanel har ingen flise til disse enheder og ingen liste fra Sikkerhed eller Husholdning, der altid viser dem. Det, der har et rum, bliver dér. Sidehovedet siger til, når disse enheder har brug for dig.",
		found_no_tile_but_header_and_hints: "Dit betjeningspanel har ingen flise til disse enheder og ingen liste fra Sikkerhed eller Husholdning, der altid viser dem. Det, der har et rum, bliver dér. Sidehovedet og kortet med meddelelser siger til, når disse enheder har brug for dig.",
		found_alone: "En enkelt enhed får ikke sit eget emne. Den bliver i sit rum, og på startsiden står der, når den har brug for dig.",
		found_nothing: "Der er endnu ikke fundet noget til emnerne. Vaskemaskiner, vinduer, planter, kalendere og lignende dukker op her af sig selv.",
		found_suggested: "Kan være nyttigt",
		found_suggested_note: "Betjeningspanelet har genkendt det her, men ved ikke, om du vil se det.",
		field_activity: "Aktivitet",
		field_health: "Sundhed",
		field_technology: "Teknik",
		field_development: "Udvikling",
		field_energy: "Energi",
		field_media: "Medier",
		field_environment: "Miljø",
		found_recognised: "Genkendt, siden kommer senere",
		found_accepted: "Accepteret, siden kommer senere",
		found_left_out_with_field: "Udeladt sammen med sin kategori",
		found_private_device: "En privat enhed",
		found_no_page: "Endnu uden side",
		found_browser: "En browser, der viser betjeningspanelet",
		found_browsers: {
			one: "{count} browser",
			other: "{count} browsere"
		},
		found_field_sources: {
			one: "{count} kilde",
			other: "{count} kilder"
		},
		found_field_devices: {
			one: "{count} enhed eller projekt",
			other: "{count} enheder eller projekter"
		},
		found_integrations: {
			one: "{count} integration, {things}",
			other: "{count} integrationer, {things}"
		},
		found_measures: "Måler {what}, passer ikke til noget emne",
		class_volume_storage: "fyldningsniveau",
		class_volume: "volumen",
		class_volume_flow_rate: "gennemstrømning",
		class_water: "vandforbrug",
		class_gas: "gasforbrug",
		class_monetary: "omkostninger",
		class_ph: "pH-værdi",
		class_precipitation: "nedbør",
		class_pressure: "tryk",
		found_where: "Hvor hører det til?",
		leave_all_out: "Udelad alle",
		add_source: "Tilføj",
		found_shown: "Vises",
		found_none: "Intet endnu",
		found_unsure: "Usikkert",
		found_unsure_note: "Betjeningspanelet har kun delvist genkendt disse og bruger dem derfor ikke i emnerne. Tryk på et navn for at se nærmere på enheden.",
		found_sockets: "Stikkontakter til maskiner",
		found_sockets_note: "Disse stikkontakter og afbrydere måler strømforbrug eller styrer andre, der gør det. De tænder og slukker selv en maskine, eller forsyner måske en, fordi begge er i samme rum, eller en af dem ikke har noget rum. Hvis du ikke vælger noget, har deres kort ingen afbryder, fordi et enkelt tryk kunne afbryde et program. Med en afbryder på kortet tænder eller slukker et tryk uden at spørge.",
		found_left_out: "Udeladt",
		found_program: "Kører et program",
		found_cleans: "Gør selv rent",
		found_mows: "Slår selv græsset",
		found_wears: "Har sliddele",
		found_part: "Sliddel",
		found_opens: "Kan stå åben",
		found_guards: "Holder øje med hjemmet",
		found_danger: "Advarer om fare",
		found_care: "En plante, der skal passes",
		found_events: "Kalender",
		found_tasks: "Huskeliste",
		found_person: "Person",
		found_chosen: "Valgt af dig",
		found_read_left: "Læses som det, der er tilbage",
		found_read_used: "Læses som det, der er brugt",
		found_no_switch: "Ingen afbryder på kortet",
		found_has_switch: "Afbryder på kortet",
		found_ask_level: "Er det her, hvad der er tilbage af delen, eller hvad der er brugt? Det, der er tilbage, falder med tiden, og det, der er brugt, stiger.",
		found_ask_building: "Er det her et vindue eller en dør i dit hjem? Det kan også høre til en enhed, f.eks. et køleskab eller en bil.",
		found_ask_program: "Er det her en husholdningsmaskine, f.eks. en vaskemaskine? Det kan også være en printer eller en computer.",
		found_by_user: "Udeladt af dig",
		found_default_list: "Home Assistant opretter selv denne liste. Den vises under I dag, så snart der er en kalender eller en anden liste.",
		found_today_gone: "Dit betjeningspanel har ikke længere et kort for i dag",
		found_too_many: "Denne tjeneste har flere end {count} af dem, og kun de første {count} bliver vist",
		found_counting: "Ugenumre og lignende er udeladt",
		found_only_counts: "Tæller kun dage, f.eks. arbejdsdage, og indeholder ingen af dine aftaler",
		found_schedule: "En enheds tidsplan, ikke en af dine kalendere",
		found_mirror: "Du kan ikke både tilføje og slette opgaver her, så listen gentager sandsynligvis bare opgaverne fra en anden tjeneste",
		found_service: "Hører til en tjeneste, ikke til en enhed i dit hjem",
		found_topic_hidden: "Du har skjult dette emne i betjeningspanelets kode under topics: hide",
		found_no_topic: "Du vil gerne se det her, men der er endnu ikke noget emne til det",
		found_presence_automatic: "Automatisk",
		found_presence_asked: "Denne hjælper fortæller, om nogen er hjemme. Hvem gælder det? Udelad den, hvis den ikke gælder nogen bestemt.",
		found_presence_for: "Fortæller nu, om {name} er hjemme",
		found_helpers: {
			one: "{count} hjælper til tilstedeværelse",
			other: "{count} hjælpere til tilstedeværelse"
		},
		found_checking: "Kilderne kontrolleres",
		found_source: "Kilde: {name}",
		found_combines: "Samler flere kilder",
		found_helper: "En hjælper til tilstedeværelse",
		found_agreed: "De pålidelige kilder er enige",
		found_steady: "Stabil, skift på 7 dage: {count}",
		found_used: "Bruges af en automatisering eller en hjælper",
		found_disputed: "Ikke sikkert, kilderne modsiger hinanden",
		found_person_itself: "Person i Home Assistant",
		found_source_unknown: "fortæller ikke noget lige nu",
		found_source_stale: "ingen ny placering i mere end et døgn",
		found_source_jumpy: {
			one: "skifter for ofte, {count} gang på 7 dage",
			other: "skifter for ofte, {count} gange på 7 dage"
		},
		found_source_no_history: "mindre end to dages historik",
		found_now_in: "Vises nu i",
		found_now_without_tile: "Nu med, uden sin egen flise",
		found_now_left_out: "Nu udeladt",
		found_with_device: "Udeladt sammen med sin enhed",
		found_settled: "Afgjort af et andet valg",
		found_not_saved: "Ikke gemt, se nedenfor",
		found_yaml: "Dette betjeningspanel ligger i en YAML-fil, som Home Assistant ikke kan ændre. Indsæt dette i din fil under strategy: i stedet for topics, hvis det allerede står der.",
		found_same_kind: "{things} af samme slags",
		found_programs: {
			one: "{count} maskine",
			other: "{count} maskiner"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robotter"
		},
		found_worn: {
			one: "{count} enhed med sliddele",
			other: "{count} enheder med sliddele"
		},
		found_parts: {
			one: "{count} sliddel",
			other: "{count} sliddele"
		},
		found_openings: {
			one: "{count} vindue, dør eller lås",
			other: "{count} vinduer, døre og låse"
		},
		found_alarms: {
			one: "{count} alarmsystem",
			other: "{count} alarmsystemer"
		},
		found_detectors: {
			one: "{count} detektor",
			other: "{count} detektorer"
		},
		found_plants: {
			one: "{count} plante",
			other: "{count} planter"
		},
		found_calendars: {
			one: "{count} kalender",
			other: "{count} kalendere"
		},
		found_lists: {
			one: "{count} huskeliste",
			other: "{count} huskelister"
		},
		found_contacts: {
			one: "{count} åbningssensor",
			other: "{count} åbningssensorer"
		},
		found_socket_list: {
			one: "{count} stikkontakt",
			other: "{count} stikkontakter"
		},
		found_people: {
			one: "{count} person",
			other: "{count} personer"
		},
		found_devices: {
			one: "{count} enhed",
			other: "{count} enheder"
		},
		found_entities: {
			one: "{count} entitet",
			other: "{count} entiteter"
		},
		further_values: {
			one: "{count} anden værdi",
			other: "{count} andre værdier"
		},
		of_integrations: {
			one: "{values} fra {count} integration",
			other: "{values} fra {count} integrationer"
		},
		and_without_integration: {
			one: "{values} og {count} uden integration",
			other: "{values} og {count} uden integration"
		},
		without_integration: "Uden integration",
		found_rest_note: "Dem kan emnerne ikke bruge til noget. Lys, varme og andre enheder i dine rum er blandt dem og bliver dér. Resten, f.eks. værdier fra en telefon, en tablet eller en bil, siger ikke meget om dit hjem og bliver her kun talt med. Det er ikke en fejl.",
		found_link_note: "Se, hvorfor noget vises eller er udeladt, og ret det.",
		found_unsaved: "Gem dine ændringer først. De går tabt, når du åbner denne side.",
		room: "Rum",
		entity: "Entitet",
		attribute: "Egenskab",
		attribute_note: "Tom: tilstanden",
		room_note: "Rum er de områder i Home Assistant, der har enheder",
		as_room: "Tom: som i rummet",
		as_device: "Tom: som på enheden",
		room_color_note: "Uden valg: som i rummet. Stilene Himmel, Enkel og Tema viser ingen rumfarver.",
		wide: "Dobbelt så bred",
		subtitle: "Anden linje",
		subtitle_note: "Tom: det, der foregår i rummet, f.eks. ”2 lamper tændt”",
		subtitle_entity: "Anden linje fra en entitet",
		subtitle_entity_note: "Vises, så længe teksten ovenfor er tom",
		hide_subtitle: "Skjul den anden linje",
		value_entity: "Værdi øverst til højre",
		value_note: "Tom: rummets temperatur",
		hide_value: "Skjul værdien",
		buttons: "Knapper (uden egne: automatisk valg)",
		hide_buttons: "Skjul knapperne",
		buttons_take_over: "Tag udgangspunkt i det automatiske valg",
		buttons_automatic: "Tilbage til automatisk",
		tap: "Tryk",
		tap_room_note: "Standard: åbner rummets side eller et pop op-vindue med dets enheder, hvis der ikke er nogen side",
		tap_button_note: "Standard: tænder eller slukker en lampe, kører en scene, et script eller en knap og åbner pop op-vinduet for alt andet. Hold nede for at åbne pop op-vinduet i browsere, der registrerer det.",
		tap_device_note: "Standard: åbner pop op-vinduet",
		device_name_note: "Tom: enhedens navn uden rummets",
		robots: "Alle robotter",
		robots_note: "Robotterne, der støvsuger, vasker gulv eller slår græs, som valgt under ”Hvad der blev fundet”. Hvis du vælger enheder ovenfor, slås dette fra.",
		full_name: "Vis det fulde navn",
		full_name_note: "Også når rummets navn indgår",
		device_color_note: "Uden valg: enhedens farve. Stilene Enkel og Tema beholder deres egen farve.",
		hide_control: "Skjul skyder og knapper",
		hide_control_note: "Afbryderen vises stadig",
		areas_note: "Tom: alle rum",
		exclude: "Vis aldrig",
		header_room_note: "Tom: hilsenen og tilstanden i hele hjemmet",
		greeting_note: "Tom: hilsenen",
		hide_date: "Skjul datoen",
		hide_chips: "Vis ikke under titlen",
		hide_chips_note: "De andre vises, når de har noget at sige",
		chip_people: "Hvem der er hjemme",
		chip_dark_mode: "Skift mellem lys og mørk",
		chip_hints: "Meddelelser (når deres kort er længere nede)",
		chip_problems: "Problemer (uden kortet med meddelelser)",
		chip_openings: "Åbne vinduer og døre",
		chip_device: "Enheder, der har brug for dig eller ikke kan nås",
		chip_batteries: "Lave batterier (uden kortet med meddelelser)",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfugtighed",
		chip_presence: "Tilstedeværelse",
		hints_card_note: "Dette kort har ingen egne indstillinger. Det, du udelader i betjeningspanelets indstillinger, mangler også her.",
		heading: "Overskrift",
		config_required: "mangler",
		config_view: "skal have en titel (title)",
		config_view_content: "skal have enten kort (cards) eller afsnit (sections) og en type, der passer; paneler og strategier er ikke mulige",
		config_view_segment: "skal være en tekst af bogstaver (uden æ, ø og å), cifre, \"-\" og \"_\", f.eks. energi; tal er ikke mulige",
		config_view_reserved: "må ikke begynde med \"room-\" eller tilhøre et emne, f.eks. topic-today; de stier hører til rummene og emnerne",
		config_view_path: "bruges to gange; hver side skal have sin egen sti",
		config_style: "skal være lamplight, rooms, sky, focus eller theme",
		config_list: "skal være en liste",
		config_color: "skal se sådan ud: \"90, 160, 110\"",
		config_section: "skal være et navn eller et afsnit med en type",
		config_section_name: "skal være controls, members, upkeep, history, device eller et afsnit med en type",
		config_section_type: "har en ukendt type; brug cards, entities eller text",
		config_cards: "skal have en liste over kort",
		config_entities: "skal have en liste over entiteter som f.eks. light.kitchen",
		config_topics: "skal have punkter som show, leave_out eller hide",
		config_presence: "skal have punkter som person.ada: binary_sensor.ada_home",
		config_fields: "skal have punkter som development: show eller health: leave_out",
		config_sources: "skal have punkter som github: development eller github: leave_out",
		config_hints: "skal have et punkt leave_out",
		config_topic: "må kun indeholde today, household og security",
		config_bar: "skal have punkter som hide eller order",
		config_paths: "skal være en liste over stier som topic-today",
		config_text: "skal have en tekst",
		config_flag: "skal være true eller false",
		config_entity: "skal have en entitet som f.eks. light.kitchen",
		config_areas: "skal have en liste over område-id'er",
		config_action: "skal have en handling som f.eks. action: toggle",
		config_buttons: "skal have en liste over punkter med en entitet",
		config_list_of: "skal være en liste med:"
	};
})), 
// src/core/locales/de.ts
vr, yr = e((() => {
	vr = {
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
		no_robots: "Zurzeit keine Roboter",
		no_devices_left: "Hier ist kein Gerät und kein Roboter mehr",
		devices_missing: "Wähle Geräte",
		room_missing: "Wähle einen Raum",
		room_unknown: "Diesen Raum gibt es nicht mehr",
		room_empty: "Dieser Raum ist ausgeblendet oder hat keine Geräte, die angezeigt werden",
		all_good: "Alles in Ordnung",
		switch_to_dark: "Zu Dunkel wechseln",
		switch_to_light: "Zu Hell wechseln",
		count_batteries_low: {
			one: "{count} Batterie schwach",
			other: "{count} Batterien schwach"
		},
		title_batteries_low: {
			one: "Batterie schwach",
			other: "Batterien schwach"
		},
		count_problems: {
			one: "{count} Problem",
			other: "{count} Probleme"
		},
		title_problems: {
			one: "Problem",
			other: "Probleme"
		},
		lights_on: {
			one: "{count} Licht an",
			other: "{count} Lichter an"
		},
		title_lights_on: {
			one: "Licht an",
			other: "Lichter an"
		},
		count_open: {
			one: "{count} offen",
			other: "{count} offen"
		},
		title_open: "Offen",
		count_hints: {
			one: "{count} Hinweis",
			other: "{count} Hinweise"
		},
		no_hints: "Zurzeit keine Hinweise",
		count_suggestions: {
			one: "{count} Vorschlag",
			other: "{count} Vorschläge"
		},
		part_due: "{part} fällig",
		show_less: "Weniger anzeigen",
		active_now: "Gerade aktiv",
		nothing_active: "Gerade ist nichts aktiv",
		all_lights_off: "Alle Lichter aus",
		devices_on: {
			one: "{count} Gerät an",
			other: "{count} Geräte an"
		},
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
		now_degrees: "Jetzt {value}",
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
		not_our_dashboard: "Diese Seite ist kein Full House Dashboard mehr.",
		code_invalid: "Der Code dieser Karte ist noch nicht gültig. Korrigiere ihn oder entferne die Karte.",
		yaml_dashboard: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Ersetze die Pop-ups in deiner Datei damit:",
		yaml_settings: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Setze das auf die oberste Ebene deiner Datei, anstelle eines vorhandenen Blocks full_house:",
		dashboard_settings: "Dashboard-Einstellungen",
		strategy_description: "Baut sich aus deinen Räumen und Geräten selbst auf.",
		card_room_name: "Full House Raum",
		card_room_description: "Zeigt einen Raum auf einen Blick mit seinen wichtigsten Geräten.",
		card_entity_name: "Full House Gerät",
		card_entity_description: "Zeigt ein Gerät mit seiner üblichen Bedienung.",
		card_devices_name: "Full House Geräteliste",
		card_devices_description: "Zeigt eine Liste von Geräten mit ihren Schaltern und Reglern.",
		card_heading_name: "Full House Überschrift",
		card_heading_description: "Zeigt den Titel einer Gruppe von Karten.",
		card_header_name: "Full House Kopfzeile",
		card_header_description: "Zeigt eine Begrüssung oder einen Raum mit dem, was gerade wichtig ist.",
		card_active_name: "Full House Gerade aktiv",
		card_active_description: "Zeigt alles ausser Licht, was gerade läuft.",
		card_hints_name: "Full House Hinweise",
		card_hints_description: "Zeigt, was dich braucht: Gefahren, Störungen, Wartung, Pflanzen und schwache Batterien.",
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
		style_theme: "Theme – in den Farben deines Home-Assistant-Themes",
		accent_color: "Farbe für alles, was an ist",
		standard_color: "Standardfarbe",
		theme_color: "Farbe des Themes verwenden, statt der Farben der Lampen",
		weather: "Wetter",
		rooms_note: "Neue Räume erscheinen von selbst. Der erste ist der grösste, sobald du sie sortiert hast.",
		rooms_note_taken_over: "Die Räume ordnest du selbst im Dashboard an. Name, Symbol und Farbe gelten für alle Karten.",
		no_rooms: "Noch keine Räume. Ordne deine Geräte in Home Assistant Bereichen zu.",
		room_color: "Farbe (sichtbar in Lampenlicht und Raumfarben)",
		automatic_color: "Automatische Farbe",
		sort_by_name: "Nach Namen sortieren",
		hidden_devices: "Ausgeblendete Geräte",
		hidden_note: "Diese Entitäten erscheinen nirgends im Dashboard.",
		hidden_note_taken_over: "Diese Entitäten fehlen in Zählern, Pop-ups und automatischen Knöpfen. Aus Listen auf deinen Seiten entfernst du sie selbst.",
		left_out_hints: "Weggelassene Hinweise",
		left_out_hints_note: "Hinweise zu diesen Entitäten erscheinen nicht, zum Beispiel zu einer Batterie, einem Teil oder einer Pflanze. Gefahren erscheinen immer.",
		pages_note: "Deine eigenen Seiten. Die Leiste unten zeigt sie ebenfalls.",
		add_page: "Seite hinzufügen",
		new_page: "Neue Seite",
		sections_note: "Diese Seite besteht aus Abschnitten. Ändere ihren Inhalt im Code des Dashboards.",
		popups: "Pop-ups",
		popups_note: "Hier änderst du Titel und Symbol. Den Inhalt änderst du im Dashboard: Pop-up öffnen und «Pop-up anpassen» wählen.",
		add_popup_device: "Für ein Gerät hinzufügen",
		add_popup_kind: "Für alle Geräte einer Art hinzufügen",
		reset_content: "Inhalt auf Standard zurücksetzen",
		no_form: "Das Formular ist hier nicht verfügbar. Ändere die Einstellungen im Code des Dashboards.",
		not_applied: "Die letzte Änderung gilt noch nicht: {details}",
		pages: "Seiten",
		bar: "Leiste",
		bar_home: "Start",
		bar_note: "Die Leiste unten wechselt zwischen diesen Seiten. „Start“ steht immer zuerst. Eine ausgeblendete Seite fehlt nur in der Leiste.",
		bar_empty: "Die Leiste erscheint, sobald es neben „Start“ eine weitere Seite gibt.",
		default_order: "Standardreihenfolge",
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
		done_at: "fertig um {time}",
		title_done_at: "Fertig um",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} nicht erreichbar",
			other: "{count} nicht erreichbar"
		},
		title_not_reachable: "Nicht erreichbar",
		device_not_reachable: "Nicht erreichbar",
		count_need_you: {
			one: "{count} braucht dich",
			other: "{count} brauchen dich"
		},
		need_you_names: {
			one: "braucht dich: {names}",
			other: "brauchen dich: {names}"
		},
		title_needs_you: "Braucht dich",
		all_done: "Alles erledigt",
		maintenance_due: "Wartung fällig",
		part_left: "{amount} übrig",
		part_used: "{amount} benutzt",
		needs_care: "Braucht Pflege",
		plant_moisture_low: "Feuchtigkeit zu niedrig",
		plant_moisture_high: "Feuchtigkeit zu hoch",
		plant_conductivity_low: "Nährstoffgehalt zu niedrig",
		plant_conductivity_high: "Nährstoffgehalt zu hoch",
		plant_temperature_low: "Temperatur zu niedrig",
		plant_temperature_high: "Temperatur zu hoch",
		plant_humidity_low: "Luftfeuchtigkeit zu niedrig",
		plant_humidity_high: "Luftfeuchtigkeit zu hoch",
		plant_brightness_low: "Helligkeit zu niedrig",
		plant_brightness_high: "Helligkeit zu hoch",
		device_battery_low: "Batterie schwach",
		all_closed: "Alles zu",
		count_watched: {
			one: "{count} überwacht",
			other: "{count} überwacht"
		},
		door_open: "Tür offen",
		window_open: "Fenster offen",
		door_lock_silent: "Schloss nicht erreichbar",
		door_opener_silent: "Antrieb nicht erreichbar",
		door_contact_silent: "Kontakt nicht erreichbar",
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
		at_home: "zu Hause",
		away: "abwesend",
		name_at_home: "{name} zu Hause",
		name_away: "{name} abwesend",
		count_at_home: {
			one: "{count} zu Hause",
			other: "{count} zu Hause"
		},
		nobody_home: "Niemand zu Hause",
		count_unsure: {
			one: "{count} unsicher",
			other: "{count} unsicher"
		},
		not_sure: "Nicht sicher",
		not_assigned: "Nicht zugeordnet",
		assign_devices: "Ordne deine Geräte in Home Assistant Bereichen zu, dann werden daraus Räume.",
		devices_without_room: {
			one: "{count} Gerät ohne Raum",
			other: "{count} Geräte ohne Raum"
		},
		done: "Erledigt",
		reachable_again: "Wieder erreichbar",
		detectors: "Melder",
		all_day: "Ganztägig",
		tomorrow: "Morgen",
		in_minutes: "in {value} min",
		in_hours: "in {value} h",
		today: "Heute",
		open_tasks: {
			one: "{count} Aufgabe offen",
			other: "{count} Aufgaben offen"
		},
		overdue: "Überfällig",
		no_date: "Ohne Datum",
		nothing_planned: "Nichts geplant",
		no_open_tasks: "Keine offenen Aufgaben",
		calendar_unreadable: "Ein Kalender kann nicht gelesen werden",
		tasks_unreadable: "Die Aufgaben können nicht gelesen werden",
		list_unreadable: "Diese Liste kann nicht gelesen werden",
		next_days: "Nächste sieben Tage",
		more_events: {
			one: "und {count} weiterer",
			other: "und {count} weitere"
		},
		more_tasks: {
			one: "und {count} weitere",
			other: "und {count} weitere"
		},
		more_hints: {
			one: "und {count} weiterer",
			other: "und {count} weitere"
		},
		parts_and_more: {
			one: "{first} und {count} weiteres",
			other: "{first} und {count} weitere"
		},
		sources_and_more: {
			one: "{first} und {count} weitere",
			other: "{first} und {count} weitere"
		},
		more_devices: {
			one: "und {count} weiteres",
			other: "und {count} weitere"
		},
		leave_out: "Weglassen",
		level_left: "Was übrig ist",
		level_used: "Was verbraucht ist",
		add_switch: "Schalter hinzufügen",
		remove_switch: "Schalter entfernen",
		found: "Was gefunden wurde",
		found_note: "Das hat das Dashboard selbst ausgewählt. Hier siehst du, warum, und kannst es korrigieren. Deine Wahl wird sofort gespeichert. Was du hier weglässt, bleibt in seinem Raum.",
		found_note_read: "Das hat das Dashboard selbst ausgewählt. Hier siehst du, warum. Ändern können es nur Administratoren.",
		found_note_read_by_hand: "Das findet die automatische Auswahl. Ändern können es nur Administratoren. Neue Kacheln, Karten und Seiten erscheinen nicht mehr von selbst, weil dieses Dashboard von Hand bearbeitet wird.",
		found_note_editing: "Das findet die automatische Auswahl. Beende das Bearbeiten des Dashboards, um es hier zu korrigieren.",
		found_note_fixed: "Dieses Dashboard hat keine eigenen Einstellungen, deshalb kannst du hier nichts auswählen. Die Seite zeigt, was die automatische Auswahl findet.",
		found_note_by_hand: "Das findet die automatische Auswahl. Du kannst es korrigieren, und deine Wahl gilt sofort für die Karten auf deinem Dashboard. Neue Kacheln, Karten und Seiten erscheinen nicht mehr von selbst, weil du es jetzt von Hand bearbeitest.",
		found_no_tile: "Dein Dashboard hat keine Kachel für diese Geräte und keine Liste von Sicherheit oder Haushalt, die sie immer zeigt. Was einen Raum hat, bleibt dort.",
		found_no_tile_but_header: "Dein Dashboard hat keine Kachel für diese Geräte und keine Liste von Sicherheit oder Haushalt, die sie immer zeigt. Was einen Raum hat, bleibt dort. Die Kopfzeile sagt, wenn diese Geräte dich brauchen.",
		found_no_tile_but_header_and_hints: "Dein Dashboard hat keine Kachel für diese Geräte und keine Liste von Sicherheit oder Haushalt, die sie immer zeigt. Was einen Raum hat, bleibt dort. Die Kopfzeile und die Karte mit den Hinweisen sagen, wenn diese Geräte dich brauchen.",
		found_alone: "Ein einzelnes Gerät bekommt kein eigenes Thema. Es bleibt in seinem Raum, und auf der Startseite steht, wenn es dich braucht.",
		found_nothing: "Für die Themen wurde noch nichts gefunden. Waschmaschinen, Fenster, Pflanzen, Kalender und Ähnliches erscheinen hier von selbst.",
		found_suggested: "Könnte nützlich sein",
		found_suggested_note: "Das hat das Dashboard erkannt, weiss aber nicht, ob du es sehen möchtest.",
		field_activity: "Aktivität",
		field_health: "Gesundheit",
		field_technology: "Technik",
		field_development: "Entwicklung",
		field_energy: "Energie",
		field_media: "Medien",
		field_environment: "Umwelt",
		found_recognised: "Erkannt, Seite folgt",
		found_accepted: "Angenommen, Seite folgt",
		found_left_out_with_field: "Mit seinem Bereich weggelassen",
		found_private_device: "Ein privates Gerät",
		found_no_page: "Noch ohne Seite",
		found_browser: "Ein Browser, der das Dashboard zeigt",
		found_browsers: {
			one: "{count} Browser",
			other: "{count} Browser"
		},
		found_field_sources: {
			one: "{count} Quelle",
			other: "{count} Quellen"
		},
		found_field_devices: {
			one: "{count} Gerät oder Projekt",
			other: "{count} Geräte oder Projekte"
		},
		found_integrations: {
			one: "{count} Integration, {things}",
			other: "{count} Integrationen, {things}"
		},
		found_measures: "Misst {what}, passt zu keinem Thema",
		class_volume_storage: "Füllmenge",
		class_volume: "Volumen",
		class_volume_flow_rate: "Durchfluss",
		class_water: "Wasserverbrauch",
		class_gas: "Gasverbrauch",
		class_monetary: "Kosten",
		class_ph: "pH-Wert",
		class_precipitation: "Niederschlag",
		class_pressure: "Druck",
		found_where: "Wohin gehört es?",
		leave_all_out: "Alle weglassen",
		add_source: "Hinzufügen",
		found_shown: "Angezeigt",
		found_none: "Bisher nichts",
		found_unsure: "Unsicher",
		found_unsure_note: "Das hat das Dashboard nur zum Teil erkannt und verwendet es deshalb nicht in den Themen. Tippe auf einen Namen, um das Gerät anzusehen.",
		found_sockets: "Steckdosen von Geräten",
		found_sockets_note: "Diese Steckdosen und Schalter messen Strom oder schalten andere, die das tun. Sie schalten ein Gerät mit Programm selbst oder versorgen vielleicht eines, weil beide im selben Raum sind oder eines davon keinem Raum zugeordnet ist. Ohne deine Wahl haben ihre Karten keinen Schalter, weil ein Tippen ein Programm abbrechen könnte. Mit einem Schalter auf der Karte schaltet ein Tippen ohne Rückfrage.",
		found_left_out: "Weggelassen",
		found_program: "Läuft mit Programm",
		found_cleans: "Reinigt von selbst",
		found_mows: "Mäht von selbst",
		found_wears: "Hat Teile zum Ersetzen",
		found_part: "Teil zum Ersetzen",
		found_opens: "Kann offen stehen",
		found_guards: "Bewacht das Zuhause",
		found_danger: "Warnt vor Gefahr",
		found_care: "Pflanze zum Pflegen",
		found_events: "Kalender",
		found_tasks: "Aufgabenliste",
		found_person: "Person",
		found_chosen: "Von dir gewählt",
		found_read_left: "Gelesen als das, was übrig ist",
		found_read_used: "Gelesen als das, was verbraucht ist",
		found_no_switch: "Kein Schalter auf der Karte",
		found_has_switch: "Schalter auf der Karte",
		found_ask_level: "Ist das, was vom Teil übrig ist, oder was verbraucht ist? Was übrig ist, sinkt mit der Zeit, was verbraucht ist, steigt.",
		found_ask_building: "Ist das ein Fenster oder eine Tür deines Zuhauses? Es kann auch zu einem Gerät gehören, etwa zu einem Kühlschrank oder Auto.",
		found_ask_program: "Ist das eine Maschine in deinem Haushalt, etwa eine Waschmaschine? Es kann auch ein Drucker oder Computer sein.",
		found_by_user: "Von dir weggelassen",
		found_default_list: "Home Assistant legt diese Liste von selbst an. Sie erscheint unter Heute, sobald es einen Kalender oder eine andere Liste gibt.",
		found_today_gone: "Dein Dashboard hat keine Karte für heute mehr",
		found_too_many: "Dieser Dienst hat mehr als {count} davon, und nur die ersten {count} werden angezeigt",
		found_counting: "Ohne Kalenderwochen und Ähnliches",
		found_only_counts: "Zählt nur Tage, etwa Arbeitstage, und enthält keine Termine von dir",
		found_schedule: "Der Zeitplan eines Geräts, kein Kalender von dir",
		found_mirror: "Hier kannst du Aufgaben nicht hinzufügen oder nicht löschen, wahrscheinlich stammen sie nur aus einem anderen Dienst",
		found_service: "Gehört zu einem Dienst, nicht zu einem Gerät in deinem Zuhause",
		found_topic_hidden: "Dieses Thema hast du im Code des Dashboards ausgeblendet, unter topics: hide",
		found_no_topic: "Das möchtest du sehen, aber es gibt noch kein Thema dafür",
		found_presence_automatic: "Automatisch",
		found_presence_asked: "Dieser Helfer sagt, ob jemand zu Hause ist. Wen meint er? Lass ihn weg, wenn er niemand Bestimmtes meint.",
		found_presence_for: "Sagt jetzt, ob {name} zu Hause ist",
		found_helpers: {
			one: "{count} Helfer für Anwesenheit",
			other: "{count} Helfer für Anwesenheit"
		},
		found_checking: "Die Quellen werden geprüft",
		found_source: "Quelle: {name}",
		found_combines: "Fasst mehrere Quellen zusammen",
		found_helper: "Ein Helfer für Anwesenheit",
		found_agreed: "Die verlässlichen Quellen stimmen überein",
		found_steady: "Beständig, Wechsel in 7 Tagen: {count}",
		found_used: "Von einer Automation oder einem Helfer verwendet",
		found_disputed: "Nicht sicher, die Quellen widersprechen sich",
		found_person_itself: "Person in Home Assistant",
		found_source_unknown: "sagt gerade nichts",
		found_source_stale: "seit über einem Tag kein neuer Standort",
		found_source_jumpy: {
			one: "wechselt zu oft, {count}-mal in 7 Tagen",
			other: "wechselt zu oft, {count}-mal in 7 Tagen"
		},
		found_source_no_history: "weniger als zwei Tage Verlauf",
		found_now_in: "Jetzt angezeigt unter",
		found_now_without_tile: "Jetzt dabei, ohne eigene Kachel",
		found_now_left_out: "Jetzt weggelassen",
		found_with_device: "Mit seinem Gerät weggelassen",
		found_settled: "Durch eine andere Wahl erledigt",
		found_not_saved: "Nicht gespeichert, siehe unten",
		found_yaml: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Setze das in deiner Datei unter strategy: ein, an der Stelle von topics, falls es dort schon steht.",
		found_same_kind: "{things} derselben Art",
		found_programs: {
			one: "{count} Gerät mit Programm",
			other: "{count} Geräte mit Programm"
		},
		found_cleaners: {
			one: "{count} Roboter",
			other: "{count} Roboter"
		},
		found_worn: {
			one: "{count} Gerät mit Teilen zum Ersetzen",
			other: "{count} Geräte mit Teilen zum Ersetzen"
		},
		found_parts: {
			one: "{count} Teil zum Ersetzen",
			other: "{count} Teile zum Ersetzen"
		},
		found_openings: {
			one: "{count} Fenster, Tür oder Schloss",
			other: "{count} Fenster, Türen und Schlösser"
		},
		found_alarms: {
			one: "{count} Alarmanlage",
			other: "{count} Alarmanlagen"
		},
		found_detectors: {
			one: "{count} Melder",
			other: "{count} Melder"
		},
		found_plants: {
			one: "{count} Pflanze",
			other: "{count} Pflanzen"
		},
		found_calendars: {
			one: "{count} Kalender",
			other: "{count} Kalender"
		},
		found_lists: {
			one: "{count} Aufgabenliste",
			other: "{count} Aufgabenlisten"
		},
		found_contacts: {
			one: "{count} Kontakt",
			other: "{count} Kontakte"
		},
		found_socket_list: {
			one: "{count} Steckdose",
			other: "{count} Steckdosen"
		},
		found_people: {
			one: "{count} Person",
			other: "{count} Personen"
		},
		found_devices: {
			one: "{count} Gerät",
			other: "{count} Geräte"
		},
		found_entities: {
			one: "{count} Entität",
			other: "{count} Entitäten"
		},
		further_values: {
			one: "{count} weiterer Wert",
			other: "{count} weitere Werte"
		},
		of_integrations: {
			one: "{values} von {count} Integration",
			other: "{values} von {count} Integrationen"
		},
		and_without_integration: {
			one: "{values} und {count} ohne Integration",
			other: "{values} und {count} ohne Integration"
		},
		without_integration: "Ohne Integration",
		found_rest_note: "Damit können die Themen nichts anfangen. Lichter, Heizungen und andere Geräte deiner Räume gehören dazu und bleiben dort. Die anderen, etwa die Werte eines Handys, Tablets oder Autos, sagen wenig über dein Zuhause und werden hier nur gezählt. Das ist kein Fehler.",
		found_link_note: "Sieh, warum etwas angezeigt oder weggelassen wird, und korrigiere es.",
		found_unsaved: "Speichere zuerst deine Änderungen. Sie gehen verloren, wenn du diese Seite öffnest.",
		room: "Raum",
		entity: "Entität",
		attribute: "Attribut",
		attribute_note: "Leer: der Zustand",
		room_note: "Räume sind die Bereiche mit Geräten in Home Assistant",
		as_room: "Leer: wie beim Raum",
		as_device: "Leer: wie beim Gerät",
		room_color_note: "Ohne Auswahl: wie beim Raum. Die Stile Himmel, Einfarbig und Theme zeigen keine Raumfarben.",
		wide: "Doppelt so breit",
		subtitle: "Zweite Zeile",
		subtitle_note: "Leer: was im Raum läuft, zum Beispiel «2 Lichter an»",
		subtitle_entity: "Zweite Zeile aus einer Entität",
		subtitle_entity_note: "Erscheint, solange der Text darüber leer ist",
		hide_subtitle: "Zweite Zeile ausblenden",
		value_entity: "Wert oben rechts",
		value_note: "Leer: die Temperatur des Raums",
		hide_value: "Wert ausblenden",
		buttons: "Tasten (ohne eigene: automatische Auswahl)",
		hide_buttons: "Tasten ausblenden",
		buttons_take_over: "Automatische Auswahl übernehmen",
		buttons_automatic: "Zurück zu automatisch",
		tap: "Antippen",
		tap_room_note: "Standard: öffnet die Seite des Raums, oder ein Pop-up mit seinen Geräten, wenn es keine Seite gibt",
		tap_button_note: "Standard: schaltet ein Licht, führt eine Szene, ein Skript oder eine Taste aus und öffnet bei allem anderen das Pop-up. Gedrückt halten öffnet das Pop-up in Browsern, die es melden.",
		tap_device_note: "Standard: öffnet das Pop-up",
		device_name_note: "Leer: der Name des Geräts, ohne den seines Raums",
		robots: "Alle Roboter",
		robots_note: "Die Roboter, die saugen, wischen oder mähen, wie unter «Was gefunden wurde» gewählt. Geräte oben auszuwählen schaltet das aus.",
		full_name: "Vollen Namen anzeigen",
		full_name_note: "Auch mit dem Namen des Raums darin",
		device_color_note: "Ohne Auswahl: die Farbe des Geräts. Die Stile Einfarbig und Theme behalten ihre eigene Farbe.",
		hide_control: "Regler und Tasten ausblenden",
		hide_control_note: "Der Schalter bleibt",
		areas_note: "Leer: alle Räume",
		exclude: "Nie anzeigen",
		header_room_note: "Leer: die Begrüssung und der Zustand des ganzen Zuhauses",
		greeting_note: "Leer: die Begrüssung",
		hide_date: "Datum ausblenden",
		hide_chips: "Unter dem Titel ausblenden",
		hide_chips_note: "Die anderen erscheinen, wenn sie etwas zu sagen haben",
		chip_people: "Wer zu Hause ist",
		chip_dark_mode: "Umschalter für Hell und Dunkel",
		chip_hints: "Hinweise (wo ihre Karte weiter unten steht)",
		chip_problems: "Probleme (ohne die Karte für Hinweise)",
		chip_openings: "Offene Fenster und Türen",
		chip_device: "Geräte, die dich brauchen oder nicht erreichbar sind",
		chip_batteries: "Schwache Batterien (ohne die Karte für Hinweise)",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfeuchtigkeit",
		chip_presence: "Anwesenheit",
		hints_card_note: "Diese Karte hat keine eigenen Einstellungen. Was du in den Einstellungen des Dashboards weglässt, fehlt auch hier.",
		heading: "Überschrift",
		config_required: "fehlt",
		config_view: "braucht einen Titel",
		config_view_content: "braucht entweder Karten (cards) oder Abschnitte (sections) und einen passenden Typ; Panels und Strategien gehen nicht",
		config_view_segment: "muss ein Text aus Buchstaben (ohne Umlaute), Ziffern, \"-\" und \"_\" sein, zum Beispiel energie; Zahlen gehen nicht",
		config_view_reserved: "darf nicht mit \"room-\" beginnen und nicht der eines Themas sein, zum Beispiel topic-today; diese Pfade gehören den Räumen und Themen",
		config_view_path: "kommt doppelt vor; jede Seite braucht einen eigenen Pfad",
		config_style: "muss lamplight, rooms, sky, focus oder theme sein",
		config_list: "muss eine Liste sein",
		config_color: "muss so aussehen: \"90, 160, 110\"",
		config_section: "muss ein Name oder ein Abschnitt mit einem Typ sein",
		config_section_name: "muss controls, members, upkeep, history, device oder ein Abschnitt mit einem Typ sein",
		config_section_type: "hat einen unbekannten Typ; möglich sind cards, entities oder text",
		config_cards: "braucht eine Liste von Karten",
		config_entities: "braucht eine Liste von Entitäten wie light.kitchen",
		config_topics: "braucht Einträge wie show, leave_out oder hide",
		config_presence: "braucht Einträge wie person.ada: binary_sensor.ada_home",
		config_fields: "braucht Einträge wie development: show oder health: leave_out",
		config_sources: "braucht Einträge wie github: development oder github: leave_out",
		config_hints: "braucht einen Eintrag leave_out",
		config_topic: "darf nur today, household und security enthalten",
		config_bar: "braucht Einträge wie hide oder order",
		config_paths: "muss eine Liste von Pfaden sein, zum Beispiel topic-today",
		config_text: "braucht einen Text",
		config_flag: "muss true oder false sein",
		config_entity: "braucht eine Entität wie light.kitchen",
		config_areas: "braucht eine Liste von Bereichs-IDs",
		config_action: "braucht eine Aktion wie action: toggle",
		config_buttons: "braucht eine Liste von Einträgen mit einer Entität",
		config_list_of: "muss eine Liste sein aus:"
	};
})), 
// src/core/locales/en.ts
br, xr = e((() => {
	br = {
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
		no_robots: "No robots at the moment",
		no_devices_left: "No machine or robot is left here",
		devices_missing: "Choose devices",
		room_missing: "Choose a room",
		room_unknown: "This room no longer exists",
		room_empty: "This room is hidden or has no devices to show",
		all_good: "All good",
		switch_to_dark: "Switch to dark mode",
		switch_to_light: "Switch to light mode",
		count_batteries_low: {
			one: "{count} battery low",
			other: "{count} batteries low"
		},
		title_batteries_low: {
			one: "Battery low",
			other: "Batteries low"
		},
		count_problems: {
			one: "{count} problem",
			other: "{count} problems"
		},
		title_problems: {
			one: "Problem",
			other: "Problems"
		},
		lights_on: {
			one: "{count} light on",
			other: "{count} lights on"
		},
		title_lights_on: {
			one: "Light on",
			other: "Lights on"
		},
		count_open: {
			one: "{count} open",
			other: "{count} open"
		},
		title_open: "Open",
		count_hints: {
			one: "{count} hint",
			other: "{count} hints"
		},
		no_hints: "No hints at the moment",
		count_suggestions: {
			one: "{count} suggestion",
			other: "{count} suggestions"
		},
		part_due: "{part} due",
		show_less: "Show less",
		active_now: "Active now",
		nothing_active: "Nothing is active right now",
		all_lights_off: "All lights off",
		devices_on: {
			one: "{count} device on",
			other: "{count} devices on"
		},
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
		now_degrees: "Now {value}",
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
		not_our_dashboard: "This page is no longer a Full House dashboard.",
		code_invalid: "The code of this card is not valid yet. Correct it or remove the card.",
		yaml_dashboard: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Replace the popups in your file with this:",
		yaml_settings: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Put this at the top level of your file, in place of an existing block full_house:",
		dashboard_settings: "Dashboard settings",
		strategy_description: "Builds itself from your rooms and devices.",
		card_room_name: "Full House Room",
		card_room_description: "Shows one room at a glance with its most important devices.",
		card_entity_name: "Full House Device",
		card_entity_description: "Shows one device with its usual control.",
		card_devices_name: "Full House Device List",
		card_devices_description: "Shows a list of devices with their switches and controls.",
		card_heading_name: "Full House Heading",
		card_heading_description: "Shows the title of a group of cards.",
		card_header_name: "Full House Header",
		card_header_description: "Shows a greeting or a room with what matters right now.",
		card_active_name: "Full House Active Now",
		card_active_description: "Shows everything but lights that is running right now.",
		card_hints_name: "Full House Hints",
		card_hints_description: "Shows what needs you: dangers, faults, upkeep, plants and low batteries.",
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
		style_theme: "Theme – in the colours of your Home Assistant theme",
		accent_color: "Colour of what is on",
		standard_color: "Standard colour",
		theme_color: "Use the colour of the theme instead of those of the lamps",
		weather: "Weather",
		rooms_note: "New rooms appear on their own. The first one is the largest once you have sorted them.",
		rooms_note_taken_over: "You arrange the rooms yourself on the dashboard. Name, icon and colour apply to all cards.",
		no_rooms: "No rooms yet. Assign your devices to areas in Home Assistant.",
		room_color: "Colour (shows in Lamplight and Room colours)",
		automatic_color: "Automatic colour",
		sort_by_name: "Sort by name",
		hidden_devices: "Hidden devices",
		hidden_note: "These entities do not appear anywhere on the dashboard.",
		hidden_note_taken_over: "These entities are missing from counts, popups and automatic buttons. Remove them yourself from lists on your pages.",
		left_out_hints: "Left-out hints",
		left_out_hints_note: "Hints about these entities do not appear, such as those about a battery, a part or a plant. Dangers always appear.",
		pages_note: "Your own pages. The bar at the bottom shows them, too.",
		add_page: "Add page",
		new_page: "New page",
		sections_note: "This page consists of sections. Change its content in the code of the dashboard.",
		popups: "Popups",
		popups_note: "Change title and icon here. For the content, open the popup on the dashboard and choose \"Customise popup\".",
		add_popup_device: "Add for a device",
		add_popup_kind: "Add for all devices of a kind",
		reset_content: "Reset content to default",
		no_form: "The form is not available here. Change the settings in the code of the dashboard.",
		not_applied: "The latest change does not count yet: {details}",
		pages: "Pages",
		bar: "Bar",
		bar_home: "Home",
		bar_note: "The bar at the bottom changes between these pages. \"Home\" always comes first. A page that you hide is only missing in the bar.",
		bar_empty: "The bar appears as soon as there is a page besides \"Home\".",
		default_order: "Default order",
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
		done_at: "done at {time}",
		title_done_at: "Done at",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} not reachable",
			other: "{count} not reachable"
		},
		title_not_reachable: "Not reachable",
		device_not_reachable: "Not reachable",
		count_need_you: {
			one: "{count} needs you",
			other: "{count} need you"
		},
		need_you_names: {
			one: "needs you: {names}",
			other: "need you: {names}"
		},
		title_needs_you: "Needs you",
		all_done: "All done",
		maintenance_due: "Maintenance due",
		part_left: "{amount} left",
		part_used: "{amount} used",
		needs_care: "Needs care",
		plant_moisture_low: "Moisture too low",
		plant_moisture_high: "Moisture too high",
		plant_conductivity_low: "Nutrients too low",
		plant_conductivity_high: "Nutrients too high",
		plant_temperature_low: "Temperature too low",
		plant_temperature_high: "Temperature too high",
		plant_humidity_low: "Humidity too low",
		plant_humidity_high: "Humidity too high",
		plant_brightness_low: "Brightness too low",
		plant_brightness_high: "Brightness too high",
		device_battery_low: "Battery low",
		all_closed: "All closed",
		count_watched: {
			one: "{count} watched",
			other: "{count} watched"
		},
		door_open: "Door open",
		window_open: "Window open",
		door_lock_silent: "Lock not reachable",
		door_opener_silent: "Opener not reachable",
		door_contact_silent: "Contact not reachable",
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
		at_home: "at home",
		away: "away",
		name_at_home: "{name} at home",
		name_away: "{name} away",
		count_at_home: {
			one: "{count} at home",
			other: "{count} at home"
		},
		nobody_home: "Nobody at home",
		count_unsure: {
			one: "{count} unsure",
			other: "{count} unsure"
		},
		not_sure: "Not sure",
		not_assigned: "Not assigned",
		assign_devices: "Assign your devices to areas in Home Assistant, and they become rooms.",
		devices_without_room: {
			one: "{count} device without a room",
			other: "{count} devices without a room"
		},
		done: "Done",
		reachable_again: "Reachable again",
		detectors: "Detectors",
		all_day: "All day",
		tomorrow: "Tomorrow",
		in_minutes: "in {value} min",
		in_hours: "in {value} h",
		today: "Today",
		open_tasks: {
			one: "{count} task open",
			other: "{count} tasks open"
		},
		overdue: "Overdue",
		no_date: "No date",
		nothing_planned: "Nothing planned",
		no_open_tasks: "No open tasks",
		calendar_unreadable: "A calendar cannot be read",
		tasks_unreadable: "The tasks cannot be read",
		list_unreadable: "This list cannot be read",
		next_days: "Next seven days",
		more_events: {
			one: "and {count} more",
			other: "and {count} more"
		},
		more_tasks: {
			one: "and {count} more",
			other: "and {count} more"
		},
		more_hints: {
			one: "and {count} more",
			other: "and {count} more"
		},
		parts_and_more: {
			one: "{first} and {count} more",
			other: "{first} and {count} more"
		},
		sources_and_more: {
			one: "{first} and {count} more",
			other: "{first} and {count} more"
		},
		more_devices: {
			one: "and {count} more",
			other: "and {count} more"
		},
		leave_out: "Leave out",
		level_left: "What is left",
		level_used: "What is used up",
		add_switch: "Add a switch",
		remove_switch: "Remove the switch",
		found: "What was found",
		found_note: "The dashboard has chosen this by itself. Here you see why, and you can correct it. Your choice is saved at once. What you leave out here stays in its room.",
		found_note_read: "The dashboard has chosen this by itself. Here you see why. Only administrators can change it.",
		found_note_read_by_hand: "The automatic selection finds this. Only administrators can change it. New tiles, cards and pages no longer appear by themselves, because this dashboard is edited by hand.",
		found_note_editing: "The automatic selection finds this. Finish editing the dashboard to correct it here.",
		found_note_fixed: "This dashboard has no settings of its own, so nothing can be chosen here. The page shows what the automatic selection finds.",
		found_note_by_hand: "The automatic selection finds this. You can correct it, and your choice counts at once for the cards that are on your dashboard. New tiles, cards and pages no longer appear by themselves, because you edit it by hand now.",
		found_no_tile: "Your dashboard has no tile for these devices, and no list of Security or Household that always shows them. What has a room stays in it.",
		found_no_tile_but_header: "Your dashboard has no tile for these devices, and no list of Security or Household that always shows them. What has a room stays in it. The header card says when these devices need you.",
		found_no_tile_but_header_and_hints: "Your dashboard has no tile for these devices, and no list of Security or Household that always shows them. What has a room stays in it. The header card and the card with the hints say when these devices need you.",
		found_alone: "A single device gets no topic of its own. It stays in its room, and the home view says when it needs you.",
		found_nothing: "Nothing has been found for the topics yet. Washing machines, windows, plants, calendars and the like appear here by themselves.",
		found_suggested: "Could be useful",
		found_suggested_note: "The dashboard recognised these, but does not know if you want them.",
		field_activity: "Activity",
		field_health: "Health",
		field_technology: "Technology",
		field_development: "Development",
		field_energy: "Energy",
		field_media: "Media",
		field_environment: "Environment",
		found_recognised: "Recognised, its page follows",
		found_accepted: "Accepted, its page follows",
		found_left_out_with_field: "Left out with its field",
		found_private_device: "A private device",
		found_no_page: "Without a page yet",
		found_browser: "A browser that shows the dashboard",
		found_browsers: {
			one: "{count} browser",
			other: "{count} browsers"
		},
		found_field_sources: {
			one: "{count} source",
			other: "{count} sources"
		},
		found_field_devices: {
			one: "{count} device or project",
			other: "{count} devices or projects"
		},
		found_integrations: {
			one: "{count} integration, {things}",
			other: "{count} integrations, {things}"
		},
		found_measures: "Measures {what}, fits no topic",
		class_volume_storage: "fill level",
		class_volume: "volume",
		class_volume_flow_rate: "flow",
		class_water: "water use",
		class_gas: "gas use",
		class_monetary: "costs",
		class_ph: "pH",
		class_precipitation: "precipitation",
		class_pressure: "pressure",
		found_where: "Where does it belong?",
		leave_all_out: "Leave all out",
		add_source: "Add",
		found_shown: "Shown",
		found_none: "Nothing so far",
		found_unsure: "Unsure",
		found_unsure_note: "The dashboard recognised these only in part, so it does not use them in the topics. Tap a name to look at the device.",
		found_sockets: "Sockets of machines",
		found_sockets_note: "These sockets and switches measure power, or switch others that do. They switch a machine themselves, or may supply one, because both are in the same room or one of them has no room. Without your choice, their cards have no switch, because one tap could stop a program. With a switch on the card, one tap switches without a question.",
		found_left_out: "Left out",
		found_program: "Runs a program",
		found_cleans: "Cleans by itself",
		found_mows: "Mows by itself",
		found_wears: "Has parts to replace",
		found_part: "Part to replace",
		found_opens: "Can stand open",
		found_guards: "Guards the home",
		found_danger: "Warns of danger",
		found_care: "A plant to look after",
		found_events: "Calendar",
		found_tasks: "To-do list",
		found_person: "Person",
		found_chosen: "Chosen by you",
		found_read_left: "Read as what is left",
		found_read_used: "Read as what is used up",
		found_no_switch: "No switch on its card",
		found_has_switch: "Switch on its card",
		found_ask_level: "Is this what is left of the part, or what is used up? What is left falls over time, what is used up rises.",
		found_ask_building: "Is this a window or door of your home? It may also belong to a device, such as a fridge or a car.",
		found_ask_program: "Is this a machine of your household, such as a washing machine? It may also be a printer or a computer.",
		found_by_user: "Left out by you",
		found_default_list: "Home Assistant sets this list up by itself. It appears in Today as soon as there is a calendar or another list.",
		found_today_gone: "Your dashboard has no card for today any more",
		found_too_many: "This service has more than {count} of them, and only the first {count} are shown",
		found_counting: "Week numbers and the like are left out",
		found_only_counts: "Only counts days, such as workdays, and has no events of yours",
		found_schedule: "The schedule of a device, not a calendar of yours",
		found_mirror: "You cannot both add and delete tasks here, so it probably only repeats those of another service",
		found_service: "Belongs to a service, not to a device in your home",
		found_topic_hidden: "You have hidden this topic in the code of the dashboard, under topics: hide",
		found_no_topic: "You want to see this, but there is no topic for it yet",
		found_presence_automatic: "Automatic",
		found_presence_asked: "This helper says whether somebody is at home. Whom does it mean? Leave it out if it means nobody in particular.",
		found_presence_for: "Now tells whether {name} is at home",
		found_helpers: {
			one: "{count} helper for presence",
			other: "{count} helpers for presence"
		},
		found_checking: "The sources are being checked",
		found_source: "Source: {name}",
		found_combines: "Combines several sources",
		found_helper: "A helper for presence",
		found_agreed: "The reliable sources agree",
		found_steady: "Steady, changes in 7 days: {count}",
		found_used: "Used by an automation or a helper",
		found_disputed: "Not sure, the sources contradict each other",
		found_person_itself: "Person in Home Assistant",
		found_source_unknown: "says nothing right now",
		found_source_stale: "no new position for more than a day",
		found_source_jumpy: {
			one: "changes too often, {count} time in 7 days",
			other: "changes too often, {count} times in 7 days"
		},
		found_source_no_history: "less than two days of history",
		found_now_in: "Now shown in",
		found_now_without_tile: "Now included, without its own tile",
		found_now_left_out: "Now left out",
		found_with_device: "Left out with its device",
		found_settled: "Settled by another choice",
		found_not_saved: "Not saved, see below",
		found_yaml: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Put this into your file under strategy:, in place of topics if it is already there.",
		found_same_kind: "{things} of the same kind",
		found_programs: {
			one: "{count} machine",
			other: "{count} machines"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robots"
		},
		found_worn: {
			one: "{count} device with parts to replace",
			other: "{count} devices with parts to replace"
		},
		found_parts: {
			one: "{count} part to replace",
			other: "{count} parts to replace"
		},
		found_openings: {
			one: "{count} window, door or lock",
			other: "{count} windows, doors and locks"
		},
		found_alarms: {
			one: "{count} alarm system",
			other: "{count} alarm systems"
		},
		found_detectors: {
			one: "{count} detector",
			other: "{count} detectors"
		},
		found_plants: {
			one: "{count} plant",
			other: "{count} plants"
		},
		found_calendars: {
			one: "{count} calendar",
			other: "{count} calendars"
		},
		found_lists: {
			one: "{count} to-do list",
			other: "{count} to-do lists"
		},
		found_contacts: {
			one: "{count} contact",
			other: "{count} contacts"
		},
		found_socket_list: {
			one: "{count} socket",
			other: "{count} sockets"
		},
		found_people: {
			one: "{count} person",
			other: "{count} people"
		},
		found_devices: {
			one: "{count} device",
			other: "{count} devices"
		},
		found_entities: {
			one: "{count} entity",
			other: "{count} entities"
		},
		further_values: {
			one: "{count} further value",
			other: "{count} further values"
		},
		of_integrations: {
			one: "{values} of {count} integration",
			other: "{values} of {count} integrations"
		},
		and_without_integration: {
			one: "{values} and {count} without one",
			other: "{values} and {count} without one"
		},
		without_integration: "Without an integration",
		found_rest_note: "The topics have no use for these. Lights, heating and other devices of your rooms are among them and stay there. The others, such as the values of a phone, a tablet or a car, say little about your home and are only counted here. That is no fault.",
		found_link_note: "See why something is shown or left out, and correct it.",
		found_unsaved: "Save your changes first. They are lost when you open this page.",
		room: "Room",
		entity: "Entity",
		attribute: "Attribute",
		attribute_note: "Empty: the state",
		room_note: "Rooms are the areas with devices in Home Assistant",
		as_room: "Empty: as in the room",
		as_device: "Empty: as on the device",
		room_color_note: "Without a choice: as in the room. The styles Sky, Plain and Theme show no room colours.",
		wide: "Twice as wide",
		subtitle: "Second line",
		subtitle_note: "Empty: what goes on in the room, such as \"2 lights on\"",
		subtitle_entity: "Second line from an entity",
		subtitle_entity_note: "Shown while the text above is empty",
		hide_subtitle: "Hide the second line",
		value_entity: "Value at the top right",
		value_note: "Empty: the temperature of the room",
		hide_value: "Hide the value",
		buttons: "Buttons (without any: automatic selection)",
		hide_buttons: "Hide the buttons",
		buttons_take_over: "Use automatic selection as a start",
		buttons_automatic: "Back to automatic",
		tap: "Tap",
		tap_room_note: "Default: opens the page of the room, or a popup with its devices where there is no page",
		tap_button_note: "Default: switches a light, runs a scene, a script or a button, and opens the popup of everything else. Holding opens the popup in browsers that report it.",
		tap_device_note: "Default: opens the popup",
		device_name_note: "Empty: the name of the device, without that of its room",
		robots: "All robots",
		robots_note: "The robots that vacuum, mop or mow, as chosen under \"What was found\". Choosing devices above turns this off.",
		full_name: "Show the full name",
		full_name_note: "Also with the name of the room in it",
		device_color_note: "Without a choice: the colour of the device. The styles Plain and Theme keep their own colour.",
		hide_control: "Hide slider and buttons",
		hide_control_note: "The switch stays",
		areas_note: "Empty: all rooms",
		exclude: "Never show",
		header_room_note: "Empty: the greeting and the state of the whole home",
		greeting_note: "Empty: the greeting",
		hide_date: "Hide the date",
		hide_chips: "Hide below the title",
		hide_chips_note: "The others appear when they have something to say",
		chip_people: "Who is at home",
		chip_dark_mode: "Switch for light and dark",
		chip_hints: "Hints (where their card is further down)",
		chip_problems: "Problems (without the card for hints)",
		chip_openings: "Open windows and doors",
		chip_device: "Devices that need you or are not reachable",
		chip_batteries: "Low batteries (without the card for hints)",
		chip_temperature: "Temperature",
		chip_humidity: "Humidity",
		chip_presence: "Presence",
		hints_card_note: "This card has no settings of its own. What you leave out in the settings of the dashboard is missing here, too.",
		heading: "Heading",
		config_required: "is required",
		config_view: "needs a title",
		config_view_content: "needs either cards or sections, and a type that fits; panels and strategies are not possible",
		config_view_segment: "must be a text of letters, digits, \"-\" and \"_\", such as energy; numbers are not possible",
		config_view_reserved: "must not begin with \"room-\" or be that of a topic, such as topic-today; these paths belong to the rooms and topics",
		config_view_path: "is used twice; every page needs its own path",
		config_style: "must be lamplight, rooms, sky, focus or theme",
		config_list: "must be a list",
		config_color: "must look like \"90, 160, 110\"",
		config_section: "must be a name or a section with a type",
		config_section_name: "must be one of controls, members, upkeep, history, device or a section with a type",
		config_section_type: "has an unknown type; use cards, entities or text",
		config_cards: "needs a list of cards",
		config_entities: "needs a list of entities such as light.kitchen",
		config_topics: "needs entries such as show, leave_out or hide",
		config_presence: "needs entries such as person.ada: binary_sensor.ada_home",
		config_fields: "needs entries such as development: show or health: leave_out",
		config_sources: "needs entries such as github: development or github: leave_out",
		config_hints: "needs an entry leave_out",
		config_topic: "can only contain today, household and security",
		config_bar: "needs entries such as hide or order",
		config_paths: "must be a list of paths such as topic-today",
		config_text: "needs a text",
		config_flag: "must be true or false",
		config_entity: "needs an entity such as light.kitchen",
		config_areas: "needs a list of area ids",
		config_action: "needs an action such as action: toggle",
		config_buttons: "needs a list of entries with an entity",
		config_list_of: "must be a list of:"
	};
})), 
// src/core/locales/es.ts
Sr, Cr = e((() => {
	Sr = {
		home: "Inicio",
		rooms: "Habitaciones",
		good_morning: "Buenos días",
		good_afternoon: "Hola",
		good_evening: "Buenas tardes",
		good_night: "Buenas noches",
		lights: "Luces",
		climate: "Climatización",
		covers: "Persianas y cortinas",
		media: "Multimedia",
		devices: "Dispositivos",
		sensors: "Sensores",
		no_robots: "No hay robots en este momento",
		no_devices_left: "Aquí ya no queda ningún aparato ni robot",
		devices_missing: "Elige dispositivos",
		room_missing: "Elige una habitación",
		room_unknown: "Esta habitación ya no existe",
		room_empty: "Esta habitación está oculta o no tiene dispositivos que mostrar",
		all_good: "Todo en orden",
		switch_to_dark: "Cambiar al modo oscuro",
		switch_to_light: "Cambiar al modo claro",
		count_batteries_low: {
			one: "{count} batería baja",
			other: "{count} baterías bajas"
		},
		title_batteries_low: {
			one: "Batería baja",
			other: "Baterías bajas"
		},
		count_problems: {
			one: "{count} problema",
			other: "{count} problemas"
		},
		title_problems: {
			one: "Problema",
			other: "Problemas"
		},
		lights_on: {
			one: "{count} luz encendida",
			other: "{count} luces encendidas"
		},
		title_lights_on: {
			one: "Luz encendida",
			other: "Luces encendidas"
		},
		count_open: {
			one: "{count} abierta",
			other: "{count} abiertas"
		},
		title_open: "Abierto",
		count_hints: {
			one: "{count} aviso",
			other: "{count} avisos"
		},
		no_hints: "No hay avisos en este momento",
		count_suggestions: {
			one: "{count} sugerencia",
			other: "{count} sugerencias"
		},
		part_due: "{part}: toca mantenimiento",
		show_less: "Mostrar menos",
		active_now: "Activo ahora",
		nothing_active: "Ahora mismo no hay nada activo",
		all_lights_off: "Apagar todas las luces",
		devices_on: {
			one: "{count} dispositivo encendido",
			other: "{count} dispositivos encendidos"
		},
		all_off: "Todo apagado",
		heating_on: "Calefacción encendida",
		climate_on: "Climatización encendida",
		media_on: "Multimedia en marcha",
		brightness: "Brillo",
		color_temperature: "Temperatura del color",
		color: "Color",
		color_orange: "Naranja",
		color_red: "Rojo",
		color_purple: "Morado",
		color_blue: "Azul",
		color_turquoise: "Turquesa",
		color_green: "Verde",
		history: "Historial",
		controls: "Controles",
		single_lights: "Luces individuales",
		also_on_device: "Más de este dispositivo",
		close: "Cerrar",
		back: "Atrás",
		more: "Detalles de Home Assistant",
		presence_on: "Presencia",
		presence_off: "Sin presencia",
		unavailable: "No disponible",
		increase: "Más calor",
		decrease: "Más fresco",
		card_failed: "No se ha podido mostrar esta tarjeta",
		now: "Ahora",
		now_degrees: "Ahora {value}",
		target_temperature: "Temperatura deseada",
		heat_to: "Calentar hasta",
		cool_to: "Enfriar hasta",
		fan_speed: "Velocidad del ventilador",
		preset: "Preajuste",
		swing: "Dirección del aire",
		position: "Posición",
		tilt: "Inclinación",
		open: "Abrir",
		close_cover: "Cerrar",
		stop: "Detener",
		play: "Reproducir",
		pause: "Pausar",
		start: "Iniciar",
		previous: "Anterior",
		next: "Siguiente",
		volume: "Volumen",
		mute: "Silenciar",
		muted: "Silenciado",
		louder: "Subir volumen",
		quieter: "Bajar volumen",
		source: "Fuente",
		return_home: "Volver a la base",
		locate: "Localizar",
		rooms_to_clean: "Limpiar habitaciones concretas",
		clean_rooms: "Limpiar las habitaciones seleccionadas",
		rooms_not_assigned: "Para limpiar habitaciones concretas, asigna las habitaciones del robot aspirador a tus áreas en su configuración en Home Assistant.",
		empty_dustbin: "Vaciar el depósito de polvo",
		wash_mop: "Lavar la mopa",
		dry_mop: "Secar la mopa",
		clean_station: "Limpiar la estación",
		upkeep: "Mantenimiento",
		part_replaced: "Restablecer",
		part_replaced_confirm: "Toca otra vez",
		suction: "Potencia de succión",
		battery: "Batería",
		lock: "Bloquear",
		unlock: "Desbloquear",
		unlock_confirm: "Toca otra vez para desbloquear",
		lock_needs_code: "Esta cerradura necesita un código. Abre los detalles de Home Assistant para usarla.",
		turn_on: "Encender",
		turn_off: "Apagar",
		turn_off_confirm: "Toca otra vez para apagar",
		edit_popup: "Personalizar ventana emergente",
		applies_to: "Se aplica a",
		only_this_device: "Solo este dispositivo",
		all_of_kind: "Todos los dispositivos de este tipo",
		others_keep_own: "Dispositivos que conservan su propio contenido",
		add_text: "Texto",
		add_entities: "Entidades",
		add_cards: "Tarjeta",
		add_another_card: "Otra tarjeta",
		text: "Texto",
		entities: "Entidades",
		cards: "Tarjeta",
		entities_by_line: "Entidades, una por línea",
		heading_optional: "Encabezado (opcional)",
		edit: "Editar",
		remove: "Eliminar",
		move: "Mover",
		show: "Mostrar",
		hide: "Ocultar",
		reset: "Restablecer valores predeterminados",
		save: "Guardar",
		cancel: "Cancelar",
		discard: "Descartar",
		keep_editing: "Seguir editando",
		discard_question: "¿Descartar los cambios?",
		loading: "Cargando…",
		toggle_code: "Alternar entre formulario y código",
		no_card_editor: "El editor de tarjetas de Home Assistant no está disponible aquí.",
		section_empty: "Esta sección todavía está vacía. Rellénala o elimínala.",
		save_failed: "No guardado",
		no_connection: "No se puede conectar con Home Assistant.",
		no_answer: "Home Assistant no responde. Puede que los cambios se hayan guardado igualmente.",
		not_our_dashboard: "Esta página ya no es un panel de control Full House.",
		code_invalid: "El código de esta tarjeta aún no es válido. Corrígelo o elimina la tarjeta.",
		yaml_dashboard: "Este panel de control está en un archivo YAML, que Home Assistant no puede modificar. Sustituye las ventanas emergentes de tu archivo por esto:",
		yaml_settings: "Este panel de control está en un archivo YAML, que Home Assistant no puede modificar. Pon esto en el nivel superior de tu archivo, en lugar del bloque full_house: si ya existe:",
		dashboard_settings: "Configuración del panel de control",
		strategy_description: "Se crea solo a partir de tus habitaciones y dispositivos.",
		card_room_name: "Full House – Habitación",
		card_room_description: "Muestra una habitación de un vistazo con sus dispositivos más importantes.",
		card_entity_name: "Full House – Dispositivo",
		card_entity_description: "Muestra un dispositivo con su control habitual.",
		card_devices_name: "Full House – Lista de dispositivos",
		card_devices_description: "Muestra una lista de dispositivos con sus interruptores y controles.",
		card_heading_name: "Full House – Encabezado",
		card_heading_description: "Muestra el título de un grupo de tarjetas.",
		card_header_name: "Full House – Cabecera",
		card_header_description: "Muestra un saludo o una habitación con lo que importa en este momento.",
		card_active_name: "Full House – Activo ahora",
		card_active_description: "Muestra todo lo que está en marcha en este momento, excepto las luces.",
		card_hints_name: "Full House – Avisos",
		card_hints_description: "Muestra lo que te necesita: peligros, averías, mantenimiento, plantas y baterías bajas.",
		general: "General",
		title: "Título",
		name: "Nombre",
		icon: "Icono",
		path: "Dirección",
		style: "Estilo",
		style_lamplight: "Luz de lámparas – las habitaciones brillan con la luz de sus lámparas",
		style_rooms: "Colores de las habitaciones – cada habitación tiene el suyo",
		style_sky: "Cielo – sobre el cielo de cada hora",
		style_focus: "Liso – un solo color para lo que está encendido",
		style_theme: "Tema – con los colores de tu tema de Home Assistant",
		accent_color: "Color de lo que está encendido",
		standard_color: "Color estándar",
		theme_color: "Usar el color del tema en lugar de los de las lámparas",
		weather: "Tiempo",
		rooms_note: "Las habitaciones nuevas aparecen solas. Una vez ordenadas, la primera es la más grande.",
		rooms_note_taken_over: "Tú colocas las habitaciones en el panel de control. El nombre, el icono y el color se aplican a todas las tarjetas.",
		no_rooms: "Aún no hay habitaciones. Asigna tus dispositivos a áreas en Home Assistant.",
		room_color: "Color (visible en Luz de lámparas y Colores de las habitaciones)",
		automatic_color: "Color automático",
		sort_by_name: "Ordenar por nombre",
		hidden_devices: "Dispositivos ocultos",
		hidden_note: "Estas entidades no aparecen en ninguna parte del panel de control.",
		hidden_note_taken_over: "Estas entidades no aparecen en los recuentos, las ventanas emergentes ni los botones automáticos. De las listas de tus páginas tienes que quitarlas tú.",
		left_out_hints: "Avisos excluidos",
		left_out_hints_note: "Los avisos sobre estas entidades no aparecen, por ejemplo los de una batería, una pieza o una planta. Los peligros aparecen siempre.",
		pages_note: "Tus propias páginas. La barra inferior también las muestra.",
		add_page: "Añadir página",
		new_page: "Página nueva",
		sections_note: "Esta página se compone de secciones. Cambia su contenido en el código del panel de control.",
		popups: "Ventanas emergentes",
		popups_note: "Cambia aquí el título y el icono. Para el contenido, abre la ventana emergente en el panel de control y elige «Personalizar ventana emergente».",
		add_popup_device: "Añadir para un dispositivo",
		add_popup_kind: "Añadir para todos los dispositivos de un tipo",
		reset_content: "Restablecer el contenido predeterminado",
		no_form: "El formulario no está disponible aquí. Cambia la configuración en el código del panel de control.",
		not_applied: "El último cambio aún no se aplica: {details}",
		pages: "Páginas",
		bar: "Barra",
		bar_home: "Inicio",
		bar_note: "La barra inferior permite cambiar entre estas páginas. «Inicio» siempre va primero. Una página oculta solo falta en la barra.",
		bar_empty: "La barra aparece en cuanto hay otra página además de «Inicio».",
		default_order: "Orden predeterminado",
		program: "Programa",
		phase: "Fase",
		resume: "Reanudar",
		unloaded: "Ya vaciado",
		program_running: "En marcha",
		program_paused: "En pausa",
		program_waiting: "Empieza luego",
		program_finished: "Terminado",
		program_stopped: "Interrumpido",
		program_off: "Apagado",
		done_at: "fin: {time}",
		title_done_at: "Fin",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} sin conexión",
			other: "{count} sin conexión"
		},
		title_not_reachable: "Sin conexión",
		device_not_reachable: "Sin conexión",
		count_need_you: {
			one: "{count} te necesita",
			other: "{count} te necesitan"
		},
		need_you_names: {
			one: "te necesita: {names}",
			other: "te necesitan: {names}"
		},
		title_needs_you: "Atención necesaria",
		all_done: "Todo hecho",
		maintenance_due: "Mantenimiento necesario",
		part_left: "{amount} restante",
		part_used: "{amount} de uso",
		needs_care: "Necesita cuidados",
		plant_moisture_low: "Tierra demasiado seca",
		plant_moisture_high: "Tierra demasiado húmeda",
		plant_conductivity_low: "Faltan nutrientes",
		plant_conductivity_high: "Demasiados nutrientes",
		plant_temperature_low: "Temperatura demasiado baja",
		plant_temperature_high: "Temperatura demasiado alta",
		plant_humidity_low: "Aire demasiado seco",
		plant_humidity_high: "Aire demasiado húmedo",
		plant_brightness_low: "Muy poca luz",
		plant_brightness_high: "Demasiada luz",
		device_battery_low: "Batería baja",
		all_closed: "Todo cerrado",
		count_watched: {
			one: "{count} bajo vigilancia",
			other: "{count} bajo vigilancia"
		},
		door_open: "Puerta abierta",
		window_open: "Ventana abierta",
		door_lock_silent: "Cerradura sin conexión",
		door_opener_silent: "Motor sin conexión",
		door_contact_silent: "Contacto sin conexión",
		without_area: "Otros",
		no_danger: "Sin peligro",
		danger_smoke: "Humo",
		danger_carbon_monoxide: "Monóxido de carbono",
		danger_gas: "Gas",
		danger_moisture: "Agua",
		danger_alarm: "Alarma",
		topic_household: "Hogar",
		topic_security: "Seguridad",
		topic_home: "En casa",
		topics: "Categorías",
		people: "Personas",
		at_home: "en casa",
		away: "fuera de casa",
		name_at_home: "{name} está en casa",
		name_away: "{name} está fuera de casa",
		count_at_home: {
			one: "{count} en casa",
			other: "{count} en casa"
		},
		nobody_home: "Nadie en casa",
		count_unsure: {
			one: "{count} sin confirmar",
			other: "{count} sin confirmar"
		},
		not_sure: "No es seguro",
		not_assigned: "Sin asignar",
		assign_devices: "Asigna tus dispositivos a áreas en Home Assistant y se convertirán en habitaciones.",
		devices_without_room: {
			one: "{count} dispositivo sin habitación",
			other: "{count} dispositivos sin habitación"
		},
		done: "Hecho",
		reachable_again: "Conexión recuperada",
		detectors: "Detectores",
		all_day: "Todo el día",
		tomorrow: "Mañana",
		in_minutes: "en {value} min",
		in_hours: "en {value} h",
		today: "Hoy",
		open_tasks: {
			one: "{count} tarea pendiente",
			other: "{count} tareas pendientes"
		},
		overdue: "Con retraso",
		no_date: "Sin fecha",
		nothing_planned: "Nada previsto",
		no_open_tasks: "No hay tareas pendientes",
		calendar_unreadable: "No se puede leer un calendario",
		tasks_unreadable: "No se pueden leer las tareas",
		list_unreadable: "No se puede leer esta lista",
		next_days: "Próximos siete días",
		more_events: {
			one: "y {count} más",
			other: "y {count} más"
		},
		more_tasks: {
			one: "y {count} más",
			other: "y {count} más"
		},
		more_hints: {
			one: "y {count} más",
			other: "y {count} más"
		},
		parts_and_more: {
			one: "{first} y {count} más",
			other: "{first} y {count} más"
		},
		sources_and_more: {
			one: "{first} y {count} más",
			other: "{first} y {count} más"
		},
		more_devices: {
			one: "y {count} más",
			other: "y {count} más"
		},
		leave_out: "Excluir",
		level_left: "Lo que queda",
		level_used: "Lo que se ha gastado",
		add_switch: "Añadir un interruptor",
		remove_switch: "Quitar el interruptor",
		found: "Lo que se ha encontrado",
		found_note: "El panel de control lo ha elegido por sí solo. Aquí ves por qué y puedes corregirlo. Tu elección se guarda al momento. Lo que excluyas aquí se queda en su habitación.",
		found_note_read: "El panel de control lo ha elegido por sí solo. Aquí ves por qué. Solo los administradores pueden cambiarlo.",
		found_note_read_by_hand: "Esto es lo que encuentra la selección automática. Solo los administradores pueden cambiarlo. Los mosaicos, tarjetas y páginas nuevos ya no aparecen solos, porque este panel de control se edita a mano.",
		found_note_editing: "Esto es lo que encuentra la selección automática. Termina de editar el panel de control para corregirlo aquí.",
		found_note_fixed: "Este panel de control no tiene configuración propia, así que aquí no se puede elegir nada. La página muestra lo que encuentra la selección automática.",
		found_note_by_hand: "Esto es lo que encuentra la selección automática. Puedes corregirlo, y tu elección se aplica al momento a las tarjetas que hay en tu panel de control. Los mosaicos, tarjetas y páginas nuevos ya no aparecen solos, porque ahora lo editas a mano.",
		found_no_tile: "Tu panel de control no tiene ningún mosaico para estos dispositivos, ni una lista de Seguridad u Hogar que los muestre siempre. Lo que tiene habitación se queda en ella.",
		found_no_tile_but_header: "Tu panel de control no tiene ningún mosaico para estos dispositivos, ni una lista de Seguridad u Hogar que los muestre siempre. Lo que tiene habitación se queda en ella. La cabecera avisa cuando estos dispositivos te necesitan.",
		found_no_tile_but_header_and_hints: "Tu panel de control no tiene ningún mosaico para estos dispositivos, ni una lista de Seguridad u Hogar que los muestre siempre. Lo que tiene habitación se queda en ella. La cabecera y la tarjeta de avisos te informan cuando estos dispositivos te necesitan.",
		found_alone: "Un solo dispositivo no tiene categoría propia. Se queda en su habitación, y la página de inicio avisa cuando te necesita.",
		found_nothing: "Aún no se ha encontrado nada para las categorías. Las lavadoras, ventanas, plantas, calendarios y similares aparecen aquí por sí solos.",
		found_suggested: "Podría ser útil",
		found_suggested_note: "El panel de control ha reconocido esto, pero no sabe si quieres verlo.",
		field_activity: "Actividad",
		field_health: "Salud",
		field_technology: "Tecnología",
		field_development: "Desarrollo",
		field_energy: "Energía",
		field_media: "Multimedia",
		field_environment: "Medio ambiente",
		found_recognised: "Reconocido, su página llegará más adelante",
		found_accepted: "Aceptado, su página llegará más adelante",
		found_left_out_with_field: "Excluido junto con su tema",
		found_private_device: "Un dispositivo privado",
		found_no_page: "Aún sin página",
		found_browser: "Un navegador que muestra el panel de control",
		found_browsers: {
			one: "{count} navegador",
			other: "{count} navegadores"
		},
		found_field_sources: {
			one: "{count} fuente",
			other: "{count} fuentes"
		},
		found_field_devices: {
			one: "{count} dispositivo o proyecto",
			other: "{count} dispositivos o proyectos"
		},
		found_integrations: {
			one: "{count} integración, {things}",
			other: "{count} integraciones, {things}"
		},
		found_measures: "Mide {what}, no encaja en ninguna categoría",
		class_volume_storage: "el nivel de llenado",
		class_volume: "el volumen",
		class_volume_flow_rate: "el caudal",
		class_water: "el consumo de agua",
		class_gas: "el consumo de gas",
		class_monetary: "los costes",
		class_ph: "el pH",
		class_precipitation: "las precipitaciones",
		class_pressure: "la presión",
		found_where: "¿A qué tema pertenece?",
		leave_all_out: "Excluir todo",
		add_source: "Añadir",
		found_shown: "Se muestran",
		found_none: "Nada por ahora",
		found_unsure: "Por confirmar",
		found_unsure_note: "El panel de control solo ha reconocido estos elementos en parte, así que no los usa en las categorías. Toca un nombre para ver el dispositivo.",
		found_sockets: "Enchufes de electrodomésticos",
		found_sockets_note: "Estos enchufes e interruptores miden el consumo o controlan otros que lo hacen. Encienden y apagan un electrodoméstico o quizá alimentan alguno, porque ambos están en la misma habitación o uno de ellos no tiene habitación. Si no eliges nada, sus tarjetas no tienen interruptor, porque un toque podría detener un programa. Con un interruptor en la tarjeta, basta un toque, sin confirmación.",
		found_left_out: "Excluidos",
		found_program: "Ejecuta un programa",
		found_cleans: "Limpia por sí solo",
		found_mows: "Corta el césped por sí solo",
		found_wears: "Tiene piezas que hay que cambiar",
		found_part: "Pieza que hay que cambiar",
		found_opens: "Se abre y se cierra",
		found_guards: "Protege la casa",
		found_danger: "Avisa de un peligro",
		found_care: "Planta que cuidar",
		found_events: "Calendario",
		found_tasks: "Lista de tareas",
		found_person: "Persona",
		found_chosen: "Elegido por ti",
		found_read_left: "Interpretado como lo que queda",
		found_read_used: "Interpretado como lo que se ha gastado",
		found_no_switch: "Sin interruptor en su tarjeta",
		found_has_switch: "Con interruptor en su tarjeta",
		found_ask_level: "¿Es lo que queda de la pieza o lo que se ha gastado? Lo que queda baja con el tiempo, lo que se ha gastado sube.",
		found_ask_building: "¿Es una ventana o puerta de tu casa? También puede ser de un aparato, como un frigorífico, o de un coche.",
		found_ask_program: "¿Es un electrodoméstico de tu casa, como una lavadora? También puede ser una impresora o un ordenador.",
		found_by_user: "Excluido por ti",
		found_default_list: "Home Assistant crea esta lista por sí solo. Aparece en Hoy en cuanto hay un calendario u otra lista.",
		found_today_gone: "Tu panel de control ya no tiene ninguna tarjeta para hoy",
		found_too_many: "Este servicio tiene más de {count} elementos de este tipo y solo se muestran los primeros {count}",
		found_counting: "Los números de semana y similares quedan excluidos",
		found_only_counts: "Solo cuenta días, como los laborables, y no contiene eventos tuyos",
		found_schedule: "La programación de un dispositivo, no un calendario tuyo",
		found_mirror: "Aquí no puedes añadir y también eliminar tareas, así que probablemente solo repite las de otro servicio",
		found_service: "Pertenece a un servicio, no a un dispositivo de tu casa",
		found_topic_hidden: "Has ocultado esta categoría en el código del panel de control, en topics: hide",
		found_no_topic: "Quieres verlo, pero todavía no hay ninguna categoría para ello",
		found_presence_automatic: "Automático",
		found_presence_asked: "Este ayudante indica si hay alguien en casa. ¿A quién se refiere? Exclúyelo si no se refiere a nadie en particular.",
		found_presence_for: "Ahora indica si {name} está en casa",
		found_helpers: {
			one: "{count} ayudante de presencia",
			other: "{count} ayudantes de presencia"
		},
		found_checking: "Comprobando las fuentes",
		found_source: "Fuente: {name}",
		found_combines: "Combina varias fuentes",
		found_helper: "Un ayudante de presencia",
		found_agreed: "Las fuentes fiables coinciden",
		found_steady: "Estable, cambios en 7 días: {count}",
		found_used: "Usado por una automatización o un ayudante",
		found_disputed: "No es seguro, las fuentes se contradicen",
		found_person_itself: "Persona en Home Assistant",
		found_source_unknown: "ahora mismo no indica nada",
		found_source_stale: "sin nueva ubicación desde hace más de un día",
		found_source_jumpy: {
			one: "cambia demasiado, {count} vez en 7 días",
			other: "cambia demasiado, {count} veces en 7 días"
		},
		found_source_no_history: "menos de dos días de historial",
		found_now_in: "Ahora se muestra en",
		found_now_without_tile: "Ahora incluido, sin mosaico propio",
		found_now_left_out: "Ahora excluido",
		found_with_device: "Excluido junto con su dispositivo",
		found_settled: "Resuelto por otra elección",
		found_not_saved: "No guardado, ver abajo",
		found_yaml: "Este panel de control está en un archivo YAML, que Home Assistant no puede modificar. Pon esto en tu archivo dentro de strategy:, en lugar de topics si ya está ahí.",
		found_same_kind: "{things} del mismo tipo",
		found_programs: {
			one: "{count} electrodoméstico",
			other: "{count} electrodomésticos"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robots"
		},
		found_worn: {
			one: "{count} dispositivo con piezas que hay que cambiar",
			other: "{count} dispositivos con piezas que hay que cambiar"
		},
		found_parts: {
			one: "{count} pieza que hay que cambiar",
			other: "{count} piezas que hay que cambiar"
		},
		found_openings: {
			one: "{count} ventana, puerta o cerradura",
			other: "{count} ventanas, puertas y cerraduras"
		},
		found_alarms: {
			one: "{count} sistema de alarma",
			other: "{count} sistemas de alarma"
		},
		found_detectors: {
			one: "{count} detector",
			other: "{count} detectores"
		},
		found_plants: {
			one: "{count} planta",
			other: "{count} plantas"
		},
		found_calendars: {
			one: "{count} calendario",
			other: "{count} calendarios"
		},
		found_lists: {
			one: "{count} lista de tareas",
			other: "{count} listas de tareas"
		},
		found_contacts: {
			one: "{count} contacto",
			other: "{count} contactos"
		},
		found_socket_list: {
			one: "{count} enchufe",
			other: "{count} enchufes"
		},
		found_people: {
			one: "{count} persona",
			other: "{count} personas"
		},
		found_devices: {
			one: "{count} dispositivo",
			other: "{count} dispositivos"
		},
		found_entities: {
			one: "{count} entidad",
			other: "{count} entidades"
		},
		further_values: {
			one: "{count} valor más",
			other: "{count} valores más"
		},
		of_integrations: {
			one: "{values} de {count} integración",
			other: "{values} de {count} integraciones"
		},
		and_without_integration: {
			one: "{values} y {count} sin integración",
			other: "{values} y {count} sin integración"
		},
		without_integration: "Sin integración",
		found_rest_note: "Las categorías no pueden aprovechar estos elementos. Entre ellos hay luces, calefacción y otros dispositivos de tus habitaciones, que siguen allí. Los demás, como los valores de un móvil, una tableta o un coche, dicen poco de tu casa y aquí solo se cuentan. No es ningún error.",
		found_link_note: "Mira por qué algo se muestra o se excluye, y corrígelo.",
		found_unsaved: "Guarda primero los cambios. Se perderán si abres esta página.",
		room: "Habitación",
		entity: "Entidad",
		attribute: "Atributo",
		attribute_note: "Vacío: el estado",
		room_note: "Las habitaciones son las áreas con dispositivos en Home Assistant",
		as_room: "Vacío: como en la habitación",
		as_device: "Vacío: como en el dispositivo",
		room_color_note: "Si no eliges nada: como en la habitación. Los estilos Cielo, Liso y Tema no muestran los colores de las habitaciones.",
		wide: "El doble de ancho",
		subtitle: "Segunda línea",
		subtitle_note: "Vacío: lo que pasa en la habitación, por ejemplo «2 luces encendidas»",
		subtitle_entity: "Segunda línea a partir de una entidad",
		subtitle_entity_note: "Se muestra mientras el texto de arriba esté vacío",
		hide_subtitle: "Ocultar la segunda línea",
		value_entity: "Valor arriba a la derecha",
		value_note: "Vacío: la temperatura de la habitación",
		hide_value: "Ocultar el valor",
		buttons: "Botones (si no hay ninguno: selección automática)",
		hide_buttons: "Ocultar los botones",
		buttons_take_over: "Partir de la selección automática",
		buttons_automatic: "Volver a la selección automática",
		tap: "Al tocar",
		tap_room_note: "Por defecto: abre la página de la habitación, o una ventana emergente con sus dispositivos si no hay página",
		tap_button_note: "Por defecto: enciende o apaga una luz, ejecuta una escena, un script o un botón, y abre la ventana emergente de todo lo demás. Al mantener pulsado se abre la ventana emergente en los navegadores que lo comunican.",
		tap_device_note: "Por defecto: abre la ventana emergente",
		device_name_note: "Vacío: el nombre del dispositivo, sin el de su habitación",
		robots: "Todos los robots",
		robots_note: "Los robots que aspiran, friegan o cortan el césped, según lo elegido en «Lo que se ha encontrado». Si eliges dispositivos arriba, esta opción se desactiva.",
		full_name: "Mostrar el nombre completo",
		full_name_note: "Aunque incluya el nombre de la habitación",
		device_color_note: "Si no eliges nada: el color del dispositivo. Los estilos Liso y Tema mantienen su propio color.",
		hide_control: "Ocultar el control deslizante y los botones",
		hide_control_note: "El interruptor se mantiene",
		areas_note: "Vacío: todas las habitaciones",
		exclude: "No mostrar nunca",
		header_room_note: "Vacío: el saludo y el estado de toda la casa",
		greeting_note: "Vacío: el saludo",
		hide_date: "Ocultar la fecha",
		hide_chips: "Ocultar debajo del título",
		hide_chips_note: "Los demás aparecen cuando tienen algo que decir",
		chip_people: "Quién está en casa",
		chip_dark_mode: "Selector de modo claro y oscuro",
		chip_hints: "Avisos (si su tarjeta está más abajo)",
		chip_problems: "Problemas (sin la tarjeta de avisos)",
		chip_openings: "Ventanas y puertas abiertas",
		chip_device: "Dispositivos que te necesitan o están sin conexión",
		chip_batteries: "Baterías bajas (sin la tarjeta de avisos)",
		chip_temperature: "Temperatura",
		chip_humidity: "Humedad",
		chip_presence: "Presencia",
		hints_card_note: "Esta tarjeta no tiene ajustes propios. Lo que excluyas en los ajustes del panel de control tampoco aparece aquí.",
		heading: "Encabezado",
		config_required: "falta",
		config_view: "necesita un título",
		config_view_content: "necesita tarjetas (cards) o secciones (sections) y un tipo adecuado; los paneles y las estrategias no son posibles",
		config_view_segment: "debe ser un texto con letras sin tilde, cifras, \"-\" y \"_\", por ejemplo energia; los números solos no son posibles",
		config_view_reserved: "no debe empezar por \"room-\" ni ser la ruta de una categoría, como topic-today; estas rutas pertenecen a las habitaciones y categorías",
		config_view_path: "aparece dos veces; cada página necesita su propia ruta",
		config_style: "debe ser lamplight, rooms, sky, focus o theme",
		config_list: "debe ser una lista",
		config_color: "debe tener un formato como \"90, 160, 110\"",
		config_section: "debe ser un nombre o una sección con un tipo",
		config_section_name: "debe ser controls, members, upkeep, history, device o una sección con un tipo",
		config_section_type: "tiene un tipo desconocido; usa cards, entities o text",
		config_cards: "necesita una lista de tarjetas",
		config_entities: "necesita una lista de entidades como light.kitchen",
		config_topics: "necesita entradas como show, leave_out o hide",
		config_presence: "necesita entradas como person.ada: binary_sensor.ada_home",
		config_fields: "necesita entradas como development: show o health: leave_out",
		config_sources: "necesita entradas como github: development o github: leave_out",
		config_hints: "necesita una entrada leave_out",
		config_topic: "solo puede contener today, household y security",
		config_bar: "necesita entradas como hide u order",
		config_paths: "debe ser una lista de rutas como topic-today",
		config_text: "necesita un texto",
		config_flag: "debe ser true o false",
		config_entity: "necesita una entidad como light.kitchen",
		config_areas: "necesita una lista de ID de áreas",
		config_action: "necesita una acción como action: toggle",
		config_buttons: "necesita una lista de entradas con una entidad",
		config_list_of: "debe ser una lista de:"
	};
})), 
// src/core/locales/fr.ts
wr, Tr = e((() => {
	wr = {
		home: "Accueil",
		rooms: "Pièces",
		good_morning: "Bonjour",
		good_afternoon: "Bonjour",
		good_evening: "Bonsoir",
		good_night: "Bonne nuit",
		lights: "Lumières",
		climate: "Climat",
		covers: "Volets et rideaux",
		media: "Multimédia",
		devices: "Appareils",
		sensors: "Capteurs",
		no_robots: "Aucun robot pour le moment",
		no_devices_left: "Il n'y a plus d'appareil ni de robot ici",
		devices_missing: "Choisissez des appareils",
		room_missing: "Choisissez une pièce",
		room_unknown: "Cette pièce n'existe plus",
		room_empty: "Cette pièce est masquée ou n'a aucun appareil à afficher",
		all_good: "Tout va bien",
		switch_to_dark: "Passer en mode sombre",
		switch_to_light: "Passer en mode clair",
		count_batteries_low: {
			one: "{count} batterie faible",
			other: "{count} batteries faibles"
		},
		title_batteries_low: {
			one: "Batterie faible",
			other: "Batteries faibles"
		},
		count_problems: {
			one: "{count} problème",
			other: "{count} problèmes"
		},
		title_problems: {
			one: "Problème",
			other: "Problèmes"
		},
		lights_on: {
			one: "{count} lumière allumée",
			other: "{count} lumières allumées"
		},
		title_lights_on: {
			one: "Lumière allumée",
			other: "Lumières allumées"
		},
		count_open: {
			one: "{count} ouverte",
			other: "{count} ouvertes"
		},
		title_open: "Ouvert",
		count_hints: {
			one: "{count} alerte",
			other: "{count} alertes"
		},
		no_hints: "Aucune alerte pour le moment",
		count_suggestions: {
			one: "{count} suggestion",
			other: "{count} suggestions"
		},
		part_due: "{part} : entretien à faire",
		show_less: "Afficher moins",
		active_now: "Actif en ce moment",
		nothing_active: "Rien n'est actif en ce moment",
		all_lights_off: "Éteindre toutes les lumières",
		devices_on: {
			one: "{count} appareil allumé",
			other: "{count} appareils allumés"
		},
		all_off: "Tout est éteint",
		heating_on: "Chauffage en marche",
		climate_on: "Climatisation en marche",
		media_on: "Multimédia en marche",
		brightness: "Luminosité",
		color_temperature: "Température de couleur",
		color: "Couleur",
		color_orange: "Orange",
		color_red: "Rouge",
		color_purple: "Violet",
		color_blue: "Bleu",
		color_turquoise: "Turquoise",
		color_green: "Vert",
		history: "Historique",
		controls: "Commandes",
		single_lights: "Lumières individuelles",
		also_on_device: "Autres éléments de cet appareil",
		close: "Fermer",
		back: "Retour",
		more: "Détails Home Assistant",
		presence_on: "Présence",
		presence_off: "Aucune présence",
		unavailable: "Indisponible",
		increase: "Plus chaud",
		decrease: "Plus frais",
		card_failed: "Impossible d'afficher cette carte",
		now: "Maintenant",
		now_degrees: "Actuellement {value}",
		target_temperature: "Température cible",
		heat_to: "Chauffer jusqu'à",
		cool_to: "Refroidir jusqu'à",
		fan_speed: "Vitesse du ventilateur",
		preset: "Préréglage",
		swing: "Direction de l'air",
		position: "Position",
		tilt: "Inclinaison",
		open: "Ouvrir",
		close_cover: "Fermer",
		stop: "Arrêter",
		play: "Lecture",
		pause: "Pause",
		start: "Démarrer",
		previous: "Précédent",
		next: "Suivant",
		volume: "Volume",
		mute: "Couper le son",
		muted: "Son coupé",
		louder: "Plus fort",
		quieter: "Moins fort",
		source: "Source",
		return_home: "Retourner à la base",
		locate: "Localiser",
		rooms_to_clean: "Nettoyer certaines pièces",
		clean_rooms: "Nettoyer les pièces sélectionnées",
		rooms_not_assigned: "Pour nettoyer certaines pièces seulement, associez les pièces de l'aspirateur à celles de Home Assistant dans les paramètres de l'aspirateur.",
		empty_dustbin: "Vider le bac à poussière",
		wash_mop: "Laver la serpillière",
		dry_mop: "Sécher la serpillière",
		clean_station: "Nettoyer la station",
		upkeep: "Entretien",
		part_replaced: "Réinitialiser",
		part_replaced_confirm: "Appuyez à nouveau",
		suction: "Puissance d'aspiration",
		battery: "Batterie",
		lock: "Verrouiller",
		unlock: "Déverrouiller",
		unlock_confirm: "Appuyez à nouveau pour déverrouiller",
		lock_needs_code: "Cette serrure nécessite un code. Ouvrez les détails Home Assistant pour l'utiliser.",
		turn_on: "Allumer",
		turn_off: "Éteindre",
		turn_off_confirm: "Appuyez à nouveau pour éteindre",
		edit_popup: "Personnaliser le pop-up",
		applies_to: "S'applique à",
		only_this_device: "Cet appareil uniquement",
		all_of_kind: "Tous les appareils de ce type",
		others_keep_own: "Appareils qui gardent leur propre contenu",
		add_text: "Texte",
		add_entities: "Entités",
		add_cards: "Carte",
		add_another_card: "Autre carte",
		text: "Texte",
		entities: "Entités",
		cards: "Carte",
		entities_by_line: "Entités, une par ligne",
		heading_optional: "Titre (facultatif)",
		edit: "Modifier",
		remove: "Supprimer",
		move: "Déplacer",
		show: "Afficher",
		hide: "Masquer",
		reset: "Rétablir les valeurs par défaut",
		save: "Enregistrer",
		cancel: "Annuler",
		discard: "Abandonner",
		keep_editing: "Continuer la modification",
		discard_question: "Abandonner vos modifications\xA0?",
		loading: "Chargement…",
		toggle_code: "Basculer entre formulaire et code",
		no_card_editor: "L'éditeur de cartes de Home Assistant n'est pas disponible ici.",
		section_empty: "Cette section est encore vide. Remplissez-la ou supprimez-la.",
		save_failed: "Non enregistré",
		no_connection: "Home Assistant est injoignable.",
		no_answer: "Home Assistant ne répond pas. Les modifications ont peut-être été enregistrées malgré tout.",
		not_our_dashboard: "Cette page n'est plus un tableau de bord Full House.",
		code_invalid: "Le code de cette carte n'est pas encore valide. Corrigez-le ou supprimez la carte.",
		yaml_dashboard: "Ce tableau de bord se trouve dans un fichier YAML, que Home Assistant ne peut pas modifier. Remplacez les pop-ups de votre fichier par ceci\xA0:",
		yaml_settings: "Ce tableau de bord se trouve dans un fichier YAML, que Home Assistant ne peut pas modifier. Placez ceci au premier niveau de votre fichier, à la place d'un éventuel bloc full_house: existant\xA0:",
		dashboard_settings: "Paramètres du tableau de bord",
		strategy_description: "Se construit tout seul à partir de vos pièces et de vos appareils.",
		card_room_name: "Full House – Pièce",
		card_room_description: "Affiche une pièce en un coup d'œil avec ses appareils les plus importants.",
		card_entity_name: "Full House – Appareil",
		card_entity_description: "Affiche un appareil avec sa commande habituelle.",
		card_devices_name: "Full House – Liste d'appareils",
		card_devices_description: "Affiche une liste d'appareils avec leurs interrupteurs et leurs commandes.",
		card_heading_name: "Full House – Titre",
		card_heading_description: "Affiche le titre d'un groupe de cartes.",
		card_header_name: "Full House – En-tête",
		card_header_description: "Affiche un message d'accueil ou une pièce avec ce qui compte en ce moment.",
		card_active_name: "Full House – Actif en ce moment",
		card_active_description: "Affiche tout ce qui fonctionne en ce moment, sauf les lumières.",
		card_hints_name: "Full House – Alertes",
		card_hints_description: "Affiche ce qui a besoin de vous : dangers, pannes, entretien, plantes et batteries faibles.",
		general: "Général",
		title: "Titre",
		name: "Nom",
		icon: "Icône",
		path: "Adresse",
		style: "Style",
		style_lamplight: "Lueur des lampes – les pièces brillent à la lumière de leurs lampes",
		style_rooms: "Couleurs des pièces – chaque pièce a la sienne",
		style_sky: "Ciel – sur fond de ciel, selon l'heure",
		style_focus: "Uni – une seule couleur pour ce qui est allumé",
		style_theme: "Thème – aux couleurs de votre thème Home Assistant",
		accent_color: "Couleur de ce qui est allumé",
		standard_color: "Couleur standard",
		theme_color: "Utiliser la couleur du thème au lieu de celles des lampes",
		weather: "Météo",
		rooms_note: "Les nouvelles pièces apparaissent toutes seules. Une fois triées, la première est la plus grande.",
		rooms_note_taken_over: "Vous disposez vous-même les pièces sur le tableau de bord. Le nom, l'icône et la couleur s'appliquent à toutes les cartes.",
		no_rooms: "Pas encore de pièces. Attribuez vos appareils à des pièces dans Home Assistant.",
		room_color: "Couleur (visible avec Lueur des lampes et Couleurs des pièces)",
		automatic_color: "Couleur automatique",
		sort_by_name: "Trier par nom",
		hidden_devices: "Appareils masqués",
		hidden_note: "Ces entités n'apparaissent nulle part sur le tableau de bord.",
		hidden_note_taken_over: "Ces entités sont absentes des compteurs, des pop-ups et des boutons automatiques. Retirez-les vous-même des listes de vos pages.",
		left_out_hints: "Alertes exclues",
		left_out_hints_note: "Les alertes concernant ces entités n'apparaissent pas, par exemple pour une batterie, une pièce d'usure ou une plante. Les dangers apparaissent toujours.",
		pages_note: "Vos propres pages. La barre du bas les affiche aussi.",
		add_page: "Ajouter une page",
		new_page: "Nouvelle page",
		sections_note: "Cette page est composée de sections. Modifiez son contenu dans le code du tableau de bord.",
		popups: "Pop-ups",
		popups_note: "Modifiez ici le titre et l'icône. Pour le contenu, ouvrez le pop-up sur le tableau de bord et choisissez «\xA0Personnaliser le pop-up\xA0».",
		add_popup_device: "Ajouter pour un appareil",
		add_popup_kind: "Ajouter pour tous les appareils d'un type",
		reset_content: "Rétablir le contenu par défaut",
		no_form: "Le formulaire n'est pas disponible ici. Modifiez les paramètres dans le code du tableau de bord.",
		not_applied: "La dernière modification n'est pas encore prise en compte\xA0: {details}",
		pages: "Pages",
		bar: "Barre",
		bar_home: "Accueil",
		bar_note: "La barre du bas permet de passer d'une de ces pages à l'autre. « Accueil » est toujours en premier. Une page masquée ne manque que dans la barre.",
		bar_empty: "La barre apparaît dès qu'il existe une autre page que « Accueil ».",
		default_order: "Ordre par défaut",
		program: "Programme",
		phase: "Phase",
		resume: "Reprendre",
		unloaded: "Déjà vidé",
		program_running: "En cours",
		program_paused: "En pause",
		program_waiting: "Démarre plus tard",
		program_finished: "Terminé",
		program_stopped: "Interrompu",
		program_off: "Éteint",
		done_at: "fin à {time}",
		title_done_at: "Fin à",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} hors ligne",
			other: "{count} hors ligne"
		},
		title_not_reachable: "Hors ligne",
		device_not_reachable: "Hors ligne",
		count_need_you: {
			one: "{count} a besoin de vous",
			other: "{count} ont besoin de vous"
		},
		need_you_names: {
			one: "a besoin de vous\xA0: {names}",
			other: "ont besoin de vous\xA0: {names}"
		},
		title_needs_you: "Besoin de vous",
		all_done: "Tout est fait",
		maintenance_due: "Entretien nécessaire",
		part_left: "reste {amount}",
		part_used: "{amount} d'utilisation",
		needs_care: "Demande des soins",
		plant_moisture_low: "Sol trop sec",
		plant_moisture_high: "Sol trop humide",
		plant_conductivity_low: "Pas assez de nutriments",
		plant_conductivity_high: "Trop de nutriments",
		plant_temperature_low: "Température trop basse",
		plant_temperature_high: "Température trop élevée",
		plant_humidity_low: "Air trop sec",
		plant_humidity_high: "Air trop humide",
		plant_brightness_low: "Pas assez de lumière",
		plant_brightness_high: "Trop de lumière",
		device_battery_low: "Batterie faible",
		all_closed: "Tout est fermé",
		count_watched: {
			one: "{count} sous surveillance",
			other: "{count} sous surveillance"
		},
		door_open: "Porte ouverte",
		window_open: "Fenêtre ouverte",
		door_lock_silent: "Serrure hors ligne",
		door_opener_silent: "Moteur hors ligne",
		door_contact_silent: "Contact hors ligne",
		without_area: "Autres",
		no_danger: "Aucun danger",
		danger_smoke: "Fumée",
		danger_carbon_monoxide: "Monoxyde de carbone",
		danger_gas: "Gaz",
		danger_moisture: "Eau",
		danger_alarm: "Alarme",
		topic_household: "Ménage",
		topic_security: "Sécurité",
		topic_home: "À la maison",
		topics: "Rubriques",
		people: "Personnes",
		at_home: "à la maison",
		away: "pas à la maison",
		name_at_home: "{name} est à la maison",
		name_away: "{name} n'est pas à la maison",
		count_at_home: {
			one: "{count} à la maison",
			other: "{count} à la maison"
		},
		nobody_home: "Personne à la maison",
		count_unsure: {
			one: "{count} incertain",
			other: "{count} incertains"
		},
		not_sure: "Incertain",
		not_assigned: "Non attribués",
		assign_devices: "Attribuez vos appareils à des pièces dans Home Assistant, et ces pièces apparaîtront ici.",
		devices_without_room: {
			one: "{count} appareil sans pièce",
			other: "{count} appareils sans pièce"
		},
		done: "Fait",
		reachable_again: "De nouveau en ligne",
		detectors: "Détecteurs",
		all_day: "Toute la journée",
		tomorrow: "Demain",
		in_minutes: "dans {value} min",
		in_hours: "dans {value} h",
		today: "Aujourd'hui",
		open_tasks: {
			one: "{count} tâche à faire",
			other: "{count} tâches à faire"
		},
		overdue: "En retard",
		no_date: "Sans date",
		nothing_planned: "Rien de prévu",
		no_open_tasks: "Aucune tâche à faire",
		calendar_unreadable: "Impossible de lire un calendrier",
		tasks_unreadable: "Impossible de lire les tâches",
		list_unreadable: "Impossible de lire cette liste",
		next_days: "Sept prochains jours",
		more_events: {
			one: "et {count} autre",
			other: "et {count} autres"
		},
		more_tasks: {
			one: "et {count} autre",
			other: "et {count} autres"
		},
		more_hints: {
			one: "et {count} autre",
			other: "et {count} autres"
		},
		parts_and_more: {
			one: "{first} et {count} autre",
			other: "{first} et {count} autres"
		},
		sources_and_more: {
			one: "{first} et {count} autre",
			other: "{first} et {count} autres"
		},
		more_devices: {
			one: "et {count} autre",
			other: "et {count} autres"
		},
		leave_out: "Exclure",
		level_left: "Ce qui reste",
		level_used: "Ce qui est usé",
		add_switch: "Ajouter un interrupteur",
		remove_switch: "Retirer l'interrupteur",
		found: "Ce qui a été trouvé",
		found_note: "Le tableau de bord a fait ce choix tout seul. Vous voyez ici pourquoi et pouvez le corriger. Votre choix est enregistré aussitôt. Ce que vous excluez ici reste dans sa pièce.",
		found_note_read: "Le tableau de bord a fait ce choix tout seul. Vous voyez ici pourquoi. Seuls les administrateurs peuvent le modifier.",
		found_note_read_by_hand: "Voici ce que trouve la sélection automatique. Seuls les administrateurs peuvent la modifier. Les nouvelles tuiles, cartes et pages n'apparaissent plus toutes seules, car ce tableau de bord est modifié à la main.",
		found_note_editing: "Voici ce que trouve la sélection automatique. Terminez la modification du tableau de bord pour la corriger ici.",
		found_note_fixed: "Ce tableau de bord n'a pas de paramètres propres, il n'y a donc rien à choisir ici. La page montre ce que trouve la sélection automatique.",
		found_note_by_hand: "Voici ce que trouve la sélection automatique. Vous pouvez la corriger, et votre choix s'applique aussitôt aux cartes présentes sur votre tableau de bord. Les nouvelles tuiles, cartes et pages n'apparaissent plus toutes seules, car vous le modifiez maintenant à la main.",
		found_no_tile: "Votre tableau de bord n'a pas de tuile pour ces appareils, ni de liste Sécurité ou Ménage qui les affiche en permanence. Ceux qui ont une pièce y restent.",
		found_no_tile_but_header: "Votre tableau de bord n'a pas de tuile pour ces appareils, ni de liste Sécurité ou Ménage qui les affiche en permanence. Ceux qui ont une pièce y restent. La carte d'en-tête signale quand ces appareils ont besoin de vous.",
		found_no_tile_but_header_and_hints: "Votre tableau de bord n'a pas de tuile pour ces appareils, ni de liste Sécurité ou Ménage qui les affiche en permanence. Ceux qui ont une pièce y restent. La carte d'en-tête et la carte des alertes signalent quand ces appareils ont besoin de vous.",
		found_alone: "Un appareil seul n'a pas sa propre rubrique. Il reste dans sa pièce, et la page d'accueil signale quand il a besoin de vous.",
		found_nothing: "Rien n'a encore été trouvé pour les rubriques. Lave-linge, fenêtres, plantes, calendriers et autres apparaissent ici tout seuls.",
		found_suggested: "Pourrait être utile",
		found_suggested_note: "Le tableau de bord a reconnu ces éléments, mais ne sait pas si vous voulez les voir.",
		field_activity: "Activité",
		field_health: "Santé",
		field_technology: "Technologie",
		field_development: "Développement",
		field_energy: "Énergie",
		field_media: "Multimédia",
		field_environment: "Environnement",
		found_recognised: "Reconnu, sa page viendra plus tard",
		found_accepted: "Accepté, sa page viendra plus tard",
		found_left_out_with_field: "Exclu avec son domaine",
		found_private_device: "Un appareil privé",
		found_no_page: "Pas encore de page",
		found_browser: "Un navigateur qui affiche le tableau de bord",
		found_browsers: {
			one: "{count} navigateur",
			other: "{count} navigateurs"
		},
		found_field_sources: {
			one: "{count} source",
			other: "{count} sources"
		},
		found_field_devices: {
			one: "{count} appareil ou projet",
			other: "{count} appareils ou projets"
		},
		found_integrations: {
			one: "{count} intégration, {things}",
			other: "{count} intégrations, {things}"
		},
		found_measures: "Mesure {what}, sans rubrique adaptée",
		class_volume_storage: "le niveau de remplissage",
		class_volume: "le volume",
		class_volume_flow_rate: "le débit",
		class_water: "la consommation d'eau",
		class_gas: "la consommation de gaz",
		class_monetary: "les coûts",
		class_ph: "le pH",
		class_precipitation: "les précipitations",
		class_pressure: "la pression",
		found_where: "Où le classer ?",
		leave_all_out: "Tout exclure",
		add_source: "Ajouter",
		found_shown: "Affichés",
		found_none: "Rien pour l'instant",
		found_unsure: "À vérifier",
		found_unsure_note: "Le tableau de bord n'a reconnu ces éléments qu'en partie et ne les utilise donc pas dans les rubriques. Appuyez sur un nom pour voir l'appareil.",
		found_sockets: "Prises de machines",
		found_sockets_note: "Ces prises et interrupteurs mesurent la consommation ou en commandent d'autres qui le font. Ils commandent eux-mêmes une machine ou en alimentent peut-être une, car les deux sont dans la même pièce ou l'un d'eux n'a pas de pièce. Sans choix de votre part, leurs cartes n'ont pas d'interrupteur, car un simple appui pourrait arrêter un programme. Avec un interrupteur sur la carte, un appui suffit, sans confirmation.",
		found_left_out: "Exclus",
		found_program: "Exécute un programme",
		found_cleans: "Nettoie tout seul",
		found_mows: "Tond tout seul",
		found_wears: "A des consommables à remplacer",
		found_part: "Consommable à remplacer",
		found_opens: "S'ouvre et se ferme",
		found_guards: "Protège la maison",
		found_danger: "Avertit d'un danger",
		found_care: "Plante à entretenir",
		found_events: "Calendrier",
		found_tasks: "Liste de tâches",
		found_person: "Personne",
		found_chosen: "Choisi par vous",
		found_read_left: "Interprété comme ce qui reste",
		found_read_used: "Interprété comme ce qui est usé",
		found_no_switch: "Pas d'interrupteur sur sa carte",
		found_has_switch: "Interrupteur sur sa carte",
		found_ask_level: "Cette valeur indique-t-elle ce qui reste du consommable ou ce qui est usé\xA0? Ce qui reste diminue avec le temps, ce qui est usé augmente.",
		found_ask_building: "Est-ce une fenêtre ou une porte de votre logement\xA0? Elle peut aussi appartenir à un appareil, comme un réfrigérateur, ou à une voiture.",
		found_ask_program: "Est-ce une machine de votre foyer, comme un lave-linge\xA0? Il peut aussi s'agir d'une imprimante ou d'un ordinateur.",
		found_by_user: "Exclu par vous",
		found_default_list: "Home Assistant crée cette liste tout seul. Elle apparaît dans Aujourd'hui dès qu'il y a un calendrier ou une autre liste.",
		found_today_gone: "Votre tableau de bord n'a plus de carte pour aujourd'hui",
		found_too_many: "Ce service compte plus de {count} éléments de ce type, et seuls les {count} premiers sont affichés",
		found_counting: "Les numéros de semaine et autres repères de ce genre sont exclus",
		found_only_counts: "Compte seulement des jours, comme les jours ouvrés, et ne contient aucun de vos événements",
		found_schedule: "Le planning d'un appareil, pas un de vos calendriers",
		found_mirror: "Il n'est pas possible à la fois d'ajouter et de supprimer des tâches ici\xA0: cette liste reprend sans doute celles d'un autre service",
		found_service: "Appartient à un service, pas à un appareil de votre logement",
		found_topic_hidden: "Vous avez masqué cette rubrique dans le code du tableau de bord, sous topics: hide",
		found_no_topic: "Vous voulez le voir, mais il n'y a pas encore de rubrique pour cela",
		found_presence_automatic: "Automatique",
		found_presence_asked: "Cette entrée indique si quelqu'un est à la maison. De qui s'agit-il ? Excluez-la si elle ne désigne personne en particulier.",
		found_presence_for: "Indique maintenant si {name} est à la maison",
		found_helpers: {
			one: "{count} entrée de présence",
			other: "{count} entrées de présence"
		},
		found_checking: "Vérification des sources en cours",
		found_source: "Source : {name}",
		found_combines: "Combine plusieurs sources",
		found_helper: "Une entrée de présence",
		found_agreed: "Les sources fiables concordent",
		found_steady: "Stable, changements en 7 jours : {count}",
		found_used: "Utilisé par une automatisation ou une entrée",
		found_disputed: "Incertain, les sources se contredisent",
		found_person_itself: "Personne dans Home Assistant",
		found_source_unknown: "n'indique rien pour le moment",
		found_source_stale: "aucune nouvelle position depuis plus d'un jour",
		found_source_jumpy: {
			one: "change trop souvent, {count} fois en 7 jours",
			other: "change trop souvent, {count} fois en 7 jours"
		},
		found_source_no_history: "moins de deux jours d'historique",
		found_now_in: "Désormais affiché dans",
		found_now_without_tile: "Désormais inclus, sans tuile propre",
		found_now_left_out: "Désormais exclu",
		found_with_device: "Exclu avec son appareil",
		found_settled: "Réglé par un autre choix",
		found_not_saved: "Non enregistré, voir ci-dessous",
		found_yaml: "Ce tableau de bord se trouve dans un fichier YAML, que Home Assistant ne peut pas modifier. Placez ceci dans votre fichier sous strategy:, à la place de topics s'il s'y trouve déjà.",
		found_same_kind: "{things} du même type",
		found_programs: {
			one: "{count} machine",
			other: "{count} machines"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robots"
		},
		found_worn: {
			one: "{count} appareil avec consommables à remplacer",
			other: "{count} appareils avec consommables à remplacer"
		},
		found_parts: {
			one: "{count} consommable à remplacer",
			other: "{count} consommables à remplacer"
		},
		found_openings: {
			one: "{count} fenêtre, porte ou serrure",
			other: "{count} fenêtres, portes et serrures"
		},
		found_alarms: {
			one: "{count} système d'alarme",
			other: "{count} systèmes d'alarme"
		},
		found_detectors: {
			one: "{count} détecteur",
			other: "{count} détecteurs"
		},
		found_plants: {
			one: "{count} plante",
			other: "{count} plantes"
		},
		found_calendars: {
			one: "{count} calendrier",
			other: "{count} calendriers"
		},
		found_lists: {
			one: "{count} liste de tâches",
			other: "{count} listes de tâches"
		},
		found_contacts: {
			one: "{count} contact",
			other: "{count} contacts"
		},
		found_socket_list: {
			one: "{count} prise",
			other: "{count} prises"
		},
		found_people: {
			one: "{count} personne",
			other: "{count} personnes"
		},
		found_devices: {
			one: "{count} appareil",
			other: "{count} appareils"
		},
		found_entities: {
			one: "{count} entité",
			other: "{count} entités"
		},
		further_values: {
			one: "{count} autre valeur",
			other: "{count} autres valeurs"
		},
		of_integrations: {
			one: "{values} de {count} intégration",
			other: "{values} de {count} intégrations"
		},
		and_without_integration: {
			one: "{values} et {count} sans intégration",
			other: "{values} et {count} sans intégration"
		},
		without_integration: "Sans intégration",
		found_rest_note: "Les rubriques n'en ont pas l'usage. Les lumières, le chauffage et d'autres appareils de vos pièces en font partie et y restent. Les autres, comme les valeurs d'un téléphone, d'une tablette ou d'une voiture, en disent peu sur votre logement et sont seulement comptées ici. Ce n'est pas une erreur.",
		found_link_note: "Voyez pourquoi un élément est affiché ou exclu, et corrigez-le.",
		found_unsaved: "Enregistrez d'abord vos modifications. Elles seront perdues si vous ouvrez cette page.",
		room: "Pièce",
		entity: "Entité",
		attribute: "Attribut",
		attribute_note: "Vide\xA0: l'état",
		room_note: "Les pièces de Home Assistant qui contiennent des appareils",
		as_room: "Vide\xA0: comme pour la pièce",
		as_device: "Vide\xA0: comme pour l'appareil",
		room_color_note: "Sans choix\xA0: comme pour la pièce. Les styles Ciel, Uni et Thème n'affichent pas les couleurs des pièces.",
		wide: "Deux fois plus large",
		subtitle: "Deuxième ligne",
		subtitle_note: "Vide\xA0: ce qui se passe dans la pièce, par exemple «\xA02 lumières allumées\xA0»",
		subtitle_entity: "Deuxième ligne à partir d'une entité",
		subtitle_entity_note: "Affichée tant que le texte ci-dessus est vide",
		hide_subtitle: "Masquer la deuxième ligne",
		value_entity: "Valeur en haut à droite",
		value_note: "Vide\xA0: la température de la pièce",
		hide_value: "Masquer la valeur",
		buttons: "Boutons (si aucun\xA0: sélection automatique)",
		hide_buttons: "Masquer les boutons",
		buttons_take_over: "Partir de la sélection automatique",
		buttons_automatic: "Revenir à l'automatique",
		tap: "Action à l'appui",
		tap_room_note: "Par défaut\xA0: ouvre la page de la pièce, ou un pop-up avec ses appareils s'il n'y a pas de page",
		tap_button_note: "Par défaut\xA0: allume ou éteint une lumière, lance une scène, un script ou un bouton, et ouvre le pop-up pour tout le reste. Un appui long ouvre le pop-up dans les navigateurs qui le signalent.",
		tap_device_note: "Par défaut\xA0: ouvre le pop-up",
		device_name_note: "Vide\xA0: le nom de l'appareil, sans celui de sa pièce",
		robots: "Tous les robots",
		robots_note: "Les robots qui aspirent, lavent ou tondent, tels que choisis sous «\xA0Ce qui a été trouvé\xA0». Choisir des appareils ci-dessus désactive cette option.",
		full_name: "Afficher le nom complet",
		full_name_note: "Même s'il contient le nom de la pièce",
		device_color_note: "Sans choix\xA0: la couleur de l'appareil. Les styles Uni et Thème gardent leur propre couleur.",
		hide_control: "Masquer le curseur et les boutons",
		hide_control_note: "L'interrupteur reste",
		areas_note: "Vide\xA0: toutes les pièces",
		exclude: "Ne jamais afficher",
		header_room_note: "Vide\xA0: le message d'accueil et l'état de toute la maison",
		greeting_note: "Vide\xA0: le message d'accueil",
		hide_date: "Masquer la date",
		hide_chips: "Masquer sous le titre",
		hide_chips_note: "Les autres apparaissent quand ils ont quelque chose à signaler",
		chip_people: "Qui est à la maison",
		chip_dark_mode: "Bascule entre clair et sombre",
		chip_hints: "Alertes (si leur carte est plus bas)",
		chip_problems: "Problèmes (sans la carte des alertes)",
		chip_openings: "Fenêtres et portes ouvertes",
		chip_device: "Appareils qui ont besoin de vous ou sont hors ligne",
		chip_batteries: "Batteries faibles (sans la carte des alertes)",
		chip_temperature: "Température",
		chip_humidity: "Humidité",
		chip_presence: "Présence",
		hints_card_note: "Cette carte n'a pas de réglages propres. Ce que vous excluez dans les paramètres du tableau de bord n'apparaît pas ici non plus.",
		heading: "Titre",
		config_required: "est obligatoire",
		config_view: "doit avoir un titre",
		config_view_content: "doit avoir soit des cartes (cards), soit des sections (sections), et un type adapté\xA0; les panneaux et les stratégies ne sont pas possibles",
		config_view_segment: "doit être un texte composé de lettres sans accent, de chiffres, de \"-\" et de \"_\", par exemple energie\xA0; les nombres seuls ne sont pas possibles",
		config_view_reserved: "ne doit pas commencer par \"room-\" ni être le chemin d'une rubrique, comme topic-today\xA0; ces chemins sont réservés aux pièces et aux rubriques",
		config_view_path: "apparaît deux fois\xA0; chaque page doit avoir son propre chemin",
		config_style: "doit être lamplight, rooms, sky, focus ou theme",
		config_list: "doit être une liste",
		config_color: "doit ressembler à \"90, 160, 110\"",
		config_section: "doit être un nom ou une section avec un type",
		config_section_name: "doit être controls, members, upkeep, history, device ou une section avec un type",
		config_section_type: "a un type inconnu\xA0; utilisez cards, entities ou text",
		config_cards: "doit contenir une liste de cartes",
		config_entities: "doit contenir une liste d'entités comme light.kitchen",
		config_topics: "doit contenir des entrées comme show, leave_out ou hide",
		config_presence: "doit contenir des entrées comme person.ada: binary_sensor.ada_home",
		config_fields: "doit contenir des entrées comme development: show ou health: leave_out",
		config_sources: "doit contenir des entrées comme github: development ou github: leave_out",
		config_hints: "doit contenir une entrée leave_out",
		config_topic: "ne peut contenir que today, household et security",
		config_bar: "doit contenir des entrées comme hide ou order",
		config_paths: "doit être une liste de chemins comme topic-today",
		config_text: "doit contenir un texte",
		config_flag: "doit être true ou false",
		config_entity: "doit indiquer une entité comme light.kitchen",
		config_areas: "doit contenir une liste d'identifiants de pièces",
		config_action: "doit indiquer une action comme action: toggle",
		config_buttons: "doit contenir une liste d'entrées avec une entité",
		config_list_of: "doit être une liste de\xA0:"
	};
})), 
// src/core/locales/hu.ts
Er, ei = e((() => {
	Er = {
		home: "Otthon",
		rooms: "Szobák",
		good_morning: "Jó reggelt",
		good_afternoon: "Jó napot",
		good_evening: "Jó estét",
		good_night: "Jó éjszakát",
		lights: "Világítás",
		climate: "Klíma",
		covers: "Árnyékolók",
		media: "Média",
		devices: "Eszközök",
		sensors: "Érzékelők",
		no_robots: "Jelenleg nincs robot",
		no_devices_left: "Itt már nincs se gép, se robot",
		devices_missing: "Válasszon eszközöket",
		room_missing: "Válasszon szobát",
		room_unknown: "Ez a szoba már nem létezik",
		room_empty: "Ez a szoba el van rejtve, vagy nincs megjeleníthető eszköze",
		all_good: "Minden rendben",
		switch_to_dark: "Váltás sötét módra",
		switch_to_light: "Váltás világos módra",
		count_batteries_low: {
			one: "{count} elem merül",
			other: "{count} elem merül"
		},
		title_batteries_low: {
			one: "Merülő elem",
			other: "Merülő elemek"
		},
		count_problems: {
			one: "{count} probléma",
			other: "{count} probléma"
		},
		title_problems: {
			one: "Probléma",
			other: "Problémák"
		},
		lights_on: {
			one: "{count} lámpa ég",
			other: "{count} lámpa ég"
		},
		title_lights_on: {
			one: "Égő lámpa",
			other: "Égő lámpák"
		},
		count_open: {
			one: "{count} nyitva",
			other: "{count} nyitva"
		},
		title_open: "Nyitva",
		count_hints: {
			one: "{count} jelzés",
			other: "{count} jelzés"
		},
		no_hints: "Jelenleg nincs jelzés",
		count_suggestions: {
			one: "{count} javaslat",
			other: "{count} javaslat"
		},
		part_due: "{part}: karbantartás esedékes",
		show_less: "Kevesebb megjelenítése",
		active_now: "Most aktív",
		nothing_active: "Most semmi sem aktív",
		all_lights_off: "Minden lámpa lekapcsolása",
		devices_on: {
			one: "{count} eszköz bekapcsolva",
			other: "{count} eszköz bekapcsolva"
		},
		all_off: "Minden kikapcsolva",
		heating_on: "Megy a fűtés",
		climate_on: "Megy a klíma",
		media_on: "Lejátszás folyamatban",
		brightness: "Fényerő",
		color_temperature: "Színhőmérséklet",
		color: "Szín",
		color_orange: "Narancssárga",
		color_red: "Piros",
		color_purple: "Lila",
		color_blue: "Kék",
		color_turquoise: "Türkiz",
		color_green: "Zöld",
		history: "Előzmények",
		controls: "Vezérlés",
		single_lights: "Lámpák egyenként",
		also_on_device: "Továbbiak ezen az eszközön",
		close: "Bezárás",
		back: "Vissza",
		more: "Részletek a Home Assistantban",
		presence_on: "Foglalt",
		presence_off: "Üres",
		unavailable: "Nem elérhető",
		increase: "Melegebb",
		decrease: "Hűvösebb",
		card_failed: "Ezt a kártyát nem sikerült megjeleníteni",
		now: "Most",
		now_degrees: "Most {value}",
		target_temperature: "Kívánt hőmérséklet",
		heat_to: "Fűtés eddig",
		cool_to: "Hűtés eddig",
		fan_speed: "Ventilátor sebessége",
		preset: "Profil",
		swing: "Légáramlás iránya",
		position: "Pozíció",
		tilt: "Dőlés",
		open: "Nyitás",
		close_cover: "Zárás",
		stop: "Leállítás",
		play: "Lejátszás",
		pause: "Szünet",
		start: "Indítás",
		previous: "Előző",
		next: "Következő",
		volume: "Hangerő",
		mute: "Némítás",
		muted: "Némítva",
		louder: "Hangosabb",
		quieter: "Halkabb",
		source: "Forrás",
		return_home: "Vissza a dokkolóhoz",
		locate: "Keresés",
		rooms_to_clean: "Egyes szobák takarítása",
		clean_rooms: "Kijelölt szobák takarítása",
		rooms_not_assigned: "Ha csak egyes szobákat szeretne takarítani, a porszívó beállításaiban rendelje hozzá a szobáit a Home Assistant területeihez.",
		empty_dustbin: "Portartály ürítése",
		wash_mop: "Felmosó mosása",
		dry_mop: "Felmosó szárítása",
		clean_station: "Állomás tisztítása",
		upkeep: "Karbantartás",
		part_replaced: "Visszaállítás",
		part_replaced_confirm: "Koppintson újra",
		suction: "Szívóerő",
		battery: "Akkumulátor",
		lock: "Bezárás",
		unlock: "Kinyitás",
		unlock_confirm: "A kinyitáshoz koppintson újra",
		lock_needs_code: "Ehhez a zárhoz kód kell. A Home Assistant részletes nézetében használhatja.",
		turn_on: "Bekapcsolás",
		turn_off: "Kikapcsolás",
		turn_off_confirm: "A kikapcsoláshoz koppintson újra",
		edit_popup: "Felugró ablak testreszabása",
		applies_to: "Érvényesség",
		only_this_device: "Csak ez az eszköz",
		all_of_kind: "Minden ilyen típusú eszköz",
		others_keep_own: "Saját tartalmukat megtartó eszközök",
		add_text: "Szöveg",
		add_entities: "Entitások",
		add_cards: "Kártya",
		add_another_card: "Újabb kártya",
		text: "Szöveg",
		entities: "Entitások",
		cards: "Kártya",
		entities_by_line: "Entitások, soronként egy",
		heading_optional: "Címsor (nem kötelező)",
		edit: "Szerkesztés",
		remove: "Eltávolítás",
		move: "Áthelyezés",
		show: "Megjelenítés",
		hide: "Elrejtés",
		reset: "Visszaállítás alapértelmezettre",
		save: "Mentés",
		cancel: "Mégse",
		discard: "Elvetés",
		keep_editing: "Szerkesztés folytatása",
		discard_question: "Elveti a módosításokat?",
		loading: "Betöltés…",
		toggle_code: "Váltás az űrlap és a kód között",
		no_card_editor: "A Home Assistant kártyaszerkesztője itt nem érhető el.",
		section_empty: "Ez a szakasz még üres. Töltse ki, vagy távolítsa el.",
		save_failed: "Nincs mentve",
		no_connection: "A Home Assistant nem érhető el.",
		no_answer: "A Home Assistant nem válaszol. Lehet, hogy a módosítások ennek ellenére mentve lettek.",
		not_our_dashboard: "Ez az oldal már nem Full House irányítópult.",
		code_invalid: "A kártya kódja még nem érvényes. Javítsa ki, vagy távolítsa el a kártyát.",
		yaml_dashboard: "Ez az irányítópult egy YAML-fájlban van, amelyet a Home Assistant nem tud módosítani. Cserélje le a fájljában a felugró ablakokat (popups) erre:",
		yaml_settings: "Ez az irányítópult egy YAML-fájlban van, amelyet a Home Assistant nem tud módosítani. Illessze be ezt a fájl legfelső szintjére, a meglévő full_house: blokk helyére, ha van ilyen:",
		dashboard_settings: "Irányítópult beállításai",
		strategy_description: "Magától felépül a szobáiból és az eszközeiből.",
		card_room_name: "Full House – szoba",
		card_room_description: "Egy szoba áttekintése a legfontosabb eszközeivel.",
		card_entity_name: "Full House – eszköz",
		card_entity_description: "Egy eszköz a szokásos vezérlőivel.",
		card_devices_name: "Full House – eszközlista",
		card_devices_description: "Eszközök listája a kapcsolóikkal és vezérlőikkel.",
		card_heading_name: "Full House – címsor",
		card_heading_description: "Egy kártyacsoport címe.",
		card_header_name: "Full House – fejléc",
		card_header_description: "Üdvözlés vagy egy szoba, azzal együtt, ami éppen fontos.",
		card_active_name: "Full House – most aktív",
		card_active_description: "Minden, ami éppen működik, a lámpák kivételével.",
		card_hints_name: "Full House – jelzések",
		card_hints_description: "Azt mutatja, ami figyelmet igényel: veszélyek, hibák, karbantartás, növények és merülő elemek.",
		general: "Általános",
		title: "Cím",
		name: "Név",
		icon: "Ikon",
		path: "Útvonal",
		style: "Stílus",
		style_lamplight: "Lámpafény – a szobák a lámpáik fényében ragyognak",
		style_rooms: "Szobaszínek – minden szobának saját színe van",
		style_sky: "Égbolt – a napszaknak megfelelő ég előtt",
		style_focus: "Egyszerű – egyetlen szín mindennek, ami be van kapcsolva",
		style_theme: "Téma – az Ön Home Assistant-témájának színeiben",
		accent_color: "A bekapcsolt dolgok színe",
		standard_color: "Alapszín",
		theme_color: "A téma színének használata a lámpák színei helyett",
		weather: "Időjárás",
		rooms_note: "Az új szobák maguktól megjelennek. Ha sorba rendezi őket, az első lesz a legnagyobb.",
		rooms_note_taken_over: "A szobákat Ön rendezi el az irányítópulton. A név, az ikon és a szín minden kártyára érvényes.",
		no_rooms: "Még nincsenek szobák. Rendelje hozzá az eszközeit területekhez a Home Assistantban.",
		room_color: "Szín (a Lámpafény és a Szobaszínek stílusban látszik)",
		automatic_color: "Automatikus szín",
		sort_by_name: "Rendezés név szerint",
		hidden_devices: "Elrejtett eszközök",
		hidden_note: "Ezek az entitások sehol sem jelennek meg az irányítópulton.",
		hidden_note_taken_over: "Ezek az entitások hiányoznak a számlálókból, a felugró ablakokból és az automatikus gombok közül. A saját oldalain lévő listákból Önnek kell eltávolítania őket.",
		left_out_hints: "Kihagyott jelzések",
		left_out_hints_note: "Az ezekről az entitásokról szóló jelzések nem jelennek meg, például egy elemről, alkatrészről vagy növényről. A veszélyek mindig megjelennek.",
		pages_note: "A saját oldalai. Az alsó sáv is mutatja őket.",
		add_page: "Oldal hozzáadása",
		new_page: "Új oldal",
		sections_note: "Ez az oldal szakaszokból áll. A tartalmát az irányítópult kódjában módosíthatja.",
		popups: "Felugró ablakok",
		popups_note: "Itt a címet és az ikont módosíthatja. A tartalomhoz nyissa meg a felugró ablakot az irányítópulton, és válassza a „Felugró ablak testreszabása” lehetőséget.",
		add_popup_device: "Hozzáadás egy eszközhöz",
		add_popup_kind: "Hozzáadás egy típus összes eszközéhez",
		reset_content: "Alapértelmezett tartalom visszaállítása",
		no_form: "Az űrlap itt nem érhető el. A beállításokat az irányítópult kódjában módosíthatja.",
		not_applied: "A legutóbbi módosítás még nem érvényes: {details}",
		pages: "Oldalak",
		bar: "Sáv",
		bar_home: "Kezdőlap",
		bar_note: "Az alsó sávon válthat ezek között az oldalak között. A „Kezdőlap” mindig az első. Az elrejtett oldal csak a sávból hiányzik.",
		bar_empty: "A sáv akkor jelenik meg, ha a „Kezdőlap” mellett van még egy oldal.",
		default_order: "Alapértelmezett sorrend",
		program: "Program",
		phase: "Fázis",
		resume: "Folytatás",
		unloaded: "Kipakolva",
		program_running: "Fut",
		program_paused: "Szünetel",
		program_waiting: "Később indul",
		program_finished: "Kész",
		program_stopped: "Leállítva",
		program_off: "Kikapcsolva",
		done_at: "kész: {time}",
		title_done_at: "Befejezés",
		minutes_left: "{value} perc",
		hours_left: "{value} óra",
		count_not_reachable: {
			one: "{count} nem elérhető",
			other: "{count} nem elérhető"
		},
		title_not_reachable: "Nem elérhető",
		device_not_reachable: "Nem elérhető",
		count_need_you: {
			one: "{count} figyelmet igényel",
			other: "{count} figyelmet igényel"
		},
		need_you_names: {
			one: "figyelmet igényel: {names}",
			other: "figyelmet igényelnek: {names}"
		},
		title_needs_you: "Figyelem szükséges",
		all_done: "Minden kész",
		maintenance_due: "Karbantartás esedékes",
		part_left: "{amount} van hátra",
		part_used: "{amount} elhasználva",
		needs_care: "Gondozást igényel",
		plant_moisture_low: "Túl száraz a föld",
		plant_moisture_high: "Túl nedves a föld",
		plant_conductivity_low: "Túl kevés a tápanyag",
		plant_conductivity_high: "Túl sok a tápanyag",
		plant_temperature_low: "Túl alacsony a hőmérséklet",
		plant_temperature_high: "Túl magas a hőmérséklet",
		plant_humidity_low: "Túl alacsony a páratartalom",
		plant_humidity_high: "Túl magas a páratartalom",
		plant_brightness_low: "Túl kevés a fény",
		plant_brightness_high: "Túl sok a fény",
		device_battery_low: "Merül az elem",
		all_closed: "Minden zárva",
		count_watched: {
			one: "{count} felügyelet alatt",
			other: "{count} felügyelet alatt"
		},
		door_open: "Nyitva az ajtó",
		window_open: "Nyitva az ablak",
		door_lock_silent: "A zár nem elérhető",
		door_opener_silent: "A kapunyitó nem elérhető",
		door_contact_silent: "A nyitásérzékelő nem elérhető",
		without_area: "Egyéb",
		no_danger: "Nincs veszély",
		danger_smoke: "Füst",
		danger_carbon_monoxide: "Szén-monoxid",
		danger_gas: "Gáz",
		danger_moisture: "Víz",
		danger_alarm: "Riasztás",
		topic_household: "Háztartás",
		topic_security: "Biztonság",
		topic_home: "Itthon",
		topics: "Témakörök",
		people: "Személyek",
		at_home: "otthon",
		away: "nincs otthon",
		name_at_home: "{name} otthon van",
		name_away: "{name} nincs otthon",
		count_at_home: {
			one: "{count} otthon",
			other: "{count} otthon"
		},
		nobody_home: "Senki sincs otthon",
		count_unsure: {
			one: "{count} bizonytalan",
			other: "{count} bizonytalan"
		},
		not_sure: "Nem biztos",
		not_assigned: "Nincs hozzárendelve",
		assign_devices: "Rendelje hozzá az eszközeit területekhez a Home Assistantban, és szobák lesznek belőlük.",
		devices_without_room: {
			one: "{count} eszköz szoba nélkül",
			other: "{count} eszköz szoba nélkül"
		},
		done: "Kész",
		reachable_again: "Újra elérhető",
		detectors: "Veszélyjelzők",
		all_day: "Egész nap",
		tomorrow: "Holnap",
		in_minutes: "{value} perc múlva",
		in_hours: "{value} óra múlva",
		today: "Ma",
		open_tasks: {
			one: "{count} nyitott teendő",
			other: "{count} nyitott teendő"
		},
		overdue: "Lejárt",
		no_date: "Nincs dátum",
		nothing_planned: "Nincs program",
		no_open_tasks: "Nincs nyitott teendő",
		calendar_unreadable: "Az egyik naptár nem olvasható",
		tasks_unreadable: "A teendők nem olvashatók",
		list_unreadable: "Ez a lista nem olvasható",
		next_days: "A következő hét nap",
		more_events: {
			one: "és még {count}",
			other: "és még {count}"
		},
		more_tasks: {
			one: "és még {count}",
			other: "és még {count}"
		},
		more_hints: {
			one: "és még {count}",
			other: "és még {count}"
		},
		parts_and_more: {
			one: "{first} és még {count}",
			other: "{first} és még {count}"
		},
		sources_and_more: {
			one: "{first} és még {count}",
			other: "{first} és még {count}"
		},
		more_devices: {
			one: "és még {count}",
			other: "és még {count}"
		},
		leave_out: "Kihagyás",
		level_left: "Ami hátravan",
		level_used: "Ami elhasználódott",
		add_switch: "Kapcsoló hozzáadása",
		remove_switch: "Kapcsoló eltávolítása",
		found: "Találatok",
		found_note: "Ezt az irányítópult magától választotta ki. Itt láthatja, miért, és ki is javíthatja. A választását a rendszer azonnal menti. Amit itt kihagy, az megmarad a szobájában.",
		found_note_read: "Ezt az irányítópult magától választotta ki. Itt láthatja, miért. Módosítani csak az adminisztrátorok tudják.",
		found_note_read_by_hand: "Ezt az automatikus kiválasztás találta. Módosítani csak az adminisztrátorok tudják. Új csempék, kártyák és oldalak már nem jelennek meg maguktól, mert ezt az irányítópultot kézzel szerkesztik.",
		found_note_editing: "Ezt az automatikus kiválasztás találta. Ha itt szeretné kijavítani, fejezze be az irányítópult szerkesztését.",
		found_note_fixed: "Ennek az irányítópultnak nincsenek saját beállításai, ezért itt semmit sem lehet kiválasztani. Az oldal azt mutatja, amit az automatikus kiválasztás talál.",
		found_note_by_hand: "Ezt az automatikus kiválasztás találta. Kijavíthatja, és a választása azonnal érvényes az irányítópulton lévő kártyákra. Új csempék, kártyák és oldalak már nem jelennek meg maguktól, mert az irányítópultot most már kézzel szerkeszti.",
		found_no_tile: "Az irányítópultján nincs csempe ezekhez az eszközökhöz, és nincs olyan Biztonság vagy Háztartás lista sem, amely mindig mutatja őket. Aminek van szobája, az ott marad.",
		found_no_tile_but_header: "Az irányítópultján nincs csempe ezekhez az eszközökhöz, és nincs olyan Biztonság vagy Háztartás lista sem, amely mindig mutatja őket. Aminek van szobája, az ott marad. A fejléckártya jelzi, ha ezek az eszközök figyelmet igényelnek.",
		found_no_tile_but_header_and_hints: "Az irányítópultján nincs csempe ezekhez az eszközökhöz, és nincs olyan Biztonság vagy Háztartás lista sem, amely mindig mutatja őket. Aminek van szobája, az ott marad. A fejléckártya és a jelzések kártyája jelzi, ha ezek az eszközök figyelmet igényelnek.",
		found_alone: "Ha csak egy eszköz van, az nem kap saját témakört. A szobájában marad, és a kezdőoldal jelzi, ha figyelmet igényel.",
		found_nothing: "A témakörökhöz még nincs találat. A mosógépek, ablakok, növények, naptárak és hasonlók maguktól megjelennek itt.",
		found_suggested: "Hasznos lehet",
		found_suggested_note: "Ezeket az irányítópult felismerte, de nem tudja, hogy szeretné-e látni őket.",
		field_activity: "Aktivitás",
		field_health: "Egészség",
		field_technology: "Technika",
		field_development: "Fejlesztés",
		field_energy: "Energia",
		field_media: "Média",
		field_environment: "Környezet",
		found_recognised: "Felismerve, az oldala később készül el",
		found_accepted: "Elfogadva, az oldala később készül el",
		found_left_out_with_field: "A kategóriájával együtt kihagyva",
		found_private_device: "Egy privát eszköz",
		found_no_page: "Még nincs oldala",
		found_browser: "Egy böngésző, amely az irányítópultot mutatja",
		found_browsers: {
			one: "{count} böngésző",
			other: "{count} böngésző"
		},
		found_field_sources: {
			one: "{count} forrás",
			other: "{count} forrás"
		},
		found_field_devices: {
			one: "{count} eszköz vagy projekt",
			other: "{count} eszköz vagy projekt"
		},
		found_integrations: {
			one: "{count} integráció, {things}",
			other: "{count} integráció, {things}"
		},
		found_measures: "Mért érték: {what}; egyik témakörbe sem illik",
		class_volume_storage: "töltöttségi szint",
		class_volume: "térfogat",
		class_volume_flow_rate: "átfolyás",
		class_water: "vízfogyasztás",
		class_gas: "gázfogyasztás",
		class_monetary: "költség",
		class_ph: "pH",
		class_precipitation: "csapadék",
		class_pressure: "nyomás",
		found_where: "Hová tartozik?",
		leave_all_out: "Összes kihagyása",
		add_source: "Hozzáadás",
		found_shown: "Megjelenítve",
		found_none: "Eddig semmi",
		found_unsure: "Bizonytalan",
		found_unsure_note: "Ezeket az irányítópult csak részben ismerte fel, ezért nem használja őket a témakörökben. Az eszköz megtekintéséhez koppintson a nevére.",
		found_sockets: "Gépek aljzatai",
		found_sockets_note: "Ezek az aljzatok és kapcsolók fogyasztást mérnek, vagy olyanokat kapcsolnak, amelyek mérnek. Maguk kapcsolnak egy gépet, vagy esetleg árammal látják el, mert mindkettő ugyanabban a szobában van, vagy valamelyiküknek nincs szobája. Amíg Ön másként nem dönt, a kártyájukon nincs kapcsoló, mert egyetlen koppintás leállíthatna egy programot. Ha van kapcsoló a kártyán, egy koppintás kérdés nélkül kapcsol.",
		found_left_out: "Kihagyva",
		found_program: "Programot futtat",
		found_cleans: "Magától takarít",
		found_mows: "Magától nyír füvet",
		found_wears: "Cserélendő alkatrészei vannak",
		found_part: "Cserélendő alkatrész",
		found_opens: "Nyitva maradhat",
		found_guards: "Őrzi az otthont",
		found_danger: "Veszélyre figyelmeztet",
		found_care: "Gondozandó növény",
		found_events: "Naptár",
		found_tasks: "Teendőlista",
		found_person: "Személy",
		found_chosen: "Ön választotta",
		found_read_left: "Hátralévő mennyiségként értelmezve",
		found_read_used: "Elhasznált mennyiségként értelmezve",
		found_no_switch: "Nincs kapcsoló a kártyáján",
		found_has_switch: "Kapcsoló a kártyáján",
		found_ask_level: "Ez azt mutatja, mennyi van hátra az alkatrészből, vagy azt, mennyi használódott el? Ami hátravan, idővel csökken, ami elhasználódott, növekszik.",
		found_ask_building: "Ez az otthona ablaka vagy ajtaja? Tartozhat egy eszközhöz is, például hűtőhöz vagy autóhoz.",
		found_ask_program: "Ez egy háztartási gép, például mosógép? Lehet nyomtató vagy számítógép is.",
		found_by_user: "Ön hagyta ki",
		found_default_list: "Ezt a listát a Home Assistant magától hozza létre. Akkor jelenik meg a Ma témakörben, ha van naptár vagy másik lista is.",
		found_today_gone: "Az irányítópultján már nincs kártya a mai naphoz",
		found_too_many: "Ebben a szolgáltatásban több mint {count} ilyen van, és csak az első {count} jelenik meg",
		found_counting: "A hetek sorszáma és a hasonlók kimaradnak",
		found_only_counts: "Csak napokat számol, például munkanapokat, és nincsenek benne saját események",
		found_schedule: "Egy eszköz időbeosztása, nem az Ön naptára",
		found_mirror: "Itt nem lehet teendőket hozzáadni és törölni is, ezért valószínűleg csak egy másik szolgáltatás teendőit ismétli",
		found_service: "Szolgáltatáshoz tartozik, nem az otthona egyik eszközéhez",
		found_topic_hidden: "Ezt a témakört elrejtette az irányítópult kódjában, itt: topics: hide",
		found_no_topic: "Ezt szeretné látni, de még nincs hozzá témakör",
		found_presence_automatic: "Automatikus",
		found_presence_asked: "Ez a segéd azt jelzi, hogy otthon van-e valaki. Kire vonatkozik? Hagyja ki, ha senkire sem vonatkozik konkrétan.",
		found_presence_for: "Most azt jelzi, hogy {name} otthon van-e",
		found_helpers: {
			one: "{count} jelenléti segéd",
			other: "{count} jelenléti segéd"
		},
		found_checking: "A források ellenőrzése folyamatban",
		found_source: "Forrás: {name}",
		found_combines: "Több forrást egyesít",
		found_helper: "Jelenléti segéd",
		found_agreed: "A megbízható források megegyeznek",
		found_steady: "Stabil, változások 7 nap alatt: {count}",
		found_used: "Automatizálás vagy segéd használja",
		found_disputed: "Nem biztos, a források ellentmondanak egymásnak",
		found_person_itself: "Személy a Home Assistantben",
		found_source_unknown: "most nem jelez semmit",
		found_source_stale: "több mint egy napja nincs új helyzet",
		found_source_jumpy: {
			one: "túl gyakran változik, 7 nap alatt {count} alkalommal",
			other: "túl gyakran változik, 7 nap alatt {count} alkalommal"
		},
		found_source_no_history: "kevesebb mint két napnyi előzmény",
		found_now_in: "Most itt látható",
		found_now_without_tile: "Most már szerepel, saját csempe nélkül",
		found_now_left_out: "Most már kihagyva",
		found_with_device: "Az eszközével együtt kihagyva",
		found_settled: "Egy másik választás eldöntötte",
		found_not_saved: "Nincs mentve, lásd lent",
		found_yaml: "Ez az irányítópult egy YAML-fájlban van, amelyet a Home Assistant nem tud módosítani. Illessze be ezt a fájljába a strategy: alá, a topics helyére, ha az már ott van.",
		found_same_kind: "{things} ugyanebből a fajtából",
		found_programs: {
			one: "{count} gép",
			other: "{count} gép"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robot"
		},
		found_worn: {
			one: "{count} eszköz cserélendő alkatrészekkel",
			other: "{count} eszköz cserélendő alkatrészekkel"
		},
		found_parts: {
			one: "{count} cserélendő alkatrész",
			other: "{count} cserélendő alkatrész"
		},
		found_openings: {
			one: "{count} ablak, ajtó vagy zár",
			other: "{count} ablak, ajtó és zár"
		},
		found_alarms: {
			one: "{count} riasztórendszer",
			other: "{count} riasztórendszer"
		},
		found_detectors: {
			one: "{count} veszélyjelző",
			other: "{count} veszélyjelző"
		},
		found_plants: {
			one: "{count} növény",
			other: "{count} növény"
		},
		found_calendars: {
			one: "{count} naptár",
			other: "{count} naptár"
		},
		found_lists: {
			one: "{count} teendőlista",
			other: "{count} teendőlista"
		},
		found_contacts: {
			one: "{count} nyitásérzékelő",
			other: "{count} nyitásérzékelő"
		},
		found_socket_list: {
			one: "{count} aljzat",
			other: "{count} aljzat"
		},
		found_people: {
			one: "{count} személy",
			other: "{count} személy"
		},
		found_devices: {
			one: "{count} eszköz",
			other: "{count} eszköz"
		},
		found_entities: {
			one: "{count} entitás",
			other: "{count} entitás"
		},
		further_values: {
			one: "{count} további érték",
			other: "{count} további érték"
		},
		of_integrations: {
			one: "{values} {count} integrációból",
			other: "{values} {count} integrációból"
		},
		and_without_integration: {
			one: "{values} és {count} integráció nélkül",
			other: "{values} és {count} integráció nélkül"
		},
		without_integration: "Integráció nélkül",
		found_rest_note: "Ezeket a témakörök nem tudják használni. Köztük vannak a szobáiban lévő lámpák, fűtések és más eszközök, amelyek ott is maradnak. A többi, például egy telefon, táblagép vagy autó értékei, keveset árulnak el az otthonáról, ezért itt csak a számuk látszik. Ez nem hiba.",
		found_link_note: "Nézze meg, mi miért jelenik meg vagy marad ki, és javítsa ki.",
		found_unsaved: "Előbb mentse a módosításait. Ha megnyitja ezt az oldalt, elvesznek.",
		room: "Szoba",
		entity: "Entitás",
		attribute: "Attribútum",
		attribute_note: "Üresen: az állapot",
		room_note: "A szobák a Home Assistant azon területei, amelyekhez eszközök tartoznak",
		as_room: "Üresen: mint a szobánál",
		as_device: "Üresen: mint az eszköznél",
		room_color_note: "Választás nélkül: mint a szobánál. Az Égbolt, az Egyszerű és a Téma stílus nem mutat szobaszíneket.",
		wide: "Kétszer olyan széles",
		subtitle: "Második sor",
		subtitle_note: "Üresen: ami a szobában történik, például „2 lámpa ég”",
		subtitle_entity: "Második sor egy entitásból",
		subtitle_entity_note: "Akkor látszik, ha a fenti szöveg üres",
		hide_subtitle: "Második sor elrejtése",
		value_entity: "Érték a jobb felső sarokban",
		value_note: "Üresen: a szoba hőmérséklete",
		hide_value: "Érték elrejtése",
		buttons: "Gombok (ha nincs megadva: automatikus kiválasztás)",
		hide_buttons: "Gombok elrejtése",
		buttons_take_over: "Kiindulás az automatikus kiválasztásból",
		buttons_automatic: "Vissza az automatikusra",
		tap: "Koppintás",
		tap_room_note: "Alapértelmezés: megnyitja a szoba oldalát, vagy ha nincs ilyen, egy felugró ablakot az eszközeivel",
		tap_button_note: "Alapértelmezés: lámpát kapcsol, jelenetet vagy szkriptet indít, gombot nyom meg, minden másnál pedig megnyitja a felugró ablakot. A nyomva tartás azokban a böngészőkben nyitja meg a felugró ablakot, amelyek jelzik azt.",
		tap_device_note: "Alapértelmezés: megnyitja a felugró ablakot",
		device_name_note: "Üresen: az eszköz neve a szobája neve nélkül",
		robots: "Minden robot",
		robots_note: "A porszívózó, felmosó és fűnyíró robotok, a „Találatok” oldalon választottak szerint. Ha fent eszközöket választ, ez kikapcsol.",
		full_name: "Teljes név megjelenítése",
		full_name_note: "A szoba nevével együtt",
		device_color_note: "Választás nélkül: az eszköz színe. Az Egyszerű és a Téma stílus megtartja a saját színét.",
		hide_control: "Csúszka és gombok elrejtése",
		hide_control_note: "A kapcsoló megmarad",
		areas_note: "Üresen: minden szoba",
		exclude: "Soha ne jelenjen meg",
		header_room_note: "Üresen: az üdvözlés és az egész otthon állapota",
		greeting_note: "Üresen: az üdvözlés",
		hide_date: "Dátum elrejtése",
		hide_chips: "Elrejtés a cím alatt",
		hide_chips_note: "A többi akkor jelenik meg, ha van mondanivalója",
		chip_people: "Ki van otthon",
		chip_dark_mode: "Világos és sötét mód kapcsolója",
		chip_hints: "Jelzések (ha a kártyájuk lejjebb van)",
		chip_problems: "Problémák (a jelzések kártyája nélkül)",
		chip_openings: "Nyitott ablakok és ajtók",
		chip_device: "Figyelmet igénylő vagy nem elérhető eszközök",
		chip_batteries: "Merülő elemek (a jelzések kártyája nélkül)",
		chip_temperature: "Hőmérséklet",
		chip_humidity: "Páratartalom",
		chip_presence: "Jelenlét",
		hints_card_note: "Ennek a kártyának nincsenek saját beállításai. Amit az irányítópult beállításaiban kihagy, az innen is hiányzik.",
		heading: "Címsor",
		config_required: "megadása kötelező",
		config_view: "címet igényel",
		config_view_content: "kártyákat (cards) vagy szakaszokat (sections) és hozzájuk illő típust igényel; panelek és stratégiák nem lehetségesek",
		config_view_segment: "csak (ékezet nélküli) betűkből, számjegyekből, \"-\" és \"_\" jelekből álló szöveg lehet, például energia; szám nem lehet",
		config_view_reserved: "nem kezdődhet így: \"room-\", és nem lehet egy témakör útvonala, például topic-today; ezek az útvonalak a szobákhoz és a témakörökhöz tartoznak",
		config_view_path: "kétszer szerepel; minden oldalnak saját útvonal kell",
		config_style: "csak lamplight, rooms, sky, focus vagy theme lehet",
		config_list: "csak lista lehet",
		config_color: "csak ilyen alakú lehet: \"90, 160, 110\"",
		config_section: "csak név vagy típussal megadott szakasz lehet",
		config_section_name: "csak controls, members, upkeep, history, device vagy típussal megadott szakasz lehet",
		config_section_type: "típusa ismeretlen; használható: cards, entities vagy text",
		config_cards: "kártyák listáját igényli",
		config_entities: "entitások listáját igényli, például light.kitchen",
		config_topics: "olyan bejegyzéseket igényel, mint show, leave_out vagy hide",
		config_presence: "olyan bejegyzéseket igényel, mint person.ada: binary_sensor.ada_home",
		config_fields: "olyan bejegyzéseket igényel, mint development: show vagy health: leave_out",
		config_sources: "olyan bejegyzéseket igényel, mint github: development vagy github: leave_out",
		config_hints: "leave_out bejegyzést igényel",
		config_topic: "csak ezeket tartalmazhatja: today, household és security",
		config_bar: "olyan bejegyzéseket igényel, mint hide vagy order",
		config_paths: "útvonalak listája lehet, például topic-today",
		config_text: "szöveget igényel",
		config_flag: "csak true vagy false lehet",
		config_entity: "entitást igényel, például light.kitchen",
		config_areas: "területazonosítók listáját igényli",
		config_action: "műveletet igényel, például action: toggle",
		config_buttons: "entitást tartalmazó bejegyzések listáját igényli",
		config_list_of: "csak ezekből álló lista lehet:"
	};
})), 
// src/core/locales/it.ts
ti, ni = e((() => {
	ti = {
		home: "Home",
		rooms: "Stanze",
		good_morning: "Buongiorno",
		good_afternoon: "Ciao",
		good_evening: "Buonasera",
		good_night: "Buonanotte",
		lights: "Luci",
		climate: "Climatizzazione",
		covers: "Tapparelle e tende",
		media: "Multimedia",
		devices: "Dispositivi",
		sensors: "Sensori",
		no_robots: "Nessun robot al momento",
		no_devices_left: "Qui non ci sono più dispositivi né robot",
		devices_missing: "Scegli i dispositivi",
		room_missing: "Scegli una stanza",
		room_unknown: "Questa stanza non esiste più",
		room_empty: "Questa stanza è nascosta o non ha dispositivi da mostrare",
		all_good: "Tutto a posto",
		switch_to_dark: "Passa alla modalità scura",
		switch_to_light: "Passa alla modalità chiara",
		count_batteries_low: {
			one: "{count} batteria scarica",
			other: "{count} batterie scariche"
		},
		title_batteries_low: {
			one: "Batteria scarica",
			other: "Batterie scariche"
		},
		count_problems: {
			one: "{count} problema",
			other: "{count} problemi"
		},
		title_problems: {
			one: "Problema",
			other: "Problemi"
		},
		lights_on: {
			one: "{count} luce accesa",
			other: "{count} luci accese"
		},
		title_lights_on: {
			one: "Luce accesa",
			other: "Luci accese"
		},
		count_open: {
			one: "{count} aperta",
			other: "{count} aperte"
		},
		title_open: "Aperto",
		count_hints: {
			one: "{count} avviso",
			other: "{count} avvisi"
		},
		no_hints: "Nessun avviso al momento",
		count_suggestions: {
			one: "{count} suggerimento",
			other: "{count} suggerimenti"
		},
		part_due: "{part}: manutenzione da fare",
		show_less: "Mostra meno",
		active_now: "Attivi ora",
		nothing_active: "Al momento non è attivo nulla",
		all_lights_off: "Spegni tutte le luci",
		devices_on: {
			one: "{count} dispositivo acceso",
			other: "{count} dispositivi accesi"
		},
		all_off: "Tutto spento",
		heating_on: "Riscaldamento acceso",
		climate_on: "Climatizzazione accesa",
		media_on: "Multimedia acceso",
		brightness: "Luminosità",
		color_temperature: "Temperatura colore",
		color: "Colore",
		color_orange: "Arancione",
		color_red: "Rosso",
		color_purple: "Viola",
		color_blue: "Blu",
		color_turquoise: "Turchese",
		color_green: "Verde",
		history: "Storico",
		controls: "Comandi",
		single_lights: "Singole luci",
		also_on_device: "Altro da questo dispositivo",
		close: "Chiudi",
		back: "Indietro",
		more: "Dettagli di Home Assistant",
		presence_on: "Presenza",
		presence_off: "Nessuna presenza",
		unavailable: "Non disponibile",
		increase: "Più caldo",
		decrease: "Più fresco",
		card_failed: "Impossibile mostrare questa scheda",
		now: "Adesso",
		now_degrees: "Ora {value}",
		target_temperature: "Temperatura desiderata",
		heat_to: "Riscalda fino a",
		cool_to: "Raffredda fino a",
		fan_speed: "Velocità della ventola",
		preset: "Preimpostazione",
		swing: "Direzione dell'aria",
		position: "Posizione",
		tilt: "Inclinazione",
		open: "Apri",
		close_cover: "Chiudi",
		stop: "Ferma",
		play: "Riproduci",
		pause: "Pausa",
		start: "Avvia",
		previous: "Precedente",
		next: "Successivo",
		volume: "Volume",
		mute: "Disattiva audio",
		muted: "Audio disattivato",
		louder: "Alza il volume",
		quieter: "Abbassa il volume",
		source: "Sorgente",
		return_home: "Ritorna alla base",
		locate: "Individua",
		rooms_to_clean: "Pulisci singole stanze",
		clean_rooms: "Pulisci le stanze selezionate",
		rooms_not_assigned: "Per pulire singole stanze, associa le stanze del robot aspirapolvere alle tue aree nelle sue impostazioni in Home Assistant.",
		empty_dustbin: "Svuota il contenitore della polvere",
		wash_mop: "Lava il panno",
		dry_mop: "Asciuga il panno",
		clean_station: "Pulisci la stazione",
		upkeep: "Manutenzione",
		part_replaced: "Azzera",
		part_replaced_confirm: "Tocca di nuovo",
		suction: "Potenza di aspirazione",
		battery: "Batteria",
		lock: "Blocca",
		unlock: "Sblocca",
		unlock_confirm: "Tocca di nuovo per sbloccare",
		lock_needs_code: "Questa serratura richiede un codice. Apri i dettagli di Home Assistant per usarla.",
		turn_on: "Accendi",
		turn_off: "Spegni",
		turn_off_confirm: "Tocca di nuovo per spegnere",
		edit_popup: "Personalizza popup",
		applies_to: "Si applica a",
		only_this_device: "Solo questo dispositivo",
		all_of_kind: "Tutti i dispositivi di questo tipo",
		others_keep_own: "Dispositivi che mantengono il proprio contenuto",
		add_text: "Testo",
		add_entities: "Entità",
		add_cards: "Scheda",
		add_another_card: "Un'altra scheda",
		text: "Testo",
		entities: "Entità",
		cards: "Scheda",
		entities_by_line: "Entità, una per riga",
		heading_optional: "Titolo (facoltativo)",
		edit: "Modifica",
		remove: "Rimuovi",
		move: "Sposta",
		show: "Mostra",
		hide: "Nascondi",
		reset: "Ripristina predefiniti",
		save: "Salva",
		cancel: "Annulla",
		discard: "Scarta",
		keep_editing: "Continua a modificare",
		discard_question: "Scartare le modifiche?",
		loading: "Caricamento…",
		toggle_code: "Passa dal modulo al codice e viceversa",
		no_card_editor: "L'editor delle schede di Home Assistant non è disponibile qui.",
		section_empty: "Questa sezione è ancora vuota. Compilala o rimuovila.",
		save_failed: "Non salvato",
		no_connection: "Home Assistant non è raggiungibile.",
		no_answer: "Home Assistant non risponde. Le modifiche potrebbero comunque essere state salvate.",
		not_our_dashboard: "Questa pagina non è più una plancia Full House.",
		code_invalid: "Il codice di questa scheda non è ancora valido. Correggilo o rimuovi la scheda.",
		yaml_dashboard: "Questa plancia si trova in un file YAML, che Home Assistant non può modificare. Sostituisci i popup nel tuo file con questo:",
		yaml_settings: "Questa plancia si trova in un file YAML, che Home Assistant non può modificare. Inserisci questo al livello principale del tuo file, al posto di un eventuale blocco full_house: già presente:",
		dashboard_settings: "Impostazioni della plancia",
		strategy_description: "Si crea da sola a partire dalle tue stanze e dai tuoi dispositivi.",
		card_room_name: "Full House – Stanza",
		card_room_description: "Mostra una stanza a colpo d'occhio con i suoi dispositivi più importanti.",
		card_entity_name: "Full House – Dispositivo",
		card_entity_description: "Mostra un dispositivo con il suo comando abituale.",
		card_devices_name: "Full House – Elenco dispositivi",
		card_devices_description: "Mostra un elenco di dispositivi con i loro interruttori e comandi.",
		card_heading_name: "Full House – Titolo",
		card_heading_description: "Mostra il titolo di un gruppo di schede.",
		card_header_name: "Full House – Intestazione",
		card_header_description: "Mostra un saluto o una stanza con ciò che conta in questo momento.",
		card_active_name: "Full House – Attivi ora",
		card_active_description: "Mostra tutto ciò che è in funzione in questo momento, tranne le luci.",
		card_hints_name: "Full House – Avvisi",
		card_hints_description: "Mostra ciò che ha bisogno di te: pericoli, guasti, manutenzione, piante e batterie scariche.",
		general: "Generale",
		title: "Titolo",
		name: "Nome",
		icon: "Icona",
		path: "Indirizzo",
		style: "Stile",
		style_lamplight: "Luce delle lampade – le stanze brillano alla luce delle loro lampade",
		style_rooms: "Colori delle stanze – ogni stanza ha il suo",
		style_sky: "Cielo – sullo sfondo del cielo del momento",
		style_focus: "Tinta unita – un solo colore per ciò che è acceso",
		style_theme: "Tema – con i colori del tuo tema di Home Assistant",
		accent_color: "Colore di ciò che è acceso",
		standard_color: "Colore standard",
		theme_color: "Usa il colore del tema invece di quelli delle lampade",
		weather: "Meteo",
		rooms_note: "Le nuove stanze compaiono da sole. Una volta ordinate, la prima è quella più grande.",
		rooms_note_taken_over: "Sei tu a disporre le stanze sulla plancia. Nome, icona e colore valgono per tutte le schede.",
		no_rooms: "Ancora nessuna stanza. Assegna i tuoi dispositivi alle aree in Home Assistant.",
		room_color: "Colore (visibile in Luce delle lampade e Colori delle stanze)",
		automatic_color: "Colore automatico",
		sort_by_name: "Ordina per nome",
		hidden_devices: "Dispositivi nascosti",
		hidden_note: "Queste entità non compaiono in nessun punto della plancia.",
		hidden_note_taken_over: "Queste entità sono escluse da conteggi, popup e pulsanti automatici. Dagli elenchi nelle tue pagine devi rimuoverle tu.",
		left_out_hints: "Avvisi esclusi",
		left_out_hints_note: "Gli avvisi su queste entità non compaiono, ad esempio quelli su una batteria, un componente o una pianta. I pericoli compaiono sempre.",
		pages_note: "Le tue pagine personali. Anche la barra in basso le mostra.",
		add_page: "Aggiungi pagina",
		new_page: "Nuova pagina",
		sections_note: "Questa pagina è composta da sezioni. Modificane il contenuto nel codice della plancia.",
		popups: "Popup",
		popups_note: "Qui modifichi titolo e icona. Per il contenuto, apri il popup sulla plancia e scegli «Personalizza popup».",
		add_popup_device: "Aggiungi per un dispositivo",
		add_popup_kind: "Aggiungi per tutti i dispositivi di un tipo",
		reset_content: "Ripristina il contenuto predefinito",
		no_form: "Il modulo non è disponibile qui. Modifica le impostazioni nel codice della plancia.",
		not_applied: "L'ultima modifica non è ancora attiva: {details}",
		pages: "Pagine",
		bar: "Barra",
		bar_home: "Home",
		bar_note: "La barra in basso permette di passare da una di queste pagine all'altra. «Home» è sempre la prima. Una pagina nascosta manca solo nella barra.",
		bar_empty: "La barra compare non appena c'è una pagina oltre a «Home».",
		default_order: "Ordine predefinito",
		program: "Programma",
		phase: "Fase",
		resume: "Riprendi",
		unloaded: "Già svuotato",
		program_running: "In corso",
		program_paused: "In pausa",
		program_waiting: "Si avvia più tardi",
		program_finished: "Terminato",
		program_stopped: "Interrotto",
		program_off: "Spento",
		done_at: "fine: {time}",
		title_done_at: "Fine",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} offline",
			other: "{count} offline"
		},
		title_not_reachable: "Offline",
		device_not_reachable: "Offline",
		count_need_you: {
			one: "{count} ha bisogno di te",
			other: "{count} hanno bisogno di te"
		},
		need_you_names: {
			one: "ha bisogno di te: {names}",
			other: "hanno bisogno di te: {names}"
		},
		title_needs_you: "C'è bisogno di te",
		all_done: "Tutto fatto",
		maintenance_due: "Manutenzione necessaria",
		part_left: "{amount} residuo",
		part_used: "{amount} di utilizzo",
		needs_care: "Ha bisogno di cure",
		plant_moisture_low: "Terreno troppo secco",
		plant_moisture_high: "Terreno troppo umido",
		plant_conductivity_low: "Troppo pochi nutrienti",
		plant_conductivity_high: "Troppi nutrienti",
		plant_temperature_low: "Temperatura troppo bassa",
		plant_temperature_high: "Temperatura troppo alta",
		plant_humidity_low: "Aria troppo secca",
		plant_humidity_high: "Aria troppo umida",
		plant_brightness_low: "Troppo poca luce",
		plant_brightness_high: "Troppa luce",
		device_battery_low: "Batteria scarica",
		all_closed: "Tutto chiuso",
		count_watched: {
			one: "{count} monitorato",
			other: "{count} monitorati"
		},
		door_open: "Porta aperta",
		window_open: "Finestra aperta",
		door_lock_silent: "Serratura offline",
		door_opener_silent: "Motore offline",
		door_contact_silent: "Contatto offline",
		without_area: "Altro",
		no_danger: "Nessun pericolo",
		danger_smoke: "Fumo",
		danger_carbon_monoxide: "Monossido di carbonio",
		danger_gas: "Gas",
		danger_moisture: "Acqua",
		danger_alarm: "Allarme",
		topic_household: "Faccende",
		topic_security: "Sicurezza",
		topic_home: "In casa",
		topics: "Categorie",
		people: "Persone",
		at_home: "in casa",
		away: "fuori casa",
		name_at_home: "{name} è in casa",
		name_away: "{name} è fuori casa",
		count_at_home: {
			one: "{count} in casa",
			other: "{count} in casa"
		},
		nobody_home: "Nessuno in casa",
		count_unsure: {
			one: "{count} da verificare",
			other: "{count} da verificare"
		},
		not_sure: "Non è sicuro",
		not_assigned: "Non assegnati",
		assign_devices: "Assegna i tuoi dispositivi alle aree in Home Assistant e diventeranno le tue stanze.",
		devices_without_room: {
			one: "{count} dispositivo senza stanza",
			other: "{count} dispositivi senza stanza"
		},
		done: "Fatto",
		reachable_again: "Di nuovo online",
		detectors: "Rilevatori",
		all_day: "Tutto il giorno",
		tomorrow: "Domani",
		in_minutes: "tra {value} min",
		in_hours: "tra {value} h",
		today: "Oggi",
		open_tasks: {
			one: "{count} attività da fare",
			other: "{count} attività da fare"
		},
		overdue: "In ritardo",
		no_date: "Senza data",
		nothing_planned: "Niente in programma",
		no_open_tasks: "Nessuna attività da fare",
		calendar_unreadable: "Impossibile leggere un calendario",
		tasks_unreadable: "Impossibile leggere le attività",
		list_unreadable: "Impossibile leggere questa lista",
		next_days: "Prossimi sette giorni",
		more_events: {
			one: "e {count} altro",
			other: "e altri {count}"
		},
		more_tasks: {
			one: "e {count} altra",
			other: "e altre {count}"
		},
		more_hints: {
			one: "e {count} altro",
			other: "e altri {count}"
		},
		parts_and_more: {
			one: "{first} e {count} altra",
			other: "{first} e altre {count}"
		},
		sources_and_more: {
			one: "{first} e {count} altro",
			other: "{first} e altri {count}"
		},
		more_devices: {
			one: "e {count} altro",
			other: "e altri {count}"
		},
		leave_out: "Escludi",
		level_left: "Quanto resta",
		level_used: "Quanto è consumato",
		add_switch: "Aggiungi un interruttore",
		remove_switch: "Rimuovi l'interruttore",
		found: "Cosa è stato trovato",
		found_note: "La plancia ha scelto tutto da sola. Qui vedi il perché e puoi correggere. La tua scelta viene salvata subito. Ciò che escludi qui rimane nella sua stanza.",
		found_note_read: "La plancia ha scelto tutto da sola. Qui vedi il perché. Solo gli amministratori possono fare modifiche.",
		found_note_read_by_hand: "Questo è ciò che trova la selezione automatica. Solo gli amministratori possono fare modifiche. Nuovi riquadri, schede e pagine non compaiono più da soli, perché questa plancia viene modificata a mano.",
		found_note_editing: "Questo è ciò che trova la selezione automatica. Termina la modifica della plancia per correggerlo qui.",
		found_note_fixed: "Questa plancia non ha impostazioni proprie, quindi qui non si può scegliere nulla. La pagina mostra ciò che trova la selezione automatica.",
		found_note_by_hand: "Questo è ciò che trova la selezione automatica. Puoi correggerlo, e la tua scelta vale subito per le schede presenti sulla tua plancia. Nuovi riquadri, schede e pagine non compaiono più da soli, perché ora la modifichi a mano.",
		found_no_tile: "La tua plancia non ha un riquadro per questi dispositivi, né un elenco di Sicurezza o Faccende che li mostri sempre. Ciò che ha una stanza ci rimane.",
		found_no_tile_but_header: "La tua plancia non ha un riquadro per questi dispositivi, né un elenco di Sicurezza o Faccende che li mostri sempre. Ciò che ha una stanza ci rimane. L'intestazione segnala quando questi dispositivi hanno bisogno di te.",
		found_no_tile_but_header_and_hints: "La tua plancia non ha un riquadro per questi dispositivi, né un elenco di Sicurezza o Faccende che li mostri sempre. Ciò che ha una stanza ci rimane. L'intestazione e la scheda degli avvisi segnalano quando questi dispositivi hanno bisogno di te.",
		found_alone: "Un singolo dispositivo non ha una categoria tutta sua. Rimane nella sua stanza, e la pagina iniziale segnala quando ha bisogno di te.",
		found_nothing: "Per le categorie non è stato ancora trovato nulla. Lavatrici, finestre, piante, calendari e simili compaiono qui da soli.",
		found_suggested: "Potrebbe essere utile",
		found_suggested_note: "La plancia ha riconosciuto questi elementi, ma non sa se vuoi vederli.",
		field_activity: "Attività",
		field_health: "Salute",
		field_technology: "Tecnologia",
		field_development: "Sviluppo",
		field_energy: "Energia",
		field_media: "Multimedia",
		field_environment: "Ambiente",
		found_recognised: "Riconosciuto, la pagina arriverà più avanti",
		found_accepted: "Accettato, la pagina arriverà più avanti",
		found_left_out_with_field: "Escluso insieme al suo tema",
		found_private_device: "Un dispositivo privato",
		found_no_page: "Ancora senza pagina",
		found_browser: "Un browser che mostra la plancia",
		found_browsers: {
			one: "{count} browser",
			other: "{count} browser"
		},
		found_field_sources: {
			one: "{count} fonte",
			other: "{count} fonti"
		},
		found_field_devices: {
			one: "{count} dispositivo o progetto",
			other: "{count} dispositivi o progetti"
		},
		found_integrations: {
			one: "{count} integrazione, {things}",
			other: "{count} integrazioni, {things}"
		},
		found_measures: "Misura {what}, non rientra in nessuna categoria",
		class_volume_storage: "il livello di riempimento",
		class_volume: "il volume",
		class_volume_flow_rate: "la portata",
		class_water: "il consumo d'acqua",
		class_gas: "il consumo di gas",
		class_monetary: "i costi",
		class_ph: "il pH",
		class_precipitation: "le precipitazioni",
		class_pressure: "la pressione",
		found_where: "A quale tema appartiene?",
		leave_all_out: "Escludi tutto",
		add_source: "Aggiungi",
		found_shown: "Mostrati",
		found_none: "Ancora nulla",
		found_unsure: "Da verificare",
		found_unsure_note: "La plancia ha riconosciuto questi elementi solo in parte, quindi non li usa nelle categorie. Tocca un nome per vedere il dispositivo.",
		found_sockets: "Prese di elettrodomestici",
		found_sockets_note: "Queste prese e questi interruttori misurano il consumo o ne comandano altri che lo fanno. Comandano direttamente un elettrodomestico o forse ne alimentano uno, perché entrambi sono nella stessa stanza o uno dei due non ha una stanza. Se non scegli nulla, le loro schede non hanno un interruttore, perché un tocco potrebbe fermare un programma. Con un interruttore sulla scheda basta un tocco, senza conferma.",
		found_left_out: "Esclusi",
		found_program: "Esegue un programma",
		found_cleans: "Pulisce da solo",
		found_mows: "Taglia l'erba da solo",
		found_wears: "Ha parti da sostituire",
		found_part: "Parte da sostituire",
		found_opens: "Si apre e si chiude",
		found_guards: "Protegge la casa",
		found_danger: "Avvisa in caso di pericolo",
		found_care: "Pianta da curare",
		found_events: "Calendario",
		found_tasks: "Lista di attività",
		found_person: "Persona",
		found_chosen: "Scelto da te",
		found_read_left: "Letto come quanto resta",
		found_read_used: "Letto come quanto è consumato",
		found_no_switch: "Nessun interruttore sulla scheda",
		found_has_switch: "Interruttore sulla scheda",
		found_ask_level: "Questo valore indica quanto resta della parte o quanto è consumato? Quanto resta diminuisce con il tempo, quanto è consumato aumenta.",
		found_ask_building: "È una finestra o una porta di casa tua? Potrebbe anche appartenere a un dispositivo, come un frigorifero, o a un'auto.",
		found_ask_program: "È un elettrodomestico di casa tua, come una lavatrice? Potrebbe anche essere una stampante o un computer.",
		found_by_user: "Escluso da te",
		found_default_list: "Home Assistant crea questa lista da solo. Compare in Oggi non appena c'è un calendario o un'altra lista.",
		found_today_gone: "La tua plancia non ha più una scheda per oggi",
		found_too_many: "Questo servizio ha più di {count} elementi di questo tipo e vengono mostrati solo i primi {count}",
		found_counting: "I numeri delle settimane e simili sono esclusi",
		found_only_counts: "Conta solo i giorni, per esempio quelli lavorativi, e non contiene eventi tuoi",
		found_schedule: "Il programma orario di un dispositivo, non un tuo calendario",
		found_mirror: "Qui non puoi sia aggiungere che eliminare attività, quindi probabilmente la lista ripete solo quelle di un altro servizio",
		found_service: "Appartiene a un servizio, non a un dispositivo di casa tua",
		found_topic_hidden: "Hai nascosto questa categoria nel codice della plancia, sotto topics: hide",
		found_no_topic: "Vuoi vederlo, ma non c'è ancora una categoria adatta",
		found_presence_automatic: "Automatico",
		found_presence_asked: "Questo aiutante indica se qualcuno è in casa. A chi si riferisce? Escludilo se non si riferisce a nessuno in particolare.",
		found_presence_for: "Ora indica se {name} è in casa",
		found_helpers: {
			one: "{count} aiutante per la presenza",
			other: "{count} aiutanti per la presenza"
		},
		found_checking: "Verifica delle fonti in corso",
		found_source: "Fonte: {name}",
		found_combines: "Combina più fonti",
		found_helper: "Un aiutante per la presenza",
		found_agreed: "Le fonti affidabili concordano",
		found_steady: "Stabile, cambiamenti in 7 giorni: {count}",
		found_used: "Usato da un'automazione o da un aiutante",
		found_disputed: "Non è sicuro, le fonti si contraddicono",
		found_person_itself: "Persona in Home Assistant",
		found_source_unknown: "al momento non indica nulla",
		found_source_stale: "nessuna nuova posizione da più di un giorno",
		found_source_jumpy: {
			one: "cambia troppo spesso, {count} volta in 7 giorni",
			other: "cambia troppo spesso, {count} volte in 7 giorni"
		},
		found_source_no_history: "meno di due giorni di cronologia",
		found_now_in: "Ora mostrato in",
		found_now_without_tile: "Ora incluso, senza un proprio riquadro",
		found_now_left_out: "Ora escluso",
		found_with_device: "Escluso insieme al suo dispositivo",
		found_settled: "Risolto da un'altra scelta",
		found_not_saved: "Non salvato, vedi sotto",
		found_yaml: "Questa plancia si trova in un file YAML, che Home Assistant non può modificare. Inserisci questo nel tuo file sotto strategy:, al posto di topics se è già presente.",
		found_same_kind: "{things} dello stesso tipo",
		found_programs: {
			one: "{count} elettrodomestico",
			other: "{count} elettrodomestici"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robot"
		},
		found_worn: {
			one: "{count} dispositivo con parti da sostituire",
			other: "{count} dispositivi con parti da sostituire"
		},
		found_parts: {
			one: "{count} parte da sostituire",
			other: "{count} parti da sostituire"
		},
		found_openings: {
			one: "{count} finestra, porta o serratura",
			other: "{count} finestre, porte e serrature"
		},
		found_alarms: {
			one: "{count} sistema di allarme",
			other: "{count} sistemi di allarme"
		},
		found_detectors: {
			one: "{count} rilevatore",
			other: "{count} rilevatori"
		},
		found_plants: {
			one: "{count} pianta",
			other: "{count} piante"
		},
		found_calendars: {
			one: "{count} calendario",
			other: "{count} calendari"
		},
		found_lists: {
			one: "{count} lista di attività",
			other: "{count} liste di attività"
		},
		found_contacts: {
			one: "{count} contatto",
			other: "{count} contatti"
		},
		found_socket_list: {
			one: "{count} presa",
			other: "{count} prese"
		},
		found_people: {
			one: "{count} persona",
			other: "{count} persone"
		},
		found_devices: {
			one: "{count} dispositivo",
			other: "{count} dispositivi"
		},
		found_entities: {
			one: "{count} entità",
			other: "{count} entità"
		},
		further_values: {
			one: "{count} altro valore",
			other: "{count} altri valori"
		},
		of_integrations: {
			one: "{values} di {count} integrazione",
			other: "{values} di {count} integrazioni"
		},
		and_without_integration: {
			one: "{values} e {count} senza integrazione",
			other: "{values} e {count} senza integrazione"
		},
		without_integration: "Senza integrazione",
		found_rest_note: "Alle categorie questi elementi non servono. Tra loro ci sono luci, riscaldamento e altri dispositivi delle tue stanze, che restano lì. Gli altri, come i valori di un telefono, di un tablet o di un'auto, dicono poco sulla tua casa e qui vengono solo contati. Non è un errore.",
		found_link_note: "Scopri perché qualcosa viene mostrato o escluso, e correggilo.",
		found_unsaved: "Salva prima le modifiche. Andranno perse se apri questa pagina.",
		room: "Stanza",
		entity: "Entità",
		attribute: "Attributo",
		attribute_note: "Vuoto: lo stato",
		room_note: "Le stanze sono le aree con dispositivi in Home Assistant",
		as_room: "Vuoto: come nella stanza",
		as_device: "Vuoto: come nel dispositivo",
		room_color_note: "Senza una scelta: come nella stanza. Gli stili Cielo, Tinta unita e Tema non mostrano i colori delle stanze.",
		wide: "Larghezza doppia",
		subtitle: "Seconda riga",
		subtitle_note: "Vuoto: ciò che succede nella stanza, per esempio «2 luci accese»",
		subtitle_entity: "Seconda riga da un'entità",
		subtitle_entity_note: "Compare finché il testo qui sopra è vuoto",
		hide_subtitle: "Nascondi la seconda riga",
		value_entity: "Valore in alto a destra",
		value_note: "Vuoto: la temperatura della stanza",
		hide_value: "Nascondi il valore",
		buttons: "Pulsanti (se non ce ne sono: selezione automatica)",
		hide_buttons: "Nascondi i pulsanti",
		buttons_take_over: "Parti dalla selezione automatica",
		buttons_automatic: "Torna alla selezione automatica",
		tap: "Al tocco",
		tap_room_note: "Predefinito: apre la pagina della stanza, o un popup con i suoi dispositivi se non c'è una pagina",
		tap_button_note: "Predefinito: accende o spegne una luce, avvia una scena, uno script o un pulsante e apre il popup di tutto il resto. Tenendo premuto si apre il popup nei browser che lo segnalano.",
		tap_device_note: "Predefinito: apre il popup",
		device_name_note: "Vuoto: il nome del dispositivo, senza quello della sua stanza",
		robots: "Tutti i robot",
		robots_note: "I robot che aspirano, lavano o tagliano l'erba, come scelto in «Cosa è stato trovato». Scegliendo dei dispositivi qui sopra, questa opzione si disattiva.",
		full_name: "Mostra il nome completo",
		full_name_note: "Anche se contiene il nome della stanza",
		device_color_note: "Senza una scelta: il colore del dispositivo. Gli stili Tinta unita e Tema mantengono il proprio colore.",
		hide_control: "Nascondi cursore e pulsanti",
		hide_control_note: "L'interruttore rimane",
		areas_note: "Vuoto: tutte le stanze",
		exclude: "Non mostrare mai",
		header_room_note: "Vuoto: il saluto e lo stato di tutta la casa",
		greeting_note: "Vuoto: il saluto",
		hide_date: "Nascondi la data",
		hide_chips: "Nascondi sotto il titolo",
		hide_chips_note: "Gli altri compaiono quando hanno qualcosa da segnalare",
		chip_people: "Chi è in casa",
		chip_dark_mode: "Selettore chiaro/scuro",
		chip_hints: "Avvisi (se la loro scheda è più in basso)",
		chip_problems: "Problemi (senza la scheda degli avvisi)",
		chip_openings: "Finestre e porte aperte",
		chip_device: "Dispositivi che hanno bisogno di te o sono offline",
		chip_batteries: "Batterie scariche (senza la scheda degli avvisi)",
		chip_temperature: "Temperatura",
		chip_humidity: "Umidità",
		chip_presence: "Presenza",
		hints_card_note: "Questa scheda non ha impostazioni proprie. Ciò che escludi nelle impostazioni della plancia manca anche qui.",
		heading: "Titolo",
		config_required: "manca",
		config_view: "deve avere un titolo",
		config_view_content: "deve avere schede (cards) oppure sezioni (sections) e un tipo adatto; pannelli e strategie non sono possibili",
		config_view_segment: "deve essere un testo composto da lettere non accentate, cifre, \"-\" e \"_\", per esempio energia; i numeri da soli non sono possibili",
		config_view_reserved: "non deve iniziare con \"room-\" né essere il percorso di una categoria, come topic-today; questi percorsi sono riservati a stanze e categorie",
		config_view_path: "compare due volte; ogni pagina deve avere un percorso proprio",
		config_style: "deve essere lamplight, rooms, sky, focus o theme",
		config_list: "deve essere una lista",
		config_color: "deve avere un formato come \"90, 160, 110\"",
		config_section: "deve essere un nome o una sezione con un tipo",
		config_section_name: "deve essere controls, members, upkeep, history, device o una sezione con un tipo",
		config_section_type: "ha un tipo sconosciuto; usa cards, entities o text",
		config_cards: "deve contenere una lista di schede",
		config_entities: "deve contenere una lista di entità come light.kitchen",
		config_topics: "deve contenere voci come show, leave_out o hide",
		config_presence: "deve contenere voci come person.ada: binary_sensor.ada_home",
		config_fields: "deve contenere voci come development: show o health: leave_out",
		config_sources: "deve contenere voci come github: development o github: leave_out",
		config_hints: "deve contenere una voce leave_out",
		config_topic: "può contenere solo today, household e security",
		config_bar: "deve contenere voci come hide o order",
		config_paths: "deve essere una lista di percorsi come topic-today",
		config_text: "deve contenere un testo",
		config_flag: "deve essere true o false",
		config_entity: "deve indicare un'entità come light.kitchen",
		config_areas: "deve contenere una lista di ID di aree",
		config_action: "deve indicare un'azione come action: toggle",
		config_buttons: "deve contenere una lista di voci con un'entità",
		config_list_of: "deve essere una lista di:"
	};
})), 
// src/core/locales/nb.ts
ri, ii = e((() => {
	ri = {
		home: "Hjem",
		rooms: "Rom",
		good_morning: "God morgen",
		good_afternoon: "Hei",
		good_evening: "God kveld",
		good_night: "God natt",
		lights: "Lys",
		climate: "Klima",
		covers: "Gardiner og solskjerming",
		media: "Media",
		devices: "Enheter",
		sensors: "Sensorer",
		no_robots: "Ingen roboter for øyeblikket",
		no_devices_left: "Det er ingen maskin eller robot igjen her",
		devices_missing: "Velg enheter",
		room_missing: "Velg et rom",
		room_unknown: "Dette rommet finnes ikke lenger",
		room_empty: "Dette rommet er skjult eller har ingen enheter å vise",
		all_good: "Alt i orden",
		switch_to_dark: "Bytt til mørk modus",
		switch_to_light: "Bytt til lys modus",
		count_batteries_low: {
			one: "{count} svakt batteri",
			other: "{count} svake batterier"
		},
		title_batteries_low: {
			one: "Svakt batteri",
			other: "Svake batterier"
		},
		count_problems: {
			one: "{count} problem",
			other: "{count} problemer"
		},
		title_problems: {
			one: "Problem",
			other: "Problemer"
		},
		lights_on: {
			one: "{count} lys på",
			other: "{count} lys på"
		},
		title_lights_on: {
			one: "Lys på",
			other: "Lys på"
		},
		count_open: {
			one: "{count} åpen",
			other: "{count} åpne"
		},
		title_open: "Åpent",
		count_hints: {
			one: "{count} melding",
			other: "{count} meldinger"
		},
		no_hints: "Ingen meldinger akkurat nå",
		count_suggestions: {
			one: "{count} forslag",
			other: "{count} forslag"
		},
		part_due: "{part}: på tide med vedlikehold",
		show_less: "Vis færre",
		active_now: "Aktivt nå",
		nothing_active: "Ingenting er aktivt akkurat nå",
		all_lights_off: "Slå av alle lys",
		devices_on: {
			one: "{count} enhet på",
			other: "{count} enheter på"
		},
		all_off: "Alt er av",
		heating_on: "Varmen er på",
		climate_on: "Klima på",
		media_on: "Media på",
		brightness: "Lysstyrke",
		color_temperature: "Fargetemperatur",
		color: "Farge",
		color_orange: "Oransje",
		color_red: "Rød",
		color_purple: "Lilla",
		color_blue: "Blå",
		color_turquoise: "Turkis",
		color_green: "Grønn",
		history: "Historikk",
		controls: "Styring",
		single_lights: "Enkeltlys",
		also_on_device: "Mer fra denne enheten",
		close: "Lukk",
		back: "Tilbake",
		more: "Detaljer i Home Assistant",
		presence_on: "Noen er her",
		presence_off: "Tomt",
		unavailable: "Utilgjengelig",
		increase: "Varmere",
		decrease: "Kjøligere",
		card_failed: "Dette kortet kunne ikke vises",
		now: "Nå",
		now_degrees: "Nå {value}",
		target_temperature: "Ønsket temperatur",
		heat_to: "Varm opp til",
		cool_to: "Kjøl ned til",
		fan_speed: "Viftehastighet",
		preset: "Forhåndsinnstilling",
		swing: "Luftretning",
		position: "Posisjon",
		tilt: "Vinkel",
		open: "Åpne",
		close_cover: "Lukk",
		stop: "Stopp",
		play: "Spill av",
		pause: "Pause",
		start: "Start",
		previous: "Forrige",
		next: "Neste",
		volume: "Volum",
		mute: "Demp lyden",
		muted: "Dempet",
		louder: "Høyere",
		quieter: "Lavere",
		source: "Kilde",
		return_home: "Til ladestasjonen",
		locate: "Finn",
		rooms_to_clean: "Rengjør enkeltrom",
		clean_rooms: "Rengjør valgte rom",
		rooms_not_assigned: "For å rengjøre enkeltrom må du koble rommene til støvsugeren til områdene dine. Det gjør du i innstillingene for støvsugeren i Home Assistant.",
		empty_dustbin: "Tøm beholderen",
		wash_mop: "Vask moppen",
		dry_mop: "Tørk moppen",
		clean_station: "Rengjør stasjonen",
		upkeep: "Vedlikehold",
		part_replaced: "Nullstill",
		part_replaced_confirm: "Trykk en gang til",
		suction: "Sugekraft",
		battery: "Batteri",
		lock: "Lås",
		unlock: "Lås opp",
		unlock_confirm: "Trykk en gang til for å låse opp",
		lock_needs_code: "Denne låsen krever en kode. Åpne detaljene i Home Assistant for å bruke den.",
		turn_on: "Slå på",
		turn_off: "Slå av",
		turn_off_confirm: "Trykk en gang til for å slå av",
		edit_popup: "Tilpass popup-vinduet",
		applies_to: "Gjelder for",
		only_this_device: "Bare denne enheten",
		all_of_kind: "Alle enheter av denne typen",
		others_keep_own: "Enheter som beholder sitt eget innhold",
		add_text: "Tekst",
		add_entities: "Entiteter",
		add_cards: "Kort",
		add_another_card: "Et kort til",
		text: "Tekst",
		entities: "Entiteter",
		cards: "Kort",
		entities_by_line: "Entiteter, én per linje",
		heading_optional: "Overskrift (valgfritt)",
		edit: "Rediger",
		remove: "Fjern",
		move: "Flytt",
		show: "Vis",
		hide: "Skjul",
		reset: "Tilbakestill til standard",
		save: "Lagre",
		cancel: "Avbryt",
		discard: "Forkast",
		keep_editing: "Fortsett å redigere",
		discard_question: "Vil du forkaste endringene?",
		loading: "Laster inn …",
		toggle_code: "Bytt mellom skjema og kode",
		no_card_editor: "Kortredigeringen i Home Assistant er ikke tilgjengelig her.",
		section_empty: "Denne seksjonen er fortsatt tom. Fyll den ut eller fjern den.",
		save_failed: "Ikke lagret",
		no_connection: "Får ikke kontakt med Home Assistant.",
		no_answer: "Home Assistant svarer ikke. Endringene kan være lagret likevel.",
		not_our_dashboard: "Denne siden er ikke lenger et Full House-dashbord.",
		code_invalid: "Koden for dette kortet er ikke gyldig ennå. Rett den opp eller fjern kortet.",
		yaml_dashboard: "Dette dashbordet ligger i en YAML-fil, som Home Assistant ikke kan endre. Erstatt popup-vinduene i filen din med dette:",
		yaml_settings: "Dette dashbordet ligger i en YAML-fil, som Home Assistant ikke kan endre. Legg dette på øverste nivå i filen din, i stedet for blokken full_house: hvis den finnes fra før:",
		dashboard_settings: "Innstillinger for dashbordet",
		strategy_description: "Bygger seg selv opp av rommene og enhetene dine.",
		card_room_name: "Full House Rom",
		card_room_description: "Gir overblikk over ett rom med de viktigste enhetene.",
		card_entity_name: "Full House Enhet",
		card_entity_description: "Viser én enhet med den vanlige styringen.",
		card_devices_name: "Full House Enhetsliste",
		card_devices_description: "Viser en liste over enheter med brytere og styring.",
		card_heading_name: "Full House Overskrift",
		card_heading_description: "Viser tittelen på en gruppe kort.",
		card_header_name: "Full House Topptekst",
		card_header_description: "Viser en hilsen eller et rom, med det som er viktig akkurat nå.",
		card_active_name: "Full House Aktivt nå",
		card_active_description: "Viser alt unntatt lys som er i gang akkurat nå.",
		card_hints_name: "Full House Meldinger",
		card_hints_description: "Viser det som trenger deg: farer, feil, vedlikehold, planter og svake batterier.",
		general: "Generelt",
		title: "Tittel",
		name: "Navn",
		icon: "Ikon",
		path: "Adresse",
		style: "Stil",
		style_lamplight: "Lampelys – rommene gløder i lyset fra sine egne lamper",
		style_rooms: "Romfarger – hvert rom har sin egen",
		style_sky: "Himmel – med himmelen akkurat nå som bakgrunn",
		style_focus: "Enkel – én farge for det som er på",
		style_theme: "Tema – i fargene fra Home Assistant-temaet ditt",
		accent_color: "Farge på det som er på",
		standard_color: "Standardfarge",
		theme_color: "Bruk fargen fra temaet i stedet for fargene fra lampene",
		weather: "Vær",
		rooms_note: "Nye rom dukker opp av seg selv. Når du har sortert dem, er det første størst.",
		rooms_note_taken_over: "Du plasserer rommene selv på dashbordet. Navn, ikon og farge gjelder for alle kort.",
		no_rooms: "Ingen rom ennå. Koble enhetene dine til områder i Home Assistant.",
		room_color: "Farge (vises i Lampelys og Romfarger)",
		automatic_color: "Automatisk farge",
		sort_by_name: "Sorter etter navn",
		hidden_devices: "Skjulte enheter",
		hidden_note: "Disse entitetene vises ingen steder på dashbordet.",
		hidden_note_taken_over: "Disse entitetene telles ikke med, og de mangler i popup-vinduer og blant automatiske knapper. Fra lister på dine egne sider må du fjerne dem selv.",
		left_out_hints: "Utelatte meldinger",
		left_out_hints_note: "Meldinger om disse entitetene vises ikke, for eksempel om et batteri, en del eller en plante. Farer vises alltid.",
		pages_note: "Dine egne sider. Menylinjen nederst viser dem også.",
		add_page: "Legg til side",
		new_page: "Ny side",
		sections_note: "Denne siden består av seksjoner. Endre innholdet i koden for dashbordet.",
		popups: "Popup-vinduer",
		popups_note: "Her endrer du tittel og ikon. For å endre innholdet åpner du popup-vinduet på dashbordet og velger «Tilpass popup-vinduet».",
		add_popup_device: "Legg til for en enhet",
		add_popup_kind: "Legg til for alle enheter av en type",
		reset_content: "Tilbakestill innholdet til standard",
		no_form: "Skjemaet er ikke tilgjengelig her. Endre innstillingene i koden for dashbordet.",
		not_applied: "Den siste endringen gjelder ikke ennå: {details}",
		pages: "Sider",
		bar: "Menylinje",
		bar_home: "Start",
		bar_note: "Menylinjen nederst bytter mellom disse sidene. «Start» er alltid først. En skjult side mangler bare på menylinjen.",
		bar_empty: "Menylinjen vises så snart det finnes en side i tillegg til «Start».",
		default_order: "Standardrekkefølge",
		program: "Program",
		phase: "Fase",
		resume: "Fortsett",
		unloaded: "Tømt",
		program_running: "I gang",
		program_paused: "På pause",
		program_waiting: "Starter senere",
		program_finished: "Ferdig",
		program_stopped: "Stoppet",
		program_off: "Av",
		done_at: "ferdig kl. {time}",
		title_done_at: "Ferdig kl.",
		minutes_left: "{value} min",
		hours_left: "{value} t",
		count_not_reachable: {
			one: "{count} svarer ikke",
			other: "{count} svarer ikke"
		},
		title_not_reachable: "Svarer ikke",
		device_not_reachable: "Svarer ikke",
		count_need_you: {
			one: "{count} trenger deg",
			other: "{count} trenger deg"
		},
		need_you_names: {
			one: "trenger deg: {names}",
			other: "trenger deg: {names}"
		},
		title_needs_you: "Trenger deg",
		all_done: "Alt er gjort",
		maintenance_due: "På tide med vedlikehold",
		part_left: "{amount} igjen",
		part_used: "{amount} brukt",
		needs_care: "Trenger stell",
		plant_moisture_low: "For tørr jord",
		plant_moisture_high: "For våt jord",
		plant_conductivity_low: "For lite næring",
		plant_conductivity_high: "For mye næring",
		plant_temperature_low: "For lav temperatur",
		plant_temperature_high: "For høy temperatur",
		plant_humidity_low: "For lav luftfuktighet",
		plant_humidity_high: "For høy luftfuktighet",
		plant_brightness_low: "For lite lys",
		plant_brightness_high: "For mye lys",
		device_battery_low: "Svakt batteri",
		all_closed: "Alt er lukket",
		count_watched: {
			one: "{count} overvåkes",
			other: "{count} overvåkes"
		},
		door_open: "Døren er åpen",
		window_open: "Vinduet er åpent",
		door_lock_silent: "Låsen svarer ikke",
		door_opener_silent: "Portåpneren svarer ikke",
		door_contact_silent: "Magnetkontakten svarer ikke",
		without_area: "Annet",
		no_danger: "Ingen fare",
		danger_smoke: "Røyk",
		danger_carbon_monoxide: "Karbonmonoksid",
		danger_gas: "Gass",
		danger_moisture: "Vann",
		danger_alarm: "Alarm",
		topic_household: "Husholdning",
		topic_security: "Sikkerhet",
		topic_home: "Hjemme",
		topics: "Emner",
		people: "Personer",
		at_home: "hjemme",
		away: "borte",
		name_at_home: "{name} er hjemme",
		name_away: "{name} er borte",
		count_at_home: {
			one: "{count} hjemme",
			other: "{count} hjemme"
		},
		nobody_home: "Ingen hjemme",
		count_unsure: {
			one: "{count} usikker",
			other: "{count} usikre"
		},
		not_sure: "Ikke sikkert",
		not_assigned: "Ikke tilordnet",
		assign_devices: "Koble enhetene dine til områder i Home Assistant, så blir de til rom.",
		devices_without_room: {
			one: "{count} enhet uten rom",
			other: "{count} enheter uten rom"
		},
		done: "Ferdig",
		reachable_again: "Svarer igjen",
		detectors: "Detektorer",
		all_day: "Hele dagen",
		tomorrow: "I morgen",
		in_minutes: "om {value} min",
		in_hours: "om {value} t",
		today: "I dag",
		open_tasks: {
			one: "{count} oppgave gjenstår",
			other: "{count} oppgaver gjenstår"
		},
		overdue: "Forfalt",
		no_date: "Ingen dato",
		nothing_planned: "Ingenting planlagt",
		no_open_tasks: "Ingen oppgaver gjenstår",
		calendar_unreadable: "En kalender kan ikke leses",
		tasks_unreadable: "Oppgavene kan ikke leses",
		list_unreadable: "Denne listen kan ikke leses",
		next_days: "De neste sju dagene",
		more_events: {
			one: "og {count} til",
			other: "og {count} til"
		},
		more_tasks: {
			one: "og {count} til",
			other: "og {count} til"
		},
		more_hints: {
			one: "og {count} til",
			other: "og {count} til"
		},
		parts_and_more: {
			one: "{first} og {count} til",
			other: "{first} og {count} til"
		},
		sources_and_more: {
			one: "{first} og {count} til",
			other: "{first} og {count} til"
		},
		more_devices: {
			one: "og {count} til",
			other: "og {count} til"
		},
		leave_out: "Utelat",
		level_left: "Det som er igjen",
		level_used: "Det som er brukt opp",
		add_switch: "Legg til en bryter",
		remove_switch: "Fjern bryteren",
		found: "Hva som ble funnet",
		found_note: "Dette har dashbordet valgt selv. Her ser du hvorfor, og du kan rette på det. Valget ditt lagres med en gang. Det du utelater her, blir værende i rommet sitt.",
		found_note_read: "Dette har dashbordet valgt selv. Her ser du hvorfor. Bare administratorer kan endre det.",
		found_note_read_by_hand: "Dette er hva det automatiske utvalget finner. Bare administratorer kan endre det. Nye fliser, kort og sider dukker ikke lenger opp av seg selv, fordi dette dashbordet redigeres for hånd.",
		found_note_editing: "Dette er hva det automatiske utvalget finner. Gjør deg ferdig med å redigere dashbordet for å rette på det her.",
		found_note_fixed: "Dette dashbordet har ingen egne innstillinger, så her er det ikke noe å velge. Siden viser hva det automatiske utvalget finner.",
		found_note_by_hand: "Dette er hva det automatiske utvalget finner. Du kan rette på det, og valget ditt gjelder med en gang for kortene på dashbordet ditt. Nye fliser, kort og sider dukker ikke lenger opp av seg selv, fordi du nå redigerer det for hånd.",
		found_no_tile: "Dashbordet ditt har ingen flis for disse enhetene, og ingen liste fra Sikkerhet eller Husholdning som alltid viser dem. Det som har et rom, blir værende der.",
		found_no_tile_but_header: "Dashbordet ditt har ingen flis for disse enhetene, og ingen liste fra Sikkerhet eller Husholdning som alltid viser dem. Det som har et rom, blir værende der. Toppteksten sier fra når disse enhetene trenger deg.",
		found_no_tile_but_header_and_hints: "Dashbordet ditt har ingen flis for disse enhetene, og ingen liste fra Sikkerhet eller Husholdning som alltid viser dem. Det som har et rom, blir værende der. Toppteksten og kortet med meldinger sier fra når disse enhetene trenger deg.",
		found_alone: "En enslig enhet får ikke sitt eget emne. Den blir værende i rommet sitt, og på startsiden står det når den trenger deg.",
		found_nothing: "Det er ikke funnet noe til emnene ennå. Vaskemaskiner, vinduer, planter, kalendere og lignende dukker opp her av seg selv.",
		found_suggested: "Kan være nyttig",
		found_suggested_note: "Dashbordet kjente igjen dette, men vet ikke om du vil se det.",
		field_activity: "Aktivitet",
		field_health: "Helse",
		field_technology: "Teknologi",
		field_development: "Utvikling",
		field_energy: "Energi",
		field_media: "Media",
		field_environment: "Miljø",
		found_recognised: "Gjenkjent, siden kommer senere",
		found_accepted: "Godtatt, siden kommer senere",
		found_left_out_with_field: "Utelatt sammen med kategorien sin",
		found_private_device: "En privat enhet",
		found_no_page: "Foreløpig uten side",
		found_browser: "En nettleser som viser dashbordet",
		found_browsers: {
			one: "{count} nettleser",
			other: "{count} nettlesere"
		},
		found_field_sources: {
			one: "{count} kilde",
			other: "{count} kilder"
		},
		found_field_devices: {
			one: "{count} enhet eller prosjekt",
			other: "{count} enheter eller prosjekter"
		},
		found_integrations: {
			one: "{count} integrasjon, {things}",
			other: "{count} integrasjoner, {things}"
		},
		found_measures: "Måler {what}, passer ikke til noe emne",
		class_volume_storage: "fyllingsgrad",
		class_volume: "volum",
		class_volume_flow_rate: "gjennomstrømning",
		class_water: "vannforbruk",
		class_gas: "gassforbruk",
		class_monetary: "kostnader",
		class_ph: "pH-verdi",
		class_precipitation: "nedbør",
		class_pressure: "trykk",
		found_where: "Hvor hører det hjemme?",
		leave_all_out: "Utelat alle",
		add_source: "Legg til",
		found_shown: "Vises",
		found_none: "Ingenting så langt",
		found_unsure: "Usikkert",
		found_unsure_note: "Dashbordet kjente disse bare delvis igjen, og bruker dem derfor ikke i emnene. Trykk på et navn for å se på enheten.",
		found_sockets: "Stikkontakter til maskiner",
		found_sockets_note: "Disse stikkontaktene og bryterne måler strømforbruk, eller styrer andre som gjør det. De slår selv en maskin av og på, eller forsyner kanskje en, fordi begge er i samme rom eller en av dem ikke har noe rom. Hvis du ikke velger noe, har kortene deres ingen bryter, fordi ett trykk kan stoppe et program. Med en bryter på kortet slår ett trykk av eller på uten å spørre.",
		found_left_out: "Utelatt",
		found_program: "Kjører et program",
		found_cleans: "Rengjør på egen hånd",
		found_mows: "Klipper på egen hånd",
		found_wears: "Har slitedeler",
		found_part: "Slitedel",
		found_opens: "Kan stå åpent",
		found_guards: "Passer på hjemmet",
		found_danger: "Varsler om fare",
		found_care: "En plante å stelle",
		found_events: "Kalender",
		found_tasks: "Gjøremålsliste",
		found_person: "Person",
		found_chosen: "Valgt av deg",
		found_read_left: "Tolkes som det som er igjen",
		found_read_used: "Tolkes som det som er brukt opp",
		found_no_switch: "Ingen bryter på kortet",
		found_has_switch: "Bryter på kortet",
		found_ask_level: "Er dette det som er igjen av delen, eller det som er brukt opp? Det som er igjen, synker over tid, mens det som er brukt opp, stiger.",
		found_ask_building: "Er dette et vindu eller en dør i hjemmet ditt? Det kan også høre til en enhet, for eksempel et kjøleskap eller en bil.",
		found_ask_program: "Er dette en husholdningsmaskin, for eksempel en vaskemaskin? Det kan også være en skriver eller en datamaskin.",
		found_by_user: "Utelatt av deg",
		found_default_list: "Home Assistant oppretter denne listen selv. Den vises under I dag så snart det finnes en kalender eller en annen liste.",
		found_today_gone: "Dashbordet ditt har ikke lenger noe kort for i dag",
		found_too_many: "Denne tjenesten har flere enn {count} av dem, og bare de første {count} vises",
		found_counting: "Ukenumre og lignende er utelatt",
		found_only_counts: "Teller bare dager, for eksempel arbeidsdager, og inneholder ingen av avtalene dine",
		found_schedule: "Tidsplanen til en enhet, ikke en av kalenderne dine",
		found_mirror: "Her kan du ikke både legge til og slette oppgaver, så listen gjentar trolig bare oppgavene fra en annen tjeneste",
		found_service: "Hører til en tjeneste, ikke til en enhet i hjemmet ditt",
		found_topic_hidden: "Du har skjult dette emnet i koden for dashbordet, under topics: hide",
		found_no_topic: "Du vil se dette, men det finnes ikke noe emne for det ennå",
		found_presence_automatic: "Automatisk",
		found_presence_asked: "Denne hjelperen sier om noen er hjemme. Hvem gjelder det? Utelat den hvis den ikke gjelder noen bestemt.",
		found_presence_for: "Sier nå om {name} er hjemme",
		found_helpers: {
			one: "{count} hjelper for tilstedeværelse",
			other: "{count} hjelpere for tilstedeværelse"
		},
		found_checking: "Kildene kontrolleres",
		found_source: "Kilde: {name}",
		found_combines: "Kombinerer flere kilder",
		found_helper: "En hjelper for tilstedeværelse",
		found_agreed: "De pålitelige kildene er enige",
		found_steady: "Stabil, endringer på 7 dager: {count}",
		found_used: "Brukes av en automasjon eller en hjelper",
		found_disputed: "Ikke sikkert, kildene motsier hverandre",
		found_person_itself: "Person i Home Assistant",
		found_source_unknown: "sier ingenting akkurat nå",
		found_source_stale: "ingen ny posisjon på mer enn et døgn",
		found_source_jumpy: {
			one: "endrer seg for ofte, {count} gang på 7 dager",
			other: "endrer seg for ofte, {count} ganger på 7 dager"
		},
		found_source_no_history: "mindre enn to dager med historikk",
		found_now_in: "Vises nå i",
		found_now_without_tile: "Nå med, uten egen flis",
		found_now_left_out: "Nå utelatt",
		found_with_device: "Utelatt sammen med enheten sin",
		found_settled: "Avgjort av et annet valg",
		found_not_saved: "Ikke lagret, se nedenfor",
		found_yaml: "Dette dashbordet ligger i en YAML-fil, som Home Assistant ikke kan endre. Legg dette inn i filen din under strategy:, i stedet for topics hvis det allerede står der.",
		found_same_kind: "{things} av samme type",
		found_programs: {
			one: "{count} maskin",
			other: "{count} maskiner"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} roboter"
		},
		found_worn: {
			one: "{count} enhet med slitedeler",
			other: "{count} enheter med slitedeler"
		},
		found_parts: {
			one: "{count} slitedel",
			other: "{count} slitedeler"
		},
		found_openings: {
			one: "{count} vindu, dør eller lås",
			other: "{count} vinduer, dører og låser"
		},
		found_alarms: {
			one: "{count} alarmsystem",
			other: "{count} alarmsystemer"
		},
		found_detectors: {
			one: "{count} detektor",
			other: "{count} detektorer"
		},
		found_plants: {
			one: "{count} plante",
			other: "{count} planter"
		},
		found_calendars: {
			one: "{count} kalender",
			other: "{count} kalendere"
		},
		found_lists: {
			one: "{count} gjøremålsliste",
			other: "{count} gjøremålslister"
		},
		found_contacts: {
			one: "{count} magnetkontakt",
			other: "{count} magnetkontakter"
		},
		found_socket_list: {
			one: "{count} stikkontakt",
			other: "{count} stikkontakter"
		},
		found_people: {
			one: "{count} person",
			other: "{count} personer"
		},
		found_devices: {
			one: "{count} enhet",
			other: "{count} enheter"
		},
		found_entities: {
			one: "{count} entitet",
			other: "{count} entiteter"
		},
		further_values: {
			one: "{count} verdi til",
			other: "{count} verdier til"
		},
		of_integrations: {
			one: "{values} fra {count} integrasjon",
			other: "{values} fra {count} integrasjoner"
		},
		and_without_integration: {
			one: "{values} og {count} uten integrasjon",
			other: "{values} og {count} uten integrasjon"
		},
		without_integration: "Uten integrasjon",
		found_rest_note: "Disse har ikke emnene bruk for. Lys, varme og andre enheter i rommene dine er blant dem, og blir værende der. Resten, for eksempel verdier fra en telefon, et nettbrett eller en bil, sier lite om hjemmet ditt og blir bare talt opp her. Det er ingen feil.",
		found_link_note: "Se hvorfor noe vises eller er utelatt, og rett på det.",
		found_unsaved: "Lagre endringene dine først. De går tapt når du åpner denne siden.",
		room: "Rom",
		entity: "Entitet",
		attribute: "Attributt",
		attribute_note: "Tomt: tilstanden",
		room_note: "Rom er områdene i Home Assistant som har enheter",
		as_room: "Tomt: som i rommet",
		as_device: "Tomt: som på enheten",
		room_color_note: "Uten valg: som i rommet. Stilene Himmel, Enkel og Tema viser ingen romfarger.",
		wide: "Dobbelt så bredt",
		subtitle: "Andre linje",
		subtitle_note: "Tomt: det som skjer i rommet, for eksempel «2 lys på»",
		subtitle_entity: "Andre linje fra en entitet",
		subtitle_entity_note: "Vises så lenge teksten over er tom",
		hide_subtitle: "Skjul den andre linjen",
		value_entity: "Verdi øverst til høyre",
		value_note: "Tomt: temperaturen i rommet",
		hide_value: "Skjul verdien",
		buttons: "Knapper (uten egne: automatisk utvalg)",
		hide_buttons: "Skjul knappene",
		buttons_take_over: "Start med det automatiske utvalget",
		buttons_automatic: "Tilbake til automatisk",
		tap: "Trykk",
		tap_room_note: "Standard: åpner siden for rommet, eller et popup-vindu med enhetene der hvis det ikke finnes noen side",
		tap_button_note: "Standard: slår et lys av eller på, kjører en scene, et skript eller en knapp, og åpner popup-vinduet for alt annet. Hold inne for å åpne popup-vinduet i nettlesere som registrerer det.",
		tap_device_note: "Standard: åpner popup-vinduet",
		device_name_note: "Tomt: navnet på enheten, uten navnet på rommet",
		robots: "Alle roboter",
		robots_note: "Robotene som støvsuger, mopper eller klipper gress, slik det er valgt under «Hva som ble funnet». Hvis du velger enheter ovenfor, slås dette av.",
		full_name: "Vis hele navnet",
		full_name_note: "Også når navnet på rommet er med",
		device_color_note: "Uten valg: fargen på enheten. Stilene Enkel og Tema beholder sin egen farge.",
		hide_control: "Skjul glidebryter og knapper",
		hide_control_note: "Av/på-bryteren blir værende",
		areas_note: "Tomt: alle rom",
		exclude: "Vis aldri",
		header_room_note: "Tomt: hilsenen og tilstanden i hele hjemmet",
		greeting_note: "Tomt: hilsenen",
		hide_date: "Skjul datoen",
		hide_chips: "Ikke vis under tittelen",
		hide_chips_note: "De andre vises når de har noe å si",
		chip_people: "Hvem som er hjemme",
		chip_dark_mode: "Bytte mellom lys og mørk",
		chip_hints: "Meldinger (når kortet deres er lenger ned)",
		chip_problems: "Problemer (uten kortet med meldinger)",
		chip_openings: "Åpne vinduer og dører",
		chip_device: "Enheter som trenger deg eller ikke svarer",
		chip_batteries: "Svake batterier (uten kortet med meldinger)",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfuktighet",
		chip_presence: "Tilstedeværelse",
		hints_card_note: "Dette kortet har ingen egne innstillinger. Det du utelater i innstillingene for dashbordet, mangler også her.",
		heading: "Overskrift",
		config_required: "mangler",
		config_view: "må ha en tittel (title)",
		config_view_content: "må ha enten kort (cards) eller seksjoner (sections), og en type som passer; paneler og strategier går ikke",
		config_view_segment: "må være en tekst med bokstaver (uten æ, ø og å), sifre, \"-\" og \"_\", for eksempel energi; tall går ikke",
		config_view_reserved: "kan ikke begynne med \"room-\" eller tilhøre et emne, for eksempel topic-today; de stiene hører til rommene og emnene",
		config_view_path: "er brukt to ganger; hver side må ha sin egen sti",
		config_style: "må være lamplight, rooms, sky, focus eller theme",
		config_list: "må være en liste",
		config_color: "må se slik ut: \"90, 160, 110\"",
		config_section: "må være et navn eller en seksjon med en type",
		config_section_name: "må være controls, members, upkeep, history, device eller en seksjon med en type",
		config_section_type: "har en ukjent type; bruk cards, entities eller text",
		config_cards: "må ha en liste med kort",
		config_entities: "må ha en liste med entiteter, for eksempel light.kitchen",
		config_topics: "må ha oppføringer som show, leave_out eller hide",
		config_presence: "må ha oppføringer som person.ada: binary_sensor.ada_home",
		config_fields: "må ha oppføringer som development: show eller health: leave_out",
		config_sources: "må ha oppføringer som github: development eller github: leave_out",
		config_hints: "må ha en oppføring leave_out",
		config_topic: "kan bare inneholde today, household og security",
		config_bar: "må ha oppføringer som hide eller order",
		config_paths: "må være en liste med stier som topic-today",
		config_text: "må ha en tekst",
		config_flag: "må være true eller false",
		config_entity: "må ha en entitet, for eksempel light.kitchen",
		config_areas: "må ha en liste med område-ID-er",
		config_action: "må ha en handling, for eksempel action: toggle",
		config_buttons: "må ha en liste med oppføringer som har en entitet",
		config_list_of: "må være en liste med:"
	};
})), 
// src/core/locales/nl.ts
ai, oi = e((() => {
	ai = {
		home: "Thuis",
		rooms: "Kamers",
		good_morning: "Goedemorgen",
		good_afternoon: "Hallo",
		good_evening: "Goedenavond",
		good_night: "Goedenacht",
		lights: "Verlichting",
		climate: "Klimaat",
		covers: "Gordijnen en zonwering",
		media: "Media",
		devices: "Apparaten",
		sensors: "Sensoren",
		no_robots: "Op dit moment geen robots",
		no_devices_left: "Hier is geen machine of robot meer",
		devices_missing: "Kies apparaten",
		room_missing: "Kies een kamer",
		room_unknown: "Deze kamer bestaat niet meer",
		room_empty: "Deze kamer is verborgen of heeft geen apparaten om te tonen",
		all_good: "Alles in orde",
		switch_to_dark: "Donkere modus inschakelen",
		switch_to_light: "Lichte modus inschakelen",
		count_batteries_low: {
			one: "{count} batterij bijna leeg",
			other: "{count} batterijen bijna leeg"
		},
		title_batteries_low: {
			one: "Batterij bijna leeg",
			other: "Batterijen bijna leeg"
		},
		count_problems: {
			one: "{count} probleem",
			other: "{count} problemen"
		},
		title_problems: {
			one: "Probleem",
			other: "Problemen"
		},
		lights_on: {
			one: "{count} lamp aan",
			other: "{count} lampen aan"
		},
		title_lights_on: {
			one: "Lamp aan",
			other: "Lampen aan"
		},
		count_open: {
			one: "{count} open",
			other: "{count} open"
		},
		title_open: "Open",
		count_hints: {
			one: "{count} melding",
			other: "{count} meldingen"
		},
		no_hints: "Op dit moment geen meldingen",
		count_suggestions: {
			one: "{count} suggestie",
			other: "{count} suggesties"
		},
		part_due: "{part}: onderhoud nodig",
		show_less: "Minder tonen",
		active_now: "Nu actief",
		nothing_active: "Er is nu niets actief",
		all_lights_off: "Alle lampen uitzetten",
		devices_on: {
			one: "{count} apparaat aan",
			other: "{count} apparaten aan"
		},
		all_off: "Alles uit",
		heating_on: "Verwarming aan",
		climate_on: "Klimaat aan",
		media_on: "Media aan",
		brightness: "Helderheid",
		color_temperature: "Kleurtemperatuur",
		color: "Kleur",
		color_orange: "Oranje",
		color_red: "Rood",
		color_purple: "Paars",
		color_blue: "Blauw",
		color_turquoise: "Turquoise",
		color_green: "Groen",
		history: "Geschiedenis",
		controls: "Bediening",
		single_lights: "Afzonderlijke lampen",
		also_on_device: "Meer van dit apparaat",
		close: "Sluiten",
		back: "Terug",
		more: "Details in Home Assistant",
		presence_on: "Bezet",
		presence_off: "Leeg",
		unavailable: "Niet beschikbaar",
		increase: "Warmer",
		decrease: "Koeler",
		card_failed: "Deze kaart kan niet worden weergegeven",
		now: "Nu",
		now_degrees: "Nu {value}",
		target_temperature: "Doeltemperatuur",
		heat_to: "Verwarmen tot",
		cool_to: "Koelen tot",
		fan_speed: "Ventilatorsnelheid",
		preset: "Voorinstelling",
		swing: "Luchtrichting",
		position: "Positie",
		tilt: "Kanteling",
		open: "Openen",
		close_cover: "Sluiten",
		stop: "Stoppen",
		play: "Afspelen",
		pause: "Pauzeren",
		start: "Starten",
		previous: "Vorige",
		next: "Volgende",
		volume: "Volume",
		mute: "Dempen",
		muted: "Gedempt",
		louder: "Harder",
		quieter: "Zachter",
		source: "Bron",
		return_home: "Terug naar dock",
		locate: "Zoeken",
		rooms_to_clean: "Afzonderlijke kamers schoonmaken",
		clean_rooms: "Gekozen kamers schoonmaken",
		rooms_not_assigned: "Om afzonderlijke kamers schoon te maken, koppel je de kamers van de stofzuiger aan je ruimtes in de instellingen van de stofzuiger in Home Assistant.",
		empty_dustbin: "Stofbak legen",
		wash_mop: "Dweil wassen",
		dry_mop: "Dweil drogen",
		clean_station: "Station reinigen",
		upkeep: "Onderhoud",
		part_replaced: "Resetten",
		part_replaced_confirm: "Tik nogmaals",
		suction: "Zuigkracht",
		battery: "Batterij",
		lock: "Vergrendelen",
		unlock: "Ontgrendelen",
		unlock_confirm: "Tik nogmaals om te ontgrendelen",
		lock_needs_code: "Dit slot heeft een code nodig. Bedien het via de details in Home Assistant.",
		turn_on: "Aanzetten",
		turn_off: "Uitzetten",
		turn_off_confirm: "Tik nogmaals om uit te zetten",
		edit_popup: "Pop-up aanpassen",
		applies_to: "Geldt voor",
		only_this_device: "Alleen dit apparaat",
		all_of_kind: "Alle apparaten van dit soort",
		others_keep_own: "Apparaten die hun eigen inhoud houden",
		add_text: "Tekst",
		add_entities: "Entiteiten",
		add_cards: "Kaart",
		add_another_card: "Nog een kaart",
		text: "Tekst",
		entities: "Entiteiten",
		cards: "Kaart",
		entities_by_line: "Entiteiten, één per regel",
		heading_optional: "Kop (optioneel)",
		edit: "Bewerken",
		remove: "Verwijderen",
		move: "Verplaatsen",
		show: "Tonen",
		hide: "Verbergen",
		reset: "Standaard herstellen",
		save: "Opslaan",
		cancel: "Annuleren",
		discard: "Niet opslaan",
		keep_editing: "Verder bewerken",
		discard_question: "Wijzigingen niet opslaan?",
		loading: "Laden …",
		toggle_code: "Wisselen tussen formulier en code",
		no_card_editor: "De kaarteditor van Home Assistant is hier niet beschikbaar.",
		section_empty: "Deze sectie is nog leeg. Vul iets in of verwijder de sectie.",
		save_failed: "Niet opgeslagen",
		no_connection: "Home Assistant is niet bereikbaar.",
		no_answer: "Home Assistant reageert niet. Misschien zijn de wijzigingen toch opgeslagen.",
		not_our_dashboard: "Deze pagina is geen Full House-dashboard meer.",
		code_invalid: "De code van deze kaart is nog niet geldig. Verbeter de code of verwijder de kaart.",
		yaml_dashboard: "Dit dashboard staat in een YAML-bestand, dat Home Assistant niet kan wijzigen. Vervang de pop-ups in je bestand door dit:",
		yaml_settings: "Dit dashboard staat in een YAML-bestand, dat Home Assistant niet kan wijzigen. Zet dit op het hoogste niveau van je bestand, in plaats van een bestaand blok full_house:",
		dashboard_settings: "Dashboardinstellingen",
		strategy_description: "Bouwt zichzelf op uit je kamers en apparaten.",
		card_room_name: "Full House Kamer",
		card_room_description: "Toont één kamer in een oogopslag, met de belangrijkste apparaten.",
		card_entity_name: "Full House Apparaat",
		card_entity_description: "Toont één apparaat met zijn gebruikelijke bediening.",
		card_devices_name: "Full House Apparatenlijst",
		card_devices_description: "Toont een lijst met apparaten en hun schakelaars en regelaars.",
		card_heading_name: "Full House Kop",
		card_heading_description: "Toont de titel van een groep kaarten.",
		card_header_name: "Full House Koptekst",
		card_header_description: "Toont een begroeting of een kamer, met wat nu belangrijk is.",
		card_active_name: "Full House Nu actief",
		card_active_description: "Toont alles wat nu aanstaat, behalve de verlichting.",
		card_hints_name: "Full House Meldingen",
		card_hints_description: "Toont wat je aandacht nodig heeft: gevaren, storingen, onderhoud, planten en bijna lege batterijen.",
		general: "Algemeen",
		title: "Titel",
		name: "Naam",
		icon: "Icoon",
		path: "Adres",
		style: "Stijl",
		style_lamplight: "Lamplicht – kamers gloeien in het licht van hun lampen",
		style_rooms: "Kamerkleuren – elke kamer heeft een eigen kleur",
		style_sky: "Hemel – tegen de hemel van dat moment van de dag",
		style_focus: "Effen – één kleur voor wat aanstaat",
		style_theme: "Thema – in de kleuren van je Home Assistant-thema",
		accent_color: "Kleur van wat aanstaat",
		standard_color: "Standaardkleur",
		theme_color: "De kleur van het thema gebruiken in plaats van die van de lampen",
		weather: "Weer",
		rooms_note: "Nieuwe kamers verschijnen vanzelf. Zodra je ze hebt gesorteerd, is de eerste de grootste.",
		rooms_note_taken_over: "Je rangschikt de kamers zelf op het dashboard. Naam, icoon en kleur gelden voor alle kaarten.",
		no_rooms: "Nog geen kamers. Wijs je apparaten in Home Assistant toe aan ruimtes.",
		room_color: "Kleur (zichtbaar in Lamplicht en Kamerkleuren)",
		automatic_color: "Automatische kleur",
		sort_by_name: "Sorteren op naam",
		hidden_devices: "Verborgen apparaten",
		hidden_note: "Deze entiteiten verschijnen nergens op het dashboard.",
		hidden_note_taken_over: "Deze entiteiten ontbreken in tellingen, pop-ups en automatische knoppen. Uit lijsten op je pagina's verwijder je ze zelf.",
		left_out_hints: "Weggelaten meldingen",
		left_out_hints_note: "Meldingen over deze entiteiten verschijnen niet, zoals die over een batterij, een onderdeel of een plant. Gevaren verschijnen altijd.",
		pages_note: "Je eigen pagina's. De balk onderaan toont ze ook.",
		add_page: "Pagina toevoegen",
		new_page: "Nieuwe pagina",
		sections_note: "Deze pagina bestaat uit secties. Wijzig de inhoud ervan in de code van het dashboard.",
		popups: "Pop-ups",
		popups_note: "Hier wijzig je titel en icoon. Voor de inhoud open je de pop-up op het dashboard en kies je “Pop-up aanpassen”.",
		add_popup_device: "Toevoegen voor een apparaat",
		add_popup_kind: "Toevoegen voor alle apparaten van een soort",
		reset_content: "Standaardinhoud herstellen",
		no_form: "Het formulier is hier niet beschikbaar. Wijzig de instellingen in de code van het dashboard.",
		not_applied: "De laatste wijziging geldt nog niet: {details}",
		pages: "Pagina's",
		bar: "Balk",
		bar_home: "Start",
		bar_note: "Met de balk onderaan wissel je tussen deze pagina's. ‘Start’ staat altijd vooraan. Een verborgen pagina ontbreekt alleen in de balk.",
		bar_empty: "De balk verschijnt zodra er naast ‘Start’ nog een pagina is.",
		default_order: "Standaardvolgorde",
		program: "Programma",
		phase: "Fase",
		resume: "Hervatten",
		unloaded: "Uitgeruimd",
		program_running: "Bezig",
		program_paused: "Gepauzeerd",
		program_waiting: "Start later",
		program_finished: "Klaar",
		program_stopped: "Gestopt",
		program_off: "Uit",
		done_at: "klaar om {time}",
		title_done_at: "Klaar om",
		minutes_left: "{value} min",
		hours_left: "{value} u",
		count_not_reachable: {
			one: "{count} niet bereikbaar",
			other: "{count} niet bereikbaar"
		},
		title_not_reachable: "Niet bereikbaar",
		device_not_reachable: "Niet bereikbaar",
		count_need_you: {
			one: "{count} heeft je nodig",
			other: "{count} hebben je nodig"
		},
		need_you_names: {
			one: "heeft je nodig: {names}",
			other: "hebben je nodig: {names}"
		},
		title_needs_you: "Aandacht nodig",
		all_done: "Alles gedaan",
		maintenance_due: "Onderhoud nodig",
		part_left: "nog {amount}",
		part_used: "{amount} gebruikt",
		needs_care: "Heeft verzorging nodig",
		plant_moisture_low: "Grond te droog",
		plant_moisture_high: "Grond te nat",
		plant_conductivity_low: "Te weinig voedingsstoffen",
		plant_conductivity_high: "Te veel voedingsstoffen",
		plant_temperature_low: "Temperatuur te laag",
		plant_temperature_high: "Temperatuur te hoog",
		plant_humidity_low: "Luchtvochtigheid te laag",
		plant_humidity_high: "Luchtvochtigheid te hoog",
		plant_brightness_low: "Te weinig licht",
		plant_brightness_high: "Te veel licht",
		device_battery_low: "Batterij bijna leeg",
		all_closed: "Alles dicht",
		count_watched: {
			one: "{count} bewaakt",
			other: "{count} bewaakt"
		},
		door_open: "Deur open",
		window_open: "Raam open",
		door_lock_silent: "Slot niet bereikbaar",
		door_opener_silent: "Aandrijving niet bereikbaar",
		door_contact_silent: "Contactsensor niet bereikbaar",
		without_area: "Overige",
		no_danger: "Geen gevaar",
		danger_smoke: "Rook",
		danger_carbon_monoxide: "Koolmonoxide",
		danger_gas: "Gas",
		danger_moisture: "Water",
		danger_alarm: "Alarm",
		topic_household: "Huishouden",
		topic_security: "Beveiliging",
		topic_home: "In huis",
		topics: "Onderwerpen",
		people: "Personen",
		at_home: "thuis",
		away: "afwezig",
		name_at_home: "{name} is thuis",
		name_away: "{name} is afwezig",
		count_at_home: {
			one: "{count} thuis",
			other: "{count} thuis"
		},
		nobody_home: "Niemand thuis",
		count_unsure: {
			one: "{count} onzeker",
			other: "{count} onzeker"
		},
		not_sure: "Niet zeker",
		not_assigned: "Niet toegewezen",
		assign_devices: "Wijs je apparaten in Home Assistant toe aan ruimtes, dan worden dat kamers.",
		devices_without_room: {
			one: "{count} apparaat zonder kamer",
			other: "{count} apparaten zonder kamer"
		},
		done: "Klaar",
		reachable_again: "Weer bereikbaar",
		detectors: "Melders",
		all_day: "Hele dag",
		tomorrow: "Morgen",
		in_minutes: "over {value} min",
		in_hours: "over {value} u",
		today: "Vandaag",
		open_tasks: {
			one: "{count} taak open",
			other: "{count} taken open"
		},
		overdue: "Te laat",
		no_date: "Geen datum",
		nothing_planned: "Niets gepland",
		no_open_tasks: "Geen open taken",
		calendar_unreadable: "Een agenda kan niet worden gelezen",
		tasks_unreadable: "De taken kunnen niet worden gelezen",
		list_unreadable: "Deze lijst kan niet worden gelezen",
		next_days: "Komende zeven dagen",
		more_events: {
			one: "en nog {count}",
			other: "en nog {count}"
		},
		more_tasks: {
			one: "en nog {count}",
			other: "en nog {count}"
		},
		more_hints: {
			one: "en nog {count}",
			other: "en nog {count}"
		},
		parts_and_more: {
			one: "{first} en nog {count}",
			other: "{first} en nog {count}"
		},
		sources_and_more: {
			one: "{first} en nog {count}",
			other: "{first} en nog {count}"
		},
		more_devices: {
			one: "en nog {count}",
			other: "en nog {count}"
		},
		leave_out: "Weglaten",
		level_left: "Wat er over is",
		level_used: "Wat er verbruikt is",
		add_switch: "Schakelaar toevoegen",
		remove_switch: "Schakelaar verwijderen",
		found: "Wat er gevonden is",
		found_note: "Het dashboard heeft dit zelf gekozen. Hier zie je waarom en kun je het corrigeren. Je keuze wordt meteen opgeslagen. Wat je hier weglaat, blijft in zijn kamer.",
		found_note_read: "Het dashboard heeft dit zelf gekozen. Hier zie je waarom. Alleen beheerders kunnen het wijzigen.",
		found_note_read_by_hand: "Dit is wat de automatische selectie vindt. Alleen beheerders kunnen het wijzigen. Nieuwe tegels, kaarten en pagina's verschijnen niet meer vanzelf, omdat dit dashboard met de hand wordt bewerkt.",
		found_note_editing: "Dit is wat de automatische selectie vindt. Rond het bewerken van het dashboard af om het hier te corrigeren.",
		found_note_fixed: "Dit dashboard heeft geen eigen instellingen, dus hier valt niets te kiezen. De pagina toont wat de automatische selectie vindt.",
		found_note_by_hand: "Dit is wat de automatische selectie vindt. Je kunt het corrigeren, en je keuze geldt meteen voor de kaarten op je dashboard. Nieuwe tegels, kaarten en pagina's verschijnen niet meer vanzelf, omdat je het nu met de hand bewerkt.",
		found_no_tile: "Je dashboard heeft geen tegel voor deze apparaten, en geen lijst van Beveiliging of Huishouden die ze altijd toont. Wat in een kamer staat, blijft daar.",
		found_no_tile_but_header: "Je dashboard heeft geen tegel voor deze apparaten, en geen lijst van Beveiliging of Huishouden die ze altijd toont. Wat in een kamer staat, blijft daar. De koptekst meldt het als deze apparaten je nodig hebben.",
		found_no_tile_but_header_and_hints: "Je dashboard heeft geen tegel voor deze apparaten, en geen lijst van Beveiliging of Huishouden die ze altijd toont. Wat in een kamer staat, blijft daar. De koptekst en de kaart met meldingen geven het aan als deze apparaten je nodig hebben.",
		found_alone: "Eén los apparaat krijgt geen eigen onderwerp. Het blijft in zijn kamer, en op de startpagina staat wanneer het je nodig heeft.",
		found_nothing: "Er is nog niets gevonden voor de onderwerpen. Wasmachines, ramen, planten, agenda's en dergelijke verschijnen hier vanzelf.",
		found_suggested: "Misschien nuttig",
		found_suggested_note: "Het dashboard herkende dit, maar weet niet of je het wilt zien.",
		field_activity: "Activiteit",
		field_health: "Gezondheid",
		field_technology: "Techniek",
		field_development: "Ontwikkeling",
		field_energy: "Energie",
		field_media: "Media",
		field_environment: "Milieu",
		found_recognised: "Herkend, pagina volgt later",
		found_accepted: "Geaccepteerd, pagina volgt later",
		found_left_out_with_field: "Weggelaten samen met de categorie",
		found_private_device: "Een privéapparaat",
		found_no_page: "Nog zonder pagina",
		found_browser: "Een browser die het dashboard toont",
		found_browsers: {
			one: "{count} browser",
			other: "{count} browsers"
		},
		found_field_sources: {
			one: "{count} bron",
			other: "{count} bronnen"
		},
		found_field_devices: {
			one: "{count} apparaat of project",
			other: "{count} apparaten of projecten"
		},
		found_integrations: {
			one: "{count} integratie, {things}",
			other: "{count} integraties, {things}"
		},
		found_measures: "Meet {what}, past bij geen enkel onderwerp",
		class_volume_storage: "vulniveau",
		class_volume: "volume",
		class_volume_flow_rate: "debiet",
		class_water: "waterverbruik",
		class_gas: "gasverbruik",
		class_monetary: "kosten",
		class_ph: "pH-waarde",
		class_precipitation: "neerslag",
		class_pressure: "druk",
		found_where: "Waar hoort het bij?",
		leave_all_out: "Alles weglaten",
		add_source: "Toevoegen",
		found_shown: "Getoond",
		found_none: "Nog niets",
		found_unsure: "Onzeker",
		found_unsure_note: "Het dashboard herkende deze maar gedeeltelijk en gebruikt ze daarom niet in de onderwerpen. Tik op een naam om het apparaat te bekijken.",
		found_sockets: "Stopcontacten van machines",
		found_sockets_note: "Deze stopcontacten en schakelaars meten stroomverbruik, of schakelen andere die dat doen. Ze schakelen zelf een machine, of voeden er misschien een, omdat beide in dezelfde kamer zijn of een van de twee geen kamer heeft. Zonder jouw keuze hebben hun kaarten geen schakelaar, omdat één tik een programma zou kunnen afbreken. Met een schakelaar op de kaart schakelt één tik zonder te vragen.",
		found_left_out: "Weggelaten",
		found_program: "Draait een programma",
		found_cleans: "Maakt zelf schoon",
		found_mows: "Maait zelf",
		found_wears: "Heeft onderdelen om te vervangen",
		found_part: "Onderdeel om te vervangen",
		found_opens: "Kan openstaan",
		found_guards: "Bewaakt het huis",
		found_danger: "Waarschuwt voor gevaar",
		found_care: "Een plant om te verzorgen",
		found_events: "Agenda",
		found_tasks: "Takenlijst",
		found_person: "Persoon",
		found_chosen: "Door jou gekozen",
		found_read_left: "Gelezen als wat er over is",
		found_read_used: "Gelezen als wat er verbruikt is",
		found_no_switch: "Geen schakelaar op de kaart",
		found_has_switch: "Schakelaar op de kaart",
		found_ask_level: "Is dit wat er van het onderdeel over is, of wat er verbruikt is? Wat er over is, daalt met de tijd; wat er verbruikt is, stijgt.",
		found_ask_building: "Is dit een raam of deur van je huis? Het kan ook bij een apparaat horen, zoals een koelkast of een auto.",
		found_ask_program: "Is dit een huishoudelijke machine, zoals een wasmachine? Het kan ook een printer of een computer zijn.",
		found_by_user: "Door jou weggelaten",
		found_default_list: "Home Assistant maakt deze lijst zelf aan. Die verschijnt onder Vandaag zodra er een agenda of een andere lijst is.",
		found_today_gone: "Je dashboard heeft geen kaart voor vandaag meer",
		found_too_many: "Deze dienst heeft er meer dan {count}, en alleen de eerste {count} worden getoond",
		found_counting: "Weeknummers en dergelijke zijn weggelaten",
		found_only_counts: "Telt alleen dagen, zoals werkdagen, en bevat geen afspraken van jou",
		found_schedule: "Het schema van een apparaat, geen agenda van jou",
		found_mirror: "Je kunt hier taken niet toevoegen of niet verwijderen, dus waarschijnlijk herhaalt deze lijst alleen die van een andere dienst",
		found_service: "Hoort bij een dienst, niet bij een apparaat in je huis",
		found_topic_hidden: "Je hebt dit onderwerp verborgen in de code van het dashboard, onder topics: hide",
		found_no_topic: "Je wilt dit zien, maar er is nog geen onderwerp voor",
		found_presence_automatic: "Automatisch",
		found_presence_asked: "Deze helper geeft aan of er iemand thuis is. Wie wordt bedoeld? Laat hem weg als hij niemand in het bijzonder bedoelt.",
		found_presence_for: "Geeft nu aan of {name} thuis is",
		found_helpers: {
			one: "{count} helper voor aanwezigheid",
			other: "{count} helpers voor aanwezigheid"
		},
		found_checking: "De bronnen worden gecontroleerd",
		found_source: "Bron: {name}",
		found_combines: "Combineert meerdere bronnen",
		found_helper: "Een helper voor aanwezigheid",
		found_agreed: "De betrouwbare bronnen zijn het eens",
		found_steady: "Stabiel, wijzigingen in 7 dagen: {count}",
		found_used: "Gebruikt door een automatisering of een helper",
		found_disputed: "Niet zeker, de bronnen spreken elkaar tegen",
		found_person_itself: "Persoon in Home Assistant",
		found_source_unknown: "geeft nu niets aan",
		found_source_stale: "al meer dan een dag geen nieuwe locatie",
		found_source_jumpy: {
			one: "wisselt te vaak, {count} keer in 7 dagen",
			other: "wisselt te vaak, {count} keer in 7 dagen"
		},
		found_source_no_history: "minder dan twee dagen geschiedenis",
		found_now_in: "Nu te zien in",
		found_now_without_tile: "Doet nu mee, zonder eigen tegel",
		found_now_left_out: "Nu weggelaten",
		found_with_device: "Weggelaten samen met het apparaat",
		found_settled: "Opgelost door een andere keuze",
		found_not_saved: "Niet opgeslagen, zie hieronder",
		found_yaml: "Dit dashboard staat in een YAML-bestand, dat Home Assistant niet kan wijzigen. Zet dit in je bestand onder strategy:, in plaats van topics als dat er al staat.",
		found_same_kind: "{things} van hetzelfde soort",
		found_programs: {
			one: "{count} machine",
			other: "{count} machines"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robots"
		},
		found_worn: {
			one: "{count} apparaat met onderdelen om te vervangen",
			other: "{count} apparaten met onderdelen om te vervangen"
		},
		found_parts: {
			one: "{count} onderdeel om te vervangen",
			other: "{count} onderdelen om te vervangen"
		},
		found_openings: {
			one: "{count} raam, deur of slot",
			other: "{count} ramen, deuren en sloten"
		},
		found_alarms: {
			one: "{count} alarmsysteem",
			other: "{count} alarmsystemen"
		},
		found_detectors: {
			one: "{count} melder",
			other: "{count} melders"
		},
		found_plants: {
			one: "{count} plant",
			other: "{count} planten"
		},
		found_calendars: {
			one: "{count} agenda",
			other: "{count} agenda's"
		},
		found_lists: {
			one: "{count} takenlijst",
			other: "{count} takenlijsten"
		},
		found_contacts: {
			one: "{count} contactsensor",
			other: "{count} contactsensoren"
		},
		found_socket_list: {
			one: "{count} stopcontact",
			other: "{count} stopcontacten"
		},
		found_people: {
			one: "{count} persoon",
			other: "{count} personen"
		},
		found_devices: {
			one: "{count} apparaat",
			other: "{count} apparaten"
		},
		found_entities: {
			one: "{count} entiteit",
			other: "{count} entiteiten"
		},
		further_values: {
			one: "{count} andere waarde",
			other: "{count} andere waarden"
		},
		of_integrations: {
			one: "{values} van {count} integratie",
			other: "{values} van {count} integraties"
		},
		and_without_integration: {
			one: "{values} en {count} zonder integratie",
			other: "{values} en {count} zonder integratie"
		},
		without_integration: "Zonder integratie",
		found_rest_note: "Hier kunnen de onderwerpen niets mee. Verlichting, verwarming en andere apparaten uit je kamers horen erbij en blijven daar. De rest, zoals de waarden van een telefoon, tablet of auto, zegt weinig over je huis en wordt hier alleen geteld. Dat is geen fout.",
		found_link_note: "Bekijk waarom iets wordt getoond of weggelaten, en corrigeer het.",
		found_unsaved: "Sla eerst je wijzigingen op. Ze gaan verloren als je deze pagina opent.",
		room: "Kamer",
		entity: "Entiteit",
		attribute: "Attribuut",
		attribute_note: "Leeg: de status",
		room_note: "Kamers zijn de ruimtes met apparaten in Home Assistant",
		as_room: "Leeg: zoals bij de kamer",
		as_device: "Leeg: zoals bij het apparaat",
		room_color_note: "Zonder keuze: zoals bij de kamer. De stijlen Hemel, Effen en Thema tonen geen kamerkleuren.",
		wide: "Twee keer zo breed",
		subtitle: "Tweede regel",
		subtitle_note: "Leeg: wat er in de kamer gebeurt, zoals “2 lampen aan”",
		subtitle_entity: "Tweede regel uit een entiteit",
		subtitle_entity_note: "Zichtbaar zolang de tekst hierboven leeg is",
		hide_subtitle: "Tweede regel verbergen",
		value_entity: "Waarde rechtsboven",
		value_note: "Leeg: de temperatuur van de kamer",
		hide_value: "Waarde verbergen",
		buttons: "Knoppen (zonder eigen knoppen: automatische selectie)",
		hide_buttons: "Knoppen verbergen",
		buttons_take_over: "Beginnen met de automatische selectie",
		buttons_automatic: "Terug naar automatisch",
		tap: "Tikken",
		tap_room_note: "Standaard: opent de pagina van de kamer, of een pop-up met de apparaten als er geen pagina is",
		tap_button_note: "Standaard: schakelt een lamp, voert een scène, script of knop uit en opent bij al het andere de pop-up. Vasthouden opent de pop-up in browsers die dat doorgeven.",
		tap_device_note: "Standaard: opent de pop-up",
		device_name_note: "Leeg: de naam van het apparaat, zonder die van de kamer",
		robots: "Alle robots",
		robots_note: "De robots die stofzuigen, dweilen of maaien, zoals gekozen onder “Wat er gevonden is”. Als je hierboven apparaten kiest, gaat dit uit.",
		full_name: "Volledige naam tonen",
		full_name_note: "Ook met de naam van de kamer erin",
		device_color_note: "Zonder keuze: de kleur van het apparaat. De stijlen Effen en Thema houden hun eigen kleur.",
		hide_control: "Schuifregelaar en knoppen verbergen",
		hide_control_note: "De schakelaar blijft",
		areas_note: "Leeg: alle kamers",
		exclude: "Nooit tonen",
		header_room_note: "Leeg: de begroeting en de toestand van het hele huis",
		greeting_note: "Leeg: de begroeting",
		hide_date: "Datum verbergen",
		hide_chips: "Niet tonen onder de titel",
		hide_chips_note: "De andere verschijnen als ze iets te melden hebben",
		chip_people: "Wie er thuis is",
		chip_dark_mode: "Schakelaar voor licht en donker",
		chip_hints: "Meldingen (als hun kaart verder naar onderen staat)",
		chip_problems: "Problemen (zonder de kaart met meldingen)",
		chip_openings: "Open ramen en deuren",
		chip_device: "Apparaten die aandacht nodig hebben of niet bereikbaar zijn",
		chip_batteries: "Bijna lege batterijen (zonder de kaart met meldingen)",
		chip_temperature: "Temperatuur",
		chip_humidity: "Luchtvochtigheid",
		chip_presence: "Aanwezigheid",
		hints_card_note: "Deze kaart heeft geen eigen instellingen. Wat je in de instellingen van het dashboard weglaat, ontbreekt ook hier.",
		heading: "Kop",
		config_required: "ontbreekt",
		config_view: "heeft een titel nodig",
		config_view_content: "heeft kaarten (cards) of secties (sections) nodig, en een type dat daarbij past; panelen en strategieën zijn niet mogelijk",
		config_view_segment: "moet een tekst zijn van letters zonder accenten, cijfers, \"-\" en \"_\", zoals energie; getallen zijn niet mogelijk",
		config_view_reserved: "mag niet met \"room-\" beginnen en niet dat van een onderwerp zijn, zoals topic-today; deze paden horen bij de kamers en onderwerpen",
		config_view_path: "komt twee keer voor; elke pagina heeft een eigen pad nodig",
		config_style: "moet lamplight, rooms, sky, focus of theme zijn",
		config_list: "moet een lijst zijn",
		config_color: "moet eruitzien als \"90, 160, 110\"",
		config_section: "moet een naam zijn, of een sectie met een type",
		config_section_name: "moet controls, members, upkeep, history, device of een sectie met een type zijn",
		config_section_type: "heeft een onbekend type; gebruik cards, entities of text",
		config_cards: "heeft een lijst met kaarten nodig",
		config_entities: "heeft een lijst met entiteiten nodig, zoals light.kitchen",
		config_topics: "heeft items nodig zoals show, leave_out of hide",
		config_presence: "heeft items nodig zoals person.ada: binary_sensor.ada_home",
		config_fields: "heeft items nodig zoals development: show of health: leave_out",
		config_sources: "heeft items nodig zoals github: development of github: leave_out",
		config_hints: "heeft een item leave_out nodig",
		config_topic: "mag alleen today, household en security bevatten",
		config_bar: "heeft items nodig zoals hide of order",
		config_paths: "moet een lijst met paden zijn, zoals topic-today",
		config_text: "heeft een tekst nodig",
		config_flag: "moet true of false zijn",
		config_entity: "heeft een entiteit nodig, zoals light.kitchen",
		config_areas: "heeft een lijst met ruimte-ID's nodig",
		config_action: "heeft een actie nodig, zoals action: toggle",
		config_buttons: "heeft een lijst nodig van items met een entiteit",
		config_list_of: "moet een lijst zijn van:"
	};
})), 
// src/core/locales/pl.ts
si, ci = e((() => {
	si = {
		home: "Dom",
		rooms: "Pokoje",
		good_morning: "Dzień dobry",
		good_afternoon: "Witaj",
		good_evening: "Dobry wieczór",
		good_night: "Dobranoc",
		lights: "Oświetlenie",
		climate: "Klimat",
		covers: "Rolety",
		media: "Multimedia",
		devices: "Urządzenia",
		sensors: "Czujniki",
		no_robots: "Obecnie brak robotów",
		no_devices_left: "Nie ma tu już żadnego urządzenia ani robota",
		devices_missing: "Wybierz urządzenia",
		room_missing: "Wybierz pokój",
		room_unknown: "Ten pokój już nie istnieje",
		room_empty: "Ten pokój jest ukryty lub nie ma urządzeń do pokazania",
		all_good: "Wszystko w porządku",
		switch_to_dark: "Przełącz na tryb ciemny",
		switch_to_light: "Przełącz na tryb jasny",
		count_batteries_low: {
			one: "{count} słaba bateria",
			few: "{count} słabe baterie",
			many: "{count} słabych baterii",
			other: "{count} słabej baterii"
		},
		title_batteries_low: {
			one: "Słaba bateria",
			few: "Słabe baterie",
			many: "Słabe baterie",
			other: "Słabe baterie"
		},
		count_problems: {
			one: "{count} problem",
			few: "{count} problemy",
			many: "{count} problemów",
			other: "{count} problemu"
		},
		title_problems: {
			one: "Problem",
			few: "Problemy",
			many: "Problemy",
			other: "Problemy"
		},
		lights_on: {
			one: "{count} światło włączone",
			few: "{count} światła włączone",
			many: "{count} świateł włączonych",
			other: "{count} światła włączonego"
		},
		title_lights_on: {
			one: "Włączone światło",
			few: "Włączone światła",
			many: "Włączone światła",
			other: "Włączone światła"
		},
		count_open: {
			one: "{count} otwarte",
			few: "{count} otwarte",
			many: "{count} otwartych",
			other: "{count} otwartego"
		},
		title_open: "Otwarte",
		count_hints: {
			one: "{count} powiadomienie",
			few: "{count} powiadomienia",
			many: "{count} powiadomień",
			other: "{count} powiadomienia"
		},
		no_hints: "Obecnie brak powiadomień",
		count_suggestions: {
			one: "{count} sugestia",
			few: "{count} sugestie",
			many: "{count} sugestii",
			other: "{count} sugestii"
		},
		part_due: "{part}: czas na konserwację",
		show_less: "Pokaż mniej",
		active_now: "Teraz aktywne",
		nothing_active: "Nic nie jest teraz aktywne",
		all_lights_off: "Wyłącz wszystkie światła",
		devices_on: {
			one: "{count} urządzenie włączone",
			few: "{count} urządzenia włączone",
			many: "{count} urządzeń włączonych",
			other: "{count} urządzenia włączonego"
		},
		all_off: "Wszystko wyłączone",
		heating_on: "Ogrzewanie działa",
		climate_on: "Klimatyzacja działa",
		media_on: "Trwa odtwarzanie",
		brightness: "Jasność",
		color_temperature: "Temperatura barwy",
		color: "Kolor",
		color_orange: "Pomarańczowy",
		color_red: "Czerwony",
		color_purple: "Fioletowy",
		color_blue: "Niebieski",
		color_turquoise: "Turkusowy",
		color_green: "Zielony",
		history: "Historia",
		controls: "Sterowanie",
		single_lights: "Poszczególne światła",
		also_on_device: "Więcej z tego urządzenia",
		close: "Zamknij",
		back: "Wstecz",
		more: "Szczegóły w Home Assistant",
		presence_on: "Obecność",
		presence_off: "Pusto",
		unavailable: "Niedostępne",
		increase: "Cieplej",
		decrease: "Chłodniej",
		card_failed: "Nie udało się wyświetlić tej karty",
		now: "Teraz",
		now_degrees: "Teraz {value}",
		target_temperature: "Temperatura docelowa",
		heat_to: "Ogrzewaj do",
		cool_to: "Chłodź do",
		fan_speed: "Prędkość wentylatora",
		preset: "Ustawienie",
		swing: "Kierunek nawiewu",
		position: "Pozycja",
		tilt: "Pochylenie",
		open: "Otwórz",
		close_cover: "Zamknij",
		stop: "Zatrzymaj",
		play: "Odtwórz",
		pause: "Wstrzymaj",
		start: "Uruchom",
		previous: "Poprzedni",
		next: "Następny",
		volume: "Głośność",
		mute: "Wycisz",
		muted: "Wyciszono",
		louder: "Głośniej",
		quieter: "Ciszej",
		source: "Źródło",
		return_home: "Powrót do stacji dokującej",
		locate: "Zlokalizuj",
		rooms_to_clean: "Sprzątanie wybranych pokoi",
		clean_rooms: "Posprzątaj wybrane pokoje",
		rooms_not_assigned: "Aby sprzątać wybrane pokoje, przypisz pokoje odkurzacza do swoich obszarów w jego ustawieniach w Home Assistant.",
		empty_dustbin: "Opróżnij pojemnik na kurz",
		wash_mop: "Umyj mopa",
		dry_mop: "Wysusz mopa",
		clean_station: "Wyczyść stację",
		upkeep: "Konserwacja",
		part_replaced: "Zresetuj",
		part_replaced_confirm: "Dotknij ponownie",
		suction: "Moc ssania",
		battery: "Bateria",
		lock: "Zablokuj",
		unlock: "Odblokuj",
		unlock_confirm: "Dotknij ponownie, aby odblokować",
		lock_needs_code: "Ten zamek wymaga kodu. Użyj go w szczegółach w Home Assistant.",
		turn_on: "Włącz",
		turn_off: "Wyłącz",
		turn_off_confirm: "Dotknij ponownie, aby wyłączyć",
		edit_popup: "Dostosuj okienko",
		applies_to: "Dotyczy",
		only_this_device: "Tylko to urządzenie",
		all_of_kind: "Wszystkie urządzenia tego rodzaju",
		others_keep_own: "Urządzenia, które zachowują własną zawartość",
		add_text: "Tekst",
		add_entities: "Encje",
		add_cards: "Karta",
		add_another_card: "Kolejna karta",
		text: "Tekst",
		entities: "Encje",
		cards: "Karta",
		entities_by_line: "Encje, po jednej w wierszu",
		heading_optional: "Nagłówek (opcjonalnie)",
		edit: "Edytuj",
		remove: "Usuń",
		move: "Przenieś",
		show: "Pokaż",
		hide: "Ukryj",
		reset: "Przywróć domyślne",
		save: "Zapisz",
		cancel: "Anuluj",
		discard: "Odrzuć",
		keep_editing: "Edytuj dalej",
		discard_question: "Odrzucić zmiany?",
		loading: "Wczytywanie…",
		toggle_code: "Przełącz między formularzem a kodem",
		no_card_editor: "Edytor kart Home Assistant nie jest tu dostępny.",
		section_empty: "Ta sekcja jest jeszcze pusta. Uzupełnij ją lub usuń.",
		save_failed: "Nie zapisano",
		no_connection: "Brak połączenia z Home Assistant.",
		no_answer: "Home Assistant nie odpowiada. Możliwe, że zmiany mimo to zostały zapisane.",
		not_our_dashboard: "Ta strona nie jest już panelem Full House.",
		code_invalid: "Kod tej karty nie jest jeszcze poprawny. Popraw go lub usuń kartę.",
		yaml_dashboard: "Ten panel jest zapisany w pliku YAML, którego Home Assistant nie może zmienić. Zastąp okienka (popups) w swoim pliku tym kodem:",
		yaml_settings: "Ten panel jest zapisany w pliku YAML, którego Home Assistant nie może zmienić. Umieść ten kod na najwyższym poziomie pliku, w miejsce ewentualnego istniejącego bloku full_house:",
		dashboard_settings: "Ustawienia panelu",
		strategy_description: "Tworzy się sam z twoich pokoi i urządzeń.",
		card_room_name: "Full House – pokój",
		card_room_description: "Pokazuje w skrócie jeden pokój i jego najważniejsze urządzenia.",
		card_entity_name: "Full House – urządzenie",
		card_entity_description: "Pokazuje jedno urządzenie z typowym dla niego sterowaniem.",
		card_devices_name: "Full House – lista urządzeń",
		card_devices_description: "Pokazuje listę urządzeń z przełącznikami i elementami sterowania.",
		card_heading_name: "Full House – tytuł grupy",
		card_heading_description: "Pokazuje tytuł grupy kart.",
		card_header_name: "Full House – nagłówek",
		card_header_description: "Pokazuje powitanie lub pokój oraz to, co teraz ważne.",
		card_active_name: "Full House – teraz aktywne",
		card_active_description: "Pokazuje wszystko poza światłami, co teraz działa.",
		card_hints_name: "Full House – powiadomienia",
		card_hints_description: "Pokazuje, co wymaga uwagi: zagrożenia, usterki, konserwację, rośliny i słabe baterie.",
		general: "Ogólne",
		title: "Tytuł",
		name: "Nazwa",
		icon: "Ikona",
		path: "Adres",
		style: "Styl",
		style_lamplight: "Światło lamp – pokoje jaśnieją w świetle swoich lamp",
		style_rooms: "Kolory pokoi – każdy pokój ma własny",
		style_sky: "Niebo – na tle nieba o danej porze dnia",
		style_focus: "Prosty – jeden kolor dla wszystkiego, co włączone",
		style_theme: "Motyw – w kolorach twojego motywu Home Assistant",
		accent_color: "Kolor tego, co włączone",
		standard_color: "Kolor standardowy",
		theme_color: "Używaj koloru motywu zamiast kolorów lamp",
		weather: "Pogoda",
		rooms_note: "Nowe pokoje pojawiają się same. Gdy je uporządkujesz, pierwszy będzie największy.",
		rooms_note_taken_over: "Pokoje układasz samodzielnie na panelu. Nazwa, ikona i kolor dotyczą wszystkich kart.",
		no_rooms: "Nie ma jeszcze pokoi. Przypisz urządzenia do obszarów w Home Assistant.",
		room_color: "Kolor (widoczny w stylach Światło lamp i Kolory pokoi)",
		automatic_color: "Kolor automatyczny",
		sort_by_name: "Sortuj według nazwy",
		hidden_devices: "Ukryte urządzenia",
		hidden_note: "Te encje nie pojawiają się nigdzie na panelu.",
		hidden_note_taken_over: "Tych encji nie ma w licznikach, okienkach ani przyciskach automatycznych. Z list na swoich stronach usuń je samodzielnie.",
		left_out_hints: "Pominięte powiadomienia",
		left_out_hints_note: "Powiadomienia o tych encjach się nie pojawiają, na przykład o baterii, części lub roślinie. Zagrożenia pojawiają się zawsze.",
		pages_note: "Twoje własne strony. Pasek na dole też je pokazuje.",
		add_page: "Dodaj stronę",
		new_page: "Nowa strona",
		sections_note: "Ta strona składa się z sekcji. Jej zawartość zmienisz w kodzie panelu.",
		popups: "Okienka",
		popups_note: "Tutaj zmienisz tytuł i ikonę. Aby zmienić zawartość, otwórz okienko na panelu i wybierz „Dostosuj okienko”.",
		add_popup_device: "Dodaj dla urządzenia",
		add_popup_kind: "Dodaj dla wszystkich urządzeń danego rodzaju",
		reset_content: "Przywróć domyślną zawartość",
		no_form: "Formularz nie jest tu dostępny. Zmień ustawienia w kodzie panelu.",
		not_applied: "Ostatnia zmiana jeszcze nie działa: {details}",
		pages: "Strony",
		bar: "Pasek",
		bar_home: "Start",
		bar_note: "Pasek na dole przełącza między tymi stronami. „Start” jest zawsze pierwszy. Ukrytej strony brakuje tylko na pasku.",
		bar_empty: "Pasek pojawi się, gdy oprócz „Start” będzie jeszcze jakaś strona.",
		default_order: "Domyślna kolejność",
		program: "Program",
		phase: "Faza",
		resume: "Wznów",
		unloaded: "Opróżnione",
		program_running: "W toku",
		program_paused: "Wstrzymano",
		program_waiting: "Start później",
		program_finished: "Zakończono",
		program_stopped: "Zatrzymano",
		program_off: "Wyłączone",
		done_at: "gotowe o {time}",
		title_done_at: "Gotowe o",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} bez połączenia",
			few: "{count} bez połączenia",
			many: "{count} bez połączenia",
			other: "{count} bez połączenia"
		},
		title_not_reachable: "Bez połączenia",
		device_not_reachable: "Brak połączenia",
		count_need_you: {
			one: "{count} wymaga uwagi",
			few: "{count} wymagają uwagi",
			many: "{count} wymaga uwagi",
			other: "{count} wymaga uwagi"
		},
		need_you_names: {
			one: "wymaga uwagi: {names}",
			few: "wymagają uwagi: {names}",
			many: "wymagają uwagi: {names}",
			other: "wymagają uwagi: {names}"
		},
		title_needs_you: "Wymaga uwagi",
		all_done: "Wszystko zrobione",
		maintenance_due: "Czas na konserwację",
		part_left: "pozostało {amount}",
		part_used: "zużyto {amount}",
		needs_care: "Wymaga pielęgnacji",
		plant_moisture_low: "Za mała wilgotność podłoża",
		plant_moisture_high: "Za duża wilgotność podłoża",
		plant_conductivity_low: "Za mało składników odżywczych",
		plant_conductivity_high: "Za dużo składników odżywczych",
		plant_temperature_low: "Za niska temperatura",
		plant_temperature_high: "Za wysoka temperatura",
		plant_humidity_low: "Za niska wilgotność powietrza",
		plant_humidity_high: "Za wysoka wilgotność powietrza",
		plant_brightness_low: "Za mało światła",
		plant_brightness_high: "Za dużo światła",
		device_battery_low: "Słaba bateria",
		all_closed: "Wszystko zamknięte",
		count_watched: {
			one: "{count} pod nadzorem",
			few: "{count} pod nadzorem",
			many: "{count} pod nadzorem",
			other: "{count} pod nadzorem"
		},
		door_open: "Drzwi otwarte",
		window_open: "Okno otwarte",
		door_lock_silent: "Brak połączenia z zamkiem",
		door_opener_silent: "Brak połączenia z napędem",
		door_contact_silent: "Brak połączenia z czujnikiem otwarcia",
		without_area: "Pozostałe",
		no_danger: "Brak zagrożeń",
		danger_smoke: "Dym",
		danger_carbon_monoxide: "Tlenek węgla",
		danger_gas: "Gaz",
		danger_moisture: "Woda",
		danger_alarm: "Alarm",
		topic_household: "Obowiązki",
		topic_security: "Bezpieczeństwo",
		topic_home: "W domu",
		topics: "Tematy",
		people: "Osoby",
		at_home: "w domu",
		away: "poza domem",
		name_at_home: "{name} w domu",
		name_away: "{name} poza domem",
		count_at_home: {
			one: "{count} w domu",
			few: "{count} w domu",
			many: "{count} w domu",
			other: "{count} w domu"
		},
		nobody_home: "Nikogo nie ma w domu",
		count_unsure: {
			one: "{count} niepewna",
			few: "{count} niepewne",
			many: "{count} niepewnych",
			other: "{count} niepewnej"
		},
		not_sure: "Nie ma pewności",
		not_assigned: "Nieprzypisane",
		assign_devices: "Przypisz urządzenia do obszarów w Home Assistant, a staną się one pokojami.",
		devices_without_room: {
			one: "{count} urządzenie bez pokoju",
			few: "{count} urządzenia bez pokoju",
			many: "{count} urządzeń bez pokoju",
			other: "{count} urządzenia bez pokoju"
		},
		done: "Zrobione",
		reachable_again: "Połączenie przywrócone",
		detectors: "Czujki",
		all_day: "Cały dzień",
		tomorrow: "Jutro",
		in_minutes: "za {value} min",
		in_hours: "za {value} h",
		today: "Dzisiaj",
		open_tasks: {
			one: "{count} zadanie do zrobienia",
			few: "{count} zadania do zrobienia",
			many: "{count} zadań do zrobienia",
			other: "{count} zadania do zrobienia"
		},
		overdue: "Po terminie",
		no_date: "Bez terminu",
		nothing_planned: "Nic nie zaplanowano",
		no_open_tasks: "Brak zadań do zrobienia",
		calendar_unreadable: "Nie można odczytać jednego z kalendarzy",
		tasks_unreadable: "Nie można odczytać zadań",
		list_unreadable: "Nie można odczytać tej listy",
		next_days: "Najbliższe siedem dni",
		more_events: {
			one: "i jeszcze {count}",
			few: "i jeszcze {count}",
			many: "i jeszcze {count}",
			other: "i jeszcze {count}"
		},
		more_tasks: {
			one: "i jeszcze {count}",
			few: "i jeszcze {count}",
			many: "i jeszcze {count}",
			other: "i jeszcze {count}"
		},
		more_hints: {
			one: "i jeszcze {count}",
			few: "i jeszcze {count}",
			many: "i jeszcze {count}",
			other: "i jeszcze {count}"
		},
		parts_and_more: {
			one: "{first} i jeszcze {count}",
			few: "{first} i jeszcze {count}",
			many: "{first} i jeszcze {count}",
			other: "{first} i jeszcze {count}"
		},
		sources_and_more: {
			one: "{first} i jeszcze {count}",
			few: "{first} i jeszcze {count}",
			many: "{first} i jeszcze {count}",
			other: "{first} i jeszcze {count}"
		},
		more_devices: {
			one: "i jeszcze {count}",
			few: "i jeszcze {count}",
			many: "i jeszcze {count}",
			other: "i jeszcze {count}"
		},
		leave_out: "Pomiń",
		level_left: "Ile pozostało",
		level_used: "Ile zużyto",
		add_switch: "Dodaj przełącznik",
		remove_switch: "Usuń przełącznik",
		found: "Co znaleziono",
		found_note: "Panel wybrał to samodzielnie. Tutaj widzisz dlaczego i możesz to poprawić. Twój wybór zapisuje się od razu. To, co tu pominiesz, zostaje w swoim pokoju.",
		found_note_read: "Panel wybrał to samodzielnie. Tutaj widzisz dlaczego. Zmienić to mogą tylko administratorzy.",
		found_note_read_by_hand: "To wynik automatycznego wyboru. Zmienić to mogą tylko administratorzy. Nowe kafelki, karty i strony nie pojawiają się już same, ponieważ ten panel jest edytowany ręcznie.",
		found_note_editing: "To wynik automatycznego wyboru. Zakończ edycję panelu, aby móc to tutaj poprawić.",
		found_note_fixed: "Ten panel nie ma własnych ustawień, więc niczego nie można tu wybrać. Strona pokazuje wynik automatycznego wyboru.",
		found_note_by_hand: "To wynik automatycznego wyboru. Możesz to poprawić, a twój wybór od razu zadziała na kartach, które masz na panelu. Nowe kafelki, karty i strony nie pojawiają się już same, ponieważ teraz edytujesz panel ręcznie.",
		found_no_tile: "Twój panel nie ma kafelka dla tych urządzeń ani listy tematu Bezpieczeństwo lub Obowiązki, która zawsze je pokazuje. To, co ma pokój, w nim zostaje.",
		found_no_tile_but_header: "Twój panel nie ma kafelka dla tych urządzeń ani listy tematu Bezpieczeństwo lub Obowiązki, która zawsze je pokazuje. To, co ma pokój, w nim zostaje. Karta nagłówka informuje, kiedy te urządzenia wymagają uwagi.",
		found_no_tile_but_header_and_hints: "Twój panel nie ma kafelka dla tych urządzeń ani listy tematu Bezpieczeństwo lub Obowiązki, która zawsze je pokazuje. To, co ma pokój, w nim zostaje. Karta nagłówka i karta powiadomień informują, kiedy te urządzenia wymagają uwagi.",
		found_alone: "Pojedyncze urządzenie nie dostaje własnego tematu. Zostaje w swoim pokoju, a strona główna informuje, kiedy wymaga uwagi.",
		found_nothing: "Nie znaleziono jeszcze niczego do tematów. Pralki, okna, rośliny, kalendarze i podobne rzeczy pojawią się tu same.",
		found_suggested: "Może się przydać",
		found_suggested_note: "Panel to rozpoznał, ale nie wie, czy chcesz to widzieć.",
		field_activity: "Aktywność",
		field_health: "Zdrowie",
		field_technology: "Technika",
		field_development: "Programowanie",
		field_energy: "Energia",
		field_media: "Multimedia",
		field_environment: "Środowisko",
		found_recognised: "Rozpoznane, strona pojawi się później",
		found_accepted: "Zaakceptowane, strona pojawi się później",
		found_left_out_with_field: "Pominięte razem ze swoją dziedziną",
		found_private_device: "Prywatne urządzenie",
		found_no_page: "Jeszcze bez strony",
		found_browser: "Przeglądarka, która pokazuje panel",
		found_browsers: {
			one: "{count} przeglądarka",
			few: "{count} przeglądarki",
			many: "{count} przeglądarek",
			other: "{count} przeglądarki"
		},
		found_field_sources: {
			one: "{count} źródło",
			few: "{count} źródła",
			many: "{count} źródeł",
			other: "{count} źródła"
		},
		found_field_devices: {
			one: "{count} urządzenie lub projekt",
			few: "{count} urządzenia lub projekty",
			many: "{count} urządzeń lub projektów",
			other: "{count} urządzenia lub projektu"
		},
		found_integrations: {
			one: "{count} integracja, {things}",
			few: "{count} integracje, {things}",
			many: "{count} integracji, {things}",
			other: "{count} integracji, {things}"
		},
		found_measures: "Mierzy {what}, nie pasuje do żadnego tematu",
		class_volume_storage: "poziom napełnienia",
		class_volume: "objętość",
		class_volume_flow_rate: "przepływ",
		class_water: "zużycie wody",
		class_gas: "zużycie gazu",
		class_monetary: "koszty",
		class_ph: "pH",
		class_precipitation: "opady",
		class_pressure: "ciśnienie",
		found_where: "Do czego to należy?",
		leave_all_out: "Pomiń wszystkie",
		add_source: "Dodaj",
		found_shown: "Pokazywane",
		found_none: "Na razie nic",
		found_unsure: "Niepewne",
		found_unsure_note: "Panel rozpoznał to tylko częściowo, więc nie używa tego w tematach. Dotknij nazwy, aby zobaczyć urządzenie.",
		found_sockets: "Gniazdka urządzeń z programem",
		found_sockets_note: "Te gniazdka i przełączniki mierzą pobór mocy lub przełączają inne, które go mierzą. Same włączają i wyłączają urządzenie z programem albo być może je zasilają, bo oba są w tym samym pokoju lub jedno z nich nie ma pokoju. Dopóki nie zdecydujesz inaczej, ich karty nie mają przełącznika, bo jedno dotknięcie mogłoby przerwać program. Gdy karta ma przełącznik, jedno dotknięcie przełącza bez pytania.",
		found_left_out: "Pominięte",
		found_program: "Wykonuje program",
		found_cleans: "Sprząta samodzielnie",
		found_mows: "Kosi samodzielnie",
		found_wears: "Ma części do wymiany",
		found_part: "Część do wymiany",
		found_opens: "Może być otwarte",
		found_guards: "Strzeże domu",
		found_danger: "Ostrzega przed zagrożeniem",
		found_care: "Roślina do pielęgnacji",
		found_events: "Kalendarz",
		found_tasks: "Lista zadań",
		found_person: "Osoba",
		found_chosen: "Wybrane przez ciebie",
		found_read_left: "Odczytywane jako to, co pozostało",
		found_read_used: "Odczytywane jako to, co zużyto",
		found_no_switch: "Bez przełącznika na karcie",
		found_has_switch: "Przełącznik na karcie",
		found_ask_level: "Czy ta wartość mówi, ile części pozostało, czy ile się zużyło? To, co pozostało, z czasem maleje, a to, co zużyte, rośnie.",
		found_ask_building: "Czy to okno lub drzwi twojego domu? Mogą też należeć do urządzenia, na przykład lodówki, albo do samochodu.",
		found_ask_program: "Czy to urządzenie domowe z programem, na przykład pralka? Może to być też drukarka lub komputer.",
		found_by_user: "Pominięte przez ciebie",
		found_default_list: "Home Assistant sam tworzy tę listę. Pojawi się w temacie Dzisiaj, gdy tylko będzie kalendarz lub inna lista.",
		found_today_gone: "Twój panel nie ma już karty na dzisiaj",
		found_too_many: "Ta usługa ma ich więcej niż {count}, a pokazywanych jest tylko pierwszych {count}",
		found_counting: "Numery tygodni i podobne wpisy są pomijane",
		found_only_counts: "Tylko liczy dni, na przykład robocze, i nie zawiera twoich wydarzeń",
		found_schedule: "Harmonogram urządzenia, a nie twój kalendarz",
		found_mirror: "Nie można tu zarówno dodawać, jak i usuwać zadań, więc to prawdopodobnie tylko kopia zadań z innej usługi",
		found_service: "Należy do usługi, a nie do urządzenia w twoim domu",
		found_topic_hidden: "Ten temat jest ukryty w kodzie panelu, w topics: hide",
		found_no_topic: "Chcesz to widzieć, ale nie ma jeszcze na to tematu",
		found_presence_automatic: "Automatycznie",
		found_presence_asked: "Ten pomocnik informuje, czy ktoś jest w domu. Kogo dotyczy? Pomiń go, jeśli nie dotyczy nikogo konkretnego.",
		found_presence_for: "Teraz informuje, czy {name} jest w domu",
		found_helpers: {
			one: "{count} pomocnik obecności",
			few: "{count} pomocniki obecności",
			many: "{count} pomocników obecności",
			other: "{count} pomocnika obecności"
		},
		found_checking: "Trwa sprawdzanie źródeł",
		found_source: "Źródło: {name}",
		found_combines: "Łączy kilka źródeł",
		found_helper: "Pomocnik obecności",
		found_agreed: "Wiarygodne źródła są zgodne",
		found_steady: "Stabilne, zmiany w ciągu 7 dni: {count}",
		found_used: "Używane przez automatyzację lub pomocnika",
		found_disputed: "Nie ma pewności, źródła są sprzeczne",
		found_person_itself: "Osoba w Home Assistant",
		found_source_unknown: "teraz nic nie podaje",
		found_source_stale: "od ponad doby brak nowej lokalizacji",
		found_source_jumpy: {
			one: "zmienia się zbyt często, {count} raz w ciągu 7 dni",
			few: "zmienia się zbyt często, {count} razy w ciągu 7 dni",
			many: "zmienia się zbyt często, {count} razy w ciągu 7 dni",
			other: "zmienia się zbyt często, {count} raza w ciągu 7 dni"
		},
		found_source_no_history: "mniej niż dwa dni historii",
		found_now_in: "Teraz pokazywane w",
		found_now_without_tile: "Teraz uwzględnione, bez własnego kafelka",
		found_now_left_out: "Teraz pominięte",
		found_with_device: "Pominięte razem z urządzeniem",
		found_settled: "Rozstrzygnięte przez inny wybór",
		found_not_saved: "Nie zapisano, zobacz poniżej",
		found_yaml: "Ten panel jest zapisany w pliku YAML, którego Home Assistant nie może zmienić. Umieść ten kod w swoim pliku pod strategy:, w miejsce topics, jeśli już tam jest.",
		found_same_kind: "{things} tego samego rodzaju",
		found_programs: {
			one: "{count} urządzenie z programem",
			few: "{count} urządzenia z programem",
			many: "{count} urządzeń z programem",
			other: "{count} urządzenia z programem"
		},
		found_cleaners: {
			one: "{count} robot",
			few: "{count} roboty",
			many: "{count} robotów",
			other: "{count} robota"
		},
		found_worn: {
			one: "{count} urządzenie z częściami do wymiany",
			few: "{count} urządzenia z częściami do wymiany",
			many: "{count} urządzeń z częściami do wymiany",
			other: "{count} urządzenia z częściami do wymiany"
		},
		found_parts: {
			one: "{count} część do wymiany",
			few: "{count} części do wymiany",
			many: "{count} części do wymiany",
			other: "{count} części do wymiany"
		},
		found_openings: {
			one: "{count} okno, drzwi lub zamek",
			few: "{count} okna, drzwi i zamki",
			many: "{count} okien, drzwi i zamków",
			other: "{count} okna, drzwi i zamka"
		},
		found_alarms: {
			one: "{count} system alarmowy",
			few: "{count} systemy alarmowe",
			many: "{count} systemów alarmowych",
			other: "{count} systemu alarmowego"
		},
		found_detectors: {
			one: "{count} czujka",
			few: "{count} czujki",
			many: "{count} czujek",
			other: "{count} czujki"
		},
		found_plants: {
			one: "{count} roślina",
			few: "{count} rośliny",
			many: "{count} roślin",
			other: "{count} rośliny"
		},
		found_calendars: {
			one: "{count} kalendarz",
			few: "{count} kalendarze",
			many: "{count} kalendarzy",
			other: "{count} kalendarza"
		},
		found_lists: {
			one: "{count} lista zadań",
			few: "{count} listy zadań",
			many: "{count} list zadań",
			other: "{count} listy zadań"
		},
		found_contacts: {
			one: "{count} czujnik otwarcia",
			few: "{count} czujniki otwarcia",
			many: "{count} czujników otwarcia",
			other: "{count} czujnika otwarcia"
		},
		found_socket_list: {
			one: "{count} gniazdko",
			few: "{count} gniazdka",
			many: "{count} gniazdek",
			other: "{count} gniazdka"
		},
		found_people: {
			one: "{count} osoba",
			few: "{count} osoby",
			many: "{count} osób",
			other: "{count} osoby"
		},
		found_devices: {
			one: "{count} urządzenie",
			few: "{count} urządzenia",
			many: "{count} urządzeń",
			other: "{count} urządzenia"
		},
		found_entities: {
			one: "{count} encja",
			few: "{count} encje",
			many: "{count} encji",
			other: "{count} encji"
		},
		further_values: {
			one: "{count} dodatkowa wartość",
			few: "{count} dodatkowe wartości",
			many: "{count} dodatkowych wartości",
			other: "{count} dodatkowej wartości"
		},
		of_integrations: {
			one: "{values} z {count} integracji",
			few: "{values} z {count} integracji",
			many: "{values} z {count} integracji",
			other: "{values} z {count} integracji"
		},
		and_without_integration: {
			one: "{values} i {count} bez integracji",
			few: "{values} i {count} bez integracji",
			many: "{values} i {count} bez integracji",
			other: "{values} i {count} bez integracji"
		},
		without_integration: "Bez integracji",
		found_rest_note: "Tematy nie mają dla nich zastosowania. Są wśród nich światła, ogrzewanie i inne urządzenia z twoich pokoi, które tam pozostają. Reszta, na przykład wartości z telefonu, tabletu lub samochodu, niewiele mówi o twoim domu i jest tu tylko liczona. To nie jest błąd.",
		found_link_note: "Zobacz, dlaczego coś jest pokazywane lub pomijane, i popraw to.",
		found_unsaved: "Najpierw zapisz zmiany. Przepadną, gdy otworzysz tę stronę.",
		room: "Pokój",
		entity: "Encja",
		attribute: "Atrybut",
		attribute_note: "Puste: stan",
		room_note: "Pokoje to obszary z urządzeniami w Home Assistant",
		as_room: "Puste: jak w pokoju",
		as_device: "Puste: jak w urządzeniu",
		room_color_note: "Bez wyboru: jak w pokoju. Style Niebo, Prosty i Motyw nie pokazują kolorów pokoi.",
		wide: "Dwa razy szersza",
		subtitle: "Drugi wiersz",
		subtitle_note: "Puste: co dzieje się w pokoju, na przykład „2 światła włączone”",
		subtitle_entity: "Drugi wiersz z encji",
		subtitle_entity_note: "Widoczny, gdy powyższy tekst jest pusty",
		hide_subtitle: "Ukryj drugi wiersz",
		value_entity: "Wartość w prawym górnym rogu",
		value_note: "Puste: temperatura w pokoju",
		hide_value: "Ukryj wartość",
		buttons: "Przyciski (gdy brak: wybór automatyczny)",
		hide_buttons: "Ukryj przyciski",
		buttons_take_over: "Zacznij od wyboru automatycznego",
		buttons_automatic: "Wróć do automatycznego",
		tap: "Dotknięcie",
		tap_room_note: "Domyślnie: otwiera stronę pokoju, a gdy jej nie ma – okienko z jego urządzeniami",
		tap_button_note: "Domyślnie: przełącza światło, uruchamia scenę lub skrypt, naciska przycisk, a dla wszystkiego innego otwiera okienko. Przytrzymanie otwiera okienko w przeglądarkach, które je zgłaszają.",
		tap_device_note: "Domyślnie: otwiera okienko",
		device_name_note: "Puste: nazwa urządzenia bez nazwy pokoju",
		robots: "Wszystkie roboty",
		robots_note: "Roboty, które odkurzają, mopują lub koszą, zgodnie z wyborem w „Co znaleziono”. Wybranie urządzeń powyżej wyłącza tę opcję.",
		full_name: "Pokaż pełną nazwę",
		full_name_note: "Także z nazwą pokoju",
		device_color_note: "Bez wyboru: kolor urządzenia. Style Prosty i Motyw zachowują własny kolor.",
		hide_control: "Ukryj suwak i przyciski",
		hide_control_note: "Przełącznik zostaje",
		areas_note: "Puste: wszystkie pokoje",
		exclude: "Nigdy nie pokazuj",
		header_room_note: "Puste: powitanie i stan całego domu",
		greeting_note: "Puste: powitanie",
		hide_date: "Ukryj datę",
		hide_chips: "Ukryj pod tytułem",
		hide_chips_note: "Pozostałe pojawiają się, gdy mają coś do przekazania",
		chip_people: "Kto jest w domu",
		chip_dark_mode: "Przełącznik trybu jasnego i ciemnego",
		chip_hints: "Powiadomienia (gdy ich karta jest niżej)",
		chip_problems: "Problemy (bez karty powiadomień)",
		chip_openings: "Otwarte okna i drzwi",
		chip_device: "Urządzenia, które wymagają uwagi lub nie mają połączenia",
		chip_batteries: "Słabe baterie (bez karty powiadomień)",
		chip_temperature: "Temperatura",
		chip_humidity: "Wilgotność",
		chip_presence: "Obecność",
		hints_card_note: "Ta karta nie ma własnych ustawień. Tego, co pominiesz w ustawieniach panelu, nie ma też tutaj.",
		heading: "Nagłówek",
		config_required: "jest polem wymaganym",
		config_view: "wymaga tytułu",
		config_view_content: "wymaga kart (cards) albo sekcji (sections) oraz pasującego typu; panele i strategie nie są możliwe",
		config_view_segment: "musi być tekstem z liter (bez polskich znaków), cyfr, \"-\" i \"_\", na przykład energia; liczby nie są możliwe",
		config_view_reserved: "nie może zaczynać się od \"room-\" ani być ścieżką tematu, taką jak topic-today; te ścieżki należą do pokoi i tematów",
		config_view_path: "powtarza się; każda strona musi mieć własną ścieżkę",
		config_style: "musi mieć wartość lamplight, rooms, sky, focus lub theme",
		config_list: "musi być listą",
		config_color: "musi mieć postać \"90, 160, 110\"",
		config_section: "musi być nazwą lub sekcją z typem",
		config_section_name: "musi mieć wartość controls, members, upkeep, history lub device albo być sekcją z typem",
		config_section_type: "ma nieznany typ; użyj cards, entities lub text",
		config_cards: "wymaga listy kart",
		config_entities: "wymaga listy encji, takich jak light.kitchen",
		config_topics: "wymaga wpisów takich jak show, leave_out lub hide",
		config_presence: "wymaga wpisów takich jak person.ada: binary_sensor.ada_home",
		config_fields: "wymaga wpisów takich jak development: show lub health: leave_out",
		config_sources: "wymaga wpisów takich jak github: development lub github: leave_out",
		config_hints: "wymaga wpisu leave_out",
		config_topic: "może zawierać tylko today, household i security",
		config_bar: "wymaga wpisów takich jak hide lub order",
		config_paths: "musi być listą ścieżek takich jak topic-today",
		config_text: "wymaga tekstu",
		config_flag: "musi mieć wartość true lub false",
		config_entity: "wymaga encji, takiej jak light.kitchen",
		config_areas: "wymaga listy identyfikatorów obszarów",
		config_action: "wymaga akcji, takiej jak action: toggle",
		config_buttons: "wymaga listy wpisów z encją",
		config_list_of: "musi być listą złożoną z:"
	};
})), 
// src/core/locales/pt.ts
li, ui = e((() => {
	li = {
		home: "Início",
		rooms: "Divisões",
		good_morning: "Bom dia",
		good_afternoon: "Olá",
		good_evening: "Boa noite",
		good_night: "Boa noite",
		lights: "Luzes",
		climate: "Climatização",
		covers: "Estores e cortinas",
		media: "Multimédia",
		devices: "Dispositivos",
		sensors: "Sensores",
		no_robots: "Nenhum robô de momento",
		no_devices_left: "Já não há aqui nenhum aparelho nem robô",
		devices_missing: "Escolha dispositivos",
		room_missing: "Escolha uma divisão",
		room_unknown: "Esta divisão já não existe",
		room_empty: "Esta divisão está oculta ou não tem dispositivos para mostrar",
		all_good: "Está tudo bem",
		switch_to_dark: "Mudar para o modo escuro",
		switch_to_light: "Mudar para o modo claro",
		count_batteries_low: {
			one: "{count} bateria fraca",
			other: "{count} baterias fracas"
		},
		title_batteries_low: {
			one: "Bateria fraca",
			other: "Baterias fracas"
		},
		count_problems: {
			one: "{count} problema",
			other: "{count} problemas"
		},
		title_problems: {
			one: "Problema",
			other: "Problemas"
		},
		lights_on: {
			one: "{count} luz acesa",
			other: "{count} luzes acesas"
		},
		title_lights_on: {
			one: "Luz acesa",
			other: "Luzes acesas"
		},
		count_open: {
			one: "{count} aberta",
			other: "{count} abertas"
		},
		title_open: "Aberto",
		count_hints: {
			one: "{count} aviso",
			other: "{count} avisos"
		},
		no_hints: "Sem avisos de momento",
		count_suggestions: {
			one: "{count} sugestão",
			other: "{count} sugestões"
		},
		part_due: "{part}: manutenção necessária",
		show_less: "Mostrar menos",
		active_now: "A funcionar agora",
		nothing_active: "Nada está a funcionar neste momento",
		all_lights_off: "Apagar todas as luzes",
		devices_on: {
			one: "{count} dispositivo ligado",
			other: "{count} dispositivos ligados"
		},
		all_off: "Tudo desligado",
		heating_on: "Aquecimento ligado",
		climate_on: "Climatização ligada",
		media_on: "Multimédia ligada",
		brightness: "Brilho",
		color_temperature: "Temperatura de cor",
		color: "Cor",
		color_orange: "Laranja",
		color_red: "Vermelho",
		color_purple: "Roxo",
		color_blue: "Azul",
		color_turquoise: "Turquesa",
		color_green: "Verde",
		history: "Histórico",
		controls: "Controlos",
		single_lights: "Luzes individuais",
		also_on_device: "Mais deste dispositivo",
		close: "Fechar",
		back: "Voltar",
		more: "Detalhes do Home Assistant",
		presence_on: "Presença",
		presence_off: "Sem presença",
		unavailable: "Indisponível",
		increase: "Mais quente",
		decrease: "Mais fresco",
		card_failed: "Não foi possível mostrar este cartão",
		now: "Agora",
		now_degrees: "Agora {value}",
		target_temperature: "Temperatura pretendida",
		heat_to: "Aquecer até",
		cool_to: "Arrefecer até",
		fan_speed: "Velocidade da ventoinha",
		preset: "Predefinição",
		swing: "Direção do ar",
		position: "Posição",
		tilt: "Inclinação",
		open: "Abrir",
		close_cover: "Fechar",
		stop: "Parar",
		play: "Reproduzir",
		pause: "Pausar",
		start: "Iniciar",
		previous: "Anterior",
		next: "Seguinte",
		volume: "Volume",
		mute: "Silenciar",
		muted: "Sem som",
		louder: "Aumentar o volume",
		quieter: "Diminuir o volume",
		source: "Fonte",
		return_home: "Voltar à base",
		locate: "Localizar",
		rooms_to_clean: "Limpar só algumas divisões",
		clean_rooms: "Limpar as divisões selecionadas",
		rooms_not_assigned: "Para limpar só algumas divisões, associe as divisões do aspirador às suas áreas nas definições do aspirador no Home Assistant.",
		empty_dustbin: "Esvaziar o depósito do pó",
		wash_mop: "Lavar a mopa",
		dry_mop: "Secar a mopa",
		clean_station: "Limpar a estação",
		upkeep: "Manutenção",
		part_replaced: "Repor",
		part_replaced_confirm: "Toque novamente",
		suction: "Potência de aspiração",
		battery: "Bateria",
		lock: "Bloquear",
		unlock: "Desbloquear",
		unlock_confirm: "Toque novamente para desbloquear",
		lock_needs_code: "Esta fechadura precisa de um código. Abra os detalhes do Home Assistant para a utilizar.",
		turn_on: "Ligar",
		turn_off: "Desligar",
		turn_off_confirm: "Toque novamente para desligar",
		edit_popup: "Personalizar pop-up",
		applies_to: "Aplica-se a",
		only_this_device: "Apenas este dispositivo",
		all_of_kind: "Todos os dispositivos deste tipo",
		others_keep_own: "Dispositivos que mantêm o seu próprio conteúdo",
		add_text: "Texto",
		add_entities: "Entidades",
		add_cards: "Cartão",
		add_another_card: "Outro cartão",
		text: "Texto",
		entities: "Entidades",
		cards: "Cartão",
		entities_by_line: "Entidades, uma por linha",
		heading_optional: "Título (opcional)",
		edit: "Editar",
		remove: "Remover",
		move: "Mover",
		show: "Mostrar",
		hide: "Ocultar",
		reset: "Repor predefinições",
		save: "Guardar",
		cancel: "Cancelar",
		discard: "Descartar",
		keep_editing: "Continuar a editar",
		discard_question: "Descartar as alterações?",
		loading: "A carregar…",
		toggle_code: "Alternar entre formulário e código",
		no_card_editor: "O editor de cartões do Home Assistant não está disponível aqui.",
		section_empty: "Esta secção ainda está vazia. Preencha-a ou remova-a.",
		save_failed: "Não guardado",
		no_connection: "Não é possível contactar o Home Assistant.",
		no_answer: "O Home Assistant não responde. Mesmo assim, as alterações podem ter sido guardadas.",
		not_our_dashboard: "Esta página já não é um painel Full House.",
		code_invalid: "O código deste cartão ainda não é válido. Corrija-o ou remova o cartão.",
		yaml_dashboard: "Este painel está num ficheiro YAML, que o Home Assistant não pode alterar. Substitua os pop-ups no seu ficheiro por isto:",
		yaml_settings: "Este painel está num ficheiro YAML, que o Home Assistant não pode alterar. Coloque isto no nível superior do seu ficheiro, em vez do bloco full_house: caso já exista:",
		dashboard_settings: "Definições do painel",
		strategy_description: "Constrói-se sozinho a partir das suas divisões e dos seus dispositivos.",
		card_room_name: "Full House – Divisão",
		card_room_description: "Mostra uma divisão num relance, com os seus dispositivos mais importantes.",
		card_entity_name: "Full House – Dispositivo",
		card_entity_description: "Mostra um dispositivo com o seu controlo habitual.",
		card_devices_name: "Full House – Lista de dispositivos",
		card_devices_description: "Mostra uma lista de dispositivos com os respetivos interruptores e controlos.",
		card_heading_name: "Full House – Título",
		card_heading_description: "Mostra o título de um grupo de cartões.",
		card_header_name: "Full House – Cabeçalho",
		card_header_description: "Mostra uma saudação ou uma divisão com o que é importante neste momento.",
		card_active_name: "Full House – A funcionar agora",
		card_active_description: "Mostra tudo o que está a funcionar neste momento, exceto as luzes.",
		card_hints_name: "Full House – Avisos",
		card_hints_description: "Mostra o que precisa de si: perigos, avarias, manutenção, plantas e baterias fracas.",
		general: "Geral",
		title: "Título",
		name: "Nome",
		icon: "Ícone",
		path: "Endereço",
		style: "Estilo",
		style_lamplight: "Luz dos candeeiros – as divisões brilham à luz dos seus candeeiros",
		style_rooms: "Cores das divisões – cada divisão tem a sua",
		style_sky: "Céu – com o céu de cada hora como fundo",
		style_focus: "Liso – uma só cor para o que está ligado",
		style_theme: "Tema – nas cores do seu tema do Home Assistant",
		accent_color: "Cor do que está ligado",
		standard_color: "Cor padrão",
		theme_color: "Utilizar a cor do tema em vez das cores dos candeeiros",
		weather: "Meteorologia",
		rooms_note: "As novas divisões aparecem sozinhas. Depois de as ordenar, a primeira é a maior.",
		rooms_note_taken_over: "A organização das divisões no painel fica a seu cargo. O nome, o ícone e a cor aplicam-se a todos os cartões.",
		no_rooms: "Ainda não há divisões. Atribua os seus dispositivos a áreas no Home Assistant.",
		room_color: "Cor (visível em Luz dos candeeiros e Cores das divisões)",
		automatic_color: "Cor automática",
		sort_by_name: "Ordenar por nome",
		hidden_devices: "Dispositivos ocultos",
		hidden_note: "Estas entidades não aparecem em nenhuma parte do painel.",
		hidden_note_taken_over: "Estas entidades não entram nas contagens, nos pop-ups nem nos botões automáticos. Das listas nas suas páginas, terá de as remover manualmente.",
		left_out_hints: "Avisos excluídos",
		left_out_hints_note: "Os avisos sobre estas entidades não aparecem, por exemplo os de uma bateria, de uma peça ou de uma planta. Os perigos aparecem sempre.",
		pages_note: "As suas próprias páginas. A barra inferior também as mostra.",
		add_page: "Adicionar página",
		new_page: "Nova página",
		sections_note: "Esta página é composta por secções. Altere o conteúdo no código do painel.",
		popups: "Pop-ups",
		popups_note: "Altere aqui o título e o ícone. Para alterar o conteúdo, abra o pop-up no painel e escolha «Personalizar pop-up».",
		add_popup_device: "Adicionar para um dispositivo",
		add_popup_kind: "Adicionar para todos os dispositivos de um tipo",
		reset_content: "Repor o conteúdo predefinido",
		no_form: "O formulário não está disponível aqui. Altere as definições no código do painel.",
		not_applied: "A última alteração ainda não está em vigor: {details}",
		pages: "Páginas",
		bar: "Barra",
		bar_home: "Início",
		bar_note: "A barra inferior permite alternar entre estas páginas. «Início» está sempre em primeiro lugar. Uma página oculta só falta na barra.",
		bar_empty: "A barra aparece assim que existir outra página além de «Início».",
		default_order: "Ordem predefinida",
		program: "Programa",
		phase: "Fase",
		resume: "Retomar",
		unloaded: "Já esvaziado",
		program_running: "Em curso",
		program_paused: "Em pausa",
		program_waiting: "Começa depois",
		program_finished: "Terminado",
		program_stopped: "Interrompido",
		program_off: "Desligado",
		done_at: "fim: {time}",
		title_done_at: "Fim",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} sem ligação",
			other: "{count} sem ligação"
		},
		title_not_reachable: "Sem ligação",
		device_not_reachable: "Sem ligação",
		count_need_you: {
			one: "{count} precisa de si",
			other: "{count} precisam de si"
		},
		need_you_names: {
			one: "precisa de si: {names}",
			other: "precisam de si: {names}"
		},
		title_needs_you: "À sua espera",
		all_done: "Está tudo feito",
		maintenance_due: "Manutenção necessária",
		part_left: "{amount} restante",
		part_used: "{amount} de utilização",
		needs_care: "Precisa de cuidados",
		plant_moisture_low: "Terra demasiado seca",
		plant_moisture_high: "Terra demasiado húmida",
		plant_conductivity_low: "Faltam nutrientes",
		plant_conductivity_high: "Nutrientes a mais",
		plant_temperature_low: "Temperatura demasiado baixa",
		plant_temperature_high: "Temperatura demasiado alta",
		plant_humidity_low: "Ar demasiado seco",
		plant_humidity_high: "Ar demasiado húmido",
		plant_brightness_low: "Pouca luz",
		plant_brightness_high: "Luz a mais",
		device_battery_low: "Bateria fraca",
		all_closed: "Tudo fechado",
		count_watched: {
			one: "{count} sob vigilância",
			other: "{count} sob vigilância"
		},
		door_open: "Porta aberta",
		window_open: "Janela aberta",
		door_lock_silent: "Fechadura sem ligação",
		door_opener_silent: "Motor sem ligação",
		door_contact_silent: "Contacto sem ligação",
		without_area: "Outros",
		no_danger: "Sem perigo",
		danger_smoke: "Fumo",
		danger_carbon_monoxide: "Monóxido de carbono",
		danger_gas: "Gás",
		danger_moisture: "Água",
		danger_alarm: "Alarme",
		topic_household: "Lida da casa",
		topic_security: "Segurança",
		topic_home: "Em casa",
		topics: "Categorias",
		people: "Pessoas",
		at_home: "em casa",
		away: "fora de casa",
		name_at_home: "{name} está em casa",
		name_away: "{name} está fora de casa",
		count_at_home: {
			one: "{count} em casa",
			other: "{count} em casa"
		},
		nobody_home: "Ninguém em casa",
		count_unsure: {
			one: "{count} por confirmar",
			other: "{count} por confirmar"
		},
		not_sure: "Não é certo",
		not_assigned: "Por atribuir",
		assign_devices: "Atribua os seus dispositivos a áreas no Home Assistant para que estas apareçam aqui como divisões.",
		devices_without_room: {
			one: "{count} dispositivo sem divisão",
			other: "{count} dispositivos sem divisão"
		},
		done: "Feito",
		reachable_again: "Ligação restabelecida",
		detectors: "Detetores",
		all_day: "Todo o dia",
		tomorrow: "Amanhã",
		in_minutes: "daqui a {value} min",
		in_hours: "daqui a {value} h",
		today: "Hoje",
		open_tasks: {
			one: "{count} tarefa por fazer",
			other: "{count} tarefas por fazer"
		},
		overdue: "Em atraso",
		no_date: "Sem data",
		nothing_planned: "Nada planeado",
		no_open_tasks: "Nenhuma tarefa por fazer",
		calendar_unreadable: "Não é possível ler um dos calendários",
		tasks_unreadable: "Não é possível ler as tarefas",
		list_unreadable: "Não é possível ler esta lista",
		next_days: "Próximos sete dias",
		more_events: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		more_tasks: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		more_hints: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		parts_and_more: {
			one: "{first} e mais {count}",
			other: "{first} e mais {count}"
		},
		sources_and_more: {
			one: "{first} e mais {count}",
			other: "{first} e mais {count}"
		},
		more_devices: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		leave_out: "Excluir",
		level_left: "O que resta",
		level_used: "O que já foi gasto",
		add_switch: "Adicionar um interruptor",
		remove_switch: "Remover o interruptor",
		found: "O que foi encontrado",
		found_note: "O painel fez esta escolha sozinho. Aqui vê porquê e pode corrigi-la. A sua escolha é guardada de imediato. O que excluir aqui permanece na respetiva divisão.",
		found_note_read: "O painel fez esta escolha sozinho. Aqui vê porquê. Só os administradores a podem alterar.",
		found_note_read_by_hand: "Isto é o que a seleção automática encontra. Só os administradores o podem alterar. Os novos mosaicos, cartões e páginas já não aparecem sozinhos, porque este painel é editado à mão.",
		found_note_editing: "Isto é o que a seleção automática encontra. Termine a edição do painel para o corrigir aqui.",
		found_note_fixed: "Este painel não tem definições próprias, por isso não há nada para escolher aqui. A página mostra o que a seleção automática encontra.",
		found_note_by_hand: "Isto é o que a seleção automática encontra. Pode corrigi-lo, e a sua escolha aplica-se de imediato aos cartões que estão no seu painel. Os novos mosaicos, cartões e páginas já não aparecem sozinhos, porque agora o painel é editado à mão.",
		found_no_tile: "O seu painel não tem um mosaico para estes dispositivos, nem uma lista de Segurança ou Lida da casa que os mostre sempre. O que tem divisão permanece nela.",
		found_no_tile_but_header: "O seu painel não tem um mosaico para estes dispositivos, nem uma lista de Segurança ou Lida da casa que os mostre sempre. O que tem divisão permanece nela. O cartão de cabeçalho avisa quando estes dispositivos precisam de si.",
		found_no_tile_but_header_and_hints: "O seu painel não tem um mosaico para estes dispositivos, nem uma lista de Segurança ou Lida da casa que os mostre sempre. O que tem divisão permanece nela. O cartão de cabeçalho e o cartão dos avisos indicam quando estes dispositivos precisam de si.",
		found_alone: "Um dispositivo isolado não tem uma categoria própria. Permanece na respetiva divisão, e a página inicial avisa quando precisa de si.",
		found_nothing: "Ainda não foi encontrado nada para as categorias. Máquinas de lavar, janelas, plantas, calendários e afins aparecem aqui sozinhos.",
		found_suggested: "Pode ser útil",
		found_suggested_note: "O painel reconheceu estes elementos, mas não sabe se os quer ver.",
		field_activity: "Atividade",
		field_health: "Saúde",
		field_technology: "Tecnologia",
		field_development: "Desenvolvimento",
		field_energy: "Energia",
		field_media: "Multimédia",
		field_environment: "Ambiente",
		found_recognised: "Reconhecido, a página virá mais tarde",
		found_accepted: "Aceite, a página virá mais tarde",
		found_left_out_with_field: "Excluído juntamente com o seu tema",
		found_private_device: "Um dispositivo privado",
		found_no_page: "Ainda sem página",
		found_browser: "Um navegador que mostra o painel",
		found_browsers: {
			one: "{count} navegador",
			other: "{count} navegadores"
		},
		found_field_sources: {
			one: "{count} fonte",
			other: "{count} fontes"
		},
		found_field_devices: {
			one: "{count} dispositivo ou projeto",
			other: "{count} dispositivos ou projetos"
		},
		found_integrations: {
			one: "{count} integração, {things}",
			other: "{count} integrações, {things}"
		},
		found_measures: "Mede {what}, não se enquadra em nenhuma categoria",
		class_volume_storage: "o nível de enchimento",
		class_volume: "o volume",
		class_volume_flow_rate: "o caudal",
		class_water: "o consumo de água",
		class_gas: "o consumo de gás",
		class_monetary: "os custos",
		class_ph: "o pH",
		class_precipitation: "a precipitação",
		class_pressure: "a pressão",
		found_where: "A que tema pertence?",
		leave_all_out: "Excluir tudo",
		add_source: "Adicionar",
		found_shown: "Visíveis",
		found_none: "Nada até agora",
		found_unsure: "Por confirmar",
		found_unsure_note: "O painel só reconheceu estes elementos em parte, por isso não os utiliza nas categorias. Toque num nome para ver o dispositivo.",
		found_sockets: "Tomadas de máquinas",
		found_sockets_note: "Estas tomadas e interruptores medem o consumo ou controlam outros que o fazem. Ligam e desligam eles próprios uma máquina ou talvez alimentem uma, porque ambos estão na mesma divisão ou um deles não tem divisão. Se não escolher nada, os respetivos cartões não têm interruptor, porque um toque poderia parar um programa. Com um interruptor no cartão, basta um toque, sem confirmação.",
		found_left_out: "Excluídos",
		found_program: "Executa um programa",
		found_cleans: "Limpa sozinho",
		found_mows: "Corta a relva sozinho",
		found_wears: "Tem peças para substituir",
		found_part: "Peça para substituir",
		found_opens: "Abre e fecha",
		found_guards: "Protege a casa",
		found_danger: "Avisa em caso de perigo",
		found_care: "Planta para cuidar",
		found_events: "Calendário",
		found_tasks: "Lista de tarefas",
		found_person: "Pessoa",
		found_chosen: "Escolhido por si",
		found_read_left: "Interpretado como o que resta",
		found_read_used: "Interpretado como o que já foi gasto",
		found_no_switch: "Sem interruptor no cartão",
		found_has_switch: "Com interruptor no cartão",
		found_ask_level: "Isto é o que resta da peça ou o que já foi gasto? O que resta diminui com o tempo, o que já foi gasto aumenta.",
		found_ask_building: "Isto é uma janela ou porta da sua casa? Também pode pertencer a um aparelho, como um frigorífico, ou a um carro.",
		found_ask_program: "Isto é uma máquina da sua casa, como uma máquina de lavar? Também pode ser uma impressora ou um computador.",
		found_by_user: "Excluído por si",
		found_default_list: "O Home Assistant cria esta lista sozinho. Aparece em Hoje assim que houver um calendário ou outra lista.",
		found_today_gone: "O seu painel já não tem nenhum cartão para hoje",
		found_too_many: "Este serviço tem mais de {count} elementos deste tipo e só são mostrados os primeiros {count}",
		found_counting: "Os números das semanas e afins ficam excluídos",
		found_only_counts: "Só conta dias, como os dias úteis, e não contém eventos seus",
		found_schedule: "O horário de um dispositivo, não um calendário seu",
		found_mirror: "Aqui não é possível adicionar e também eliminar tarefas, por isso a lista provavelmente só repete as de outro serviço",
		found_service: "Pertence a um serviço, não a um dispositivo da sua casa",
		found_topic_hidden: "Ocultou esta categoria no código do painel, em topics: hide",
		found_no_topic: "Quer ver isto, mas ainda não há uma categoria adequada",
		found_presence_automatic: "Automático",
		found_presence_asked: "Este auxiliar indica se alguém está em casa. A quem se refere? Exclua-o se não se referir a ninguém em particular.",
		found_presence_for: "Agora indica se {name} está em casa",
		found_helpers: {
			one: "{count} auxiliar de presença",
			other: "{count} auxiliares de presença"
		},
		found_checking: "A verificar as fontes",
		found_source: "Fonte: {name}",
		found_combines: "Combina várias fontes",
		found_helper: "Um auxiliar de presença",
		found_agreed: "As fontes fiáveis coincidem",
		found_steady: "Estável, mudanças em 7 dias: {count}",
		found_used: "Usado por uma automação ou um auxiliar",
		found_disputed: "Não é certo, as fontes contradizem-se",
		found_person_itself: "Pessoa no Home Assistant",
		found_source_unknown: "de momento não indica nada",
		found_source_stale: "sem nova localização há mais de um dia",
		found_source_jumpy: {
			one: "muda demasiado, {count} vez em 7 dias",
			other: "muda demasiado, {count} vezes em 7 dias"
		},
		found_source_no_history: "menos de dois dias de histórico",
		found_now_in: "Agora visível em",
		found_now_without_tile: "Agora incluído, sem mosaico próprio",
		found_now_left_out: "Agora excluído",
		found_with_device: "Excluído juntamente com o seu dispositivo",
		found_settled: "Resolvido por outra escolha",
		found_not_saved: "Não guardado, ver abaixo",
		found_yaml: "Este painel está num ficheiro YAML, que o Home Assistant não pode alterar. Coloque isto no seu ficheiro em strategy:, no lugar de topics, se já lá estiver.",
		found_same_kind: "{things} do mesmo tipo",
		found_programs: {
			one: "{count} máquina",
			other: "{count} máquinas"
		},
		found_cleaners: {
			one: "{count} robô",
			other: "{count} robôs"
		},
		found_worn: {
			one: "{count} dispositivo com peças para substituir",
			other: "{count} dispositivos com peças para substituir"
		},
		found_parts: {
			one: "{count} peça para substituir",
			other: "{count} peças para substituir"
		},
		found_openings: {
			one: "{count} janela, porta ou fechadura",
			other: "{count} janelas, portas e fechaduras"
		},
		found_alarms: {
			one: "{count} sistema de alarme",
			other: "{count} sistemas de alarme"
		},
		found_detectors: {
			one: "{count} detetor",
			other: "{count} detetores"
		},
		found_plants: {
			one: "{count} planta",
			other: "{count} plantas"
		},
		found_calendars: {
			one: "{count} calendário",
			other: "{count} calendários"
		},
		found_lists: {
			one: "{count} lista de tarefas",
			other: "{count} listas de tarefas"
		},
		found_contacts: {
			one: "{count} contacto",
			other: "{count} contactos"
		},
		found_socket_list: {
			one: "{count} tomada",
			other: "{count} tomadas"
		},
		found_people: {
			one: "{count} pessoa",
			other: "{count} pessoas"
		},
		found_devices: {
			one: "{count} dispositivo",
			other: "{count} dispositivos"
		},
		found_entities: {
			one: "{count} entidade",
			other: "{count} entidades"
		},
		further_values: {
			one: "Mais {count} valor",
			other: "Mais {count} valores"
		},
		of_integrations: {
			one: "{values} de {count} integração",
			other: "{values} de {count} integrações"
		},
		and_without_integration: {
			one: "{values} e {count} sem integração",
			other: "{values} e {count} sem integração"
		},
		without_integration: "Sem integração",
		found_rest_note: "As categorias não têm utilidade para estes elementos. Entre eles estão as luzes, o aquecimento e outros dispositivos das suas divisões, que permanecem lá. Os restantes, como os valores de um telemóvel, de um tablet ou de um carro, dizem pouco sobre a sua casa e aqui são apenas contados. Não se trata de um erro.",
		found_link_note: "Veja porque é que algo é mostrado ou excluído e corrija-o.",
		found_unsaved: "Guarde primeiro as alterações. Serão perdidas se abrir esta página.",
		room: "Divisão",
		entity: "Entidade",
		attribute: "Atributo",
		attribute_note: "Vazio: o estado",
		room_note: "As divisões são as áreas com dispositivos no Home Assistant",
		as_room: "Vazio: como na divisão",
		as_device: "Vazio: como no dispositivo",
		room_color_note: "Sem uma escolha: como na divisão. Os estilos Céu, Liso e Tema não mostram as cores das divisões.",
		wide: "Com o dobro da largura",
		subtitle: "Segunda linha",
		subtitle_note: "Vazio: o que se passa na divisão, por exemplo «2 luzes acesas»",
		subtitle_entity: "Segunda linha a partir de uma entidade",
		subtitle_entity_note: "Aparece enquanto o texto acima estiver vazio",
		hide_subtitle: "Ocultar a segunda linha",
		value_entity: "Valor no canto superior direito",
		value_note: "Vazio: a temperatura da divisão",
		hide_value: "Ocultar o valor",
		buttons: "Botões (se não houver nenhum: seleção automática)",
		hide_buttons: "Ocultar os botões",
		buttons_take_over: "Partir da seleção automática",
		buttons_automatic: "Voltar à seleção automática",
		tap: "Ao tocar",
		tap_room_note: "Por predefinição: abre a página da divisão, ou um pop-up com os seus dispositivos se não houver página",
		tap_button_note: "Por predefinição: liga ou desliga uma luz, executa um cenário, um script ou um botão e abre o pop-up de tudo o resto. Manter premido abre o pop-up nos navegadores que o comunicam.",
		tap_device_note: "Por predefinição: abre o pop-up",
		device_name_note: "Vazio: o nome do dispositivo, sem o da sua divisão",
		robots: "Todos os robôs",
		robots_note: "Os robôs que aspiram, lavam ou cortam a relva, conforme escolhido em «O que foi encontrado». Escolher dispositivos acima desativa esta opção.",
		full_name: "Mostrar o nome completo",
		full_name_note: "Mesmo que inclua o nome da divisão",
		device_color_note: "Sem uma escolha: a cor do dispositivo. Os estilos Liso e Tema mantêm a sua própria cor.",
		hide_control: "Ocultar o controlo deslizante e os botões",
		hide_control_note: "O interruptor mantém-se",
		areas_note: "Vazio: todas as divisões",
		exclude: "Nunca mostrar",
		header_room_note: "Vazio: a saudação e o estado de toda a casa",
		greeting_note: "Vazio: a saudação",
		hide_date: "Ocultar a data",
		hide_chips: "Ocultar por baixo do título",
		hide_chips_note: "Os restantes aparecem quando têm algo a dizer",
		chip_people: "Quem está em casa",
		chip_dark_mode: "Botão para claro e escuro",
		chip_hints: "Avisos (quando o respetivo cartão está mais abaixo)",
		chip_problems: "Problemas (sem o cartão dos avisos)",
		chip_openings: "Janelas e portas abertas",
		chip_device: "Dispositivos que precisam de si ou estão sem ligação",
		chip_batteries: "Baterias fracas (sem o cartão dos avisos)",
		chip_temperature: "Temperatura",
		chip_humidity: "Humidade",
		chip_presence: "Presença",
		hints_card_note: "Este cartão não tem definições próprias. O que excluir nas definições do painel também não aparece aqui.",
		heading: "Título",
		config_required: "está em falta",
		config_view: "precisa de um título",
		config_view_content: "precisa de cartões (cards) ou de secções (sections) e de um tipo adequado; não são possíveis painéis (panels) nem estratégias",
		config_view_segment: "tem de ser um texto com letras sem acentos, algarismos, \"-\" e \"_\", por exemplo energia; não são possíveis apenas números",
		config_view_reserved: "não pode começar por \"room-\" nem ser o caminho de uma categoria, como topic-today; estes caminhos pertencem às divisões e categorias",
		config_view_path: "aparece duas vezes; cada página precisa do seu próprio caminho",
		config_style: "tem de ser lamplight, rooms, sky, focus ou theme",
		config_list: "tem de ser uma lista",
		config_color: "tem de ter um formato como \"90, 160, 110\"",
		config_section: "tem de ser um nome ou uma secção com um tipo",
		config_section_name: "tem de ser controls, members, upkeep, history, device ou uma secção com um tipo",
		config_section_type: "tem um tipo desconhecido; utilize cards, entities ou text",
		config_cards: "precisa de uma lista de cartões",
		config_entities: "precisa de uma lista de entidades como light.kitchen",
		config_topics: "precisa de entradas como show, leave_out ou hide",
		config_presence: "precisa de entradas como person.ada: binary_sensor.ada_home",
		config_fields: "precisa de entradas como development: show ou health: leave_out",
		config_sources: "precisa de entradas como github: development ou github: leave_out",
		config_hints: "precisa de uma entrada leave_out",
		config_topic: "só pode conter today, household e security",
		config_bar: "precisa de entradas como hide ou order",
		config_paths: "tem de ser uma lista de caminhos como topic-today",
		config_text: "precisa de um texto",
		config_flag: "tem de ser true ou false",
		config_entity: "precisa de uma entidade como light.kitchen",
		config_areas: "precisa de uma lista de IDs de áreas",
		config_action: "precisa de uma ação como action: toggle",
		config_buttons: "precisa de uma lista de entradas com uma entidade",
		config_list_of: "tem de ser uma lista de:"
	};
})), 
// src/core/locales/pt-BR.ts
di, fi = e((() => {
	di = {
		home: "Início",
		rooms: "Cômodos",
		good_morning: "Bom dia",
		good_afternoon: "Olá",
		good_evening: "Boa noite",
		good_night: "Boa noite",
		lights: "Luzes",
		climate: "Climatização",
		covers: "Cortinas e persianas",
		media: "Mídia",
		devices: "Dispositivos",
		sensors: "Sensores",
		no_robots: "Nenhum robô no momento",
		no_devices_left: "Não há mais nenhum aparelho nem robô aqui",
		devices_missing: "Escolha os dispositivos",
		room_missing: "Escolha um cômodo",
		room_unknown: "Este cômodo não existe mais",
		room_empty: "Este cômodo está oculto ou não tem dispositivos para mostrar",
		all_good: "Tudo certo",
		switch_to_dark: "Mudar para o modo escuro",
		switch_to_light: "Mudar para o modo claro",
		count_batteries_low: {
			one: "{count} bateria fraca",
			other: "{count} baterias fracas"
		},
		title_batteries_low: {
			one: "Bateria fraca",
			other: "Baterias fracas"
		},
		count_problems: {
			one: "{count} problema",
			other: "{count} problemas"
		},
		title_problems: {
			one: "Problema",
			other: "Problemas"
		},
		lights_on: {
			one: "{count} luz acesa",
			other: "{count} luzes acesas"
		},
		title_lights_on: {
			one: "Luz acesa",
			other: "Luzes acesas"
		},
		count_open: {
			one: "{count} aberta",
			other: "{count} abertas"
		},
		title_open: "Aberto",
		count_hints: {
			one: "{count} aviso",
			other: "{count} avisos"
		},
		no_hints: "Nenhum aviso no momento",
		count_suggestions: {
			one: "{count} sugestão",
			other: "{count} sugestões"
		},
		part_due: "{part}: manutenção necessária",
		show_less: "Mostrar menos",
		active_now: "Ativos agora",
		nothing_active: "Nada está ativo no momento",
		all_lights_off: "Apagar todas as luzes",
		devices_on: {
			one: "{count} dispositivo ligado",
			other: "{count} dispositivos ligados"
		},
		all_off: "Tudo desligado",
		heating_on: "Aquecimento ligado",
		climate_on: "Climatização ligada",
		media_on: "Mídia ligada",
		brightness: "Brilho",
		color_temperature: "Temperatura de cor",
		color: "Cor",
		color_orange: "Laranja",
		color_red: "Vermelho",
		color_purple: "Roxo",
		color_blue: "Azul",
		color_turquoise: "Turquesa",
		color_green: "Verde",
		history: "Histórico",
		controls: "Controles",
		single_lights: "Luzes individuais",
		also_on_device: "Mais deste dispositivo",
		close: "Fechar",
		back: "Voltar",
		more: "Detalhes do Home Assistant",
		presence_on: "Presença",
		presence_off: "Sem presença",
		unavailable: "Indisponível",
		increase: "Mais quente",
		decrease: "Mais frio",
		card_failed: "Não foi possível mostrar este cartão",
		now: "Agora",
		now_degrees: "Agora {value}",
		target_temperature: "Temperatura alvo",
		heat_to: "Aquecer até",
		cool_to: "Resfriar até",
		fan_speed: "Velocidade do ventilador",
		preset: "Predefinição",
		swing: "Direção do ar",
		position: "Posição",
		tilt: "Inclinação",
		open: "Abrir",
		close_cover: "Fechar",
		stop: "Parar",
		play: "Reproduzir",
		pause: "Pausar",
		start: "Iniciar",
		previous: "Anterior",
		next: "Próximo",
		volume: "Volume",
		mute: "Silenciar",
		muted: "Sem som",
		louder: "Aumentar volume",
		quieter: "Diminuir volume",
		source: "Fonte",
		return_home: "Retornar para a base",
		locate: "Localizar",
		rooms_to_clean: "Limpar cômodos específicos",
		clean_rooms: "Limpar os cômodos selecionados",
		rooms_not_assigned: "Para limpar cômodos específicos, associe os cômodos do robô aspirador às suas áreas nas configurações dele no Home Assistant.",
		empty_dustbin: "Esvaziar o reservatório de pó",
		wash_mop: "Lavar o mop",
		dry_mop: "Secar o mop",
		clean_station: "Limpar a estação",
		upkeep: "Manutenção",
		part_replaced: "Redefinir",
		part_replaced_confirm: "Toque de novo",
		suction: "Potência de sucção",
		battery: "Bateria",
		lock: "Trancar",
		unlock: "Destrancar",
		unlock_confirm: "Toque de novo para destrancar",
		lock_needs_code: "Esta fechadura precisa de um código. Abra os detalhes do Home Assistant para usá-la.",
		turn_on: "Ligar",
		turn_off: "Desligar",
		turn_off_confirm: "Toque de novo para desligar",
		edit_popup: "Personalizar pop-up",
		applies_to: "Vale para",
		only_this_device: "Só este dispositivo",
		all_of_kind: "Todos os dispositivos deste tipo",
		others_keep_own: "Dispositivos que mantêm o próprio conteúdo",
		add_text: "Texto",
		add_entities: "Entidades",
		add_cards: "Cartão",
		add_another_card: "Outro cartão",
		text: "Texto",
		entities: "Entidades",
		cards: "Cartão",
		entities_by_line: "Entidades, uma por linha",
		heading_optional: "Título (opcional)",
		edit: "Editar",
		remove: "Remover",
		move: "Mover",
		show: "Mostrar",
		hide: "Ocultar",
		reset: "Restaurar padrão",
		save: "Salvar",
		cancel: "Cancelar",
		discard: "Descartar",
		keep_editing: "Continuar editando",
		discard_question: "Descartar suas alterações?",
		loading: "Carregando…",
		toggle_code: "Alternar entre formulário e código",
		no_card_editor: "O editor de cartões do Home Assistant não está disponível aqui.",
		section_empty: "Esta seção ainda está vazia. Preencha ou remova a seção.",
		save_failed: "Não foi salvo",
		no_connection: "Não foi possível acessar o Home Assistant.",
		no_answer: "O Home Assistant não está respondendo. Mesmo assim, as alterações podem ter sido salvas.",
		not_our_dashboard: "Esta página não é mais uma dashboard Full House.",
		code_invalid: "O código deste cartão ainda não é válido. Corrija o código ou remova o cartão.",
		yaml_dashboard: "Esta dashboard fica em um arquivo YAML, que o Home Assistant não pode alterar. Substitua os pop-ups do seu arquivo por isto:",
		yaml_settings: "Esta dashboard fica em um arquivo YAML, que o Home Assistant não pode alterar. Coloque isto no nível principal do seu arquivo, no lugar do bloco full_house: se ele já existir:",
		dashboard_settings: "Configurações da dashboard",
		strategy_description: "É montada automaticamente a partir dos seus cômodos e dispositivos.",
		card_room_name: "Full House – Cômodo",
		card_room_description: "Mostra um cômodo de relance, com os dispositivos mais importantes dele.",
		card_entity_name: "Full House – Dispositivo",
		card_entity_description: "Mostra um dispositivo com seu controle habitual.",
		card_devices_name: "Full House – Lista de dispositivos",
		card_devices_description: "Mostra uma lista de dispositivos com seus interruptores e controles.",
		card_heading_name: "Full House – Título",
		card_heading_description: "Mostra o título de um grupo de cartões.",
		card_header_name: "Full House – Cabeçalho",
		card_header_description: "Mostra uma saudação ou um cômodo com o que importa agora.",
		card_active_name: "Full House – Ativos agora",
		card_active_description: "Mostra tudo o que está funcionando agora, menos as luzes.",
		card_hints_name: "Full House – Avisos",
		card_hints_description: "Mostra o que precisa de você: perigos, falhas, manutenção, plantas e baterias fracas.",
		general: "Geral",
		title: "Título",
		name: "Nome",
		icon: "Ícone",
		path: "Endereço",
		style: "Estilo",
		style_lamplight: "Luz das lâmpadas – os cômodos brilham com a luz das suas lâmpadas",
		style_rooms: "Cores dos cômodos – cada cômodo tem a sua",
		style_sky: "Céu – com o céu do horário ao fundo",
		style_focus: "Cor única – uma só cor para o que está ligado",
		style_theme: "Tema – nas cores do seu tema do Home Assistant",
		accent_color: "Cor do que está ligado",
		standard_color: "Cor padrão",
		theme_color: "Usar a cor do tema em vez das cores das lâmpadas",
		weather: "Previsão do tempo",
		rooms_note: "Os novos cômodos aparecem sozinhos. Depois que você os ordena, o primeiro fica maior.",
		rooms_note_taken_over: "É você quem organiza os cômodos na dashboard. O nome, o ícone e a cor valem para todos os cartões.",
		no_rooms: "Ainda não há cômodos. Atribua seus dispositivos a áreas no Home Assistant.",
		room_color: "Cor (aparece em Luz das lâmpadas e Cores dos cômodos)",
		automatic_color: "Cor automática",
		sort_by_name: "Ordenar por nome",
		hidden_devices: "Dispositivos ocultos",
		hidden_note: "Estas entidades não aparecem em nenhum lugar da dashboard.",
		hidden_note_taken_over: "Estas entidades ficam fora das contagens, dos pop-ups e dos botões automáticos. Das listas nas suas páginas, é você quem precisa removê-las.",
		left_out_hints: "Avisos deixados de fora",
		left_out_hints_note: "Os avisos sobre estas entidades não aparecem, como os de uma bateria, de uma peça ou de uma planta. Os perigos sempre aparecem.",
		pages_note: "Suas próprias páginas. A barra inferior também as mostra.",
		add_page: "Adicionar página",
		new_page: "Nova página",
		sections_note: "Esta página é formada por seções. Altere o conteúdo no código da dashboard.",
		popups: "Pop-ups",
		popups_note: "Altere o título e o ícone aqui. Para mudar o conteúdo, abra o pop-up na dashboard e escolha “Personalizar pop-up”.",
		add_popup_device: "Adicionar para um dispositivo",
		add_popup_kind: "Adicionar para todos os dispositivos de um tipo",
		reset_content: "Restaurar o conteúdo padrão",
		no_form: "O formulário não está disponível aqui. Altere as configurações no código da dashboard.",
		not_applied: "A última alteração ainda não está valendo: {details}",
		pages: "Páginas",
		bar: "Barra",
		bar_home: "Início",
		bar_note: "A barra inferior alterna entre estas páginas. “Início” vem sempre primeiro. Uma página oculta só fica fora da barra.",
		bar_empty: "A barra aparece assim que houver outra página além de “Início”.",
		default_order: "Ordem padrão",
		program: "Programa",
		phase: "Fase",
		resume: "Continuar",
		unloaded: "Já esvaziei",
		program_running: "Em andamento",
		program_paused: "Em pausa",
		program_waiting: "Começa depois",
		program_finished: "Concluído",
		program_stopped: "Interrompido",
		program_off: "Desligado",
		done_at: "fim: {time}",
		title_done_at: "Fim",
		minutes_left: "{value} min",
		hours_left: "{value} h",
		count_not_reachable: {
			one: "{count} offline",
			other: "{count} offline"
		},
		title_not_reachable: "Offline",
		device_not_reachable: "Offline",
		count_need_you: {
			one: "{count} precisa de você",
			other: "{count} precisam de você"
		},
		need_you_names: {
			one: "precisa de você: {names}",
			other: "precisam de você: {names}"
		},
		title_needs_you: "Esperando por você",
		all_done: "Tudo feito",
		maintenance_due: "Hora da manutenção",
		part_left: "{amount} restante",
		part_used: "{amount} de uso",
		needs_care: "Precisa de cuidados",
		plant_moisture_low: "Terra seca demais",
		plant_moisture_high: "Terra úmida demais",
		plant_conductivity_low: "Faltam nutrientes",
		plant_conductivity_high: "Nutrientes demais",
		plant_temperature_low: "Temperatura baixa demais",
		plant_temperature_high: "Temperatura alta demais",
		plant_humidity_low: "Ar seco demais",
		plant_humidity_high: "Ar úmido demais",
		plant_brightness_low: "Pouca luz",
		plant_brightness_high: "Luz demais",
		device_battery_low: "Bateria fraca",
		all_closed: "Tudo fechado",
		count_watched: {
			one: "{count} sob monitoramento",
			other: "{count} sob monitoramento"
		},
		door_open: "Porta aberta",
		window_open: "Janela aberta",
		door_lock_silent: "Fechadura offline",
		door_opener_silent: "Motor offline",
		door_contact_silent: "Sensor de abertura offline",
		without_area: "Outros",
		no_danger: "Nenhum perigo",
		danger_smoke: "Fumaça",
		danger_carbon_monoxide: "Monóxido de carbono",
		danger_gas: "Gás",
		danger_moisture: "Água",
		danger_alarm: "Alarme",
		topic_household: "Afazeres",
		topic_security: "Segurança",
		topic_home: "Em casa",
		topics: "Categorias",
		people: "Pessoas",
		at_home: "em casa",
		away: "fora de casa",
		name_at_home: "{name} está em casa",
		name_away: "{name} está fora de casa",
		count_at_home: {
			one: "{count} em casa",
			other: "{count} em casa"
		},
		nobody_home: "Ninguém em casa",
		count_unsure: {
			one: "{count} a confirmar",
			other: "{count} a confirmar"
		},
		not_sure: "Não é certo",
		not_assigned: "Sem cômodo",
		assign_devices: "Atribua seus dispositivos a áreas no Home Assistant, e elas viram cômodos aqui.",
		devices_without_room: {
			one: "{count} dispositivo sem cômodo",
			other: "{count} dispositivos sem cômodo"
		},
		done: "Feito",
		reachable_again: "Online de novo",
		detectors: "Detectores",
		all_day: "O dia todo",
		tomorrow: "Amanhã",
		in_minutes: "em {value} min",
		in_hours: "em {value} h",
		today: "Hoje",
		open_tasks: {
			one: "{count} tarefa pendente",
			other: "{count} tarefas pendentes"
		},
		overdue: "Atrasada",
		no_date: "Sem data",
		nothing_planned: "Nada programado",
		no_open_tasks: "Nenhuma tarefa pendente",
		calendar_unreadable: "Não foi possível ler um dos calendários",
		tasks_unreadable: "Não foi possível ler as tarefas",
		list_unreadable: "Não foi possível ler esta lista",
		next_days: "Próximos sete dias",
		more_events: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		more_tasks: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		more_hints: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		parts_and_more: {
			one: "{first} e mais {count}",
			other: "{first} e mais {count}"
		},
		sources_and_more: {
			one: "{first} e mais {count}",
			other: "{first} e mais {count}"
		},
		more_devices: {
			one: "e mais {count}",
			other: "e mais {count}"
		},
		leave_out: "Deixar de fora",
		level_left: "Quanto resta",
		level_used: "Quanto já foi gasto",
		add_switch: "Adicionar um interruptor",
		remove_switch: "Remover o interruptor",
		found: "O que foi encontrado",
		found_note: "A dashboard escolheu isto sozinha. Aqui você vê o motivo e pode corrigir. Sua escolha é salva na hora. O que você deixar de fora aqui continua no próprio cômodo.",
		found_note_read: "A dashboard escolheu isto sozinha. Aqui você vê o motivo. Só administradores podem alterar.",
		found_note_read_by_hand: "Isto é o que a seleção automática encontra. Só administradores podem alterar. Novos blocos, cartões e páginas não aparecem mais sozinhos, porque esta dashboard é editada manualmente.",
		found_note_editing: "Isto é o que a seleção automática encontra. Termine de editar a dashboard para corrigir aqui.",
		found_note_fixed: "Esta dashboard não tem configurações próprias, então não há nada para escolher aqui. A página mostra o que a seleção automática encontra.",
		found_note_by_hand: "Isto é o que a seleção automática encontra. Você pode corrigir, e sua escolha já passa a valer para os cartões que estão na sua dashboard. Novos blocos, cartões e páginas não aparecem mais sozinhos, porque agora você a edita manualmente.",
		found_no_tile: "Sua dashboard não tem um bloco para estes dispositivos, nem uma lista de Segurança ou Afazeres que sempre os mostre. O que tem um cômodo continua nele.",
		found_no_tile_but_header: "Sua dashboard não tem um bloco para estes dispositivos, nem uma lista de Segurança ou Afazeres que sempre os mostre. O que tem um cômodo continua nele. O cartão de cabeçalho avisa quando estes dispositivos precisam de você.",
		found_no_tile_but_header_and_hints: "Sua dashboard não tem um bloco para estes dispositivos, nem uma lista de Segurança ou Afazeres que sempre os mostre. O que tem um cômodo continua nele. O cartão de cabeçalho e o cartão de avisos informam quando estes dispositivos precisam de você.",
		found_alone: "Um dispositivo sozinho não ganha uma categoria própria. Ele continua no próprio cômodo, e a página inicial avisa quando ele precisa de você.",
		found_nothing: "Ainda não foi encontrado nada para as categorias. Máquinas de lavar, janelas, plantas, calendários e similares aparecem aqui sozinhos.",
		found_suggested: "Pode ser útil",
		found_suggested_note: "A dashboard reconheceu estes itens, mas não sabe se você quer vê-los.",
		field_activity: "Atividade",
		field_health: "Saúde",
		field_technology: "Tecnologia",
		field_development: "Desenvolvimento",
		field_energy: "Energia",
		field_media: "Mídia",
		field_environment: "Meio ambiente",
		found_recognised: "Reconhecido, a página virá depois",
		found_accepted: "Aceito, a página virá depois",
		found_left_out_with_field: "Deixado de fora junto com o seu tema",
		found_private_device: "Um dispositivo privado",
		found_no_page: "Ainda sem página",
		found_browser: "Um navegador que mostra a dashboard",
		found_browsers: {
			one: "{count} navegador",
			other: "{count} navegadores"
		},
		found_field_sources: {
			one: "{count} fonte",
			other: "{count} fontes"
		},
		found_field_devices: {
			one: "{count} dispositivo ou projeto",
			other: "{count} dispositivos ou projetos"
		},
		found_integrations: {
			one: "{count} integração, {things}",
			other: "{count} integrações, {things}"
		},
		found_measures: "Mede {what}, não se encaixa em nenhuma categoria",
		class_volume_storage: "o nível de enchimento",
		class_volume: "o volume",
		class_volume_flow_rate: "a vazão",
		class_water: "o consumo de água",
		class_gas: "o consumo de gás",
		class_monetary: "os custos",
		class_ph: "o pH",
		class_precipitation: "a precipitação",
		class_pressure: "a pressão",
		found_where: "A que tema pertence?",
		leave_all_out: "Deixar tudo de fora",
		add_source: "Adicionar",
		found_shown: "Exibidos",
		found_none: "Nada por enquanto",
		found_unsure: "A confirmar",
		found_unsure_note: "A dashboard só reconheceu estes itens em parte, por isso não os usa nas categorias. Toque em um nome para ver o dispositivo.",
		found_sockets: "Tomadas de máquinas",
		found_sockets_note: "Estas tomadas e interruptores medem o consumo ou controlam outros que medem. Eles mesmos ligam e desligam uma máquina, ou talvez alimentem uma, porque os dois estão no mesmo cômodo ou um deles não tem cômodo. Se você não escolher nada, os cartões deles ficam sem interruptor, porque um toque poderia parar um programa. Com um interruptor no cartão, basta um toque, sem confirmação.",
		found_left_out: "Deixados de fora",
		found_program: "Executa um programa",
		found_cleans: "Limpa sozinho",
		found_mows: "Corta a grama sozinho",
		found_wears: "Tem peças para trocar",
		found_part: "Peça para trocar",
		found_opens: "Abre e fecha",
		found_guards: "Protege a casa",
		found_danger: "Avisa sobre perigos",
		found_care: "Planta para cuidar",
		found_events: "Calendário",
		found_tasks: "Lista de tarefas",
		found_person: "Pessoa",
		found_chosen: "Escolhido por você",
		found_read_left: "Interpretado como quanto resta",
		found_read_used: "Interpretado como quanto já foi gasto",
		found_no_switch: "Sem interruptor no cartão",
		found_has_switch: "Com interruptor no cartão",
		found_ask_level: "Isto é quanto resta da peça ou quanto já foi gasto? Quanto resta diminui com o tempo, quanto já foi gasto aumenta.",
		found_ask_building: "Isto é uma janela ou porta da sua casa? Também pode ser de um aparelho, como uma geladeira, ou de um carro.",
		found_ask_program: "Isto é uma máquina da sua casa, como uma máquina de lavar? Também pode ser uma impressora ou um computador.",
		found_by_user: "Deixado de fora por você",
		found_default_list: "O Home Assistant cria esta lista sozinho. Ela aparece em Hoje assim que houver um calendário ou outra lista.",
		found_today_gone: "Sua dashboard não tem mais um cartão para hoje",
		found_too_many: "Este serviço tem mais de {count} itens deste tipo, e só os primeiros {count} são exibidos",
		found_counting: "Números de semana e similares ficam de fora",
		found_only_counts: "Só conta dias, como os dias úteis, e não tem eventos seus",
		found_schedule: "A programação de um dispositivo, não um calendário seu",
		found_mirror: "Aqui não dá para adicionar e também excluir tarefas, então a lista provavelmente só repete as de outro serviço",
		found_service: "Pertence a um serviço, não a um dispositivo da sua casa",
		found_topic_hidden: "Você ocultou esta categoria no código da dashboard, em topics: hide",
		found_no_topic: "Você quer ver isto, mas ainda não há uma categoria para isso",
		found_presence_automatic: "Automático",
		found_presence_asked: "Este ajudante indica se alguém está em casa. A quem ele se refere? Deixe-o de fora se ele não se referir a ninguém em particular.",
		found_presence_for: "Agora indica se {name} está em casa",
		found_helpers: {
			one: "{count} ajudante de presença",
			other: "{count} ajudantes de presença"
		},
		found_checking: "Verificando as fontes",
		found_source: "Fonte: {name}",
		found_combines: "Combina várias fontes",
		found_helper: "Um ajudante de presença",
		found_agreed: "As fontes confiáveis coincidem",
		found_steady: "Estável, mudanças em 7 dias: {count}",
		found_used: "Usado por uma automação ou um ajudante",
		found_disputed: "Não é certo, as fontes se contradizem",
		found_person_itself: "Pessoa no Home Assistant",
		found_source_unknown: "não indica nada no momento",
		found_source_stale: "sem nova localização há mais de um dia",
		found_source_jumpy: {
			one: "muda demais, {count} vez em 7 dias",
			other: "muda demais, {count} vezes em 7 dias"
		},
		found_source_no_history: "menos de dois dias de histórico",
		found_now_in: "Agora exibido em",
		found_now_without_tile: "Agora incluído, sem um bloco próprio",
		found_now_left_out: "Agora deixado de fora",
		found_with_device: "Deixado de fora junto com o dispositivo",
		found_settled: "Resolvido por outra escolha",
		found_not_saved: "Não foi salvo, veja abaixo",
		found_yaml: "Esta dashboard fica em um arquivo YAML, que o Home Assistant não pode alterar. Coloque isto no seu arquivo dentro de strategy:, no lugar de topics, se já estiver lá.",
		found_same_kind: "{things} do mesmo tipo",
		found_programs: {
			one: "{count} máquina",
			other: "{count} máquinas"
		},
		found_cleaners: {
			one: "{count} robô",
			other: "{count} robôs"
		},
		found_worn: {
			one: "{count} dispositivo com peças para trocar",
			other: "{count} dispositivos com peças para trocar"
		},
		found_parts: {
			one: "{count} peça para trocar",
			other: "{count} peças para trocar"
		},
		found_openings: {
			one: "{count} janela, porta ou fechadura",
			other: "{count} janelas, portas e fechaduras"
		},
		found_alarms: {
			one: "{count} sistema de alarme",
			other: "{count} sistemas de alarme"
		},
		found_detectors: {
			one: "{count} detector",
			other: "{count} detectores"
		},
		found_plants: {
			one: "{count} planta",
			other: "{count} plantas"
		},
		found_calendars: {
			one: "{count} calendário",
			other: "{count} calendários"
		},
		found_lists: {
			one: "{count} lista de tarefas",
			other: "{count} listas de tarefas"
		},
		found_contacts: {
			one: "{count} sensor de abertura",
			other: "{count} sensores de abertura"
		},
		found_socket_list: {
			one: "{count} tomada",
			other: "{count} tomadas"
		},
		found_people: {
			one: "{count} pessoa",
			other: "{count} pessoas"
		},
		found_devices: {
			one: "{count} dispositivo",
			other: "{count} dispositivos"
		},
		found_entities: {
			one: "{count} entidade",
			other: "{count} entidades"
		},
		further_values: {
			one: "Mais {count} valor",
			other: "Mais {count} valores"
		},
		of_integrations: {
			one: "{values} de {count} integração",
			other: "{values} de {count} integrações"
		},
		and_without_integration: {
			one: "{values} e {count} sem integração",
			other: "{values} e {count} sem integração"
		},
		without_integration: "Sem integração",
		found_rest_note: "As categorias não têm uso para estes itens. Entre eles estão luzes, aquecimento e outros dispositivos dos seus cômodos, que continuam lá. Os outros, como os valores de um celular, de um tablet ou de um carro, dizem pouco sobre a sua casa e aqui são apenas contados. Isso não é um erro.",
		found_link_note: "Veja por que algo é exibido ou deixado de fora e corrija.",
		found_unsaved: "Salve suas alterações primeiro. Elas serão perdidas se você abrir esta página.",
		room: "Cômodo",
		entity: "Entidade",
		attribute: "Atributo",
		attribute_note: "Vazio: o estado",
		room_note: "Os cômodos são as áreas com dispositivos no Home Assistant",
		as_room: "Vazio: igual ao cômodo",
		as_device: "Vazio: igual ao dispositivo",
		room_color_note: "Se você não escolher: igual ao cômodo. Os estilos Céu, Cor única e Tema não mostram as cores dos cômodos.",
		wide: "Com o dobro da largura",
		subtitle: "Segunda linha",
		subtitle_note: "Vazio: o que está acontecendo no cômodo, como “2 luzes acesas”",
		subtitle_entity: "Segunda linha a partir de uma entidade",
		subtitle_entity_note: "Aparece enquanto o texto acima estiver vazio",
		hide_subtitle: "Ocultar a segunda linha",
		value_entity: "Valor no canto superior direito",
		value_note: "Vazio: a temperatura do cômodo",
		hide_value: "Ocultar o valor",
		buttons: "Botões (se não houver nenhum: seleção automática)",
		hide_buttons: "Ocultar os botões",
		buttons_take_over: "Começar pela seleção automática",
		buttons_automatic: "Voltar para a seleção automática",
		tap: "Ao tocar",
		tap_room_note: "Padrão: abre a página do cômodo, ou um pop-up com os dispositivos dele se não houver página",
		tap_button_note: "Padrão: liga ou desliga uma luz, executa uma cena, um script ou um botão e abre o pop-up de todo o resto. Manter pressionado abre o pop-up nos navegadores que informam esse gesto.",
		tap_device_note: "Padrão: abre o pop-up",
		device_name_note: "Vazio: o nome do dispositivo, sem o do cômodo",
		robots: "Todos os robôs",
		robots_note: "Os robôs que aspiram, passam pano ou cortam a grama, conforme escolhido em “O que foi encontrado”. Escolher dispositivos acima desativa esta opção.",
		full_name: "Mostrar o nome completo",
		full_name_note: "Mesmo que tenha o nome do cômodo",
		device_color_note: "Se você não escolher: a cor do dispositivo. Os estilos Cor única e Tema mantêm a própria cor.",
		hide_control: "Ocultar o controle deslizante e os botões",
		hide_control_note: "O interruptor continua",
		areas_note: "Vazio: todos os cômodos",
		exclude: "Nunca mostrar",
		header_room_note: "Vazio: a saudação e o estado da casa toda",
		greeting_note: "Vazio: a saudação",
		hide_date: "Ocultar a data",
		hide_chips: "Ocultar abaixo do título",
		hide_chips_note: "Os outros aparecem quando têm algo a dizer",
		chip_people: "Quem está em casa",
		chip_dark_mode: "Botão para claro e escuro",
		chip_hints: "Avisos (quando o cartão deles está mais abaixo)",
		chip_problems: "Problemas (sem o cartão de avisos)",
		chip_openings: "Janelas e portas abertas",
		chip_device: "Dispositivos que precisam de você ou estão offline",
		chip_batteries: "Baterias fracas (sem o cartão de avisos)",
		chip_temperature: "Temperatura",
		chip_humidity: "Umidade",
		chip_presence: "Presença",
		hints_card_note: "Este cartão não tem configurações próprias. O que você deixar de fora nas configurações da dashboard também não aparece aqui.",
		heading: "Título",
		config_required: "está faltando",
		config_view: "precisa de um título",
		config_view_content: "precisa de cartões (cards) ou seções (sections) e de um tipo adequado; painéis (panels) e estratégias não são possíveis",
		config_view_segment: "deve ser um texto com letras sem acento, dígitos, \"-\" e \"_\", como energia; não é possível usar só números",
		config_view_reserved: "não pode começar com \"room-\" nem ser o caminho de uma categoria, como topic-today; esses caminhos pertencem aos cômodos e às categorias",
		config_view_path: "aparece duas vezes; cada página precisa do próprio caminho",
		config_style: "deve ser lamplight, rooms, sky, focus ou theme",
		config_list: "deve ser uma lista",
		config_color: "deve ter um formato como \"90, 160, 110\"",
		config_section: "deve ser um nome ou uma seção com um tipo",
		config_section_name: "deve ser controls, members, upkeep, history, device ou uma seção com um tipo",
		config_section_type: "tem um tipo desconhecido; use cards, entities ou text",
		config_cards: "precisa de uma lista de cartões",
		config_entities: "precisa de uma lista de entidades como light.kitchen",
		config_topics: "precisa de entradas como show, leave_out ou hide",
		config_presence: "precisa de entradas como person.ada: binary_sensor.ada_home",
		config_fields: "precisa de entradas como development: show ou health: leave_out",
		config_sources: "precisa de entradas como github: development ou github: leave_out",
		config_hints: "precisa de uma entrada leave_out",
		config_topic: "só pode conter today, household e security",
		config_bar: "precisa de entradas como hide ou order",
		config_paths: "deve ser uma lista de caminhos como topic-today",
		config_text: "precisa de um texto",
		config_flag: "deve ser true ou false",
		config_entity: "precisa de uma entidade como light.kitchen",
		config_areas: "precisa de uma lista de IDs de áreas",
		config_action: "precisa de uma ação como action: toggle",
		config_buttons: "precisa de uma lista de itens com uma entidade",
		config_list_of: "deve ser uma lista de:"
	};
})), 
// src/core/locales/ru.ts
pi, mi = e((() => {
	pi = {
		home: "Дом",
		rooms: "Комнаты",
		good_morning: "Доброе утро",
		good_afternoon: "Добрый день",
		good_evening: "Добрый вечер",
		good_night: "Доброй ночи",
		lights: "Свет",
		climate: "Климат",
		covers: "Шторы и жалюзи",
		media: "Медиа",
		devices: "Устройства",
		sensors: "Датчики",
		no_robots: "Сейчас роботов нет",
		no_devices_left: "Здесь больше нет ни техники, ни роботов",
		devices_missing: "Выберите устройства",
		room_missing: "Выберите комнату",
		room_unknown: "Этой комнаты больше нет",
		room_empty: "Эта комната скрыта, или в ней нет устройств для показа",
		all_good: "Всё в порядке",
		switch_to_dark: "Включить тёмный режим",
		switch_to_light: "Включить светлый режим",
		count_batteries_low: {
			one: "{count} батарея разряжена",
			few: "{count} батареи разряжены",
			many: "{count} батарей разряжено",
			other: "{count} батареи разряжено"
		},
		title_batteries_low: {
			one: "Низкий заряд",
			few: "Низкий заряд",
			many: "Низкий заряд",
			other: "Низкий заряд"
		},
		count_problems: {
			one: "{count} проблема",
			few: "{count} проблемы",
			many: "{count} проблем",
			other: "{count} проблемы"
		},
		title_problems: {
			one: "Есть проблемы",
			few: "Есть проблемы",
			many: "Есть проблемы",
			other: "Есть проблемы"
		},
		lights_on: {
			one: "{count} светильник включён",
			few: "{count} светильника включены",
			many: "{count} светильников включено",
			other: "{count} светильника включено"
		},
		title_lights_on: {
			one: "Свет включён",
			few: "Свет включён",
			many: "Свет включён",
			other: "Свет включён"
		},
		count_open: {
			one: "{count} открыто",
			few: "{count} открыто",
			many: "{count} открыто",
			other: "{count} открыто"
		},
		title_open: "Открыто",
		count_hints: {
			one: "{count} уведомление",
			few: "{count} уведомления",
			many: "{count} уведомлений",
			other: "{count} уведомления"
		},
		no_hints: "Сейчас уведомлений нет",
		count_suggestions: {
			one: "{count} предложение",
			few: "{count} предложения",
			many: "{count} предложений",
			other: "{count} предложения"
		},
		part_due: "{part}: пора обслужить",
		show_less: "Показать меньше",
		active_now: "Сейчас включено",
		nothing_active: "Сейчас ничего не включено",
		all_lights_off: "Выключить весь свет",
		devices_on: {
			one: "{count} устройство включено",
			few: "{count} устройства включены",
			many: "{count} устройств включено",
			other: "{count} устройства включено"
		},
		all_off: "Всё выключено",
		heating_on: "Отопление работает",
		climate_on: "Климат включён",
		media_on: "Медиа включено",
		brightness: "Яркость",
		color_temperature: "Цветовая температура",
		color: "Цвет",
		color_orange: "Оранжевый",
		color_red: "Красный",
		color_purple: "Фиолетовый",
		color_blue: "Синий",
		color_turquoise: "Бирюзовый",
		color_green: "Зелёный",
		history: "История",
		controls: "Управление",
		single_lights: "Отдельные светильники",
		also_on_device: "Другое на этом устройстве",
		close: "Закрыть",
		back: "Назад",
		more: "Подробнее в Home Assistant",
		presence_on: "Есть люди",
		presence_off: "Никого нет",
		unavailable: "Недоступно",
		increase: "Теплее",
		decrease: "Прохладнее",
		card_failed: "Не удалось показать эту карточку",
		now: "Сейчас",
		now_degrees: "Сейчас {value}",
		target_temperature: "Целевая температура",
		heat_to: "Нагревать до",
		cool_to: "Охлаждать до",
		fan_speed: "Скорость вентилятора",
		preset: "Предустановка",
		swing: "Направление воздуха",
		position: "Положение",
		tilt: "Наклон",
		open: "Открыть",
		close_cover: "Закрыть",
		stop: "Остановить",
		play: "Воспроизвести",
		pause: "Пауза",
		start: "Запустить",
		previous: "Предыдущий трек",
		next: "Следующий трек",
		volume: "Громкость",
		mute: "Выключить звук",
		muted: "Звук выключен",
		louder: "Громче",
		quieter: "Тише",
		source: "Источник",
		return_home: "Вернуть к док-станции",
		locate: "Найти",
		rooms_to_clean: "Уборка отдельных комнат",
		clean_rooms: "Убрать выбранные комнаты",
		rooms_not_assigned: "Чтобы убирать отдельные комнаты, свяжите комнаты пылесоса со своими пространствами в его настройках в Home Assistant.",
		empty_dustbin: "Очистить контейнер",
		wash_mop: "Промыть швабру",
		dry_mop: "Высушить швабру",
		clean_station: "Очистить станцию",
		upkeep: "Обслуживание",
		part_replaced: "Сбросить",
		part_replaced_confirm: "Нажмите ещё раз",
		suction: "Мощность всасывания",
		battery: "Батарея",
		lock: "Заблокировать",
		unlock: "Разблокировать",
		unlock_confirm: "Нажмите ещё раз, чтобы разблокировать",
		lock_needs_code: "Для этого замка нужен код. Чтобы управлять им, откройте «Подробнее в Home Assistant».",
		turn_on: "Включить",
		turn_off: "Выключить",
		turn_off_confirm: "Нажмите ещё раз, чтобы выключить",
		edit_popup: "Настроить всплывающее окно",
		applies_to: "Действует на",
		only_this_device: "Только это устройство",
		all_of_kind: "Все устройства этого типа",
		others_keep_own: "Устройства, которые сохранят своё содержимое",
		add_text: "Текст",
		add_entities: "Объекты",
		add_cards: "Карточка",
		add_another_card: "Ещё одна карточка",
		text: "Текст",
		entities: "Объекты",
		cards: "Карточка",
		entities_by_line: "Объекты, по одному в строке",
		heading_optional: "Заголовок (необязательно)",
		edit: "Изменить",
		remove: "Удалить",
		move: "Переместить",
		show: "Показать",
		hide: "Скрыть",
		reset: "Сбросить до значений по умолчанию",
		save: "Сохранить",
		cancel: "Отмена",
		discard: "Не сохранять",
		keep_editing: "Продолжить редактирование",
		discard_question: "Закрыть без сохранения изменений?",
		loading: "Загрузка…",
		toggle_code: "Переключить между формой и кодом",
		no_card_editor: "Редактор карточек Home Assistant здесь недоступен.",
		section_empty: "Этот раздел пока пуст. Заполните его или удалите.",
		save_failed: "Не сохранено",
		no_connection: "Нет связи с Home Assistant.",
		no_answer: "Home Assistant не отвечает. Возможно, изменения всё же сохранены.",
		not_our_dashboard: "Эта страница больше не является панелью Full House.",
		code_invalid: "В коде этой карточки пока есть ошибка. Исправьте его или удалите карточку.",
		yaml_dashboard: "Эта панель хранится в файле YAML, который Home Assistant не может изменить. Замените всплывающие окна в своём файле на это:",
		yaml_settings: "Эта панель хранится в файле YAML, который Home Assistant не может изменить. Добавьте это на верхний уровень своего файла, заменив блок full_house:, если он там уже есть:",
		dashboard_settings: "Настройки панели",
		strategy_description: "Сама собирается из ваших комнат и устройств.",
		card_room_name: "Full House: комната",
		card_room_description: "Показывает комнату и её самые важные устройства.",
		card_entity_name: "Full House: устройство",
		card_entity_description: "Показывает одно устройство с привычным управлением.",
		card_devices_name: "Full House: список устройств",
		card_devices_description: "Показывает список устройств с переключателями и регуляторами.",
		card_heading_name: "Full House: заголовок",
		card_heading_description: "Показывает название группы карточек.",
		card_header_name: "Full House: шапка",
		card_header_description: "Показывает приветствие или комнату и то, что важно прямо сейчас.",
		card_active_name: "Full House: сейчас включено",
		card_active_description: "Показывает всё, что сейчас работает, кроме света.",
		card_hints_name: "Full House: уведомления",
		card_hints_description: "Показывает, что требует внимания: опасности, неисправности, обслуживание, растения и разряженные батареи.",
		general: "Общие",
		title: "Заголовок",
		name: "Название",
		icon: "Иконка",
		path: "Адрес",
		style: "Стиль",
		style_lamplight: "Свет ламп — комнаты сияют светом своих ламп",
		style_rooms: "Цвета комнат — у каждой комнаты свой",
		style_sky: "Небо — на фоне неба в это время суток",
		style_focus: "Однотонный — один цвет для всего включённого",
		style_theme: "Тема — в цветах вашей темы Home Assistant",
		accent_color: "Цвет всего включённого",
		standard_color: "Стандартный цвет",
		theme_color: "Использовать цвет темы вместо цветов ламп",
		weather: "Погода",
		rooms_note: "Новые комнаты появляются сами. После того как вы их упорядочите, первая станет самой большой.",
		rooms_note_taken_over: "Комнаты на панели вы располагаете сами. Название, иконка и цвет действуют для всех карточек.",
		no_rooms: "Комнат пока нет. Распределите свои устройства по пространствам в Home Assistant.",
		room_color: "Цвет (виден в стилях «Свет ламп» и «Цвета комнат»)",
		automatic_color: "Автоматический цвет",
		sort_by_name: "Сортировать по названию",
		hidden_devices: "Скрытые устройства",
		hidden_note: "Эти объекты нигде не появляются на панели.",
		hidden_note_taken_over: "Этих объектов нет в счётчиках, всплывающих окнах и автоматических кнопках. Из списков на своих страницах удалите их сами.",
		left_out_hints: "Исключённые уведомления",
		left_out_hints_note: "Уведомления об этих объектах не появляются, например о батарее, детали или растении. Об опасности сообщается всегда.",
		pages_note: "Ваши собственные страницы. Полоса внизу тоже показывает их.",
		add_page: "Добавить страницу",
		new_page: "Новая страница",
		sections_note: "Эта страница состоит из разделов. Её содержимое можно изменить в коде панели.",
		popups: "Всплывающие окна",
		popups_note: "Здесь можно изменить заголовок и иконку. Чтобы изменить содержимое, откройте окно на панели и выберите «Настроить всплывающее окно».",
		add_popup_device: "Добавить для устройства",
		add_popup_kind: "Добавить для всех устройств одного типа",
		reset_content: "Вернуть содержимое по умолчанию",
		no_form: "Форма здесь недоступна. Измените настройки в коде панели.",
		not_applied: "Последнее изменение пока не действует: {details}",
		pages: "Страницы",
		bar: "Полоса",
		bar_home: "Главная",
		bar_note: "Полоса внизу переключает между этими страницами. «Главная» всегда первая. Скрытой страницы нет только на полосе.",
		bar_empty: "Полоса появится, как только кроме страницы «Главная» будет ещё одна.",
		default_order: "Порядок по умолчанию",
		program: "Программа",
		phase: "Этап",
		resume: "Продолжить",
		unloaded: "Разгружено",
		program_running: "Работает",
		program_paused: "На паузе",
		program_waiting: "Отложено",
		program_finished: "Готово",
		program_stopped: "Остановлено",
		program_off: "Выключено",
		done_at: "готово в {time}",
		title_done_at: "Готово в",
		minutes_left: "{value} мин",
		hours_left: "{value} ч",
		count_not_reachable: {
			one: "{count} не на связи",
			few: "{count} не на связи",
			many: "{count} не на связи",
			other: "{count} не на связи"
		},
		title_not_reachable: "Нет связи",
		device_not_reachable: "Нет связи",
		count_need_you: {
			one: "{count} требует внимания",
			few: "{count} требуют внимания",
			many: "{count} требуют внимания",
			other: "{count} требуют внимания"
		},
		need_you_names: {
			one: "нужно внимание: {names}",
			few: "нужно внимание: {names}",
			many: "нужно внимание: {names}",
			other: "нужно внимание: {names}"
		},
		title_needs_you: "Нужно ваше внимание",
		all_done: "Всё сделано",
		maintenance_due: "Пора провести обслуживание",
		part_left: "осталось {amount}",
		part_used: "отработано {amount}",
		needs_care: "Нужен уход",
		plant_moisture_low: "Почва слишком сухая",
		plant_moisture_high: "Почва слишком влажная",
		plant_conductivity_low: "Слишком мало питательных веществ",
		plant_conductivity_high: "Слишком много питательных веществ",
		plant_temperature_low: "Слишком низкая температура",
		plant_temperature_high: "Слишком высокая температура",
		plant_humidity_low: "Слишком сухой воздух",
		plant_humidity_high: "Слишком влажный воздух",
		plant_brightness_low: "Слишком мало света",
		plant_brightness_high: "Слишком много света",
		device_battery_low: "Низкий заряд батареи",
		all_closed: "Всё закрыто",
		count_watched: {
			one: "{count} под наблюдением",
			few: "{count} под наблюдением",
			many: "{count} под наблюдением",
			other: "{count} под наблюдением"
		},
		door_open: "Дверь открыта",
		window_open: "Окно открыто",
		door_lock_silent: "Нет связи с замком",
		door_opener_silent: "Нет связи с приводом",
		door_contact_silent: "Нет связи с датчиком открытия",
		without_area: "Другое",
		no_danger: "Опасности нет",
		danger_smoke: "Дым",
		danger_carbon_monoxide: "Угарный газ",
		danger_gas: "Газ",
		danger_moisture: "Вода",
		danger_alarm: "Тревога",
		topic_household: "Хозяйство",
		topic_security: "Безопасность",
		topic_home: "Дома",
		topics: "Категории",
		people: "Люди",
		at_home: "дома",
		away: "не дома",
		name_at_home: "{name} дома",
		name_away: "{name} не дома",
		count_at_home: {
			one: "{count} дома",
			few: "{count} дома",
			many: "{count} дома",
			other: "{count} дома"
		},
		nobody_home: "Никого нет дома",
		count_unsure: {
			one: "{count} под вопросом",
			few: "{count} под вопросом",
			many: "{count} под вопросом",
			other: "{count} под вопросом"
		},
		not_sure: "Нет уверенности",
		not_assigned: "Не распределено",
		assign_devices: "Распределите свои устройства по пространствам в Home Assistant, и эти пространства станут комнатами.",
		devices_without_room: {
			one: "{count} устройство без комнаты",
			few: "{count} устройства без комнаты",
			many: "{count} устройств без комнаты",
			other: "{count} устройства без комнаты"
		},
		done: "Сделано",
		reachable_again: "Снова на связи",
		detectors: "Датчики опасности",
		all_day: "Весь день",
		tomorrow: "Завтра",
		in_minutes: "через {value} мин",
		in_hours: "через {value} ч",
		today: "Сегодня",
		open_tasks: {
			one: "{count} невыполненная задача",
			few: "{count} невыполненные задачи",
			many: "{count} невыполненных задач",
			other: "{count} невыполненной задачи"
		},
		overdue: "Просрочено",
		no_date: "Без даты",
		nothing_planned: "Ничего не запланировано",
		no_open_tasks: "Невыполненных задач нет",
		calendar_unreadable: "Не удаётся прочитать один из календарей",
		tasks_unreadable: "Не удаётся прочитать задачи",
		list_unreadable: "Не удаётся прочитать этот список",
		next_days: "Ближайшие семь дней",
		more_events: {
			one: "и ещё {count}",
			few: "и ещё {count}",
			many: "и ещё {count}",
			other: "и ещё {count}"
		},
		more_tasks: {
			one: "и ещё {count}",
			few: "и ещё {count}",
			many: "и ещё {count}",
			other: "и ещё {count}"
		},
		more_hints: {
			one: "и ещё {count}",
			few: "и ещё {count}",
			many: "и ещё {count}",
			other: "и ещё {count}"
		},
		parts_and_more: {
			one: "{first} и ещё {count}",
			few: "{first} и ещё {count}",
			many: "{first} и ещё {count}",
			other: "{first} и ещё {count}"
		},
		sources_and_more: {
			one: "{first} и ещё {count}",
			few: "{first} и ещё {count}",
			many: "{first} и ещё {count}",
			other: "{first} и ещё {count}"
		},
		more_devices: {
			one: "и ещё {count}",
			few: "и ещё {count}",
			many: "и ещё {count}",
			other: "и ещё {count}"
		},
		leave_out: "Исключить",
		level_left: "Это остаток",
		level_used: "Это износ",
		add_switch: "Добавить переключатель",
		remove_switch: "Убрать переключатель",
		found: "Что найдено",
		found_note: "Панель выбрала это сама. Здесь видно почему, и выбор можно исправить. Ваши изменения сохраняются сразу. То, что вы здесь исключите, останется в своей комнате.",
		found_note_read: "Панель выбрала это сама. Здесь видно почему. Изменить выбор могут только администраторы.",
		found_note_read_by_hand: "Это находит автоматический выбор. Изменить его могут только администраторы. Новые плитки, карточки и страницы больше не появляются сами, потому что эту панель редактируют вручную.",
		found_note_editing: "Это находит автоматический выбор. Чтобы исправить его здесь, завершите редактирование панели.",
		found_note_fixed: "У этой панели нет собственных настроек, поэтому здесь ничего нельзя выбрать. Страница показывает, что находит автоматический выбор.",
		found_note_by_hand: "Это находит автоматический выбор. Его можно исправить, и ваше решение сразу подействует на карточки, которые есть на панели. Новые плитки, карточки и страницы больше не появляются сами, потому что теперь вы редактируете панель вручную.",
		found_no_tile: "На вашей панели нет ни плитки для этих устройств, ни списка «Безопасность» или «Хозяйство», который всегда показывал бы их. Всё, у чего есть комната, остаётся в ней.",
		found_no_tile_but_header: "На вашей панели нет ни плитки для этих устройств, ни списка «Безопасность» или «Хозяйство», который всегда показывал бы их. Всё, у чего есть комната, остаётся в ней. Когда этим устройствам понадобится ваше внимание, об этом сообщит шапка.",
		found_no_tile_but_header_and_hints: "На вашей панели нет ни плитки для этих устройств, ни списка «Безопасность» или «Хозяйство», который всегда показывал бы их. Всё, у чего есть комната, остаётся в ней. Когда этим устройствам понадобится ваше внимание, об этом сообщат шапка и карточка уведомлений.",
		found_alone: "Одно устройство не получает отдельной категории. Оно остаётся в своей комнате, а когда ему понадобится ваше внимание, об этом будет сказано на главной странице.",
		found_nothing: "Для категорий пока ничего не найдено. Стиральные машины, окна, растения, календари и тому подобное появятся здесь сами.",
		found_suggested: "Может пригодиться",
		found_suggested_note: "Панель распознала это, но не знает, хотите ли вы это видеть.",
		field_activity: "Активность",
		field_health: "Здоровье",
		field_technology: "Технологии",
		field_development: "Разработка",
		field_energy: "Энергия",
		field_media: "Медиа",
		field_environment: "Окружающая среда",
		found_recognised: "Распознано, страница появится позже",
		found_accepted: "Принято, страница появится позже",
		found_left_out_with_field: "Исключено вместе со своей темой",
		found_private_device: "Личное устройство",
		found_no_page: "Пока без страницы",
		found_browser: "Браузер, в котором открыта панель",
		found_browsers: {
			one: "{count} браузер",
			few: "{count} браузера",
			many: "{count} браузеров",
			other: "{count} браузера"
		},
		found_field_sources: {
			one: "{count} источник",
			few: "{count} источника",
			many: "{count} источников",
			other: "{count} источника"
		},
		found_field_devices: {
			one: "{count} устройство или проект",
			few: "{count} устройства или проекта",
			many: "{count} устройств или проектов",
			other: "{count} устройства или проекта"
		},
		found_integrations: {
			one: "{count} интеграция, {things}",
			few: "{count} интеграции, {things}",
			many: "{count} интеграций, {things}",
			other: "{count} интеграции, {things}"
		},
		found_measures: "Измеряет {what}, не подходит ни к одной категории",
		class_volume_storage: "уровень заполнения",
		class_volume: "объём",
		class_volume_flow_rate: "расход",
		class_water: "потребление воды",
		class_gas: "потребление газа",
		class_monetary: "затраты",
		class_ph: "pH",
		class_precipitation: "осадки",
		class_pressure: "давление",
		found_where: "К чему это относится?",
		leave_all_out: "Исключить всё",
		add_source: "Добавить",
		found_shown: "Показано",
		found_none: "Пока ничего",
		found_unsure: "Под вопросом",
		found_unsure_note: "Эти устройства панель распознала лишь частично, поэтому не использует их в категориях. Нажмите на название, чтобы посмотреть устройство.",
		found_sockets: "Розетки бытовой техники",
		found_sockets_note: "Эти розетки и выключатели измеряют мощность или управляют другими, которые её измеряют. Они сами включают и выключают технику или, возможно, питают её: они находятся в одной комнате с ней, либо у розетки или техники комната не указана. Пока вы не решите иначе, на их карточках нет переключателя, потому что одно нажатие может прервать программу. Если добавить переключатель на карточку, он срабатывает от одного нажатия, без подтверждения.",
		found_left_out: "Исключено",
		found_program: "Работает по программе",
		found_cleans: "Убирает автоматически",
		found_mows: "Косит газон автоматически",
		found_wears: "Есть сменные детали",
		found_part: "Сменная деталь",
		found_opens: "Может остаться открытым",
		found_guards: "Охраняет дом",
		found_danger: "Предупреждает об опасности",
		found_care: "Растение, которому нужен уход",
		found_events: "Календарь",
		found_tasks: "Список дел",
		found_person: "Человек",
		found_chosen: "Выбрано вами",
		found_read_left: "Считается остатком",
		found_read_used: "Считается износом",
		found_no_switch: "На карточке нет переключателя",
		found_has_switch: "На карточке есть переключатель",
		found_ask_level: "Это остаток ресурса детали или её износ? Остаток со временем уменьшается, износ растёт.",
		found_ask_building: "Это окно или дверь вашего дома? Возможно, это часть устройства, например холодильника или автомобиля.",
		found_ask_program: "Это бытовая техника, например стиральная машина? Возможно, это принтер или компьютер.",
		found_by_user: "Исключено вами",
		found_default_list: "Home Assistant создаёт этот список сам. Он появится на странице «Сегодня», как только будет календарь или другой список.",
		found_today_gone: "На вашей панели больше нет карточки на сегодня",
		found_too_many: "В этой службе их больше {count}, показаны только первые {count}",
		found_counting: "Номера недель и тому подобное исключены",
		found_only_counts: "Только считает дни, например рабочие, и не содержит ваших событий",
		found_schedule: "Расписание устройства, а не ваш календарь",
		found_mirror: "Здесь недоступно добавление или удаление задач, поэтому список, вероятно, лишь повторяет задачи другой службы",
		found_service: "Относится к службе, а не к устройству в вашем доме",
		found_topic_hidden: "Вы скрыли эту категорию в коде панели, в параметре topics: hide",
		found_no_topic: "Вы хотите это видеть, но подходящей категории пока нет",
		found_presence_automatic: "Автоматически",
		found_presence_asked: "Этот вспомогательный объект сообщает, есть ли кто-то дома. О ком речь? Исключите его, если он не относится ни к кому конкретно.",
		found_presence_for: "Теперь сообщает, дома ли {name}",
		found_helpers: {
			one: "{count} вспомогательный объект присутствия",
			few: "{count} вспомогательных объекта присутствия",
			many: "{count} вспомогательных объектов присутствия",
			other: "{count} вспомогательного объекта присутствия"
		},
		found_checking: "Источники проверяются",
		found_source: "Источник: {name}",
		found_combines: "Объединяет несколько источников",
		found_helper: "Вспомогательный объект присутствия",
		found_agreed: "Надёжные источники совпадают",
		found_steady: "Стабильно, изменений за 7 дней: {count}",
		found_used: "Используется автоматизацией или вспомогательным объектом",
		found_disputed: "Нет уверенности, источники противоречат друг другу",
		found_person_itself: "Человек в Home Assistant",
		found_source_unknown: "сейчас ничего не сообщает",
		found_source_stale: "больше суток нет нового местоположения",
		found_source_jumpy: {
			one: "меняется слишком часто, {count} раз за 7 дней",
			few: "меняется слишком часто, {count} раза за 7 дней",
			many: "меняется слишком часто, {count} раз за 7 дней",
			other: "меняется слишком часто, {count} раза за 7 дней"
		},
		found_source_no_history: "история короче двух дней",
		found_now_in: "Теперь показано здесь",
		found_now_without_tile: "Теперь учитывается, но без своей плитки",
		found_now_left_out: "Теперь исключено",
		found_with_device: "Исключено вместе с устройством",
		found_settled: "Решено другим вашим выбором",
		found_not_saved: "Не сохранено, см. ниже",
		found_yaml: "Эта панель хранится в файле YAML, который Home Assistant не может изменить. Добавьте это в свой файл в блок strategy:, заменив topics, если он там уже есть.",
		found_same_kind: "{things} одного типа",
		found_programs: {
			one: "{count} бытовой прибор",
			few: "{count} бытовых прибора",
			many: "{count} бытовых приборов",
			other: "{count} бытового прибора"
		},
		found_cleaners: {
			one: "{count} робот",
			few: "{count} робота",
			many: "{count} роботов",
			other: "{count} робота"
		},
		found_worn: {
			one: "{count} устройство со сменными деталями",
			few: "{count} устройства со сменными деталями",
			many: "{count} устройств со сменными деталями",
			other: "{count} устройства со сменными деталями"
		},
		found_parts: {
			one: "{count} сменная деталь",
			few: "{count} сменные детали",
			many: "{count} сменных деталей",
			other: "{count} сменной детали"
		},
		found_openings: {
			one: "{count} окно, дверь или замок",
			few: "{count} окна, двери или замка",
			many: "{count} окон, дверей или замков",
			other: "{count} окна, двери или замка"
		},
		found_alarms: {
			one: "{count} сигнализация",
			few: "{count} сигнализации",
			many: "{count} сигнализаций",
			other: "{count} сигнализации"
		},
		found_detectors: {
			one: "{count} датчик опасности",
			few: "{count} датчика опасности",
			many: "{count} датчиков опасности",
			other: "{count} датчика опасности"
		},
		found_plants: {
			one: "{count} растение",
			few: "{count} растения",
			many: "{count} растений",
			other: "{count} растения"
		},
		found_calendars: {
			one: "{count} календарь",
			few: "{count} календаря",
			many: "{count} календарей",
			other: "{count} календаря"
		},
		found_lists: {
			one: "{count} список дел",
			few: "{count} списка дел",
			many: "{count} списков дел",
			other: "{count} списка дел"
		},
		found_contacts: {
			one: "{count} датчик открытия",
			few: "{count} датчика открытия",
			many: "{count} датчиков открытия",
			other: "{count} датчика открытия"
		},
		found_socket_list: {
			one: "{count} розетка",
			few: "{count} розетки",
			many: "{count} розеток",
			other: "{count} розетки"
		},
		found_people: {
			one: "{count} человек",
			few: "{count} человека",
			many: "{count} человек",
			other: "{count} человека"
		},
		found_devices: {
			one: "{count} устройство",
			few: "{count} устройства",
			many: "{count} устройств",
			other: "{count} устройства"
		},
		found_entities: {
			one: "{count} объект",
			few: "{count} объекта",
			many: "{count} объектов",
			other: "{count} объекта"
		},
		further_values: {
			one: "Ещё {count} значение",
			few: "Ещё {count} значения",
			many: "Ещё {count} значений",
			other: "Ещё {count} значения"
		},
		of_integrations: {
			one: "{values} из {count} интеграции",
			few: "{values} из {count} интеграций",
			many: "{values} из {count} интеграций",
			other: "{values} из {count} интеграции"
		},
		and_without_integration: {
			one: "{values} и {count} без интеграции",
			few: "{values} и {count} без интеграции",
			many: "{values} и {count} без интеграции",
			other: "{values} и {count} без интеграции"
		},
		without_integration: "Без интеграции",
		found_rest_note: "Для категорий это не нужно. Сюда входят свет, отопление и другие устройства ваших комнат, и они остаются на своих местах. Остальное, например данные телефона, планшета или автомобиля, мало говорит о вашем доме и здесь только подсчитано. Это не ошибка.",
		found_link_note: "Посмотрите, почему что-то показано или исключено, и исправьте это.",
		found_unsaved: "Сначала сохраните изменения. Если открыть эту страницу, они пропадут.",
		room: "Комната",
		entity: "Объект",
		attribute: "Атрибут",
		attribute_note: "Если пусто — состояние",
		room_note: "Комнаты — это пространства с устройствами в Home Assistant",
		as_room: "Если пусто — как у комнаты",
		as_device: "Если пусто — как у устройства",
		room_color_note: "Если не выбрано — как у комнаты. В стилях «Небо», «Однотонный» и «Тема» цвета комнат не видны.",
		wide: "Вдвое шире",
		subtitle: "Вторая строка",
		subtitle_note: "Если пусто — что происходит в комнате, например «2 светильника включены»",
		subtitle_entity: "Вторая строка из объекта",
		subtitle_entity_note: "Показывается, пока текст выше пуст",
		hide_subtitle: "Скрыть вторую строку",
		value_entity: "Значение вверху справа",
		value_note: "Если пусто — температура в комнате",
		hide_value: "Скрыть значение",
		buttons: "Кнопки (если их нет — автоматический выбор)",
		hide_buttons: "Скрыть кнопки",
		buttons_take_over: "Взять автоматический выбор за основу",
		buttons_automatic: "Вернуть автоматический выбор",
		tap: "Нажатие",
		tap_room_note: "По умолчанию: открывает страницу комнаты, а если её нет — всплывающее окно с устройствами",
		tap_button_note: "По умолчанию: переключает свет, запускает сцену, скрипт или кнопку, а для всего остального открывает всплывающее окно. Долгое нажатие открывает окно в браузерах, которые его распознают.",
		tap_device_note: "По умолчанию: открывает всплывающее окно",
		device_name_note: "Если пусто — название устройства без названия комнаты",
		robots: "Все роботы",
		robots_note: "Роботы, которые пылесосят, моют пол или косят газон, согласно выбору на странице «Что найдено». Если выбрать устройства выше, этот параметр отключится.",
		full_name: "Показывать полное название",
		full_name_note: "Вместе с названием комнаты",
		device_color_note: "Если не выбрано — цвет устройства. В стилях «Однотонный» и «Тема» остаётся их собственный цвет.",
		hide_control: "Скрыть ползунок и кнопки",
		hide_control_note: "Переключатель останется",
		areas_note: "Если пусто — все комнаты",
		exclude: "Никогда не показывать",
		header_room_note: "Если пусто — приветствие и состояние всего дома",
		greeting_note: "Если пусто — приветствие",
		hide_date: "Скрыть дату",
		hide_chips: "Скрыть под заголовком",
		hide_chips_note: "Остальное появляется, когда есть что сообщить",
		chip_people: "Кто дома",
		chip_dark_mode: "Переключатель светлого и тёмного режима",
		chip_hints: "Уведомления (если их карточка ниже)",
		chip_problems: "Проблемы (без карточки уведомлений)",
		chip_openings: "Открытые окна и двери",
		chip_device: "Устройства, которые требуют внимания или не на связи",
		chip_batteries: "Разряженные батареи (без карточки уведомлений)",
		chip_temperature: "Температура",
		chip_humidity: "Влажность",
		chip_presence: "Присутствие",
		hints_card_note: "У этой карточки нет собственных настроек. Того, что вы исключите в настройках панели, не будет и здесь.",
		heading: "Заголовок",
		config_required: "нужно указать",
		config_view: "требует заголовка (title)",
		config_view_content: "требует либо карточек (cards), либо разделов (sections) и подходящего типа; тип panel и стратегии не поддерживаются",
		config_view_segment: "допускает только текст из латинских букв, цифр, \"-\" и \"_\", например energy; числа не подходят",
		config_view_reserved: "не может начинаться с \"room-\" или совпадать с путём категории, например topic-today; эти пути заняты комнатами и категориями",
		config_view_path: "встречается дважды; каждой странице нужен свой путь",
		config_style: "допускает только lamplight, rooms, sky, focus или theme",
		config_list: "допускает только список",
		config_color: "нужно указать в виде \"90, 160, 110\"",
		config_section: "допускает только имя или раздел с типом",
		config_section_name: "допускает только controls, members, upkeep, history, device или раздел с типом",
		config_section_type: "имеет неизвестный тип; используйте cards, entities или text",
		config_cards: "требует списка карточек",
		config_entities: "требует списка объектов, например light.kitchen",
		config_topics: "требует записей, например show, leave_out или hide",
		config_presence: "требует записей, например person.ada: binary_sensor.ada_home",
		config_fields: "требует записей, например development: show или health: leave_out",
		config_sources: "требует записей, например github: development или github: leave_out",
		config_hints: "требует записи leave_out",
		config_topic: "может содержать только today, household и security",
		config_bar: "требует записей, например hide или order",
		config_paths: "должно быть списком путей, например topic-today",
		config_text: "требует текста",
		config_flag: "допускает только true или false",
		config_entity: "требует объекта, например light.kitchen",
		config_areas: "требует списка идентификаторов пространств",
		config_action: "требует действия, например action: toggle",
		config_buttons: "требует списка записей с объектом",
		config_list_of: "допускает только список из:"
	};
})), 
// src/core/locales/sv.ts
hi, gi = e((() => {
	hi = {
		home: "Hem",
		rooms: "Rum",
		good_morning: "God morgon",
		good_afternoon: "Hej",
		good_evening: "God kväll",
		good_night: "God natt",
		lights: "Belysning",
		climate: "Klimat",
		covers: "Gardiner och persienner",
		media: "Media",
		devices: "Enheter",
		sensors: "Sensorer",
		no_robots: "Inga robotar just nu",
		no_devices_left: "Här finns ingen maskin eller robot kvar",
		devices_missing: "Välj enheter",
		room_missing: "Välj ett rum",
		room_unknown: "Det här rummet finns inte längre",
		room_empty: "Det här rummet är dolt eller har inga enheter att visa",
		all_good: "Allt är bra",
		switch_to_dark: "Byt till mörkt läge",
		switch_to_light: "Byt till ljust läge",
		count_batteries_low: {
			one: "{count} svagt batteri",
			other: "{count} svaga batterier"
		},
		title_batteries_low: {
			one: "Svagt batteri",
			other: "Svaga batterier"
		},
		count_problems: {
			one: "{count} problem",
			other: "{count} problem"
		},
		title_problems: {
			one: "Problem",
			other: "Problem"
		},
		lights_on: {
			one: "{count} lampa tänd",
			other: "{count} lampor tända"
		},
		title_lights_on: {
			one: "Tänd lampa",
			other: "Tända lampor"
		},
		count_open: {
			one: "{count} öppen",
			other: "{count} öppna"
		},
		title_open: "Öppet",
		count_hints: {
			one: "{count} meddelande",
			other: "{count} meddelanden"
		},
		no_hints: "Inga meddelanden just nu",
		count_suggestions: {
			one: "{count} förslag",
			other: "{count} förslag"
		},
		part_due: "{part}: dags för underhåll",
		show_less: "Visa färre",
		active_now: "Aktivt just nu",
		nothing_active: "Inget är aktivt just nu",
		all_lights_off: "Släck alla lampor",
		devices_on: {
			one: "{count} enhet på",
			other: "{count} enheter på"
		},
		all_off: "Allt är av",
		heating_on: "Värmen är på",
		climate_on: "Klimat på",
		media_on: "Media på",
		brightness: "Ljusstyrka",
		color_temperature: "Färgtemperatur",
		color: "Färg",
		color_orange: "Orange",
		color_red: "Röd",
		color_purple: "Lila",
		color_blue: "Blå",
		color_turquoise: "Turkos",
		color_green: "Grön",
		history: "Historik",
		controls: "Kontroller",
		single_lights: "Enskilda lampor",
		also_on_device: "Mer från den här enheten",
		close: "Stäng",
		back: "Tillbaka",
		more: "Detaljer i Home Assistant",
		presence_on: "Någon är här",
		presence_off: "Tomt",
		unavailable: "Otillgänglig",
		increase: "Varmare",
		decrease: "Svalare",
		card_failed: "Det här kortet kunde inte visas",
		now: "Nu",
		now_degrees: "Nu {value}",
		target_temperature: "Måltemperatur",
		heat_to: "Värm till",
		cool_to: "Kyl till",
		fan_speed: "Fläkthastighet",
		preset: "Förinställning",
		swing: "Luftriktning",
		position: "Position",
		tilt: "Lutning",
		open: "Öppna",
		close_cover: "Stäng",
		stop: "Stoppa",
		play: "Spela",
		pause: "Pausa",
		start: "Starta",
		previous: "Föregående",
		next: "Nästa",
		volume: "Volym",
		mute: "Stäng av ljudet",
		muted: "Ljudet av",
		louder: "Höj",
		quieter: "Sänk",
		source: "Källa",
		return_home: "Till laddstationen",
		locate: "Lokalisera",
		rooms_to_clean: "Städa enskilda rum",
		clean_rooms: "Städa valda rum",
		rooms_not_assigned: "Om du vill städa enskilda rum kopplar du dammsugarens rum till dina områden i dess inställningar i Home Assistant.",
		empty_dustbin: "Töm behållaren",
		wash_mop: "Tvätta moppen",
		dry_mop: "Torka moppen",
		clean_station: "Rengör stationen",
		upkeep: "Underhåll",
		part_replaced: "Nollställ",
		part_replaced_confirm: "Tryck igen",
		suction: "Sugkraft",
		battery: "Batteri",
		lock: "Lås",
		unlock: "Lås upp",
		unlock_confirm: "Tryck igen för att låsa upp",
		lock_needs_code: "Det här låset kräver en kod. Öppna detaljerna i Home Assistant för att styra det.",
		turn_on: "Slå på",
		turn_off: "Stäng av",
		turn_off_confirm: "Tryck igen för att stänga av",
		edit_popup: "Anpassa popupfönstret",
		applies_to: "Gäller för",
		only_this_device: "Bara den här enheten",
		all_of_kind: "Alla enheter av det här slaget",
		others_keep_own: "Enheter som behåller sitt eget innehåll",
		add_text: "Text",
		add_entities: "Entiteter",
		add_cards: "Kort",
		add_another_card: "Ett kort till",
		text: "Text",
		entities: "Entiteter",
		cards: "Kort",
		entities_by_line: "Entiteter, en per rad",
		heading_optional: "Rubrik (valfritt)",
		edit: "Redigera",
		remove: "Ta bort",
		move: "Flytta",
		show: "Visa",
		hide: "Dölj",
		reset: "Återställ till standard",
		save: "Spara",
		cancel: "Avbryt",
		discard: "Spara inte",
		keep_editing: "Fortsätt redigera",
		discard_question: "Vill du stänga utan att spara?",
		loading: "Läser in …",
		toggle_code: "Växla mellan formulär och kod",
		no_card_editor: "Kortredigeraren i Home Assistant är inte tillgänglig här.",
		section_empty: "Den här sektionen är fortfarande tom. Fyll den eller ta bort den.",
		save_failed: "Inte sparat",
		no_connection: "Det går inte att nå Home Assistant.",
		no_answer: "Home Assistant svarar inte. Ändringarna kan ha sparats ändå.",
		not_our_dashboard: "Den här sidan är inte längre en Full House-kontrollpanel.",
		code_invalid: "Koden för det här kortet är inte giltig än. Rätta den eller ta bort kortet.",
		yaml_dashboard: "Den här kontrollpanelen finns i en YAML-fil, som Home Assistant inte kan ändra. Ersätt popupfönstren i din fil med detta:",
		yaml_settings: "Den här kontrollpanelen finns i en YAML-fil, som Home Assistant inte kan ändra. Lägg detta på den översta nivån i din fil, i stället för ett befintligt block full_house:",
		dashboard_settings: "Inställningar för kontrollpanelen",
		strategy_description: "Bygger upp sig själv utifrån dina rum och enheter.",
		card_room_name: "Full House Rum",
		card_room_description: "Visar ett rum i en överblick med dess viktigaste enheter.",
		card_entity_name: "Full House Enhet",
		card_entity_description: "Visar en enhet med dess vanliga kontroll.",
		card_devices_name: "Full House Enhetslista",
		card_devices_description: "Visar en lista över enheter med deras brytare och reglage.",
		card_heading_name: "Full House Rubrik",
		card_heading_description: "Visar rubriken för en grupp kort.",
		card_header_name: "Full House Sidhuvud",
		card_header_description: "Visar en hälsning eller ett rum med det som är viktigt just nu.",
		card_active_name: "Full House Aktivt just nu",
		card_active_description: "Visar allt utom belysning som är i gång just nu.",
		card_hints_name: "Full House Meddelanden",
		card_hints_description: "Visar det som behöver dig: faror, fel, underhåll, växter och svaga batterier.",
		general: "Allmänt",
		title: "Rubrik",
		name: "Namn",
		icon: "Ikon",
		path: "Adress",
		style: "Stil",
		style_lamplight: "Lampsken – rummen lyser i skenet från sina lampor",
		style_rooms: "Rumsfärger – varje rum har sin egen",
		style_sky: "Himmel – mot himlen som den ser ut just då",
		style_focus: "Enkel – en färg för det som är på",
		style_theme: "Tema – i färgerna från ditt Home Assistant-tema",
		accent_color: "Färg på det som är på",
		standard_color: "Standardfärg",
		theme_color: "Använd temats färg i stället för lampornas",
		weather: "Väder",
		rooms_note: "Nya rum dyker upp av sig själva. När du har sorterat dem är det första störst.",
		rooms_note_taken_over: "Du ordnar själv rummen på kontrollpanelen. Namn, ikon och färg gäller för alla kort.",
		no_rooms: "Inga rum än. Koppla dina enheter till områden i Home Assistant.",
		room_color: "Färg (syns i Lampsken och Rumsfärger)",
		automatic_color: "Automatisk färg",
		sort_by_name: "Sortera efter namn",
		hidden_devices: "Dolda enheter",
		hidden_note: "De här entiteterna visas inte någonstans på kontrollpanelen.",
		hidden_note_taken_over: "De här entiteterna räknas inte och saknas i popupfönster och bland automatiska knappar. Från listor på dina sidor tar du bort dem själv.",
		left_out_hints: "Utelämnade meddelanden",
		left_out_hints_note: "Meddelanden om de här entiteterna visas inte, till exempel om ett batteri, en del eller en växt. Faror visas alltid.",
		pages_note: "Dina egna sidor. Menyraden längst ner visar dem också.",
		add_page: "Lägg till sida",
		new_page: "Ny sida",
		sections_note: "Den här sidan består av sektioner. Ändra innehållet i koden för kontrollpanelen.",
		popups: "Popupfönster",
		popups_note: "Här ändrar du rubrik och ikon. För att ändra innehållet öppnar du popupfönstret på kontrollpanelen och väljer ”Anpassa popupfönstret”.",
		add_popup_device: "Lägg till för en enhet",
		add_popup_kind: "Lägg till för alla enheter av ett slag",
		reset_content: "Återställ innehållet till standard",
		no_form: "Formuläret är inte tillgängligt här. Ändra inställningarna i koden för kontrollpanelen.",
		not_applied: "Den senaste ändringen gäller inte än: {details}",
		pages: "Sidor",
		bar: "Menyrad",
		bar_home: "Start",
		bar_note: "Menyraden längst ner växlar mellan de här sidorna. ”Start” är alltid först. En dold sida saknas bara i menyraden.",
		bar_empty: "Menyraden visas så snart det finns en sida utöver ”Start”.",
		default_order: "Standardordning",
		program: "Program",
		phase: "Fas",
		resume: "Återuppta",
		unloaded: "Tömd",
		program_running: "I gång",
		program_paused: "Pausad",
		program_waiting: "Startar senare",
		program_finished: "Klar",
		program_stopped: "Stoppad",
		program_off: "Av",
		done_at: "klar kl. {time}",
		title_done_at: "Klar kl.",
		minutes_left: "{value} min",
		hours_left: "{value} tim",
		count_not_reachable: {
			one: "{count} kan inte nås",
			other: "{count} kan inte nås"
		},
		title_not_reachable: "Kan inte nås",
		device_not_reachable: "Kan inte nås",
		count_need_you: {
			one: "{count} behöver dig",
			other: "{count} behöver dig"
		},
		need_you_names: {
			one: "behöver dig: {names}",
			other: "behöver dig: {names}"
		},
		title_needs_you: "Behöver dig",
		all_done: "Allt klart",
		maintenance_due: "Dags för underhåll",
		part_left: "{amount} kvar",
		part_used: "{amount} förbrukat",
		needs_care: "Behöver skötsel",
		plant_moisture_low: "För torr jord",
		plant_moisture_high: "För blöt jord",
		plant_conductivity_low: "För lite näring",
		plant_conductivity_high: "För mycket näring",
		plant_temperature_low: "För låg temperatur",
		plant_temperature_high: "För hög temperatur",
		plant_humidity_low: "För låg luftfuktighet",
		plant_humidity_high: "För hög luftfuktighet",
		plant_brightness_low: "För lite ljus",
		plant_brightness_high: "För mycket ljus",
		device_battery_low: "Svagt batteri",
		all_closed: "Allt är stängt",
		count_watched: {
			one: "{count} övervakas",
			other: "{count} övervakas"
		},
		door_open: "Dörren är öppen",
		window_open: "Fönstret är öppet",
		door_lock_silent: "Låset kan inte nås",
		door_opener_silent: "Portöppnaren kan inte nås",
		door_contact_silent: "Magnetkontakten kan inte nås",
		without_area: "Övrigt",
		no_danger: "Ingen fara",
		danger_smoke: "Rök",
		danger_carbon_monoxide: "Kolmonoxid",
		danger_gas: "Gas",
		danger_moisture: "Vatten",
		danger_alarm: "Larm",
		topic_household: "Hushåll",
		topic_security: "Säkerhet",
		topic_home: "Hemma",
		topics: "Ämnen",
		people: "Personer",
		at_home: "hemma",
		away: "borta",
		name_at_home: "{name} är hemma",
		name_away: "{name} är borta",
		count_at_home: {
			one: "{count} hemma",
			other: "{count} hemma"
		},
		nobody_home: "Ingen hemma",
		count_unsure: {
			one: "{count} osäker",
			other: "{count} osäkra"
		},
		not_sure: "Inte säkert",
		not_assigned: "Utan område",
		assign_devices: "Koppla dina enheter till områden i Home Assistant, så blir de till rum.",
		devices_without_room: {
			one: "{count} enhet utan rum",
			other: "{count} enheter utan rum"
		},
		done: "Klar",
		reachable_again: "Kan nås igen",
		detectors: "Detektorer",
		all_day: "Heldag",
		tomorrow: "I morgon",
		in_minutes: "om {value} min",
		in_hours: "om {value} tim",
		today: "I dag",
		open_tasks: {
			one: "{count} uppgift kvar",
			other: "{count} uppgifter kvar"
		},
		overdue: "Försenat",
		no_date: "Inget datum",
		nothing_planned: "Inget planerat",
		no_open_tasks: "Inga uppgifter kvar",
		calendar_unreadable: "En kalender kan inte läsas",
		tasks_unreadable: "Uppgifterna kan inte läsas",
		list_unreadable: "Den här listan kan inte läsas",
		next_days: "Kommande sju dagar",
		more_events: {
			one: "och {count} till",
			other: "och {count} till"
		},
		more_tasks: {
			one: "och {count} till",
			other: "och {count} till"
		},
		more_hints: {
			one: "och {count} till",
			other: "och {count} till"
		},
		parts_and_more: {
			one: "{first} och {count} till",
			other: "{first} och {count} till"
		},
		sources_and_more: {
			one: "{first} och {count} till",
			other: "{first} och {count} till"
		},
		more_devices: {
			one: "och {count} till",
			other: "och {count} till"
		},
		leave_out: "Utelämna",
		level_left: "Det som är kvar",
		level_used: "Det som är förbrukat",
		add_switch: "Lägg till en brytare",
		remove_switch: "Ta bort brytaren",
		found: "Vad som hittades",
		found_note: "Kontrollpanelen har valt detta själv. Här ser du varför, och du kan rätta det. Ditt val sparas direkt. Det du utelämnar här finns kvar i sitt rum.",
		found_note_read: "Kontrollpanelen har valt detta själv. Här ser du varför. Bara administratörer kan ändra det.",
		found_note_read_by_hand: "Detta är vad det automatiska urvalet hittar. Bara administratörer kan ändra det. Nya brickor, kort och sidor dyker inte längre upp av sig själva, eftersom den här kontrollpanelen redigeras för hand.",
		found_note_editing: "Detta är vad det automatiska urvalet hittar. Avsluta redigeringen av kontrollpanelen för att rätta det här.",
		found_note_fixed: "Den här kontrollpanelen har inga egna inställningar, så här går det inte att välja något. Sidan visar vad det automatiska urvalet hittar.",
		found_note_by_hand: "Detta är vad det automatiska urvalet hittar. Du kan rätta det, och ditt val gäller direkt för de kort som finns på din kontrollpanel. Nya brickor, kort och sidor dyker inte längre upp av sig själva, eftersom du nu redigerar den för hand.",
		found_no_tile: "Din kontrollpanel har ingen bricka för de här enheterna, och ingen lista från Säkerhet eller Hushåll som alltid visar dem. Det som har ett rum finns kvar där.",
		found_no_tile_but_header: "Din kontrollpanel har ingen bricka för de här enheterna, och ingen lista från Säkerhet eller Hushåll som alltid visar dem. Det som har ett rum finns kvar där. Sidhuvudet säger till när de här enheterna behöver dig.",
		found_no_tile_but_header_and_hints: "Din kontrollpanel har ingen bricka för de här enheterna, och ingen lista från Säkerhet eller Hushåll som alltid visar dem. Det som har ett rum finns kvar där. Sidhuvudet och kortet med meddelanden säger till när de här enheterna behöver dig.",
		found_alone: "En ensam enhet får inget eget ämne. Den finns kvar i sitt rum, och på startsidan står det när den behöver dig.",
		found_nothing: "Inget har hittats för ämnena än. Tvättmaskiner, fönster, växter, kalendrar och liknande dyker upp här av sig själva.",
		found_suggested: "Kan vara användbart",
		found_suggested_note: "Kontrollpanelen kände igen det här, men vet inte om du vill se det.",
		field_activity: "Aktivitet",
		field_health: "Hälsa",
		field_technology: "Teknik",
		field_development: "Utveckling",
		field_energy: "Energi",
		field_media: "Media",
		field_environment: "Miljö",
		found_recognised: "Igenkänt, sidan kommer senare",
		found_accepted: "Godkänt, sidan kommer senare",
		found_left_out_with_field: "Utelämnat tillsammans med sin kategori",
		found_private_device: "En privat enhet",
		found_no_page: "Ännu utan sida",
		found_browser: "En webbläsare som visar kontrollpanelen",
		found_browsers: {
			one: "{count} webbläsare",
			other: "{count} webbläsare"
		},
		found_field_sources: {
			one: "{count} källa",
			other: "{count} källor"
		},
		found_field_devices: {
			one: "{count} enhet eller projekt",
			other: "{count} enheter eller projekt"
		},
		found_integrations: {
			one: "{count} integration, {things}",
			other: "{count} integrationer, {things}"
		},
		found_measures: "Mäter {what}, passar inte i något ämne",
		class_volume_storage: "fyllnadsnivå",
		class_volume: "volym",
		class_volume_flow_rate: "flöde",
		class_water: "vattenförbrukning",
		class_gas: "gasförbrukning",
		class_monetary: "kostnader",
		class_ph: "pH-värde",
		class_precipitation: "nederbörd",
		class_pressure: "tryck",
		found_where: "Var hör det hemma?",
		leave_all_out: "Utelämna alla",
		add_source: "Lägg till",
		found_shown: "Visas",
		found_none: "Inget än så länge",
		found_unsure: "Osäkert",
		found_unsure_note: "Kontrollpanelen kände bara delvis igen de här och använder dem därför inte i ämnena. Tryck på ett namn för att titta på enheten.",
		found_sockets: "Maskinernas eluttag",
		found_sockets_note: "De här uttagen och brytarna mäter effekt, eller styr andra som gör det. De slår själva på och av en maskin, eller försörjer kanske en, eftersom båda finns i samma rum eller en av dem saknar rum. Om du inte väljer något har deras kort ingen brytare, eftersom ett enda tryck skulle kunna avbryta ett program. Med en brytare på kortet slår ett tryck av eller på utan att fråga.",
		found_left_out: "Utelämnat",
		found_program: "Kör ett program",
		found_cleans: "Städar själv",
		found_mows: "Klipper själv",
		found_wears: "Har slitdelar",
		found_part: "Slitdel",
		found_opens: "Kan stå öppet",
		found_guards: "Vaktar hemmet",
		found_danger: "Varnar för fara",
		found_care: "En växt att sköta om",
		found_events: "Kalender",
		found_tasks: "Att-göra-lista",
		found_person: "Person",
		found_chosen: "Valt av dig",
		found_read_left: "Tolkas som det som är kvar",
		found_read_used: "Tolkas som det som är förbrukat",
		found_no_switch: "Ingen brytare på kortet",
		found_has_switch: "Brytare på kortet",
		found_ask_level: "Är detta vad som är kvar av delen, eller vad som är förbrukat? Det som är kvar minskar med tiden, det som är förbrukat ökar.",
		found_ask_building: "Är detta ett fönster eller en dörr i ditt hem? Det kan också höra till en enhet, till exempel ett kylskåp eller en bil.",
		found_ask_program: "Är detta en hushållsmaskin, till exempel en tvättmaskin? Det kan också vara en skrivare eller en dator.",
		found_by_user: "Utelämnat av dig",
		found_default_list: "Home Assistant skapar den här listan på egen hand. Den visas under I dag så snart det finns en kalender eller en annan lista.",
		found_today_gone: "Din kontrollpanel har inte längre något kort för i dag",
		found_too_many: "Den här tjänsten har fler än {count} sådana, och bara de första {count} visas",
		found_counting: "Veckonummer och liknande är utelämnade",
		found_only_counts: "Räknar bara dagar, till exempel arbetsdagar, och har inga av dina händelser",
		found_schedule: "En enhets schema, inte en av dina kalendrar",
		found_mirror: "Här går det inte att både lägga till och ta bort uppgifter, så listan upprepar troligen bara uppgifterna från en annan tjänst",
		found_service: "Hör till en tjänst, inte till en enhet i ditt hem",
		found_topic_hidden: "Du har dolt det här ämnet i koden för kontrollpanelen, under topics: hide",
		found_no_topic: "Du vill se detta, men det finns inget ämne för det än",
		found_presence_automatic: "Automatiskt",
		found_presence_asked: "Den här hjälparen säger om någon är hemma. Vem gäller det? Utelämna den om den inte gäller någon särskild.",
		found_presence_for: "Säger nu om {name} är hemma",
		found_helpers: {
			one: "{count} hjälpare för närvaro",
			other: "{count} hjälpare för närvaro"
		},
		found_checking: "Källorna kontrolleras",
		found_source: "Källa: {name}",
		found_combines: "Kombinerar flera källor",
		found_helper: "En hjälpare för närvaro",
		found_agreed: "De pålitliga källorna är överens",
		found_steady: "Stabil, ändringar på 7 dagar: {count}",
		found_used: "Används av en automation eller en hjälpare",
		found_disputed: "Inte säkert, källorna säger emot varandra",
		found_person_itself: "Person i Home Assistant",
		found_source_unknown: "säger inget just nu",
		found_source_stale: "ingen ny plats på mer än ett dygn",
		found_source_jumpy: {
			one: "ändras för ofta, {count} gång på 7 dagar",
			other: "ändras för ofta, {count} gånger på 7 dagar"
		},
		found_source_no_history: "mindre än två dagars historik",
		found_now_in: "Visas nu i",
		found_now_without_tile: "Nu med, utan egen bricka",
		found_now_left_out: "Nu utelämnat",
		found_with_device: "Utelämnat tillsammans med sin enhet",
		found_settled: "Avgjort genom ett annat val",
		found_not_saved: "Inte sparat, se nedan",
		found_yaml: "Den här kontrollpanelen finns i en YAML-fil, som Home Assistant inte kan ändra. Lägg detta i din fil under strategy:, i stället för topics om det redan finns där.",
		found_same_kind: "{things} av samma slag",
		found_programs: {
			one: "{count} maskin",
			other: "{count} maskiner"
		},
		found_cleaners: {
			one: "{count} robot",
			other: "{count} robotar"
		},
		found_worn: {
			one: "{count} enhet med slitdelar",
			other: "{count} enheter med slitdelar"
		},
		found_parts: {
			one: "{count} slitdel",
			other: "{count} slitdelar"
		},
		found_openings: {
			one: "{count} fönster, dörr eller lås",
			other: "{count} fönster, dörrar och lås"
		},
		found_alarms: {
			one: "{count} larmsystem",
			other: "{count} larmsystem"
		},
		found_detectors: {
			one: "{count} detektor",
			other: "{count} detektorer"
		},
		found_plants: {
			one: "{count} växt",
			other: "{count} växter"
		},
		found_calendars: {
			one: "{count} kalender",
			other: "{count} kalendrar"
		},
		found_lists: {
			one: "{count} att-göra-lista",
			other: "{count} att-göra-listor"
		},
		found_contacts: {
			one: "{count} magnetkontakt",
			other: "{count} magnetkontakter"
		},
		found_socket_list: {
			one: "{count} eluttag",
			other: "{count} eluttag"
		},
		found_people: {
			one: "{count} person",
			other: "{count} personer"
		},
		found_devices: {
			one: "{count} enhet",
			other: "{count} enheter"
		},
		found_entities: {
			one: "{count} entitet",
			other: "{count} entiteter"
		},
		further_values: {
			one: "{count} värde till",
			other: "{count} värden till"
		},
		of_integrations: {
			one: "{values} från {count} integration",
			other: "{values} från {count} integrationer"
		},
		and_without_integration: {
			one: "{values} och {count} utan integration",
			other: "{values} och {count} utan integration"
		},
		without_integration: "Utan integration",
		found_rest_note: "De här har ämnena ingen användning för. Lampor, värme och andra enheter i dina rum hör dit och finns kvar i rummen. Resten, till exempel värden från en telefon, en surfplatta eller en bil, säger inte mycket om ditt hem och tas här bara med i räkningen. Det är inget fel.",
		found_link_note: "Se varför något visas eller utelämnas, och rätta det.",
		found_unsaved: "Spara dina ändringar först. De går förlorade när du öppnar den här sidan.",
		room: "Rum",
		entity: "Entitet",
		attribute: "Attribut",
		attribute_note: "Tomt: tillståndet",
		room_note: "Rummen är de områden i Home Assistant som har enheter",
		as_room: "Tomt: som i rummet",
		as_device: "Tomt: som på enheten",
		room_color_note: "Utan val: som i rummet. Stilarna Himmel, Enkel och Tema visar inga rumsfärger.",
		wide: "Dubbelt så brett",
		subtitle: "Andra raden",
		subtitle_note: "Tomt: vad som är i gång i rummet, till exempel ”2 lampor tända”",
		subtitle_entity: "Andra raden från en entitet",
		subtitle_entity_note: "Visas så länge texten ovanför är tom",
		hide_subtitle: "Dölj den andra raden",
		value_entity: "Värde uppe till höger",
		value_note: "Tomt: rummets temperatur",
		hide_value: "Dölj värdet",
		buttons: "Knappar (utan egna: automatiskt urval)",
		hide_buttons: "Dölj knapparna",
		buttons_take_over: "Utgå från det automatiska urvalet",
		buttons_automatic: "Tillbaka till automatiskt",
		tap: "Tryck",
		tap_room_note: "Standard: öppnar rummets sida, eller ett popupfönster med dess enheter om det inte finns någon sida",
		tap_button_note: "Standard: tänder eller släcker en lampa, kör en scen, ett skript eller en knapp och öppnar popupfönstret för allt annat. Håll nere för att öppna popupfönstret i webbläsare som känner av det.",
		tap_device_note: "Standard: öppnar popupfönstret",
		device_name_note: "Tomt: enhetens namn, utan rummets",
		robots: "Alla robotar",
		robots_note: "Robotarna som dammsuger, moppar eller klipper gräs, enligt valen under ”Vad som hittades”. Om du väljer enheter ovan stängs detta av.",
		full_name: "Visa hela namnet",
		full_name_note: "Även när rummets namn ingår",
		device_color_note: "Utan val: enhetens färg. Stilarna Enkel och Tema behåller sin egen färg.",
		hide_control: "Dölj reglage och knappar",
		hide_control_note: "Brytaren finns kvar",
		areas_note: "Tomt: alla rum",
		exclude: "Visa aldrig",
		header_room_note: "Tomt: hälsningen och läget i hela hemmet",
		greeting_note: "Tomt: hälsningen",
		hide_date: "Dölj datumet",
		hide_chips: "Visa inte under rubriken",
		hide_chips_note: "De andra visas när de har något att säga",
		chip_people: "Vem som är hemma",
		chip_dark_mode: "Växling mellan ljust och mörkt",
		chip_hints: "Meddelanden (när deras kort finns längre ner)",
		chip_problems: "Problem (utan kortet med meddelanden)",
		chip_openings: "Öppna fönster och dörrar",
		chip_device: "Enheter som behöver dig eller inte kan nås",
		chip_batteries: "Svaga batterier (utan kortet med meddelanden)",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfuktighet",
		chip_presence: "Närvaro",
		hints_card_note: "Det här kortet har inga egna inställningar. Det du utelämnar i kontrollpanelens inställningar saknas även här.",
		heading: "Rubrik",
		config_required: "saknas",
		config_view: "behöver en titel (title)",
		config_view_content: "behöver antingen kort (cards) eller sektioner (sections), och en typ som passar; paneler och strategier går inte",
		config_view_segment: "måste vara en text av bokstäver (utan å, ä och ö), siffror, \"-\" och \"_\", till exempel energi; tal går inte",
		config_view_reserved: "får inte börja med \"room-\" eller tillhöra ett ämne, till exempel topic-today; de sökvägarna hör till rummen och ämnena",
		config_view_path: "används två gånger; varje sida behöver en egen sökväg",
		config_style: "måste vara lamplight, rooms, sky, focus eller theme",
		config_list: "måste vara en lista",
		config_color: "måste se ut så här: \"90, 160, 110\"",
		config_section: "måste vara ett namn eller en sektion med en typ",
		config_section_name: "måste vara controls, members, upkeep, history, device eller en sektion med en typ",
		config_section_type: "har en okänd typ; använd cards, entities eller text",
		config_cards: "behöver en lista med kort",
		config_entities: "behöver en lista med entiteter, till exempel light.kitchen",
		config_topics: "behöver poster som show, leave_out eller hide",
		config_presence: "behöver poster som person.ada: binary_sensor.ada_home",
		config_fields: "behöver poster som development: show eller health: leave_out",
		config_sources: "behöver poster som github: development eller github: leave_out",
		config_hints: "behöver en post leave_out",
		config_topic: "får bara innehålla today, household och security",
		config_bar: "behöver poster som hide eller order",
		config_paths: "måste vara en lista med sökvägar som topic-today",
		config_text: "behöver en text",
		config_flag: "måste vara true eller false",
		config_entity: "behöver en entitet, till exempel light.kitchen",
		config_areas: "behöver en lista med områdes-id:n",
		config_action: "behöver en åtgärd, till exempel action: toggle",
		config_buttons: "behöver en lista med poster som har en entitet",
		config_list_of: "måste vara en lista med:"
	};
})), 
// src/core/locales/uk.ts
_i, vi = e((() => {
	_i = {
		home: "Дім",
		rooms: "Кімнати",
		good_morning: "Доброго ранку",
		good_afternoon: "Добрий день",
		good_evening: "Добрий вечір",
		good_night: "Доброї ночі",
		lights: "Світло",
		climate: "Клімат",
		covers: "Штори й жалюзі",
		media: "Медіа",
		devices: "Пристрої",
		sensors: "Датчики",
		no_robots: "Зараз роботів немає",
		no_devices_left: "Тут більше немає ні техніки, ні роботів",
		devices_missing: "Виберіть пристрої",
		room_missing: "Виберіть кімнату",
		room_unknown: "Цієї кімнати більше немає",
		room_empty: "Цю кімнату приховано, або в ній немає пристроїв для показу",
		all_good: "Усе гаразд",
		switch_to_dark: "Увімкнути темний режим",
		switch_to_light: "Увімкнути світлий режим",
		count_batteries_low: {
			one: "{count} батарея розряджена",
			few: "{count} батареї розряджені",
			many: "{count} батарей розряджено",
			other: "{count} батареї розряджено"
		},
		title_batteries_low: {
			one: "Низький заряд",
			few: "Низький заряд",
			many: "Низький заряд",
			other: "Низький заряд"
		},
		count_problems: {
			one: "{count} проблема",
			few: "{count} проблеми",
			many: "{count} проблем",
			other: "{count} проблеми"
		},
		title_problems: {
			one: "Є проблеми",
			few: "Є проблеми",
			many: "Є проблеми",
			other: "Є проблеми"
		},
		lights_on: {
			one: "{count} світильник увімкнено",
			few: "{count} світильники ввімкнено",
			many: "{count} світильників увімкнено",
			other: "{count} світильника ввімкнено"
		},
		title_lights_on: {
			one: "Світло ввімкнено",
			few: "Світло ввімкнено",
			many: "Світло ввімкнено",
			other: "Світло ввімкнено"
		},
		count_open: {
			one: "{count} відчинено",
			few: "{count} відчинено",
			many: "{count} відчинено",
			other: "{count} відчинено"
		},
		title_open: "Відчинено",
		count_hints: {
			one: "{count} сповіщення",
			few: "{count} сповіщення",
			many: "{count} сповіщень",
			other: "{count} сповіщення"
		},
		no_hints: "Зараз сповіщень немає",
		count_suggestions: {
			one: "{count} пропозиція",
			few: "{count} пропозиції",
			many: "{count} пропозицій",
			other: "{count} пропозиції"
		},
		part_due: "{part}: час обслужити",
		show_less: "Показати менше",
		active_now: "Зараз увімкнено",
		nothing_active: "Зараз нічого не ввімкнено",
		all_lights_off: "Вимкнути все світло",
		devices_on: {
			one: "{count} пристрій увімкнено",
			few: "{count} пристрої ввімкнено",
			many: "{count} пристроїв увімкнено",
			other: "{count} пристрою ввімкнено"
		},
		all_off: "Усе вимкнено",
		heating_on: "Опалення працює",
		climate_on: "Клімат увімкнено",
		media_on: "Медіа ввімкнено",
		brightness: "Яскравість",
		color_temperature: "Колірна температура",
		color: "Колір",
		color_orange: "Помаранчевий",
		color_red: "Червоний",
		color_purple: "Фіолетовий",
		color_blue: "Синій",
		color_turquoise: "Бірюзовий",
		color_green: "Зелений",
		history: "Історія",
		controls: "Керування",
		single_lights: "Окремі світильники",
		also_on_device: "Інше на цьому пристрої",
		close: "Закрити",
		back: "Назад",
		more: "Докладніше в Home Assistant",
		presence_on: "Є люди",
		presence_off: "Нікого немає",
		unavailable: "Недоступно",
		increase: "Тепліше",
		decrease: "Прохолодніше",
		card_failed: "Не вдалося показати цю картку",
		now: "Зараз",
		now_degrees: "Зараз {value}",
		target_temperature: "Задана температура",
		heat_to: "Нагрівати до",
		cool_to: "Охолоджувати до",
		fan_speed: "Швидкість вентилятора",
		preset: "Пресет",
		swing: "Напрямок повітря",
		position: "Положення",
		tilt: "Нахил",
		open: "Відкрити",
		close_cover: "Закрити",
		stop: "Зупинити",
		play: "Відтворити",
		pause: "Пауза",
		start: "Запустити",
		previous: "Попередній трек",
		next: "Наступний трек",
		volume: "Гучність",
		mute: "Вимкнути звук",
		muted: "Звук вимкнено",
		louder: "Гучніше",
		quieter: "Тихіше",
		source: "Джерело",
		return_home: "Повернути на док-станцію",
		locate: "Знайти",
		rooms_to_clean: "Прибирання окремих кімнат",
		clean_rooms: "Прибрати вибрані кімнати",
		rooms_not_assigned: "Щоб прибирати окремі кімнати, пов’яжіть кімнати пилососа зі своїми приміщеннями в його налаштуваннях у Home Assistant.",
		empty_dustbin: "Очистити контейнер",
		wash_mop: "Промити швабру",
		dry_mop: "Висушити швабру",
		clean_station: "Очистити станцію",
		upkeep: "Обслуговування",
		part_replaced: "Скинути",
		part_replaced_confirm: "Торкніться ще раз",
		suction: "Потужність всмоктування",
		battery: "Батарея",
		lock: "Заблокувати",
		unlock: "Розблокувати",
		unlock_confirm: "Торкніться ще раз, щоб розблокувати",
		lock_needs_code: "Цей замок потребує коду. Щоб керувати ним, відкрийте «Докладніше в Home Assistant».",
		turn_on: "Увімкнути",
		turn_off: "Вимкнути",
		turn_off_confirm: "Торкніться ще раз, щоб вимкнути",
		edit_popup: "Налаштувати спливне вікно",
		applies_to: "Діє на",
		only_this_device: "Лише цей пристрій",
		all_of_kind: "Усі пристрої цього типу",
		others_keep_own: "Пристрої, які збережуть власний вміст",
		add_text: "Текст",
		add_entities: "Сутності",
		add_cards: "Картка",
		add_another_card: "Ще одна картка",
		text: "Текст",
		entities: "Сутності",
		cards: "Картка",
		entities_by_line: "Сутності, по одній у рядку",
		heading_optional: "Заголовок (необов’язково)",
		edit: "Редагувати",
		remove: "Видалити",
		move: "Перемістити",
		show: "Показати",
		hide: "Сховати",
		reset: "Скинути до типових налаштувань",
		save: "Зберегти",
		cancel: "Скасувати",
		discard: "Не зберігати",
		keep_editing: "Продовжити редагування",
		discard_question: "Закрити без збереження змін?",
		loading: "Завантаження…",
		toggle_code: "Перемкнути між формою та кодом",
		no_card_editor: "Редактор карток Home Assistant тут недоступний.",
		section_empty: "Цей розділ поки що порожній. Заповніть його або видаліть.",
		save_failed: "Не збережено",
		no_connection: "Немає зв’язку з Home Assistant.",
		no_answer: "Home Assistant не відповідає. Можливо, зміни все ж збережено.",
		not_our_dashboard: "Ця сторінка більше не є панеллю Full House.",
		code_invalid: "У коді цієї картки поки що є помилка. Виправте його або видаліть картку.",
		yaml_dashboard: "Ця панель зберігається у файлі YAML, який Home Assistant не може змінити. Замініть спливні вікна у своєму файлі на це:",
		yaml_settings: "Ця панель зберігається у файлі YAML, який Home Assistant не може змінити. Додайте це на верхній рівень свого файлу, замінивши блок full_house:, якщо він там уже є:",
		dashboard_settings: "Налаштування панелі",
		strategy_description: "Сама складається з ваших кімнат і пристроїв.",
		card_room_name: "Full House: кімната",
		card_room_description: "Показує кімнату та її найважливіші пристрої.",
		card_entity_name: "Full House: пристрій",
		card_entity_description: "Показує один пристрій зі звичним керуванням.",
		card_devices_name: "Full House: список пристроїв",
		card_devices_description: "Показує список пристроїв із перемикачами та регуляторами.",
		card_heading_name: "Full House: заголовок",
		card_heading_description: "Показує назву групи карток.",
		card_header_name: "Full House: шапка",
		card_header_description: "Показує привітання або кімнату й те, що важливо просто зараз.",
		card_active_name: "Full House: зараз увімкнено",
		card_active_description: "Показує все, що зараз працює, крім світла.",
		card_hints_name: "Full House: сповіщення",
		card_hints_description: "Показує, що потребує уваги: небезпеки, несправності, обслуговування, рослини й розряджені батареї.",
		general: "Загальні",
		title: "Заголовок",
		name: "Назва",
		icon: "Значок",
		path: "Адреса",
		style: "Стиль",
		style_lamplight: "Світло ламп — кімнати сяють світлом своїх ламп",
		style_rooms: "Кольори кімнат — кожна кімната має власний",
		style_sky: "Небо — на тлі неба цієї пори доби",
		style_focus: "Однотонний — один колір для всього ввімкненого",
		style_theme: "Тема — у кольорах вашої теми Home Assistant",
		accent_color: "Колір усього ввімкненого",
		standard_color: "Стандартний колір",
		theme_color: "Використовувати колір теми замість кольорів ламп",
		weather: "Погода",
		rooms_note: "Нові кімнати з’являються самі. Щойно ви їх упорядкуєте, перша стане найбільшою.",
		rooms_note_taken_over: "Кімнати на панелі ви розташовуєте самі. Назва, значок і колір діють для всіх карток.",
		no_rooms: "Кімнат поки що немає. Розподіліть свої пристрої за приміщеннями в Home Assistant.",
		room_color: "Колір (видно у стилях «Світло ламп» і «Кольори кімнат»)",
		automatic_color: "Автоматичний колір",
		sort_by_name: "Сортувати за назвою",
		hidden_devices: "Приховані пристрої",
		hidden_note: "Ці сутності ніде не з’являються на панелі.",
		hidden_note_taken_over: "Цих сутностей немає в лічильниках, спливних вікнах і автоматичних кнопках. Зі списків на своїх сторінках видаліть їх самі.",
		left_out_hints: "Вилучені сповіщення",
		left_out_hints_note: "Сповіщення про ці сутності не з’являються, наприклад про батарею, деталь чи рослину. Про небезпеку повідомляється завжди.",
		pages_note: "Ваші власні сторінки. Смуга внизу теж показує їх.",
		add_page: "Додати сторінку",
		new_page: "Нова сторінка",
		sections_note: "Ця сторінка складається з розділів. Її вміст можна змінити в коді панелі.",
		popups: "Спливні вікна",
		popups_note: "Тут можна змінити заголовок і значок. Щоб змінити вміст, відкрийте вікно на панелі й виберіть «Налаштувати спливне вікно».",
		add_popup_device: "Додати для пристрою",
		add_popup_kind: "Додати для всіх пристроїв одного типу",
		reset_content: "Повернути типовий вміст",
		no_form: "Форма тут недоступна. Змініть налаштування в коді панелі.",
		not_applied: "Остання зміна ще не діє: {details}",
		pages: "Сторінки",
		bar: "Смуга",
		bar_home: "Головна",
		bar_note: "Смуга внизу перемикає між цими сторінками. «Головна» завжди перша. Прихованої сторінки немає лише на смузі.",
		bar_empty: "Смуга з’явиться, щойно крім сторінки «Головна» буде ще одна.",
		default_order: "Типовий порядок",
		program: "Програма",
		phase: "Етап",
		resume: "Продовжити",
		unloaded: "Розвантажено",
		program_running: "Працює",
		program_paused: "На паузі",
		program_waiting: "Відкладено",
		program_finished: "Готово",
		program_stopped: "Зупинено",
		program_off: "Вимкнено",
		done_at: "готово о {time}",
		title_done_at: "Готово о",
		minutes_left: "{value} хв",
		hours_left: "{value} год",
		count_not_reachable: {
			one: "{count} без зв’язку",
			few: "{count} без зв’язку",
			many: "{count} без зв’язку",
			other: "{count} без зв’язку"
		},
		title_not_reachable: "Немає зв’язку",
		device_not_reachable: "Немає зв’язку",
		count_need_you: {
			one: "{count} потребує уваги",
			few: "{count} потребують уваги",
			many: "{count} потребують уваги",
			other: "{count} потребують уваги"
		},
		need_you_names: {
			one: "потрібна увага: {names}",
			few: "потрібна увага: {names}",
			many: "потрібна увага: {names}",
			other: "потрібна увага: {names}"
		},
		title_needs_you: "Потрібна ваша увага",
		all_done: "Усе зроблено",
		maintenance_due: "Час провести обслуговування",
		part_left: "залишилося {amount}",
		part_used: "відпрацьовано {amount}",
		needs_care: "Потрібен догляд",
		plant_moisture_low: "Ґрунт надто сухий",
		plant_moisture_high: "Ґрунт надто вологий",
		plant_conductivity_low: "Замало поживних речовин",
		plant_conductivity_high: "Забагато поживних речовин",
		plant_temperature_low: "Надто низька температура",
		plant_temperature_high: "Надто висока температура",
		plant_humidity_low: "Надто сухе повітря",
		plant_humidity_high: "Надто вологе повітря",
		plant_brightness_low: "Замало світла",
		plant_brightness_high: "Забагато світла",
		device_battery_low: "Низький заряд батареї",
		all_closed: "Усе зачинено",
		count_watched: {
			one: "{count} під наглядом",
			few: "{count} під наглядом",
			many: "{count} під наглядом",
			other: "{count} під наглядом"
		},
		door_open: "Двері відчинено",
		window_open: "Вікно відчинено",
		door_lock_silent: "Немає зв’язку із замком",
		door_opener_silent: "Немає зв’язку з приводом",
		door_contact_silent: "Немає зв’язку з датчиком відчинення",
		without_area: "Інше",
		no_danger: "Небезпеки немає",
		danger_smoke: "Дим",
		danger_carbon_monoxide: "Чадний газ",
		danger_gas: "Газ",
		danger_moisture: "Вода",
		danger_alarm: "Тривога",
		topic_household: "Господарство",
		topic_security: "Безпека",
		topic_home: "Вдома",
		topics: "Категорії",
		people: "Люди",
		at_home: "вдома",
		away: "не вдома",
		name_at_home: "{name} вдома",
		name_away: "{name} не вдома",
		count_at_home: {
			one: "{count} вдома",
			few: "{count} вдома",
			many: "{count} вдома",
			other: "{count} вдома"
		},
		nobody_home: "Нікого немає вдома",
		count_unsure: {
			one: "{count} під питанням",
			few: "{count} під питанням",
			many: "{count} під питанням",
			other: "{count} під питанням"
		},
		not_sure: "Немає певності",
		not_assigned: "Не розподілено",
		assign_devices: "Розподіліть свої пристрої за приміщеннями в Home Assistant, і ці приміщення стануть кімнатами.",
		devices_without_room: {
			one: "{count} пристрій без кімнати",
			few: "{count} пристрої без кімнати",
			many: "{count} пристроїв без кімнати",
			other: "{count} пристрою без кімнати"
		},
		done: "Зроблено",
		reachable_again: "Зв’язок відновлено",
		detectors: "Датчики небезпеки",
		all_day: "Увесь день",
		tomorrow: "Завтра",
		in_minutes: "за {value} хв",
		in_hours: "за {value} год",
		today: "Сьогодні",
		open_tasks: {
			one: "{count} невиконана справа",
			few: "{count} невиконані справи",
			many: "{count} невиконаних справ",
			other: "{count} невиконаної справи"
		},
		overdue: "Прострочено",
		no_date: "Без дати",
		nothing_planned: "Нічого не заплановано",
		no_open_tasks: "Невиконаних справ немає",
		calendar_unreadable: "Не вдається прочитати один із календарів",
		tasks_unreadable: "Не вдається прочитати справи",
		list_unreadable: "Не вдається прочитати цей список",
		next_days: "Найближчі сім днів",
		more_events: {
			one: "і ще {count}",
			few: "і ще {count}",
			many: "і ще {count}",
			other: "і ще {count}"
		},
		more_tasks: {
			one: "і ще {count}",
			few: "і ще {count}",
			many: "і ще {count}",
			other: "і ще {count}"
		},
		more_hints: {
			one: "і ще {count}",
			few: "і ще {count}",
			many: "і ще {count}",
			other: "і ще {count}"
		},
		parts_and_more: {
			one: "{first} і ще {count}",
			few: "{first} і ще {count}",
			many: "{first} і ще {count}",
			other: "{first} і ще {count}"
		},
		sources_and_more: {
			one: "{first} і ще {count}",
			few: "{first} і ще {count}",
			many: "{first} і ще {count}",
			other: "{first} і ще {count}"
		},
		more_devices: {
			one: "і ще {count}",
			few: "і ще {count}",
			many: "і ще {count}",
			other: "і ще {count}"
		},
		leave_out: "Вилучити",
		level_left: "Це залишок",
		level_used: "Це знос",
		add_switch: "Додати перемикач",
		remove_switch: "Прибрати перемикач",
		found: "Що знайдено",
		found_note: "Панель вибрала це сама. Тут видно чому, і вибір можна виправити. Ваші зміни зберігаються одразу. Те, що ви тут вилучите, залишиться у своїй кімнаті.",
		found_note_read: "Панель вибрала це сама. Тут видно чому. Змінити вибір можуть лише адміністратори.",
		found_note_read_by_hand: "Це знаходить автоматичний вибір. Змінити його можуть лише адміністратори. Нові плитки, картки й сторінки більше не з’являються самі, бо цю панель редагують вручну.",
		found_note_editing: "Це знаходить автоматичний вибір. Щоб виправити його тут, завершіть редагування панелі.",
		found_note_fixed: "Ця панель не має власних налаштувань, тому тут нічого не можна вибрати. Сторінка показує, що знаходить автоматичний вибір.",
		found_note_by_hand: "Це знаходить автоматичний вибір. Його можна виправити, і ваше рішення одразу подіє на картки, які є на панелі. Нові плитки, картки й сторінки більше не з’являються самі, бо тепер ви редагуєте панель вручну.",
		found_no_tile: "На вашій панелі немає ні плитки для цих пристроїв, ні списку «Безпека» чи «Господарство», який завжди показував би їх. Усе, що має кімнату, залишається в ній.",
		found_no_tile_but_header: "На вашій панелі немає ні плитки для цих пристроїв, ні списку «Безпека» чи «Господарство», який завжди показував би їх. Усе, що має кімнату, залишається в ній. Коли ці пристрої потребуватимуть вашої уваги, про це повідомить шапка.",
		found_no_tile_but_header_and_hints: "На вашій панелі немає ні плитки для цих пристроїв, ні списку «Безпека» чи «Господарство», який завжди показував би їх. Усе, що має кімнату, залишається в ній. Коли ці пристрої потребуватимуть вашої уваги, про це повідомлять шапка й картка сповіщень.",
		found_alone: "Один пристрій не отримує окремої категорії. Він залишається у своїй кімнаті, а коли потребуватиме вашої уваги, про це буде сказано на головній сторінці.",
		found_nothing: "Для категорій поки що нічого не знайдено. Пральні машини, вікна, рослини, календарі тощо з’являться тут самі.",
		found_suggested: "Може знадобитися",
		found_suggested_note: "Панель розпізнала це, але не знає, чи хочете ви це бачити.",
		field_activity: "Активність",
		field_health: "Здоров’я",
		field_technology: "Технології",
		field_development: "Розробка",
		field_energy: "Енергія",
		field_media: "Медіа",
		field_environment: "Довкілля",
		found_recognised: "Розпізнано, сторінка з’явиться пізніше",
		found_accepted: "Прийнято, сторінка з’явиться пізніше",
		found_left_out_with_field: "Вилучено разом зі своєю темою",
		found_private_device: "Особистий пристрій",
		found_no_page: "Поки що без сторінки",
		found_browser: "Браузер, у якому відкрито панель",
		found_browsers: {
			one: "{count} браузер",
			few: "{count} браузери",
			many: "{count} браузерів",
			other: "{count} браузера"
		},
		found_field_sources: {
			one: "{count} джерело",
			few: "{count} джерела",
			many: "{count} джерел",
			other: "{count} джерела"
		},
		found_field_devices: {
			one: "{count} пристрій або проєкт",
			few: "{count} пристрої або проєкти",
			many: "{count} пристроїв або проєктів",
			other: "{count} пристрою або проєкту"
		},
		found_integrations: {
			one: "{count} інтеграція, {things}",
			few: "{count} інтеграції, {things}",
			many: "{count} інтеграцій, {things}",
			other: "{count} інтеграції, {things}"
		},
		found_measures: "Вимірює {what}, не підходить до жодної категорії",
		class_volume_storage: "рівень заповнення",
		class_volume: "об’єм",
		class_volume_flow_rate: "витрату",
		class_water: "споживання води",
		class_gas: "споживання газу",
		class_monetary: "вартість",
		class_ph: "pH",
		class_precipitation: "опади",
		class_pressure: "тиск",
		found_where: "До чого це належить?",
		leave_all_out: "Вилучити все",
		add_source: "Додати",
		found_shown: "Показано",
		found_none: "Поки що нічого",
		found_unsure: "Під питанням",
		found_unsure_note: "Ці пристрої панель розпізнала лише частково, тому не використовує їх у категоріях. Торкніться назви, щоб переглянути пристрій.",
		found_sockets: "Розетки побутової техніки",
		found_sockets_note: "Ці розетки й вимикачі вимірюють потужність або керують іншими, які її вимірюють. Вони самі вмикають і вимикають техніку чи, можливо, живлять її: вони розташовані в одній кімнаті з нею, або ж для розетки чи техніки кімнату не вказано. Доки ви не вирішите інакше, на їхніх картках немає перемикача, бо один дотик може перервати програму. Якщо додати перемикач на картку, він спрацьовує від одного дотику, без підтвердження.",
		found_left_out: "Вилучено",
		found_program: "Працює за програмою",
		found_cleans: "Прибирає автоматично",
		found_mows: "Косить газон автоматично",
		found_wears: "Є змінні деталі",
		found_part: "Змінна деталь",
		found_opens: "Може залишитися відчиненим",
		found_guards: "Охороняє дім",
		found_danger: "Попереджає про небезпеку",
		found_care: "Рослина, що потребує догляду",
		found_events: "Календар",
		found_tasks: "Список справ",
		found_person: "Особа",
		found_chosen: "Вибрано вами",
		found_read_left: "Вважається залишком",
		found_read_used: "Вважається зносом",
		found_no_switch: "На картці немає перемикача",
		found_has_switch: "На картці є перемикач",
		found_ask_level: "Це залишок ресурсу деталі чи її знос? Залишок із часом зменшується, знос зростає.",
		found_ask_building: "Це вікно чи двері вашого дому? Можливо, це частина пристрою, наприклад холодильника або автомобіля.",
		found_ask_program: "Це побутова техніка, наприклад пральна машина? Можливо, це принтер або комп’ютер.",
		found_by_user: "Вилучено вами",
		found_default_list: "Home Assistant створює цей список сам. Він з’явиться на сторінці «Сьогодні», щойно буде календар або інший список.",
		found_today_gone: "На вашій панелі більше немає картки на сьогодні",
		found_too_many: "У цій службі їх понад {count}, показано лише перші {count}",
		found_counting: "Номери тижнів тощо вилучено",
		found_only_counts: "Лише рахує дні, наприклад робочі, і не містить ваших подій",
		found_schedule: "Розклад пристрою, а не ваш календар",
		found_mirror: "Тут недоступне додавання або видалення справ, тож список, імовірно, лише повторює справи з іншої служби",
		found_service: "Належить до служби, а не до пристрою у вашому домі",
		found_topic_hidden: "Ви приховали цю категорію в коді панелі, у параметрі topics: hide",
		found_no_topic: "Ви хочете це бачити, але відповідної категорії ще немає",
		found_presence_automatic: "Автоматично",
		found_presence_asked: "Цей помічник повідомляє, чи є хтось удома. Про кого йдеться? Вилучіть його, якщо він не стосується нікого конкретного.",
		found_presence_for: "Тепер повідомляє, чи вдома {name}",
		found_helpers: {
			one: "{count} помічник присутності",
			few: "{count} помічники присутності",
			many: "{count} помічників присутності",
			other: "{count} помічника присутності"
		},
		found_checking: "Джерела перевіряються",
		found_source: "Джерело: {name}",
		found_combines: "Об’єднує кілька джерел",
		found_helper: "Помічник присутності",
		found_agreed: "Надійні джерела збігаються",
		found_steady: "Стабільно, змін за 7 днів: {count}",
		found_used: "Використовується автоматизацією або помічником",
		found_disputed: "Немає певності, джерела суперечать одне одному",
		found_person_itself: "Особа в Home Assistant",
		found_source_unknown: "зараз нічого не повідомляє",
		found_source_stale: "понад добу немає нового місцеперебування",
		found_source_jumpy: {
			one: "змінюється надто часто, {count} раз за 7 днів",
			few: "змінюється надто часто, {count} рази за 7 днів",
			many: "змінюється надто часто, {count} разів за 7 днів",
			other: "змінюється надто часто, {count} раза за 7 днів"
		},
		found_source_no_history: "історія коротша за два дні",
		found_now_in: "Тепер показано тут",
		found_now_without_tile: "Тепер враховується, але без власної плитки",
		found_now_left_out: "Тепер вилучено",
		found_with_device: "Вилучено разом із пристроєм",
		found_settled: "Вирішено іншим вашим вибором",
		found_not_saved: "Не збережено, див. нижче",
		found_yaml: "Ця панель зберігається у файлі YAML, який Home Assistant не може змінити. Додайте це у свій файл до блоку strategy:, замінивши topics, якщо він там уже є.",
		found_same_kind: "{things} одного типу",
		found_programs: {
			one: "{count} побутовий прилад",
			few: "{count} побутові прилади",
			many: "{count} побутових приладів",
			other: "{count} побутового приладу"
		},
		found_cleaners: {
			one: "{count} робот",
			few: "{count} роботи",
			many: "{count} роботів",
			other: "{count} робота"
		},
		found_worn: {
			one: "{count} пристрій зі змінними деталями",
			few: "{count} пристрої зі змінними деталями",
			many: "{count} пристроїв зі змінними деталями",
			other: "{count} пристрою зі змінними деталями"
		},
		found_parts: {
			one: "{count} змінна деталь",
			few: "{count} змінні деталі",
			many: "{count} змінних деталей",
			other: "{count} змінної деталі"
		},
		found_openings: {
			one: "{count} вікно, двері або замок",
			few: "{count} вікна, двері або замки",
			many: "{count} вікон, дверей або замків",
			other: "{count} вікна, дверей або замка"
		},
		found_alarms: {
			one: "{count} сигналізація",
			few: "{count} сигналізації",
			many: "{count} сигналізацій",
			other: "{count} сигналізації"
		},
		found_detectors: {
			one: "{count} датчик небезпеки",
			few: "{count} датчики небезпеки",
			many: "{count} датчиків небезпеки",
			other: "{count} датчика небезпеки"
		},
		found_plants: {
			one: "{count} рослина",
			few: "{count} рослини",
			many: "{count} рослин",
			other: "{count} рослини"
		},
		found_calendars: {
			one: "{count} календар",
			few: "{count} календарі",
			many: "{count} календарів",
			other: "{count} календаря"
		},
		found_lists: {
			one: "{count} список справ",
			few: "{count} списки справ",
			many: "{count} списків справ",
			other: "{count} списку справ"
		},
		found_contacts: {
			one: "{count} датчик відчинення",
			few: "{count} датчики відчинення",
			many: "{count} датчиків відчинення",
			other: "{count} датчика відчинення"
		},
		found_socket_list: {
			one: "{count} розетка",
			few: "{count} розетки",
			many: "{count} розеток",
			other: "{count} розетки"
		},
		found_people: {
			one: "{count} особа",
			few: "{count} особи",
			many: "{count} осіб",
			other: "{count} особи"
		},
		found_devices: {
			one: "{count} пристрій",
			few: "{count} пристрої",
			many: "{count} пристроїв",
			other: "{count} пристрою"
		},
		found_entities: {
			one: "{count} сутність",
			few: "{count} сутності",
			many: "{count} сутностей",
			other: "{count} сутності"
		},
		further_values: {
			one: "Ще {count} значення",
			few: "Ще {count} значення",
			many: "Ще {count} значень",
			other: "Ще {count} значення"
		},
		of_integrations: {
			one: "{values} з {count} інтеграції",
			few: "{values} з {count} інтеграцій",
			many: "{values} з {count} інтеграцій",
			other: "{values} з {count} інтеграції"
		},
		and_without_integration: {
			one: "{values} і {count} без інтеграції",
			few: "{values} і {count} без інтеграції",
			many: "{values} і {count} без інтеграції",
			other: "{values} і {count} без інтеграції"
		},
		without_integration: "Без інтеграції",
		found_rest_note: "Для категорій це не потрібно. Сюди належать світло, опалення та інші пристрої ваших кімнат, і вони залишаються на своїх місцях. Решта, наприклад дані телефону, планшета чи автомобіля, мало говорить про ваш дім і тут лише підрахована. Це не помилка.",
		found_link_note: "Перегляньте, чому щось показано або вилучено, і виправте це.",
		found_unsaved: "Спершу збережіть зміни. Якщо відкрити цю сторінку, їх буде втрачено.",
		room: "Кімната",
		entity: "Сутність",
		attribute: "Атрибут",
		attribute_note: "Якщо порожньо — стан",
		room_note: "Кімнати — це приміщення з пристроями в Home Assistant",
		as_room: "Якщо порожньо — як у кімнати",
		as_device: "Якщо порожньо — як у пристрою",
		room_color_note: "Якщо не вибрано — як у кімнати. У стилях «Небо», «Однотонний» і «Тема» кольорів кімнат не видно.",
		wide: "Удвічі ширша",
		subtitle: "Другий рядок",
		subtitle_note: "Якщо порожньо — що відбувається в кімнаті, наприклад «2 світильники ввімкнено»",
		subtitle_entity: "Другий рядок із сутності",
		subtitle_entity_note: "Показується, доки текст вище порожній",
		hide_subtitle: "Сховати другий рядок",
		value_entity: "Значення вгорі праворуч",
		value_note: "Якщо порожньо — температура в кімнаті",
		hide_value: "Сховати значення",
		buttons: "Кнопки (якщо їх немає — автоматичний вибір)",
		hide_buttons: "Сховати кнопки",
		buttons_take_over: "Узяти автоматичний вибір за основу",
		buttons_automatic: "Повернути автоматичний вибір",
		tap: "Дотик",
		tap_room_note: "Типово: відкриває сторінку кімнати, а якщо її немає — спливне вікно з пристроями",
		tap_button_note: "Типово: перемикає світло, запускає сцену, скрипт або кнопку, а для всього іншого відкриває спливне вікно. Довге натискання відкриває вікно в браузерах, які його розпізнають.",
		tap_device_note: "Типово: відкриває спливне вікно",
		device_name_note: "Якщо порожньо — назва пристрою без назви кімнати",
		robots: "Усі роботи",
		robots_note: "Роботи, які пилососять, миють підлогу чи косять газон, відповідно до вибору на сторінці «Що знайдено». Якщо вибрати пристрої вище, цей параметр вимкнеться.",
		full_name: "Показувати повну назву",
		full_name_note: "Разом із назвою кімнати",
		device_color_note: "Якщо не вибрано — колір пристрою. У стилях «Однотонний» і «Тема» залишається їхній власний колір.",
		hide_control: "Сховати повзунок і кнопки",
		hide_control_note: "Перемикач залишиться",
		areas_note: "Якщо порожньо — усі кімнати",
		exclude: "Ніколи не показувати",
		header_room_note: "Якщо порожньо — привітання та стан усього дому",
		greeting_note: "Якщо порожньо — привітання",
		hide_date: "Сховати дату",
		hide_chips: "Сховати під заголовком",
		hide_chips_note: "Решта з’являється, коли є що повідомити",
		chip_people: "Хто вдома",
		chip_dark_mode: "Перемикач світлого й темного режиму",
		chip_hints: "Сповіщення (якщо їхня картка нижче)",
		chip_problems: "Проблеми (без картки сповіщень)",
		chip_openings: "Відчинені вікна та двері",
		chip_device: "Пристрої, які потребують уваги або без зв’язку",
		chip_batteries: "Розряджені батареї (без картки сповіщень)",
		chip_temperature: "Температура",
		chip_humidity: "Вологість",
		chip_presence: "Присутність",
		hints_card_note: "Ця картка не має власних налаштувань. Того, що ви вилучите в налаштуваннях панелі, не буде й тут.",
		heading: "Заголовок",
		config_required: "потрібно вказати",
		config_view: "потребує заголовка (title)",
		config_view_content: "потребує або карток (cards), або розділів (sections) і відповідного типу; тип panel і стратегії не підтримуються",
		config_view_segment: "допускає лише текст із латинських літер, цифр, \"-\" та \"_\", наприклад energy; числа не підходять",
		config_view_reserved: "не може починатися з \"room-\" або збігатися зі шляхом категорії, наприклад topic-today; ці шляхи зайняті кімнатами й категоріями",
		config_view_path: "трапляється двічі; кожна сторінка потребує власного шляху",
		config_style: "допускає лише lamplight, rooms, sky, focus або theme",
		config_list: "допускає лише список",
		config_color: "потрібно вказати у вигляді \"90, 160, 110\"",
		config_section: "допускає лише назву або розділ із типом",
		config_section_name: "допускає лише controls, members, upkeep, history, device або розділ із типом",
		config_section_type: "має невідомий тип; використовуйте cards, entities або text",
		config_cards: "потребує списку карток",
		config_entities: "потребує списку сутностей, наприклад light.kitchen",
		config_topics: "потребує записів, наприклад show, leave_out або hide",
		config_presence: "потребує записів, наприклад person.ada: binary_sensor.ada_home",
		config_fields: "потребує записів, наприклад development: show або health: leave_out",
		config_sources: "потребує записів, наприклад github: development або github: leave_out",
		config_hints: "потребує запису leave_out",
		config_topic: "може містити лише today, household і security",
		config_bar: "потребує записів, наприклад hide або order",
		config_paths: "має бути списком шляхів, наприклад topic-today",
		config_text: "потребує тексту",
		config_flag: "допускає лише true або false",
		config_entity: "потребує сутності, наприклад light.kitchen",
		config_areas: "потребує списку ідентифікаторів приміщень",
		config_action: "потребує дії, наприклад action: toggle",
		config_buttons: "потребує списку записів із сутністю",
		config_list_of: "допускає лише список із:"
	};
})), 
// src/core/locales/zh-Hans.ts
yi, bi = e((() => {
	yi = {
		home: "首页",
		rooms: "房间",
		good_morning: "早上好",
		good_afternoon: "您好",
		good_evening: "晚上好",
		good_night: "夜深了",
		lights: "灯光",
		climate: "空调",
		covers: "窗帘",
		media: "媒体",
		devices: "设备",
		sensors: "传感器",
		no_robots: "目前没有机器人",
		no_devices_left: "这里已经没有电器或机器人了",
		devices_missing: "请选择设备",
		room_missing: "请选择房间",
		room_unknown: "此房间已不存在",
		room_empty: "此房间已隐藏，或没有可显示的设备",
		all_good: "一切正常",
		switch_to_dark: "切换到深色模式",
		switch_to_light: "切换到浅色模式",
		count_batteries_low: { other: "{count} 块电池电量低" },
		title_batteries_low: { other: "电池电量低" },
		count_problems: { other: "{count} 个问题" },
		title_problems: { other: "问题" },
		lights_on: { other: "{count} 盏灯亮着" },
		title_lights_on: { other: "亮着的灯" },
		count_open: { other: "{count} 处开着" },
		title_open: "开着",
		count_hints: { other: "{count} 条提醒" },
		no_hints: "目前没有提醒",
		count_suggestions: { other: "{count} 条建议" },
		part_due: "{part}需要维护",
		show_less: "收起",
		active_now: "正在运行",
		nothing_active: "当前没有设备在运行",
		all_lights_off: "关闭所有灯",
		devices_on: { other: "{count} 台设备开着" },
		all_off: "已全部关闭",
		heating_on: "正在供暖",
		climate_on: "空调已开启",
		media_on: "正在播放媒体",
		brightness: "亮度",
		color_temperature: "色温",
		color: "颜色",
		color_orange: "橙色",
		color_red: "红色",
		color_purple: "紫色",
		color_blue: "蓝色",
		color_turquoise: "青绿色",
		color_green: "绿色",
		history: "历史",
		controls: "控制",
		single_lights: "单个灯",
		also_on_device: "此设备的其他内容",
		close: "关闭",
		back: "返回",
		more: "Home Assistant 详情",
		presence_on: "有人",
		presence_off: "无人",
		unavailable: "不可用",
		increase: "调高温度",
		decrease: "调低温度",
		card_failed: "无法显示此卡片",
		now: "现在",
		now_degrees: "当前 {value}",
		target_temperature: "目标温度",
		heat_to: "加热至",
		cool_to: "制冷至",
		fan_speed: "风速",
		preset: "预设",
		swing: "风向",
		position: "位置",
		tilt: "倾斜角度",
		open: "打开",
		close_cover: "关闭",
		stop: "停止",
		play: "播放",
		pause: "暂停",
		start: "启动",
		previous: "上一曲",
		next: "下一曲",
		volume: "音量",
		mute: "静音",
		muted: "已静音",
		louder: "调高音量",
		quieter: "调低音量",
		source: "来源",
		return_home: "返回基站",
		locate: "定位",
		rooms_to_clean: "清扫单个房间",
		clean_rooms: "清扫所选房间",
		rooms_not_assigned: "要清扫单个房间，请在 Home Assistant 的扫地机设置中，将扫地机的房间对应到您的区域。",
		empty_dustbin: "清空尘盒",
		wash_mop: "清洗拖布",
		dry_mop: "烘干拖布",
		clean_station: "清洁基站",
		upkeep: "维护",
		part_replaced: "重置",
		part_replaced_confirm: "再点一次",
		suction: "吸力",
		battery: "电池",
		lock: "锁定",
		unlock: "解锁",
		unlock_confirm: "再点一次即可解锁",
		lock_needs_code: "此门锁需要密码。请打开“Home Assistant 详情”进行操作。",
		turn_on: "打开",
		turn_off: "关闭",
		turn_off_confirm: "再点一次即可关闭",
		edit_popup: "自定义弹窗",
		applies_to: "适用于",
		only_this_device: "仅此设备",
		all_of_kind: "所有同类设备",
		others_keep_own: "保留自有内容的设备",
		add_text: "文本",
		add_entities: "实体",
		add_cards: "卡片",
		add_another_card: "再加一张卡片",
		text: "文本",
		entities: "实体",
		cards: "卡片",
		entities_by_line: "实体，每行一个",
		heading_optional: "标题（可选）",
		edit: "编辑",
		remove: "移除",
		move: "移动",
		show: "显示",
		hide: "隐藏",
		reset: "重置为默认值",
		save: "保存",
		cancel: "取消",
		discard: "放弃",
		keep_editing: "继续编辑",
		discard_question: "要放弃更改吗？",
		loading: "正在加载…",
		toggle_code: "在表单和代码之间切换",
		no_card_editor: "Home Assistant 的卡片编辑器在此处不可用。",
		section_empty: "此部分还是空的。请填写内容或将其移除。",
		save_failed: "未保存",
		no_connection: "无法连接到 Home Assistant。",
		no_answer: "Home Assistant 没有响应。更改可能仍已保存。",
		not_our_dashboard: "此页面已不再是 Full House 仪表盘。",
		code_invalid: "此卡片的代码仍然无效。请更正代码或移除卡片。",
		yaml_dashboard: "此仪表盘保存在 YAML 文件中，Home Assistant 无法更改该文件。请将文件中的弹窗部分替换为以下内容：",
		yaml_settings: "此仪表盘保存在 YAML 文件中，Home Assistant 无法更改该文件。请将以下内容放在文件的最顶层，如已有 full_house: 块，请将其替换：",
		dashboard_settings: "仪表盘设置",
		strategy_description: "根据您的房间和设备自动生成。",
		card_room_name: "Full House 房间",
		card_room_description: "一目了然地显示一个房间及其最重要的设备。",
		card_entity_name: "Full House 设备",
		card_entity_description: "显示一台设备及其常用控件。",
		card_devices_name: "Full House 设备列表",
		card_devices_description: "显示设备列表及其开关和控件。",
		card_heading_name: "Full House 标题",
		card_heading_description: "显示一组卡片的标题。",
		card_header_name: "Full House 页头",
		card_header_description: "显示问候语或房间，以及当下重要的信息。",
		card_active_name: "Full House 正在运行",
		card_active_description: "显示除灯以外所有正在运行的设备。",
		card_hints_name: "Full House 提醒",
		card_hints_description: "显示需要您处理的事项：危险、故障、维护、植物和电量低的电池。",
		general: "常规",
		title: "标题",
		name: "名称",
		icon: "图标",
		path: "地址",
		style: "风格",
		style_lamplight: "灯光：房间随灯光的颜色发光",
		style_rooms: "房间颜色：每个房间都有自己的颜色",
		style_sky: "天空：以此刻的天空为背景",
		style_focus: "纯色：开着的设备统一用一种颜色",
		style_theme: "主题：使用您的 Home Assistant 主题颜色",
		accent_color: "开着的设备的颜色",
		standard_color: "标准颜色",
		theme_color: "使用主题颜色，而不是灯的颜色",
		weather: "天气",
		rooms_note: "新房间会自动出现。排序后，第一个房间显示得最大。",
		rooms_note_taken_over: "房间由您自己在仪表盘上排列。名称、图标和颜色适用于所有卡片。",
		no_rooms: "还没有房间。请在 Home Assistant 中将设备分配到区域。",
		room_color: "颜色（在“灯光”和“房间颜色”风格中显示）",
		automatic_color: "自动选择颜色",
		sort_by_name: "按名称排序",
		hidden_devices: "已隐藏的设备",
		hidden_note: "这些实体不会出现在仪表盘的任何位置。",
		hidden_note_taken_over: "这些实体不会出现在计数、弹窗和自动按钮中。请自行从您页面上的列表中移除它们。",
		left_out_hints: "已排除的提醒",
		left_out_hints_note: "与这些实体有关的提醒不会出现，例如电池、部件或植物的提醒。危险始终会显示。",
		pages_note: "您自己的页面。底部的导航栏也会显示它们。",
		add_page: "添加页面",
		new_page: "新页面",
		sections_note: "此页面由多个部分组成。请在仪表盘的代码中更改其内容。",
		popups: "弹窗",
		popups_note: "可在此处更改标题和图标。要更改内容，请在仪表盘上打开弹窗，然后选择“自定义弹窗”。",
		add_popup_device: "为单台设备添加",
		add_popup_kind: "为所有同类设备添加",
		reset_content: "将内容重置为默认值",
		no_form: "表单在此处不可用。请在仪表盘的代码中更改设置。",
		not_applied: "最近一次更改尚未生效：{details}",
		pages: "页面",
		bar: "导航栏",
		bar_home: "首页",
		bar_note: "底部的导航栏可在这些页面之间切换。“首页”始终排在第一位。隐藏的页面只是不出现在导航栏中。",
		bar_empty: "除“首页”外还有其他页面时，导航栏就会出现。",
		default_order: "默认顺序",
		program: "程序",
		phase: "阶段",
		resume: "继续",
		unloaded: "已取出",
		program_running: "运行中",
		program_paused: "已暂停",
		program_waiting: "稍后启动",
		program_finished: "已完成",
		program_stopped: "已停止",
		program_off: "已关闭",
		done_at: "{time} 完成",
		title_done_at: "完成时间",
		minutes_left: "{value} 分钟",
		hours_left: "{value} 小时",
		count_not_reachable: { other: "{count} 个无法连接" },
		title_not_reachable: "无法连接",
		device_not_reachable: "无法连接",
		count_need_you: { other: "{count} 项需要处理" },
		need_you_names: { other: "需要处理：{names}" },
		title_needs_you: "需要处理",
		all_done: "全部完成",
		maintenance_due: "需要维护",
		part_left: "剩余 {amount}",
		part_used: "已使用 {amount}",
		needs_care: "需要照料",
		plant_moisture_low: "土壤太干",
		plant_moisture_high: "土壤太湿",
		plant_conductivity_low: "养分太少",
		plant_conductivity_high: "养分太多",
		plant_temperature_low: "温度太低",
		plant_temperature_high: "温度太高",
		plant_humidity_low: "空气太干",
		plant_humidity_high: "空气太湿",
		plant_brightness_low: "光照太弱",
		plant_brightness_high: "光照太强",
		device_battery_low: "电池电量低",
		all_closed: "已全部关好",
		count_watched: { other: "正在监测 {count} 处" },
		door_open: "门开着",
		window_open: "窗户开着",
		door_lock_silent: "门锁无法连接",
		door_opener_silent: "开门机无法连接",
		door_contact_silent: "门窗传感器无法连接",
		without_area: "其他",
		no_danger: "没有危险",
		danger_smoke: "烟雾",
		danger_carbon_monoxide: "一氧化碳",
		danger_gas: "燃气",
		danger_moisture: "漏水",
		danger_alarm: "警报",
		topic_household: "家务",
		topic_security: "安全",
		topic_home: "家中",
		topics: "类别",
		people: "人员",
		at_home: "在家",
		away: "不在家",
		name_at_home: "{name}在家",
		name_away: "{name}不在家",
		count_at_home: { other: "{count} 人在家" },
		nobody_home: "无人在家",
		count_unsure: { other: "{count} 人不确定" },
		not_sure: "不确定",
		not_assigned: "未分配",
		assign_devices: "在 Home Assistant 中将设备分配到区域，这些区域就会成为房间。",
		devices_without_room: { other: "{count} 台设备没有房间" },
		done: "已完成",
		reachable_again: "已恢复连接",
		detectors: "探测器",
		all_day: "全天",
		tomorrow: "明天",
		in_minutes: "{value} 分钟后",
		in_hours: "{value} 小时后",
		today: "今天",
		open_tasks: { other: "{count} 项待办" },
		overdue: "已逾期",
		no_date: "无日期",
		nothing_planned: "没有安排",
		no_open_tasks: "没有待办事项",
		calendar_unreadable: "有一个日历无法读取",
		tasks_unreadable: "无法读取待办事项",
		list_unreadable: "无法读取此清单",
		next_days: "未来七天",
		more_events: { other: "还有 {count} 项日程" },
		more_tasks: { other: "还有 {count} 项待办" },
		more_hints: { other: "还有 {count} 条提醒" },
		parts_and_more: { other: "{first}，另有 {count} 个" },
		sources_and_more: { other: "{first}，另有 {count} 个" },
		more_devices: { other: "还有 {count} 台" },
		leave_out: "排除",
		level_left: "这是剩余量",
		level_used: "这是损耗量",
		add_switch: "添加开关",
		remove_switch: "移除开关",
		found: "发现的内容",
		found_note: "这些由仪表盘自动选择。您可以在此查看原因并进行更正。您的选择会立即保存。在此排除的内容仍会保留在其房间中。",
		found_note_read: "这些由仪表盘自动选择。您可以在此查看原因。只有管理员可以更改。",
		found_note_read_by_hand: "这是自动选择的结果。只有管理员可以更改。由于此仪表盘是手动编辑的，新的磁贴、卡片和页面不再自动出现。",
		found_note_editing: "这是自动选择的结果。要在此处更正，请先结束仪表盘的编辑。",
		found_note_fixed: "此仪表盘没有自己的设置，因此无法在此处进行选择。本页显示自动选择的结果。",
		found_note_by_hand: "这是自动选择的结果。您可以进行更正，您的选择会立即对仪表盘上已有的卡片生效。由于您现在手动编辑仪表盘，新的磁贴、卡片和页面不再自动出现。",
		found_no_tile: "您的仪表盘上没有这些设备的磁贴，也没有始终显示它们的“安全”或“家务”列表。已有房间的设备仍保留在其房间中。",
		found_no_tile_but_header: "您的仪表盘上没有这些设备的磁贴，也没有始终显示它们的“安全”或“家务”列表。已有房间的设备仍保留在其房间中。这些设备需要处理时，页头卡片会提示您。",
		found_no_tile_but_header_and_hints: "您的仪表盘上没有这些设备的磁贴，也没有始终显示它们的“安全”或“家务”列表。已有房间的设备仍保留在其房间中。这些设备需要处理时，页头卡片和提醒卡片会提示您。",
		found_alone: "单台设备不会有自己的类别。它会保留在其房间中，需要处理时，首页会提示您。",
		found_nothing: "尚未发现适合各类别的内容。洗衣机、窗户、植物、日历等会自动出现在这里。",
		found_suggested: "可能有用",
		found_suggested_note: "仪表盘识别出了这些内容，但不确定您是否需要。",
		field_activity: "运动",
		field_health: "健康",
		field_technology: "技术",
		field_development: "开发",
		field_energy: "能源",
		field_media: "媒体",
		field_environment: "环境",
		found_recognised: "已识别，页面将在以后提供",
		found_accepted: "已接受，页面将在以后提供",
		found_left_out_with_field: "已随其领域一起排除",
		found_private_device: "私人设备",
		found_no_page: "尚无页面",
		found_browser: "正在显示仪表盘的浏览器",
		found_browsers: { other: "{count} 个浏览器" },
		found_field_sources: { other: "{count} 个来源" },
		found_field_devices: { other: "{count} 个设备或项目" },
		found_integrations: { other: "{count} 个集成，{things}" },
		found_measures: "测量内容：{what}，不适合任何类别",
		class_volume_storage: "液位",
		class_volume: "体积",
		class_volume_flow_rate: "流量",
		class_water: "用水量",
		class_gas: "用气量",
		class_monetary: "费用",
		class_ph: "pH 值",
		class_precipitation: "降水量",
		class_pressure: "压力",
		found_where: "它属于哪个领域？",
		leave_all_out: "全部排除",
		add_source: "添加",
		found_shown: "已显示",
		found_none: "暂无",
		found_unsure: "不确定",
		found_unsure_note: "仪表盘只识别出这些设备的一部分信息，因此未将它们用于各类别。点按名称即可查看设备。",
		found_sockets: "电器的插座",
		found_sockets_note: "这些插座和开关会测量功率，或控制其他测量功率的插座和开关。它们直接控制某台电器，或者可能为其供电，因为两者在同一房间，或其中之一没有房间。在您做出选择之前，它们的卡片上没有开关，因为点一下就可能中断程序。如果在卡片上添加开关，点一下就会直接切换，不再询问。",
		found_left_out: "已排除",
		found_program: "按程序运行",
		found_cleans: "自动清扫",
		found_mows: "自动割草",
		found_wears: "有耗材",
		found_part: "耗材",
		found_opens: "可能会一直开着",
		found_guards: "守护家中安全",
		found_danger: "发出危险警报",
		found_care: "需要照料的植物",
		found_events: "日历",
		found_tasks: "待办事项清单",
		found_person: "人员",
		found_chosen: "由您选择",
		found_read_left: "视为剩余量",
		found_read_used: "视为损耗量",
		found_no_switch: "卡片上没有开关",
		found_has_switch: "卡片上有开关",
		found_ask_level: "这是耗材的剩余量还是损耗量？剩余量会随时间下降，损耗量会上升。",
		found_ask_building: "这是您家的门窗吗？它也可能属于某台设备，例如冰箱或汽车。",
		found_ask_program: "这是洗衣机之类的家用电器吗？它也可能是打印机或电脑。",
		found_by_user: "由您排除",
		found_default_list: "此清单由 Home Assistant 自动创建。一旦有了日历或其他清单，它就会出现在“今天”中。",
		found_today_gone: "您的仪表盘上已没有今天的卡片",
		found_too_many: "此服务中这类内容超过 {count} 个，仅显示前 {count} 个",
		found_counting: "已排除周数等内容",
		found_only_counts: "仅用于计算天数（例如工作日），不包含您的日程",
		found_schedule: "这是设备的时间表，不是您的日历",
		found_mirror: "此处无法添加或无法删除待办事项，因此它可能只是另一项服务的副本",
		found_service: "属于某项服务，而不是您家中的设备",
		found_topic_hidden: "您已在仪表盘代码的 topics: hide 中隐藏此类别",
		found_no_topic: "您想显示此内容，但目前还没有适合它的类别",
		found_presence_automatic: "自动",
		found_presence_asked: "此辅助元素表示是否有人在家。它指的是谁？如果不特指某人，请将其排除。",
		found_presence_for: "现在用于判断{name}是否在家",
		found_helpers: { other: "{count} 个在家状态辅助元素" },
		found_checking: "正在检查来源",
		found_source: "来源：{name}",
		found_combines: "合并多个来源",
		found_helper: "在家状态辅助元素",
		found_agreed: "可靠的来源一致",
		found_steady: "稳定，7 天内变化次数：{count}",
		found_used: "被自动化或辅助元素使用",
		found_disputed: "不确定，各来源相互矛盾",
		found_person_itself: "Home Assistant 中的人员",
		found_source_unknown: "目前没有提供信息",
		found_source_stale: "超过一天没有新位置",
		found_source_jumpy: { other: "变化过于频繁，7 天内 {count} 次" },
		found_source_no_history: "历史记录不足两天",
		found_now_in: "现在显示于",
		found_now_without_tile: "现已包含，但没有单独的磁贴",
		found_now_left_out: "现已排除",
		found_with_device: "已随其设备一起排除",
		found_settled: "已由另一项选择决定",
		found_not_saved: "未保存，请见下方",
		found_yaml: "此仪表盘保存在 YAML 文件中，Home Assistant 无法更改该文件。请将以下内容放入文件的 strategy: 下，如已有 topics，请将其替换。",
		found_same_kind: "{things}（同类）",
		found_programs: { other: "{count} 台电器" },
		found_cleaners: { other: "{count} 台机器人" },
		found_worn: { other: "{count} 台有耗材的设备" },
		found_parts: { other: "{count} 个耗材" },
		found_openings: { other: "{count} 处门窗或门锁" },
		found_alarms: { other: "{count} 套警报系统" },
		found_detectors: { other: "{count} 个探测器" },
		found_plants: { other: "{count} 株植物" },
		found_calendars: { other: "{count} 个日历" },
		found_lists: { other: "{count} 个待办事项清单" },
		found_contacts: { other: "{count} 个门窗传感器" },
		found_socket_list: { other: "{count} 个插座" },
		found_people: { other: "{count} 人" },
		found_devices: { other: "{count} 台设备" },
		found_entities: { other: "{count} 个实体" },
		further_values: { other: "另外 {count} 个值" },
		of_integrations: { other: "{values}，来自 {count} 个集成" },
		and_without_integration: { other: "{values}，还有 {count} 个不属于任何集成" },
		without_integration: "不属于任何集成",
		found_rest_note: "各类别用不到这些内容。其中包括您房间里的灯、供暖和其他设备，它们会保留在原处。其余内容，例如手机、平板电脑或汽车的数值，与您的家关系不大，在此仅作计数。这不是故障。",
		found_link_note: "查看某项内容为何显示或被排除，并进行更正。",
		found_unsaved: "请先保存更改。打开此页面后，未保存的更改将会丢失。",
		room: "房间",
		entity: "实体",
		attribute: "属性",
		attribute_note: "留空：使用状态",
		room_note: "房间就是 Home Assistant 中有设备的区域",
		as_room: "留空：与房间相同",
		as_device: "留空：与设备相同",
		room_color_note: "不选择：与房间相同。“天空”“纯色”和“主题”风格不显示房间颜色。",
		wide: "双倍宽度",
		subtitle: "第二行",
		subtitle_note: "留空：显示房间里的情况，例如“2 盏灯亮着”",
		subtitle_entity: "第二行取自实体",
		subtitle_entity_note: "上方文本留空时显示",
		hide_subtitle: "隐藏第二行",
		value_entity: "右上角的值",
		value_note: "留空：显示房间温度",
		hide_value: "隐藏该值",
		buttons: "按钮（未添加时自动选择）",
		hide_buttons: "隐藏按钮",
		buttons_take_over: "以自动选择为基础",
		buttons_automatic: "恢复自动选择",
		tap: "点按",
		tap_room_note: "默认：打开房间页面；如果没有页面，则打开包含房间设备的弹窗",
		tap_button_note: "默认：开关灯，运行场景、脚本或按钮，其他情况则打开弹窗。在支持长按的浏览器中，长按可打开弹窗。",
		tap_device_note: "默认：打开弹窗",
		device_name_note: "留空：使用设备名称，不含房间名称",
		robots: "所有机器人",
		robots_note: "在“发现的内容”中选定的扫地、拖地或割草机器人。在上方选择设备后，此选项会关闭。",
		full_name: "显示完整名称",
		full_name_note: "包括其中的房间名称",
		device_color_note: "不选择：使用设备的颜色。“纯色”和“主题”风格保留各自的颜色。",
		hide_control: "隐藏滑块和按钮",
		hide_control_note: "开关会保留",
		areas_note: "留空：所有房间",
		exclude: "从不显示",
		header_room_note: "留空：显示问候语和全屋状态",
		greeting_note: "留空：显示问候语",
		hide_date: "隐藏日期",
		hide_chips: "在标题下方隐藏",
		hide_chips_note: "其余项目会在有信息时出现",
		chip_people: "谁在家",
		chip_dark_mode: "深浅色模式开关",
		chip_hints: "提醒（其卡片位于下方时）",
		chip_problems: "问题（没有提醒卡片时）",
		chip_openings: "开着的门窗",
		chip_device: "需要处理或无法连接的设备",
		chip_batteries: "电量低的电池（没有提醒卡片时）",
		chip_temperature: "温度",
		chip_humidity: "湿度",
		chip_presence: "是否有人",
		hints_card_note: "此卡片没有自己的设置。您在仪表盘设置中排除的内容，这里也不会显示。",
		heading: "标题",
		config_required: "为必填项",
		config_view: "需要标题（title）",
		config_view_content: "需要卡片（cards）或部分（sections）二者之一，以及相符的类型；不支持 panel 类型和策略",
		config_view_segment: "必须是由英文字母、数字、\"-\" 和 \"_\" 组成的文本，例如 energy；不能是纯数字",
		config_view_reserved: "不能以 \"room-\" 开头，也不能与类别的路径相同，例如 topic-today；这些路径已由房间和类别使用",
		config_view_path: "重复出现；每个页面都需要自己的路径",
		config_style: "必须是 lamplight、rooms、sky、focus 或 theme",
		config_list: "必须是列表",
		config_color: "必须采用 \"90, 160, 110\" 这样的格式",
		config_section: "必须是名称，或带有类型的部分",
		config_section_name: "必须是 controls、members、upkeep、history、device 之一，或带有类型的部分",
		config_section_type: "的类型未知；请使用 cards、entities 或 text",
		config_cards: "需要卡片列表",
		config_entities: "需要实体列表，例如 light.kitchen",
		config_topics: "需要 show、leave_out 或 hide 等条目",
		config_presence: "需要 person.ada: binary_sensor.ada_home 之类的条目",
		config_fields: "需要 development: show 或 health: leave_out 等条目",
		config_sources: "需要 github: development 或 github: leave_out 等条目",
		config_hints: "需要 leave_out 条目",
		config_topic: "只能包含 today、household 和 security",
		config_bar: "需要 hide 或 order 等条目",
		config_paths: "必须是路径列表，例如 topic-today",
		config_text: "需要文本",
		config_flag: "必须是 true 或 false",
		config_entity: "需要实体，例如 light.kitchen",
		config_areas: "需要区域 ID 列表",
		config_action: "需要动作，例如 action: toggle",
		config_buttons: "需要由包含实体的条目组成的列表",
		config_list_of: "必须是由以下值组成的列表："
	};
}));
function xi(e) {
	let t = e.locale?.language || e.language || "", n = na.get(t);
	if (n) return n;
	let r = function(e) {
		let t = (
		// src/core/i18n.ts
		function(e) {
			try {
				return new Intl.Locale(ta(e));
			} catch {}
		})(e);
		if (!t) return;
		let { region: n } = t, r = Ti[t.language] ?? t.language;
		return [
			`${r}-${n}`,
			`${r}-${t.maximize().script}`,
			r
		].find((e) => Object.hasOwn(wi, e));
	}(t), i = r ? {
		language: Ei[t.toLowerCase()] ?? ta(t),
		dictionary: r
	} : {
		language: "en",
		dictionary: "en"
	};
	return na.set(t, i), i;
}
function Si(e, t, n) {
	let { dictionary: r } = xi(e), i = (wi[r] ?? br)[t];
	return typeof i == "string" ? i : typeof n == "number" && i[function(e, t) {
		let n = Ei[e] ?? e, r = ra.get(n) ?? new Intl.PluralRules(n);
		return ra.set(n, r), r.select(t);
	}(r, n)] || i.other;
}
function Ci(e, t, n) {
	let r = "8".repeat(String(n).length), i = Array.from({ length: Math.min(n, ea) + 1 }, (e, t) => t);
	return [...new Set(i.map((n) => Si(e, t, n)))].map((e) => ia(e, { count: r })).join("\n");
}
var wi, Ti, Ei, ea, ta, na, C, ra, ia, w, aa, T = e((() => {
	hr(), _r(), yr(), xr(), Cr(), Tr(), ei(), ni(), ii(), oi(), ci(), ui(), fi(), mi(), gi(), vi(), bi(), wi = {
		en: br,
		de: vr,
		fr: wr,
		it: ti,
		es: Sr,
		pt: li,
		"pt-BR": di,
		nl: ai,
		pl: si,
		cs: mr,
		hu: Er,
		sv: hi,
		da: gr,
		nb: ri,
		ru: pi,
		uk: _i,
		"zh-Hans": yi
	}, Ti = { no: "nb" }, Ei = { pt: "pt-PT" }, ea = 200, ta = (e) => e.replaceAll("_", "-"), na = /* @__PURE__ */ new Map(), C = (e) => xi(e).language, ra = /* @__PURE__ */ new Map(), ia = (e, t) => e.replace(/\{(\w+)\}/g, (e, n) => Object.hasOwn(t, n) ? String(t[n]) : e), w = (e, t, n = {}) => ia(Si(e, t, n.count), n), aa = (e) => e.charAt(0).toUpperCase() + e.slice(1);
}));
// src/core/navigate.ts
function oa(e, t) {
	let n = `/${window.location.pathname.split("/")[1] ?? ""}/${t}`;
	window.location.pathname !== n && (window.history.pushState(null, "", n), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	})));
}
var sa, ca, E, D = e((() => {
	sa = "home", ca = (e) => `room-${e}`, E = {
		today: "topic-today",
		household: "topic-household",
		security: "topic-security",
		home: "topic-home",
		unassigned: "topic-unassigned",
		found: "topic-found"
	};
}));
// src/core/color.ts
function O(e) {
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
function k(e, t, n) {
	let r = (r) => Math.round((e[r] * t + n[r] * (100 - t)) / 100);
	return [
		r(0),
		r(1),
		r(2)
	];
}
function la(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function A(e, t) {
	let [n, r] = [la(e), la(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function ua(e, t, n) {
	let r = A(fa, t) > A(j, t) ? fa : j;
	for (let i = 100; i > 0; i -= ha) {
		let a = k(e, i, r);
		if (A(a, t) >= n) return a;
	}
	return r;
}
function da(e, t, n, r) {
	for (let i = 100; i > 0; i -= ha) {
		let a = k(e, i, r);
		if (t.every((e) => A(a, e) >= n)) return a;
	}
	return r;
}
var fa, j, pa, ma, ha, M, ga, _a = e((() => {
	fa = [
		0,
		0,
		0
	], j = [
		255,
		255,
		255
	], pa = [
		21,
		24,
		28
	], ma = 4.5, ha = 2, M = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`, ga = (e) => A(j, e) >= 4.5 ? j : ua(pa, e, ma);
}));
// src/core/filled.ts
function va(e, t, n) {
	let r = n === "light" ? fa : j, i = da(e, t, 3, r), a = ga(e), o = da(k(a, ya, e), [e], ma, a), s = k(a, ba, e), c = A(o, s) >= 4.5 ? s : k(a === j ? fa : j, ba, e), l = {
		"accent-base": e,
		accent: i,
		"accent-text": da(e, t, ma, r),
		"on-accent": ga(i),
		fill: i,
		"switch-on": i,
		"switch-knob": A(j, i) >= 3 ? j : ga(i),
		"icon-on": i,
		"text-on": a,
		"text-soft-on": o,
		"control-on": c,
		"track-on": k(a, xa, e)
	};
	return Object.fromEntries(Object.entries(l).map(([e, t]) => [e, M(t)]));
}
var ya, ba, xa, Sa = e((() => {
	_a(), ya = 86, ba = 18, xa = 34;
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?inline
Ca, wa = e((() => {
	Ca = "data:font/woff2;base64,d09GMgABAAAAAEwQABQAAAAAlzAAAEugAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoI0G6g+HIY4P0hWQVKFYAZgP1NUQVSBHCcqAIR8L2oRCAr4CN5KC4QQADDfaAE2AiQDiBwEIAWHAAcgDAcbDIcljHHVhnrDGWv10mrbjUQIGweBZ+xTRkWwcQhG4E7N/v/zcSJDCR0Em6r+XDYVZHRSUvpKsK9WUmYwO2XXbsHx6Vv0KileuQRhy4GE2JKpVS0I6pPyqBdbVFqwlm0Xo/E0mbAxdsalD9UurpYwRXzQdL/MbC99P/fSH5vRk095X3qLRvr5zfThaERGn0iYoH/54KlJNZ7u2u3FM8CdHJF40SDS6f/s3Uk69YI4VSSBhBCiyyCajE0xuPXnh92fQ1rngLgn/ZMf2+lOtdO64zSHOM2OU3HFreCCQ+kawum6wd5WpFOveprUUkslVV3rTJQpouN5XAa84bohOuTFHV6c57/26/HXPn3vzAMKIFgiR4zzwqwRFKpUVBTblE/UR+j5Z1v1MadqK3ouM9S56L2ImN3bebNVE2UWJpgoYCCKCCJHdb1f6O6BFpF4Tr5ugqZmA50/TwRiPGjB+Xk37VEVR+U4s9hHCzR8QvxsH2TS6aZarZZQ13gvO9hcRLT++aUrgFBzH82N1e1SgFBVu1hIkBqh0KgTR8xm9z8IAD9c+5xJNgfzdq8AaIkVgdpkIf8AsMj7bUnVVQGwqqs7V1dFrkTDA6epxHEcx88ni//A3rK15A1IuA5V211cpn+oGNormqfS0lSuStW+01hvEVDkOq7z0jLulo5wqL+Eu/wK+Zdi/QezCy1mhxCX6YQgyiCpACZ7QVI6kLLOAJxABSs4JV52CGEU7FrRaZWpzAshPKlLIfz8eDwvhsf/ezxPLZ29zUuzoVQhT8abnV11+cKkKITDMmisb4pBVXv+VM3/l5NL91N5iBnUkSnQQQUvBTuWaa2+LNXnSYxkmxBKXaw6ClZ9uPy5Ey1P0nfnICGEEIwwwqiqMcI1IT+2u+Yx5gpH/txGPjkReDwQkVdqg4Wok95l7EsMuHN0BUHTGP9X2Ap4F8WAECEkNAgdHcLAjuD4EUFRRK5cRL4yRIUEokoNos48xALLEKusRvzPLYjb3Ia4w72ILl2IPn1oAwbRRoyijQcgoQkNgiAAFiHQZ8CgEaMIYC0aEAK4ATo0gEJQkjKxDLYPuMflAwi8+/U3LzjhUFQESxNkluotMizHV4WaSAuM5bieH/TTG002u8PpsiJRaCy+CJHJlWqd3u9QILSCwzHArpczSMLWB1iw5ZmWoyXjFQxciyoxDGgDdJGvUVuucdMYPheTgpnrolwNY6KR0h2vCAzj9+NTmh4dhuDp4Yw3ww5i3LTPqYyNiXYJadR69TLUH6O3DqOtr46xpk4gmNYwJitl9yw7OixBhk4ya4b4xMJLnBtUGCOk+1s3PYXk720f0E9BX8cR/79taHe1FW02rYNU3KIdA41rqiaEKmo0xbvrKMp+r29rN9tFzdvriWpB2S21pGbTOrQXV7TcwCzAVHBEkL+nO6fSSfdj2XvyYXZkazblnjQBXYb4/NRgw8uSn1Ds0YVBr0sOo22pP0jyCyB3ZmSyJL0v8YyWY/VAACAv/kd1mOB9T+aB4qgluWuXj2u3oGl9oXYvdkPrQHrHNqJjOxO63AZGTk/YyoMy0V6FB9RXR92RerweVmsm+kDpcdcZpJ0ooNtMHt/o+suT2iPO+mNxmRsuDVFUl3Us1riAnHWLZWX9f1SVvUJxemU9V9PzDGgXG2f2RCzt4+GZaq6tyWd7yVrwE2NydxmgUikyX2lk3z2PWIHsybSJDfKQiTnWTpDl+ffYA2pteqsZOhmtP2CoFc+42AHpiGATEYzcApVZXs+tVuWuGXk1cScgVHmEC56O/21NK8UpRkwNK9FUwFSkfSkUApE47d62JwBcPD8cMlva/UL6ma1XgkwwYS5rotPtafG5IXD0fjuzFK5QcJLyLf7msdRo08K3grPS2yAhyu5BQEU2+loTtExIs1YlII+i02wSbB2jrWnhN7M3PJ6+0GFhJpgOjCbuvhxVIbRAoaBvrW73C5+jVr5TE26HnJCVqQC8mCGYpGjvICJAREXNwi1DUL4icXVmm2ux/2T53YEVVKu+mgBQA4gBMgA2gAE5zPpVNdyQObkOnCdroiEuSMT1EoECdzGtFBaZmxUqgFigyIopL9qB9mRnnF5P9cHK/i90JnZ0eJExZdJL71YGGcwLxpsm3yZBTGh8dkke48YkGSfXwrLXdUELLz0JJ8p63v3n4OOLB5wQD+fIO0+h4akg1VNkB0GSka+uk49Yplwq+QqYFKlk2fe4x5QsBczNTDffChnAaC1wq7sOJGQkAXYBeTNFJ5M6U3LkorIB1T4BUfLQQ3/QAXXCIrqSKWFyc01vp8MK3OEutA8kxkcS4zOJsVdidEiMfbhKP/tF+sOfSYqyKkEgUEBhaqeFRf0I9DG0MpUPgUhtksgigTChE4ER2J/XDKJRBSA4v2Pu6Ny30/en90zXTG2TS+PhsW24rX1aH9auSVJQwoexa98M5vqmnTLqJ98igggtnRR2TgFBmY5Z3lUSymll5E4yWbUatebC6uHJvALEYnO4PL57kftNralraPrhl38IUW9b14WwNSfTslSLVm3adejUtb3hFky2vEOiMVgcgUgiU6g0OoM5ZO7nH8zKJS+lABCLzeHy4hsECUMiFMMSJanmjij0L3PAZjMQ/yyMXkIk2PTVn2DuTphxC0aXO0SiMVgcgUgiU6g0OoMprwCx2BwuT9Ad3gxXw+5NH+vTDkg0BosjEElkCpVGZzDHmR7DysolL6UAEIvN4fLiGwQJQyIUwxIl6aEMrKmAmrrGptmzvei2hxfCHRKNweIIRBKZQqXRGUx5BYjF5nB5gnEZjIOKmrrGfg9x/UCP3/ZFiTtAojFYHIFIIlOoNDqDOc6AeiMrlzwpQCx2HODy4hsECUMiFMMSJWmr3572tKc9K9JM/wRsPAMriH7qqhWQF72uh792lOMLRWJYoiTVbA3eVBybVjsaINEYLI5AJJEpVBqdMTMrbvpQfwe55KUUAGKxOVxefIMgYUiEYliiJB2XQRZU1NQ1Ds2+9BhkBlMMNt863O19XrdnO6ipa3wFFmewJNO/JnuS4wtFYliiJNU8gS1uYKcrmrpEmXx3zkoPnDjsVbUrUP8sg57KoqauUXnYpt3w3YAsdESiMVgcgUgiU6g0OoNZMueDrFzJny8oQCw2h8uLbxAkDIlQDEuUpC/ZzU4VZbVyaTeF8NHGJnpgANhBLOPz7d32/90dINEYLI5AJJEpVBqdwXx4C/IfpYcUEGKxOVyeoFXqjQo1dY3PwEYzsIOeHng05k7/rdDTQ+B75/0wXaw2/1zlu2o9evRYgcHiCEQSmUKl0RlMeQWIxeZweVCuDJ42nwAsRAYTVC2ECYP/EqQ4+fZrtNBsAYSIllNAjrkW2U9qPmABYCFgOWAVYC3gJkAT4GbALYC7AUQdgKgHWBRd1R1JMywniJKsqJpumPkCsmzH9YIisMsCAAAAAAAAAAAAAAAAAADogjDuBoqKuEAOfAghghgwJFCCFJqbSiBQ/qcewAoCIMCOwBqCEYouSRDPZOqWHx7ebRS/cSs6j/ggLn04in1VJeGoF7t/OIb9UHq8IVQfnIq7fzj1ha71JUX75tt16NSta3jYbSWt47ubohWmTdBziV1MoHZpjIuQXJ4iG7xrsf0AhUX40O3V9dViCuaNoScoN9fSGIRbA6Py1HenKmgCUy6CWBAJDNCdaVIycs4ksCGEOn9mR9rTkkTyE9DtsG996AX3srNNFuFu6EWJHSRs6MLOAIVY51GQoHhthACKlwSN0CBCaabQS495hshgG1cjbfUyI6XyXrJ0PPYXZ9PRJWV2VF/3echLkmKb6+cQRhIhYW5HuElWsyjDMFVAlKVxjIbxrG4i5jcQEurIFB6Tn6BkibDrCwMX5gnzegu8M4FYXB+z0KAzRq9RrpXnDFCd/YtT6s3KJniEkylQu5pG6cQNEYneVVNZmIH1oelklAf2YahFkiUiqsxmWQK0KPHRVDwQrVAFtxwS5RRQPi6mxZRnYEMjp1wAL9vBPYSh4H3hhYL8SqV8eeVnmyBPWomBahPzW7JDakNQoGhk0IEnmoU3c2UF7JQcXHKly5AqJJuK5uaCb2QdjRR6ZmopnKRSYmql+jTpImV5ZXRqlJlhmvUy2XlwFai4UT2S5XQKDCavi7ncYCqbbJ02mAStUDv7Q6Yysai+Yn8j5/PQSLCpJ1Ipao7z7huUSlMsQcF1UoO65nobTRfRvAPNdhyxKWWAgxJlzrNS//0XMC8atw9e/cmrd0GLLdp9bq+/dDruXCrNBRBoF/rN5oKRGEFmc4U+plzhq4IIVJ8tupsgjDJqjU5vMP7FLG8UzuEUpdDoTBabwxNKIBiRqzR6zGjGLVaPPxAMNcUSyfQPwLss3b2DM2Z/RunesxZTmmQQAPVkzQZUrw3kfBEtdyxqvtvVgPwfNG8afE2+4yb0x10B0L84DngSAPLX2g3g0IibEYYdWzbgRt1xxYrbCIAfD1dFDEiq2Dq1nSvUm2/FkATUpYHuTKHyGOTT5OlkifSG3Vao2cVr6d02bFz9xq3tBtNPxQhRssXYb2SAV/LhvW7i1QQ5YH3k7eBTNsebLWxWHSgfTJeBrBJTKz788nEYJnKZCjxglySUlWnVUYfraCM0Q7PcxpyFs3NOzssVchXcodsGx+O36+8KnPpkEkCOE1boBW8nK1NNEug2ZiPOxNmCF0Sf7Egj/G4n58L4QS1fK605ILBCZv8BADjx6okVJ7aciKMS5F1JJBF+PWwDBJALmOqwG0BeND4H5NFs8tG60wf+8LmTbvjbn76z12fOecdX3vaFd72n2yWXfeQvhJiEjIKWjp6BVQq7VByngAxBIZnC/cB7KvSD3fa57ltJIOsOQuKwtepMUW9Wcp75HcLkcit79zhKa91Kb49/ue72vWM6XLPLh7qcdsIZx3Uad8g9DrjqcBgcdcUb3gzQ4x+fRIDX3es3r3rFaz4mQKGJMIRYUhpKKmoWRiZmcg5eLm4+HhekicoSka1AujVKxExQqlhcmUo1/c1lzzTVNNNN9E7dlOpx0kyCr7nTu7p7BpupjA6XP88e3eDyTwZgTUL0Y+4VB32QWTvQbQJk+e4R21z+sUgtaS+1ym01cHWOK63MsLu82najcZLWTmgz9R+kKRnlKy8yQCnWIMtYXb9JA7Te6h33LXCSsJcCV4ywwHDS+DA2YrIZZk2uZ9AkoGE3tEYcFpMK9FIzGIOIEzArSRYsqr00UgYY54JltZDvLDybnOfR6ASCUVuUUfeeOwrh3EWk1gqfVUP5MKbxfgylljRi3SFTBQWlq6PGQ6Wug/EqIlC9BjOjRH5jokRVzGYOBC2lu7IhpEnkx4Cn0GfGomcWYEGWAXNLe9LV82dURdiY8gWbnqQhV6PdCjee3Iu+l5q1Eo8a8mxMzdvH+4lut63c1k6Fy8ffcri7kXBRWSMgy7l1hovX7vT0q+rh6kY5hZqPMHFBT/NiBCT1PupiFMwq9WjG//5XsPS393kjU2piFG5IXAk+Yx+4Q6/7BgjtmhDuIpdI7d5hs54wtEw4s8dTqMQPDNWfArrRKS6MvZb/pJzieNkQUUgFFOVX/bAWGJTJDziDaXfuY995Ts7s41lKwo9yY0F/q/2/QjG+5chClVfgNzgTOqf+uNZj0Bswqpp/Cf1Nl8VzRCl5IRhO8lKzi0swHpXHNig7lSMM0h67q0gjEB0qmMErpy7h+LguoUqmi4oQCxTQidGxbHE9vOShOtxIXEN5DR24HS2t1BYToTho9RyIaclNXUKnWbgrEEiTyvTVLzrL2YnKozG8TnEYIzR6J+AzIJ4sSustkihFlIwijvW6falTNuJYljcZLp7pU3mPtmA0OkNTRvm1HmWjXzS+XqvAASRrCel2m9OW8WrjiZ+TqLbYsu5KMMITSIAjYPciHX8CCESFS4260NnNHahDbf3LGpSkrsQ+58xzmlGeajpdtgJ3hzyBOiKyBQ8mJGh7R5mPWvJ1UOLuYQPlCGtcG86QPrdAX/MKfG9ej+qB4kqM7ogQFuLQS9MBC7nrEWs6ZH+HotvUNc5TMZ48E+b7oR7PFm88YsJ9E03HMIdGX4mIQsHx1/7irOykER6O/Y03S24S2M+2XGzvhPPcStDC0FV6EszbM/Ud1gAgsbi2xxLhxocW+vI9JN5YTjinEJtKwh+f4lGif02Bglbmpd4C59RBVo0vKwt3T66ekSM4gwIjlKsT9L6aGKwbX5llVB1/8l1vT3jM+TYK5PNzouzp8hDa0WLza72GqpZDOuYcYybM2vzkVEItJqE79Zz9hICTuAbdTFq1lLVVftrZ5G/Jrkh5KTfufKJ3l0/xupvkKjJ4N5z6IsIx3QqkM7yBZWgCDHq3zmzeXJwP5T87HoxaRAyygu1M+9CuLcmPTd6xVU0nFwt9GqK05MrTn78FpXv7ewK3hxxRS0TezQwW6UPBzXzUGmzIFTzskVi6wyUlbZrQMU3ZY+Za4/w5qnNn3iFx+fXFJDDgs6OrTP/B01b0HKefl/l2VbOqYlMCIhq/9meoNm4ewsDohQ9x3qcpD1oVZRD2M5lDbocCCTVBizKJo7qoEEL/OGFYWKMwviscyTVcbCJdfuDxPIrZJ4U3u2GKdvxJq/JNLazGCb6WIudil8NPmNSkYxYSa/0tkaHaL9JRctYxE5vgbSF8e1ECRyTdxU0ODWWnczZEiA2LOfmOLnYxsbXpBaDym7MVqRjDtl1T+lmkf6+Oqm3stHbDtu+eFMfdp3k2CNN1ORsAf2j0wLcu1JtUaY9dTMw0vr/3zexVaae5m9l8kDp/5/nNYUWAE1nPB9X6PK3A91fWCi7TCfMzyWJMX795xcjoNdbViyHxCJc7swYU03cJ82MR0YZa/DXEm7ZwcXMrRrRjO4n0ql1k2cKz32FUrAoWZ+fje+wZofrlJpCWTht5+76X4c456/lzvhoXpcfQYUc3MjyKPV7cnOaRaLvlYokRKs7rO0F0Mn5OVDm9bSEvsxktoqMKtUNATaFtC/ma9L+ogam8XpctV1GlH/FHixWIlf0hX6bXU6PSST6hl+YjxCtr/PzJi1Bq8p1qa2iQ97Cz+EgjHYNvF9c8ocSnEL/X2i/U67X45ADrLHl7kzT4zB+2J8qrLf10uEegZ+vvdSVYPC/faBoeEiRDEzkRTxMzk55KcjY/LmgW84Dv55e7P0NspGK+DrT9trcSJBWlzAqjkoBLBaw+wSj2eCqhxL1lNsQceoFJSyOeF4l7h2fYWZ/KN3fKI6MT8260QIsJsIlU9rl/w8UrnnZn+pL5D1pXjms7DtHeIOVu8bhpUW1Sz771uorY31wjx/VlQqWVqEBprWNQ4+hfskO8hQtGG09ukvX0ItLUeFkh2zqizY91O5ceuUlV4y/jzZMrtn1N6BZZnpWmskPYNF7NLVV/Tq58y6f1WRw4owR589wsFMlIahl2BtFKC30kBrSMRTXKD6joachijK3pLh5BhddQpXLZI4PAzalK+nSBLurZ7lf4J5Lu0uV6gw25Tp8WstV+1gBL5rElu/b6KDceGekkvxJPJSq2iYLs9NQ2ZzmipmKBLzPpCAmjbC3YNYauBYGEzgQno31fG3doKPdokxwZur9Hm2PwPZrbcjPxnGmKNG+IF7ciQqYNpZ+Em5uwkdqpoRGamAAtTU5D1eyfQc3FdNHlgEQfKl55z49g3orwjRv+SPclbDeeh3LOQo+0Uadqy3ziA3fsNlCkmpsgnOVKX3iKntdB8tdsLM0JR8nAbg0JU7yQKpwrpjVNCHuCxY5pHqllzMe2fjhbEj9RGKFQaPSyYpYLMpOIdDW2OM+oztu2ISJO+NlR9iRs35t5wk9PM7gbJxHxGcsUv7js9L552jdz0vWLBIMGakoWvE0/5GzgX7kUPLliRS3z+0UxNGAVk1aQ56uHDPc/MkRW4EbW/70X/xYL/sQTpN/5pc2RYrcM4trP1GEPIhO645H64+ETJWdhliZWJm2RE0msMEvp0VTbAuu4+261fQudVrHQb09mdjPCJ920LEDNZjRM4tlnWvVLgiH90tlWBz9MMxus6IaQq4cN0mMvx9YGXDumZYvT2mBsDbxWEmUZHNQWudzhhvunqGQtsKsQGfKRqtRR6bH1MhRYYZ9KqWedCHyErwAjhNZnIpGnW9oKbu5axS2NAeW+XJdR7Ktm+RdbLUtCAWC49pt6FGin8ZjsB1nAvmSlFaTHUMk+CRoTln2WFTZ2E43SzppUWEccJOYPXC6azSdOW5YmwMm6gm/gs3m19nuUN665UC6HYibxvMa76Fcw1a2W2CtAekzuNXtsHEQ+31rmQ7WFdBML3ciHAmb9Pwvt4AJz/5/tWGu46PGitcbrg1wJ+55pbXO1KZxKbY54nm5t9TyzMZyA7UNWnZOD+iUzCPxainFSF/9yTTh932Bo8SBgp0bt6dEp7ZlTDcPp2fZ277ObIqnoKo/9mf7+4rjCE4YtvZh6STqtWdKPWSht0y8LhfBKZtucdFV+79/UZCTSBKoSJAIQciJPf0KG+zFDyG/YDFJgDJ25Oe/R19w71kFyOLI62yAT+FgO3qJgbKbInHxjWNgLVoXCDhrHXvloZ9f5jq4/GppVomusP8ZF0ohC78ygxUeY2N6a+JRHltmD+2gomaphakIuw2agJMgCZX8/dPjMlBRmjGQwRBrVmAuw/HdtLK5e2DTY3KtPceS6dXt8STlm9hkUkFbSgRFbyrrblWJxoE0Mflj4GfIo8tlCEJtqGdBo+i3j6LhMEA4JEVnBjcqWl8ui7R/S5Dks+X1gjnfeHMAjj2oe6c+OWsoo+OTNUfRC8HQQPR68dHTz3ih22HHCAfJ+R78HLS9RXqRYGu582/OcFzjgYdLfT+MveTiC06wkIEBeMryAVC8/4sCXhEDSYTQnnYENE+1qu459XezXWtUlNK1fzGxzTYJy9Vmc4ePpKI24tGql8TMeBxWCRScf8ccqXTP4PB1Z738oJlJlEkOzAi9dbmjSGHSq2PsKYnR0BCW9rcuYxk6Nst9qVfS3azBDUiccsm/IbUo3OxGHtL2GdNtZ+4XYyqViWiqHbaXyDEBCgIOSFyeE4DF544szB9ZkNHC/1QIPRJ5VLLKL2FGFghV1zSKeWUTvuBxjEoEGQhuYnQyGDuWbslYXTyxxiTiR9/1yI26RROKWOPD3OvVgCqE5ZcBihftXrIFDksuN8jF4QuhySHKTZwo18pzYxhfZRazoznNkR+2Nb2BCYXyHqb+HsQ4sVDPjRXe/S7NWo9SlvKXijvJh27hThwaTSJwtCxyDC9LMSdodH1BzLsagmNyqNxuIo/dcW+kESowv3wptvQgee5WNF0o2OM/kolMaRU46J2iALoXEsCajhvtwHO7JoBo4JLzkl9/yo9M7IN6j0mWG5TJ6yCT05YWskEzODv9ygo/Ji5c52RAS4AgywF0qB26KV1PDMNibm3LAlAfyBzjQ7xKrCf2bHn3j4NfFoxPtNXtdW+E8S0IoF1r0OKC8sUaY9XPh859t566/wLUeyHX6jmR+NsYA/kA6wdBsZPBlXinD4JAhrmQX6KmRA3eDdydZhTU35aRa2Uu3LneypUIXUlqIBcUJVs4Nue7MfcvZ+2cqXSP7+Jh0YqjHmpq+fJ4an/m5316R5vFF8sby6UvjjZdDsaAJkwFT8+HP5jsXRfQXEX8gD7wQY4gglqNGaFSVgQcE2FlPHnHnmllMsYlJI0WtkzT5Rh1TH7JEmLqyyZdn/vahQPwcvSRv0gGpjmVqZLNRWz3AH4FFvghPLg/zhF6pgus57YN9ckToiDP1PBnP5FQjqAMzcAy5Orz2HbrMZlIq7bjsEZCEaDVqFUEoOCIf2QXtUtDeo0/KNg0flQIAOMARZDW3k7aGbsr1yl/m5ID3X7mvPHX45GFVywan9t+XrxhZOXJIbVu+Tb7YNMXy7Su2g7yz1IHrxuErC68Y9/18Kse08uVVL4Pkq4PlfRfOq7aPUuOv3FeePHjqoOpBeXlrJxCI4CUItIyPLFdC4KvVudtx74uq8vsvuvmv0NVqE/bM6ofFTzJZT4qbmX69oPjLKtJOyi/FCiM4u4Sto1IwDoeCcTNL6/HrUzct9QytjM2mTbjypEBJsA9FdE+3tkbciu1ptg2WR6zCJcEgYSqWB38/gU8yPQ4GDSk8/NFM+RiQIw1d7zF3DT2T0JdTmjRkNltbf2YVOvnCBHOUDWuTQklAKpTE527pO840UFsR8AiBi1e2kn7foxmk4UGfWghpM/W6PDgv2qOS1UOaenZ17UjhaWNGV8yQR7lip0CEWLDb+rBWiUQzQtB3RsNXv6a6t1m2+Qz/p38dUEeguorN3D23VgeZPEtTBLeEI2aarT64o7q9AxEU3f9GW9SgzUiRjEYjSzdLAZ1gikPSWMlsfZSyUt8U4yLCTN3s9t/wclJX97mHz/82t8Nk1jVvRmkvkuFpYT5OZ+B8PsNMOEYsDOYIToMGrPEFC5BxJLYACAjGLp7Shyj10b1fSFwSKeRNcVF1kiv1SiXS+mKvxlciKl8nzwg7s1alqmQ5Jc6GHxn0HxNPHNb7tZDCj+t1sBRQv0zgoXFzTLjH6zn3SERL49EIs8AUhLgSdLVgEzwLfkdZg5K+kaN+7UbnR/w738peP72KoxoD94h8i4SRQNWMOC7hC8ySJqtRRoLzKBcJYgZZkMtxXgP2dw1YUjrsgJ7dwpEW9jY3F2gZIKV5vbC0NG6Fbd8UVy9ubHg8+3db10WK2qKXkIIyM/TN9n++4n/xmRScJIq0rOezJ0qryPvrSufnkPI5UwW26jdpFN/3gVfY+dxYTXmqvlhzQ78HJVZTDtXXka7i5WzgWPHOWGHy0waBhw6tiM7TqZ8Fo8SK7pff8pWcLqN8TyZ/QC52Hp5d/NHn8Ic+ZcUnw7vsRdVSkwlWOq3gAhHWSKrCkKjIs+MlWu0v/CT2ewWQrGlC4s4rb9Ppr7JpMgf+K+l7MvkH0gMfB/A9kJVeHfh0dHqiFa7hD4LrRINLJYJcOgPFdJCov4MwEZVSW1dGo5XV1ZZQbzScrKo53dBwuqbqZBlqVvAFZhWKmlUCPq4A24i1nyyYxHq+QIqwKv/qW3TapxyqKzWihqpCkLDIs+Nq9WvkH0mkH8iPABL5Pxz4aBQ/BIhNLjxQOFTA6pXcMejvgN6thEWI2zf36vq91ju57NX1XPkb/bv2hTKLP85bf0udPHOSZQg5tCqvQyfA2dfWC7MaM5oQQiEZIgxGRNdn1t4o2lr0Ug/qZeFOPod2VOO0JyITBrJ/P1N54VBl5aHzxbzz6f4ukK+ILp+VXXSbPHHacPuZJ9n0HfDvgr0x5gjf3yEtA5GOUZHr/Ph4UBC8OZ76Bu+sAExx52tVmvxGFUi7dR9L0wDZJJgFg8kwZYkspVJ4De/j1Hv4KuYun5+5s7l9D/0QX8sccbuYO/A1bBT0pFAOal4jLJdbsZvX/oh+Z15lsfw+K24DBDIXibYnD/JN7lJ9zUfim4iJsL4Cx6qun+F/rXph90F5e3wkjXSoMGMhYnJTHKhdakPV8Kr04amJPXHk2nronZ3pPVOTIcyER0XqBpcPUqlFSxAj0YiAN1Nfk5aATZplo+9nBWsvYFgf9+fwZ/qJmGXkTg4doVD/3gm8ECMod6MNoF/nfqy8OIKc17L7tbNma/dns9p9s2Z1l9noNm3PLMW+rI0z6NZJiEtNF6Ni2Su7HG7TY3BLGwytLCq6FNTMKp9X2OitjiqCovWx9mHEHliLtLYj64NBZIM9btbKAvRYYe2lDV3l7mpd1P2oWt64UZdOaGWz7GIRy+n7OMidgoTYQpeY22g4TzULrwf5tcx1bEqGUuu8NrDqb77rk/zuJ0yoq5pJ12BUFhcnM7UcKl2rRVpNgvlfvU6DLDq5NELRYaQEgjY5161ygU8fQwKQIKFC+5ICEgQ5URclokSBc9PzOiJHADuIuOrJO24e1/EESt52NPIHzB0dFi1ijDoCAqzh5sr8z5wMJjdBJ38Z2GEpcLl4qqg//o/A0HBuFXFR30aS9EcK+X3WztsFDVeE1z/Ycuo1LYMvegr0xR7WAqebC7bn4QuhVBJaiONaqdSG4nJEMuVNJrMtT0vcAm4AQWqjXQIJ3y+U3vXcvLu2DtJblQrMBtVt/G7joruhAMRuPQSgLA2GrEtTPt8T1mGFgoV1ANKjUIJuNNITkJQeB2+wZhxX4lKInsDF6VXFJJKECpXEy1QhJY6qJIm3MclIyrIW0qv+3qrvEyvaxO1bkOK7xSXvlIuB44nlzytVz2qX3HnijuZZJepWtQ3DOni4DZy+SjqlIJGQE917DdkgxQ1JzdG62oM11Qdr646C1Lu/IL8gFT2HnIPhcEMCuWN5Y6WJ7RmHqWNBI4thZDIYmInBajEGE5stpvHQ6WZFFsMetz/KbeFzs1yOH+T8FtN5AzbNaPiYv31gu/rrxzWaQUAuMcQpu671/+GXo46AQsBzydCpP27D6HSU62lvalYG6J2rFnP8YgVqVoj4a79BpzQVpzNSHs8e42Xm9Mp6wQDBMSuin+Gs1MyInRdmGC1qx19SFCOR5FGryK20aGmTRUnWU6XYvw6dyRVir5ssOiw6NHx9+wIBUlX8asVBu8y+H+b7AjwY9nH5AfRrmdGEICZctn9cNj7CnupHAInKvTXPUDHuQB13roo8InfGpe6+s8twIg0aPx7VtWxQbrwGX/v3OvymgMFJ8Gzb3Xanc5orbZSs0zWYXfjirt2UhYm0lW6goxteA68ef342YGOr8uEFwrkq84gGvP51+qDjgeFr8FVYeE34z6Yt8BawgAE3w9LEdng7aPquzDr+wcxfp1S8mZA03GtsqHeI368rqHzLAQnfmQi29D2FaUewWdswzQ4M5BCciS7QM8fbHRTyUHoxZXRMfmACkTM+MbxF/gDpn0Zt90dXTGXr6BQTl0cxDpMdKEYel2LKvklXcLkKOs36eZ6txlgBJAeLI+hd/n358X+FlePwCvij349vpe+BXu7oHl5FerStKF//j/De2yLg/y29sScuAqjE5YFCxYK53qG54BPFforsP0zzZud4BufoZ8uTs84ES4VlAwOlBZWlsmWl2RveKGQqjUyhUYFRVkluE08qAFqoeOb2yvJp1PfajCkd1Py8rBFQ8f/zzfLPjk8hMLBbpbk61bZq8bCK5/9b8P10T1tzJ2svbl6xdMuSc88HAmoCCAAiGMLr8GYZe9w+7H3cAUx93GF8s9dGMD1ITkIYm49eK7LhcSrwFhUoguF7KHkSbSC5GVYbxJyaK4R1tTM7uujECJ3jjWgj2FyHLfiaYRxlGKvq/MIQhKKzEAaPgOCG5ri+290A7YZv0YgAFRobRpUbHJsN3Vs6unoaRA14tg046U9U3r6StYBPDP2ssIHk7dvZjIO7BZ6iHYuuBkmYDT1Y+sC2dNHID/uRdEBhVeQ41l4N9sJs6JYyDx5J10Yb7rgaPApD3x2L7hvQAwE9mAl3Fr+5WrZV6z5qq18PbQuoKbbC+O8pbAu/cXv9rMTn6ud5/QLwRb4UXx7Am+MP0uyIBSCyPTcMlwV7Lu/xWS5JhnoS2taNFduTZwsL3s6x+Rq8CtxGpHkP9jj27JYYOz+LJYTeGZrf6Vgt2yEd9B4VEmk4+zPU/Hl5qyqO3ePo2t2tsLecLYD5CrFR8c0/1ucBUtdOrK4537536FhZPzk5o7r6fnpiBwXK1wAA+lcAJEA93W5ZxSZxubjRaZlID9VrtU8jkH9YwyA2Scv7x3RXDaVYuCx7EPYSsfQyqqHesMZ76feRvopN4nIMZW7/iVaHQWzSPdAjacZg78XPajeK+8QO8cviLs2YUAYL0VGLOCqOwmhzAtAuG8IAUnUjkDVDAlHkL9i6pYfiHvlUV/wh10QyrOI+saPXl6jiDwqIWdglwyjuEzuwVZH0lekJA9aQv4rKLY1VQHmhyyXI6RymTqZ1BOGyuUDtAMUQpDGAfeVdfRhvzS5BQEd20AM5IDtlMpQgl4/cTENorssrnIBaSIVDIEAXguoBcRRsoveq3SvsBJm8a+o7wdyno3GEkUpBS+OG3J4SvO9F+g1SoE59tHblJiDzmJ+l/dlkAXlGsG+x00y63PBE7RaxOL+kVyyXnKhfROqO3FYdQB1qf32JuCq/cqakJmdK7QO+0iKpBnV0Mur+/2PYV9tLiAAICqidIwIAancAoOaVKV+pyaa5xTZf2+dMBESfjOSkJFWZlZY8kW15I+/nzxzLSNGUqdyVVxOrvv5Xj9Uz9XLtql/r70bT9lbU1rRH2jdtf+seFIxxcAyBIX+oGZYOdw4PDk8MPcPQSAQSgWa0jM5x93hqwgjlwrzJ7ZNvJj9ODk4OT05NiRxrqehG0Z2ih0RPiV4SfS/6XdQrMii7lOeVQ3WUPZW9kL2SvYd9hH2GfZVVs9+zv7O9rLWur94uXif+RqytP1OfdEWfLhNkpnASlLg4GZWTcpH9lh1lx9l/nMIqrMAJ3OGC3G9YEs4Nm8Kj4Vl4H36Cv+B/OAJnYAy+ww8Yh5/wC/7Cf4A81iwIgmC0fJP8bvn38gNyuIUNBysuVrysUCk+VHyp+Enxp2Kf4qDihGJQMahwtnS1jLcalPOU25RXK19X9ioPKQ2t51pH2pg2eZtBAbGGSCfyiTBRS7QTw8TZxJ3Eg8RzxMvEV4ifE/9QT8yflF+cT8kX5Mvz9fnO/CfzP8//v2cK9hR8VZhTWFNILRQU+gqXFV4p/L6otAgu0hQ5isJFbUWrikaKDhZdKLpX1PQ+Sv2G+kz9Cv0s/ep1bt3lhqIMjmEPQ8RQZ/AZmgxZQ6dhlW7SEX1WPwp4L28mYJkAsv/9fuOth/Nq77vlLAvMWm/Dp19LViVbC2gOWA6AKtlXOX6Fq+jEUvu20lZCwu2kQihy+QzILgq+LXhpcKZEjzytimWQGk0iv4koauwLuQyt/FqrznBGsDUO1vODAuDlzd70r58GTz+ikux9DBhRVRbcnbCQSvUkO4KeFLVWJF97TfuT2t1QU/P60Xbn0fxaMNJWz5JSvUZj0MsXlnoFZCON8qP1siJn2R9uB8TTruEiicEpwzQ73V7vzrfsheaMyRnnFq8co219ry/wOFWQyMbJ/wZNR3f+uNepDqDAOWN617QVpdskPVlAFG+mjIk9xCHTbu6EKe3O4UC3gLqmB3MOH48NO7GeDRtfAMn1shcQkFTpcfnLXzbrbUf5XKR0wrlc/7v6UDVAYCOkX/bj4M7vP4t9v3+QbxV6eUYWurtwZQZipKwTme5ditk+veGfaxxDbzOQbEEecseg7nyJAw444MBz/DCQ5sEQnzTt3YADDjXdoB/0Rjzq5aEd2EtcnQynfyaVKLIMknuFmjwtX29f2PDwNeZm2pvzvSoH1dpg7cZTmE4pnKzhYGXvo8f8ZGtiKZurI/aYvirtQ+kc+8snKSqLE6BTWgFZZx5lCmdeBz8FOaZ2+gky5vp8ywPjVLFH6tQ1B8ftfOsCkbk8fIdAjAT4uQn4+Y0Z0HrEDb+kr3UocytYwKj/lqHCNFKqxKbIOVWhITn0Z0IvJyq+n8loZpfxA09GallXqXKjejwSF7Lufgkk9VjkPZBGTfOjbCeop7ApipHdc1PEqa8XFnpoJVDQwm8sB7P4gOenxFOtM9rcUCNCuYoR5EKsawxuFynMAgdiuDd43z8HtMAj+o0zu5oXxJcnarCGh6SQv3fDtJ8YwHCEX9trfM3QpBVI4cm3ww9MPlZ+1F1Da1nA+tjyurUUzu2W9HzSTKjRgKQZtx15bUna29GTvNo/C/EOL5Jwr06RSBD3xleGQDEiEylWCpFCrwujKC3i+/mId6mdbG4OoFZNTCbJtOOfcdO6Qa0XCj5AqyFP+MEguau/HOzWlzdnaxNFLgoQL/6XaSb8BGeDuXJMhrkZewkWEPsbM3cRWRohyRDGDvfZv9lnm6evVPaIbtArKaGcNosZFDo/8kbSJlaKnjiDpXkMo0iWN7BCrdR45EPjklUniyv/WTnqmjK2mrzLLrEyRXDPEvbvP69bgGFtaA6fqsD+r9N0zcH2BRUOJXtNw8SsXRiRx3uVhFUH8tL37OePA70silTFMTx4t2BazFq6OD6ZDSh91WZNNij5RBjUtvq//30eodk9kfFXlgIpXHeftrKSDUyLFLeotEaa2vfkaNM5yxFUxoLvrcu8Qexk6HniovlEQZBMx3uGJEWJxVbS1O1TKa+/J01JIgcsux0ROXe366kocoWpBeEKRwtsyjiukZlc/iz50UrYtBLs4AYQ5AtyFo9EAk6VcvBr5wWZinUwcvZxprlHC9II3aiWr7Bj94UbxwcKpdKx/1lsXm6K6sjxzsPPwfzYGShcXV6KcDCaNLgmfCelCLLB8mmZtCKl3zFhtYfJDJPk5PXdzv5tLG880eANunyclq6aO5J6BSqEZakTyvIl5gl78ZgQUcQG4ygRhEXXqBDNaGLgVTRHZZWDAV4F6nAIb0+PzB+wIoJ1O09XyJXsUDgP1nqv2mPeHK3rsV6Z1U8nct+P/aOBJ9ia/l6ZySBtPyCHhVVo1Qu/uzgNKi28ZusGMtj7VXQI94ZO3lL49a6GN2etAIXXs38h3ToK8W6dEj1+Ltbbq/AMXjZ2Lh6Z1hzaUb4mDh6Pu7XL20AkWMkDK3gRQmRZIahiie9Gi1l34qHOTrDEgATont7CiXYXBiwBWwZpI7v/j1a7Ku7RBHTf0V3ywuatKslHt98WuAR0mB7PAYgDQwLeZXH/v9Q0kIrkTKScS/UFuhNJPmf1BTP8Z1MkHYyRSUqXZsY4LnC8tIhgNN5DYxyTOxHJJ1QVxSeyixWQlxfS9PoNzCtbXuvkMwnMORG3WOnQWVL1cYSoucasUgJedDiDU9D1e+mCqgQHQZCXlhpgmngt/3IO62MpJqEqkJudpGDiRAGbNHsxXOaaOCyvNA6COXjJoEf8ylb1rjh3TpNQMFhIE2jEzeJTjiUnYwmqJdMGQtfyNYUwCh6RbtX5nNfbFSjgOqQMinZqce5wBGFw4mShvWKzM0L63tjEWSJWc2vEpz4f8mQVrkyM8m6xELEbcfKg+T41Vet6VbkkoBYoItOkT+fR8Ry91S3G4+0l8PwmsUxErVErpMVFuKfkF6sTEww30fJpouxKBhOGOH36i3mJmFxIe91gmMvh4n67nsGxowTFGk2VkXjGuH+rQllMnvfYT1v/MyShYAUY4l0ybTr4Gss7ZUxk1BTX3K3SKCHc2bjcPGSP42pGTIGYGCja7++aCk/qVBEeqNVjntPUempuBWXUG/QYwRl+ktefNmat+oeLGvyeT271yMM50XA4miPT9stuNfJIhlVkibHFlZsaD5qmf/iZw80lUqWQE+VTIM370975LAnZq9Nxaa4h8VNvLfRqIJUWQNZrrnhP7/gE1f4wcM7sfSU+2C6fdPdqNZIUTbbBcz4aw3SORTH/yJndG6PfDk0EG2+YTm7sJ02Ul1Y/zQE6qDDwIuM5INQJmeJrzR8jQVOTvaSn7VL/oxz9PwIc0x2yeavPLF3PpDc+4vfte6F3QDd65O1RlK5LqZxHp5cIPM/SeeuPZX3Os9378UA+PzHT+Fg+Tgu/cCAVdo2d4Y2A+4aPvz043LuDE0RKRxXIaLxQFsDq1YZHw0cqel/qQLP0qSPH6yauHjZQcYKYSDgHGRv+YcPUZEnPYomjVGEJtnaqpdDqX0yOFDDllAKpbDKptFNUy2H5UZmrOcrR4fCyLIdK60+4PVrmns8/mEjJUquTwMiLERiWJFmAMQcXdLm2iYYK5JbMhpwM86koU4o+Ob6zUl3kyY4mQrFoPrkgj4+h/TtVzbmSr5LWD76+Pz5gVK11raPVTohahHTCWyczOjvqn6iJxtCNFTJuR3aXKi7UjLjOunVyudDc3um9QQ44fuB4ja02LF+WzaBy04V8ncmtXGxI6ITUR6JVdIhrL98VotCx/ifo0h+TeucOyQvBlPFM/HYDbKoyOBgKfazYuGxk/lcZWPgEmiRTUzUgSoSG7x/57HNXfZvMEgYShk+uOp66Ow4SublCKgcXooYXHpsMWSLnTY7MlCN/Y0YZ48P0qIKKfeB3oyitXcoCGh2NI7Tp11BII6PvQYBcvGQrFKRUctrSZDrw1gRS5BFyrlLF2tElPDKyee+fV42J2jg44wnjP7yi8YamHtqkPC63ygjcnJgaiwnzhfLE2MUBwmDlyQ9Gbw39/trtXd+vGp8FuJtPwAIezgvZ+2UPYCS/DsQQVEW8B47XB4I+u8tisVt1Nq1O91yUqFQfmoLeVDItXMHc+wVhPoEaTULVZcRqUAXd5CipCLol1LL9uCIOpWdkfJhGCxuFq4PpNLaz4S55YEKa743YZouU0grZPjY5hfottdGcqxY8hcdHTwPyS8OAycGF07m2g9rGZSrbETLMLPeBICo2Xyj/mGeq/3SHefynoYux/xezCpbYRQoWlu7UgSJP4x/1oP3U9T6HzKFPC8emh1DjfF0LoylqC/ddzyfosFsnh8IIewIQmnQVcH/56WhgWHfTDo9typEW7Qe+veilNTRPa3ZQ4eBvnezD1eN5qtPREr1exFOPrlciY3fPVBiRFY30ar9fsbBoGRynUu+t//pMrMflinPEedz0ZJ2wSq0MaCWMLUpaznKVC4HJmE0n8YLjKkfFMQaDLjNPI9Tw7SNVZVq0GBcepYDCXjhJVdX5sQobMozi3pctZ01arVRm22pdsK/KZskLVDYceRZl0IsgcS6XKq127mcX5WXOQaUXhIMZQb6DBWZe2ofLtfkZk+nBUo+gPo873qxtlCl6Ro+a5cjXuswWq/WrTskGDXNQRkY0qzT7in+SivWk7S3AiKqhvHQaDoB8kUihLOKW2YHhma5BLh9L3BmxRSJr4AqzRm3QyqSJbgWymZL0oNWKnWSsf9SOuY0fwimzrJjSYkpdvjtO87mKa1g+v6W4rAoFvEhbR7z45DsNxK46p9tX6G2pNFpb6ogXJUX3K+ZacWogY3Pu3qFhM74GIpGkVbXZsnx6Tzd7QIO58kKw5E07wU1BTAYOqgdmu/mXAsdvSYHpfNJt/QbgV9t5//Vi3J5z7gB3TNx+C0B952xPr6/Csw9Bm8jg4jWHQdyWJJT9HcZ6W2aQODwUI+s3of9WPCcoRAdHdVFdhmBRfWWigB+U9z1AP7ifwzbtNtedbl3nHaXmxpubst2LZ0n4w7F5nYr317pJKQl6DXx0vcE0B4AQQWQNcOpwcbo65eb/dalJ7+DDs/j6MMUxzYT0RCye5VMF57iSY1AyLNKVbE7J+HxN6c5GAY0g4XASKKS5vpT0uXBAkoWSGgVli3oc0C0QVirRuKdIGDAmFdJ1kLrEjPdrSqTd3lyVJc2kqTpjqEdvzT+vxwDzqNFNfdeZtUZNTOTbaSemCPx0THjhvHr1Q+Za7qk35q49ILNJv5rdaDRK4pHwzhh0fNzde43m2d9bm1yzYQEzLHtP1ApPpNNq8zqRTbacOd19v9FcqzM62cOApZnl4FF4HXbBVr6mAYT4eH4VagpGiGwpgRj/exz176e0cIzB5dUzEf2obmpoZnOzXGipAyI2JqC1X4eL7brLxwyIzspOitlThpxc/ABvXsL9wohfYbCHCpBzCrLDS3VbYONljnL70kRmZpHmK/Dx46JOZSBg6tu2Pr/9+tUXpwi1RKxk06lUAmf6KiAmxDbqj7w62nvhsSuqa1XHZ7HHLDB9vCjedDiY6xKV/bbQfZqCYcdvcbYVOVz8e3KaOWHQqQ2Q3wXfpoJS+DZ1en5OfTMJierMQdj7M0VV0i+eaJPVWcbtb9XuVkKjLYvIsZItd4kY2z/F6eljavWlq1IWXJTmcTpQ2ZSSY4NvqAYxSUplyK6vhoMXxc3ceMxiS6ldBLzy1Pcq+MqQQ+cglSATLF5sIUsLltPMYCl4npq4Fw2GtRMMfbmNXJEeBy/GIJ2Pob2PqcCngqB4jctpyNprONFRgpFjU5Hf+2MuIlGP1x0I4UJk5zwul9lsU4/9+IQwY7Ghctcrc6fY60bUJDXWBlppFCaKO/OMRwJTapsezvZeVTgA/dosnJXzZ2dAsWK/TA6jGeku04lje9yeDNcQW7SCztTCJUOokkgqE9Q6BmVw8DOTokhttWVlGpMo4+LcC7JK8R92hHAoNmtVQXz++cO+YphVwUx8RdF3+PmDqySuBx0vJ/JwoL6S2VbQCaPE6FAukumLDEb+yqFHVi4wdK3mWF0gMPlVDYNUjnJy5+AwDDdqtb/xoQv0+pBdbjr2vDfdZPoYDlAQKAcPVg1WDBaMVQOqd5swwth4bFz5uEQUCaKLjvKQLAQlckHQW1Py4buBNAmpiyay5kyoSLm1Yo721QLxPzG0mLdcMEwFWLoHsDnpaeZusnAy3c6yYIyPQVcistUJGA/YzbRQLQ+eyEBZojZdSuDhAtnonPyhMq9QDvdhMxuK4/LoBTcLvF7IxWlwc+6MECst5lG9qmCcLNSh5VfzsUhcIXZDcEejEsAKXraA8SFzDTR0ymFgSqHqZ5pFTmQ5alXdNu65ciWS/txxb5xDJsgXX6IIgAi/SJ2dVRhBMYlKsSDiAliW5wTQI5Yb2ajls7Ia9KFSYsRGmcpR3RowDsfwsL9yOF6zRMewwJxUiFie0IyuXc0yfxc4v4AarmeslESx5RbCRHS6itCNDtNJQi5oEEt0UjlIh6slcBlGeWljJ9msviiylS0Es2NJSgK9vtYas7WVNU1OYJkFzEynj4Hhf2ulclnWkgVhqSxAKVkhp9OoUjY72W6m7XJayPmdNZALL+cKVDJVXDfsd5uJRGmAkSFPIxKEw1ZhIeTUgrGEJQPT2krc7zrq7tMdmq9Aw8fSM0fBPiFBXS7KbbCnEAmREcSD5C3K4wqlS3r4JSKtDKei00VbAwEla8Pb4NzMQQIjFBLTo0KFEeUamdieEWWZarqMubEy74bALNdKQ2lrsl4jywYQgqw0Bc1AQZus06LKnqpTjcRlPuOOlXNBLtpkaZCTrYjwVKHohquJY+qcqDkcZJSKYxrkHGbjIhgXOlt3fA7WTU0zQwLszTWzoISO3wAyT6AdJhnqD9tJbp+X1gzd0oqBPSWfaeqPPDUz0czDwELeE1OHdEoPU+1SRxJupLgPCI7kL8hEFc/SZTGaBDnZZLGzpZ+zoH56yQ6IG5fn5tV1L8EGmviBW7b1jQe/c4LjfVsgaGxhQ69TnIiLMAZvSl2cJlCeWDxj0Mn7I3dVAVbx0fsb9g3DHH3h4X0bGDGZ2D3icdAcdzsOgkEhfdR8A5Z/K47MZX2Tj0uDk4dC3t8uSF+IG9c46ikJ7/PBUnqNNCiEHvuxj6nYsLb/kUzq14aBgyk27+lg89VxuZkmT537O1LwDd5M1PkJG15KwjJkDNbz2TDwwWyzM20YHf4BVwfOOAm1dhBHU3QxPzspOqV1PdTbpE7Hhurt8OYVy1fOkMtSMGbt6lCKQtZHoI66TFapOSab6YyBnwEqftyJRBCW2Sc0ojg1TO24g0JvN0jrw/1i8uhE/8NM7p8I6gnYm6S2A4XgTAGc1IWweaxU5nCKZpkD94LfRBmPZ6pGZfdxtF0lrGbKQuinWz/OtoWUCN+fiRb9QXyxSS4dGoKK94//gwdOHiH9DovielTFRJ2UfeAk/War/3DOtkPmQ3fblrxeuaAPCKRVGtmUc1KDnQJ2LhB7ZPB8fyNo5DciMYVgtJ4jQ2kJTBYPg/Ai+P8CuCrlkGkCiqnEkJLf1+waW+t5+zxl/q6J9Roz1XkGvCxUOEINIiSLdFv63hrCHidJlIXiucaJtSYiI06qGDGM6K3RT1Ij7BlFZUWjFMksKJcH7Tr4Wqj/vYEe0Cn0ufUOYIC1Oq1HRKpq915FLlU+iTjgFDPI5bP3Mym7fbbT59L92Afe61fLluL5Gtby0JngpE1s+42c6ZKb8Ydl68RhoNP34FbDLYhzwLYy5Oz/qsFv8JIiy5fnIo5OEf295Vk4pGTQl8/5bnq5pb/vYTbWxd32ikj+i0n+WtRKx3vx6p6d8KYqimtWoEAaPwjRFn4LhyD3CBowm4/Voh49l0YwW9zrYbsu5lf5XN5JkHnVILixx0fduAgF+6mhoEEN9sNX8ebKzxzUA9BtfNsjKODpESziN0PUA6Lb+sPMbY2/5OxUHgwfRxx/gSItiGDl3FniYX9YCPSfl49kgWKDCp8kzcjon6eeiROSaO+hyTXPpmmsXpdqYGvVqMMRo/I9odHhoQbeIHDtWIEtqakWmkOctdZC/Pr9hGHGosHkw5DWG3yk4sfFxZbaxLDbw2EXfv4qCBQTy7V6rEhxwwyutsfR+zUoMSHUbENxbzYZVe0eG7AJCUSuRLYoJ2DL9r1b1J392kA5f0mbo2UqtrzDUR4aKI0iYJfXu63AxwKxGGmpcfxGDk8uNuLqYXMfXGuUEPzrqjFvHqTKBzGSbepQwpCgT3foo0FXMZu9gJmNNLpYZEUDQba+ch8otBX2zCGsMtOeMtWKgha6qC70kM6aqMC+deSiGHiXW9JhHDr2eZVFTP8/rnLIcPSdQ9whrc4CI988b3DHGJS4Nxvx8o0W69CRT2Rg6Iy+7xmUU46zn5zi6yYfsDp8kV9eHXVhNZQMyhxHBuAE7bI7KRKRN8ybl5vj0JJMKldIKXEWlUkvLsb9rvLNNqfbZjcqxPRqlipyDSqrE7sC6gp5Q+hedkWdE0pLMafeu0FIUa6SNJtG1u2gzXaUnI9F4piZ8UgMI0h87oGTBJ5M4viblU5s7Gf3DMC4yDWHJO4fHj57KUtkMd/wYd7AI36sFFgFM6zyEtgvvELgq0BgOBFKjYbREUGtqlXAqMRD1cD1y8eLUwTQRXXyWJVAgpCb61PheqeBLnAeVL7cB7i3MTZAZ49tZKWzdJkDAqvUGoYHGDqnoktllhfVI2w2C4l8VUYjSxf80lqRGIRSKsNVYVE0ipH53kpNPWO8QudJLIqylRKVzxEpnIhcvrvElplyuZDLZcj/FIaVSbmcSwZ09uAfJH2wzlagmc3CxIl5DcWSjBnjjESQzWOotxWUtvK/2PeDivTinhP4HtS8N/L0vQu5SJIyrSMQcCSzU3wGhd2D5pHU86in7qihBLgkZu9FHoyBzMbjFbULuEfAS8XWMlBy+Vy9xTbV6amHfx1aaEMwyzqWjUoYnFmZ7A5MYdQrm2/m2WXy8MxSl3u1+rvF96nOzLmr7uyeu0AjP7Vjwk4AQ6QEx4gBl/+cOPnvLmaxV4tr+7jPHNB6P/cvuHEyU3X/bOkC2T0s4WZd47si2A3WqtHxL1VZ2e12p4+LZYlMRT/zeoAdUoFCVq4yUAOu5bXamTZclnQCKTfjK5rt84osQz6r1xfLZpkUlZTt9p1+8y7NWJ3Ta0u1axgBmnKhIZ2eph8mdOIHBspCmewf1VZPIDanhf5CCr9XNcQ80BhCf2MWul+Xhxp+85z+mGfw/Z8vJlsjx/Tu7u4EJknVs2DUYhlNypijIUwO2c3Uk/bBpy2jKzeO3jMW+mfPtyqTuWS7UBRk8HHj03bo6vw+s7t4X2UnNeGyOfs+SbyHj1iP9JwpWnSScZ2o20eZbvBaQvfd+xd3Dnjg8dNbV3e7DppjcB/PZaZY1HjRBsnB4jBbb3mrmPG+D1ZlZ9igK5JNlEPdvwE6HdNQWv4P8C8IeQYd9aNW/oXA8FUWd5KLfd7u7BLoeCuamG07NdN+VnPZj74tshDiJy5+zwIJjjcY0tMNknTar14gYNBpMv4aTxYsUU9ynBviLSryWoYBRAKIs3InrOVdNoUR0qXBHoyenD/LpT7oeGNfi4MzPUc0ObE5kXlWd5Po4KsPiKGX/AuLVZeaff5iQRd0JzbohDcp7rNPSAPAUGK64W3J3puOb9qDpm4oSvE8bAwfbLCHwhajyfIb3Zhd1YaDdngOtsLWSrdHl9vgOnpxDD6Mu50T245njpphRzKqFEm2l0VkN8NpuUqtTtcz8Ixn0CIuMVfXB00gwW9FkHW01ZgxybRXOWEwFPYx4/PmjQdyaHkqSAq7tMoVd5pm3WhWHoDaHQRRxUhKoUD5q9gHg2u5S0zKwlCksNzGNhiCddmsLUegSoJCfd3ny2f9fnVJa45AwUiXS77djUsngbvweBivioNPISGdLgQZDzhvifyCYvhn/cXdVDulsAy1PB05tqRFIci8Q0cXzF6iwY/iWaHhCv+NFty1dzkOjYXDgS6oToMiWgVzbAs9lbgBbPlKvgcHnvFItaqnprVZuvSgFdrhg+C0tRdOHO6gAWs2WeZuMQtj04cq0DPs9b3twCXeYyjc0dfqQIdGP/yUUNRAt6C7AMLTD5C/eBuY7OJxavXyzryunuYZRqIoiKgrErnIUivzPCVyvVVaeUMZhpH5qkMhvDEodaF0wGVwchrlzK79ZsJkkMqNQd9z//IgWd4zmXR6taR+dSzYOujw00PCMFz2Lykjbz7hv2DoIm1dZM/JXRnODTJB9VLJcMjRRuogQc61mRyBRMN3sPIJaZnbFbDKoRpQWG7gY39MehorcvjjX4//BDu1awk0Iv8icr/qbliXqvGR5zyWcS3/rbN69V7Nl35I5dJHITfXOe7rpv6cIe+6ijCsPUVz7i7CdxmPtPAUFByAh/IIHxwApfWmb6taF63G/sbS9AUAjj6T0wwAZ7ZuLeozU9JQ0x4DCFEAgAD9eVcAzK3d12poqzHkjp9EZErt1VjtJLO3nT5CLdFYB0Tozn7Ne9RXg0YAK02O0fWasIAS3mTEB26/lPQSqqpGYxFfmyQKnzCDSEKOIHmH26qq0A6FlAWs+nivlFc2kvreXFLeIGkf+6pWrHlJtYmkT9DbbjpCJVSXVRASUPswUpuygj2VGVDtqARgCgp7+6uOJO4qCpO0GAZVDqr2u7dVj6zAEysXNDnwtb+T1er9oFi5lKnO7zS9XdMmugqIkSrDJDXqy96xRwJ7RDJJatZW1QOdv1VppbGXVXmtkL6K8cLCpRGs5WII6fE1/AXaoQqWQxTmQB3MhWJ7LO1csexBydRnicysl/GbhfphnZkqNRsEThG9RqWzV3mOquULtuY8faNhmDeJOhPwtYi/BV2S0CNYcZG4NZ5c93LlFzqj6tOjPccl6jaSOI9yg8wHIPlXdoiVF5hjgXxJl+libkwkD4hJMY2Z9b4XjH5U4YcRXpWLRSTEMAtmIZvlY1S1oxpqaSwt+zGvanmyv1sEWz1R/icSCo20EmUQLIv6ypNXG+mqwJIpgaTWcAFmwF3Ru1dYC+3RzXLPllKLlVX9vvdoIkTqHXOpDZJJo/cJI07zRoy4Xfd38qqIXwFckjkk0YqkUlMyAPuJHz4CZIoZhJbBIsTIaJ4wJ7JVDeK+y+t51U9YssVPUeQBPy2cumImTQUQoyAULfurSaI6GAFkYYpZqUisnUgkZTD8Utid88sgc9gvh80evwIqb/uV4DziV2Gt86uZrPVraLafjH+jFTf+jXsc+TeZMeHftE8P3Wz+6QMnw4qQmKoCeRCwSQK+ipTLtY/zALFFp8LppKjBKALFaS5OVFBvSCcolX7JVSQDDH5CtPAEnLNVFUNhDbzAzKp14DW8JUDvU6WxFdLnivSNlFLlzxaLLTlx4MiREwq8ZXrKJJ7QLPkeCmnGXsrkYYmmGo60gnqx+JJXBG5BK31GcSzszFbHWdWWvIedJ5dsZcGJJiJ+4zAnfUGyc5XlgH0s2GGlmYGII+plsZhLm2pvr1jTtlbjs+s/OdHxy4jvM3wCAAA=";
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-ext-wght-normal.woff2?inline
Ta, Ea = e((() => {
	Ta = "data:font/woff2;base64,d09GMgABAAAAACVUABQAAAAAT6QAACTmAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoJ+G5JIHIFWP0hWQVKCTAZgP1NUQVSBHCcqAIN8L2oRCAq6RLBJC4J4ADCwBgE2AiQDhWwEIAWHAAcgDAcb10eTcQsPzgPoCa71QBR1c1H6qfgvEmwwZn5IoW1rTscxWSRkk1OXBbIVaLryuAkq7R323WuTf+CQJp8hEHGEJLM8D7/u+V/7zH0A/SVEKEEVbJCbnP78PD+3P/e9t3pvI0aNdERvgPTGgFGjJXpgwWgJUawvygMsMOtHqiDo9yvfrxjFx8IGTGxQMZCKQf90SM6893f16I5LAhSBaIBb4VqBQxyG8CITbnXlC3OHbhnC4RdEbfqvbPVl6bYE/P/XZbb/6fofjWbxr46tBTIoCP1SFdSOq902XVI09pdljeaPDDRH+Us8m2VQaBygapIKqpRIpi6Mp4/rQFFtmaKEKin69D3+va7W/rcyCSYnSvA/VClKSLlUW1J12WRuk91FcubBPHeLnGrwgFei9vHgQb1oGCro9hbvuJKWoSorbIzlHcxRP86UbL9vvqoGqdFupjrlhYJpiIZphkGVpY711/+lAscHkKYA6Q3GDoYBYSEhXDyIFh2IHgHElBBiwQJixQpiwx7iyAniYibEjQfEiw/Ejz8kQAgkVAQkyixIrHhIohRImgzIHHMh86kgOfIhhUohZRZBypVDlloBWWk1hFYFqbEWst5GyGZbINvsguyxH3LQj5Cf/Qo55BDcEfVwfzsB16wZDkFAcwjDIZYc3hoB22FAb6A9jP0zrgts4w4ERHDmwfPXPR8+9X351j88MTmlXkwWh6R4OnoGAhNTM3MLSysbO0fRTFepj8xPHhCZkA4vqtwCQBCYTw4CtGQnFrb4flQiaJz0cHExaCAAtVqBwOAnPi0rBot7eA0YnVyY9wJdIF6VUfofDmg0LV18YpGYtCAkkMY3XKDGTrgIRo2rcxISbqQ8mD8ggSaXAZV1pXWuZgUIUYmPSwDBhhpHuxjUiIVr2aXe8DDXu3Y1q9GYhU1n0H2bh7mKJvFHdqLWrKRSM4eSI4UJz4iUBXGTGq6FJvl3/pq60CZO22T/5E671hWiQCUiTCk5mELSr+cifSbx/XDcSAZ3BFCzKQvyZobXLpPV61psMJ3TwaoATK/X0RTzH6NnyShEO/OA0XdKLNDGvIsWpp7R8TB15Sfde1FY/ow2t3nlh0rIxMhz7s4g30ApZRIY11ns0b+c35aW8U1No18mZr3axGufpwXNO82JukyNyaHAE5SfFobbUZ/XpqXosmrpBI6GJlWe9pURLg6EIQu9oiwmz8rbuqARt8oTDGDyGdOSGyRMdMtFqiomNRtdL1VqHPE9TVShtOSjzqrpULCqSaK11F1q5C0Y07lCU8cot8YlSWapVMXVROqsTEcn5r5pBBEJWcUijpeQ+GiNKsLQ1oi08p2G6MLqyRgAAmyQ0AAf+jCAACYQwgLWcIAIM+EBb/jAH0EIQTiikYAkJEOJOZiHLOShACVY9OHLMYDVwGxgNNAb6AoZ1t9yQV3vqofRCiPgFGNoyteJQClP5OHT2PTEMm5FutLGixvezs9Tk/kT38xX8WKaY866BU83oMoYvbFwgIRG+znqgDFpTv7HFX1q/wOMsaUiYKluZP8LqQNEzT8wvnOEjMFTykY1wUycFO3pCFNCaRHFNYTSaL/SafneBoqUMm6qmtHCgnluS1PzKvUePZBmGDYs7/Oc4S+CQc5TBAchPLae0AZWDytkdBqBR+qKLhsa6aH5NIf2bGEGjh1POMPgm0nWQG6JwwMEChIsxLaGCRdhUbRtTZQkWc6dRildxptnylJumZUqrEKrsvnee+y1z36DHw3KZQCmaIVBaKAZtdQFV4PCtiKwu8N2QzyTcvJ5DHc9clMB1zhsd6IJjOIUNipsLOAtDjIB78RziDmYcdbOKmFblmOmk8UpViYQgoDKwUCVro2gebTseUVaR/spnKIY5ViKZViOFdiMLWVQXYYQFFBAAQUUUEABBRRQ0LD6AC3j1N0UtxvWDLbmQZSQ1saYaPF3Vkj7PovcUg49LipdXvSkkqwFoAGGvSvuzLCBykwzYaydErWwmIp3x2CKNGN6Atck3O8vhdElEiIUN8e3CyH8IX3/qZESdxzvA52F82jidM/qjYENvi9JiiEwdWr0ETU0zednaGjMpRiQmSvIRk4diYWbV2DELOuyjYB5rDz3lCbJNBVZdJhBbZa7s7I6c4yRDQQZ2I3GcVIDyF848C4EHIIDE4HBQOfXsjsNWxlci1+Vj+NlqhxkDwS89cnXP/3618jYpNq0pLSuDASGRiZCO3uxi5tEKlNEJKfMzVQtWrq8AhB8j73O0KPyiQRv3Sh8RTBAuSGpgFWzJ89eXCMiXPl+cCpQyP83/2vDRbz+//DmwwTV+7wA7gTkr7QA+p+5ZsMui9ijDYad+zxvMQLwb/hfG+mDaDEh4i1YrAx5EECHiIBrUcayFRD2GZvTGg0Cpy2WWtme6XSsUHRuzZUrCBYDIM58KPZLXARo+Wh+y8sk/g4h46sdGmxyPLa4TarbfgpQ3TsKzQSR3kvPJEQwwhuvX6KjrY666KWfYUYb53yzXWV7jOOV//O8CCdwttkfs5/MBoRC4X9qNQS+DqCuOuikqxIDjDDWRFUWeDuCgwC8ou/8+7P6VxVc+DP9P2tqYOrZ1JGppqmfAb69F+Cbq7t/hgCYTGmlVapstNsf6h3Vqs033x0yP7H/Aroh+ak5Yhix/m9xpCNlYFPimoNnLr4s2jLpUNEyn75cenII5DOQx9gCRgrNUEyohBlTpSwsYqWcjaXsLGdrGXsrOFpJbBWRCk5Wm6mKC5qbGh7WcreGl/Wk6kjU8raBn82C7BBgmxC7BNou2E5h9opyULRYP4v3qzi/wCXxsZG/LSLsF2qPcPvM8iMEtIdBdLGQFmYiOfGttV2g5nBGWiDy3LcBaYW4R/8FpA3SANhYuh3SsvJbQTrIB6r+QDqpKzYe6QKCarULgGcBOQdwEDTZBzQ7AWjyA1DdD4BShxLnRh6g+DR6CBgMJ4HAqV5hUoOwIaS7QZHUeTjculJ/MLElyDUV0ne3TvcCG8KhLegCvSUELMQhBaX3E5ufhRODgcFwQMilA5RB1k3ddlNw9WNSQ6bpOZaeA6aJtc4OQTRomghwxGvbZnsca1mgy3KJagOQ+H6Kmix8siCCzSqqkMonk7mJ6Tzl/NqODkR3dlJ1jx7NjGpqYWTtw4fAcaqus9M5+ngKxWAowGuaTJY7vTuiOw4PSaYjHqQ6mmIkc6FAWK08nOIgRCIKKt/+JMbDKYLEuVg60oRS6HmiIpFU23rmvJF/47HZOIXdRArOpVTZZE7i0mAepKMsSJ17xJc/sskCoqg2wu3PUz7U5JcxmVFJXVIZ/mT5FvRZNoqVMgflSuJcKjGNVO6sJUkMpxaXJ8n5tR3tl40iz9zTzk1ObhYVumzTsBMfE7q0kKQ1PK9McPDf9d9QjCRRSn37slwgGWm59wwT2cEUg0SaQBYg1qLVo+syjZpDzZ77xf1nkHMyeLiSSkunUjEKFXKRJuTxIKn2PPxUITNuiSKO3SmwGCWTjz6MH2XEte4CL3+tmWFNTVvfLfz4Q45PvAqnsAfWrBAULmoeu3alA7hSOefwo3cfKnk/LRXWnHFD323X9YuV0dKSlA6g0vWUzRGsETgmyzONxO8+dKAMxIOMnkDhFDa3th7RDdjxCFQeXmaa1klIyJCSQt3nKYlgO/5uT9kEhVNJ8qPnC0i4JcleqcqHNpOpdwD8cKtCk6Yx9y1V0K5QdMxtw7CfbqBbxW6HeFx7dIlQ0hSEk4jKCL4mEqs8R9Udsp35x8nohnNSqMQHltgJbQtQDyXhbTCpTE2qbba5rNyzxinRJ8w4erGNQrlcxAMVD6j0ZCoxTYmSUiCZl4OozWe5yr/NMlliQvLIJVPqAL88fEiS2Ve9JRfUipYpTKaS5qZQiRMgRackozPElSH5Ue+5KMObmo7LiKq8bb47B+XiwxA704ToY2fN/muEyqOnneoQTdZCZWFXqa8/jjssIA8skY94caquwZg6eNEe0+cmkilJ12JKs9R516n+DQ4h+oxniofgVCNUXkw6calOn5DTd4Ef2VUD8c6TZ3Aj+J8HPnqHj/4yon8Jf5yciyggZ5wNfIgOTu0K+yBK+EYbU6CGytqbkfxbQUHSb3syMn1KHdKjaHlEhDzdyiVmRXTI+jRlyIaV0bEz0+0iQqPlO5XxC8Wgark3d1tq/I+5OclsW9rcrZJtnrNFobG2+TIZ+IoPvlHPbRDjL/WRvvTnW1S17JAmTPpIffgJUjhIFfyekfFbfqHyaq3AI98y1e8wER/mkWwqSlkbHbVemUqellPCF/rKi8OO+3zxSY1ZvykaVC1yz8Oe8nuoUYejgBiQvpeuHbhDYD1lC/xLzoi5adNxOV7u7GQTYeWSFHZD3iuxTQjwjDGy68mSIhJnOUllldGCZHmQTuIlqxKkgHOkej9IT61BnrOx5xKT5GX7JCWD7gOzQ/H7JGTUfDeZW1RI5MgDjlBfJj3594JCS7vTs7L2ZCT+VlCQ+Puu9PmSmGXRwYhOC1m/XKi1CHg29ZEfa+EFyUIJqFo6A7PdvTN8Q+Ky5XpNjopDZvM0WLVmaYft5Na2gY6ByvjQPeBH+aQKJtY0NmtkKcIyshVS79mBEXyF9tNZIucQtzlL8xaFZDnJgrf/lZz57dPnEurrFeRZpNDKF5Qu8PPwSC30AHdKJ0C3/f9yR4sAvzC5PCI00Nf/9EOv755y3wApX24SPy8tMzDBVv/h+SdpuEqVlpGdA1+q3krZ0rdVMFczaklgYHnU//L/fVzTlW5SH6Wba7pP801EBZUvC4TXnWflZ9JOpcn/TjufJn92VtEYeyIWmFYTeyLvJmY5sipvBa7Su6HtUtPhE4MeKjUzNiwiMy51Jx4TEBMsvuKREhQdoG8XlOLhWBjP9SJCciIdkl2CbSwjvU02hb11cZK7gQUVVhzoVx4d7VteHBgaWuTX6VMQ7+LhGe/ulOHr65yR4O7pmeAZG/msOAQ0qMDsQMmSqGhJOflEUHpesJS1SDDlhUS65hLubj9bhnztZ5Mw0z3GXTTb11c8W89i0Jd6uXv5KNJrneHHuyBQEZoZ7LYsZicxR5UXJ431XmBm1RY3471HtLOtIsjWSRxt6xIKnAfiSB3PnXHNhFzD0j3O3ikt1Ou80kMSmB0gWRwZKVmYLQ+UKN3Op8haU+RlRV4u7HMomi7zsVeGu91wN5HSRyZO/zeHyBaZXm2c2Eua6uSaDQkGMkiwSQo0cwiNyZuDwMfL3atXurBEzKBsEHYt1cqK9pJ0MDnaWrlsPGaTrANsOm4Xcl/nzLv+WaevtDtH1xNxyU1Y3QgtoMOVfi2T7l4NXnnkoDcWXRcn9l69BPNOXOl/513Jjo2Sf5nW/tYAvnsVBSo8PeMsAKdT7PCXKEQOylLb5zq4e4lizdzC/AUwaEjizK0PJhARIkePcEc7q9nR3EDtsGDHEGVUhmOwgHchebjb1eOWvT7JraeCReGWYrF8ljmojZDosCDfNK+0g7KDP3v97Gv3zJ6bM6f6mPeCt/Nw92wIDWkAoCSpTq45V6AqyMy+0KFq45zg5JEB2caDm76xZeP+uv2y1ki+dQc2HoDMB1pnb9bnOzKNOWs77/6A3z8NJxv8B4MMC4rB1V2yXupVO1Na5+cFd4lO4o3fwxBE59A57w7iEeGNXy1scdDz3umTHnTIU+q1NynIf6/Paema5rkhgRK/7IB4ldivZpEdH9TlLa/EwYPANv7hQWcOvWrLslXwes6SiqTVFXBkTmZFWmHF+FSDfttShzC6YvVKlPiuImTrSkSNXWHlZ/nnWZZPkvys4+dC8Nt053DhXTYyi/1ica2FzKYurL8NkwRLlhjMTPC3liPolrOkIsnWtnbWNna2EOZjbF3oweVDkJfeigPGhkM/JGnwMQuvmRMQLBFJoKLNszI0pBLY/4vXhcrWAe8e/zQ4jPhp8b8ITArWmgTfPjy73ci6BrY9MB9Ya2ojD9pkbH/LWkuuo9MVIG4zgjUPrIObjYVH+ObfFr24ayCoF/A9rooNN4AgSDIuAcwGhkBAM8ccVo8WbvKecKq+OW0AmGfXm6/e26R74Ub7cJQxxadtmgkaghWakdB7D4frnPCTVAI36O485rk2OrvRaw3uyYQCklQqnxtO71APJsI87HZ39mEZ6p0T9Zd1TTV/8wHmdqPOomXOCe7Cemd9naXeuUfd4iP5aK1xkC50TpMnsgyI4awbDPrYNU+l2jtNKiShm3tiBveMfyRZVPZUV+4Zxn3Ch9g3FYWxLwOnIbePuQh5dYNHyHvC7bP/zXq09XGPCYrqemfI2xhv76Ek2ke8RqS3UbVzyM+SDzFiqutZkLfJL/bhGFPCzqaO7QAWbLJPHOWbcYIhSq1uqp6cpkuYjdJcYgxgdv3RTAKY1990IflsNhwi54T1so7wKmarLZ0EmI17NfOPL3wgih4U1DfWrdpUUerK05/w64Y6vBQv0/wyKDez0DMRKmNNC3+6eLEZcCBeYksWFiL3qA0g35SFTgA/TKn/y9Z0RiCJC6isbrDT2ydsRHVtfb3CF6r4z2dPjsA6p/5jU5q2eJx6o7MxKlXg5+ImOeNCbO0/dob31ZXWiXucuPRRzTEG2cfVFXcrUntBYNvSM76VlaNkH7G2eEBjxU6QPdLAT1PqP7I1bQ7are5Eehtaxn+HWoLvTyN7Gg7+OFDx5esFP9zc1X7KWMXni2A/EpSbmjNjtkPWovyYFlzrwRxa0oiX7V6KCpTzuWcsKC+mBWbyb+B4KbPdOFHYois7W0O0iHn3p82rzS65qWVviaH89t4ygMeq0vMFpGdtYdciTnW7YT6lTNjCO6GDFNl7Muxb2KbKKg+Gs8y8AzXx/WjndNfGIm/yItdTiDn1p81TmfKGsmqiY3OEd/jzlfuWwjRPtsw3ZJ1zAySoHguIl/FSynWhLGwZLxW5uOba2JxdSxHXg/6naUQVZZE3Ah6jpxFvM1r7s406J4m3UkXZN1wMRNWEk4638evvpfW0gvzaracf8GOpOF85BAdLK4rZu/+t7tMuzHtkIuftvbTgCDSPIuf3TQsmGbb5cNCvzpq3ArXQl6QqWGx69xklm9ON69PTvB3O+mdI5BQDpDZ4R525NT5bkSl1S8Jn6anCFfnNQdXdjPwfGnjexlvZuda38v3dwO16DleQFyWFJJ2uFj9LQ9FBzH9AEBAYyE2cBeQ2AB0YsSTiLk2mQotV2Oc3R9zwxBt9hkzFThclBhhumgssd5Xr3Oo+f/WCbT73vd+dCI5RmElE8YhfFMlNTTalMXfSlVf5UJNa16me9W9ol3VNN3d3T/ZcW3unXX3VoU4Ng+ARemM7zuM1/hM/6aOaork1D+fZvJlPi8fQW6bLeolXypq7Nq3H69X6sPrX+Hbfsh28o3biLtmb9+798z60j+//9pP9dY/8omVxWNosI5Yly5HlxgpgZbBUrAWsxax9rKOsk6wW1h1WJ6ub1cOOYieyM9jZ7CL2EvYOdjP7PPsx+xX7A7ufPcZBHF2OMceS48hx48RzlJxMzmLOSk4NZyNnB2c/Zz+nidNFIlKHNCPtSSkZQiaTueRychv5N3mGvEq2kx8pBmVBOVJulI8cbHIqEbBBAEBw6kOx8gkZXVH2TgQpdA3as6dKfgqqoTLABiYARQhDjBRkhrmHKBFilSO8hEIKvcaBfEo3PtjX42afh6d0rGxsGk7c+z5lHJENq5HGUwN3mw5bWltoAUlv0B94dutUw4GtwBpfgkVS2cGoouX2JmRNRsPLpAb9VszdQl0iOQOQpKurn2HloWwrRn9cf8+DS/9mXXrQE5QEE7oa1GuwnKxMfz34dOmnutbVcl2vmgBj+mWQrkHgTSq6ur5+PX78+vNJnrAnn1+3v36hYd+WrH0NFwLP87vCu62sutcJQI80aYUphl9ldhnFTcaZj1XiWx0vltI6DE+Nlah/HDv7vG2J0IAxiI7J+j72XqP3Y980Gh3burf5SZ+mAi8arNV/a2fAWaauYO/Y0d//5eMn6KKrAdUYTg5/bznWIBWZxxd7iGHE48cODtP9gzW5er+GLsltf6ULmQLP+bcXOm/XWQM1rsGqYZwDITcarhDSoTV2UsivZE0y18TDiVGySu9JNANxrkKkrq64OLCn1+GD47EHOVRqNnxqX00XBvYRfmAPbiZOjBjrHyZWlGTEhZgzHa2+CzlUVRW5kELzJiYM5FkFywsRhgw3Hk1MMZhowlDxAynIHMzNoKsrKel5AFTZ3KTirW9Agzzky6tgAQ1qWvizpaYEYDqrGA4A4OHAMLwrzsyuEkrpQlw8sevpAXYSpNpAMM2YnHR3r1qymVm3Mv5AnMOtQqWlW9FvwOOf0aQ3NdnaNq1tBjV9y3lYLT+Smsw73lRLAnbe8X6M+B/U4F0y6T1zbaz38eN6R7atUR6tOjXFLigqpuoRMM1JkzFbwdTaAeiR8O9jaQCGI4RjGIETBEKYBvWtpx+zdbW7edImO8basJKHpqfV6joJL7YIE0pBY8Zzw0ohKyNHS3AdGKY1KlOmNqxm+mz1ONLnyUC1dAmOdfac7NjLfZ+/fouLZo+9uHUXo4ZxIKarGaMfX716+oDWvHARNDgzxqOvzm2rwySG98WmdNEhjngGYphNPr9Pjnx81ZOVbjl9vlqwttGO9rudxN7+L18nOJt+6pqwTALjrOtlynwTUwPwlaZ1MCZPWxyUm63yNR2+33rn3ou+z8NVfB6n/8HxAwjHtXekjdjSTqiDTzbZsPmrPhdnvvZ+B18lHtdx6l+URiRVYWFR8byseQku5kqHJU8dGURGPpXcxRswLCwjVilgh3tw1u6eWHkZVNC07sCLefOXMDreTbM72vhc486bNT+gEY6qmWNfeBNqHVI9omiJ8DAMxAdWUGYEthW2Pm0YfI7QGPERIsB1SjT56VmXoDhMyp98d/4vNAMz5sEITbAZGkY028g1Y4mS4drYGW6kwSBeSl0+HNG/ibknUAfH1zEPmMjsTxHzy9QKp1dpOhd94zpN80BKV8k5e7mc1mr5ia4pqecrkEqQ6ylXHTUTjNqfDg1NyKGq6cyXucXFkElXAoOGFTQwM7l/g0y9X4hSgEkRoa9Prp5damg5W66AFKZKrLyujsbqyt+87Ls826d/AdvPEAvoQqIcAXwAVD3AJid7Gej3JxnD3r4a4c+wc+h7936Cb2wnFtm/6+0b4E31vUd3O2cZwRKENK2hhs0A/eYq4dajd6++VWGTak6v5OAYeHk58QefkP2NMPGqtn/7rsf83dv2OwMaFv5hr159miYNZgaAdef+g2cG0H2nu2XYfFUKYvob6jQQU6TbDxH+uf6md7gKmwSelnzfD6Ghruz3t7nDR8IytLqe7o9BPOY6BIbezaGcwGdKRaFvPUruB0rH3vbY+ffILFIFixFm6O2ZRisbPlB0FaA1/M+dZ//YBKzhBVgkL9ogWWLGeznveRcoyXM95LpB3YGIKUPP6zc9Yv7mdc+Tyy0t7u6XL7Y+o77f+i/Q/nern7KNzeUTxtqCPk0TE+PAZFQhA7tqned9UFoao9+v9fH4FhzwaDeYJ5bWJsId9CFhbyyfPxsbZ9tD/L1A8H5N0UROX+dfTjs6PL6Z4WlCTRkZyeW2zKGuOzraFAq4det+Lwg8AoCia8nBt2+1/Z1kL+AQNEtTc/r5/8Bf1Fiwpr/2vNmv0xxNcxeXnBwn7MP101bWOsT8M6dbe4kZkZlgQNOEWk1UpY8NPHmiGw+St4UWmgBt7amOs1izY7q6Ej3vg4EEuW7bObW2R8YrgycSVGhGHkbMgXedbC6ToT35pNUzbz6/ksrzm03ZTzC5G3/i4TmrD8b5TspFZYvSnEBIG0xPj06SuTk52cAS7JkTbIFVnnqS4lWIo0nraPA508uWKW3wN8e34wDH3+A2ymXa3SdAqPcKcj2j3oNYjd6+zRDWLP9AidjJqZm5O67tmvFgYERXIT1uFTYNrCrmjX2bt2x7yDEyeChXj1cadrz4sKhfQlLS4zkYSfvIIXp7580DhcSLsASFnw2zq57otMxa6CMVsBwkqs0baPfoAZ5NFNuG96pPqEmz76FwkjW40dRff918N20FwvS7m3/RTKqodCFmeNPIwVgdCPUg1cCFXt4SVEbcAhcwJrHXr5XKkR/KSz6Lq7bBcroKZtPQQ6Ot50p3G4DlQmI6yMhrK4M3spdLgVerhWPeQOD/Dq2vz8zsxo3AQCBp/IKm5/t10F7y69eJqSmRvnIvR5HopDPto5ouymQQcHjabKk8u8ALqbt1siDgeM23q3fw72/enMxTK3uyiP1OOq1Ry1Gwqr/6PIDwtgDx/7DGxlkYQTAIhLN79E2xX2aoIogqRglsG5AAoMJOeCE1CaZ+s7bK7IwiJSXlkmHuicbHaWLdul0tb0p1fw9zF/wRCk9czjTnP3FTq8yxfpGDDjl815kPDDY+RkRAaBkKXn38zrEMAuZkIBZbGpL4zGpae2KSZevuBwvWmlMvuzq73vePVelMjY0+v3EF1h9/GdEW6OhQBJtN1IiHJke/9IX4m8DTP8Fc6OzufkscV2samwlvPuynnNOAhbguwUUsEpPN2WBI09rjI9MWogiUEWlPvHzc8ejtCprJ4cGOK6dY4v63cV1DI2PjdVkWbt+eVyGRoL2tlhFH+G6IkP55HnUVXFRD7mCvpwwPfzVn2dnNo5VAkZ29kV+gCUhoGtc0+/XXNeSYFZNeyomL8o0NNIFsoYzSq/oYF8hhTSUkn2ZozR3BpKfH5CWsxwN4l+yvPu182edIxUTM0BlO7/kinp5XL166zXagMUw9djO9cssWlopHqtHXkQPXa67HehzIZUm9ApPrXa1X+kG5x8TSJbi0DJa+ioQ94368Emo6adcx7FK9cc9VT8WC+5ux588Suc6NDVFIZop5Q6v9BysC4YDd6spSWETTHE1+6cJSb/O8FJKWU3c55ueiYwj3MVg0JsYF+D83QAihdoDXcnUZ8RoWTnUT4X/ByR0/hNyboVvvjKNO2Rib0kdXIzArx24NdkhNgtnhlqBFV8IjmvUIDrbsIw+eaTpEkj7UxXhX14WDASd7llHNClDPU8/V3X5WMzxuyPzcV5p8/cKw98segXa6kntG7fh7x44NDd39XUNzz569/Crgwxnnbl5rPmkBCNN+ws82lhLNDoWNjdy/3XnPV2p1oyRBy5WEQLXd/nEld19pcOXKywGGJaMZAy+vZHcPMIOJzIHuK1rBuKQgs6piWskSlwk7sZpqarr/EbOZgH2831Q2cEMTd++cGqyGPhr6qiE2oj5vyWIQXFiQBwTAdjUVgeIVHEPUlxziaJdtYDVuiJDhQatZaWvnFpMFnptYjT4N0ujTMoOfeAQez0Q1mwVhKSlI7ft2+gz0rUf8V1JZQGA4hiHEsoM8bm9siBvrHWjbwGjfu+9m3htSCCEMYRjCEIOgjInhYcIuUqmMtBRTD18O8IQiIW/g5TgzCXm+IIn1KQaTibgUeb+j+8sEJRDo6mmTnACZuFrwJAx60dU1wt2ZFo/34cn3f/37dJH/K0SFRMRlReBUXYn6+moiMdraZemdBQJwIgXf+971D/S/f/H8vuDPPvUJTQTmbFRN89kMG1vnyzoY89A4aLBIHhdtGhBN8c30mKb7yNw+q2PsY9XF2ojNtre1rKa12QIrY+YgcExnSvwwUSKdnEwFlyn6fu4Cgri+izQsICiiRIDE3dzEVx60mungXD1DPW0jYy1dK0d3X2I9no9kcuq7tIEewzKJ+QRaDgdp3lbAhlsnVCGD7wsU1Z83y389V1P2n43jvQBf3OyRB8APvTV9TnJtNVHdCmgKAwj4956uxlnPWP/HPUQv4eU/W66i6m7It7nv4Go3oLL7ic0dhyq3Gu6Jb6iIkajCDtTkrD4jbPWXbewMwnSzShQqIKYI3VSiYqZTHQGuy5YCVM3n43VxZ1Q1gWz2GsrlXjPkVZWopWpwXW6GEF9dMV5QsbgZi1MIByIZnOO0eibGqvvH+pqXKEKo240fZuYekRPcjx192SQCdIVSXV0Q4tkJJDJzRm8yrrmPuK4U3VbevYxyTkJ6MsFS/bjONA7eumwH8hWCsgQVqN8L578D+B5cRTeZiZyzwW+oBfAkMBxoD/RIKWTSICHgWUmYcrAgB11BCQXXeaEhtPKh/AVcxCgbXYxGVrk4l8yqJJgRg9ydmNyoSRsZrQshgNYhKtnRCk5SCZEZW+hSYOa9ywWuJy4PTJx3NUBLk6sJQptdLdjWutoIFLt8+DJcHSxIXV1ILq4eRvRdfbjIP4YBJLBRiSLzFQu32HwL5MuikC/XYmWyZRMLtMB8WQrn6UwdYhmK5jMqsbtR4dTEMHqbWFsSZCuSkEJ4W5IomlQPK1cE0tkUr3OVF9TSoRRJUZ51Rs3TEk+NR8mhKLPoTEsUE3LlxIULV39JH7PEmCXktsqdriaNvaDw5CAlSi1Xhlv/HeRNhBKFslNFolhJShSYykpLApRT5ykpQQvZySWLlUaJlHPWufJ5e5fL5CTLINpZdvathVQKg/pixbKj5f3BOXnX28OFG6oPgqs9n4p6zXFiEw==";
})), 
// src/core/fonts.ts
eo, to, no, ro, io = e((() => {
	wa(), Ea(), eo = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", to = "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF", no = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, ro = [no("Full House Figtree", Ca, eo), no("Full House Figtree", Ta, to)].join("\n");
}));
// src/core/time-of-day.ts
function ao(e) {
	return e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening";
}
var oo, so, co = e((() => {
	oo = [
		"morning",
		"day",
		"evening",
		"night"
	], so = 6;
}));
// src/core/scenes.ts
function lo(e, t) {
	let [n, r] = mo[e][t];
	return {
		background: `linear-gradient(180deg, ${n}, ${r} 189px, ${ho[e]} 420px)`,
		header: n
	};
}
function uo(e, t) {
	let [n, r] = go[e][t], i = (e) => M(k(O(r), e, O(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
	return {
		background: `radial-gradient(circle at ${_o[t]}, ${a})`,
		header: n
	};
}
function fo(e, t) {
	let { text: n, tones: r, hills: i } = vo[e][t], a = O(yo[t]).join(", "), o = `radial-gradient(circle closest-side, ${yo[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = bo[t], c = s ? xo.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
	return {
		background: [
			`${function(e) {
				return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${So.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
			}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
			...c,
			`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
		].join(", "),
		header: r[0],
		text: n,
		sun: o
	};
}
var po, mo, ho, go, _o, vo, yo, bo, xo, So, Co, wo = e((() => {
	_a(), co(), po = [
		"lamplight",
		"rooms",
		"sky"
	], mo = {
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
	}, ho = {
		light: "#fbfbfc",
		dark: "#101215"
	}, go = {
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
	}, _o = {
		morning: "110px 350px",
		day: "50% -20px",
		evening: "calc(100% - 100px) 320px",
		night: "calc(100% - 190px) 40px"
	}, vo = {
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
	}, yo = {
		morning: "#fff0d2",
		day: "#fff6cf",
		evening: "#ffd9a6",
		night: "#f6f8ff"
	}, bo = {
		evening: .35,
		night: .9
	}, xo = [
		["12% 13%", 1.5],
		["28% 29%", 1],
		["41% 8%", 2],
		["57% 20%", 1],
		["69% 11%", 1.5],
		["83% 31%", 1],
		["93% 18%", 2]
	], So = [
		[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
		[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
		[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
	], 100 * (1 - So.reduce((e, [t]) => e * (1 - t), 1)), Co = {
		lamplight: lo,
		rooms: uo,
		sky: fo
	};
}));
// src/core/theme-colors.ts
function To({ themes: e, selectedTheme: t }, n) {
	let r = e?.themes?.[e.theme ?? ""];
	if (!r || n === "primary-color" && t?.primaryColor) return !0;
	let { modes: i, ...a } = r;
	return Object.keys({
		...a,
		...i?.[e?.darkMode ? "dark" : "light"]
	}).some((e) => e === n || is[n]?.test(e));
}
function Eo(e) {
	let t = /^#([\da-f]{3})([\da-f])$/i.exec(e), [, n, r] = /^#([\da-f]{6})([\da-f]{2})$/i.exec(e) ?? t ?? [];
	if (n && r) {
		let e = r.length === 1 ? r.repeat(2) : r;
		return {
			color: O(`#${n}`),
			alpha: Number.parseInt(e, 16) / 255
		};
	}
	if (e.startsWith("#")) {
		let t = O(e);
		return t && {
			color: t,
			alpha: 1
		};
	}
	let [, i, a] = /^(rgba?|color)\((.*)\)$/i.exec(e) ?? [];
	if (!i || a === void 0) return;
	let o = a.split(/[\s,/]+/).filter(Boolean), s = i.toLowerCase() === "color";
	if (s && o.shift() !== "srgb" || o.length < 3 || o.length > 4) return;
	let c = o.slice(0, 3).map((e) => s ? as(e, 1) * 255 : as(e, 255)).map((e) => Math.min(255, Math.max(0, Math.round(e)))), l = Math.min(1, Math.max(0, as(o[3] ?? "1", 1)));
	if ([...c, l].every(Number.isFinite)) return {
		color: [
			c[0],
			c[1],
			c[2]
		],
		alpha: l
	};
}
var es, ts, ns, rs, is, as, os = e((() => {
	_a(), Sa(), es = 14, ts = 18, ns = 7, rs = 1.03, is = {
		"primary-color": /^ha-color-primary-/,
		"primary-text-color": /^ha-color-text-primary$/,
		"secondary-text-color": /^ha-color-text-secondary$/
	}, as = (e, t) => e.endsWith("%") ? Number(e.slice(0, -1)) / 100 * t : Number(e);
}));
function ss(e, t) {
	let { dataset: n } = document.documentElement, { mode: r, values: i } = function(e, t) {
		let n = [
			e.themes,
			e.selectedTheme?.primaryColor,
			N(t),
			t.accent_color
		];
		return (!oc || n.some((e, t) => e !== oc.key[t])) && (oc = {
			key: n,
			look: function(e, t) {
				let n = P(e), r = N(t);
				if (r === "theme") return function(e, t) {
					let n = getComputedStyle(document.documentElement);
					return function(e, t, n, r) {
						let i = (t, n) => {
							let r = e(t);
							return r && k(r.color, r.alpha * 100, n);
						}, a = t[n ? "dark" : "light"], o = i("primary-background-color", n ? fa : j), s = o ?? O(a.background), c = A(fa, s) >= A(j, s) ? "light" : "dark", l = c === "light" ? fa : j, u = t[c], d = (e, t) => e && A(l, e) >= 4.5 ? e : O(t), f = i("card-background-color", s), p = d(f && A(l, k(l, es, f)) >= 4.5 ? f : void 0, u.surface), m = d(i("secondary-background-color", p), u.control), h = A(m, p) < rs ? function(e, t) {
							let n = k(t, ns, e);
							return A(t, n) >= 4.5 ? n : k(t === j ? fa : j, ns, e);
						}(p, l) : m, g = o ?? O(u.popup), _ = [
							s,
							g,
							p,
							h
						], v = da(O(r.warning), _, ma, l), ee = da(O(r.caution), _, 3, l), te = [..._, k(v, es, p)], ne = (e, t) => da(i(e, p) ?? O(t), te, ma, l), re = ne("primary-text-color", u.text), ie = M(i("divider-color", p) ?? O(u.line)), ae = i("primary-color", p) ?? O(u.accent);
						return {
							mode: c,
							values: {
								background: M(s),
								header: M(s),
								popup: M(g),
								surface: M(p),
								"surface-solid": M(p),
								control: M(h),
								track: M(k(re, ts, p)),
								text: M(re),
								"text-soft": M(ne("secondary-text-color", u["text-soft"])),
								line: ie,
								shadow: `0 0 0 1px ${ie}`,
								"shadow-solid": `0 0 0 1px ${ie}`,
								warning: M(v),
								caution: M(ee),
								"on-warning": M(ga(v)),
								"tint-white": "0%",
								...va(ae, _, c)
							}
						};
					}((t) => To(e, t) ? function(e) {
						let t = e.trim();
						return t ? Eo(t) ?? function(e) {
							let t = document.createElement("fh-probe");
							if (t.style.color = `color-mix(in srgb, ${e}, ${e})`, !t.style.color) return;
							document.head.append(t);
							let { color: n } = getComputedStyle(t);
							return t.remove(), Eo(n);
						}(t) : void 0;
					}(n.getPropertyValue(`--${t}`)) : void 0, ac, t, {
						warning: us,
						caution: fs
					});
				}(e, n === "dark");
				let i = r === "focus" ? O(String(t.accent_color ?? "")) : void 0;
				if (!i || M(i) === cs.base) return {
					mode: n,
					values: {}
				};
				let { background: a, surface: o, popup: s, control: c } = ws[n];
				return {
					mode: n,
					values: va(i, [
						a,
						o,
						s,
						c
					].map((e) => O(e)), n)
				};
			}(e, t)
		}), oc.look;
	}(e, t), a = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? ao(t.getHours()) : r < -6 ? "night" : r > so ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), o = N(t);
	(function(e) {
		if (e === sc) return;
		let { style: t } = document.documentElement;
		for (let n of Object.keys(sc)) n in e || t.removeProperty(`--fh-${n}`);
		for (let [n, r] of Object.entries(e)) t.setProperty(`--fh-${n}`, r);
		sc = e;
	})(i), n.fhMode !== r && (n.fhMode = r), n.fhStyle !== o && (n.fhStyle = o), n.fhTime !== a && (n.fhTime = a);
}
var cs, ls, us, ds, fs, ps, ms, hs, gs, _s, vs, ys, bs, xs, Ss, Cs, ws, Ts, Es, ec, tc, N, nc, rc, P, ic, ac, oc, sc, F = e((() => {
	_a(), Sa(), io(), wo(), co(), os(), cs = {
		base: "#12707a",
		bright: "#6cc7d0"
	}, ls = {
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
	}, us = "#be4a32", ds = [
		"47, 122, 76",
		"178, 84, 26",
		"106, 86, 184",
		"28, 115, 146",
		"168, 66, 92",
		"122, 108, 40",
		"52, 92, 176",
		"140, 72, 140"
	], fs = "#c27b0a", ps = {
		warning: us,
		"warning-text": "var(--fh-warning)",
		caution: fs,
		"on-warning": "#fff"
	}, ms = {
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
	}, hs = {
		accent: "var(--fh-text)",
		"accent-text": "var(--fh-text)",
		"on-accent": "var(--fh-surface-solid)",
		fill: "var(--fh-text)",
		"switch-on": "var(--fh-text)",
		"switch-knob": "var(--fh-surface-solid)",
		"icon-on": "var(--fh-text)",
		"shadow-accent": "none"
	}, gs = {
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
		"accent-foreign": ls.media.light
	}, _s = { "text-soft": "#535b65" }, vs = {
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
		"accent-foreign": ls.media.dark
	}, ys = {
		"surface-rest": "rgba(255, 255, 255, 0.58)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#fff",
		"text-on": "#15181c",
		"text-soft-on": "#5b636d",
		"control-on": "#eef1f4",
		"track-on": "#d5dae0",
		"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
	}, bs = {
		"surface-rest": "rgba(26, 29, 34, 0.7)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#2a2f37",
		"text-on": "#f2f4f6",
		"text-soft-on": "#b0b8c2",
		"control-on": "rgba(255, 255, 255, 0.1)",
		"track-on": "rgba(255, 255, 255, 0.2)",
		"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
	}, xs = {
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)",
		"surface-on": "var(--fh-accent-base)",
		"text-on": "#fff",
		"text-soft-on": "rgba(255, 255, 255, 0.86)",
		"control-on": "rgba(255, 255, 255, 0.18)",
		"track-on": "rgba(255, 255, 255, 0.34)",
		"accent-foreign": "var(--fh-accent-text)",
		"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
	}, Ss = {
		control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
		"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
		line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)"
	}, Cs = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", ws = {
		shared: {
			...ms,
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
			...gs,
			...xs
		},
		dark: {
			"accent-text": "var(--fh-accent-bright)",
			background: "#101215",
			header: "#101215",
			...vs,
			...xs
		}
	}, Ts = {
		lamplight: {
			shared: {
				...ms,
				...hs
			},
			light: {
				...gs,
				..._s,
				...ys,
				shadow: Cs
			},
			dark: {
				...vs,
				...bs,
				shadow: Cs
			}
		},
		rooms: {
			shared: {
				...ms,
				...hs
			},
			light: {
				...gs,
				..._s,
				...ys
			},
			dark: {
				...vs,
				...bs
			}
		},
		sky: {
			shared: {
				...ms,
				...hs
			},
			light: {
				...gs,
				...ys,
				...Ss,
				surface: "rgba(255, 255, 255, 0.4)",
				"surface-on": "rgba(255, 255, 255, 0.95)",
				"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
			},
			dark: {
				...vs,
				...bs,
				...Ss,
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
		focus: ws,
		theme: ws
	}, Es = Object.keys(Ts), ec = (e) => e === "focus" || e === "theme", tc = "lamplight", N = ({ style: e = tc }) => e === "air" ? "lamplight" : e, nc = "full-house-tokens", rc = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), P = (e) => e.themes?.darkMode ? "dark" : "light", ic = ({ background: e, popup: t, surface: n, control: r, text: i, line: a, ...o }) => ({
		background: e,
		popup: t,
		surface: n,
		control: r,
		text: i,
		"text-soft": o["text-soft"],
		line: a,
		accent: cs.base
	}), ac = {
		light: ic(ws.light),
		dark: ic(ws.dark)
	}, sc = {};
}));
// src/core/config.ts
function cc(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? gc, ...i?.add ?? r?.add ?? []]
	};
}
function I(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function lc(e, t, n) {
	if (typeof e == "string") dc.includes(e) || n(t, "config_section_name");
	else {
		if (!I(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(bc) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function uc(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${w(t, n)}`);
	};
	e.style !== void 0 && !Es.includes(N(e)) && n("style", "config_style"), e.accent_color !== void 0 && !yc(e.accent_color) && n("accent_color", "config_color"), e.theme_color !== void 0 && typeof e.theme_color != "boolean" && n("theme_color", "config_flag");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(bc) && n("hide", "config_entities"), function(e, t) {
		if (e !== void 0) {
			if (!I(e)) return t("topics", "config_topics");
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
					n === "hide" ? r.every((e) => fc.includes(e)) || t("topics.hide", "config_topic") : r.every(bc) || t(`topics.${n}`, "config_entities");
				}
			}
			for (let [n, r, i] of Cc) {
				let a = e[n];
				a !== void 0 && (I(a) && Object.entries(a).every(r) || t(`topics.${n}`, i));
			}
		}
	}(e.topics, n), function(e, t) {
		if (e === void 0) return;
		if (!I(e)) return t("hints", "config_hints");
		let { leave_out: n } = e;
		if (n !== void 0) {
			if (!Array.isArray(n)) return t("hints.leave_out", "config_list");
			n.every(bc) || t("hints.leave_out", "config_entities");
		}
	}(e.hints, n), function(e, t) {
		if (e !== void 0) {
			if (!I(e)) return t("bar", "config_bar");
			for (let n of ["hide", "order"]) {
				let r = e[n];
				r !== void 0 && (Array.isArray(r) && r.every((e) => typeof e == "string") || t(`bar.${n}`, "config_paths"));
			}
		}
	}(e.bar, n);
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !vc.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = Object.values(E), i = /* @__PURE__ */ new Set([sa]);
	(e.views ?? []).forEach((e, t) => {
		let a = `views[${t}]`;
		if (!I(e) || typeof e.title != "string" || !e.title.trim()) return n(a, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(a, "config_view_content");
		_c(e.path ?? void 0) || n(`${a}.path`, "config_view_segment");
		let o = hc(e, t);
		(o.startsWith(ca("")) || r.includes(o)) && n(`${a}.path`, "config_view_reserved"), i.has(o) && n(`${a}.path`, "config_view_path"), i.add(o);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => lc(e, `${o}[${t}]`, n));
	}
}
var dc, L, R, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, z = e((() => {
	pr(), T(), D(), F(), dc = [
		"controls",
		"members",
		"upkeep",
		"history",
		"device"
	], L = (e) => typeof e == "string" ? e : e.entity, R = (e = []) => new Set(e.map(L)), fc = [
		"today",
		"household",
		"security"
	], pc = ["show", "leave_out"], mc = [...er, "leave_out"], hc = (e, t) => e.path ?? `page-${t + 1}`, gc = dc, _c = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e)), vc = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/, yc = (e) => vc.test(String(e)) && String(e).split(",").every((e) => Number(e) <= 255), bc = (e) => {
		let t = I(e) ? e.entity : e;
		return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
	}, xc = ([e, t]) => e.startsWith("person.") && bc(e) && typeof t == "string" && bc(t), Sc = (e, t) => typeof t == "string" && e.includes(t), Cc = [
		[
			"presence",
			xc,
			"config_presence"
		],
		[
			"fields",
			([e, t]) => Sc(er, e) && Sc(pc, t),
			"config_fields"
		],
		[
			"sources",
			([, e]) => Sc(mc, e),
			"config_sources"
		]
	];
}));
// src/core/card-options.ts
function wc(e, t, n) {
	let r = e[t], i = !n || n.includes(r);
	(tl(r) || !i) && ul(t, "config_required");
}
function Tc(e, t) {
	for (let [n, r] of Object.entries(t)) {
		let t = e[n];
		if (!tl(t)) {
			if (typeof r == "string") {
				let { isValid: e, reason: i } = ll[r];
				e(t) || ul(n, i);
			} else il(t, (e) => r.listOf.includes(e)) || ul(n, "config_list_of", ` ${r.listOf.join(", ")}`);
		}
	}
}
function Ec(e, t, n) {
	let r = e.states[t];
	if (!r) return "–";
	if (!n) return e.formatEntityState?.(r) ?? r.state;
	let i = r.attributes[n];
	return i == null ? "–" : e.formatEntityAttributeValue?.(r, n) ?? String(i);
}
var el, tl, nl, rl, il, al, ol, sl, cl, ll, ul, dl = e((() => {
	z(), T(), el = (e) => Array.isArray(e) ? e.join(", ") : e, tl = (e) => e == null, nl = (e) => typeof e == "string", rl = (e) => nl(e) && bc(e), il = (e, t) => Array.isArray(e) && e.every(t), al = (e) => {
		if (Array.isArray(e) && !e.every((e) => typeof e == "number")) return !1;
		let t = el(e);
		return typeof t == "string" && vc.test(t);
	}, ol = (e) => I(e) && nl(e.action), sl = (e) => bc(e) && (!I(e) || [e.name, e.icon].every((e) => tl(e) || nl(e))), cl = (e) => bc(e) && (!I(e) || (tl(e.icon) || nl(e.icon)) && (tl(e.tap_action) || ol(e.tap_action))), ll = {
		text: {
			isValid: nl,
			reason: "config_text"
		},
		flag: {
			isValid: (e) => typeof e == "boolean",
			reason: "config_flag"
		},
		entity: {
			isValid: rl,
			reason: "config_entity"
		},
		entities: {
			isValid: (e) => il(e, bc),
			reason: "config_entities"
		},
		devices: {
			isValid: (e) => il(e, sl),
			reason: "config_entities"
		},
		color: {
			isValid: al,
			reason: "config_color"
		},
		areas: {
			isValid: (e) => il(e, nl),
			reason: "config_areas"
		},
		action: {
			isValid: ol,
			reason: "config_action"
		},
		buttons: {
			isValid: (e) => il(e, cl),
			reason: "config_buttons"
		}
	}, ul = (e, t, n = "") => {
		let r = { language: document.documentElement.lang };
		throw Error(`Full House: ${e} ${w(r, t)}${n}`);
	};
})), 
// src/core/discovery/integrations.ts
fl, pl, ml, hl = e((() => {
	fl = /* @__PURE__ */ new Set([
		"",
		"mqtt",
		"esphome",
		"template",
		"rest",
		"sql",
		"group",
		"min_max",
		"statistics",
		"history_stats",
		"derivative",
		"integration",
		"utility_meter",
		"command_line",
		"modbus",
		"zha",
		"zwave_js",
		"matter",
		"homekit_controller",
		"mobile_app"
	]), pl = {
		browser_mod: "none",
		spook: "none",
		sun: "none",
		backup: "none",
		uptime: "none",
		systemmonitor: "none",
		speedtestdotnet: "technology",
		ookla_speedtest: "technology"
	}, ml = /* @__PURE__ */ new Set(["browser_mod"]);
}));
// src/core/room-groups.ts
function gl(e) {
	return [
		{
			title: "lights",
			entities: e.lights
		},
		{
			title: "climate",
			entities: e.climates
		},
		{
			title: "covers",
			entities: e.covers
		},
		{
			title: "media",
			entities: e.media
		},
		{
			title: "devices",
			entities: e.devices
		},
		{
			title: "sensors",
			entities: [...e.openings ?? [], ...e.presence ?? []]
		}
	].filter(({ entities: e }) => e.length > 0);
}
// src/core/home-model.ts
function _l(e, t) {
	let n = t.room_order ?? [], r = (e) => {
		let t = n.indexOf(e);
		return t < 0 ? n.length : t;
	};
	return Object.values(e.areas).sort((t, n) => r(t.area_id) - r(n.area_id) || t.name.localeCompare(n.name, C(e)));
}
function vl(e, t) {
	let n = _l(e, t), r = new Map(n.map(({ area_id: e }, t) => [e, t]));
	return (e) => r.get(e ?? "") ?? n.length;
}
function yl(e) {
	let t = Object.values(e.entities), n = new Set(t.filter((e) => B(e.entity_id) === "media_player").flatMap((e) => e.device_id ?? []));
	return new Set(t.filter(({ entity_id: e, device_id: t }) => B(e) === "light" && t).filter(({ device_id: e }) => n.has(e)).map(({ entity_id: e }) => e));
}
function bl(e, t) {
	let n = Object.values(e.entities).filter(({ platform: e }) => ml.has(e ?? "")), r = R(t?.show), i = (e) => e.device_id ?? e.entity_id, a = new Set(n.filter(({ entity_id: e }) => r.has(e)).map(i));
	return new Set(n.filter((e) => !a.has(i(e))).map(({ entity_id: e }) => e));
}
function xl(e, t) {
	let n = {};
	for (let r of t) {
		let i = e.states[r]?.attributes.entity_id;
		if (!Array.isArray(i)) continue;
		let a = t.filter((e) => e !== r && i.includes(e));
		a.length > 0 && (n[r] = a);
	}
	let r = new Set(Object.values(n).flat());
	return {
		lights: t.filter((e) => !r.has(e)).sort((e, t) => Number(t in n) - Number(e in n)),
		members: n
	};
}
function Sl(e, t) {
	let n = t.filter((t) => e.states[t]);
	return gl({
		lights: xl(e, lu(n, "light")).lights,
		climates: lu(n, "climate"),
		covers: lu(n, "cover"),
		media: lu(n, "media_player"),
		devices: n.filter((e) => ru.includes(B(e)))
	});
}
function Cl(e, t) {
	return new uu(e, t).build();
}
function wl(e, t) {
	return t.batteries.filter((t) => {
		let n = e.states[t]?.state;
		if (n === void 0) return !1;
		if (B(t) === "binary_sensor") return n === "on";
		let r = Number(n);
		return n.trim() !== "" && Number.isFinite(r) && r <= ou;
	});
}
function Tl(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(L);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function El(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
var eu, tu, nu, ru, iu, au, ou, su, B, cu, lu, uu, V = e((() => {
	z(), hl(), T(), F(), eu = [
		"window",
		"door",
		"garage_door",
		"opening"
	], tu = [
		"smoke",
		"gas",
		"moisture",
		"carbon_monoxide"
	], nu = [
		"occupancy",
		"presence",
		"motion"
	], ru = [
		"vacuum",
		"lawn_mower",
		"fan",
		"humidifier",
		"lock",
		"plant",
		"camera"
	], iu = [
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
	], au = /module|target|_pin|moving|still|zone/, ou = 20, su = [
		"light",
		"climate",
		"cover",
		"media_player",
		...ru,
		"switch",
		"binary_sensor"
	], B = (e) => e.split(".")[0] ?? "", cu = (e, { area_id: t, name: n }) => e.rooms?.[t]?.name ?? n, lu = (e, t) => e.filter((e) => B(e) === t).sort(), uu = class {
		constructor(e, t) {
			this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(L)), this.screens = yl(e);
			for (let t of Object.values(e.entities)) {
				if (!t.device_id) continue;
				let e = this.byDevice.get(t.device_id);
				e ? e.push(t) : this.byDevice.set(t.device_id, [t]);
			}
		}
		build() {
			let e = bl(this.hass, this.config.topics), t = Object.values(this.hass.entities).filter((t) => !t.hidden && !this.hiddenIds.has(t.entity_id) && !e.has(t.entity_id) && this.hass.states[t.entity_id]), n = t.filter((e) => !e.entity_category), r = /* @__PURE__ */ new Map();
			for (let e of n) {
				let t = this.areaOf(e);
				if (!t) continue;
				let n = r.get(t);
				n ? n.push(e.entity_id) : r.set(t, [e.entity_id]);
			}
			return {
				rooms: this.rooms(r),
				batteries: this.batteries(t),
				problems: n.map((e) => e.entity_id).filter((e) => B(e) === "binary_sensor").filter((e) => tu.includes(this.classOf(e))),
				weather: this.weather(n)
			};
		}
		rooms(e) {
			return _l(this.hass, this.config).filter((e) => !this.config.rooms?.[e.area_id]?.hide).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
				...e,
				color: String(this.config.rooms?.[e.id]?.color ?? ds[t % ds.length] ?? ds[0])
			}));
		}
		room(e, t) {
			let n = this.hass.areas[e], r = (e) => lu(t, e), i = this.config.rooms?.[e], { lights: a, members: o } = xl(this.hass, r("light").filter((e) => !this.screens.has(e))), s = {
				id: e,
				name: cu(this.config, n),
				icon: i?.icon ?? n.icon ?? "mdi:home-outline",
				lights: a,
				lightMembers: o,
				climates: r("climate"),
				covers: r("cover"),
				media: r("media_player"),
				devices: this.devices(t),
				presence: this.presence(r("binary_sensor")),
				openings: r("binary_sensor").filter((e) => eu.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
		devices(e) {
			let t = e.filter((e) => ru.includes(B(e))), n = new Set(t.filter((e) => B(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => B(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => nu.includes(this.classOf(e))));
			return [...t.filter((e) => !n.has(e)), ...r];
		}
		presence(e) {
			let t = /* @__PURE__ */ new Map(), n = (e) => (au.test(e) ? 100 : 0) + nu.indexOf(this.classOf(e));
			for (let r of e) {
				if (!nu.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
				t.has(e) && B(n) !== "sensor" || t.set(e, n);
			}
			return [...t.values()];
		}
		weather(e) {
			return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => B(e) === "weather");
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
			return this.siblings(e).some((e) => iu.includes(B(e)) && !t.includes(B(e)) && !this.hass.entities[e]?.entity_category);
		}
		belongsToLeadingDevice(e) {
			return this.belongsToOther(e, []);
		}
		isPlantReading(e) {
			return B(e) === "plant" || this.classOf(e) === "moisture";
		}
	};
}));
// src/core/state.ts
function du(e) {
	return !e || e.state === "unavailable";
}
function H(e, t) {
	let n = e.states[t]?.state.trim();
	return n && n !== "unavailable" && n !== "unknown" ? n : void 0;
}
function fu(e, t) {
	let n = Number(t && H(e, t) || NaN);
	return Number.isFinite(n) ? n : void 0;
}
function pu(e) {
	if (!e || wu.has(U(e.entity_id))) return !1;
	if (U(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !Cu.has(e.state);
	}
	return !Cu.has(e.state);
}
function mu(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? td[t] : void 0) ?? ed[U(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = U(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = ["binary_sensor", "cover"].includes(t) && pu(e) ? rd(e?.attributes.device_class) : void 0;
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
function hu(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function gu(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function _u(e, t) {
	if (!t || du(t)) return w(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return w(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && U(t.entity_id) === "light") {
		let e = hu(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (U(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${vu(e, r)}` : n;
	}
	if (U(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function vu(e, t) {
	return `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function yu(e, t) {
	return new Intl.DateTimeFormat(C(e), {
		timeStyle: "short",
		hourCycle: {
			12: "h12",
			24: "h23"
		}[e.locale?.time_format],
		timeZone: e.config?.time_zone
	}).format(t);
}
function bu(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = U(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
var xu, Su, U, Cu, wu, Tu, Eu, ed, td, nd, rd, id, W = e((() => {
	T(), xu = 6e4, Su = {
		ms: 1,
		s: 1e3,
		min: xu,
		h: 60 * xu,
		d: 1440 * xu,
		w: 10080 * xu
	}, U = (e) => e.split(".")[0] ?? "", Cu = /* @__PURE__ */ new Set([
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
	]), wu = /* @__PURE__ */ new Set([
		"scene",
		"button",
		"input_button"
	]), Tu = /* @__PURE__ */ new Set([
		"sensor",
		"event",
		"number",
		"input_number",
		"counter",
		"select",
		"input_select",
		"text",
		"input_text",
		"date",
		"time",
		"datetime",
		"input_datetime",
		"weather",
		"air_quality",
		"sun",
		"zone",
		"image",
		"todo",
		"tag",
		"notify"
	]), Eu = (e) => !Tu.has(U(e)), ed = {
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
		},
		scene: {
			icon: "mdi:palette-outline",
			kind: "media"
		},
		script: {
			icon: "mdi:script-text-outline",
			kind: "media"
		},
		button: {
			icon: "mdi:gesture-tap-button",
			kind: "media"
		},
		input_button: {
			icon: "mdi:gesture-tap-button",
			kind: "media"
		}
	}, td = {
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
	}, nd = {
		window: "mdi:window-open-variant",
		door: "mdi:door-open",
		opening: "mdi:door-open",
		garage_door: "mdi:garage-open",
		garage: "mdi:garage-open",
		gate: "mdi:gate-open"
	}, rd = (e) => typeof e == "string" ? nd[e] : void 0, id = (e, t) => `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 0 }).format(t)} %`;
}));
// src/core/preset.ts
function ad(e, t, n) {
	let r = new Set(t.map(L)), i = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.entities)) {
		if (e.states[t.entity_id] === void 0) continue;
		let r = n(t);
		if (!r) continue;
		let a = `${U(t.entity_id)}.${r}`, o = i.get(a);
		(o === void 0 || t.entity_id.length < o.length) && i.set(a, t.entity_id);
	}
	let a = (t) => !r.has(t) && !e.entities[t]?.hidden, o = (e, t) => t.map((t) => i.get(`${e}.${t}`)).filter((e) => e !== void 0);
	return {
		keys: [...i.keys()],
		all: (e, t) => o(e, t).filter(a),
		best: (e, t) => o(e, t).slice(0, 1).filter(a)
	};
}
function od(e, t, n = !1) {
	let r = fu(e, t);
	if (r === void 0) return;
	if (!ud(e, t)) return {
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
		isDue: i <= (typeof a == "number" && a >= 0 ? a : ld)
	};
}
function sd(e, { parts: t }) {
	return t.map((t) => function(e, t) {
		let n = dd(t).flatMap(({ sensor: n, isUsed: r }) => {
			let i = od(e, n, r);
			return i ? [{
				...i,
				sensor: t.sensor,
				source: n,
				reset: t.reset
			}] : [];
		});
		return n.find(({ isDue: e }) => e) ?? n[0];
	}(e, t)).filter((e) => e !== void 0).sort((t, n) => Number(n.isDue) - Number(t.isDue) || Number(n.isPercent) - Number(t.isPercent) || cd(e, t) - cd(e, n));
}
function cd(e, { source: t, value: n, isPercent: r }) {
	if (r) return n;
	let i = String(e.states[t]?.attributes.unit_of_measurement);
	return n * (Su[i] ?? Su.h);
}
var ld, ud, dd, fd, pd, md = e((() => {
	z(), W(), ld = 10, ud = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", dd = ({ also: e = [], ...t }) => [t, ...e], fd = (e) => e && e.parts.length > 0 && e.readings.length > 0 ? e.readings : void 0, pd = ({ parts: e }) => e.flatMap(dd).flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]);
}));
// src/core/air-purifier-preset.ts
function hd(e, t, n = []) {
	let r = e.entities[t];
	if (U(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = ad(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${vd}${r}` : void 0;
	}(e, t, r) : void 0), o = gd.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: yd.flatMap((e) => a("sensor", e))
	};
}
var gd, _d, vd, yd, bd = e((() => {
	md(), W(), gd = [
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
	], _d = (e) => gd.find(({ sensor: t }) => t === e)?.resets, vd = "class:", yd = [
		["aqi", `${vd}pm25`],
		[`${vd}pm10`],
		[`${vd}temperature`],
		[`${vd}humidity`],
		[`${vd}carbon_dioxide`]
	];
}));
function G(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function xd(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function Sd(e, t) {
	let n = e.entities[t]?.device_id, r = n ? e.devices[n] : void 0;
	return r?.name_by_user || r?.name || G(e.states[t], t);
}
function Cd(e, t) {
	return e.entities[t]?.name || G(e.states[t], t);
}
function wd(e, t, n = []) {
	if (U(t) !== "vacuum") return;
	let r = (
	// src/core/vacuum-preset.ts
	function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	})(e, t), { keys: i, all: a, best: o } = ad(e, n, (e) => mf(e, r) && !function(e, t) {
		if (U(e.entity_id) !== "select") return !1;
		let n = pf(e.entity_id), r = `${pf(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${uf}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: df(e) ?? []
	})), c = {
		settings: a("select", tf),
		actions: nf.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", rf), ...a("sensor", of)],
		readings: cf.flatMap((e) => o("sensor", e)),
		parts: [...lf, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
function Td(e, t) {
	let n = e.states[t]?.state ?? "";
	return U(t) === "binary_sensor" ? n === "on" : !sf.includes(n);
}
function Ed(e, t) {
	let n = Cd(e, t);
	if (U(t) === "binary_sensor") return n;
	let r = e.states[t], i = r?.attributes.description;
	return `${n}: ${typeof i == "string" ? i : _u(e, r)}`;
}
function ef(e, t) {
	let { error: n } = t.attributes, r = _u(e, t);
	return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
}
var tf, nf, rf, af, of, sf, cf, lf, uf, df, ff, pf, mf, hf, gf, _f = e((() => {
	md(), W(), tf = [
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
	], nf = [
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
	], rf = [
		"water_shortage",
		"is_water_shortage",
		"no_water",
		"clean_box_empty",
		"dirty_box_full",
		"clean_fluid_empty",
		"bin_full"
	], af = ["error", "vacuum_error"], of = [
		...af,
		"dock_error",
		"low_water_warning",
		"dirty_water_tank_status",
		"dust_bag_status",
		"detergent_status"
	], sf = [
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
	], cf = [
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
	], lf = [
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
	], uf = "lifespan_", df = (e) => e.startsWith(uf) ? [`reset_${e}`] : lf.find(({ sensors: t }) => t.includes(e))?.resets, ff = (e) => lf.find(({ sensors: t }) => t.includes(e))?.sensors[0] ?? e, pf = (e) => e.slice(e.indexOf(".") + 1), mf = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), hf = (e, t) => af.includes(e.entities[t]?.translation_key ?? ""), gf = ({ settings: e, actions: t, alerts: n }) => [
		...e,
		...t.map(({ entity: e }) => e),
		...n
	];
}));
// src/core/discovery/appliance-preset.ts
function vf({ facts: e }) {
	let t = (t, n) => e.find((e) => e.platform === "ha_washdata" && e.domain === t && e.key === n)?.id;
	return {
		unload: t("button", "mark_unloaded"),
		maintenance: t("binary_sensor", "maintenance_due")
	};
}
// src/core/discovery/abilities.ts
function yf(e, t = {}) {
	let n = R(t.leave_out), r = {
		leftOut: n,
		shown: new Set([...R(t.show)].filter((e) => !n.has(e))),
		used: R(t.used)
	}, i = [], a = [];
	for (let t of e.things) {
		let e = Sf(t, r), n = e.found.length > 0;
		for (let o of [
			e,
			bf(t),
			...n ? [] : [Cf(t, r)],
			wf(t, r)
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
function bf({ facts: e }) {
	let t = e.filter(({ category: e }) => !e), n = t.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && tu.includes(t));
	return {
		found: [...tp.map(({ ability: e, domains: n }) => ({
			ability: e,
			entities: cp(t.filter(({ domain: e }) => n.includes(e)))
		})), {
			ability: "danger",
			entities: cp(n)
		}].filter(({ entities: e }) => e.length > 0),
		doubts: []
	};
}
function xf({ domain: e, deviceClass: t, options: n }) {
	if (e !== "sensor" || t !== "enum") return !1;
	let r = new Set(n.map(bn));
	return r.has("running") && (r.has("finished") || r.has("paused") || r.has("waiting"));
}
function Sf(e, { leftOut: t, shown: n }) {
	let { facts: r } = e;
	if (r.some(({ domain: e }) => Ef.includes(e))) return sp();
	let i = function(e) {
		let t = e.filter(xf), n = t.filter(({ key: e }) => !op.test(e)), r = n.length > 0 ? n : t, i = Math.max(...r.map(dp));
		return lp(r.filter((e) => dp(e) === i));
	}(r);
	if (!i) return sp();
	let a = r.filter((e) => e.domain === "sensor" && e !== i && !Tf(e)), o = r.filter(({ domain: e }) => e === "button"), s = (e, t) => lp(e.filter(t))?.id, c = a.filter(({ key: e }) => (
	// src/core/discovery/words.ts
	function(e) {
		if (!xn(e, [hn])) return xn(e, mn.remaining) ? "remaining" : xn(e, mn.end) ? "end" : void 0;
	})(e) && !Sn(e)), l = s(c, pp), u = s(c, ({ deviceClass: e }) => e === "timestamp"), d = s(a.filter(({ unit: e }) => e === "%"), up("progress")), f = !l && !u && !d;
	if (f && !n.has(i.id) && !t.has(i.id) && fp(r, i)) return sp();
	if (f && !n.has(i.id)) return {
		found: [],
		doubts: [{
			entity: i.id,
			question: "is_program"
		}]
	};
	let p = {
		state: i.id,
		remaining: l,
		end: u,
		progress: d,
		program: s(r.filter((e) => e !== i && ["sensor", "select"].includes(e.domain)), ({ key: e }) => ap.test(e)),
		phase: s(a, ({ key: e, deviceClass: t, unit: n }) => op.test(e) && n === "" && ["", "enum"].includes(t)),
		pause: s(o, up("pause")),
		resume: s(o, up("resume")),
		...vf(e)
	};
	return {
		found: [{
			ability: "program",
			entities: Object.values(p).filter((e) => e !== void 0),
			program: p,
			...f && { asked: "is_program" }
		}],
		doubts: []
	};
}
function Cf({ facts: e }, { shown: t }) {
	let n = e.filter(({ category: e }) => !e);
	if (n.some(({ domain: e }) => iu.includes(e) && !np.includes(e))) return sp();
	let r = n.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && eu.includes(t)), i = n.filter((e) => e.domain === "lock" && !mp(e) || e.domain === "cover" && rp.includes(e.deviceClass)), a = (e) => ({
		found: [{
			ability: "opens",
			entities: cp(e)
		}],
		doubts: []
	});
	if (i.length > 0) return a([...i, ...r]);
	if (r.length === 0 || n.some(({ domain: e }) => e !== "lock" && iu.includes(e))) return sp();
	if (n.every(hp)) return a(r);
	let o = r.filter(({ id: e }) => t.has(e));
	return {
		found: o.length > 0 ? [{
			ability: "opens",
			entities: cp(o),
			asked: "part_of_building"
		}] : [],
		doubts: r.filter(({ id: e }) => !t.has(e)).map(({ id: e }) => ({
			entity: e,
			question: "part_of_building"
		}))
	};
}
function wf({ facts: e }, { shown: t, used: n }) {
	let r = [], i = [];
	for (let a of e) {
		let o = Tf(a);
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
			reset: u,
			...s === "unclear" && { isAnswered: !0 }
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
function Tf(e) {
	if (!gp(e)) return;
	let t = df(e.key) ?? _d(e.key), n = t ? "left" : function(e, t) {
		let n = t === "%";
		if ((n || vn.includes(t)) && Sn(e) && !xn(e, gn.care)) return xn(e, gn.left) ? "left" : xn(e, gn.used) ? "used" : n && xn(e, gn.leftInPercent) ? "left" : "unclear";
	}(e.key, e.unit);
	return n && {
		meaning: n,
		resets: t
	};
}
var Ef, ep, tp, np, rp, ip, ap, op, sp, cp, lp, up, dp, fp, pp, mp, hp, gp, _p = e((() => {
	bd(), z(), V(), _f(), wn(), Ef = ["vacuum", "lawn_mower"], ep = ["data_size", "data_rate"], tp = [
		{
			ability: "cleans",
			domains: Ef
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
	], np = [
		"lock",
		"cover",
		"light",
		"camera",
		"media_player"
	], rp = [
		"garage",
		"gate",
		"door",
		"window"
	], ip = [
		...eu,
		...tu,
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
	], ap = /(^|_)program(_id|_name)?$/, op = /(^|_)(phase|stage|job_state)(_|$)/, sp = () => ({
		found: [],
		doubts: []
	}), cp = (e) => e.map(({ id: e }) => e), lp = (e) => e.reduce((e, t) => e && e.key.length <= t.key.length ? e : t, void 0), up = (e) => ({ key: t }) => t.split("_").includes(e), dp = ({ options: e }) => e.filter((e) => bn(e)).length, fp = (e, t) => e.some(({ domain: e, deviceClass: n, platform: r }) => e === "sensor" && ep.includes(n) && r === t.platform), pp = ({ deviceClass: e, unit: t }) => e === "duration" || e === "" && vn.includes(t), mp = up("child"), hp = ({ domain: e, deviceClass: t }) => (e === "sensor" || e === "binary_sensor") && ip.includes(t), gp = ({ domain: e, deviceClass: t, unit: n }) => e === "sensor" && (t === "" || t === "duration") && (n === "%" || vn.includes(n));
}));
function vp(e, { inventory: t, shown: n }, { understood: r, decided: i }, a) {
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
	for (let t of e.values()) {
		let e = new Set(t.map(({ fact: e }) => e.platform));
		for (let t of e) o.set(t, (o.get(t) ?? 0) + 1), e.size > 1 && s.add(t);
	}
	let c = [...o].filter(([e, t]) => t > 1 && !fl.has(e));
	if (c.length === 0) return /* @__PURE__ */ new Set();
	for (let { chosen: e, readings: t } of [...a.values()].flat()) if (!e) for (let { fact: e } of t) s.add(e.platform);
	for (let a of t.things) for (let t of a.facts) i.has(t) || (!e.has(a) && !t.category && (n.has(t.id) || cm.includes(t.domain)) || r.has(a)) && s.add(t.platform);
	return new Set(c.map(([e]) => e).filter((e) => !s.has(e)));
}
function yp({ inventory: e, found: t, doubts: n, topics: r }) {
	let i = /* @__PURE__ */ new Set([...t.filter(({ ability: e }) => tm.includes(e)).map(({ thing: e }) => e), ...n.map(({ thing: e }) => e)]), a = new Map(Object.entries(r?.sources ?? {})), o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set();
	for (let t of e.things) {
		let e = i.has(t);
		for (let n of t.facts) {
			n.domain === "weather" && d.add(dm(n, t)), n.domain === "switch" && !n.category && f.add(t), nm.includes(n.domain) && p.add(t);
			let r = [t.id, n.platform].find((e) => a.has(e)), i = r !== void 0;
			if (En(n) && m.add(t), i && (c.add(n), a.get(r) === "health" && !n.category && m.add(t), bp(s, r, a.get(r), n, t)), fm(n.platform) === "none") continue;
			let h = Tn(n);
			if (!i && !e && !t.isService && gm(n) && em(l, t, {
				fact: n,
				thing: t,
				meaning: n.deviceClass
			}), !h) continue;
			let { field: g, name: _ } = h;
			e && g !== "energy" || (g !== "media" || t.isService) && (_ === "fault" && em(u, t, n), o.push({
				fact: n,
				thing: t,
				field: g,
				meaning: _,
				isDecided: i
			}));
		}
	}
	return {
		readings: o,
		chosen: [...s.values()].filter((e) => e.readings.length > 0),
		decided: c,
		everyday: l,
		faults: u,
		weather: d,
		switching: f,
		changingAir: p,
		understood: i,
		privateThings: m
	};
}
function bp(e, t, n, r, i) {
	let a = e.get(t) ?? {
		id: t,
		choice: n,
		readings: [],
		faults: []
	};
	e.set(t, a);
	let o = Tn(r);
	o?.name === "fault" && a.faults.push(r.id), r.category || a.readings.push({
		fact: r,
		thing: i,
		meaning: n === "leave_out" ? gm(r) ? r.deviceClass : o?.name ?? lm : o?.field === n ? o.name : lm
	});
}
function xp(e) {
	let t = fm(e);
	return t === "none" ? void 0 : t;
}
function Sp(e, t) {
	let n;
	for (let r of am) {
		if (!Cp(r, e, t)) continue;
		let i = hm(mm(r, e.readings)).size;
		(!n || i > n.count) && (n = {
			name: r,
			count: i
		});
	}
	return n?.name;
}
function Cp(e, { known: t, readings: n }, r) {
	if (t) return t === e && n.length > 0;
	let i = mm(e, n);
	return i.length > 0 && pm[e](i, n, r);
}
function wp(e) {
	return e.some(({ meaning: e }) => e === "steps");
}
function Tp(e, t) {
	let n = new Set(e.map(({ fact: e, thing: t }) => dm(e, t)));
	return vm(e).flatMap((e) => (t.get(e) ?? []).filter((t) => n.has(dm(t, e))).map(({ id: e }) => e));
}
function Ep(e, t, n, r) {
	let i = vm(t), a = /* @__PURE__ */ new Map();
	for (let { meaning: e, fact: n } of t) em(a, e, n.id);
	return {
		id: e,
		platform: t[0].fact.platform,
		things: i,
		values: [...a].map(([e, t]) => ({
			meaning: e,
			entities: t
		})),
		faults: n,
		isByHand: !1,
		isPrivate: i.some((e) => r.has(e))
	};
}
function em(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
var tm, nm, rm, im, am, om, sm, cm, lm, um, dm, fm, pm, mm, hm, gm, _m, vm, ym = e((() => {
	V(), hl(), pr(), tm = [
		"program",
		"cleans",
		"wears",
		"opens",
		"guards",
		"danger",
		"care"
	], nm = [
		"fan",
		"humidifier",
		"climate"
	], rm = [
		"volume_storage",
		"volume",
		"volume_flow_rate",
		"ph",
		"precipitation"
	], im = ["activity", "health"], am = er.filter((e) => !im.includes(e)), om = ["activity", "technology"], sm = (e) => om.includes(e), cm = [...iu, "switch"], lm = "other", um = ({ values: e, faults: t }) => [...e.flatMap(({ entities: e }) => e), ...t], dm = ({ platform: e }, t) => fl.has(e) ? t.id : e, fm = (e) => Object.hasOwn(pl, e) ? pl[e] : void 0, pm = {
		activity: wp,
		health: (e, t) => hm(e).size >= 2 || wp(t),
		technology: (e) => {
			let t = hm(e);
			return t.size >= 2 && [
				"storage",
				"traffic",
				"load"
			].some((e) => t.has(e));
		},
		development: (e) => new Set(e.map(({ fact: e }) => e.key)).size >= 3,
		energy: (e, t, { measuresEnergy: n }) => n,
		media: () => !0,
		environment: (e, t, { realAreas: n, weather: r, changingAir: i }) => e.every(({ fact: e, thing: t }) => !r.has(dm(e, t)) && !i.has(t) && !(e.areaId && n.has(e.areaId)))
	}, mm = (e, t) => t.filter(({ field: t }) => t === e), hm = (e) => new Set(e.map(({ meaning: e }) => e)), gm = (e) => e.domain === "sensor" && !e.category && (fr(e) || e.deviceClass === "pressure"), _m = (e, t) => t ? e.some(({ fact: e }) => rm.includes(e.deviceClass)) : e.length > 1 || e.some(({ fact: e }) => fr(e)), vm = (e) => [...new Set(e.map(({ thing: e }) => e))];
}));
// src/core/discovery/inventory.ts
function bm(e, t = []) {
	let n = R(t), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = 0, c = (t, c) => {
		if (!e.states[t]) return;
		let l = c?.device_id ? e.devices[c.device_id] : void 0, u = function(e, t, n, r, i) {
			let { device_class: a, unit_of_measurement: o, options: s, supported_features: c } = e.states[t].attributes;
			return {
				id: t,
				domain: U(t),
				deviceClass: xm(a),
				unit: xm(o),
				options: Array.isArray(s) ? s.filter((e) => typeof e == "string") : [],
				features: typeof c == "number" ? c : 0,
				key: n?.translation_key ?? "",
				platform: n?.platform ?? "",
				category: n?.entity_category ?? void 0,
				areaId: n?.area_id ?? r ?? void 0,
				position: i
			};
		}(e, t, c, l?.area_id, s++), d = c?.device_id ?? t, f = l?.entry_type === "service", p = !!c?.device_id, m = (e) => {
			let t = e.get(d), n = l?.area_id ?? void 0, r = t ?? {
				id: d,
				facts: [],
				areaId: n,
				isService: f,
				isDevice: p
			};
			t || e.set(d, r), r.facts.push(u), r.areaId ??= u.areaId;
		};
		m(i), c?.hidden || n.has(t) ? a.add(d) : (m(r), l && !f && u.areaId && o.add(u.areaId));
	};
	for (let t of Object.values(e.entities)) c(t.entity_id, t);
	for (let t of Object.keys(e.states)) e.entities[t] || c(t);
	return {
		things: [...r.values()],
		withHidden: [...a].map((e) => i.get(e)),
		realAreas: o
	};
}
var xm, Sm = e((() => {
	z(), W(), xm = (e) => typeof e == "string" ? e : "";
}));
// src/core/discovery/layout.ts
function Cm(e) {
	return ah.includes(e) ? "today" : nh.includes(e) ? "household" : "security";
}
function wm(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { thing: n, points: r } of e) t.set(n, Math.max(r, t.get(n) ?? r));
	return [...t.values()].sort((e, t) => t - e).slice(0, sh).reduce((e, t) => e + t, 0);
}
function Tm({ facts: e }, t) {
	let n = mh(t);
	return e.some(({ id: e }) => n.has(e));
}
function Em({ things: e }, t) {
	let n = R(t.leave_out);
	return e.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "person" && !n.has(e)).map(({ id: e }) => e);
}
function eh({ things: e }, t, n, r) {
	let i = mh(t), a = e.flatMap(th).filter(({ id: e }) => !n.has(e)), o = ({ areaId: e }) => !!(e && r?.[e]?.hide);
	return {
		entities: a.filter((e) => !i.has(e.id) && !o(e)).map(({ id: e }) => e),
		isMost: a.filter(({ areaId: e }) => !e).length > a.length / 2
	};
}
function th({ facts: e, isService: t }) {
	return t ? [] : e.filter(({ domain: e, category: t }) => !t && lh.includes(e));
}
var nh, rh, ih, ah, oh, sh, ch, lh, uh, dh, fh, ph, mh, hh, gh = e((() => {
	z(), nh = [
		"program",
		"cleans",
		"wears",
		"care"
	], rh = [
		"opens",
		"guards",
		"danger"
	], ih = ["guards", "danger"], ah = ["events", "tasks"], oh = 2, sh = 5, ch = "shopping_list", lh = [
		"light",
		"climate",
		"cover",
		"media_player",
		"fan",
		"lock",
		"vacuum"
	], uh = (e, t, n, r) => t.hide?.includes(n) ? [] : e.filter(({ isShown: e, ability: t }) => e && r.includes(t)), dh = (e, t = {}) => ({
		household: uh(e, t, "household", nh),
		security: uh(e, t, "security", rh)
	}), fh = (e) => [...new Set(e.map(({ thing: e }) => e))], ph = (e) => fh(e).length >= oh || e.some(({ ability: e }) => ih.includes(e)), mh = ({ rooms: e }) => new Set(e.flatMap(hh)), hh = (e) => [
		...e.lights,
		...Object.values(e.lightMembers).flat(),
		...e.climates,
		...e.covers,
		...e.media,
		...e.devices,
		...e.presence,
		...e.openings
	];
}));
// src/core/discovery/people.ts
function _h(e, { facts: t }) {
	let n = t.filter(wh).map(({ id: t }) => e.states[t]?.attributes ?? {}), r = n.filter(({ source_type: e }) => !eg.includes(String(e))), i = n.map(({ mac: e }) => e).filter((e) => typeof e == "string");
	return r.length > 1 || new Set(i).size > 1;
}
function vh(e, { things: t, withHidden: n }, r = {}) {
	let i = R(r.leave_out), a = t.flatMap(({ facts: e }) => e), o = new Map([...t, ...n].map((e) => [e.id, e])), s = [...o.values()].flatMap(({ facts: e }) => e), c = s.filter(Ch), l = c.length === 1, u = (t) => Sh(e.states[t]?.attributes.device_trackers), d = new Set(c.flatMap(({ id: e }) => u(e))), f = (t) => Sh(e.states[t]?.attributes.entity_id), p = (e, t = [e]) => f(e).filter((e) => !t.includes(e)).flatMap((e) => [e, ...p(e, [...t, e])]), m = a.filter((e) => Eh(e) && !i.has(e.id)).map(({ id: e }) => ({
		id: e,
		members: [...new Set(p(e))]
	})).filter(({ members: e }) => e.length > 0), h = a.filter(({ id: e, domain: t, deviceClass: n, platform: r, areaId: i }) => t === "binary_sensor" && n === "presence" && xh.includes(r) && i === void 0 && f(e).length === 0).map(({ id: e }) => e), g = (t) => {
		let n = u(t), r = n.map((t) => o.get(e.entities[t]?.device_id ?? t)).filter((t) => t !== void 0 && !_h(e, t)).flatMap((e) => e.facts).filter((e) => (wh(e) || Th(e)) && !d.has(e.id));
		return /* @__PURE__ */ new Set([
			t,
			...n,
			...r.map((e) => e.id)
		]);
	}, _ = a.filter(Ch).map(({ id: e }) => {
		let t = g(e), n = (e) => t.has(e) || f(e).length > 0, o = m.filter(({ members: e }) => e.every(n) && e.some((e) => t.has(e))), s = l ? h.filter((e) => !i.has(e)) : [], c = [...o, ...s.map((e) => ({
			id: e,
			members: []
		}))], u = r.presence?.[e];
		return {
			id: e,
			helpers: c,
			trackers: a.filter((e) => wh(e) && t.has(e.id) && !i.has(e.id)).map((e) => e.id).filter((e) => !c.some((t) => t.id === e)),
			...u !== void 0 && { chosen: u }
		};
	}), v = new Set(_.map(({ chosen: e }) => e)), ee = _.length > 0 ? h.filter((e) => !v.has(e)) : [];
	return {
		persons: _,
		asked: l ? [] : ee.filter((e) => !i.has(e)),
		dismissed: ee.filter((e) => i.has(e)),
		combined: new Set(s.filter(({ domain: e }) => yh.includes(e)).flatMap(({ id: e }) => f(e)))
	};
}
var yh, bh, xh, Sh, Ch, wh, Th, Eh, eg, tg, ng = e((() => {
	z(), yh = [
		"group",
		"binary_sensor",
		"device_tracker"
	], bh = [
		"presence",
		"occupancy",
		"connectivity"
	], xh = ["template", "bayesian"], Sh = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string") : [], Ch = ({ domain: e }) => e === "person", wh = ({ domain: e }) => e === "device_tracker", Th = ({ domain: e, deviceClass: t }) => e === "binary_sensor" && bh.includes(t), Eh = (e) => yh.includes(e.domain) && (e.domain !== "binary_sensor" || e.deviceClass === "" || Th(e)), eg = [
		"gps",
		"bluetooth",
		"bluetooth_le"
	], tg = ({ id: e, helpers: t, trackers: n }) => [
		...t.map((e) => e.id),
		e,
		...n
	];
}));
// src/core/features.ts
function K(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
function rg(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function ig(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * rg(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
var ag, og, q, sg, cg, lg, ug, dg, fg = e((() => {
	ag = {
		TARGET: 1,
		RANGE: 2,
		FAN: 8,
		PRESET: 16,
		SWING: 32,
		TURN_OFF: 128,
		TURN_ON: 256
	}, og = {
		OPEN: 1,
		CLOSE: 2,
		POSITION: 4,
		STOP: 8,
		TILT_POSITION: 128
	}, q = {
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
	}, sg = {
		PAUSE: 4,
		STOP: 8,
		RETURN: 16,
		SPEED: 32,
		LOCATE: 512,
		START: 8192,
		CLEAN_AREA: 16384
	}, cg = { UPDATE: 4 }, lg = {
		SPEED: 1,
		PRESET: 8,
		TURN_OFF: 16,
		TURN_ON: 32
	}, ug = {
		light: void 0,
		switch: void 0,
		input_boolean: void 0,
		humidifier: void 0,
		fan: lg,
		climate: ag,
		media_player: q
	}, dg = (e) => ![
		"off",
		"standby",
		"unknown",
		"unavailable"
	].includes(e.state);
}));
// src/core/discovery/rating.ts
function pg(e, t, n = {}) {
	let r = R(n.show), i = function(e, t) {
		let n = new Set(e.filter(({ ability: e, entities: n }) => yg.includes(e) && n.some((e) => t.has(e))).map(({ thing: e }) => e));
		return e.flatMap((e) => (e.ability === "wears" || yg.includes(e.ability)) && n.has(e.thing) ? [{
			entry: e,
			isLeftOut: !0
		}] : [!1, !0].map((n) => ({
			entry: wg(e, (e) => t.has(e) === n),
			isLeftOut: n
		})).filter(({ entry: { entities: e } }) => e.length > 0));
	}(e.filter(({ ability: e }) => e !== "person").flatMap(Cg), R(n.leave_out)).map(({ entry: e, isLeftOut: n }) => {
		let r = hg(e, t), i = mg(e, r);
		return {
			entry: e,
			isLeftOut: n,
			reasons: r,
			points: i,
			isEnough: !n && (e.ability === "danger" || i >= 2)
		};
	}), a = function(e) {
		let t = /* @__PURE__ */ new Map(), n = e.filter(({ ability: e }) => vg.includes(e)).map((e) => ({
			entry: e,
			fact: Tg(e)[0]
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
function mg({ ability: e }, t) {
	let n = _g.use[e];
	return n === void 0 ? 0 : t.reduce((e, t) => e + _g.reasons[t], n);
}
function hg(e, { realAreas: t }) {
	let { ability: n, thing: r } = e, i = Tg(e), a = {
		can_act: gg(e, i),
		in_room: i.some(({ areaId: e }) => e !== void 0 && t.has(e)),
		service: r.isService,
		mirror: n === "tasks" && !i.some(Eg),
		only_counts: n === "events" && i.some(({ platform: e }) => bg.includes(e)),
		device_schedule: n === "events" && !r.isService && r.facts.some(({ domain: e, category: t }) => !t && xg.includes(e))
	};
	return Object.keys(a).filter((e) => a[e]);
}
function gg({ ability: e, program: t, parts: n }, r) {
	switch (e) {
		case "program": return !!(t?.pause ?? t?.resume ?? t?.unload);
		case "cleans": return r.some(({ domain: e, features: t }) => e === "vacuum" && (t & (sg.START | sg.PAUSE)) !== 0);
		case "wears": return !!n?.some(({ reset: e }) => e);
		case "opens": return r.some(({ domain: e }) => e === "lock" || e === "cover");
		case "tasks": return r.some(Eg);
		default: return !1;
	}
}
var _g, vg, yg, bg, xg, Sg, Cg, wg, Tg, Eg, e_ = e((() => {
	z(), fg(), V(), _g = {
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
	}, vg = ["events", "tasks"], yg = ["program", "cleans"], bg = ["workday"], xg = [
		...iu,
		"switch",
		"valve"
	], Sg = 3, Cg = (e) => vg.includes(e.ability) ? e.entities.map((t) => ({
		...e,
		entities: [t]
	})) : [e], wg = (e, t) => ({
		...e,
		entities: e.entities.filter(t),
		...e.parts && { parts: e.parts.filter(({ sensor: e }) => t(e)) }
	}), Tg = ({ thing: e, entities: t }) => e.facts.filter(({ id: e }) => t.includes(e)), Eg = ({ features: e }) => (e & Sg) === Sg;
}));
// src/core/discovery/discovery.ts
function t_(e, t, n) {
	let r = o_.get(n);
	if (r) return r;
	let i = function(e, t, n) {
		let { topics: r } = t, i = bl(e, r), a = bm(e, [...t.hide ?? [], ...i]), { found: o, doubts: s } = yf(a, r), c = R(r?.leave_out), l = s.filter(({ entity: e }) => c.has(e)).map(({ thing: e, entity: t, question: n }) => ({
			ability: a_[n],
			thing: e,
			entities: [t],
			asked: n
		})), u = R(r?.switchable), d = [...pg(o, a, r), ...pg(l, a, r)], f = function(e, t, n) {
			let { things: r, withHidden: i } = e, a = [...t, ...yf({
				...e,
				things: i
			}, n).found].filter(({ program: e }) => e).map((e) => ({
				id: e.thing.id,
				areas: [e.thing.areaId, l_(e) ?? e.thing.areaId]
			}));
			if (a.length === 0) return [];
			let o = new Set(a.map(({ id: e }) => e)), s = new Set(a.flatMap((e) => e.areas)), c = new Map(r.map((e) => [e.id, e])), l = new Map(i.map((e) => [e.id, e]));
			return [...r.map((e) => l.get(e.id) ?? e), ...i.filter(({ id: e }) => !c.has(e))].flatMap(({ id: e, facts: t }) => {
				if (!t.some(p_)) return [];
				let n = o.has(e);
				return !n && c.get(e)?.facts.some(f_) ? [] : t.filter(({ domain: e, category: t }) => e === "switch" && !t).filter(({ areaId: e }) => n || e === void 0 || s.has(void 0) || s.has(e)).map((e) => e.id);
			});
		}(a, d, r), p = f.filter((e) => !u.has(e)), m = new Set(a.things.flatMap(({ facts: e }) => e.map(({ id: e }) => e))), h = [...f, ...i_(e, a, p)].filter((e) => m.has(e)), g = vh(e, a, r), { household: _, security: v } = dh(d), ee = /* @__PURE__ */ new Set([
			...mh(n),
			...[..._, ...v].flatMap(({ entities: e }) => e),
			...n.weather ? [n.weather] : []
		]), te = (
		// src/core/discovery/fields.ts
		function(e) {
			let { inventory: t, shown: n, topics: r } = e, i = yp(e), { readings: a, chosen: o, faults: s, weather: c, switching: l, changingAir: u, privateThings: d } = i, f = (e) => ({
				realAreas: t.realAreas,
				weather: c,
				changingAir: u,
				measuresEnergy: function(e, t) {
					let n = mm("energy", e);
					return n.some(({ meaning: e, thing: n }) => e === "grid" && !t.has(n)) || new Set(n.map(({ thing: e }) => e).filter(({ isDevice: e }) => e)).size >= 3;
				}(e, l)
			}), p = ({ fact: e }) => !n.has(e.id), m = function(e, t) {
				let n = /* @__PURE__ */ new Map(), { personal: r, shared: i } = function(e) {
					let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
					for (let r of e) {
						let { fact: e, thing: i } = r, a = xp(e.platform), o = im.includes(a ?? r.field), s = o ? i.id : dm(e, i), c = o && !a ? t : n, l = c.get(s);
						l ? l.readings.push(r) : c.set(s, {
							id: s,
							known: a,
							readings: [r]
						});
					}
					return {
						personal: [...t.values()],
						shared: [...n.values()]
					};
				}(e);
				for (let e of r) for (let r of im) Cp(r, e, t) && em(n, r, {
					group: e,
					readings: mm(r, e.readings)
				});
				for (let e of i) {
					let r = e.known ?? Sp(e, t);
					r && em(n, r, {
						group: e,
						readings: e.known ? e.readings : mm(r, e.readings)
					});
				}
				return n;
			}(a.filter(({ isDecided: e }) => !e), f(a));
			for (let e of o) e.choice !== "leave_out" && em(m, e.choice, {
				group: {
					id: e.id,
					known: e.choice,
					readings: e.readings
				},
				readings: e.readings,
				chosen: e
			});
			let h = f(a.filter(p)), g = ({ id: e, readings: t, faults: n }) => ({
				...Ep(e, t, n, d),
				isByHand: !0
			}), _ = er.filter((e) => m.has(e)).map((e) => {
				let t = m.get(e), n = t.filter((e) => e.chosen), i = r?.fields?.[e] === "leave_out" && n.length > 0 ? n : t, a = i.map((t) => t.chosen ? g(t.chosen) : {
					...Ep(t.group.id, t.readings, Tp(t.readings, s), d),
					...e === "activity" && { isPrivate: !1 }
				});
				return {
					name: e,
					status: function(e, t, n) {
						return t === "leave_out" && !n ? "left_out" : t ? "accepted" : sm(e) ? "clear" : n ? "accepted" : "open";
					}(e, r?.fields?.[e], n.length > 0),
					isPrivate: e === "health",
					isNew: i.some(({ group: t }) => Cp(e, {
						...t,
						readings: t.readings.filter(p)
					}, h)),
					sources: a
				};
			}), v = o.filter(({ choice: e }) => e === "leave_out").map(g);
			return {
				fields: _,
				candidates: function(e, t, n) {
					let { readings: r, everyday: i, faults: a, privateThings: o } = t, s = new Set([...n].filter(([e]) => e !== "energy").flatMap(([, e]) => e.flatMap((e) => e.readings)).map(({ thing: e }) => e)), c = new Set(mm("energy", r).map(({ thing: e }) => e)), l = new Map([...i].filter(([e, t]) => !s.has(e) && _m(t, c.has(e)))), u = vp(l, e, t, n), d = /* @__PURE__ */ new Map();
					for (let [e, t] of l) {
						let { platform: n } = t[0].fact, r = u.has(n) ? n : e.id;
						for (let e of t) em(d, r, e);
					}
					return [...d].map(([e, t]) => Ep(e, t, Tp(t, a), o)).sort((e, t) => t.values.length - e.values.length);
				}(e, i, m),
				leftOut: v,
				privateThings: d
			};
		})({
			inventory: a,
			found: o,
			doubts: s,
			shown: ee,
			topics: r
		});
		return {
			layout: function(e, t) {
				let { inventory: n, home: r, screens: i, topics: a = {}, rooms: o } = t, { household: s, security: c } = dh(e, a), l = function(e, t, n) {
					let r = ph(e), i = ph(t);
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
						return wm(e) > wm(t) ? n.reverse() : n;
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
					let a = fh([...e, ...t]);
					return a.length === 0 || a.length === 1 && Tm(a[0], n) ? [] : [{
						topic: "home",
						household: e,
						security: t
					}];
				}(s, c, r), u = (t) => uh(e, a, "today", [t]);
				return {
					today: function(e, t, n) {
						let r = R(n.show);
						if (e.length === 0 && !t.some(({ thing: e, entities: t }) => e.facts.some(({ id: e, platform: n }) => t.includes(e) && (n !== ch || r.has(e))))) return;
						let i = (e) => e.flatMap(({ entities: e }) => e);
						return {
							calendars: i(e),
							lists: i(t)
						};
					}(u("events"), u("tasks"), a),
					tiles: l,
					people: Em(n, a),
					unassigned: eh(n, r, i, o)
				};
			}(d, {
				inventory: a,
				home: n,
				screens: yl(e),
				topics: r,
				rooms: t.rooms
			}),
			items: dh(d, r),
			building: v,
			rated: d,
			doubts: s.filter(({ entity: e }) => !c.has(e)),
			fields: te,
			shown: ee,
			rest: r_(a, o, s, g, te),
			sockets: new Set(h.filter((e) => !u.has(e))),
			switchable: h.filter((e) => u.has(e)),
			people: o.filter(({ ability: e }) => e === "person").flatMap(({ entities: e }) => e),
			presence: g,
			browsers: function(e, t, n) {
				let r = /* @__PURE__ */ new Map();
				for (let i of t) {
					let t = e.entities[i];
					if (t.hidden || n.has(i) || !e.states[i]) continue;
					let a = t.device_id ?? i, o = r.get(a), s = U(i) === "media_player" && U(o ?? "") !== "media_player";
					(o === void 0 || s) && r.set(a, i);
				}
				return [...r.values()];
			}(e, i, R(t.hide))
		};
	}(e, t, n);
	return o_.set(n, i), i;
}
function n_({ layout: e, items: t }, n) {
	let r = e.tiles.find((e) => e.topic === n);
	if (r) return r;
	let i = n === "security" ? [] : t.household, a = n === "household" ? [] : t.security;
	return i.length + a.length > 0 ? {
		topic: n,
		household: i,
		security: a
	} : void 0;
}
function r_({ things: e }, t, n, { persons: r, asked: i, dismissed: a }, { fields: o }) {
	let s = /* @__PURE__ */ new Set([
		...t.flatMap(({ entities: e }) => e),
		...n.map(({ entity: e }) => e),
		...r.flatMap(tg),
		...i,
		...a,
		...o.flatMap(({ sources: e }) => e.flatMap(um))
	]), c = /* @__PURE__ */ new Map();
	for (let t of e) for (let { id: e, platform: n } of t.facts) {
		if (s.has(e)) continue;
		let r = c.get(n) ?? /* @__PURE__ */ new Map();
		c.set(n, r.set(t, (r.get(t) ?? 0) + 1));
	}
	return [...c].map(([e, t]) => ({
		platform: e,
		count: [...t.values()].reduce((e, t) => e + t, 0),
		things: [...t].map(([e, t]) => ({
			thing: e,
			count: t
		}))
	})).sort((e, t) => t.count - e.count);
}
function i_(e, { things: t }, n) {
	if (n.length === 0) return [];
	let r = new Set(n), i = (t, n = /* @__PURE__ */ new Set()) => {
		let a = e.states[t]?.attributes.entity_id;
		if (!Array.isArray(a) || n.has(t)) return !1;
		let o = /* @__PURE__ */ new Set([...n, t]);
		return a.some((e) => r.has(e) || i(String(e), o));
	};
	return t.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "switch" && !r.has(e) && i(e)).map(({ id: e }) => e);
}
var a_, o_, s_, c_, l_, u_, d_, f_, p_, J = e((() => {
	z(), V(), W(), _p(), ym(), Sm(), gh(), ng(), e_(), a_ = {
		left_or_used: "wears",
		part_of_building: "opens",
		is_program: "program"
	}, o_ = /* @__PURE__ */ new WeakMap(), s_ = ({ rated: e }) => e.filter(({ isShown: e, program: t }) => e && t), c_ = (e, t) => s_(e).find(({ program: e }) => e?.state === t), l_ = ({ program: e, thing: t }) => t.facts.find(({ id: t }) => t === e?.state)?.areaId, u_ = ({ rated: e }, t) => e.flatMap((e) => e.isShown && e.thing === t ? e.parts ?? [] : []), d_ = [
		"climate",
		"media_player",
		"vacuum",
		"lawn_mower",
		"humidifier",
		"camera"
	], f_ = ({ domain: e, category: t }) => !t && d_.includes(e), p_ = ({ domain: e, deviceClass: t }) => e === "sensor" && t === "power";
})), 
// src/core/every-minute.ts
m_, Y, h_ = e((() => {
	m_ = 6e4, Y = class {
		constructor(e) {
			this.host = e, e.addController(this);
		}
		hostConnected() {
			this.timer = setInterval(() => this.host.requestUpdate(), m_);
		}
		hostDisconnected() {
			clearInterval(this.timer);
		}
	};
}));
// src/core/topics/machine.ts
function g_(e, t, n) {
	let r = e1(t), i = y_(e, r), a = e.states[r.state]?.attributes.icon;
	return {
		entity: r.state,
		name: Sd(e, r.state),
		icon: typeof a == "string" ? a : S_,
		state: i,
		...function(e, t, n, r) {
			if (n === "unreachable") return {
				figure: w(e, "device_not_reachable"),
				detail: ""
			};
			let i = w(e, `program_${n}`);
			if (n === "off") return {
				figure: i,
				detail: ""
			};
			let a = x_(e, t.program);
			if (n === "finished" || n === "stopped") return {
				figure: i,
				detail: a ?? "",
				program: a
			};
			let [o, s] = b_(e, t, n, r), c = o ?? s, l = {
				running: c,
				waiting: s,
				paused: void 0
			}[n], u = l && yu(e, l), d = n === "waiting" ? void 0 : x_(e, t.phase), f = (c && function(e, t, n) {
				let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / C_));
				if (r < 60) return w(e, "minutes_left", { value: r });
				let i = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
				return w(e, "hours_left", { value: i });
			}(e, c, r)) ?? d ?? i;
			return {
				figure: f,
				detail: [
					n === "running" || f === i ? void 0 : i,
					a,
					u && w(e, "done_at", { time: u })
				].filter((e) => e !== void 0).join(" · "),
				progress: function(e, t) {
					let n = fu(e, t);
					return n === void 0 ? void 0 : Math.min(100, Math.max(0, n));
				}(e, t.progress),
				program: a,
				phase: d,
				doneAt: u
			};
		}(e, r, i, n)
	};
}
function __(e, t) {
	let { maintenance: n } = e1(t), r = n ? e.states[n] : void 0;
	if (r?.state !== "on") return;
	let i = r.attributes.due_tasks;
	return Array.isArray(i) ? i.map((e) => Object(e).name).filter((e) => typeof e == "string") : [];
}
function v_(e, t, n) {
	let r = e1(t);
	if (!["finished", "stopped"].includes(y_(e, r))) return !1;
	let { state: i, last_changed: a } = e.states[r.state];
	return i === T_ || !a || n.getTime() - Date.parse(a) < w_;
}
function y_(e, { state: t }) {
	let n = H(e, t);
	return n === void 0 ? "unreachable" : bn(n) ?? "off";
}
function b_(e, { state: t, remaining: n, end: r }, i, a) {
	let o = n && e.states[n]?.attributes.unit_of_measurement, s = (fu(e, n) ?? NaN) * (Su[String(o)] ?? NaN), c = [n, t].map((t) => Date.parse(t && e.states[t]?.last_changed || "")), l = i === "running" && Math.max(...c) || a.getTime();
	return [Math.min(l, a.getTime()) + s, Date.parse(r && H(e, r) || "")].map((e) => e > a.getTime() ? new Date(e) : void 0);
}
function x_(e, t) {
	let n = t && H(e, t);
	if (t && n && !E_.includes(n)) return [
		"off",
		"finished",
		"stopped"
	].includes(bn(n) ?? "") ? void 0 : _u(e, e.states[t]);
}
var S_, C_, w_, T_, E_, e1, t1, n1, r1 = e((() => {
	wn(), T(), W(), S_ = "mdi:progress-clock", C_ = 6e4, w_ = 720 * C_, T_ = "clean", E_ = [
		"none",
		"no_program",
		"not_running"
	], e1 = ({ program: e, entities: t }) => e ?? { state: t[0] ?? "" }, t1 = (e, t) => [
		"running",
		"paused",
		"waiting"
	].includes(y_(e, e1(t))), n1 = (e, t, n) => t1(e, t) || v_(e, t, n);
}));
function* i1(e) {
	let t = e;
	for (; t;) t instanceof Element ? (yield t, t = t.assignedSlot ?? t.parentNode) : t = t instanceof ShadowRoot ? t.host : null;
}
var a1, o1, s1, c1, l1 = e((() => {
	a1 = /* @__PURE__ */ new Set(), o1 = /* @__PURE__ */ new Set(), s1 = () => [...a1][0], c1 = class {
		constructor(e) {
			this.host = e, this.isBelow = !1, this.check = () => {
				let e = s1();
				e !== this.observed && (this.observed && this.observer?.unobserve(this.observed), e && this.observer?.observe(e), this.observed = e);
				let t = e !== void 0 && function(e, t) {
					let n = e.getBoundingClientRect();
					if (n.width === 0) return !1;
					let r = [...i1(t)].find((e) => e.getBoundingClientRect().width > 0);
					if (!r) return !1;
					let i = r.getBoundingClientRect();
					return [...i1(e)].includes(r) ? n.width >= i.width - 80 : Math.min(n.right, i.right) - Math.max(n.left, i.left) > 0 && i.top > n.top;
				}(this.host, e);
				t !== this.isBelow && (this.isBelow = t, this.host.requestUpdate());
			}, e.addController(this);
		}
		hostConnected() {
			this.observer = new ResizeObserver(this.check), this.observer.observe(this.host), o1.add(this.check), this.stopListening = () => o1.delete(this.check), this.check();
		}
		hostDisconnected() {
			this.stopListening?.(), this.observer?.disconnect(), this.observed = void 0;
		}
	};
}));
// src/core/saved-dashboard.ts
function u1() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function d1(e) {
	if (typeof e == "object" && e) {
		if ("dashboard" in e && g1(e.dashboard)) return e.dashboard;
		for (let t of Object.values(e)) {
			let e = d1(t);
			if (e) return e;
		}
	}
}
function f1(e) {
	if (g1(e.strategy)) return {
		config: e.strategy,
		source: "strategy"
	};
	if (e.strategy) return;
	let t = e[h1];
	if (I(t)) return {
		config: {
			...t,
			type: m1
		},
		source: "block"
	};
	let n = d1(e.views);
	return n && {
		config: n,
		source: "card"
	};
}
function p1(e, t, { config: n, source: r }, i) {
	if (r === "strategy") return {
		...t,
		strategy: i
	};
	let a = function(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		t.title !== n.title && r.set(sa, { title: _1(n) });
		let { rooms: i } = Cl(e, n);
		for (let a of Object.keys({
			...t.rooms,
			...n.rooms
		})) {
			let [o, s] = [t.rooms?.[a], n.rooms?.[a]];
			if (o?.name === s?.name && o?.icon === s?.icon) continue;
			let c = i.find((e) => e.id === a), l = c?.name ?? s?.name ?? e.areas[a]?.name, u = c?.icon ?? s?.icon;
			r.set(ca(a), {
				...l && { title: l },
				...u && { icon: u }
			});
		}
		return r;
	}(e, n, i), o = Array.isArray(t.views) ? t.views.map((e) => I(e) ? {
		...e,
		...a.get(String(e.path))
	} : e) : t.views;
	return {
		...t,
		...a.get(sa),
		[h1]: i,
		views: o
	};
}
var m1, h1, g1, _1, v1, y1, b1 = e((() => {
	z(), V(), D(), m1 = "custom:full-house", h1 = "full_house", g1 = (e) => I(e) && e.type === "custom:full-house", _1 = (e) => e.title ?? "", v1 = /* @__PURE__ */ new WeakSet(), y1 = (e) => v1.has(e);
}));
// src/core/answer.ts
async function x1(e, t) {
	let n, r = new Promise((e, r) => {
		n = setTimeout(() => r(t()), S1);
	});
	try {
		return await Promise.race([e, r]);
	} finally {
		clearTimeout(n);
	}
}
var S1, C1 = e((() => {
	S1 = 15e3;
}));
// src/core/shown-dashboard.ts
function w1(e) {
	return s0.add(e), () => s0.delete(e);
}
function T1(e) {
	if (typeof e != "object" || !e) return [];
	let t = Object.entries(e).flatMap(([e, t]) => e === "dashboard" ? [] : T1(t));
	return "type" in e ? [e, ...t] : t;
}
function E1(e, { type: t, room: n, hide_chips: r }, i) {
	if (t !== "custom:fh-header-card" || n) return !1;
	let a = Array.isArray(r) ? r : [];
	return (e !== "security" || i || !a.includes("problems")) && !u0[e].some((e) => a.includes(e));
}
function e0(e) {
	let t = f1(e);
	if (t?.source === "strategy") return {
		...t,
		canSavePopups: !0,
		hasPage: () => !0,
		hasRoomPage: () => !0
	};
	let n = Array.isArray(e.views) ? e.views : [], r = (e) => n.some((t) => I(t) && t.path === e), i = T1(n), a = i.some(({ type: e }) => e === "custom:fh-hints-card");
	return {
		...t,
		canSavePopups: t !== void 0,
		hasPage: r,
		hasRoomPage: (e) => r(ca(e)),
		bars: new Map(n.flatMap((e) => {
			let t = function(e) {
				let t = T1(e).find(({ type: e }) => e === "custom:fh-navigation-card");
				return t && (Array.isArray(t.pages) ? t.pages.filter(d0) : []);
			}(e);
			return I(e) && t ? [[String(e.path), t]] : [];
		})),
		byHand: {
			topicTiles: new Set(i.filter(({ type: e }) => e === "custom:fh-topic-card").map(({ topic: e }) => e)),
			topicPages: new Set(l0.filter(([e]) => i.some(({ type: t }) => t === e)).map(([, e]) => e)),
			hasRobots: i.some(({ type: e, robots: t, entities: n }) => e === "custom:fh-devices-card" && t === !0 && !n),
			machines: new Set(i.filter(({ type: e }) => e === "custom:fh-appliance-card").map(({ entity: e }) => e)),
			headerTopics: new Set(["security", "household"].filter((e) => i.some((t) => E1(e, t, a)))),
			hasHints: a,
			hasToday: i.some(({ type: e }) => f0.includes(e))
		}
	};
}
function t0(e, t) {
	return typeof t == "object" ? t.source === "block" ? t.config : e ?? t.config : e;
}
function n0(e, t) {
	o0.set(e, {
		answer: e0(t),
		isAsking: !1,
		isStale: !1,
		retryAt: 0
	}), s0.forEach((e) => e());
}
async function r0(e, t, n) {
	n.isAsking = !0, n.isStale = !1;
	try {
		n.answer = e0(await x1(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), () => /* @__PURE__ */ Error("no answer")));
	} catch (e) {
		console.warn("Full House: the dashboard could not be read", e), n.answer === "pending" && (n.answer = "unknown"), n.isStale = !0, n.retryAt = Date.now() + a0;
	}
	n.isAsking = !1, o0.get(t) === n && s0.forEach((e) => e());
}
function i0(e, t = u1()) {
	let n = o0.get(t);
	return e.callWS ? (n || (n = {
		answer: "pending",
		isAsking: !1,
		isStale: !0,
		retryAt: 0
	}, o0.set(t, n)), function(e) {
		let { connection: t } = e;
		t && !c0.has(t) && (c0.add(t), t.subscribeEvents(({ data: e }) => {
			let t = o0.get(e.url_path === "lovelace" ? null : e.url_path);
			t && (t.isStale = !0, t.retryAt = 0);
		}, "lovelace_updated").catch((e) => console.warn("Full House: no dashboard events", e)));
	}(e), !n.isAsking && n.isStale && Date.now() >= n.retryAt && r0(e, t, n), n.answer) : n?.answer ?? "unknown";
}
var a0, o0, s0, c0, l0, u0, d0, f0, p0 = e((() => {
	C1(), z(), D(), b1(), a0 = 3e4, o0 = /* @__PURE__ */ new Map(), s0 = /* @__PURE__ */ new Set(), c0 = /* @__PURE__ */ new WeakSet(), l0 = [["custom:fh-security-card", "security"], ["custom:fh-household-card", "household"]], u0 = {
		household: ["device"],
		security: ["device", "openings"]
	}, d0 = (e) => I(e) && typeof e.path == "string" && typeof e.title == "string", f0 = ["custom:fh-today-card", "custom:fh-today-page-card"];
}));
// src/popup/controller.ts
function m0() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
var h0, g0 = e((() => {})), 
// src/popup/editor/editor-styles.ts
_0, v0, y0, b0 = e((() => {
	_0 = l`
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
`, v0 = l`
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
`, y0 = l`
  .footer {
    position: sticky;
    bottom: 0;
    z-index: 1;
    margin: 0 -16px;
    padding: 12px 16px calc(20px + var(--popup-inset-below, 0px));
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
`;
}));
// src/popup/editor/ha-elements.ts
function x0() {
	return T0 ??= S0().then((e) => (e.cardEditor || (T0 = void 0), e));
}
async function S0() {
	try {
		await Promise.race([C0(), E0()]);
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
async function C0() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var w0, T0, E0, ev = e((() => {
	w0 = 5e3, E0 = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), w0));
})), tv, nv, rv, iv, av, ov, sv = e((() => {
	z(), tv = /* @__PURE__ */ new Set(/* @__PURE__ */ "areas.buttons.color.entities.entity.exclude.full_name.heading.hide_buttons.hide_chips.hide_control.hide_date.hide_subtitle.hide_value.icon.name.robots.room.subtitle.subtitle_attribute.subtitle_entity.tap_action.title.value_attribute.value_entity.wide".split(".")), nv = /* @__PURE__ */ new Set([
		"entity",
		"name",
		"icon",
		"tap_action"
	]), rv = ["buttons", "entities"], iv = (e) => e == null || e === !1 || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0, av = (e, t) => Object.fromEntries(Object.entries(e).filter(([e, n]) => !t.has(e) || !iv(n))), ov = (e) => e.map((e) => I(e) ? av(e, nv) : e).filter((e) => !iv(I(e) ? e.entity : e));
})), 
// src/cards/editor/card-editor.ts
cv = /* @__PURE__ */ t({
	CardEditor: () => uv,
	cardEditor: () => lv
});
function lv(e) {
	let t = document.createElement("fh-card-editor");
	return t.description = e, t;
}
var uv, dv = e((() => {
	S(), z(), T(), p0(), F(), b0(), ev(), $(), sv(), uv = class extends x {
		constructor(...e) {
			super(...e), this.known = "";
		}
		static {
			this.properties = {
				hass: { attribute: !1 },
				description: { attribute: !1 },
				draft: { state: !0 },
				hasForm: { state: !0 }
			};
		}
		static {
			this.styles = [_0, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;
      }
    `];
		}
		setConfig(e) {
			let t = JSON.stringify(e);
			t !== this.known && (this.known = t, this.draft = e);
		}
		connectedCallback() {
			super.connectedCallback(), this.stopListening = w1(() => this.requestUpdate()), x0().then(({ form: e }) => this.hasForm = e);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.();
		}
		render() {
			let { hass: e, draft: t, description: n } = this;
			if (!e || !t || !n) return b;
			if (n.note) return y`<p class="note">${w(e, n.note)}</p>`;
			if (this.hasForm === void 0) return y`<p class="note">${w(e, "loading")}</p>`;
			if (!this.hasForm) return y`<p class="note">${w(e, "no_form")}</p>`;
			let r = this.home(e, t), i = this.dashboard(e, t), a = N(i), o = n.toForm?.(e, t, r, a) ?? t, s = n.actions?.(e, t, r) ?? [];
			return y`${this.form(e, n, n.fields(e, t, r, i), o)}
    ${s.map(({ label: t, icon: n, change: r }) => y`<button @click=${() => this.change(r)}>
          <ha-icon .icon=${n}></ha-icon>${w(e, t)}
        </button>`)}`;
		}
		dashboard(e, { dashboard: t }) {
			return t0(I(t) ? t : void 0, i0(e)) ?? T7;
		}
		home(e, t) {
			return C7(e, this.dashboard(e, t));
		}
		form(e, t, n, r) {
			let i = (t, r) => {
				let i = n.find((e) => e.name === t)?.[r];
				return i && w(e, i);
			};
			return y`<ha-form
      .hass=${e}
      .data=${r}
      .schema=${n.map(({ name: e, selector: t, required: n, context: r }) => ({
				name: e,
				selector: t,
				required: n,
				context: r
			}))}
      .computeLabel=${({ name: e }) => i(e, "label") ?? e}
      .computeHelper=${({ name: e }) => i(e, "helper")}
      @value-changed=${(i) => {
				i.stopPropagation();
				let { value: a } = i.detail, o = n.map(({ name: e }) => e).filter((e) => JSON.stringify(a[e]) !== JSON.stringify(r[e])).map((e) => [e, a[e]]);
				if (o.length === 0) return;
				let s = Object.fromEntries(o);
				this.change(t.fromForm?.(e, s, this.draft) ?? s);
			}}
    ></ha-form>`;
		}
		change(e) {
			let { hass: t, description: n } = this;
			if (!t || !n) return;
			let r = {
				...this.draft,
				...e
			};
			this.draft = r;
			let i = (
			// src/cards/editor/clean.ts
			function(e) {
				let t = rv.filter((t) => Array.isArray(e[t])).map((t) => [t, ov(e[t])]);
				return av({
					...e,
					...Object.fromEntries(t)
				}, tv);
			})(r), [a, o] = [this.home(t, r), this.dashboard(t, r)];
			for (let { name: e, required: s } of n.fields(t, r, a, o)) s && Array.isArray(r[e]) && (i[e] ??= []);
			let s = JSON.stringify(i);
			s !== this.known && (this.known = s, this.dispatchEvent(new CustomEvent("config-changed", {
				detail: { config: i },
				bubbles: !0,
				composed: !0
			})));
		}
	};
}));
function fv(e, t, n, r) {
	if (ec(t)) return;
	if (e && U(e.entity_id) === "lock" && vv.has(e.state)) return us;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = mu(e);
	return (i === "light" ? (
	// src/core/accent.ts
	function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	})(e) : void 0) ?? ls[i][n];
}
function pv(e, t) {
	return [gv.lamplight, gv[ec(e) ? "lamplight" : e]].map((e) => e[t]);
}
function mv(e, t) {
	if (e === "theme") return "";
	let n = e === "sky" && t === "dark" ? [gv.lamplight.dark, _v] : pv(e, t);
	return `--fh-warning-text: ${M(bv(n, O(us), ma))};`;
}
function hv(e, t, n) {
	let r = e === void 0 ? void 0 : O(e);
	if (!r || ec(t)) return "";
	let i = (e) => bv(pv(t, n), r, e), a = i(3), o = {
		accent: a,
		"accent-text": i(ma),
		"on-accent": ga(a),
		fill: a,
		"switch-on": a,
		"switch-knob": n === "light" ? j : pa,
		"icon-on": a
	};
	return Object.entries(o).map(([e, t]) => `--fh-${e}: ${M(t)};`).join(" ");
}
var gv, _v, vv, yv, bv, xv = e((() => {
	_a(), W(), F(), gv = {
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
	}, _v = "#2f5869", vv = /* @__PURE__ */ new Set([
		"unlocked",
		"open",
		"opening",
		"jammed"
	]), yv = ({ state: e }, t, ...n) => e === "stopped" ? us : fv(t, ...n), bv = (e, t, n) => e.reduce((e, t) => ua(e, O(t), n), t);
}));
// src/core/dark-mode.ts
function Sv({ themes: e }) {
	if (typeof e?.darkMode != "boolean") return !1;
	let t = e.themes?.[e.theme ?? ""];
	return !t || !!(t.modes?.light && t.modes.dark);
}
var Cv = e((() => {
	F();
})), 
// src/core/ha-theme.ts
wv, Tv, Ev, ey, ty = e((() => {
	wv = {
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
	}, Tv = {
		accent: "var(--fh-accent-foreign)",
		caution: "var(--fh-caution)",
		warning: "var(--fh-warning)"
	}, Ev = {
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
		...Object.fromEntries(Object.entries(wv).map(([e, t]) => [`--${e}`, Tv[t]]))
	}, ey = Object.entries(Ev).map(([e, t]) => `${e}: ${t};`).join(" ");
}));
// src/core/page.ts
function ny(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function ry(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = oy.get(e) ?? /* @__PURE__ */ new Map();
	oy.set(e, r);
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
function iy(e, t = !0) {
	let n = ny(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [ry(n, ay)];
	return t && i.push(ry(r ?? void 0, sy)), () => i.forEach((e) => e());
}
var ay, oy, sy, cy, ly, uy = e((() => {
	ty(), ay = {
		"--app-header-background-color": "var(--fh-header)",
		"--app-header-text-color": "var(--fh-text)",
		"--app-header-border-bottom": "none",
		"font-family": "var(--fh-font)",
		"--ha-section-grid-column-gap": "var(--fh-gap)",
		"--ha-section-grid-row-gap": "var(--fh-gap)"
	}, oy = /* @__PURE__ */ new WeakMap(), sy = {
		position: "fixed",
		top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
		width: "auto",
		height: "auto",
		bottom: "0",
		left: "var(--ha-sidebar-width, 0px)",
		right: "0"
	}, cy = (e) => ry(ny(e, "hui-view-container"), Ev), ly = (e, t) => ry(ny(e, "hui-view-container"), { "padding-bottom": t });
}));
// src/core/topics/presence.ts
function dy(e, t) {
	if (t && t !== "unknown" && t !== "unavailable") return ["person", "device_tracker"].includes(U(e)) ? t === "home" : t === "home" || t === "on" ? !0 : t === "not_home" || t === "off" ? !1 : void 0;
}
function fy(e, t) {
	let n = e.states[t];
	if (!n) return !1;
	let { device_trackers: r } = n.attributes, i = U(t) === "person" && Array.isArray(r) ? r : [];
	return yy(n) || i.some((n) => n !== t && fy(e, n));
}
function py(e, t, n) {
	let r = e.states[t];
	if (!r || dy(t, H(e, t)) === void 0) return "unknown";
	let { source: i } = r.attributes, a = n.getTime() - Date.parse(r.last_updated ?? "");
	return yy(r) && a > vy ? "stale" : U(t) === "person" && typeof i == "string" && i !== t && e.states[i] ? py(e, i, n) : void 0;
}
function my({ changes: e, days: t = 0 }) {
	return e === void 0 ? "no_history" : e > 35 ? "jumpy" : t < 2 ? "no_history" : void 0;
}
function hy(e, t, { combined: n }, r, i) {
	let a = (a) => {
		let o = r(a) ?? {}, s = a === t.chosen;
		return {
			id: a,
			isHome: dy(a, H(e, a)),
			problem: py(e, a, i) ?? (s ? void 0 : my(o)),
			changes: o.changes,
			isUsed: n.has(a) || (o.automations ?? 0) > 0
		};
	}, o = (e, n, r = !1) => ({
		person: t,
		is: n ? n.isHome ? "home" : "away" : "unsure",
		source: n,
		read: e,
		isDisputed: r
	});
	if (t.chosen !== void 0) {
		let e = a(t.chosen);
		return o([e], by([e])[0]);
	}
	if (tg(t).some((e) => r(e) === void 0)) return {
		person: t,
		is: "checking",
		read: []
	};
	let s = t.helpers.map(({ id: e }) => a(e)), c = new Set(by(s).map(({ id: e }) => e)), l = new Set(t.helpers.filter(({ id: e }) => c.has(e)).flatMap(({ members: e }) => e)), u = by(s).filter(({ id: e }) => !l.has(e));
	if (u.length > 0) {
		let e = xy(u) ?? xy(u.filter(({ isUsed: e }) => e));
		return o(s, e, !e);
	}
	let d = [t.id, ...t.trackers].map(a), f = xy(by(d));
	return o([...s, ...d], f, !f && by(d).length > 0);
}
function gy(e, { person: { id: t }, is: n, source: r, read: i }) {
	if (n === "checking") return "–";
	if (!r) return w(e, "not_sure");
	let a = by(i).find((e) => e.id === t);
	return a && a.isHome === r.isHome ? _u(e, e.states[t]) : aa(w(e, n === "home" ? "at_home" : "away"));
}
var _y, vy, yy, by, xy, Sy, Cy, wy, Ty, Ey = e((() => {
	ng(), T(), W(), vy = _y = 864e5, yy = ({ attributes: { source_type: e, entity_id: t } }) => e === "gps" && !Array.isArray(t), by = (e) => e.filter(({ problem: e }) => !e), xy = (e) => e.every(({ isHome: t }) => t === e[0]?.isHome) ? e.find(({ isUsed: e }) => e) ?? e[0] : void 0, Sy = (e, { presence: t, layout: n }, r, i = /* @__PURE__ */ new Date()) => Cy({
		presence: t,
		layout: n
	}).map((n) => hy(e, n, t, r, i)), Cy = ({ presence: e, layout: t }) => e.persons.filter(({ id: e }) => t.people.includes(e)), wy = (e) => [...new Set(e.filter(({ chosen: e }) => e === void 0).flatMap(tg))], Ty = (e) => e.flatMap((e) => [...tg(e), ...e.chosen ? [e.chosen] : []]);
}));
function e2(e, t, n) {
	let r = n.filter(({ isShown: e }) => e), i = (e) => r.filter((t) => t.ability === e).map(({ thing: e, entities: t }) => ({
		thing: e,
		facts: e.facts.filter(({ id: e }) => t.includes(e))
	})), a = vl(e, t);
	return {
		openings: i("opens").flatMap(({ thing: t, facts: n }) => function(e) {
			let t = e.filter(({ domain: e }) => e !== "binary_sensor"), n = e.filter(({ domain: e }) => e === "binary_sensor");
			return t.length === 1 && n.length === 1 ? [[t[0], n[0]]] : e.map((e) => [e]);
		}(n).map(([n, r]) => function(e, t, n, r) {
			let i = H(e, n.id), a = r && H(e, r.id), o = n.domain === "lock", s = n.deviceClass === "window", c = i !== void 0 && !f2(n.domain, i), l = a === "on", u = r !== void 0 && a === void 0, d = c || l, f = i === void 0 || u, p = [
				...l && (o || !c) ? [w(e, s ? "window_open" : "door_open")] : [],
				...c ? [_u(e, e.states[n.id])] : [],
				...i === void 0 ? [w(e, o ? "door_lock_silent" : "door_opener_silent")] : [],
				...u ? [w(e, "door_contact_silent")] : []
			], m = f ? p2(e) : _u(e, e.states[n.id]), h = o ? l ? "mdi:door-open" : u2[i ?? ""] ?? "mdi:lock-open-variant-outline" : rd(n.deviceClass), g = d ? h : f ? o ? "mdi:lock-question" : "mdi:help-circle-outline" : void 0;
			return {
				...l2(e, t, n),
				shownBy: r && l && !c ? r.id : n.id,
				isWrong: d,
				isUnreachable: f,
				text: d ? p.join(" · ") : m,
				icon: g ?? mu(e.states[n.id]).icon,
				isWarning: d && o,
				canOperate: n.domain !== "binary_sensor" && i !== void 0
			};
		}(e, t, n, r))).sort((e, t) => a(e.areaId) - a(t.areaId)),
		detectors: i("danger").flatMap(({ thing: n, facts: r }) => r.map((r) => function(e, t, n, r) {
			let i = H(e, r.id), a = l2(e, n, r);
			return {
				...a,
				kind: r.deviceClass,
				place: c2(e, t, a.areaId) ?? a.name,
				isWrong: i === "on",
				isUnreachable: i === void 0
			};
		}(e, t, n, r))),
		alarms: i("guards").flatMap(({ thing: t, facts: n }) => n.map((n) => function(e, t, n) {
			let r = H(e, n.id);
			return {
				...l2(e, t, n),
				kind: "alarm",
				place: r === void 0 ? p2(e) : _u(e, e.states[n.id]),
				isWrong: r === "triggered",
				isUnreachable: r === void 0,
				isPending: r === "pending"
			};
		}(e, t, n)))
	};
}
function t2(e, { detectors: t, alarms: n }) {
	let r = [...t, ...n].filter(({ isWrong: e }) => e);
	return n2.map((t) => {
		let n = r.filter((e) => e.kind === t);
		return {
			name: w(e, `danger_${t}`),
			places: [...new Set(n.map(({ place: e }) => e))],
			entities: n.map(({ entity: e }) => e)
		};
	}).filter(({ entities: e }) => e.length > 0);
}
var n2, r2, i2, a2, o2, s2, c2, l2, u2, d2, f2, p2, m2, h2, g2, _2, v2 = e((() => {
	V(), T(), W(), Ey(), n2 = [
		"smoke",
		"carbon_monoxide",
		"gas",
		"alarm",
		"moisture"
	], r2 = ({ doubts: e }) => e.filter(({ question: e }) => e === "part_of_building").map(({ entity: e }) => e), i2 = ({ openings: e }) => e.filter(({ isWrong: e }) => e).map(({ shownBy: e }) => e), a2 = ({ openings: e }) => e.filter(({ isWrong: e, isUnreachable: t }) => t && !e).map(({ entity: e }) => e), o2 = ({ openings: e, detectors: t, alarms: n }) => [
		...e,
		...t,
		...n
	].filter(({ isUnreachable: e }) => e), s2 = (e) => e.find(({ isWrong: e }) => e) ?? e.find(({ isPending: e }) => e) ?? e[0], c2 = (e, t, n) => {
		let r = e.areas[n ?? ""];
		return r && cu(t, r);
	}, l2 = (e, t, { id: n, areaId: r }) => {
		let i = r ?? t.areaId;
		return {
			entity: n,
			thing: t,
			name: e.states[n] ? G(e.states[n], n) : Sd(e, n),
			areaId: i !== void 0 && e.areas[i] ? i : void 0
		};
	}, u2 = { jammed: "mdi:lock-alert-outline" }, d2 = {
		lock: "locked",
		cover: "closed"
	}, f2 = (e, t) => t === (d2[e] ?? "off"), p2 = (e) => w(e, "device_not_reachable"), m2 = ({ detectors: e, alarms: t }) => [...e, ...t].filter(({ isWrong: e }) => e), h2 = ({ name: e, places: t }) => `${e}: ${t.join(", ")}`, g2 = ({ alarms: e }) => _2(e.filter(({ isPending: e }) => e)), _2 = (e) => [...new Set(e.map(({ place: e }) => e))];
}));
// src/core/device-preset.ts
function y2(e, t, n) {
	switch (U(t)) {
		case "vacuum": {
			let r = wd(e, t, n);
			return r && {
				...r,
				controls: gf(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = hd(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
var b2 = e((() => {
	bd(), W(), _f();
}));
// src/core/upkeep.ts
function x2(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = e.entities[r.sensor], i = t?.translation_key, a = i ? `${t.device_id ?? ""} ${Cn(ff(i))}` : `sensor ${r.sensor}`;
		n.set(a, [...n.get(a) ?? [], r]);
	}
	let r = ({ sensor: t }) => e.states[t]?.attributes.unit_of_measurement, i = (e) => (r(e) === "%" ? 0 : 2) + +!!e.isUsed;
	return [...n.values()].flatMap((e) => {
		let t = new Set(e.map((e) => `${r(e)} ${e.isUsed ?? !1}`));
		if (e.length === 1 || t.size < e.length) return e;
		let [n, ...a] = [...e].sort((e, t) => i(e) - i(t));
		return [{
			...n,
			reset: e.find(({ reset: e }) => e)?.reset,
			also: a
		}];
	});
}
function S2(e, t, n, r) {
	let i = y2(e, r, t.hide), a = w2(n, r), o = i?.parts ?? [], s = a ? u_(n, a) : [], c = R(t.topics?.used), l = [...o.map((e) => ({
		...e,
		isUsed: c.has(e.sensor)
	})), ...s.filter(({ sensor: e }) => !o.some((t) => t.sensor === e))];
	if (l.length !== 0) return {
		parts: x2(e, l),
		keepsUnknownParts: i?.keepsUnknownParts ?? !0
	};
}
function C2(e, t) {
	let n = w2(e, t);
	if (!n || !u_(e, n).some(({ sensor: e }) => e === t) || e.rated.some((e) => e.isShown && e.thing === n && T2.includes(e.ability)) || n.facts.some(({ domain: e }) => e === "fan")) return;
	let r = n.facts.filter(E2);
	return { state: r.length === 1 ? r[0].id : void 0 };
}
var w2, T2, E2, e4 = e((() => {
	z(), b2(), J(), wn(), md(), _f(), w2 = ({ rated: e }, t) => e.find(({ thing: e }) => e.facts.some(({ id: e }) => e === t))?.thing, T2 = [
		"program",
		"cleans",
		"care"
	], E2 = ({ domain: e, deviceClass: t, category: n }) => e === "sensor" && t === "enum" && n === void 0;
}));
// src/core/topics/household.ts
function t4(e) {
	let t = e?.attributes.icon;
	return typeof t == "string" ? t : g4;
}
function n4(e, t, n, r, i = !1) {
	let a = r4(e, n).map((t) => ({
		device: t,
		needs: o4(e, t, r)
	})).filter(({ needs: e }) => !i || e.length === 0 || !e.every(h4)), o = a.map(({ device: e }) => e), s = a.flatMap(({ device: t, needs: n }) => n.length === 0 && i4(e, t) ? [] : [{
		device: t,
		...s4(e, t, i ? n.filter((e) => !h4(e)) : n)
	}]), c = vl(e, t), l = s.sort((e, t) => e.rank - t.rank || c(e.device.thing.areaId) - c(t.device.thing.areaId)), u = o.filter((e) => !s.some((t) => t.device === e));
	return {
		machines: o.flatMap(({ machine: t }) => t ? [g_(e, t, r)] : []),
		vacuums: o.flatMap(({ cleaners: e }) => e),
		needs: l.filter(({ rank: e }) => e < 1e400).map(({ line: e }) => e),
		fine: l.filter(({ rank: e, line: t }) => e === 1e400 && t.text !== "").map(({ line: e }) => e),
		silent: u.map((t) => ({
			...s4(e, t, []).line,
			text: w(e, "device_not_reachable"),
			pieces: void 0,
			level: void 0
		})),
		unreachable: u.length
	};
}
function r4(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (!e.isShown) continue;
		let { thing: t, ability: r, entities: i, program: a, parts: o = [] } = e, s = n.get(t) ?? {
			thing: t,
			cleaners: [],
			plants: [],
			parts: []
		};
		n.set(t, s), a && (s.machine = e), r === "cleans" && s.cleaners.push(...i), r === "care" && s.plants.push(...i), s.parts.push(...o);
	}
	return [...n.values()].map((t) => ({
		...t,
		parts: x2(e, t.parts)
	}));
}
function i4(e, t) {
	let { machine: n, plants: r, parts: i } = t, a = b4(t), o = n?.program?.maintenance;
	return a.some((t) => H(e, t) === void 0) || i.some((t) => x4(e, [t]).length === 0 && dd(t).some(({ sensor: t }) => du(e.states[t]))) || o !== void 0 && du(e.states[o]) || a.length === 0 && x4(e, i).length === 0 || r.some((t) => f4(e, t)?.length === 0);
}
function a4(e) {
	let t = e.thing.facts.find(({ domain: e }) => e === "fan");
	return b4(e)[0] ?? t?.id ?? e.parts[0].sensor;
}
function o4(e, t, n) {
	let { thing: r, machine: i, cleaners: a, plants: o, parts: s } = t, c = [], l = (e, t, n) => {
		c.push({
			kind: e,
			text: t,
			rank: m4[e],
			isWarning: h4({ kind: e }),
			...n
		});
	};
	if (i && v_(e, i, n)) {
		let { figure: t, state: r, entity: a } = g_(e, i, n);
		l(r === "stopped" ? "fault" : "finished", t, { source: a });
	}
	for (let t of a) e.states[t]?.state === "error" && l("fault", d4(e, r, t), { source: t });
	i && __(e, i) && l("maintenance", w(e, "maintenance_due"), { source: i.program?.maintenance });
	let u = x4(e, s).filter(({ isDue: e }) => e), d = l4(e, u);
	d && l("part", S4(d), {
		part: d,
		onlyPart: u.length === 1 ? d : void 0
	});
	for (let t of o) for (let { text: n, isBattery: r } of f4(e, t) ?? []) l(r ? "plant_battery" : "plant", n, { source: t });
	return c;
}
function s4(e, t, n) {
	let r = a4(t), [i] = x4(e, t.parts), a = n.length > 0 ? n.find((e) => e.part)?.part : i, o = n.length > 0 ? n.filter((e) => !e.part).map(({ text: e }) => e) : t.plants.map((t) => _u(e, e.states[t])), s = [...o.length > 0 ? [{ name: o.join(" · ") }] : [], ...a ? [a] : []];
	return {
		rank: Math.min(...n.map(({ rank: e }) => e)),
		line: {
			entity: r,
			name: Sd(e, r),
			text: s.map(S4).join(" · "),
			pieces: a && s,
			icon: c4(e, t, r),
			level: n.length === 0 || i?.isDue ? i?.percent : void 0,
			isWarning: n.some(({ isWarning: e }) => e)
		}
	};
}
function c4(e, { machine: t }, n) {
	let r = e.states[n], i = r?.attributes.icon;
	return typeof i == "string" ? i : t ? S_ : n.startsWith("sensor.") ? t4(r) : mu(r).icon;
}
function l4(e, [t, ...n]) {
	if (!t || n.length === 0) return t;
	let { name: r, amount: i } = t;
	return {
		name: r,
		amount: w(e, "parts_and_more", {
			first: i,
			count: n.length
		})
	};
}
function u4(e, { source: t, value: n, isPercent: r, isUsed: i, isDue: a }) {
	let o = r ? id(e, n) : _u(e, e.states[t]);
	return {
		name: Cd(e, t),
		amount: i ? w(e, r ? "part_left" : "part_used", { amount: o }) : o,
		percent: r ? n : void 0,
		isDue: a
	};
}
function d4(e, { facts: t }, n) {
	let r = t.map(({ id: e }) => e).filter((t) => hf(e, t) && Td(e, t));
	return r.length > 0 ? r.map((t) => Ed(e, t)).join(" · ") : ef(e, e.states[n]);
}
function f4(e, t) {
	let n = e.states[t];
	if (n?.state !== "problem") return;
	let r = p4(n.attributes), i = r.filter(({ status: e }) => e !== "unavailable");
	if (r.length > 0 && i.length === 0) return [];
	let a = i.flatMap(({ reading: t, status: n }) => {
		let r = _4.get(`${t} ${n}`);
		return r ? [{
			text: w(e, r),
			isBattery: t === "battery"
		}] : [];
	});
	return a.length > 0 ? a : [{ text: w(e, "needs_care") }];
}
function p4({ problems: e, problem: t }) {
	return (Array.isArray(e) && e.length > 0 ? e.map((e) => {
		let { sensor_type: t, status: n } = Object(e);
		return [t, n];
	}) : typeof t == "string" ? t.split(", ").map((e) => e.split(" ")) : []).map(([e, t]) => ({
		reading: String(e),
		status: String(t).toLowerCase()
	}));
}
var m4, h4, g4, _4, v4, y4, b4, x4, S4, C4 = e((() => {
	V(), T(), md(), W(), e4(), _f(), r1(), m4 = {
		finished: 0,
		fault: 0,
		maintenance: 1,
		part: 2,
		plant: 3,
		plant_battery: 3
	}, h4 = ({ kind: e }) => e !== "finished", g4 = "mdi:progress-wrench", _4 = /* @__PURE__ */ new Map([
		["moisture low", "plant_moisture_low"],
		["moisture high", "plant_moisture_high"],
		["conductivity low", "plant_conductivity_low"],
		["conductivity high", "plant_conductivity_high"],
		["temperature low", "plant_temperature_low"],
		["temperature high", "plant_temperature_high"],
		["humidity low", "plant_humidity_low"],
		["humidity high", "plant_humidity_high"],
		["illuminance low", "plant_brightness_low"],
		["illuminance high", "plant_brightness_high"],
		["brightness low", "plant_brightness_low"],
		["brightness high", "plant_brightness_high"],
		["battery low", "device_battery_low"]
	]), v4 = (e, t, n) => r4(e, t).filter((t) => i4(e, t) && o4(e, t, n).length === 0).map((t) => ({
		thing: t.thing,
		name: Sd(e, a4(t))
	})), y4 = (e, t, n, r) => r4(e, t).map((t) => {
		let i = a4(t), a = t.parts.filter((e) => !dd(e).some(({ sensor: e }) => r.has(e)));
		return {
			thing: t.thing,
			entity: i,
			name: Sd(e, i),
			icon: c4(e, t, i),
			needs: o4(e, {
				...t,
				parts: a
			}, n).filter(({ source: e }) => e === void 0 || !r.has(e))
		};
	}), b4 = ({ machine: e, cleaners: t, plants: n }) => [
		...e?.program ? [e.program.state] : [],
		...t,
		...n
	], x4 = (e, t) => sd(e, { parts: t }).map((t) => u4(e, t)), S4 = ({ name: e, amount: t }) => t === void 0 ? e : `${e} ${t}`;
}));
// src/core/topics/watched.ts
function w4(e, t) {
	let n = T4.get(t);
	if (n) return n;
	let r = t.flatMap(({ ability: t, entities: n, thing: { facts: r } }) => [...n, ...r.filter(({ id: n, domain: r }) => t === "cleans" && hf(e, n) || t === "wears" && r === "fan").map(({ id: e }) => e)]), i = [...new Set(r)];
	return T4.set(t, i), i;
}
var T4, E4 = e((() => {
	_f(), T4 = /* @__PURE__ */ new WeakMap();
}));
// src/core/topics/hints.ts
function e3(e, t) {
	let { hass: n, config: r } = e, i = vl(n, r), a = /* @__PURE__ */ new Set();
	return [
		...t3(e),
		...n3(e, t),
		...r3(e, t)
	].filter(({ key: e }) => !a.has(e) && a.add(e)).sort((e, t) => o3.indexOf(e.urgency) - o3.indexOf(t.urgency) || i(e.areaId) - i(t.areaId));
}
function t3({ hass: e, config: t, home: n, discovery: r }) {
	return (t.topics?.hide?.includes("security") ? n.problems.filter((t) => pu(e.states[t])).map((n) => ({
		entity: n,
		kind: String(e.states[n].attributes.device_class),
		place: c2(e, t, a3(e, n))
	})) : m2(e2(e, t, r.items.security))).map(({ entity: t, kind: n, place: r }) => {
		let i = Sd(e, t);
		return {
			key: `${g3(e, t)}|${n}`,
			entity: t,
			name: i,
			text: w(e, `danger_${n}`),
			value: r && !i.includes(r) ? r : void 0,
			icon: s3,
			isDanger: !0,
			urgency: "danger",
			areaId: a3(e, t)
		};
	});
}
function n3({ hass: e, home: t, discovery: n, now: r }, i) {
	return y4(e, n.items.household, r, i).flatMap(({ thing: n, entity: r, name: a, icon: o, needs: s }) => {
		let c = {
			entity: r,
			name: a,
			isDanger: !1,
			areaId: n.areaId
		};
		return [...new Set(s.filter(h4).map(({ kind: e }) => e))].flatMap((a) => {
			let l = s.filter((e) => e.kind === a);
			if (a === "plant_battery") {
				let a = function(e, t, n) {
					let { sensors: r } = e.states[n]?.attributes ?? {}, { battery: i } = Object(r);
					if (typeof i == "string" && e.states[i]) return i;
					let a = g3(e, n);
					return t.batteries.find((t) => g3(e, t) === a);
				}(e, t, r);
				return a && i.has(a) ? [] : [{
					...c,
					...i3(e, a),
					key: m3(e, a ?? r),
					areaId: n.areaId ?? (a && a3(e, a)),
					icon: c3,
					urgency: "battery"
				}];
			}
			return [{
				...c,
				...function(e, t) {
					let [{ part: n, onlyPart: r } = {}] = t;
					return r ? {
						text: w(e, "part_due", { part: r.name }),
						value: r.amount
					} : {
						text: t.map(({ text: e }) => e).join(" · "),
						pieces: n && [n]
					};
				}(e, l),
				key: `${n.id}|${a}`,
				icon: o,
				urgency: l3[a]
			}];
		});
	});
}
function r3({ hass: e, home: t, config: n }, r) {
	return wl(e, t).filter((e) => !r.has(e)).map((t) => {
		let r = function(e, t, n) {
			let r = (e) => su.indexOf(U(e)), [i] = Tl(e, n, t.hide).filter((t) => r(t) >= 0 && h3(e, t) !== "battery").sort((e, t) => r(e) - r(t) || e.length - t.length);
			return i ?? n;
		}(e, n, t);
		return {
			...i3(e, t),
			key: m3(e, t),
			entity: r,
			name: Sd(e, r),
			icon: c3,
			isDanger: !1,
			urgency: "battery",
			areaId: a3(e, t)
		};
	});
}
function i3(e, t) {
	let n = fu(e, t);
	return {
		text: w(e, "device_battery_low"),
		value: n === void 0 ? void 0 : id(e, n)
	};
}
function a3(e, t) {
	let n = e.entities[t], r = n?.device_id ? e.devices[n.device_id] : void 0;
	return n?.area_id ?? r?.area_id ?? void 0;
}
var o3, s3, c3, l3, u3, d3, f3, p3, m3, h3, g3, _3 = e((() => {
	z(), V(), T(), W(), C4(), v2(), E4(), o3 = [
		"danger",
		"fault",
		"upkeep",
		"plant",
		"battery"
	], s3 = "mdi:alert-outline", c3 = "mdi:battery-alert-variant-outline", l3 = {
		fault: "fault",
		maintenance: "upkeep",
		part: "upkeep",
		plant: "plant"
	}, u3 = (e) => e3(e, R(e.config.hints?.leave_out)), d3 = (e) => e3(e, /* @__PURE__ */ new Set()).length > 0, f3 = (e, t, { items: n }) => [
		...w4(e, n.household),
		...w4(e, n.security),
		...t.batteries,
		...t.problems
	], p3 = (e, { items: t }) => t.household.length + e.batteries.length + e.problems.length, m3 = (e, t) => `${g3(e, t)}|battery`, h3 = (e, t) => e.states[t]?.attributes.device_class, g3 = (e, t) => e.entities[t]?.device_id ?? t;
}));
// src/core/topics/summary.ts
function v3(e, t, n, r, i = [], a) {
	let o = e2(e, t, n.security), [s, ...c] = t2(e, o), l = s2(o.alarms), u = l?.isWrong || l?.isPending || l?.isUnreachable, d = l && !u ? [l.place] : [], f = b3(e, t, o), p = [
		...s ? [{
			figure: s.name,
			details: [E3(s.places), ...c.map(h2)]
		}] : [],
		...g2(o).map((e) => ({
			figure: e,
			details: l ? [l.name] : []
		})),
		...f,
		...x3(e, t, n, r, a !== void 0),
		...S3(e, n, o, r)
	], [m, ...h] = p, { figure: g, details: _ } = m ? {
		figure: m.figure,
		details: [...m.details, ...h.map(({ mention: e, figure: t }) => e ?? t)]
	} : C3(e, n, o, i.filter((t) => H(e, t) !== "off"), a?.hasHints);
	return {
		figure: g,
		line: [..._, ...d.filter((e) => e !== g)].join(" · "),
		isWarning: s !== void 0,
		isQuiet: m === void 0,
		isQuietButOpen: p.length === f.length
	};
}
function y3(e, t, n, r, i, a = !1) {
	let { items: o } = n, s = new Set(r.flatMap((e) => {
		let t = n_(n, e);
		return t ? [...t.household, ...t.security] : [];
	})), c = e2(e, t, o.security), l = [
		...c.openings,
		...c.detectors,
		...c.alarms
	], u = new Set(l.filter(({ isWrong: e }) => e).map(({ thing: e }) => e)), d = (e) => !s.has(e) && !u.has(e.thing), f = o.household.filter(d), p = o.security.filter(d), m = e2(e, t, p), { needs: h, silent: g } = n4(e, t, f, i, a), _ = m.alarms.filter(({ isPending: e }) => e), v = o2(m), ee = h.length + g.length > 0, te = _.length + v.length > 0, ne = new Map(f.flatMap(({ thing: e }) => e.facts.map(({ id: t }) => [t, e]))), re = /* @__PURE__ */ new Set(), ie = ({ thing: e }) => !re.has(e) && !!re.add(e), ae = (e) => e.map(({ entity: e }) => ({
		entity: e,
		thing: ne.get(e)
	})), oe = [
		["topic_security", _],
		["title_needs_you", ae(h)],
		["title_not_reachable", [...ae(g), ...v]]
	].map(([e, t]) => [e, t.filter(ie).map(({ entity: e }) => e)]).filter(([, e]) => e.length > 0);
	if (oe.length === 0) return;
	let se = oe[0][1].length;
	return {
		figure: v3(e, t, {
			topic: "home",
			household: f,
			security: p
		}, i, [], a ? { hasHints: !0 } : void 0).figure,
		counted: _.length > 0 ? void 0 : {
			text: h.length > 0 ? "count_need_you" : "count_not_reachable",
			count: se
		},
		title: oe.length === 1 ? oe[0][0] : "devices",
		topic: ee ? te ? "home" : "household" : "security",
		entities: oe.flatMap(([, e]) => e),
		saidSilent: _.length + h.length === 0 ? a2(m) : []
	};
}
function b3(e, t, { openings: n }) {
	let r = n.filter(({ isWrong: e }) => e);
	if (r.length === 0) return [];
	let i = r.map(({ areaId: n, name: r }) => c2(e, t, n) ?? r);
	return [{
		figure: w(e, "count_open", { count: r.length }),
		details: [E3(i)]
	}];
}
function x3(e, t, { household: n }, r, i) {
	let { needs: a } = n4(e, t, n, r, i);
	if (a.length === 0) return [];
	let o = new Set(a.map(({ name: e }) => e)), s = E3([...o]);
	return [{
		figure: w(e, "count_need_you", { count: a.length }),
		details: [s],
		mention: w(e, "need_you_names", {
			count: o.size,
			names: s
		})
	}];
}
function S3(e, { household: t }, n, r) {
	let i = new Map([...o2(n), ...v4(e, t, r)].map(({ thing: e, name: t }) => [e, t]));
	return i.size === 0 ? [] : [{
		figure: w(e, "count_not_reachable", { count: i.size }),
		details: [E3([...i.values()])]
	}];
}
function C3(e, { topic: t, household: n, security: r }, { openings: i, detectors: a, alarms: o }, s, c = !1) {
	let l = (t) => w(e, "count_watched", { count: t }), u = s2(o), d = new Set([...n, ...r].map(({ thing: e }) => e)), f = (t) => c ? l(d.size) : w(e, t);
	if (e6({
		topic: t,
		household: n,
		security: r
	}) && s.length > 0) {
		let t = s.map((t) => G(e.states[t], t)), n = [`${w(e, "found_unsure")}: ${E3(t)}`], r = i.length + a.length;
		return r > 0 ? {
			figure: l(r),
			details: n
		} : {
			figure: u?.place ?? f("all_done"),
			details: n
		};
	}
	return t === "home" && n.length > 0 && r.length > 0 ? {
		figure: f("all_good"),
		details: []
	} : t === "household" || r.length === 0 ? {
		figure: f("all_done"),
		details: []
	} : i.length > 0 ? {
		figure: w(e, "all_closed"),
		details: [l(i.length)]
	} : a.length > 0 ? {
		figure: w(e, "no_danger"),
		details: [l(a.length)]
	} : {
		figure: u?.place ?? f("all_good"),
		details: u ? [u.name] : []
	};
}
var w3, T3, E3, e6, t6 = e((() => {
	J(), T(), W(), C4(), v2(), w3 = {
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
			icon: "mdi:home-heart"
		}
	}, T3 = (e) => typeof e == "string" && Object.hasOwn(w3, e), E3 = (e) => [...new Set(e)].join(", "), e6 = ({ topic: e, security: t }) => e !== "household" || t.length > 0;
}));
// src/core/hold-place.ts
function n6() {
	let { body: e, documentElement: t } = document, n = window.location.pathname, r = !0, i = () => {
		if (r) {
			r = !1;
			for (let e of i6) window.removeEventListener(e, a);
			--a6 > 0 || (e.style.minHeight = "", t.style.removeProperty("overflow-anchor"));
		}
	}, a = () => {
		window.location.pathname !== n && i();
	};
	e.style.minHeight = `${t.scrollHeight}px`, t.style.setProperty("overflow-anchor", "none"), a6 += 1;
	for (let e of i6) window.addEventListener(e, a);
	return () => void setTimeout(i, r6);
}
var r6, i6, a6, o6 = e((() => {
	r6 = 2e3, i6 = ["location-changed", "popstate"], a6 = 0;
}));
// src/core/dashboard-store.ts
function s6(e, t) {
	if (e instanceof d6) return e;
	let n = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return /not supported/i.test(n) ? new d6("yaml", n, t) : new d6("other", n);
}
async function c6(e) {
	f6 += 1, window.addEventListener("beforeunload", p6);
	try {
		return await e;
	} finally {
		--f6 === 0 && window.removeEventListener("beforeunload", p6);
	}
}
function l6(e, t, n) {
	let r = c6((m6.get(t) ?? Promise.resolve()).then(() => u6(e, t, n)));
	return m6.set(t, r.catch(() => void 0)), r;
}
async function u6(e, t, n) {
	let r;
	try {
		if (!e.callWS) throw new d6("other", w(e, "no_connection"));
		let i = () => new d6("other", w(e, "no_answer")), a = await x1(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), i), o = f1(a);
		if (!o) throw new d6("other", w(e, "not_our_dashboard"));
		let s = n(o.config);
		uc(s, e), o.source !== "strategy" && (r = { [h1]: s });
		let c = p1(e, a, o, s), l = n6();
		try {
			await x1(e.callWS({
				type: "lovelace/config/save",
				url_path: t,
				config: c
			}), i);
		} finally {
			l();
		}
		return n0(t, c), s;
	} catch (e) {
		throw s6(e, r);
	}
}
var d6, f6, p6, m6, h6, g6 = e((() => {
	C1(), z(), o6(), T(), b1(), p0(), d6 = class extends Error {
		constructor(e, t, n) {
			super(t), this.reason = e, this.block = n;
		}
	}, f6 = 0, p6 = (e) => e.preventDefault(), m6 = /* @__PURE__ */ new Map(), h6 = (e, t, n) => l6(e, t, ({ popups: e, ...t }) => {
		let r = n(e);
		return r ? {
			...t,
			popups: r
		} : t;
	});
}));
// src/core/settings-edit.ts
function _6(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !tb(e)));
}
function v6(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) tb(n[e]) && delete n[e];
	return n;
}
function y6(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(Cl(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return Cl(e, {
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
function b6(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) tb(r[e]) && delete r[e];
	return v6(e, { rooms: _6({
		...e.rooms,
		[t]: r
	}) });
}
function x6(e, t) {
	return v6(e, { views: t(ab(e.views)) });
}
function S6(e, t, n) {
	if (!e.bar || t === n) return e;
	let r = (e = []) => e.flatMap((e) => e === t ? n === void 0 ? [] : [n] : [e]);
	return ob(e, {
		hide: r(e.bar.hide),
		order: r(e.bar.order)
	});
}
function C6(e, t, n = hc(e.views[t], t)) {
	return S6(x6(e, (e) => e.filter((e, n) => n !== t)), n);
}
function w6(e, t, n, r = hc(e.views[t], t)) {
	let i = (e.views ?? []).map((e, r) => {
		if (r !== t) return e;
		let i = {
			...e,
			...n
		};
		return i.icon || delete i.icon, i;
	}), a = {
		...e,
		views: i
	}, o = hc(i[t], t);
	return !("path" in n) || cb(e, t, o) ? a : S6(a, r, o);
}
function T6(e, t, n, r) {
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
function E6(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = _6(t[e] ?? {});
		tb(n) ? delete t[e] : t[e] = n;
	}
	return v6(e, { popups: t });
}
function eb(e, t, n) {
	if (lb(t, n)) return e;
	let r = n === void 0 && I(t);
	if (!I(n) && !r) return n;
	let [i, a, o] = [
		e,
		t,
		n
	].map((e) => I(e) ? e : {}), s = Object.fromEntries(Object.keys({
		...i,
		...o
	}).map((e) => [e, eb(i[e], a[e], o[e])]).filter(([, e]) => e !== void 0));
	return r && tb(s) ? void 0 : s;
}
var tb, nb, rb, ib, ab, ob, sb, cb, lb, ub, db = e((() => {
	z(), V(), D(), tb = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0, nb = (e, t = []) => e.map((e) => t.find((t) => L(t) === e) ?? e), rb = (e, t) => v6(e, { hide: nb(t, e.hide) }), ib = (e, t) => v6(e, { hints: _6({
		...e.hints,
		leave_out: nb(t, e.hints?.leave_out)
	}) }), ab = (e = []) => e.map((e, t) => ({
		...e,
		path: hc(e, t)
	})), ob = (e, t) => v6(e, { bar: _6({
		...e.bar,
		...t
	}) }), sb = (e) => ob(e, { order: void 0 }), cb = (e, t, n) => ["home", ...Object.values(E)].includes(n) || (e.views ?? []).some((e, r) => r !== t && hc(e, r) === n), lb = (e, t) => JSON.stringify(e) === JSON.stringify(t), ub = (e, t, n) => eb(e, t, n);
}));
// src/core/yaml.ts
function fb(e) {
	return typeof e == "string" ? mb.test(e) && !hb.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
function pb(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${fb(e)}`;
	if (gb(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${pb(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !gb(r) ? `${t}${fb(e)}:
${pb(r, n)}` : `${t}${fb(e)}: ${pb(r)}`).join("\n");
}
var mb, hb, gb, _b = e((() => {
	mb = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, hb = /^(true|false|null|yes|no|on|off|y|n)$/i, gb = (e) => Object.keys(e).length === 0;
})), vb, yb, bb, xb, Sb, Cb, wb = e((() => {
	vb = "fhPopup", yb = 300, bb = (e) => typeof e == "object" && !!e && vb in e, xb = Promise.resolve(), Sb = 0, Cb = class {
		constructor(e) {
			this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
				bb(e.state) || this.onBack();
			};
		}
		async enter() {
			this.isEntered = !0, Sb += 1, await xb, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
		}
		leave() {
			return !this.isEntered || (this.isEntered = !1, --Sb, window.removeEventListener("popstate", this.onPopState), !bb(window.history.state)) || (xb = new Promise((e) => {
				let t = () => {
					window.removeEventListener("popstate", t), clearTimeout(n), e();
				}, n = setTimeout(t, yb);
				window.addEventListener("popstate", t);
			}), window.history.back()), xb;
		}
		mark() {
			this.isEntered && !bb(window.history.state) && window.history.pushState({ [vb]: !0 }, "");
		}
	};
})), 
// src/core/surfaces.ts
Tb, Eb = e((() => {
	S(), Tb = l`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
})), 
// src/popup/frame-styles.ts
e8, t8 = e((() => {
	S(), Eb(), e8 = l`
  dialog {
    /* Home Assistant's values include the bars of a phone that only its app reports. */
    --bar-above: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --bar-below: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --edge-above: max(24px, calc(var(--bar-above) + 12px));
    --edge-below: max(24px, var(--bar-below));
    /* What the content keeps free at its end; here the whole popup ends above the bar. */
    --popup-inset-below: 0px;
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - var(--edge-above) - var(--edge-below)));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${Tb}
    color: var(--fh-text);
    background: var(--fh-popup);
    box-shadow: var(--fh-shadow-popup);
    overflow: hidden;
    /* The upper edge is fixed: whatever changes below, the switch stays under the finger. */
    margin: max(var(--edge-above), calc((100dvh - 860px) / 2)) auto auto;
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
    padding: 0;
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
  @media (max-width: 600px) {
    dialog {
      --popup-inset-below: var(--bar-below);
      width: 100vw;
      height: calc(100dvh - var(--edge-above));
      max-height: none;
      margin: var(--edge-above) 0 0;
      border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
    }
    dialog[open] {
      animation: slide-in 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .body {
      flex: 1;
      align-content: start;
      padding-bottom: calc(20px + var(--popup-inset-below));
    }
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
`;
})), n8, r8, i8 = e((() => {
	S(), g6(), T(), db(), _b(), wb(), g0(), b0(), t8(), n8 = (e) => e instanceof Error ? e.message : String(e), r8 = class extends x {
		static {
			this.properties = {
				hass: { attribute: !1 },
				edited: { state: !0 },
				isValid: { state: !0 },
				isAsking: { state: !0 },
				isSaving: { state: !0 },
				message: { state: !0 },
				yaml: { state: !0 }
			};
		}
		static {
			this.styles = [
				_0,
				e8,
				y0,
				l`
      .body {
        padding-bottom: 0;
      }
      /* Home Assistant's elements inside must not rise above the footer. */
      fh-settings-editor {
        isolation: isolate;
      }
    `
			];
		}
		constructor() {
			super(), this.urlPath = null, this.path = "", this.backButton = new Cb(() => this.requestClose()), this.onUnload = (e) => e.preventDefault(), this.onNavigate = () => {
				window.location.pathname !== this.path && this.requestClose();
			}, this.requestClose = () => {
				this.isSaving ? this.backButton.mark() : this.isChanged ? (this.isAsking = !0, this.backButton.mark()) : this.remove();
			}, this.isValid = !0, this.isAsking = !1, this.isSaving = !1, this.message = "", this.yaml = "";
		}
		connectedCallback() {
			super.connectedCallback(), this.path = window.location.pathname, window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
		}
		disconnectedCallback() {
			super.disconnectedCallback(), window.removeEventListener("location-changed", this.onNavigate), window.removeEventListener("beforeunload", this.onUnload), this.backButton.leave();
		}
		get isChanged() {
			return this.edited !== void 0 || !this.isValid;
		}
		onCancel(e) {
			e.target === e.currentTarget && (e.preventDefault(), this.requestClose());
		}
		onClose(e) {
			e.target === e.currentTarget && this.isConnected && (e.currentTarget.showModal(), this.requestClose());
		}
		firstUpdated() {
			this.renderRoot.querySelector("dialog")?.showModal(), this.renderRoot.querySelector("h2")?.focus();
			let e = this.renderRoot.querySelector("fh-settings-editor");
			try {
				this.opened && e?.setConfig(this.opened);
			} catch (e) {
				this.message = n8(e);
			}
		}
		updated() {
			this.isConnected && this.isChanged ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload);
		}
		render() {
			let { hass: e } = this;
			return e ? y`<dialog aria-labelledby="title" @close=${this.onClose} @cancel=${this.onCancel}>
      <header>
        <div class="titles">
          <h2 id="title" tabindex="-1">${w(e, "dashboard_settings")}</h2>
        </div>
        <button class="tool" aria-label=${w(e, "close")} @click=${this.requestClose}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </header>
      <div class="body">
        <fh-settings-editor
          .hass=${e}
          .isTakenOver=${!0}
          .inert=${this.isSaving}
          @config-changed=${this.onChange}
          @fh-settings-checked=${(e) => {
				this.isValid = e.detail.isValid, this.message = "", this.yaml = "";
			}}
        ></fh-settings-editor>
        ${this.footer(e)}
      </div>
    </dialog>` : b;
		}
		onChange(e) {
			e.stopPropagation();
			let { config: t } = e.detail, n = JSON.stringify(t) === JSON.stringify(this.opened);
			this.edited = n ? void 0 : t;
		}
		footer(e) {
			return this.isAsking ? y`<div class="footer" role="alert">
        <p class="problem">${w(e, "discard_question")}</p>
        <div class="row">
          <button class="keep" @click=${() => this.isAsking = !1}>
            ${w(e, "keep_editing")}
          </button>
          <button class="discard" @click=${() => this.remove()}>${w(e, "discard")}</button>
        </div>
      </div>` : y`<div class="footer">
      ${this.message ? y`<p class="problem" role="alert">${this.message}</p>` : b}
      ${this.yaml ? y`<pre tabindex="0">${this.yaml}</pre>` : b}
      <div class="row">
        <button class="cancel" @click=${this.requestClose}>${w(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.edited || !this.isValid || this.isSaving}
          @click=${() => void this.save()}
        >
          ${w(e, "save")}
        </button>
      </div>
    </div>`;
		}
		async save() {
			let { hass: e, opened: t, edited: n } = this;
			if (e && t && n && !this.isSaving) {
				this.isSaving = !0, this.message = "", this.yaml = "";
				try {
					await l6(e, this.urlPath, (e) => ub(e, t, n)), this.remove();
				} catch (t) {
					let n = t instanceof d6 ? t.block : void 0;
					this.message = n ? w(e, "yaml_settings") : `${w(e, "save_failed")}: ${n8(t)}`, n && (this.yaml = pb(n));
				} finally {
					this.isSaving = !1;
				}
			}
		}
	};
})), 
// src/cards/notice.ts
a8, o8, s8 = e((() => {
	S(), T(), a8 = l`
  .surface.notice {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 16px;
    text-align: center;
    color: var(--fh-text-soft);
    overflow-wrap: anywhere;
  }
`, o8 = (e, t) => y`<div class="surface notice" lang=${C(e)}>${w(e, t)}</div>`;
}));
async function c8(e, t) {
	let n = t.map((e) => {
		let t = {
			check: m8.get(e)?.check,
			isAsking: !0,
			askAt: 0
		};
		return m8.set(e, t), {
			id: e,
			entry: t
		};
	}), [r, ...i] = await Promise.all([l8(e, t), ...n.map(({ id: t, entry: n }) => n.check?.automations ?? d8(e, t, n))]);
	n.forEach(({ id: e, entry: t }, n) => {
		t.check = {
			...r ? r(e) : t.check,
			automations: i[n]
		}, t.isAsking = !1, t.askAt = Date.now() + (r ? f8 : p8);
	});
	for (let e of [...h8]) e();
}
async function l8(e, t) {
	let n = Date.now(), r = {
		type: "history/history_during_period",
		start_time: (/* @__PURE__ */ new Date(n - 7 * _y)).toISOString(),
		entity_ids: t,
		minimal_response: !0,
		no_attributes: !0
	};
	try {
		let t = await x1(e.callWS(r), _8);
		return (e) => u8(e, I(t) ? t[e] : void 0, n);
	} catch (e) {
		console.warn("Full House: the history of the people could not be read", e);
	}
}
function u8(e, t, n) {
	let r = (Array.isArray(t) ? t : []).filter(I).map(({ s: t, lu: n }) => ({
		isHome: dy(e, String(t)),
		at: Number(n) * 1e3
	})).filter(({ isHome: e, at: t }) => e !== void 0 && Number.isFinite(t));
	return r.length === 0 ? {} : {
		changes: r.filter(({ isHome: e }, t) => t > 0 && e !== r[t - 1].isHome).length,
		days: (n - r[0].at) / _y
	};
}
async function d8(e, t, { check: n }) {
	if (n) return;
	let r = {
		type: "search/related",
		item_type: "entity",
		item_id: t
	};
	try {
		let t = await x1(e.callWS(r), _8), n = I(t) ? t.automation : void 0;
		return Array.isArray(n) ? n.length : 0;
	} catch {}
}
var f8, p8, m8, h8, g8, _8, v8 = e((() => {
	C1(), z(), Ey(), f8 = 36e5, p8 = 3e5, m8 = /* @__PURE__ */ new Map(), h8 = /* @__PURE__ */ new Set(), g8 = (e, t) => e.callWS ? m8.get(t)?.check : {}, _8 = () => /* @__PURE__ */ Error("no answer");
})), 
// src/cards/presence-check.ts
y8, b8 = e((() => {
	v8(), y8 = class {
		constructor(e, t) {
			this.host = e, this.idsOf = t, this.checks = (e) => this.host.hass && g8(this.host.hass, e), e.addController(this);
		}
		hostConnected() {
			this.stop = (
			// src/core/topics/presence-store.ts
			function(e) {
				return h8.add(e), () => h8.delete(e);
			})(() => this.host.requestUpdate());
		}
		hostUpdated() {
			let { hass: e } = this.host;
			e && function(e, t) {
				if (!e.callWS) return;
				let n = Date.now(), r = t.filter((e) => {
					let t = m8.get(e);
					return !t || !t.isAsking && n >= t.askAt;
				});
				r.length > 0 && c8(e, r);
			}(e, this.idsOf(e));
		}
		hostDisconnected() {
			this.stop?.();
		}
	};
})), 
// src/cards/header-card.ts
x8, S8, C8, w8, T8, E8, ex, tx, nx, rx, ix, ax = e((() => {
	S(), h_(), l1(), V(), T(), W(), xv(), dl(), Cv(), F(), uy(), co(), Ey(), v2(), _3(), t6(), E4(), i8(), $(), s8(), b8(), x8 = [
		"weather",
		"hints",
		"problems",
		"lights",
		"openings",
		"device",
		"batteries",
		"all_good",
		"people",
		"dark_mode"
	], S8 = [
		"temperature",
		"humidity",
		"presence"
	], C8 = [...x8, ...S8], w8 = {
		night: "good_night",
		morning: "good_morning",
		day: "good_afternoon",
		evening: "good_evening"
	}, T8 = (e) => w8[ao(e)], E8 = "mdi:window-open-variant", ex = (e) => ({
		name: "all_good",
		icon: "mdi:check-circle-outline",
		kind: "cover",
		text: w(e, "all_good")
	}), tx = (e, t, n) => Ci(e, t, 10 ** String(n).length - 1), nx = (e, t, n) => n.rooms.flatMap(t).filter((t) => pu(e.states[t])), rx = class extends Q {
		static {
			this.styles = [
				Z,
				a8,
				l`
      :host {
        position: relative;
        padding: 4px;
      }
      .top {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      /* In the middle of the first line, without making it higher. */
      .settings {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        margin: -5px 0;
        border-radius: 50%;
        color: var(--fh-text-soft);
        --mdc-icon-size: 24px;
      }
      @media (hover: hover) {
        .settings:hover {
          color: var(--fh-text);
        }
      }
      h1 {
        flex: 1;
        min-width: 0;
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
      :host([look="sky"]) .top {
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
        white-space: pre;
      }
      .chip.reserved {
        visibility: hidden;
      }
      .chip.warning ha-icon {
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
    `
			];
		}
		constructor() {
			super(), this.hintsBelow = new c1(this), this.presence = new y8(this, (e) => this.hasPeople ? wy(Cy(this.discovery(e))) : []), new Y(this);
		}
		static getStubConfig() {
			return {};
		}
		static getConfigElement() {
			return w7("header");
		}
		setConfig(e) {
			Tc(e, {
				room: "text",
				title: "text",
				hide_date: "flag",
				hide_chips: { listOf: C8 }
			}), super.setConfig(e);
		}
		connectedCallback() {
			super.connectedCallback(), this.adaptWhereOurs();
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.restoreFrame?.(), this.restoreFrame = void 0;
		}
		updated() {
			this.adaptWhereOurs();
		}
		adaptWhereOurs() {
			if (this.isConnected && !this.restoreFrame) {
				if (!this.ownDashboard) {
					let { answer: e } = this;
					if (typeof e != "object" || !e.config) return;
				}
				this.restoreFrame = iy(this);
			}
		}
		get hasChips() {
			let { room: e, hide_chips: t } = this.config ?? {};
			return (e ? S8 : x8).some((e) => !t?.includes(e));
		}
		get hasPeople() {
			return !this.config?.room && !this.config?.hide_chips?.includes("people");
		}
		watched(e) {
			if (!this.hasChips) return [];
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
			let r = this.discovery(e);
			return [
				...n,
				...w4(e, r.items.household),
				...w4(e, r.building),
				...r2(r),
				...this.hasPeople ? Ty(Cy(r)) : []
			];
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return b;
			let n = t.room ? e.areas[t.room] : void 0;
			if (t.room && !n) return o8(e, "room_unknown");
			let r = this.home(e).rooms.find((e) => e.id === t.room), i = /* @__PURE__ */ new Date(), a = w(e, T8(i.getHours())), o = e.user?.name?.split(" ")[0], s = t.title || r?.name || n?.name || (o ? `${a}, ${o}` : a), c = new Intl.DateTimeFormat(C(e), {
				weekday: "long",
				day: "numeric",
				month: "long"
			}).format(i), l;
			return !n && this.hasChips ? l = this.homeChips(e) : r && (l = this.roomChips(e, r)), y`<div class="top">
        <h1>${s}</h1>
        ${this.settings(e)}
      </div>
      ${n || t.hide_date ? b : y`<div class="label date">${c}</div>`}
      ${l ? this.chipRow(e, l) : b}`;
		}
		settings(e) {
			if (this.isAutomatic || this.preview || !e.user?.is_admin) return b;
			let { answer: t } = this;
			if (typeof t != "object" || !t.config || t.source === "strategy") return b;
			let { config: n } = t;
			return y`<button
      class="settings"
      aria-label=${w(e, "dashboard_settings")}
      title=${w(e, "dashboard_settings")}
      @click=${() => (
			// src/strategy/settings-dialog.ts
			function(e, t, n) {
				if (m0().querySelector("fh-settings-dialog")) return;
				let r = document.createElement("fh-settings-dialog");
				Object.assign(r, {
					hass: e,
					urlPath: t,
					opened: n
				}), m0().appendChild(r);
			})(e, this.urlPath ?? null, n)}
    >
      <ha-icon icon="mdi:cog-outline"></ha-icon>
    </button>`;
		}
		chipRow(e, t) {
			let n = this.config?.hide_chips ?? [], r = t.filter((e) => !n.includes(e.name));
			return r.length === 0 && n.length > 0 ? b : y`<div class="chips">${r.map((t) => this.chip(e, t))}</div>`;
		}
		chip(e, t) {
			let n = t.widest ? y`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = y`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i, action: a } = t, o = a?.run ?? (i && (() => this.popup(i))), [s, c] = [N(this.dashboard), P(e)], l = t.kind && (s === "lamplight" || s === "rooms") ? hv(ls[t.kind][c], s, c) : "", u = `chip surface ${t.isWarning ? "warning" : ""} ${t.isReserved ? "reserved" : ""}`;
			return o ? y`<button
          class=${u}
          style=${l}
          aria-label=${a?.label ?? b}
          title=${a?.label ?? b}
          ?disabled=${t.isIdle}
          @click=${o}
        >
          ${r}
        </button>` : y`<span class=${u} style=${l}>${r}</span>`;
		}
		lit(e) {
			return nx(e, (e) => e.lights, this.home(e));
		}
		reports(e) {
			let { dashboard: t } = this, n = this.home(e), r = this.discovery(e), { items: i } = r, a = wl(e, n), { isQuietButOpen: o } = v3(e, t, {
				topic: "home",
				...i
			}, /* @__PURE__ */ new Date()), s = o ? void 0 : this.untold(e, r), c = s && this.deviceChip(e, s), l = (t) => H(e, t) !== void 0, u = (t) => pu(e.states[t]), d = r2(r);
			if (t.topics?.hide?.includes("security")) {
				let i = n.rooms.flatMap(({ openings: e }) => e), s = n.problems.filter(u), f = {
					topic: "security",
					household: [],
					security: r.building
				};
				return {
					problems: s,
					openings: i.filter(u),
					batteries: a,
					rest: c,
					isGoodButOpen: o && s.length + a.length === 0 && [...n.problems, ...i].every(l) && v3(e, t, f, /* @__PURE__ */ new Date()).isQuiet && d.every((t) => H(e, t) === "off")
				};
			}
			let f = e2(e, t, i.security), { openings: p } = f, m = t2(e, f).flatMap(({ entities: e }) => e), h = d.filter((e) => !l(e)), g = [...a2(f), ...h], _ = this.config?.hide_chips?.includes("device"), v = new Set(_ ? [] : s?.saidSilent);
			return {
				problems: m,
				openings: [...i2(f), ...d.filter(u)],
				batteries: a,
				rest: c,
				isGoodButOpen: o && m.length + a.length + h.length === 0,
				operable: p.some(({ canOperate: e }) => e) ? {
					total: p.length + d.length,
					silent: g,
					isSilenceSaid: g.every((e) => v.has(e)),
					hasUnreachable: h.length > 0 || p.some(({ isUnreachable: e }) => e)
				} : void 0
			};
		}
		topicsWithTile({ layout: e }) {
			let t = this.isAutomatic ? "unknown" : this.answer;
			if (t === "pending") return;
			let n = typeof t == "object" ? t.byHand?.topicTiles : void 0;
			return n ? [...n].filter(T3) : e.tiles.map(({ topic: e }) => e);
		}
		untold(e, t) {
			let n = this.topicsWithTile(t);
			return n && y3(e, this.dashboard, t, n, /* @__PURE__ */ new Date(), this.hasHintsCard);
		}
		deviceChip(e, { figure: t, counted: n, title: r, topic: i, entities: a }) {
			let { icon: o } = w3[i];
			return {
				name: "device",
				icon: o,
				text: t,
				widest: n && tx(e, n.text, n.count),
				target: {
					title: w(e, r),
					icon: o,
					entities: a
				}
			};
		}
		homeChips(e) {
			let t = this.home(e), n = this.lit(e), r = this.reports(e), { problems: i, openings: a, batteries: o, rest: s, isGoodButOpen: c, operable: l } = r, u = [], d = (t, n, r, i, a, o) => {
				let s = a.length;
				s !== 0 && u.push({
					name: t,
					icon: i,
					kind: o,
					isWarning: o === void 0,
					text: w(e, n, { count: s }),
					widest: tx(e, n, s),
					target: {
						title: w(e, r, { count: s }),
						icon: i,
						entities: a,
						kind: o
					}
				});
			}, f = t.weather ? e.states[t.weather] : void 0, p = f?.attributes.temperature;
			f && typeof p == "number" && u.push({
				name: "weather",
				icon: ix[f.state] ?? "mdi:weather-partly-cloudy",
				kind: "media",
				text: `${vu(e, p)} ${e.formatEntityState?.(f) ?? ""}`.trim(),
				target: { entityId: f.entity_id }
			});
			let { hasHintsCard: m } = this;
			m && this.hintsBelow.isBelow && u.push(this.hintsChip(e)), m || d("problems", "count_problems", "title_problems", "mdi:alert-outline", i), u.push(...this.lightsChip(e, n)), l ? u.push(this.openingsChip(e, r, l)) : d("openings", "count_open", "title_open", E8, a, "cover"), s && u.push(s), m === !1 && d("batteries", "count_batteries_low", "title_batteries_low", "mdi:battery-alert-variant-outline", o);
			let h = c && a.length === 0;
			return !l && h && !m && u.push(ex(e)), this.hasPeople && u.push(...this.peopleChip(e)), Sv(e) && u.push({
				name: "dark_mode",
				icon: "mdi:theme-light-dark",
				text: "",
				action: {
					label: w(e, P(e) === "dark" ? "switch_to_light" : "switch_to_dark"),
					run: () => function(e, t) {
						let n = {
							...t.selectedTheme,
							dark: P(t) === "light"
						};
						e.dispatchEvent(new CustomEvent("settheme", {
							detail: n,
							bubbles: !0,
							composed: !0
						}));
					}(this, e)
				}
			}), !l && a.length === 0 && m && u.push({
				...ex(e),
				isReserved: !h
			}), u;
		}
		openingsChip(e, { openings: t, isGoodButOpen: n }, { total: r, silent: i, isSilenceSaid: a, hasUnreachable: o }) {
			let s = this.config?.hide_chips?.includes("all_good"), c = n && !s, l = [
				Ci(e, "count_open", r),
				...c || this.hasHintsCard && !s ? [w(e, "all_good")] : [],
				...o ? [Ci(e, "count_not_reachable", r)] : []
			].join("\n");
			if (c && t.length === 0) return {
				...ex(e),
				widest: l
			};
			let u = t.length === 0 && !a, d = u ? "mdi:help-circle-outline" : E8, f = u ? i : t;
			return {
				name: "openings",
				icon: d,
				kind: "cover",
				text: w(e, u ? "count_not_reachable" : "count_open", { count: f.length }),
				widest: l,
				isIdle: f.length === 0,
				target: {
					title: w(e, u ? "title_not_reachable" : "title_open"),
					icon: d,
					entities: f,
					kind: "cover"
				}
			};
		}
		peopleChip(e) {
			let t = Sy(e, this.discovery(e), this.presence.checks), n = function(e, t) {
				let n = (e) => t.filter(({ is: t }) => t === e).length, [r, i] = [n("home"), n("unsure")];
				if (i === t.length || n("checking") > 0) return;
				if (t.length === 1) {
					let { id: n } = t[0].person, i = G(e.states[n], n);
					return w(e, r ? "name_at_home" : "name_away", { name: i });
				}
				let a = w(e, "count_at_home", { count: r });
				return i > 0 ? `${a} · ${w(e, "count_unsure", { count: i })}` : r > 0 ? a : w(e, "nobody_home");
			}(e, t), r = t.length === 1 ? "mdi:account-outline" : "mdi:account-multiple-outline";
			return n ? [{
				name: "people",
				icon: r,
				kind: "cover",
				text: n
			}] : [];
		}
		hintsChip(e) {
			let [t, n] = [this.home(e), this.discovery(e)], { length: r } = u3({
				hass: e,
				config: this.dashboard,
				home: t,
				discovery: n,
				now: /* @__PURE__ */ new Date()
			}), i = w(e, "count_hints", { count: r });
			return {
				name: "hints",
				icon: "mdi:bell-alert-outline",
				isWarning: r > 0,
				text: i,
				widest: Ci(e, "count_hints", p3(t, n)),
				isIdle: r === 0,
				action: {
					label: i,
					run: () => s1()?.showHints()
				}
			};
		}
		lightsChip(e, t) {
			let n = this.home(e).rooms.flatMap((e) => e.lights).length;
			if (n === 0) return [];
			let r = "mdi:lightbulb-group-outline", i = t.length;
			return [{
				name: "lights",
				icon: r,
				text: w(e, "lights_on", { count: i }),
				widest: Ci(e, "lights_on", n),
				isIdle: i === 0,
				kind: "light",
				target: {
					title: w(e, "title_lights_on", { count: i }),
					icon: r,
					entities: t,
					kind: "light",
					allOff: !0
				}
			}];
		}
		roomChips(e, t) {
			let n = [], r = bu(e, t.temperature);
			r !== void 0 && t.temperature && n.push({
				name: "temperature",
				icon: "mdi:thermometer",
				kind: "media",
				text: vu(e, r),
				target: { entityId: t.temperature }
			});
			let i = bu(e, t.humidity);
			i !== void 0 && t.humidity && n.push({
				name: "humidity",
				icon: "mdi:water-outline",
				kind: "media",
				text: `${Math.round(i)} %`,
				target: { entityId: t.humidity }
			});
			let a = t.presence.find((t) => pu(e.states[t]));
			return a && n.push({
				name: "presence",
				icon: "mdi:motion-sensor",
				kind: "cover",
				text: w(e, "presence_on"),
				target: { entityId: a }
			}), n;
		}
	}, ix = {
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
}));
// src/core/card-actions.ts
function ox(e, t, n) {
	let r = U(t), i = cx[r];
	i ? e.callService(r, i, { entity_id: t }) : n();
}
function sx(e, t) {
	let { entityId: n, action: r, automatic: i, openPopup: a } = t;
	if (!r) return i();
	if (r.action !== "none") {
		if (r.action === "more-info") return a(typeof r.entity == "string" ? r.entity : n);
		e.dispatchEvent(new CustomEvent("hass-action", {
			detail: {
				config: {
					entity: n,
					tap_action: r
				},
				action: "tap"
			},
			bubbles: !0,
			composed: !0
		}));
	}
}
var cx, lx = e((() => {
	W(), cx = {
		light: "toggle",
		scene: "turn_on",
		script: "turn_on",
		button: "press",
		input_button: "press"
	};
})), ux, dx, fx, px, mx, hx, gx, _x, vx, yx, bx, xx, Sx, Cx = e((() => {
	_a(), ux = [
		255,
		255,
		255
	], dx = {
		base: [
			255,
			243,
			220
		],
		ground: ["#fff8ea", "#ffeccb"],
		text: "#2a1a08",
		soft: "#3a280c"
	}, fx = [
		255,
		220,
		168
	], px = 1.25, mx = 5, hx = [8, 17], gx = {
		text: "#15181c",
		soft: "#262c33"
	}, _x = 1.6, vx = [
		92,
		50,
		8
	], yx = 62, bx = 6, xx = [[.55, 38], [.16, 72]], Sx = (e) => Math.round(e * 1e3) / 1e3;
}));
function wx({ color: e, style: t, mode: n, isLit: r, lamps: i, themeColor: a }) {
	let o = O(e);
	if (!o) return "";
	if (t === "rooms") return (
	// src/core/room-look.ts
	function(e, t, n) {
		let { text: r, soft: i } = n5[t], { base: a, rest: o, lit: s } = e5[t], c = (t, n) => ua(k(e, t, O(n)), O(i), Tx);
		if (!n) {
			let t = c(o, a), n = {
				surface: M(t),
				text: r,
				"text-soft": i,
				"accent-text": r
			};
			return r5({
				...n,
				"icon-rest": i5(e, [t], Ex)
			});
		}
		let [l, u] = s.map((e) => c(e, t5[t]));
		return r5({
			"surface-on": `linear-gradient(155deg, ${M(l)}, ${M(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": i5(e, [l, u], Ex)
		});
	})(o, n, r);
	if (t !== "lamplight") return "";
	if (!r) return r5({ "icon-rest": i5(o, [O(e5[n].base)], Ex) });
	let { surface: s, text: c, soft: l } = function(e, t) {
		let n = t && ua(t, ux, _x), { base: r, ground: i, text: a, soft: o } = n ? function(e) {
			let [t, n] = hx.map((t) => M(k(e, t, ux)));
			return {
				...gx,
				base: ux,
				ground: [t, n]
			};
		}(n) : dx, s = 1 / Math.max(1, e.filter(Boolean).length / 2);
		return {
			surface: [...e.flatMap((e, t) => {
				let i = e && (n ?? O(e.color));
				if (!i) return [];
				let { brightness: a } = e, c = k(i, yx, r), l = ua(n ? c : (
				// src/core/lamp-light.ts
				function(e) {
					for (let t = 100; t > 0; t -= mx) {
						let n = k(e, t, fx);
						if (A(n, ux) >= px) return n;
					}
					return fx;
				})(c), O(o), bx).join(", "), u = `${Sx(60 + .4 * a)}% ${Sx(85 + .5 * a)}%`, d = 1 - (1 - (50 + .35 * a) / 100) ** s, f = [
					`rgba(${l}, ${Sx(d)})`,
					...xx.map(([e, t]) => `rgba(${l}, ${Sx(d * e)}) ${t}%`),
					`rgba(${l}, 0)`
				];
				return `radial-gradient(${u} at ${vx[t % vx.length]}% -12%, ${f.join(", ")})`;
			}), `linear-gradient(200deg, ${i.join(", ")})`].join(", "),
			text: a,
			soft: o
		};
	}(i, a);
	return r5({
		"surface-on": s,
		"text-on": c,
		"text-soft-on": l,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": c,
		"icon-on": c
	});
}
var Tx, Ex, e5, t5, n5, r5, i5, a5 = e((() => {
	_a(), Cx(), Tx = 4.5, Ex = 3, e5 = {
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
	}, t5 = {
		light: "#ffffff",
		dark: "#23262c"
	}, n5 = {
		light: {
			text: "#15181c",
			soft: "#4b535d"
		},
		dark: {
			text: "#f2f4f6",
			soft: "#c3cad2"
		}
	}, r5 = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), i5 = (e, t, n) => M(t.reduce((e, t) => ua(e, t, n), e));
})), o5, s5 = e((() => {
	_a();
}));
// src/core/main-room.ts
function c5(e, t) {
	let n = e.room_order?.length ? t[0] : t.reduce((e, t) => l5(t) > l5(e) ? t : e, t[0]);
	return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
		room: e,
		wide: e === n
	}));
}
var l5, u5 = e((() => {
	l5 = (e) => [
		e.lights,
		e.climates,
		e.covers,
		e.media,
		e.devices
	].flat().length;
}));
function d5(e) {
	let t = i0(e);
	return typeof t == "object" && t.config || T7;
}
function f5(e) {
	let t = d5(e);
	return c5(t, C7(e, t).rooms).map(({ room: e }) => e);
}
function p5(e) {
	let t = bl(e, d5(e).topics), n = Object.keys(e.states).filter((n) => {
		let r = e.entities[n];
		return !r?.hidden && !r?.entity_category && !t.has(n);
	});
	return n.find((e) => U(e) === "light") ?? n.find((e) => su.includes(U(e)));
}
var m5, h5, g5 = e((() => {
	V(), T(), u5(), p0(), W(), $(), m5 = [
		"room",
		"entity",
		"devices",
		"heading",
		"header",
		"active",
		"hints"
	], h5 = (e) => ({
		type: `fh-${e}-card`,
		get name() {
			return w({ language: document.documentElement.lang }, `card_${e}_name`);
		},
		get description() {
			return w({ language: document.documentElement.lang }, `card_${e}_description`);
		},
		preview: !0
	});
})), _5, v5, y5, b5, x5, S5, C5, w5 = e((() => {
	S(), xv(), lx(), dl(), z(), T(), D(), a5(), s5(), F(), W(), $(), s8(), g5(), _5 = 3, v5 = 5, y5 = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, b5 = (e) => e.devices.filter((e) => y5.test(e)), x5 = (e) => [
		e.lights,
		e.media,
		e.climates,
		e.covers,
		e.openings,
		e.presence
	], S5 = (e, t, n) => (
	// src/cards/room-card.ts
	function(e, t, n) {
		let r = (t) => Number(!pu(e.states[t])), i = x5(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
		return [...a, ...o].slice(0, n);
	})(e, t, n ? v5 : _5).map((e) => ({ entity: e })), C5 = class extends Q {
		static {
			this.styles = [
				Z,
				a8,
				l`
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
        gap: 8px;
        min-height: 28px;
        font-weight: 600;
      }
      /* A state of any length stays inside the tile. */
      .temperature {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .open {
        margin-top: auto;
      }
      .name {
        font-size: 17px;
        hyphens: auto;
        overflow-wrap: break-word;
      }
      /* Our own words are never cut: a long one takes a second line, which then is always there. */
      .words {
        display: grid;
      }
      .words > * {
        grid-area: 1 / 1;
        white-space: normal;
      }
      .words > [data-text]::after {
        content: attr(data-text);
        visibility: hidden;
      }
      .icons {
        display: flex;
        gap: 8px;
        z-index: 1;
        pointer-events: none;
      }
      .icons.own {
        flex-wrap: wrap;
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
      /* Own buttons have further rows to go to; only a very small phone may shrink them, too. */
      @media (min-width: 360px) {
        .own .device {
          min-width: 36px;
        }
      }
      .device:active {
        scale: 0.92;
      }
      .device.missing {
        opacity: 0.5;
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
    `
			];
		}
		static getStubConfig(e) {
			let [t] = f5(e);
			return t ? { room: t.id } : {};
		}
		static getConfigElement() {
			return w7("room");
		}
		setConfig(e) {
			Tc(e, {
				room: "text",
				wide: "flag",
				name: "text",
				icon: "text",
				color: "color",
				subtitle: "text",
				subtitle_entity: "entity",
				subtitle_attribute: "text",
				hide_subtitle: "flag",
				value_entity: "entity",
				value_attribute: "text",
				hide_value: "flag",
				buttons: "buttons",
				hide_buttons: "flag",
				tap_action: "action"
			}), super.setConfig(e);
		}
		getGridOptions() {
			return {
				columns: this.config?.wide ? 12 : 6,
				rows: "auto",
				min_columns: 3
			};
		}
		room(e) {
			let t = this.home(e).rooms.find((e) => e.id === this.config?.room);
			if (!t) return;
			let { name: n, icon: r, color: i } = this.config;
			return {
				...t,
				name: n || t.name,
				icon: r || t.icon,
				color: el(i) || t.color
			};
		}
		watched(e) {
			let t = this.room(e);
			if (!t) return [];
			let { value_entity: n, subtitle_entity: r, buttons: i } = this.config, a = [
				n,
				r,
				...(i ?? []).map(L)
			], o = [t.temperature, t.humidity];
			return [
				...x5(t).flat(),
				...b5(t),
				...o,
				...a
			].filter((e) => e !== void 0);
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return b;
			let n = this.room(e);
			if (!n) return this.missingRoom(e, t.room);
			t.tap_action || this.answer;
			let r = n.lights.some((t) => pu(e.states[t])), [i, a] = [N(this.dashboard), P(e)], o = n.lights.map((t) => function(e, t) {
				let n = pu(e) ? fv(e, "lamplight", t) : void 0;
				return n === void 0 ? void 0 : {
					color: n,
					brightness: hu(e) ?? 100
				};
			}(e.states[t], a)), s = wx({
				color: n.color,
				style: i,
				mode: a,
				isLit: r,
				lamps: o,
				themeColor: this.dashboard.theme_color ? function() {
					let e = getComputedStyle(document.documentElement).getPropertyValue("--primary-color").trim();
					return e !== o5?.text && (o5 = {
						text: e,
						color: O(e) ?? (
						// src/core/theme-color.ts
						function(e) {
							if (!globalThis.CSS?.supports?.("color", e)) return;
							let t = document.createElement("canvas");
							t.width = t.height = 1;
							let n = t.getContext("2d");
							if (!n) return;
							n.fillStyle = e, n.fillRect(0, 0, 1, 1);
							let [r, i, a, o] = n.getImageData(0, 0, 1, 1).data;
							return o ? [
								r,
								i,
								a
							] : void 0;
						})(e)
					}), o5.color;
				}() : void 0
			});
			return y`<div class="surface ${r ? "on" : ""}" style=${s} lang=${C(e)}>
      ${i === "rooms" ? y`<ha-icon class="mark" aria-hidden="true" .icon=${n.icon}></ha-icon>` : b}
      <div class="top">
        <span class="icon">
          <ha-icon .icon=${n.icon}></ha-icon>
        </span>
        <span class="temperature">${this.value(e, n)}</span>
      </div>
      <button class="open cover" @click=${(t) => this.tap(t, e, n)}>
        <span class="name">${n.name}</span>
        ${t.hide_subtitle ? b : this.subtitle(e, n)}
      </button>
      ${t.hide_buttons ? b : this.icons(e, n, r)}
    </div>`;
		}
		missingRoom(e, t) {
			let n = "room_missing";
			return t && (n = e.areas[t] ? "room_empty" : "room_unknown"), o8(e, n);
		}
		value(e, t) {
			let { hide_value: n, value_entity: r, value_attribute: i } = this.config;
			if (n) return;
			if (r) return Ec(e, r, i);
			let a = bu(e, t.temperature);
			return a === void 0 ? void 0 : vu(e, a);
		}
		subtitle(e, t) {
			let { subtitle: n, subtitle_entity: r, subtitle_attribute: i } = this.config;
			if (n || r) {
				let t = n || Ec(e, r, i);
				return y`<span class="label">${t}</span>`;
			}
			return y`<span class="words">
      <span class="label">${function(e, t) {
				let n = (t) => t.filter((t) => pu(e.states[t])), r = n(t.lights).length;
				if (r > 0) return w(e, "lights_on", { count: r });
				let i = n(t.climates).map((t) => e.states[t]);
				if (i.length > 0) {
					let t = i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : ""))));
					return w(e, t ? "heating_on" : "climate_on");
				}
				if (n(t.media).length > 0) return w(e, "media_on");
				let a = n(b5(t)).length;
				return a > 0 ? w(e, "devices_on", { count: a }) : w(e, "all_off");
			}(e, t)}</span>
      ${function(e, t) {
				let n = (t, n) => Ci(e, t, Math.max(n.length, 9)).split("\n");
				return [
					w(e, "all_off"),
					...n("lights_on", t.lights),
					w(e, "heating_on"),
					w(e, "climate_on"),
					w(e, "media_on"),
					...n("devices_on", b5(t))
				];
			}(e, t).map((e) => y`<span class="label" aria-hidden="true" data-text=${e}></span>`)}
    </span>`;
		}
		tap(e, t, n) {
			sx(e.currentTarget, {
				action: this.config.tap_action,
				automatic: () => this.openRoom(t, n),
				openPopup: (e) => e ? this.popup({ entityId: e }) : this.listDevices(t, n)
			});
		}
		openRoom(e, t) {
			let { answer: n } = this;
			(typeof n == "object" ? n.hasRoomPage(t.id) : this.ownDashboard !== void 0) ? oa(this, ca(t.id)) : this.listDevices(e, t);
		}
		listDevices(e, t) {
			let n = gl(t).map(({ title: t, entities: n }) => ({
				title: w(e, t),
				entities: n
			})), r = n.flatMap((e) => e.entities);
			this.popup({
				title: t.name,
				icon: t.icon,
				entities: r,
				groups: n
			});
		}
		icons(e, t, n) {
			let { buttons: r, wide: i } = this.config, a = (r ?? []).map((e) => typeof e == "string" ? { entity: e } : e), o = a.length > 0, s = o ? a : S5(e, t, i === !0), c = n && N(this.dashboard) !== "sky" ? "light" : P(e);
			return y`<div class="icons ${o ? "own" : ""}">
      ${s.map((n) => this.icon(e, n, t, c))}
    </div>`;
		}
		icon(e, { entity: t, icon: n, tap_action: r }, i, a) {
			let o = e.states[t], s = N(this.dashboard), c = () => this.popup({ entityId: t });
			return y`<button
      class="device ${Eu(t) && pu(o) ? "active" : ""} ${o ? "" : "missing"}"
      style=${hv(fv(o, s, a, i), s, a)}
      aria-label="${G(o, t)}: ${_u(e, o)}"
      @click=${(n) => {
				o && sx(n.currentTarget, {
					entityId: t,
					action: r,
					automatic: () => ox(e, t, c),
					openPopup: (e = t) => this.popup({ entityId: e })
				});
			}}
      @contextmenu=${(e) => {
				e.preventDefault(), o && c();
			}}
    >
      <ha-icon .icon=${o ? n || mu(o).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
		}
	};
})), 
// src/cards/editor/descriptions.ts
T5 = /* @__PURE__ */ t({ DESCRIPTIONS: () => x7 }), E5, e7, t7, n7, r7, i7, a7, o7, s7, c7, l7, u7, d7, f7, p7, m7, h7, g7, _7, v7, y7, b7, x7, S7 = e((() => {
	xv(), dl(), _a(), z(), J(), V(), T(), F(), $(), ax(), w5(), sv(), E5 = [
		"more-info",
		"navigate",
		"url",
		"perform-action",
		"assist",
		"none"
	], e7 = ["toggle", ...E5], t7 = {
		weather: "weather",
		hints: "chip_hints",
		problems: "chip_problems",
		lights: "lights",
		openings: "chip_openings",
		device: "chip_device",
		batteries: "chip_batteries",
		temperature: "chip_temperature",
		humidity: "chip_humidity",
		presence: "chip_presence",
		all_good: "all_good",
		people: "chip_people",
		dark_mode: "chip_dark_mode"
	}, n7 = (e, t, n) => ({
		name: e,
		label: t,
		helper: n,
		selector: { boolean: {} }
	}), r7 = (e) => e.rooms.map(({ id: e, name: t }) => ({
		value: e,
		label: t
	})), i7 = (e, t, n, r, i) => {
		let a = {
			name: t,
			label: r,
			helper: i,
			selector: { entity: {} }
		};
		return e[t] ? [a, {
			name: n,
			label: "attribute",
			helper: "attribute_note",
			selector: { attribute: {} },
			context: { filter_entity: t }
		}] : [a];
	}, a7 = (e, t) => ({ object: {
		multiple: !0,
		label_field: "entity",
		fields: {
			entity: {
				label: w(e, "entity"),
				selector: { entity: {} },
				required: !0
			},
			...Object.fromEntries(Object.entries(t).map(([t, { label: n, helper: r, selector: i }]) => [t, {
				label: w(e, n),
				description: r && w(e, r),
				selector: i
			}]))
		}
	} }), o7 = (e, t) => {
		let n = e[t];
		if (!Array.isArray(n)) return e;
		let r = n.map((e) => typeof e == "string" ? { entity: e } : e);
		return {
			...e,
			[t]: r
		};
	}, s7 = (e, t) => {
		let n = el(e.color ?? t);
		return {
			...e,
			color: typeof n == "string" ? O(n) : void 0
		};
	}, c7 = (e) => "color" in e ? {
		...e,
		color: el(e.color)
	} : e, l7 = (e) => e.color ? [{
		label: "automatic_color",
		icon: "mdi:palette-outline",
		change: { color: void 0 }
	}] : [], u7 = (e, t, n, r) => {
		let [i, a] = [`${r}_entity`, `${r}_attribute`];
		if (!(i in t)) return t;
		let o = e.states[String(t[i])]?.attributes ?? {};
		return String(n[a]) in o ? t : {
			...t,
			[a]: void 0
		};
	}, d7 = {
		fields: (e, t, n) => [
			{
				name: "room",
				label: "room",
				helper: "room_note",
				selector: { select: {
					mode: "dropdown",
					options: r7(n)
				} },
				required: !0
			},
			n7("wide", "wide"),
			{
				name: "name",
				label: "name",
				helper: "as_room",
				selector: { text: {} }
			},
			{
				name: "icon",
				label: "icon",
				helper: "as_room",
				selector: { icon: {} }
			},
			{
				name: "color",
				label: "room_color",
				helper: "room_color_note",
				selector: { color_rgb: {} }
			},
			{
				name: "subtitle",
				label: "subtitle",
				helper: "subtitle_note",
				selector: { text: {} }
			},
			...i7(t, "subtitle_entity", "subtitle_attribute", "subtitle_entity", "subtitle_entity_note"),
			n7("hide_subtitle", "hide_subtitle"),
			...i7(t, "value_entity", "value_attribute", "value_entity", "value_note"),
			n7("hide_value", "hide_value"),
			{
				name: "buttons",
				label: "buttons",
				selector: a7(e, {
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					},
					tap_action: {
						label: "tap",
						helper: "tap_button_note",
						selector: { ui_action: { actions: e7 } }
					}
				})
			},
			n7("hide_buttons", "hide_buttons"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_room_note",
				selector: { ui_action: { actions: E5 } }
			}
		],
		toForm: (e, t, n) => s7(o7(t, "buttons"), n.rooms.find(({ id: e }) => e === t.room)?.color),
		fromForm: (e, t, n) => {
			let r = u7(e, c7(t), n, "value");
			return u7(e, r, n, "subtitle");
		},
		actions: (e, t, n) => [...function(e, t, n) {
			if (Array.isArray(t.buttons) && t.buttons.length > 0) return [{
				label: "buttons_automatic",
				icon: "mdi:restore",
				change: { buttons: void 0 }
			}];
			let r = n.rooms.find(({ id: e }) => e === t.room), i = r ? S5(e, r, t.wide === !0) : [];
			return i.length === 0 ? [] : [{
				label: "buttons_take_over",
				icon: "mdi:playlist-edit",
				change: { buttons: i }
			}];
		}(e, t, n), ...l7(t)]
	}, f7 = {
		fields: () => [
			{
				name: "entity",
				label: "entity",
				selector: { entity: {} },
				required: !0
			},
			{
				name: "name",
				label: "name",
				helper: "device_name_note",
				selector: { text: {} }
			},
			n7("full_name", "full_name", "full_name_note"),
			{
				name: "icon",
				label: "icon",
				helper: "as_device",
				selector: { icon: {} }
			},
			{
				name: "color",
				label: "color",
				helper: "device_color_note",
				selector: { color_rgb: {} }
			},
			n7("hide_control", "hide_control", "hide_control_note"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_device_note",
				selector: { ui_action: {
					actions: e7,
					default_action: "more-info"
				} }
			}
		],
		toForm: (e, t, n, r) => {
			let i = String(t.entity), a = ec(r) ? "lamplight" : r, o = fv(e.states[i], a, P(e), El(e, n, i));
			return s7(t, o);
		},
		fromForm: (e, t) => c7(t),
		actions: (e, t) => l7(t)
	}, p7 = (e) => typeof e == "object" && !!e && Object.keys(e).join() === "entity", m7 = ({ robots: e, entities: t }) => e === !0 && !t, h7 = {
		fields: (e, t) => [
			{
				name: "entities",
				label: "devices",
				selector: a7(e, {
					name: {
						label: "name",
						helper: "device_name_note",
						selector: { text: {} }
					},
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					}
				}),
				required: !m7(t)
			},
			n7("robots", "robots", "robots_note"),
			n7("full_name", "full_name", "full_name_note")
		],
		toForm: (e, t) => ({
			...o7(t, "entities"),
			robots: m7(t)
		}),
		fromForm: (e, t, n) => {
			if ("robots" in t) return {
				...t,
				entities: t.robots ? void 0 : n.entities ?? []
			};
			if (!("entities" in t)) return t;
			let r = Array.isArray(t.entities) ? ov(t.entities) : [];
			return r.length === 0 && m7(n) ? {
				...t,
				entities: void 0
			} : {
				...t,
				robots: void 0,
				entities: r.map((e) => p7(e) ? e.entity : e)
			};
		}
	}, g7 = ({ exclude: e }) => Array.isArray(e) ? e.filter(bc) : [], _7 = {
		fields: (e, t, n, r) => [{
			name: "areas",
			label: "rooms",
			helper: "areas_note",
			selector: { select: {
				mode: "dropdown",
				multiple: !0,
				options: function(e, t, n) {
					let r = /* @__PURE__ */ new Set([...t.rooms.map(({ id: e }) => e), ...s_(X(e, n)).map(l_)]);
					return _l(e, n).filter(({ area_id: e }) => r.has(e)).map((e) => ({
						value: e.area_id,
						label: cu(n, e)
					}));
				}(e, n, r)
			} }
		}, {
			name: "exclude",
			label: "exclude",
			selector: { entity: { multiple: !0 } }
		}],
		toForm: (e, t) => ({
			...t,
			exclude: g7(t).map(L)
		}),
		fromForm: (e, t, n) => {
			if (!Array.isArray(t.exclude)) return t;
			let r = new Map(g7(n).map((e) => [L(e), e]));
			return {
				...t,
				exclude: t.exclude.map((e) => r.get(e) ?? e)
			};
		}
	}, v7 = { fields: (e, t, n) => {
		let r = !!t.room, i = (r ? S8 : x8).map((t) => ({
			value: t,
			label: w(e, t7[t])
		}));
		return [
			{
				name: "room",
				label: "room",
				helper: "header_room_note",
				selector: { select: {
					mode: "dropdown",
					options: r7(n)
				} }
			},
			{
				name: "title",
				label: "title",
				helper: r ? "as_room" : "greeting_note",
				selector: { text: {} }
			},
			...r ? [] : [n7("hide_date", "hide_date")],
			{
				name: "hide_chips",
				label: "hide_chips",
				helper: "hide_chips_note",
				selector: { select: {
					mode: "list",
					multiple: !0,
					options: i
				} }
			}
		];
	} }, y7 = { fields: () => [{
		name: "heading",
		label: "heading",
		selector: { text: {} },
		required: !0
	}, {
		name: "icon",
		label: "icon",
		selector: { icon: {} }
	}] }, b7 = {
		note: "hints_card_note",
		fields: () => []
	}, x7 = {
		room: d7,
		entity: f7,
		devices: h7,
		active: _7,
		header: v7,
		heading: y7,
		hints: b7
	};
}));
function C7(e, t) {
	let n = E7.get(t);
	if (n?.hass === e) return n.home;
	if (n && (
	// src/cards/base-card.ts
	function(e, t) {
		if (e.entities !== t.entities || e.devices !== t.devices || e.areas !== t.areas) return !1;
		let n = Object.keys(t.states);
		return n.length !== e.ids.length || n.some((t, n) => t !== e.ids[n]) ? !1 : e.deciding.every(([e, n]) => {
			let r = t.states[e];
			return r === n || t9(r) === t9(n);
		});
	})(n, e)) return n.hass = e, n.deciding = n.deciding.map(([t]) => [t, e.states[t]]), n.home;
	let r = Cl(e, t), { entities: i, devices: a, areas: o, states: s } = e, c = Object.keys(s), l = c.filter((e) => e9.test(e)).map((e) => [e, s[e]]);
	return E7.set(t, {
		hass: e,
		entities: i,
		devices: a,
		areas: o,
		ids: c,
		deciding: l,
		home: r
	}), r;
}
async function w7(e) {
	let [{ cardEditor: t }, { DESCRIPTIONS: n }] = await Promise.all([Promise.resolve().then(() => (dv(), cv)), Promise.resolve().then(() => (S7(), T5))]);
	return t(n[e]);
}
var T7, E7, e9, t9, X, Z, n9, r9, Q, $ = e((() => {
	S(), J(), l1(), V(), D(), b1(), p0(), F(), g0(), T7 = { type: "custom:full-house" }, E7 = /* @__PURE__ */ new WeakMap(), e9 = /^(light|switch|person|group|binary_sensor|device_tracker)\./, t9 = ({ attributes: e }) => [
		e.entity_id,
		e.device_trackers,
		e.source_type,
		e.mac
	].join(";"), X = (e, t) => t_(e, t, C7(e, t)), Z = l`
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
  /* The page was there already and is only drawn anew, such as after a change was saved. */
  :host([redrawn]) {
    animation: none;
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
  /* The whole card has the accent, so controls on it take the colour of its text. */
  :host(:is([look="focus"], [look="theme"])) .surface.on {
    --fh-accent: var(--fh-surface-on);
    --fh-accent-text: var(--fh-text-on);
    --fh-fill: var(--fh-text-on);
    --fh-switch-on: var(--fh-text-on);
    --fh-switch-knob: var(--fh-surface-on);
    --fh-icon-on: var(--fh-text-on);
    --fh-round-on: var(--fh-text-on);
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
  /* Inside the card: on one that is on, the ring has the colour of the text and would vanish on a light page. */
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
`, n9 = 100, Q = class extends x {
		constructor(...e) {
			super(...e), this.page = "", this.isAnswerNew = !1, this.onAnswer = () => {
				this.isAutomatic || (this.isAnswerNew = !0, this.requestUpdate());
			};
		}
		static {
			this.properties = {
				hass: { attribute: !1 },
				config: { state: !0 },
				preview: { attribute: !1 },
				look: {
					type: String,
					reflect: !0
				}
			};
		}
		static {
			this.styles = Z;
		}
		connectedCallback() {
			super.connectedCallback(), this.urlPath = u1(), this.page = window.location.pathname;
			let e = r9?.page === this.page && performance.now() - r9.at < n9;
			this.toggleAttribute("redrawn", e), this.stopListening = w1(this.onAnswer), this.onAnswer(), this.hass && this.config && this.isLookKnown && ss(this.hass, this.dashboard);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.(), r9 = {
				page: this.page,
				at: performance.now()
			};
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
		get ownDashboard() {
			let e = this.config?.dashboard;
			return e === T7 ? void 0 : e;
		}
		get isAutomatic() {
			return this.ownDashboard !== void 0 && y1(this.ownDashboard);
		}
		get answer() {
			return this.hass ? i0(this.hass, this.urlPath) : "pending";
		}
		get hasHintsCard() {
			if (this.isAutomatic) return !0;
			let { answer: e } = this;
			if (e !== "pending") return e === "unknown" ? s1() !== void 0 : !e.byHand || e.byHand.hasHints;
		}
		get dashboard() {
			let { ownDashboard: e } = this;
			return e && this.isAutomatic ? e : t0(e, this.answer) ?? T7;
		}
		get isLookKnown() {
			return this.isAutomatic || this.answer !== "pending";
		}
		home(e) {
			return C7(e, this.dashboard);
		}
		discovery(e) {
			return X(e, this.dashboard);
		}
		roomOf(e, t) {
			return El(e, this.home(e), t);
		}
		hasPage(e) {
			if (this.isAutomatic) return !0;
			let { answer: t } = this;
			return typeof t != "object" || t.hasPage(e);
		}
		pageButton(e, t, n) {
			return this.hasPage(e) ? y`<button
      class="cover"
      aria-label=${n ?? b}
      @click=${() => oa(this, e)}
    >
      ${t}
    </button>` : y`<div>${t}</div>`;
		}
		popup(e) {
			this.hass && function(e, t, n) {
				h0?.isConnected || (h0 = document.createElement("fh-popup"), m0().appendChild(h0)), h0.hass = e, h0.open(t, n);
			}(this.hass, this.dashboard, e);
		}
		shouldUpdate(e) {
			if (!this.hass || !this.config) return !1;
			if (this.isAnswerNew || e.size !== 1 || !e.has("hass")) return !0;
			let t = e.get("hass"), n = this.hass;
			return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.selectedTheme !== n.selectedTheme || t.formatEntityState !== n.formatEntityState || this.drawn !== this.home(n) || this.watched(n).some((e) => t.states[e] !== n.states[e]);
		}
		willUpdate(e) {
			super.willUpdate(e), this.isAnswerNew = !1, this.preview && this.ownDashboard && function(e) {
				v1.delete(e);
			}(this.ownDashboard), this.look = N(this.dashboard), this.hass && (this.isLookKnown && ss(this.hass, this.dashboard), this.drawn = this.home(this.hass));
		}
		requestUpdate(e, t) {
			super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
				h0?.isConnected && h0.hass !== e && (h0.hass = e);
			}(this.hass), this.isConnected && this.config && this.isLookKnown && ss(this.hass, this.dashboard));
		}
	};
}));
S(), z();
var i9 = l`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--tile-min, max(140px, calc(50% - var(--fh-gap)))), 1fr)
    );
  }
`, a9 = (e, t, n, r = !1) => fn(n, L, (n) => {
	let { entity: i, name: a, icon: o } = typeof n == "string" ? { entity: n } : n;
	return y`<fh-entity-card
      .hass=${e}
      .config=${{
		type: "",
		entity: i,
		name: a,
		icon: o,
		full_name: r,
		dashboard: t
	}}
    ></fh-entity-card>`;
}), o9 = (...e) => y`<div class="devices">${a9(...e)}</div>`;
S(), dl(), z(), J(), h_(), T(), W(), r1(), $(), s8();
var r = class extends Q {
	static {
		this.styles = [
			Z,
			i9,
			a8,
			l`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	constructor() {
		super(), new Y(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return w7("active");
	}
	setConfig(e) {
		Tc(e, {
			areas: "areas",
			exclude: "entities"
		}), super.setConfig(e);
	}
	isChosen(e) {
		let { areas: t } = this.config ?? {};
		return !t?.length || e !== void 0 && t.includes(e);
	}
	excluded() {
		return R(this.config?.exclude ?? []);
	}
	devices(e) {
		let t = this.excluded();
		return this.home(e).rooms.filter(({ id: e }) => this.isChosen(e)).flatMap((e) => [
			...e.media,
			...e.climates,
			...e.devices.filter((e) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(e))
		]).filter((e) => !t.has(e));
	}
	machines(e) {
		let t = this.excluded();
		return s_(this.discovery(e)).filter((e) => this.isChosen(l_(e)) && !e.entities.some((e) => t.has(e)));
	}
	watched(e) {
		return [...this.machines(e).flatMap(({ entities: e }) => e), ...this.devices(e)];
	}
	render() {
		let { hass: e } = this;
		if (!e) return b;
		let { areas: t } = this.config ?? {};
		if (t?.length && !t.some((t) => e.areas[t])) return o8(e, "room_unknown");
		let n = this.machines(e), r = /* @__PURE__ */ new Date(), i = [...n.filter((t) => t1(e, t)), ...n.filter((t) => v_(e, t, r))], a = new Set(i.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), o = this.devices(e).filter((t) => pu(e.states[t]) && !du(e.states[t]) && !a.has(t));
		return i.length + o.length === 0 ? y`<div class="surface empty">${w(e, "nothing_active")}</div>` : y`<div class="devices">
      ${fn(i.map(({ program: e }) => e.state), (e) => e, (t) => y`<fh-appliance-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			dashboard: this.ownDashboard
		}}
          ></fh-appliance-card>`)}
      ${a9(e, this.ownDashboard, o, !0)}
    </div>`;
	}
};
// src/components/progress.ts
S();
var c9 = l`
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
function l9(e, t) {
	return t === void 0 ? y`<div class="progress unknown"></div>` : y`<div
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
S(), xv(), dl(), J(), h_(), F(), r1(), $();
var u9 = class extends Q {
	static {
		this.styles = [
			Z,
			c9,
			l`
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
        grid-template-columns: minmax(0, 1fr) fit-content(70%);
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
		super(), new Y(this);
	}
	setConfig(e) {
		wc(e, "entity"), Tc(e, { entity: "entity" }), super.setConfig(e);
	}
	machine(e) {
		return this.config && c_(this.discovery(e), this.config.entity);
	}
	watched(e) {
		return this.machine(e)?.entities ?? [];
	}
	render() {
		let { hass: e } = this, t = e && this.machine(e);
		if (!t) return b;
		let n = /* @__PURE__ */ new Date(), r = g_(e, t, n), { entity: i, name: a, figure: o, detail: s, progress: c, state: l } = r, [u, d] = [N(this.dashboard), P(e)], f = yv(r, e.states[i], u, d, this.roomOf(e, i)), p = n1(e, t, n);
		return y`<div class=${`surface ${l === "unreachable" ? "missing" : ""} ${p ? "on" : ""}`} style=${hv(f, u, d)}>
      <span class="icon"><ha-icon .icon=${r.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: i })}>
        <span class="name">${a}</span>
        <span class="figure">${o}</span>
        <span class="label">${s}</span>
      </button>
      ${t.program?.progress ? l9(a, c) : b}
    </div>`;
	}
};
dv(), S(), dl(), z(), J(), T(), $(), s8(), g5();
var d9 = 4, f9 = class extends Q {
	static {
		this.styles = [
			Z,
			i9,
			a8,
			l`
      p {
        margin: 0 4px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	static getStubConfig(e) {
		let [t] = f5(e);
		return { entities: ((t ? [
			t.lights,
			t.devices,
			...gl(t).map((e) => e.entities)
		] : []).find((e) => e.length > 0) ?? [p5(e)].filter((e) => e !== void 0)).slice(0, d9) };
	}
	static getConfigElement() {
		return w7("devices");
	}
	setConfig(e) {
		Tc(e, {
			entities: "devices",
			robots: "flag",
			full_name: "flag"
		}), e.robots || wc(e, "entities"), super.setConfig(e);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return this.items(e).map(L);
	}
	items(e) {
		let { entities: t, robots: n } = this.config ?? {};
		return t || !n ? t ?? [] : this.discovery(e).items.household.flatMap(({ ability: e, entities: t }) => e === "cleans" ? t : []);
	}
	withoutRobots(e) {
		return s_(this.discovery(e)).length > 0 ? this.preview ? o8(e, "no_robots") : b : y`<p lang=${C(e)}>${w(e, "no_devices_left")}</p>`;
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return b;
		let n = this.items(e);
		return n.length === 0 ? t.entities ? o8(e, "devices_missing") : this.withoutRobots(e) : o9(e, this.ownDashboard, n, t.full_name);
	}
}, 
// src/core/pending.ts
p9 = 5e3, m9 = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), p9), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
};
S(), fg(), W();
var h9 = class extends x {
	static {
		this.properties = {
			checked: { type: Boolean },
			label: { type: String },
			device: { attribute: !1 }
		};
	}
	static {
		this.styles = l`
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
		super(), this.pending = new m9(this), this.checked = !1, this.label = "";
	}
	get isOn() {
		return this.pending.value("on", Number(this.checked)) === 1;
	}
	willUpdate(e) {
		(e.has("checked") || e.has("device")) && this.pending.forget();
	}
	render() {
		return y`<button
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
function g9(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in ug) || e.state === "unavailable") return !1;
		let n = ug[t];
		return !n || K(e, dg(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return b;
	let { entity_id: r } = t;
	return y`<fh-switch
    .checked=${dg(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(U(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
S(), xv(), lx(), dl(), fg(), T(), W(), F(), $(), g5();
var _9 = class extends Q {
	constructor(...e) {
		super(...e), this.pending = new m9(this);
	}
	static {
		this.styles = [Z, l`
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
	static getStubConfig(e) {
		let t = f5(e), [n = p5(e) ?? ""] = [...t.flatMap((e) => [...e.lights, ...e.devices]), ...t.flatMap(gl).flatMap((e) => e.entities)];
		return { entity: n };
	}
	static getConfigElement() {
		return w7("entity");
	}
	setConfig(e) {
		wc(e, "entity"), Tc(e, {
			entity: "entity",
			name: "text",
			full_name: "flag",
			icon: "text",
			color: "color",
			hide_control: "flag",
			tap_action: "action"
		}), super.setConfig(e);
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
		if (!e || !t) return b;
		let n = e.states[t.entity], r = G(n, t.entity), i = this.roomOf(e, t.entity), a = t.name || xd(r, t.full_name ? void 0 : i?.name), [o, s] = [N(this.dashboard), P(e)], c = hv(el(t.color) ?? fv(n, o, s, i), o, s), l = du(n), u = `surface ${l ? "missing" : ""} ${pu(n) ? "on" : ""}`, d = l || !n || t.hide_control ? b : this.control(e, n, a);
		return y`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${t.icon || mu(n).icon}></ha-icon></span>
      <button class="text cover" @click=${(e) => this.tap(e)}>
        <span class="name">${a}</span>
        <span class="label">${_u(e, n)}</span>
      </button>
      ${this.isSocket(e, t.entity) ? b : g9(e, n, a)}
      ${d === b ? b : y`<div class="control">${d}</div>`}
    </div>`;
	}
	isSocket(e, t) {
		return U(t) === "switch" && this.discovery(e).sockets.has(t);
	}
	tap(e) {
		let { entity: t, tap_action: n } = this.config, r = (e = t) => this.popup({ entityId: e });
		sx(e.currentTarget, {
			entityId: t,
			action: n,
			automatic: r,
			openPopup: r
		});
	}
	control(e, t, n) {
		switch (U(t.entity_id)) {
			case "light": return gu(t) ? y`<fh-slider
          .value=${hu(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${w(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : b;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !K(t, og.POSITION) ? b : y`<fh-slider
          .value=${e}
          label=${n}
          unit=" %"
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>`;
			}
			case "climate": return this.climateButtons(e, t, n);
			case "media_player": return this.player(e, t, n);
			default: return b;
		}
	}
	player(e, t, n) {
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? q.PAUSE : q.PLAY, o = K(t, r ? q.PAUSE | q.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = K(t, q.VOLUME) && c !== void 0;
		return y`${o ? y`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${w(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : b}
    ${l ? y`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${w(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : b}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !K(t, ag.TARGET | ag.RANGE)) return b;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = ig(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return y`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${w(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : vu(e, this.pending.value("temperature", i))}
      </button>
      <button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${w(e, "increase")}"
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
};
z(), T(), D(), t6();
var v9 = "mdi:calendar-outline", y9 = [
	"household",
	"security",
	"home"
], b9 = (e) => y9.find((t) => E[t] === e);
function x9(e, t, { today: n, tiles: r }) {
	let i = y9.filter((e) => r.some((t) => t.topic === e)), a = (t.views ?? []).map((e, t) => ({
		view: e,
		path: hc(e, t)
	}));
	return [
		{
			title: w(e, "bar_home"),
			path: sa,
			icon: "mdi:home-outline"
		},
		...n ? [{
			title: w(e, "today"),
			path: E.today,
			icon: v9
		}] : [],
		...i.map((t) => ({
			title: w(e, w3[t].name),
			path: E[t],
			icon: w3[t].icon
		})),
		...a.filter(({ view: e }) => !e.subview).map(({ view: { title: e, icon: t, visible: n }, path: r }) => ({
			title: e,
			path: r,
			icon: t,
			visible: n
		}))
	];
}
function S9({ topics: e }, t, n) {
	let r = (t) => {
		let n = function(e) {
			if (e === E.today) return ["today"];
			let t = b9(e);
			return t ? t === "home" ? ["household", "security"] : [t] : [];
		}(t);
		return n.length > 0 && n.every((t) => e?.hide?.includes(t));
	};
	return t.filter(({ path: e }) => n(e) && !r(e));
}
function C9({ bar: e }, t) {
	let n = ({ path: t }) => {
		if (t === "home") return -1;
		let n = e?.order?.indexOf(t) ?? -1;
		return n < 0 ? 2 ** 53 - 1 : n;
	};
	return [...t].sort((e, t) => n(e) - n(t));
}
var w9 = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1;
function T9(e, t, n, r) {
	let i = S9(t, n, r).filter((n) => w9(n, e) && !((e) => e !== "home" && t.bar?.hide?.includes(e) === !0)(n.path));
	return i.length < 2 ? [] : C9(t, i);
}
z(), db();
function E9(e, t, n, r) {
	let i = e.topics?.[t] ?? [];
	if (i.some((e) => L(e) === n) === r) return e;
	let a = r ? [...i, n] : i.filter((e) => L(e) !== n), o = {
		...e.topics,
		[t]: a
	};
	return a.length === 0 && delete o[t], v6(e, { topics: o });
}
var eS = (e, t) => E9(E9(e, "show", t, !1), "leave_out", t, !0), tS = (e, t) => E9(e, "leave_out", t, !1);
function nS(e, t, n, r) {
	let i = new Map(Object.entries(e.topics?.[t] ?? {}));
	if (n.every((e) => i.get(e) === r)) return e;
	for (let e of n) r === void 0 ? i.delete(e) : i.set(e, r);
	let a = {
		...e.topics,
		[t]: Object.fromEntries(i)
	};
	return i.size === 0 && delete a[t], v6(e, { topics: a });
}
var rS = (e, t, n) => nS(e, "presence", [t], n), iS = (e, t, n) => nS(e, "fields", [t], n), aS = (e, t, n) => nS(e, "sources", t, n);
function oS(e, t, n) {
	let r = Object.entries(e.topics?.presence ?? {}).filter(([e, r]) => r === t && e !== n).reduce((e, [t]) => rS(e, t), e);
	return n === void 0 ? eS(r, t) : rS(tS(r, t), n, t);
}
e_(), T();
var sS = {
	program: {
		text: "found_program",
		things: "found_programs",
		icon: "mdi:washing-machine"
	},
	cleans: {
		text: "found_cleans",
		things: "found_cleaners",
		icon: "mdi:robot-vacuum"
	},
	wears: {
		text: "found_wears",
		things: "found_worn",
		icon: "mdi:progress-wrench"
	},
	opens: {
		text: "found_opens",
		things: "found_openings",
		icon: "mdi:door"
	},
	guards: {
		text: "found_guards",
		things: "found_alarms",
		icon: "mdi:shield-home-outline"
	},
	danger: {
		text: "found_danger",
		things: "found_detectors",
		icon: "mdi:alert-outline"
	},
	care: {
		text: "found_care",
		things: "found_plants",
		icon: "mdi:flower-outline"
	},
	events: {
		text: "found_events",
		things: "found_calendars",
		icon: "mdi:calendar-outline"
	},
	tasks: {
		text: "found_tasks",
		things: "found_lists",
		icon: "mdi:format-list-checks"
	},
	person: {
		text: "found_person",
		things: "found_people",
		icon: "mdi:account-outline"
	}
}, cS = {
	left_out: "found_by_user",
	too_many: "found_too_many",
	only_counts: "found_only_counts",
	device_schedule: "found_schedule",
	mirror: "found_mirror",
	service: "found_service",
	default_list: "found_default_list",
	today_gone: "found_today_gone"
}, lS = {
	left_or_used: {
		text: "found_ask_level",
		things: "found_parts"
	},
	part_of_building: {
		text: "found_ask_building",
		things: "found_contacts"
	},
	is_program: {
		text: "found_ask_program",
		things: "found_devices"
	}
}, uS = Object.fromEntries(Object.entries(sS).map(([e, { things: t }]) => [e, t])), dS = "found_parts", fS = "mdi:power-socket-eu", pS = {
	activity: {
		name: "field_activity",
		icon: "mdi:walk"
	},
	health: {
		name: "field_health",
		icon: "mdi:heart-outline"
	},
	technology: {
		name: "field_technology",
		icon: "mdi:lan"
	},
	development: {
		name: "field_development",
		icon: "mdi:source-branch"
	},
	energy: {
		name: "field_energy",
		icon: "mdi:lightning-bolt-outline"
	},
	media: {
		name: "field_media",
		icon: "mdi:play-circle-outline"
	},
	environment: {
		name: "field_environment",
		icon: "mdi:leaf"
	}
}, mS = "mdi:gauge", hS = "mdi:monitor", gS = {
	volume_storage: "class_volume_storage",
	volume: "class_volume",
	volume_flow_rate: "class_volume_flow_rate",
	water: "class_water",
	gas: "class_gas",
	monetary: "class_monetary",
	ph: "class_ph",
	precipitation: "class_precipitation",
	pressure: "class_pressure"
}, _S = (e = "") => e.startsWith("lawn_mower."), vS = (e, t) => _S(t) ? "mdi:robot-mower-outline" : sS[e].icon, yS = (e, { ability: t, entities: n }) => w(e, _S(n[0]) ? "found_mows" : sS[t].text), bS = (e, t) => w(e, cS[t], { count: 20 }), xS = 4;
function SS(e, t, n) {
	let r = t.slice(0, xS).join(", "), i = t.length - xS;
	return i > 0 ? w(e, n, {
		first: r,
		count: i
	}) : r;
}
ym(), T();
var CS = {
	ids: [],
	leads: [],
	leave: []
}, wS = (e) => ({
	type: "field",
	field: e,
	...CS
}), TS = (e, t) => ({
	type: "source",
	source: e,
	field: t,
	...CS
}), ES = (e) => ({
	...TS(e[0]),
	...e.length > 1 && { alike: e }
}), eC = ({ source: e, alike: t }) => t ?? (e === void 0 ? [] : [e]), tC = [
	"technology",
	"environment",
	"energy"
], nC = {
	clear: "recognised",
	accepted: "accepted",
	open: "suggested",
	left_out: "left_out"
}, rC = /* @__PURE__ */ new WeakMap();
function iC(e, t, { fields: n }, { source: r, field: i }) {
	let { fields: a } = n;
	if (r === void 0) {
		let e = a.find((e) => e.name === i);
		return e ? { is: t.topics?.fields?.[e.name] === "leave_out" ? "left_out" : nC[e.status] } : { is: "settled" };
	}
	let o = function(e) {
		let t = rC.get(e);
		if (t) return t;
		let n = /* @__PURE__ */ new Map();
		for (let t of e.fields) for (let { id: e } of t.sources) n.set(e, [...n.get(e) ?? [], t]);
		let r = {
			leftOut: new Set(e.leftOut.map(({ id: e }) => e)),
			fields: n,
			candidates: new Set(e.candidates.flatMap(({ id: e, things: t }) => [e, ...t.map((e) => e.id)]))
		};
		return rC.set(e, r), r;
	}(n);
	if (o.leftOut.has(r)) return { is: "left_out" };
	let s = o.fields.get(r) ?? [], c = s.find((e) => e.name === i) ?? s[0];
	return c ? {
		is: nC[c.status],
		option: c.name
	} : { is: o.candidates.has(r) || i !== void 0 && aC(e, r) ? "suggested" : "settled" };
}
var aC = (e, t) => e.states[t] !== void 0 || Object.values(e.entities).some(({ entity_id: n, device_id: r, platform: i }) => (r === t || i === t) && e.states[n] !== void 0), oC = ({ is: e }) => e === "recognised" || e === "accepted", sC = (e, t, n) => t.map((t) => ({
	label: pS[t].name,
	isPressed: oC(n) && n.option === t,
	change: (n) => aS(n, e, t)
}));
function cC(e, { field: t }, n) {
	if (n.is === "left_out" && !n.option) return { change: (t) => {
		let { sources: n = {} } = t.topics ?? {};
		return aS(t, e.filter((e) => n[e] === "leave_out"));
	} };
	let r = n.option ?? t;
	return r ? { change: (t) => aS(t, e, r) } : lC(e, n);
}
var lC = (e, t) => ({
	change: (e) => e,
	asks: sC(e, tC, t)
});
function uC(e, { source: t }, { is: n, option: r }) {
	if (n === "suggested") return w(e, "found_presence_automatic");
	let i = w(e, n === "recognised" ? "found_recognised" : "found_accepted");
	return t !== void 0 && r ? `${w(e, pS[r].name)} · ${i}` : i;
}
gh(), hl(), t6();
var dC = /* @__PURE__ */ new WeakMap();
function fC(e) {
	let t = dC.get(e);
	if (t) return t;
	let n = {
		rated: new Map(e.rated.flatMap((e) => e.entities.map((t) => [t, e]))),
		doubts: new Set(e.doubts.map(({ entity: e }) => e)),
		leftWhole: new Set(e.rated.filter((e) => pC(e) && e.reasons.includes("left_out")).map(({ thing: e }) => e.id))
	};
	return dC.set(e, n), n;
}
var pC = ({ ability: e, program: t }) => e === "cleans" || t !== void 0, mC = ({ layout: e }, t, n) => t === "today" ? e.today && "today" : e.tiles.find((e) => e[t].some((e) => !n || e.thing.id === n.id))?.topic, hC = (e, t) => e.states[t] !== void 0 && ml.has(e.entities[t]?.platform ?? ""), gC = ({ layout: e }, { ability: t }) => Cm(t) === "today" && !e.today, _C = (e) => e === "fields" ? "found_no_page" : e === "today" || e === "people" ? e : w3[e].name;
z(), gh(), V(), T();
function vC(e, t, n, r) {
	let { type: i, question: a, thing: o, leads: s } = r;
	if (i === "field" || i === "source") return function(e, t, n, r) {
		let { alike: i, ...a } = r;
		if (!i) return iC(e, t, n, r);
		let [o, ...s] = i.map((r) => iC(e, t, n, {
			...a,
			source: r
		})).filter(({ is: e }) => e !== "settled");
		if (!o) return { is: "settled" };
		let c = [o, ...s];
		return (r.isSuggestion ? void 0 : c.find(({ is: e }) => e === "left_out")) || (c.every(({ is: e, option: t }) => e === o.is && t === o.option) ? o : { is: c.some(({ is: e }) => e === "suggested") ? "suggested" : "mixed" });
	}(e, t, n, r);
	let c = s[0];
	if (hC(e, c)) return { is: bl(e, t.topics).has(c) ? "left_out" : "shown" };
	if (i === "socket") return n.sockets.has(c) ? { is: "no_switch" } : { is: n.switchable.includes(c) ? "switch" : "settled" };
	let { rated: l, doubts: u, leftWhole: d } = fC(n), f = l.get(c), p = f ? f.ability === "wears" : a === "left_or_used";
	if (e.states[c] === void 0) return { is: "settled" };
	if (i === "person") {
		let e = R(t.topics?.leave_out).has(c);
		return n.layout.people.includes(c) ? {
			is: "shown",
			option: t.topics?.presence?.[c]
		} : { is: e ? "left_out" : "settled" };
	}
	if (i === "presence") {
		let { persons: e, asked: t, dismissed: r } = n.presence, i = e.find(({ chosen: e }) => e === c);
		return i ? {
			is: "shown",
			option: i.id
		} : r.includes(c) ? { is: "left_out" } : { is: t.includes(c) ? "unsure" : "settled" };
	}
	return p && d.has(o?.id ?? "") ? { is: "taken" } : f ? f.isShown && !gC(n, f) ? {
		is: "shown",
		...a === "left_or_used" && { isUsed: f.parts?.find(({ sensor: e }) => e === c)?.isUsed === !0 }
	} : { is: "left_out" } : { is: u.has(c) ? "unsure" : "settled" };
}
var yC = (e, t) => (n) => e.reduce(t, n);
function bC(e, t, { type: n, leads: [r = ""] }) {
	let i = fC(t).rated.get(r), a = n === "person" ? "people" : i && mC(t, Cm(i.ability), i.thing);
	return a ? `${w(e, "found_now_in")}: ${w(e, _C(a))}` : w(e, "found_now_without_tile");
}
J(), t6();
function xC({ items: { household: e } }, { topicPages: t, hasRobots: n, machines: r }) {
	let i = e.filter(({ ability: e }) => e === "wears" || e === "care"), a = new Set(t.has("household") ? i.map(({ thing: e }) => e) : []);
	return e.filter(({ ability: e, program: t, thing: i }) => a.has(i) || n && e === "cleans" || t !== void 0 && r.has(t.state));
}
// src/core/found/private.ts
function SC(e, { fields: { privateThings: t } }, n) {
	let r = e.entities[n]?.device_id ?? n;
	return [...t].some((e) => e.id === r);
}
var CC = ({ id: e, platform: t }) => e === t, wC = ({ fields: { privateThings: e } }, t) => t.isPrivate || !CC(t) && t.things.some((t) => e.has(t));
// src/core/found/alike.ts
ym();
function TC({ values: e, things: t }) {
	let n = new Set(e.flatMap(({ entities: e }) => e)), r = /* @__PURE__ */ new Map();
	for (let { facts: e } of t) for (let t of e) {
		if (!n.has(t.id) || !gm(t)) continue;
		let e = r.get(t.platform);
		e ? e.includes(t.deviceClass) || e.push(t.deviceClass) : r.set(t.platform, [t.deviceClass]);
	}
	for (let e of r.values()) e.sort();
	return r;
}
var EC = (e) => TC(e).keys().next().value ?? e.platform;
function ew(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = [...TC(n)].map(([e, t]) => [e, ...t].join(" ")), r = CC(n) || e.length === 0 ? `source ${n.id}` : `alike ${e.sort().join(" + ")}`, i = t.get(r);
		i ? i.push(n) : t.set(r, [n]);
	}
	return t;
}
z(), hl(), T();
var tw = (e, t, n = e.localize) => n?.(`component.${t}.title`) || t;
function nw(e, t, n = e.localize) {
	let r = e.user?.is_admin ? t.rest : aw(t);
	if (r.length === 0) return;
	let i = r.filter(({ platform: e }) => e !== ""), a = iw(r) - iw(i), o = w(e, "further_values", { count: i.length > 0 ? iw(i) : a }), s = i.length > 0 ? w(e, "of_integrations", {
		values: o,
		count: i.length
	}) : o;
	return {
		title: i.length > 0 && a > 0 ? w(e, "and_without_integration", {
			values: s,
			count: a
		}) : s,
		get sources() {
			return r.map((t) => ow(e, t, n));
		}
	};
}
function rw(e, { hide: t, topics: n }) {
	let r = R(t), i = new Set(Object.keys(n?.sources ?? {}));
	return new Set(Object.values(e.entities).filter((t) => !t.hidden && !t.entity_category && !r.has(t.entity_id) && !i.has(t.device_id ?? t.entity_id) && e.states[t.entity_id] !== void 0).map(({ platform: e }) => e ?? ""));
}
var iw = (e) => e.reduce((e, { count: t }) => e + t, 0), aw = ({ rest: e, fields: { privateThings: t } }) => t.size === 0 ? e : e.map(({ platform: e, things: n }) => {
	let r = n.filter(({ thing: e }) => !t.has(e));
	return {
		platform: e,
		count: iw(r),
		things: r
	};
}).filter(({ count: e }) => e > 0).sort((e, t) => t.count - e.count);
function ow(e, { platform: t, count: n, things: r }, i) {
	let a = {
		id: t,
		name: t ? tw(e, t, i) : w(e, "without_integration"),
		count: n
	};
	if (!fl.has(t)) {
		let e = ({ facts: e }) => e.some((e) => e.platform === t && !e.category);
		return r.some(({ thing: t }) => e(t)) ? a : {
			...a,
			isFixed: !0
		};
	}
	let o = r.filter(({ thing: e }) => e.facts.some(({ category: e }) => !e)).map((t) => ({
		id: t.thing.id,
		name: Sd(e, t.thing.facts[0].id),
		count: t.count
	})).sort((e, t) => t.count - e.count);
	return o.length > 0 ? {
		...a,
		devices: o
	} : {
		...a,
		isFixed: !0
	};
}
ym(), hl(), W();
var sw = [
	"health",
	"development",
	"energy",
	"environment",
	"media"
], cw = ["activity", "health"], lw = 864e5, uw = ["timestamp", "date"], dw = /(^|_)last_sync|^last_update$/, fw = /^\d{4}-\d{2}-\d{2}/, pw = /^\d{4}-\d{2}-\d{2}$/;
function mw(e, t, n, r) {
	let i = n && cw.includes(n) ? lw : 7 * lw, a = new Set(t.values.flatMap(({ entities: e }) => e));
	return t.things.some((t) => {
		let n = _w(e, t);
		return t.facts.some(({ id: t }) => a.has(t) && H(e, t) !== void 0 && ((e) => !(r.getTime() - e >= i))(n ?? hw(e, t)));
	});
}
var hw = (e, t) => Date.parse(e.states[t]?.last_updated ?? e.states[t]?.last_changed ?? ""), gw = ({ domain: e, deviceClass: t, key: n }) => e === "sensor" && uw.includes(t) && dw.test(n);
function _w(e, { facts: t }) {
	let n = t.filter(gw).map(({ id: t }) => H(e, t) ?? "").filter((e) => fw.test(e)).map((e) => Date.parse(pw.test(e) ? `${e}T23:59:59` : e)).filter((e) => !Number.isNaN(e));
	return n.length > 0 ? Math.max(...n) : void 0;
}
var vw = ({ fields: { fields: e, candidates: t } }) => [...e.filter(({ status: e }) => e === "open").flatMap(({ sources: e }) => e), ...t].flatMap(({ values: e, things: t }) => [...e.flatMap(({ entities: e }) => e), ...t.flatMap(({ facts: e }) => e.filter(gw).map(({ id: e }) => e))]), yw = ({ key: e, sources: t = [] }) => {
	let [n] = t;
	return n ? [
		...ew([n]).keys(),
		`source ${n.id}`,
		`source ${n.things[0].id}`
	] : [e];
};
function bw(e, { fields: { fields: t, candidates: n, leftOut: r }, shown: i }, a = /* @__PURE__ */ new Date(), o = /* @__PURE__ */ new Map()) {
	if (!e.user?.is_admin) return [];
	let s = function(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) for (let [e, r] of TC(n)) {
			let n = t.get(e) ?? /* @__PURE__ */ new Map();
			t.set(e, n.set(r.join(" "), r));
		}
		return (e) => [...TC(e)].every(([e, n]) => [...t.get(e)?.values() ?? []].some((e) => n.every((t) => e.includes(t))));
	}(r), c = [];
	for (let n of sw) {
		let r = t.find((e) => e.name === n && e.status === "open");
		if (!r) continue;
		let i = `field ${n}`;
		c.push({
			item: {
				key: i,
				field: r
			},
			names: [
				[i],
				[],
				[]
			],
			isWorthIt: () => r.isNew && r.sources.some((t) => mw(e, t, n, a))
		});
	}
	for (let [t, r] of ew(n)) {
		let n = r.filter((e) => !um(e).some((e) => i.has(e))), o = n.length > 0 ? n : r, { id: l, platform: u } = o[0], d = o.length === 1 ? `source ${l}` : t;
		c.push({
			item: {
				key: d,
				sources: o
			},
			names: [
				[t],
				[d],
				[...r.flatMap((e) => [e.id, ...e.things.map((e) => e.id)]), ...fl.has(u) ? [] : [u]].map((e) => `source ${e}`)
			],
			isWorthIt: () => n.length > 0 && !s(o[0]) && o.some((t) => mw(e, t, void 0, a))
		});
	}
	let l = function(e, t) {
		let n = /* @__PURE__ */ new Map();
		if (t.size === 0) return n;
		let r = /* @__PURE__ */ new Set();
		for (let i of [
			0,
			1,
			2
		]) for (let { item: a, names: o } of e) {
			if (n.has(a)) continue;
			let e = o[i].find((e) => t.has(e) && !r.has(t.get(e)));
			e !== void 0 && (n.set(a, t.get(e)), r.add(t.get(e)));
		}
		return n;
	}(c, o), u = c.filter(({ item: e, isWorthIt: t }) => l.has(e) || t()).map(({ item: e }) => e), d = Math.max(0, 3 - l.size), f = new Set(function(e, t) {
		let n = /* @__PURE__ */ new Map(), r = ({ sources: e }) => {
			if (!e) return -1;
			let { platform: t } = e[0], r = n.get(t) ?? 0;
			return n.set(t, r + 1), r;
		};
		for (let e of t) r(e);
		return e.filter((e) => !t.has(e)).map((e) => ({
			item: e,
			turn: r(e)
		})).filter(({ item: e, turn: t }) => t < 1 || fl.has(e.sources[0].platform)).sort((e, t) => e.turn - t.turn).map(({ item: e }) => e);
	}(u, new Set(l.keys())).slice(0, d)), p = new Set(l.values());
	return u.flatMap((e) => {
		let t = l.get(e);
		if (t !== void 0) return [{
			...e,
			key: t
		}];
		if (!f.has(e)) return [];
		let { key: n } = e;
		for (; p.has(n);) n += "+";
		return p.add(n), [{
			...e,
			key: n
		}];
	});
}
z(), T();
var xw = (e, t) => CC(t) ? tw(e, t.platform) : Sd(e, t.values[0].entities[0]), Sw = (e, t, n) => {
	let r = n.map((t) => xw(e, t)), i = w(e, pS[t].name);
	return r.length > 0 ? `${i} · ${SS(e, r, "sources_and_more")}` : i;
}, Cw = 3;
function ww(e, t) {
	if (t.length <= Cw) return t.map((t) => xw(e, t)).join(", ");
	let n = EC(t[0]);
	return `${n ? tw(e, n) : w(e, "without_integration")} · ${w(e, "found_devices", { count: t.length })}`;
}
var Tw = (e) => e.length > Cw || e.some(CC);
function Ew({ hass: e, discovery: t, offered: n, now: r }) {
	let i = bw(e, t, r, n);
	for (let e of i) for (let t of yw(e)) n.set(t, e.key);
	return i.map(({ key: t, field: n, sources: r }) => {
		let i = n ? function(e, t) {
			let n = new Set(t.map(({ platform: e }) => e).filter(Boolean)).size, r = new Set(t.flatMap((e) => e.things)).size, i = w(e, "found_field_devices", { count: r });
			return n > 0 ? w(e, "found_integrations", {
				count: n,
				things: i
			}) : i;
		}(e, n.sources) : eT(e, r[0]);
		return {
			key: t,
			group: "suggested",
			name: n ? Sw(e, n.name, n.sources) : ww(e, r),
			text: i,
			icon: n ? pS[n.name].icon : mS,
			kind: t,
			things: "found_field_sources",
			shared: i,
			subject: {
				...n ? wS(n.name) : ES(r.map(({ id: e }) => e)),
				isSuggestion: !0
			},
			isPrivate: n ? n.isPrivate : r.some(({ isPrivate: e }) => e),
			hasIntegration: n ? n.sources.some(CC) : Tw(r)
		};
	});
}
function eT(e, { values: t, things: n }) {
	let r = function(e, t) {
		let n = t.flatMap((e) => gS[e] ?? []).map((t) => w(e, t)), r = new Intl.ListFormat(C(e), { type: "conjunction" });
		return w(e, "found_measures", { what: r.format(n) });
	}(e, t.map(({ meaning: e }) => e)), i = n.length;
	return i > 1 ? `${w(e, "found_field_devices", { count: i })} · ${r}` : r;
}
function tT({ hass: e, discovery: t }) {
	return t.fields.fields.filter(({ status: e }) => e === "clear" || e === "accepted").flatMap((n) => n.sources.map((r) => {
		let { name: i, status: a } = n, o = a === "clear" ? "recognised" : "accepted", s = uC(e, { source: r.id }, {
			is: o,
			option: i
		});
		return {
			key: `source ${i} ${r.id}`,
			group: "shown",
			place: "fields",
			name: xw(e, r),
			text: s,
			icon: pS[i].icon,
			kind: `source ${i}`,
			things: "found_field_sources",
			shared: s,
			subject: TS(r.id, i),
			isPrivate: ((e, n) => e.isPrivate || (e.name === "activity" ? n.isPrivate : wC(t, n)))(n, r),
			hasIntegration: CC(r)
		};
	}));
}
function nT({ hass: e, config: t, discovery: n }) {
	let { fields: r, leftOut: i } = n.fields, a = w(e, "found_by_user"), o = e.user?.is_admin === !0, s = {
		group: "left_out",
		text: a,
		things: "found_field_sources",
		shared: a
	};
	return [...r.filter(({ name: e }) => t.topics?.fields?.[e] === "leave_out").map(({ name: t, status: r, sources: i, isPrivate: a }) => {
		let c = r === "left_out" ? i : [], l = o ? c : c.filter((e) => !wC(n, e));
		return {
			...s,
			key: `left field ${t}`,
			name: Sw(e, t, l),
			icon: pS[t].icon,
			kind: `left field ${t}`,
			subject: wS(t),
			isPrivate: a || c.length > 0 && l.length === 0,
			hasIntegration: l.some(CC)
		};
	}), ...[...ew(i).values()].flatMap((t) => {
		let r = o ? t : t.filter((e) => !wC(n, e));
		return r.length === 0 ? [] : [{
			...s,
			key: `left source ${r[0].id}`,
			name: ww(e, r),
			icon: mS,
			kind: "left source",
			subject: ES(r.map(({ id: e }) => e)),
			isPrivate: r.some(({ isPrivate: e }) => e),
			hasIntegration: Tw(r)
		}];
	})];
}
function rT({ hass: e, config: t, discovery: n, chosen: r }) {
	let i = (t, n) => {
		let r = w(e, "found_browser"), i = n ? `${r} · ${w(e, "found_chosen")}` : r;
		return {
			key: `browser ${t[0]}`,
			group: n ? "shown" : "left_out",
			name: Sd(e, t[0]),
			text: i,
			icon: hS,
			kind: `browser ${n}`,
			things: "found_browsers",
			shared: i,
			subject: {
				type: "device",
				ids: t,
				leads: t,
				leave: t
			},
			isBrowser: !0
		};
	}, a = R(t.hide), o = /* @__PURE__ */ new Map();
	for (let t of r) {
		if (!hC(e, t) || a.has(t)) continue;
		let n = e.entities[t]?.device_id ?? t;
		o.set(n, [...o.get(n) ?? [], t]);
	}
	return [...[...o.values()].map((e) => i(e, !0)), ...n.browsers.map((e) => i([e], !1))];
}
ng(), T(), Ey();
var iT = {
	unknown: "found_source_unknown",
	stale: "found_source_stale",
	jumpy: "found_source_jumpy",
	no_history: "found_source_no_history"
}, aT = (e) => e.filter(Boolean).join(" · "), oT = (e, t) => G(e.states[t], t);
function sT(e, t, n, r) {
	return r === n.id ? w(e, "found_person_itself") : !e.user?.is_admin && SC(e, t, r) ? w(e, "found_private_device") : oT(e, r);
}
function cT(e, t, n, r) {
	let { presence: i, layout: a } = t, o = w(e, "found_person"), s = i.persons.find((e) => e.id === r);
	if (!s || !a.people.includes(r)) return aT([o, w(e, "found_by_user")]);
	let c = hy(e, s, i, n, /* @__PURE__ */ new Date());
	return c.is === "checking" ? aT([o, w(e, "found_checking")]) : aT([
		o,
		c.source ? aT([w(e, "found_source", { name: sT(e, t, s, c.source.id) }), ...uT(e, s, c.source, lT(s, c))]) : aT([w(e, c.isDisputed ? "found_disputed" : "not_sure"), s.chosen && w(e, "found_chosen")]),
		...c.read.map((n) => {
			let r = dT(e, c, n);
			return r && `${sT(e, t, s, n.id)}: ${r}`;
		})
	]);
}
var lT = ({ trackers: e }, { read: t }) => t.filter(({ id: t, problem: n }) => !n && e.includes(t)).length > 1;
function uT(e, t, { id: n, isUsed: r, changes: i = 0 }, a) {
	if (t.chosen !== void 0) return [w(e, "found_chosen")];
	let o = t.helpers.find((e) => e.id === n), s = [o && w(e, o.members.length > 0 ? "found_combines" : "found_helper"), r && w(e, "found_used")].filter((e) => typeof e == "string");
	return s.length > 0 ? s : [a ? w(e, "found_agreed") : w(e, "found_steady", { count: i })];
}
function dT(e, { isDisputed: t }, { problem: n, isHome: r, changes: i }) {
	return n ? w(e, iT[n], i === void 0 ? {} : { count: i }) : t ? w(e, r ? "at_home" : "away") : void 0;
}
z(), J(), gh(), e_(), T(), v2(), e4();
function fT(e, t, n, r, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Date()) {
	let o = {
		hass: e,
		config: t,
		discovery: n,
		index: fC(n),
		chosen: R(t.topics?.show),
		offered: i,
		now: a
	}, s = new Set(t.topics?.hide), { tiles: c } = n.layout, l = c[0]?.topic === "household" ? [
		"today",
		"household",
		"security"
	] : [
		"today",
		"security",
		"household"
	], u = [
		"today",
		...c.map(({ topic: e }) => e),
		"people",
		"fields"
	], d = [
		...function(e) {
			let { discovery: t, index: n } = e, r = /* @__PURE__ */ new Map(), i = [];
			for (let a of t.rated.flatMap((t) => hT(e, t))) {
				let t = yT(e, a);
				if (t) {
					i.push(ST(e, a, t));
					continue;
				}
				let { ability: o, thing: s, entities: c, isShown: l } = a, u = Cm(o), d = u === "today" ? c[0] : "", f = !l && n.leftWhole.has(s.id) && gT(a), p = [
					u,
					s.id,
					d,
					l,
					f || wT(e, a)
				].join(" ");
				r.set(p, [...r.get(p) ?? [], a]);
			}
			return [...i, ...[...r.values()].map((t) => function(e, t) {
				let { hass: n, discovery: r, chosen: i } = e, [a, ...o] = [...t].sort((e, t) => Number(_T(t)) - Number(_T(e))), { thing: s, ability: c } = a, l = Cm(c), u = ET(r, a), d = a.program?.state ?? a.entities[0], f = a.isShown && !gC(r, a), p = CT(r, a), m = wT(e, a), h = pC(a), g = h && !a.isShown ? t.filter(({ parts: e }) => !e) : t, _ = pT([...g, ...u].flatMap(({ entities: e }) => e)), v = h && !f ? [a] : [a, ...o], ee = pT(v.map((e) => yS(n, e))), te = _.some((e) => i.has(e)), ne = f ? te && w(n, "found_chosen") : m && bS(n, m), re = f && c === "events" && !te && w(n, "found_counting"), ie = _.length === 1 || !d.startsWith("binary_sensor."), ae = l === "household" || !ie ? Sd(n, d) : G(n.states[d], d);
				return {
					key: `${l} ${f} ${d}`,
					group: f ? "shown" : "left_out",
					topic: l,
					name: ae,
					text: mT([
						...pT(v.map((e) => eE(n, e))),
						f && bT(e, s, d),
						re,
						ne
					]),
					icon: vS(c, d),
					kind: [
						l,
						f,
						...t.map((e) => e.ability),
						m,
						re
					].join(" "),
					things: uS[c],
					shared: mT([
						...ee,
						re,
						!f && ne
					]),
					subject: p ? void 0 : {
						type: "device",
						thing: s,
						ids: _,
						leads: pT([d, ...[...g, ...u].flatMap(TT)]),
						leave: h ? pT([d, ...[...o.filter(({ ability: e }) => e !== "wears"), ...u].flatMap(({ entities: e }) => e)]) : _
					}
				};
			}(e, t))];
		}(o).filter(({ topic: e }) => !s.has(e)),
		...function(e, t, n) {
			let { presence: r, layout: i } = t, a = w(e, "found_person"), o = r.persons.map((r) => {
				let { id: o } = r, s = i.people.includes(o), c = function(e, t, n) {
					let r = [.../* @__PURE__ */ new Set([...tg(n), ...n.chosen ? [n.chosen] : []])].map((r) => ({
						id: r,
						name: sT(e, t, n, r)
					}));
					return r.map(({ id: e, name: t }) => ({
						id: e,
						name: ((e) => r.filter((t) => t.name === e).length > 1)(t) ? `${t} (${e})` : t
					}));
				}(e, t, r);
				return {
					key: `person ${o}`,
					group: s ? "shown" : "left_out",
					place: s ? "people" : void 0,
					name: oT(e, o),
					text: cT(e, t, n, o),
					longest: s ? function(e, t, n, r, i) {
						let { combined: a } = r.presence, o = (e) => e.reduce((e, t) => t.length > e.length ? t : e, ""), s = n.flatMap(({ id: n }) => {
							let o = w(e, "found_source", { name: sT(e, r, t, n) }), s = {
								id: n,
								isUsed: a.has(n) || (i(n)?.automations ?? 0) > 0,
								changes: i(n)?.changes
							}, c = {
								...t,
								chosen: void 0
							};
							return [aT([o, w(e, "found_chosen")]), ...[!0, !1].map((t) => aT([o, ...uT(e, c, s, t)]))];
						}), c = n.map(({ id: n }) => {
							let { changes: a, days: s } = i(n) ?? {}, c = [.../* @__PURE__ */ new Set([
								"unknown",
								...fy(e, n) ? ["stale"] : [],
								...i(n) ? [my({
									changes: a,
									days: s
								})] : []
							])].map((t) => dT(e, { isDisputed: !0 }, {
								problem: t,
								isHome: !1,
								changes: a
							}));
							return `${sT(e, r, t, n)}: ${o(c.map((e) => e ?? ""))}`;
						});
						return aT([
							w(e, "found_person"),
							o([
								...s,
								w(e, "found_disputed"),
								aT([w(e, "not_sure"), w(e, "found_chosen")])
							]),
							...c
						]);
					}(e, r, c, t, n) : void 0,
					icon: vS("person"),
					kind: `person ${s}`,
					things: uS.person,
					shared: s ? a : aT([a, w(e, "found_by_user")]),
					subject: {
						type: "person",
						ids: [o],
						leads: [o],
						leave: [o],
						options: c
					}
				};
			}), s = r.persons.filter(({ id: e }) => i.people.includes(e)).map(({ id: t }) => ({
				id: t,
				name: oT(e, t)
			}));
			if (s.length === 0) return o;
			let c = [...r.asked, ...r.dismissed].map((t) => {
				let n = r.asked.includes(t), i = w(e, n ? "found_presence_asked" : "found_by_user");
				return {
					key: `presence ${t}`,
					group: n ? "unsure" : "left_out",
					name: oT(e, t),
					text: i,
					icon: vS("person"),
					kind: `presence ${n}`,
					things: "found_helpers",
					shared: i,
					subject: {
						type: "presence",
						ids: [t],
						leads: [t],
						leave: [t],
						options: s
					}
				};
			});
			return [...o, ...c];
		}(e, n, r),
		...tE(o).filter(({ topic: e }) => !s.has(e)),
		...[...n.sockets, ...n.switchable].map((e) => nE(o, e)),
		...l.filter((e) => s.has(e) && rE(n, e)).map((t) => function(e, t) {
			let n = w(e, "found_topic_hidden");
			return {
				key: `hidden ${t}`,
				group: "left_out",
				name: w(e, _C(t)),
				text: n,
				icon: "mdi:eye-off-outline",
				kind: `hidden ${t}`,
				things: "found_devices",
				shared: n
			};
		}(e, t)),
		...iE(o),
		...Ew(o),
		...tT(o),
		...nT(o),
		...rT(o)
	], { privateThings: f } = n.fields, p = ({ isPrivate: t, subject: r }) => e.user?.is_admin === !0 || !(t || r?.thing && f.has(r.thing) || r?.ids.some((t) => SC(e, n, t))), m = [
		"suggested",
		"shown",
		"unsure",
		"sockets",
		"left_out"
	], h = ({ group: e, topic: t, place: n }) => m.indexOf(e) * 100 + (e === "shown" ? u.indexOf(n) * 10 + l.indexOf(t) : 0);
	return d.filter(p).map((e) => e.group === "shown" && !e.place && e.topic ? {
		...e,
		place: mC(n, e.topic, e.subject?.thing)
	} : e).sort((e, t) => h(e) - h(t)).map((r) => r.subject ? {
		...r,
		before: vC(e, t, n, r.subject)
	} : r);
}
var pT = (e) => [...new Set(e)], mT = (e) => e.filter(Boolean).join(" · ");
function hT({ index: e }, t) {
	let { parts: n, thing: r } = t;
	if (!n || e.leftWhole.has(r.id)) return [t];
	let i = n.filter(({ isAnswered: e }) => !e), a = (e) => ({
		...t,
		parts: e,
		entities: e.map(({ sensor: e }) => e)
	});
	return [...n.filter(({ isAnswered: e }) => e).map((e) => a([e])), ...i.length > 0 ? [a(i)] : []];
}
var gT = ({ ability: e }) => _T({ ability: e }) || e === "wears", _T = ({ ability: e }) => e === "program" || e === "cleans", vT = ({ parts: e, reasons: t }) => t.includes("left_out") && (e ?? []).some(({ isAnswered: e }) => !e);
function yT({ index: e, discovery: t }, { ability: n, parts: r, program: i, thing: a }) {
	if (n === "program") return i || t.rated.some((e) => e.thing === a && vT(e)) ? void 0 : "is_program";
	if (!(n !== "wears" || e.leftWhole.has(a.id))) return !r || r[0]?.isAnswered ? "left_or_used" : void 0;
}
var bT = ({ hass: e, config: t }, n, r) => {
	let i = n.facts.find((e) => e.id === r);
	return c2(e, t, i?.areaId ?? n.areaId);
}, xT = (e, t, n) => ({
	type: "question",
	question: n,
	thing: e,
	ids: [t],
	leads: [t],
	leave: [t]
});
function ST(e, t, n) {
	let { hass: r } = e, { thing: i, ability: a, isShown: o, parts: s } = t, c = t.entities[0], l = s?.[0]?.isUsed ? "found_read_used" : "found_read_left", u = w(r, o ? "found_part" : "found_by_user");
	return {
		key: `asked ${c}`,
		group: o ? "shown" : "left_out",
		topic: Cm(a),
		name: G(r.states[c], c),
		text: o ? mT([
			u,
			w(r, l),
			bT(e, i, c)
		]) : u,
		icon: vS(a),
		kind: `${n} ${o}`,
		things: n === "left_or_used" ? dS : uS[a],
		shared: u,
		subject: xT(i, c, n)
	};
}
var CT = ({ layout: e }, { ability: t }) => e.isTodayGone === !0 && Cm(t) === "today";
function wT({ discovery: e }, t) {
	return CT(e, t) ? "today_gone" : t.isShown ? gC(e, t) ? "default_list" : void 0 : [
		"left_out",
		"too_many",
		"only_counts",
		"device_schedule",
		"mirror",
		"service"
	].find((e) => t.reasons.includes(e));
}
function TT({ ability: e, asked: t, entities: n, parts: r, points: i, program: a }) {
	if (t) return a ? [a.state] : n;
	let o = (r ?? []).filter(({ isAnswered: e }) => e);
	return o.length > 0 ? o.map(({ sensor: e }) => e) : e !== "danger" && i < 2 ? n.slice(0, 1) : [];
}
var ET = ({ rated: e }, { asked: t, program: n, thing: r }) => t && n ? e.filter((e) => e.thing === r && e.isShown && e.ability === "wears") : [];
function eE(e, t) {
	let n = yS(e, t);
	return t.parts ? `${n}: ${SS(e, x2(e, t.parts).map(({ sensor: t }) => Cd(e, t)), "parts_and_more")}` : n;
}
function tE({ hass: e, discovery: t, index: n }) {
	return t.doubts.filter(({ thing: e, question: t }) => t !== "left_or_used" || !n.leftWhole.has(e.id)).map(({ thing: t, entity: n, question: r }) => {
		let i = a_[r], a = w(e, lS[r].text);
		return {
			key: `asked ${n}`,
			group: "unsure",
			topic: Cm(i),
			name: G(e.states[n], n),
			text: a,
			icon: vS(i),
			kind: r,
			things: lS[r].things,
			shared: a,
			subject: xT(t, n, r)
		};
	});
}
function nE({ hass: e, config: t, discovery: n }, r) {
	let i = !n.sockets.has(r), a = w(e, i ? "found_has_switch" : "found_no_switch"), o = e.entities[r], s = o?.area_id ?? e.devices[o?.device_id ?? ""]?.area_id ?? void 0;
	return {
		key: `socket ${r}`,
		group: "sockets",
		name: G(e.states[r], r),
		text: mT([a, c2(e, t, s)]),
		icon: fS,
		kind: `socket ${i}`,
		things: "found_socket_list",
		shared: a,
		subject: {
			type: "socket",
			ids: [r],
			leads: [r],
			leave: [r]
		}
	};
}
var rE = ({ rated: e, doubts: t }, n) => e.some(({ ability: e }) => Cm(e) === n) || t.some(({ question: e }) => Cm(a_[e]) === n);
function iE({ hass: e, config: t, discovery: n, index: r, chosen: i }) {
	let a = R(t.hide), o = w(e, "found_no_topic");
	return [...i].filter((t) => e.states[t] && !a.has(t) && !hC(e, t) && !r.rated.has(t) && !r.doubts.has(t) && !n.people.includes(t) && !n.presence.asked.includes(t)).map((t) => ({
		key: `none ${t}`,
		group: "left_out",
		name: G(e.states[t], t),
		text: o,
		icon: "mdi:help-circle-outline",
		kind: "none",
		things: "found_entities",
		shared: o,
		isPrivate: SC(e, n, t)
	}));
}
var aE = ({ layout: e }, t) => e.tiles.length === 0 && t.some(({ group: e, topic: t }) => e === "shown" && (t === "household" || t === "security"));
// src/popup/controls/ask-controller.ts
S();
var oE = 5e3, sE = l`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`, cE = l`
  ${sE}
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
`, lE = class {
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
		return y`<button
        class="asks ${s ? "ask" : ""}"
        data-other=${s ? e : n ?? ""}
        aria-label=${i ? c(s ? n : e) : b}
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
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stop(), oE), this.host.requestUpdate();
	}
};
g6(), b1(), p0(), _b();
var uE = (e, t) => [...e].every((e) => t.has(e)), dE = class {
	constructor() {
		this.path = window.location.pathname, this.opened = /* @__PURE__ */ new Set(), this.offered = /* @__PURE__ */ new Map(), this.made = [], this.errors = /* @__PURE__ */ new Map(), this.count = 0, this.isFile = !1, this.isBlock = !1, this.urlPath = u1(), this.listeners = /* @__PURE__ */ new Set();
	}
	onChange(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	get localize() {
		return this.names;
	}
	setLocalize(e) {
		this.names = e, this.changed();
	}
	configOf(e) {
		if (this.settled !== e) {
			let t = (...t) => JSON.stringify(t.reduce((e, { change: t }) => t(e), e)) === JSON.stringify(e);
			this.made = this.made.filter((e, n, r) => !(e.isSaved && t(e, ...r.slice(n + 1).filter((t) => t.isSaved && [...t.sets].some((t) => e.sets.has(t))))));
			for (let [e, n] of this.errors) t(n) && this.errors.delete(e);
			this.settled = e, this.corrected = void 0;
		}
		return this.made.length === 0 ? e : (this.corrected ??= {
			dashboard: e,
			config: this.made.reduce((e, { change: t }) => t(e), e)
		}, this.corrected.config);
	}
	hasProblem(e, t = [e]) {
		return this.hasFailed(e) || this.isFile && this.made.some((e) => t.some((t) => e.sets.has(t)));
	}
	hasFailed(e) {
		return this.errors.has(e);
	}
	get messages() {
		return [...new Set([...this.errors.values()].map(({ message: e }) => e))];
	}
	get fileNote() {
		return this.isBlock ? "yaml_settings" : "found_yaml";
	}
	linesToCopy(e) {
		if (!this.isFile || this.made.length === 0) return;
		let t = this.configOf(e);
		return this.isBlock ? pb({ [h1]: t }) : pb({ topics: t.topics ?? {} }, "  ");
	}
	async choose(e, t, n, { setting: r, sets: i = [t] } = {}) {
		let a = {
			key: t,
			setting: r,
			sets: new Set(i),
			change: n,
			isSaved: !1,
			at: this.count++
		};
		this.made = [...this.made, a];
		for (let [e, n] of this.errors) (e === t || n.setting === r && uE(n.open, a.sets)) && this.errors.delete(e);
		if (this.changed(), this.isFile) this.replaceEarlier(a), this.changed();
		else {
			try {
				await l6(e, this.urlPath, n), a.isSaved = !0;
				let t = i0(e, this.urlPath);
				typeof t == "object" && t.source !== "strategy" && (this.settled = void 0), this.replaceEarlier(a);
			} catch (e) {
				if (e instanceof d6 && e.reason === "yaml") this.isFile = !0, this.isBlock = e.block !== void 0;
				else {
					this.drop(a);
					let o = e instanceof Error ? e.message : String(e), s = this.made.filter(({ at: e, setting: t }) => e > a.at && t === r), c = new Set(i.filter((e) => !s.some((t) => t.sets.has(e))));
					c.size > 0 && this.errors.set(t, {
						setting: r,
						message: o,
						change: n,
						open: c,
						at: a.at
					});
				}
			}
			this.changed();
		}
	}
	replaceEarlier(e) {
		this.made = this.made.filter((t) => t.at >= e.at || t.setting !== e.setting || !uE(t.sets, e.sets));
		for (let [t, { open: n, at: r, setting: i }] of this.errors) if (!(r > e.at || i !== e.setting)) {
			for (let t of e.sets) n.delete(t);
			n.size === 0 && this.errors.delete(t);
		}
	}
	drop(e) {
		this.made = this.made.filter((t) => t !== e);
	}
	changed() {
		this.corrected = void 0;
		for (let e of this.listeners) e();
	}
}, fE, pE = () => fE?.path === window.location.pathname;
S(), dl(), T(), $();
var mE = l`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`, hE = (e, t = !1) => t ? y`<h3>${e}</h3>` : y`<h2>${e}</h2>`, gE = class extends Q {
	static {
		this.styles = [
			Z,
			mE,
			l`
      ha-icon {
        display: inline-flex;
        margin-right: 8px;
        vertical-align: -4px;
        --mdc-icon-size: 20px;
      }
    `
		];
	}
	static getStubConfig(e) {
		return { heading: w(e, "heading") };
	}
	static getConfigElement() {
		return w7("heading");
	}
	setConfig(e) {
		wc(e, "heading"), Tc(e, {
			heading: "text",
			icon: "text"
		}), super.setConfig(e);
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
		let { heading: e, icon: t } = this.config ?? {}, n = t ? y`<ha-icon aria-hidden="true" .icon=${t}></ha-icon>` : b;
		return y`<h2>${n}${e}</h2>`;
	}
};
S(), T();
var _E = l`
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
  /* Names are cut, figures and what stands with them never. */
  .pieces {
    display: flex;
    gap: 0.3em;
  }
  .what {
    min-width: 1.2em;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .amount {
    flex: none;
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
`, vE = (e) => y`<span class="label pieces">
    ${e.map(({ name: e, amount: t }, n) => y`${n === 0 ? b : y`<span class="dot">·</span>`}
          <span class="what">${e}</span>
          ${t === void 0 ? b : y`<span class="amount">${t}</span>`}`)}
  </span>`, yE = (e, t, n) => y`<ul class="surface" role="list" lang=${C(e)}>
    ${fn(t, ({ entity: e }) => e, ({ entity: e, name: t, text: r, pieces: i, icon: a, level: o, isWarning: s, isOpen: c }) => y`<li>
          <button
            class="line ${c ? "open" : ""} ${s ? "warning" : ""}"
            @click=${() => n(e)}
          >
            <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
            <span>
              <span class="name">${t}</span>
              ${i ? vE(i) : y`<span class="label">${r}</span>`}
            </span>
            ${o === void 0 ? b : y`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
                  </span>`}
          </button>
        </li>`)}
  </ul>`, bE = class {
	constructor() {
		this.shown = [];
	}
	update(e, t) {
		let n = new Map(e.map((e) => [e.entity, e])), r = this.shown.map((e) => n.get(e.entity) ?? t(e)), i = new Set(r.map(({ entity: e }) => e));
		return this.shown = [...r, ...e.filter(({ entity: e }) => !i.has(e))], this.shown;
	}
};
S(), xv(), J(), pr(), h_(), T(), D(), F(), Ey(), $(), b8();
var xE = 6, SE = "rest", CE = "all", wE = 50, TE = ({ key: e, subject: t }) => t?.alike ? `several ${e}` : t?.source === void 0 ? t?.field ? `field ${t.field}` : e : `source ${t.source}`, EE = (e) => e.sets ?? e.subject?.alike?.map((e) => `source ${e}`) ?? [TE(e)], eD = class extends Q {
	static {
		this.styles = [
			Z,
			mE,
			_E,
			cE,
			l`
      /* A button at the far end of a wide screen would not look as if it belonged to its name. */
      .page {
        max-width: 760px;
      }
      /* Below "Shown", so that it does not look like a group of its own. */
      h3 {
        margin-top: 8px;
        font-size: 15px;
      }
      p {
        margin: 0 4px;
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
      .group {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
      /* The buttons go below the text where there is no space beside it. */
      .item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 14px;
        min-height: 64px;
        padding: 10px 16px;
      }
      .item .icon {
        --mdc-icon-size: 24px;
      }
      .words {
        flex: 1 1 150px;
        min-width: 0;
        min-height: 44px;
        display: grid;
        align-content: center;
      }
      /* The text of a person changes and has space for the longest, which needs the whole width. */
      .person > .words {
        flex-basis: 75%;
      }
      .texts {
        display: grid;
      }
      /* The text of the beginning keeps its space, so that a choice moves nothing. */
      .texts > .label {
        grid-area: 1 / 1;
        min-width: 0;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .texts > [aria-hidden] {
        visibility: hidden;
      }
      .warning .label {
        color: var(--fh-warning-text);
      }
      .choices {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
        margin-inline-start: auto;
      }
      .choices button {
        min-height: 44px;
        padding: 0 14px;
        font-size: 14px;
        font-weight: 600;
        text-align: center;
        overflow-wrap: anywhere;
        border-radius: var(--fh-radius-control);
        background: var(--fh-control);
      }
      .choices button[aria-pressed="true"] {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      .choices :is(button:disabled:not(.waiting), [aria-disabled="true"]) {
        opacity: 0.4;
        cursor: default;
      }
      .choices .arrow {
        --mdc-icon-size: 18px;
        color: inherit;
      }
      .choices button > span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      /* What a button asks, below everything else of its line. */
      .answers {
        flex: 1 0 100%;
        align-items: center;
      }
      .answers .texts {
        flex: 1 1 150px;
      }
      .all {
        padding: 0 16px;
      }
      .bundle,
      h2 button {
        width: 100%;
        min-height: 44px;
        display: flex;
        align-items: center;
        gap: 14px;
      }
      h2 button {
        font-weight: inherit;
        border-radius: var(--fh-radius-control);
      }
      .bundle {
        min-height: 64px;
        padding: 10px 16px;
        border-radius: var(--fh-radius);
      }
      .bundle:focus-visible {
        outline-offset: -5px;
      }
      .bundle .icon {
        --mdc-icon-size: 24px;
      }
      .bundle .words {
        flex: 1;
      }
      .bundle .label {
        white-space: normal;
      }
      .arrow {
        flex: none;
        --mdc-icon-size: 22px;
        color: var(--fh-text-soft);
        transition: transform 0.2s;
      }
      [aria-expanded="true"] .arrow {
        transform: rotate(180deg);
      }
      .source {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 14px;
        min-height: 44px;
        padding: 6px 16px;
        font-size: 14px;
        overflow-wrap: anywhere;
      }
      .source > :first-child {
        flex: 1 1 0;
        min-width: 0;
      }
      .source .choices {
        margin-inline-start: 0;
      }
      .source .label {
        display: block;
        white-space: normal;
      }
      .device {
        padding-inline-start: 36px;
      }
      /* Over the end of the page, so that no line moves when it appears. */
      .problem {
        position: sticky;
        bottom: calc(var(--space-below) + env(safe-area-inset-bottom, 0px));
        z-index: 1;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        padding: 14px 16px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface-solid);
        box-shadow: var(--fh-shadow-popup);
      }
      .problem p {
        margin: 0;
        color: var(--fh-text);
      }
      pre {
        margin: 0;
        padding: 12px;
        max-height: 220px;
        overflow: auto;
        user-select: all;
        font-size: 13px;
        border-radius: var(--fh-radius-control);
        background: var(--fh-control);
      }
    `
		];
	}
	constructor() {
		super(), this.presence = new y8(this, (e) => {
			let { config: t } = this;
			return t ? wy(this.discoveryNow(e).presence.persons) : [];
		}), this.isLoadingNames = !1, this.hasAskedForNames = !1, new Y(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.session = (fE && pE() || (fE = new dE()), fE), this.stopSession = this.session.onChange(() => this.requestUpdate()), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopSession?.(), pE() || (fE = void 0);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return Ty(this.discoveryNow(e).presence.persons);
	}
	firstUpdated(e) {
		super.firstUpdated(e);
		let t = this.session?.pressed, n = !document.activeElement || document.activeElement === document.body;
		t && n && [...this.renderRoot.querySelectorAll(".choices button")].find(({ dataset: e }) => e.id === t)?.focus({ preventScroll: !0 });
	}
	discoveryNow(e) {
		return this.discoveryWith(e, this.session?.configOf(this.dashboard) ?? this.dashboard);
	}
	discoveryWith(e, t) {
		if (t === this.dashboard) return this.discovery(e);
		let n = this.home(e);
		return (this.corrected?.config !== t || this.corrected.home !== n) && (this.corrected = {
			config: t,
			home: n,
			discovery: t_(e, t, { ...n })
		}), this.corrected.discovery;
	}
	render() {
		var e;
		let { hass: t, session: n } = this;
		if (!t || !n) return b;
		let r = this.isAutomatic ? "unknown" : this.answer, i = typeof r == "object" ? r : void 0, a = i?.canSavePopups === !1, o = n.configOf(this.dashboard), s = this.discoveryWith(t, o), c = i?.byHand ? function(e, t) {
			let { layout: n, items: r } = e, { topicTiles: i, topicPages: a, hasToday: o } = t, s = [...i].filter(T3).flatMap((t) => n_(e, t) ?? []), c = {
				security: a.has("security") ? r.security : [],
				household: xC(e, t)
			};
			for (let e of ["security", "household"]) c[e].length > 0 && !s.some((t) => t[e].length > 0) && s.push({
				topic: e,
				household: [],
				security: [],
				[e]: c[e]
			});
			return {
				...e,
				layout: {
					...n,
					tiles: s,
					today: o ? n.today : void 0,
					isTodayGone: !o
				}
			};
		}(s, i.byHand) : s, l = t.user?.is_admin === !0, u = !a && l && !this.preview, d = {
			hass: t,
			config: o,
			discovery: c,
			canChoose: u,
			isWaiting: r === "pending"
		}, f = this.withNames(t, n.frozen) ?? this.viewOf(d), p = i?.byHand !== void 0, m = a ? "found_note_fixed" : (e = {
			isAdmin: l,
			isByHand: p,
			canChoose: u
		}).isAdmin ? e.canChoose ? e.isByHand ? "found_note_by_hand" : "found_note" : "found_note_editing" : e.isByHand ? "found_note_read_by_hand" : "found_note_read";
		return y`<div
        class="page"
        lang=${C(t)}
        style="${mv(N(this.dashboard), P(t))} --space-below: ${this.hasBar(t, i) ? 84 : 14}px"
      >
        <p>${w(t, f.lines.length > 0 ? m : "found_nothing")}</p>
        ${f.isAlone && !p ? y`<p>${w(t, "found_alone")}</p>` : b}
        ${f.lines.length > 0 ? this.groups(d, f, i?.byHand) : b}
        ${this.rest(d, f)} ${this.problem(t, n)}
      </div>
      <span class="said" role="status">${this.saidText(d)}</span>`;
	}
	hasBar(e, t) {
		let { dashboard: n } = this;
		return T9(e, n, t?.bars ? t.bars.get(E.found) ?? [] : x9(e, n, this.discovery(e).layout), (e) => this.hasPage(e)).length > 0;
	}
	withNames(e, t) {
		let n = this.session;
		if (!t || t.isNamed || !n.localize) return t;
		let r = this.linesOf(e, t.config, t.discovery), i = new Map(r.map(({ key: e, name: t }) => [e, t])), a = t.lines.map((e) => ({
			...e,
			name: i.get(e.key) ?? e.name
		}));
		return n.frozen = {
			...t,
			lines: a,
			isNamed: !0
		}, n.frozen;
	}
	linesOf(e, t, n) {
		let { localize: r = e.localize, offered: i } = this.session;
		return fT({
			...e,
			localize: r
		}, t, n, this.presence.checks, i);
	}
	viewOf({ hass: e, config: t, discovery: n }) {
		let r = this.linesOf(e, t, n);
		!this.hasAskedForNames && r.some(({ hasIntegration: e }) => e) && (this.hasAskedForNames = !0, this.loadNames());
		let i = this.session.localize !== void 0;
		return {
			lines: r,
			isAlone: aE(n, r),
			config: t,
			discovery: n,
			isNamed: i
		};
	}
	groups(e, t, n) {
		let { hass: r } = e, i = (e) => t.lines.filter((t) => t.group === e), [a, o, s, c, l] = [
			i("suggested"),
			i("shown"),
			i("unsure"),
			i("sockets"),
			i("left_out")
		], u = (n) => this.list(e, t, n), d = (e, t, n, i = b) => n.length === 0 ? b : y`<div class="group">
            ${hE(w(r, e))}
            <p>${w(r, t)}</p>
            ${u(n)} ${i}
          </div>`, f = o.filter(({ isBrowser: e }) => e), p = o.filter(({ isBrowser: e }) => !e), m = [...new Set(p.map(({ place: e }) => e))], h = (e) => {
			if (e) return hE(w(r, _C(e)), !0);
			if (!n) return b;
			let t = p.every(({ place: e, topic: t }) => e || t === "today" || t && n.headerTopics.has(t)), { hasHints: i } = n;
			return y`<p>${w(r, t ? i ? "found_no_tile_but_header_and_hints" : "found_no_tile_but_header" : "found_no_tile")}</p>`;
		}, g = this.session.opened.has("left_out");
		return y`${d("found_suggested", "found_suggested_note", a, this.leaveAll(e, t, a))}
      <div class="group">
        ${hE(w(r, "found_shown"))}
        ${o.length === 0 ? y`<div class="surface empty">${w(r, "found_none")}</div>` : b}
        ${f.length > 0 ? u(f) : b}
        ${m.map((e) => y`${h(e)} ${u(p.filter((t) => t.place === e))}`)}
      </div>
      ${d("found_unsure", "found_unsure_note", s)}
      ${d("found_sockets", "found_sockets_note", c)}
      ${l.length === 0 ? b : y`<div class="group">
              <h2>
                <button aria-expanded=${g} @click=${() => this.toggle("left_out")}>
                  <span>${w(r, "found_left_out")} · ${l.length}</span>
                  <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
                </button>
              </h2>
              ${g ? u(l) : b}
            </div>`}`;
	}
	list(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let e of n) {
			let t = r.get(e.kind);
			t ? t.push(e) : r.set(e.kind, [e]);
		}
		let i = [...r.values()].flatMap((e) => e.length < xE ? e.map((e) => [e]) : [e]);
		return y`<ul class="surface" role="list">
      ${fn(i, ([e]) => e.key, (n) => n.length === 1 ? this.item(e, t, n[0]) : this.bundle(e, t, n))}
    </ul>`;
	}
	bundle(e, t, n) {
		let { hass: r } = e, { group: i, kind: a, things: o, shared: s, icon: c } = n[0], l = this.session.opened.has(a), u = w(r, o, { count: n.length }), d = i === "left_out" ? w(r, "found_same_kind", { things: u }) : u;
		return y`<li>${this.opener(a, c, d, s)}</li>
      ${l ? fn(n, ({ key: e }) => e, (n) => this.item(e, t, n)) : b}`;
	}
	opener(e, t, n, r) {
		return y`<button
      class="bundle ${e === SE ? SE : ""}"
      aria-expanded=${this.session.opened.has(e)}
      @click=${() => this.toggle(e)}
    >
      <span class="icon"><ha-icon .icon=${t}></ha-icon></span>
      <span class="words">
        <span class="name">${n}</span>
        <span class="label">${r}</span>
      </span>
      <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
    </button>`;
	}
	stateOf({ hass: e, config: t, discovery: n }, r) {
		return r.subject && vC(e, t, n, r.subject);
	}
	changeOf(e, t) {
		let { hass: n, discovery: r } = e;
		if (this.hasProblem(e, t)) return w(n, "found_not_saved");
		let i = this.stateOf(e, t), { subject: a, before: o } = t;
		if (a && i && o) {
			if (a.type === "person" && i.is === "shown" && o.is === "shown") {
				let e = cT(n, r, this.presence.checks, a.leads[0]);
				return e === t.text ? void 0 : e;
			}
			if (i.is !== o.is || i.isUsed !== o.isUsed || i.option !== o.option) return function(e, t, n, r, i) {
				let { is: a, isUsed: o, option: s } = r;
				switch (a) {
					case "shown":
						if (n.type === "presence") {
							let t = n.options?.find(({ id: e }) => e === s)?.name;
							return w(e, "found_presence_for", { name: t ?? "" });
						}
						return i.is === "shown" ? w(e, o ? "found_read_used" : "found_read_left") : bC(e, t, n);
					case "left_out": return w(e, n.type === "source" && s ? "found_left_out_with_field" : "found_now_left_out");
					case "taken": return w(e, "found_with_device");
					case "switch": return w(e, "found_has_switch");
					case "no_switch": return w(e, "found_no_switch");
					case "unsure": return w(e, "found_unsure");
					case "settled":
					case "mixed": return w(e, "found_settled");
					case "suggested":
					case "recognised":
					case "accepted": return uC(e, n, r);
				}
			}(n, r, a, i, o);
		}
	}
	hasProblem(e, t) {
		let n = this.session;
		return n.hasProblem(TE(t), EE(t)) ? !0 : t.group === "suggested" && n.hasFailed(CE) && this.stateOf(e, t)?.is === "suggested";
	}
	leaveAll(e, t, n) {
		if (!e.canChoose || n.length < 2) return b;
		let r = (t) => this.stateOf(e, t)?.is === "suggested", i = n.filter(r).map((e) => {
			let { subject: t } = e;
			if (!t?.alike) return e;
			let n = t.alike.filter((n) => r({
				...e,
				subject: {
					...t,
					source: n,
					alike: [n]
				}
			}));
			return {
				...e,
				subject: {
					...t,
					alike: n
				}
			};
		}), a = {
			key: CE,
			name: "",
			text: w(e.hass, "found_now_left_out"),
			sets: i.flatMap(EE)
		}, o = {
			label: "leave_all_out",
			isDisabled: i.length < 2,
			change: ((e) => (t) => e.reduce((e, t) => {
				let { field: n, source: r } = t;
				if (r !== void 0) {
					let n = e.topics?.sources ?? {};
					return aS(e, eC(t).filter((e) => !n[e]), "leave_out");
				}
				return !n || e.topics?.fields?.[n] ? e : iS(e, n, "leave_out");
			}, t))(i.map(({ subject: e }) => e))
		};
		return y`<div class="choices all">${this.button(e, t, a, o, CE)}</div>`;
	}
	item(e, t, n) {
		let { canChoose: r } = e, { name: i, text: a, longest: o, icon: s, subject: c, group: l } = n, u = this.changeOf(e, n), d = this.stateOf(e, n), f = r && c && d ? function(e, t) {
			let { is: n, isUsed: r, option: i } = t, { type: a, question: o, ids: s, leads: c, leave: l, options: u = [] } = e;
			if (a === "field" || a === "source") return function(e, t) {
				let { source: n, field: r, isSuggestion: i } = e, a = eC(e), o = t.is === "settled", s = n === void 0 ? ((e) => ({ change: (t) => iS(t, e, sm(e) ? void 0 : "show") }))(r) : cC(a, e, t), c = (e) => n === void 0 ? iS(e, r, "leave_out") : aS(e, a, "leave_out");
				return i ? [{
					label: "show",
					isPressed: oC(t),
					isDisabled: o,
					...n === void 0 ? s : lC(a, t)
				}, {
					label: "leave_out",
					isPressed: t.is === "left_out",
					isDisabled: o,
					change: c
				}] : oC(t) ? [{
					label: "leave_out",
					other: "show",
					change: c
				}] : [{
					label: "show",
					other: "leave_out",
					isDisabled: o,
					...s
				}];
			}(e, t);
			let d = n === "taken" || n === "settled", f = (e) => (t) => c.reduce((t, n) => function(e, t, n) {
				let r = E9(tS(e, t), "show", t, !0);
				return n ? E9(r, "used", t, n === "used") : r;
			}(t, n, e), yC(s, tS)(t)), p = yC(l, eS);
			if (a === "socket") {
				let e = n === "switch", t = ["add_switch", "remove_switch"], [r, i] = e ? t.reverse() : t;
				return [{
					label: r,
					other: i,
					isDisabled: d,
					change: (t) => ((e, t, n) => E9(e, "switchable", t, n))(t, s[0], !e)
				}];
			}
			if (a === "person") {
				let e = s[0], t = n === "shown";
				return [
					{
						label: "found_presence_automatic",
						isPressed: t && i === void 0,
						isDisabled: !t,
						setting: "presence",
						change: (t) => rS(t, e)
					},
					...u.map((n) => ({
						label: "found_source",
						text: n.name,
						isPressed: t && i === n.id,
						isDisabled: !t,
						setting: "presence",
						change: (t) => rS(t, e, n.id)
					})),
					t ? {
						label: "leave_out",
						other: "show",
						change: p
					} : {
						label: "show",
						other: "leave_out",
						isDisabled: d,
						change: yC(s, tS)
					}
				];
			}
			if (a === "presence") {
				let e = s[0];
				return [...u.map((t) => ({
					label: "found_person",
					text: t.name,
					isPressed: n === "shown" && i === t.id,
					isDisabled: d,
					change: (n) => oS(n, e, t.id)
				})), {
					label: "leave_out",
					isPressed: n === "left_out",
					isDisabled: d,
					change: (t) => oS(t, e)
				}];
			}
			if (a === "device") return n === "shown" ? [{
				label: "leave_out",
				other: "show",
				change: p
			}] : [{
				label: "show",
				other: "leave_out",
				isDisabled: d,
				change: f()
			}];
			let m = n === "shown";
			return [...o === "left_or_used" ? [{
				label: "level_left",
				isPressed: m && !r,
				change: f("left")
			}, {
				label: "level_used",
				isPressed: m && r === !0,
				change: f("used")
			}] : [{
				label: "show",
				isPressed: m,
				change: f()
			}], {
				label: "leave_out",
				isPressed: n === "left_out",
				change: p
			}].map((e) => ({
				...e,
				...d && { isDisabled: d }
			}));
		}(c, d) : [], p = y`<span class="name">${i}</span>
      <span class="texts">
        <span class="label" aria-hidden=${u === void 0 ? b : "true"}>${a}</span>
        ${u === void 0 ? b : y`<span class="label">${u}</span>`}
        ${o === void 0 ? b : y`<span class="label space" aria-hidden="true">${o}</span>`}
      </span>`;
		return y`<li
      class="item ${this.hasProblem(e, n) ? "warning" : ""} ${o === void 0 ? "" : "person"}"
    >
      <span class="icon"><ha-icon .icon=${s}></ha-icon></span>
      ${l === "unsure" ? y`<button class="words" @click=${() => this.popup({ entityId: c.leads[0] })}>
              ${p}
            </button>` : y`<span class="words">${p}</span>`}
      ${f.length > 0 ? y`<span class="choices">
              ${f.map((r, i) => this.button(e, t, n, r, `${n.key} ${i}`))}
            </span>` : b}
      ${f.map((r, i) => this.answers(e, t, n, r, `${n.key} ${i}`))}
    </li>`;
	}
	button({ hass: e, isWaiting: t }, n, r, i, a) {
		let { label: o, text: s = w(e, o), other: c, isPressed: l, isDisabled: u = !1 } = i, { name: d } = r, f = u && this.session.pressed === a;
		return y`<button
      class=${t && !u ? "asks waiting" : "asks"}
      data-id=${a}
      data-other=${c ? w(e, c) : ""}
      aria-label=${d ? `${s}: ${d}` : s}
      aria-expanded=${i.asks ? this.session.opened.has(a) : b}
      aria-pressed=${l ?? b}
      aria-disabled=${f ? "true" : b}
      ?disabled=${u && !f || t}
      @click=${() => {
			if (u) return;
			if (i.asks) return this.toggle(a);
			if (l) return;
			let e = this.session;
			e.frozen ??= n, e.pressed = a, this.said = r, e.choose(this.hass, TE(r), i.change, {
				setting: i.setting,
				sets: EE(r)
			});
		}}
    >
      <span
        >${s}${i.asks ? y`<ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>` : b}</span
      >
    </button>`;
	}
	answers(e, t, n, { asks: r }, i, a) {
		if (!r || !this.session.opened.has(i)) return b;
		let o = w(e.hass, "found_where");
		return y`<span class="choices answers" role="group" aria-label="${o} ${n.name}">
      <span class="texts">
        <span class="label" aria-hidden=${a === void 0 ? b : "true"}>${o}</span>
        ${a === void 0 ? b : y`<span class="label">${a}</span>`}
      </span>
      ${r.map((r, a) => this.button(e, t, n, r, `${i} ${a}`))}
    </span>`;
	}
	saidText(e) {
		let { said: t } = this;
		if (!t) return "";
		let n = this.changeOf(e, t) ?? t.text;
		return t.name ? `${t.name}: ${n}` : n;
	}
	rest(e, t) {
		let { hass: n } = e, r = nw(n, t.discovery, this.session.localize);
		if (!r) return b;
		let i = this.session.opened.has(SE) ? rw(n, e.config) : void 0;
		return y`<ul class="surface" role="list">
      <li>${this.opener(SE, "mdi:counter", r.title, w(n, "found_rest_note"))}</li>
      ${i ? r.sources.map((n) => this.restSource(e, t, n, i)) : b}
    </ul>`;
	}
	restSource(e, t, n, r) {
		let { hass: i, canChoose: a } = e, { id: o, name: s, count: c, devices: l, isFixed: u } = n;
		if (!a || u) return this.restLine(s, c);
		if (!l) return this.restItem(e, t, n, `rest ${o}`, { isDisabled: !r.has(o) });
		let d = `devices ${o}`, f = l.length - wE;
		return y`${this.restLine(s, c, this.button(e, t, {
			key: d,
			name: s,
			text: ""
		}, {
			label: "add_source",
			asks: [],
			change: (e) => e
		}, d))}
    ${this.session.opened.has(d) ? y`${l.slice(0, wE).map((n) => this.restItem(e, t, n, `rest ${o} ${n.id}`, { isDevice: !0 }))}
          ${f > 0 ? y`<li class="source device">
                  <span>${w(i, "more_devices", { count: f })}</span>
                </li>` : b}` : b}`;
	}
	restLine(e, t, n = b) {
		return y`<li class="source">
      <span>${e}</span> <span>${t}</span>
      ${n === b ? b : y`<span class="choices">${n}</span>`}
    </li>`;
	}
	restItem(e, t, { id: n, name: r, count: i }, a, { isDevice: o = !1, isDisabled: s = !1 } = {}) {
		let { hass: c, config: l } = e, u = TS(n), d = {
			key: a,
			name: r,
			text: "",
			subject: u,
			before: vC(c, l, t.discovery, u)
		}, f = this.stateOf(e, d), p = this.session.opened.has(a), m = {
			label: "add_source",
			isDisabled: s && !p,
			asks: sC([n], er, f).map((e) => ({
				...e,
				isDisabled: s
			})),
			change: (e) => e
		}, h = this.changeOf(e, d);
		return y`<li
      class="source ${o ? "device" : ""} ${this.hasProblem(e, d) ? "warning" : ""}"
    >
      <span
        >${r}
        ${h !== void 0 && !p ? y`<span class="label">${h}</span>` : b}</span
      >
      <span>${i}</span>
      <span class="choices">${this.button(e, t, d, m, a)}</span>
      ${this.answers(e, t, d, m, a, h)}
    </li>`;
	}
	problem(e, t) {
		let { messages: n } = t, r = t.linesToCopy(this.dashboard);
		return n.length === 0 && r === void 0 ? b : y`<div class="problem">
      <p role="alert">
        ${r === void 0 ? `${w(e, "save_failed")}: ${n.join(" ")}` : w(e, t.fileNote)}
      </p>
      ${r === void 0 ? b : y`<pre tabindex="0">${r}</pre>`}
    </div>`;
	}
	toggle(e) {
		let { opened: t } = this.session;
		t.delete(e) || t.add(e), e === SE && this.loadNames(), this.requestUpdate();
	}
	async loadNames() {
		let e = this.session;
		if (!(e.localize || this.isLoadingNames)) {
			this.isLoadingNames = !0;
			try {
				let t = await this.hass?.loadBackendTranslation?.("title");
				t && e.setLocalize(t);
			} catch {} finally {
				this.isLoadingNames = !1;
			}
		}
	}
};
S(), T(), D(), $();
var tD = l`
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 12px;
    margin-inline-start: -8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--fh-text-soft);
    border-radius: var(--fh-radius-control);
    --mdc-icon-size: 18px;
  }
`, nD = class extends Q {
	static {
		this.styles = [Z, tD];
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
		let { hass: e } = this;
		return !e || !this.hasPage(E.found) ? b : y`<button @click=${() => oa(this, E.found)}>
      ${w(e, "found")}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
	}
};
// src/cards/hiding.ts
S();
var rD = l`
  :host([hidden]) {
    display: none;
  }
`;
function iD(e, t) {
	t !== e.hidden && (e.hidden = t, e.dispatchEvent(new CustomEvent("card-visibility-changed", {
		detail: { value: !t },
		bubbles: !0,
		composed: !0
	})));
}
S(), xv(), h_(), l1(), T(), F(), _3(), $();
var aD = "(max-width: 870px)", oD = 3, sD = 5, cD = class extends Q {
	static {
		this.properties = { isOpen: { state: !0 } };
	}
	static {
		this.styles = [
			Z,
			mE,
			_E,
			rD,
			l`
      :host {
        /* Below the bar of Home Assistant when the chip leads here. */
        scroll-margin-top: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px) + 8px);
      }
      h2:focus {
        outline: none;
      }
      h2:focus-visible {
        outline: 2px solid var(--fh-accent-text);
        outline-offset: 2px;
        border-radius: 4px;
      }
      .line .icon {
        color: var(--fh-warning-text);
      }
      .line.danger .label {
        font-weight: 600;
        color: var(--fh-warning-text);
      }
      .value {
        max-width: 8em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
      .more {
        display: block;
        width: 100%;
        min-height: 48px;
        padding: 10px 16px;
        border-radius: var(--fh-radius);
        font-size: 14px;
        color: var(--fh-text-soft);
      }
      .more:focus-visible {
        outline-offset: -5px;
      }
    `
		];
	}
	constructor() {
		super(), this.connectedWhileHidden = !0, this.narrow = window.matchMedia(aD), this.onWidth = () => this.requestUpdate(), this.isOpen = !1, new Y(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return w7("hints");
	}
	connectedCallback() {
		super.connectedCallback(), this.stopOffering = (
		// src/core/hints-place.ts
		function(e) {
			return a1.add(e), o1.forEach((e) => e()), () => {
				a1.delete(e), o1.forEach((e) => e());
			};
		})(this), this.narrow.addEventListener("change", this.onWidth);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopOffering?.(), this.narrow.removeEventListener("change", this.onWidth);
	}
	getCardSize() {
		return 4;
	}
	showHints() {
		let e = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		this.scrollIntoView({
			behavior: e ? "auto" : "smooth",
			block: "start"
		}), this.renderRoot.querySelector("h2")?.focus({ preventScroll: !0 });
	}
	watched(e) {
		return f3(e, this.home(e), this.discovery(e));
	}
	hints(e) {
		return u3({
			hass: e,
			config: this.dashboard,
			home: this.home(e),
			discovery: this.discovery(e),
			now: /* @__PURE__ */ new Date()
		});
	}
	willUpdate(e) {
		super.willUpdate(e);
		let { hass: t } = this;
		t && iD(this, !this.preview && this.hints(t).length === 0);
	}
	render() {
		let { hass: e } = this;
		if (!e || this.hidden) return b;
		let t = this.hints(e), { length: n } = t, r = this.narrow.matches ? oD : sD, i = this.isOpen ? t : t.slice(0, r);
		return y`<div class="page" style=${mv(N(this.dashboard), P(e))}>
      <h2 tabindex="-1">${w(e, "count_hints", { count: n })}</h2>
      ${n === 0 ? y`<div class="surface empty">${w(e, "no_hints")}</div>` : y`<ul class="surface" role="list" lang=${C(e)}>
              ${fn(i, ({ key: e }) => e, (e) => y`<li>${this.line(e)}</li>`)}
              ${n > r ? y`<li>${this.toggle(e, n - r)}</li>` : b}
            </ul>`}
    </div>`;
	}
	line({ entity: e, name: t, text: n, pieces: r, value: i, icon: a, isDanger: o }) {
		return y`<button
      class="line ${o ? "danger" : ""}"
      @click=${() => this.popup({ entityId: e })}
    >
      <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
      <span>
        <span class="name">${t}</span>
        ${r ? vE(r) : y`<span class="label">${n}</span>`}
      </span>
      ${i === void 0 ? b : y`<span class="value">${i}</span>`}
    </button>`;
	}
	toggle(e, t) {
		let { isOpen: n } = this;
		return y`<button
      class="more"
      aria-expanded=${n}
      @click=${() => this.isOpen = !n}
    >
      ${n ? w(e, "show_less") : w(e, "more_hints", { count: t })}
    </button>`;
	}
};
S(), xv(), h_(), T(), F(), C4(), E4(), $();
var lD = "mdi:check", uD = (e, t) => ({
	...e,
	text: t,
	pieces: void 0,
	icon: lD,
	level: void 0,
	isWarning: !1
}), dD = class extends Q {
	static {
		this.styles = [
			Z,
			mE,
			_E
		];
	}
	constructor() {
		super(), this.needs = new bE(), this.silent = new bE(), this.fine = new bE(), new Y(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.needs = new bE(), this.silent = new bE(), this.fine = new bE(), this.requestUpdate();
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
		return w4(e, this.items(e));
	}
	render() {
		let { hass: e } = this, t = e && this.items(e);
		if (!t || t.length === 0) return b;
		let { needs: n, silent: r, fine: i } = this.lines(e, t), a = (e) => hE(e, this.config?.below_heading), o = (t, n) => n.length === 0 ? b : y`${a(t)} ${yE(e, n, (e) => this.popup({ entityId: e }))}`, s = w(e, "title_needs_you"), c = n.length + r.length === 0;
		return y`<div class="page" style=${mv(N(this.dashboard), P(e))}>
      ${c ? y`${a(s)}
              <div class="surface empty">${w(e, "all_done")}</div>` : o(s, n)}
      ${o(w(e, "title_not_reachable"), r)} ${o(w(e, "all_good"), i)}
    </div>`;
	}
	lines(e, t) {
		let n = n4(e, this.dashboard, t, /* @__PURE__ */ new Date()), r = new Set(t.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), i = /* @__PURE__ */ new Set(), a = (e, t, n) => {
			let a = ({ entity: e }) => r.has(e) && !i.has(e), o = e.update(t.filter(a), n).filter(a);
			for (let { entity: e } of o) i.add(e);
			return o;
		}, o = new Map(n.silent.map((e) => [e.entity, e]));
		return {
			needs: a(this.needs, n.needs, (t) => o.get(t.entity) ?? uD(t, w(e, "done"))),
			silent: a(this.silent, n.silent, (t) => uD(t, w(e, "reachable_again"))),
			fine: a(this.fine, n.fine, (e) => ({
				...e,
				text: "–",
				pieces: void 0,
				level: void 0
			}))
		};
	}
};
S(), z(), J(), h_(), T(), D(), uy(), t6(), E4(), $();
var fD = 5, pD = class extends Q {
	static {
		this.styles = [Z, l`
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
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        pointer-events: auto;
      }
      .page {
        position: relative;
        flex: 1 1 auto;
        display: grid;
        justify-items: center;
        gap: 2px;
        min-width: 62px;
        max-width: 140px;
        min-height: 52px;
        padding: 6px 2px;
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
      /* Five pages share the width of a phone; a long name is cut. */
      .full .page {
        min-width: 44px;
      }
      .scrolls .page {
        flex-shrink: 0;
      }
      @media (min-width: 600px) {
        .bar .page {
          min-width: 76px;
          padding-inline: 12px;
        }
      }
      .title {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .page[aria-current] {
        background: var(--fh-control);
        color: var(--fh-text);
      }
      /* At the icon and out of the flow, so that the page keeps its size with every number. */
      .count {
        position: absolute;
        top: 2px;
        inset-inline-start: calc(50% + 5px);
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 9px;
        line-height: 18px;
        text-align: center;
        color: var(--fh-surface-solid);
        background: var(--fh-text);
      }
      .count.warning {
        color: var(--fh-on-warning);
        background: var(--fh-warning);
      }
    `];
	}
	constructor() {
		super(), this.restore = [], this.isNew = !0, new Y(this);
	}
	connectedCallback() {
		super.connectedCallback();
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => hc(t, n) === e);
		this.restore = [iy(this, t?.background === void 0)], t && this.restore.push(cy(this)), this.isNew = !0, this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (let e of this.restore) e();
		this.leaveSpace();
	}
	leaveSpace() {
		this.releaseSpace?.(), this.releaseSpace = void 0;
	}
	updated() {
		if (!this.isConnected) return;
		let e = this.renderRoot.querySelector(".bar");
		if (!e) return this.leaveSpace();
		this.releaseSpace ??= ly(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"), this.isNew && function(e) {
			let t = e.querySelector("[aria-current]");
			if (!t) return;
			let n = (e) => {
				let { left: t, width: n } = e.getBoundingClientRect();
				return t + n / 2;
			};
			e.scrollLeft += n(t) - n(e);
		}(e), this.isNew = !1;
	}
	pages(e) {
		let { pages: t = [] } = this.config ?? {};
		return T9(e, this.dashboard, t, (e) => this.hasPage(e));
	}
	tile(e, { path: t }) {
		let n = b9(t);
		return n && n_(this.discovery(e), n);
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
	watched(e) {
		return this.pages(e).flatMap((t) => {
			let n = this.tile(e, t);
			return n ? [...w4(e, n.household), ...w4(e, n.security)] : [];
		});
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return b;
		let n = this.pages(e);
		if (n.length === 0) return b;
		let r = n.length > fD ? "scrolls" : n.length === fD ? "full" : "";
		return y`<nav aria-label=${w(e, "pages")}>
      <div class="bar ${r}">
        ${n.map((n) => y`<button
              class="page"
              aria-current=${n.path === t.current ? "page" : b}
              @click=${() => oa(this, n.path)}
            >
              <ha-icon .icon=${n.icon ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span class="title">${n.title}</span> ${this.count(e, n)}
            </button>`)}
      </div>
    </nav>`;
	}
	count(e, t) {
		let n = this.tile(e, t);
		if (!n) return b;
		let { count: r, isWarning: i } = function(e, t, n, r) {
			let { openings: i, detectors: a, alarms: o } = e2(e, t, n.security), { needs: s } = n4(e, t, n.household, r), c = [...a, ...o].filter(({ isWrong: e }) => e), l = i.filter(({ isWrong: e }) => e), u = o.filter(({ isPending: e }) => e);
			return {
				count: c.length + l.length + u.length + s.length,
				isWarning: c.length > 0
			};
		}(e, this.dashboard, n, /* @__PURE__ */ new Date());
		return r === 0 ? b : y`<span class="count ${i ? "warning" : ""}">${r}</span>`;
	}
};
S(), xv(), h_(), T(), F(), Ey(), v2(), t6(), E4(), $(), b8();
var mD = class extends Q {
	static {
		this.styles = [
			Z,
			_E,
			l`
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
	constructor() {
		super(), this.presence = new y8(this, (e) => {
			let t = this.discovery(e);
			return t.items.security.length > 0 ? wy(Cy(t)) : [];
		}), new Y(this);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		let t = this.discovery(e);
		return [...w4(e, t.items.security), ...Ty(Cy(t))];
	}
	render() {
		let { hass: e } = this;
		if (!e) return b;
		let t = this.discovery(e), { items: n } = t;
		if (n.security.length === 0) return b;
		let r = Sy(e, t, this.presence.checks), { danger: i, alarm: a, groups: o, people: s } = (
		// src/core/topics/security.ts
		function(e, t, n, r) {
			let i = e2(e, t, n), { openings: a, alarms: o } = i, s = s2(o);
			return {
				danger: function(e, t) {
					let { detectors: n, alarms: r } = t, i = [...n, ...r];
					if (i.length === 0) return;
					let a = t2(e, t), o = i.filter(({ isPending: e, isUnreachable: t }) => e || t), s = new Set(i.filter(({ isUnreachable: e }) => e).map(({ thing: e }) => e)), c = [
						...a.map(h2),
						...g2(t),
						...s.size > 0 ? [w(e, "count_not_reachable", { count: s.size })] : []
					], l = n.length > 0 ? [w(e, "no_danger")] : _2(r), u = a.length > 0 ? a.flatMap(({ entities: e }) => e) : (o.length > 0 ? o : i).map(({ entity: e }) => e);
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
					icon: mu(e.states[s.entity]).icon,
					isWarning: s.isWrong
				},
				groups: function(e, t, n) {
					let r = /* @__PURE__ */ new Map();
					for (let { entity: i, name: a, text: o, icon: s, isWarning: c, isWrong: l, areaId: u } of n) {
						let n = r.get(u) ?? [];
						r.set(u, n), n.push({
							entity: i,
							name: xd(a, c2(e, t, u)),
							text: o,
							icon: s,
							isWarning: c,
							isOpen: l
						});
					}
					return [...r].map(([n, r]) => ({
						name: c2(e, t, n) ?? w(e, "without_area"),
						lines: r
					}));
				}(e, t, a),
				people: r.map((t) => {
					let { id: n } = t.person;
					return {
						entity: n,
						name: G(e.states[n], n),
						text: gy(e, t),
						icon: mu(e.states[n]).icon
					};
				}),
				open: a.filter(({ isWrong: e }) => e).map(({ entity: e }) => e),
				watched: a.length,
				unreachable: new Set(o2(i).map(({ thing: e }) => e)).size
			};
		})(e, this.dashboard, n.security, r), c = (t) => yE(e, t, (e) => this.popup({ entityId: e })), l = [...o, {
			name: w(e, "people"),
			lines: s
		}];
		return y`<div class="page" style=${mv(N(this.dashboard), P(e))}>
      ${i ? this.danger(e, i) : b} ${a ? c([a]) : b}
      <div class="groups">
        ${l.filter(({ lines: e }) => e.length > 0).map(({ name: e, lines: t }) => y`<section>
                ${hE(e, this.config?.below_heading)} ${c(t)}
              </section>`)}
      </div>
    </div>`;
	}
	danger(e, { text: t, isWarning: n, entities: r }) {
		let { icon: i } = w3.security, [a, ...o] = r;
		return y`<button class="danger surface ${n ? "warning" : ""}" @click=${() => this.popup(a !== void 0 && o.length === 0 ? { entityId: a } : {
			title: w(e, "detectors"),
			icon: i,
			entities: r
		})}>
      <span class="icon">
        <ha-icon .icon=${n ? "mdi:alert-outline" : i}></ha-icon>
      </span>
      <span class="text">${t}</span>
    </button>`;
	}
};
S(), h_(), T(), D(), $();
var hD = class extends Q {
	static {
		this.styles = [
			Z,
			tD,
			rD
		];
	}
	constructor() {
		super(), this.connectedWhileHidden = !0, this.count = 0, new Y(this);
	}
	getCardSize() {
		return 1;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return this.canSuggest(e) ? vw(this.discovery(e)) : [];
	}
	canSuggest(e) {
		return e.user?.is_admin === !0 && this.isLookKnown;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let { hass: t } = this;
		if (!t) return;
		let n = this.canSuggest(t) && !this.preview && this.hasPage(E.found);
		this.count = n ? bw(t, this.discovery(t)).length : 0, iD(this, this.count === 0);
	}
	render() {
		let { hass: e, count: t } = this;
		if (!e || t === 0) return b;
		let n = w(e, "count_suggestions", { count: t });
		return y`<button @click=${() => oa(this, E.found)}>
      <ha-icon icon="mdi:lightbulb-on-outline" aria-hidden="true"></ha-icon>${n}<ha-icon
        icon="mdi:chevron-right"
        aria-hidden="true"
      ></ha-icon>
    </button>`;
	}
};
T(), W();
var gD = 6e4, _D = 1440 * gD, vD = 7, yD = 10, bD = 3, xD = "holiday", SD = /^\d{4}-\d{2}-\d{2}$/, CD = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/, wD = (e) => Object(e);
function TD(e, t) {
	let { summary: n, ...r } = wD(t), i = typeof n == "string" ? n.trim() : "", [a, o] = [r.start, r.end].map((e) => {
		let { date: t, dateTime: n } = wD(e), r = t ?? n ?? e;
		return typeof r == "string" ? r : "";
	}), s = ED(a) && ED(o);
	if (i !== "" && (s || eO(a) && eO(o))) return {
		calendar: e,
		title: i,
		start: a,
		end: o,
		isAllDay: s
	};
}
var ED = (e) => SD.test(e) && !Number.isNaN(Date.parse(e)) && fO(e, 0) === e, eO = (e) => CD.test(e) && !Number.isNaN(Date.parse(e)), tO = (e) => e.length >= bD && e.every(({ title: e, isAllDay: t }) => t && /\p{Nd}/u.test(e)) && new Set(e.map(({ title: e }) => e)).size === e.length && new Set(e.map(({ title: e }) => e.replace(/\p{Nd}+/gu, ""))).size === 1, nO = /* @__PURE__ */ new Set();
function rO(e, t, n, r = nO) {
	let i = uO(e, n), a = ({ isAllDay: e, start: t, end: r }) => e ? r <= i && t < i : Date.parse(r) <= n.getTime();
	return function(e, t) {
		let n = (t, n) => n.title.length - t.title.length || Number(iO(e, t)) - Number(iO(e, n)) || aO(t.calendar, n.calendar) || aO(t.title, n.title);
		return oO(t, ({ isAllDay: e, start: t }) => e ? t : Date.parse(t)).flatMap((t) => {
			let r = [];
			for (let i of [...t].sort(n)) {
				let t = r.find((t) => t.every((t) => cO(e, t, i)));
				t ? t.push(i) : r.push([i]);
			}
			return r.map((t) => ({
				...t.find((t) => !iO(e, t)) ?? t[0],
				title: t[0].title
			}));
		});
	}(e, oO(t, ({ calendar: e }) => e).filter((e) => r.has(e[0].calendar) || !tO(e)).flat().filter((e) => !a(e))).map((t) => ({
		event: t,
		day: dO(e, t, n),
		time: t.isAllDay ? -1e400 : Date.parse(t.start)
	})).sort((e, t) => aO(e.day, t.day) || aO(e.time, t.time)).map(({ event: e }) => e);
}
var iO = (e, { calendar: t }) => e.entities[t]?.platform === xD, aO = (e, t) => e < t ? -1 : +(e > t);
function oO(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r);
		n.set(e, [...n.get(e) ?? [], r]);
	}
	return [...n.values()];
}
var sO = (e, t) => t.startsWith(e) && !/^[\p{L}\p{M}\p{N}]/u.test(t.slice(e.length));
function cO(e, t, n) {
	return t.title === n.title || t.isAllDay && t.calendar !== n.calendar && (iO(e, t) || iO(e, n)) && (sO(t.title, n.title) || sO(n.title, t.title));
}
var lO = /* @__PURE__ */ new Map();
function uO(e, t) {
	let n = e.config?.time_zone, r = lO.get(n) ?? new Intl.DateTimeFormat("en-CA", { timeZone: n });
	return lO.set(n, r), r.format(t);
}
function dO(e, t, n) {
	let r = t.isAllDay ? t.start : uO(e, new Date(t.start)), i = uO(e, n);
	return r < i ? i : r;
}
var fO = (e, t) => new Date(Date.parse(e) + t * _D).toISOString().slice(0, 10);
function pO(e, t, n = "00:00:00") {
	let r = Date.parse(`${t}T${n}Z`), [i, a] = [-864e5, _D].map((t) => new Date(r - mO(e, new Date(r + t)))), o = (t) => t.getTime() + mO(e, t) === r;
	return !o(i) && o(a) ? a : i;
}
function mO(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeStyle: "medium",
		timeZone: e.config?.time_zone
	}).format(t);
	return Date.parse(`${uO(e, t)}T${n}Z`) - Math.floor(t.getTime() / 1e3) * 1e3;
}
function hO(e, t, n) {
	if (t.isAllDay) return w(e, "all_day");
	let r = new Date(t.start);
	return r <= n ? w(e, "now") : yu(e, r);
}
function gO(e, t, n) {
	let r = uO(e, n);
	return t === r ? w(e, "today") : t === fO(r, 1) ? w(e, "tomorrow") : function(e, t, n) {
		let r = t >= n && t < fO(n, 7) ? { weekday: "long" } : {
			weekday: "short",
			day: "numeric",
			month: "short"
		}, i = new Intl.DateTimeFormat(C(e), {
			...r,
			timeZone: "UTC"
		});
		return aa(i.format(Date.parse(t)));
	}(e, t, r);
}
// src/core/topics/feed.ts
W();
var _O = 3e4, vO = class {
	constructor(e) {
		this.source = e, this.feedsOf = /* @__PURE__ */ new WeakMap();
	}
	watch(e, t, n, r) {
		let i = this.feedsOf.get(t) ?? /* @__PURE__ */ new Map();
		this.feedsOf.set(t, i);
		let a = n.map((n) => {
			let r = i.get(n) ?? new yO(this.source, e, t, n);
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
}, yO = class {
	constructor(e, t, n, r) {
		this.source = e, this.hass = t, this.connection = n, this.id = r, this.known = {
			state: "loading",
			entries: []
		}, this.listeners = /* @__PURE__ */ new Set(), this.turn = 0, this.isReturning = !1, this.onReady = () => {
			this.subscription = void 0, this.isReturning = !0, this.start();
		}, n.addEventListener?.("ready", this.onReady), this.start();
	}
	follow(e) {
		let t = du(this.hass.states[this.id]);
		this.hass = e, t && !du(e.states[this.id]) && (this.isReturning = !0, this.start());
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
		clearTimeout(this.retry), this.retry = setTimeout(() => this.start(), _O);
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
};
// src/core/topics/event-store.ts
W();
var bO = 28, xO = (e, t) => fO(uO(e, t), bO), SO = new vO({
	message: (e, t, n) => ({
		type: "calendar/event/subscribe",
		entity_id: t,
		start: pO(e, uO(e, n)).toISOString(),
		end: pO(e, xO(e, n)).toISOString()
	}),
	read: (e, t) => {
		let { events: n } = Object(t);
		if (Array.isArray(n)) return n.map((t) => TD(e, t)).filter((e) => e !== void 0);
	},
	renewAt: (e, t) => pO(e, fO(uO(e, t), 1))
});
function CO(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? SO.watch(e, e.connection, r, (e) => n(wO(e))) : (n(wO(r.map((t) => function(e, t) {
		if (H(e, t) === void 0) return {
			state: "failed",
			entries: []
		};
		let n = /* @__PURE__ */ new Date(), r = function(e, t) {
			let { message: n, start_time: r, end_time: i, all_day: a } = e.states[t]?.attributes ?? {}, [o, s] = [r, i].map((t) => {
				let [n = "", r = ""] = String(t).split(" ");
				return a === !0 || !eO(`${n}T${r}Z`) ? n : pO(e, n, r).toISOString();
			});
			return TD(t, {
				summary: n,
				start: o,
				end: s
			});
		}(e, t);
		return {
			state: "ready",
			entries: r && dO(e, r, n) < xO(e, n) ? [r] : []
		};
	}(e, t)))), () => void 0);
}
function wO(e) {
	let t = (t) => e.some(({ state: e }) => e === t);
	return {
		state: t("loading") ? "loading" : t("failed") ? "failed" : "ready",
		events: e.flatMap(({ entries: e }) => e)
	};
}
T(), W();
var TO = {
	open: "needs_action",
	done: "completed"
};
function EO(e, t) {
	let { uid: n, summary: r, status: i, due: a } = Object(t), o = typeof r == "string" ? r.trim() : "";
	if (!(o === "" || i !== TO.open && i !== TO.done)) return {
		list: e,
		uid: typeof n == "string" && n !== "" ? n : r,
		title: o,
		...typeof a == "string" && tk(a) && { due: a },
		isDone: i === TO.done
	};
}
var ek = (e) => /(Z|[+-]\d{2}:\d{2})$/.test(e), tk = (e) => ED(e) || eO(ek(e) ? e : `${e}Z`), nk = new vO({
	message: (e, t) => ({
		type: "todo/item/subscribe",
		entity_id: t
	}),
	read: (e, t) => function(e, t) {
		if (!Array.isArray(t)) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			let t = EO(e, r);
			t && !n.has(t.uid) && n.set(t.uid, t);
		}
		return [...n.values()];
	}(e, Object(t).items)
});
function rk(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? nk.watch(e, e.connection, r, (e) => n(e.map(({ state: e, entries: t }, n) => ({
		list: r[n],
		state: e,
		tasks: t
	})))) : (n(r.map((e) => ({
		list: e,
		state: "failed",
		tasks: []
	}))), () => void 0);
}
async function ik(e, t, n) {
	await e.callService("todo", "update_item", {
		entity_id: t.list,
		item: t.uid,
		status: n ? TO.done : TO.open
	});
}
var ak = (e, t) => t.map((t) => fu(e, t.list) === void 0 ? {
	...t,
	state: "failed",
	tasks: []
} : t);
function ok(e, { due: t }) {
	if (t === void 0) return;
	let [n = "", r] = t.split("T");
	if (r === void 0) return { day: n };
	let i = ek(t) ? new Date(t) : pO(e, n, r);
	return {
		day: uO(e, i),
		time: i
	};
}
function sk(e, t) {
	let n = t.filter(({ isDone: e }) => !e);
	return [...n.flatMap((t) => {
		let n = ok(e, t);
		return n ? [{
			task: t,
			day: n.day,
			time: n.time?.getTime() ?? -1e400
		}] : [];
	}).sort((e, t) => aO(e.day, t.day) || aO(e.time, t.time)).map(({ task: e }) => e), ...n.filter(({ due: e }) => e === void 0)];
}
function ck(e, t, n) {
	let r = ok(e, t);
	if (r) return {
		day: gO(e, r.day, n),
		...r.time && { time: yu(e, r.time) },
		isOverdue: !t.isDone && (r.time ? r.time <= n : r.day < uO(e, n))
	};
}
// src/cards/subscription.ts
W();
var lk = class {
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
		let n = t.map((t) => `${t} ${du(e.states[t])}`), r = [e.config?.time_zone, ...n].join();
		if (r === this.key && e.connection) return;
		this.key = r;
		let i = this.stop;
		this.stop = this.watch(e, t, (e) => {
			this.known = e, this.host.requestUpdate();
		}), i?.();
	}
};
S(), z(), h_(), T(), D(), $();
var uk = 3, dk = class extends Q {
	static {
		this.styles = [
			Z,
			mE,
			l`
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
        grid-template: "when name" "when label" / 96px minmax(0, 1fr);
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
      /* Beside both lines there is space for two, such as for "Toute la journée". */
      @container (max-width: 479.98px) {
        li > .when {
          --line: 1.4;
          padding-top: 0.7px; /* so that the first one stays on the line of the name */
          white-space: normal;
          max-height: calc(var(--line) * 2em);
        }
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
		super(), this.events = new lk(this, CO, (e) => this.today(e)?.calendars), this.tasks = new lk(this, rk, (e) => {
			let t = this.today(e);
			return t && (t.calendars.length > 0 ? [] : t.lists);
		}), new Y(this);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	chosen() {
		return R(this.dashboard.topics?.show);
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
		if (!t) return b;
		let n = ((e, t) => t.reduce((t, n) => t + (fu(e, n) ?? 0), 0))(e, t.lists), r = /* @__PURE__ */ new Date(), i = t.calendars.length > 0 ? this.eventRows(e, r) : this.taskRows(e, r), a = typeof i == "string", o = a ? [{ title: w(e, i) }] : i, s = w(e, "today");
		return y`<div class="head">
        <h2>${s}</h2>
        ${n > 0 ? y`<span class="count">${w(e, "open_tasks", { count: n })}</span>` : b}
      </div>
      <div class="surface">
        ${this.pageButton(E.today, b, s)}
        <ul role="list" lang=${C(e)}>
          ${Array.from({ length: uk }, (e, t) => {
			let { when: n, title: r, detail: i } = o[t] ?? {};
			return y`<li
              class=${a ? "message" : ""}
              aria-hidden=${o[t] ? b : "true"}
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
		}, i = function(e, t, n, r) {
			let i = rO(e, t, n, r), a = i.map((t) => ({
				event: t,
				day: dO(e, t, n),
				rank: iO(e, t) ? 2 : Number(t.isAllDay)
			})).sort((e, t) => aO(e.day, t.day) || e.rank - t.rank).slice(0, 3).map(({ event: e }) => e);
			return i.filter((e) => a.includes(e));
		}(e, r, t, this.chosen());
		return i.length > 0 ? i.map((n) => ({
			title: n.title,
			...function(e, t, n) {
				let r = dO(e, t, n), i = G(e.states[t.calendar], t.calendar), a = hO(e, t, n), o = new Date(t.start);
				return r === uO(e, n) ? {
					when: a,
					detail: !t.isAllDay && o > n ? function(e, t, n) {
						let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / gD));
						return r < 60 ? w(e, "in_minutes", { value: r }) : w(e, "in_hours", { value: Math.round(r / 60) });
					}(e, o, n) : i
				} : {
					when: gO(e, r, n),
					detail: t.isAllDay ? i : a
				};
			}(e, n, t)
		})) : n === "loading" ? "loading" : n === "failed" ? "calendar_unreadable" : "nothing_planned";
	}
	taskRows(e, t) {
		let n = ak(e, this.tasks.known ?? []), r = sk(e, n.flatMap(({ tasks: e }) => e)).slice(0, uk);
		return r.length > 0 ? r.map((n) => function(e, t, n) {
			let r = ck(e, t, n), i = G(e.states[t.list], t.list);
			return {
				when: r?.isOverdue ? w(e, "overdue") : r?.day ?? w(e, "no_date"),
				title: t.title,
				detail: r?.time ? `${r.time} · ${i}` : i
			};
		}(e, n, t)) : n.some(({ state: e }) => e === "loading") ? "loading" : n.some(({ state: e }) => e === "failed") ? "tasks_unreadable" : "no_open_tasks";
	}
}, 
// src/cards/steady-tasks.ts
fk = 5, pk = 6e4, mk = class {
	constructor(e, t) {
		this.save = e, this.changed = t, this.shown = [], this.reported = [], this.choices = /* @__PURE__ */ new Map();
	}
	update(e, t) {
		this.reported = t;
		let n = new Map(t.map((e) => [e.uid, e])), r = this.shown.map((e) => n.get(e.uid) ?? {
			...e,
			isDone: !0
		}), i = new Set(r.map(({ uid: e }) => e)), a = sk(e, t).filter(({ uid: e }) => !i.has(e)), o = a.slice(0, Math.max(0, fk - r.length));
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
			t.isRunning = !1, t.until = Date.now() + pk, this.changed();
		}
	}
};
S(), xv(), z(), h_(), fg(), T(), F(), $();
var hk = {
	loading: "loading",
	ready: "nothing_planned",
	failed: "calendar_unreadable"
}, gk = class extends Q {
	static {
		this.styles = [
			Z,
			mE,
			_E,
			sE,
			l`
      .columns {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
        gap: var(--fh-gap);
      }
      .event {
        grid-template-columns: 76px minmax(0, 1fr);
      }
      /* Up to two lines, for which a line of the list always has space. */
      .event .when {
        max-height: 2.7em;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.35;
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
		super(), this.events = new lk(this, CO, (e) => this.today(e)?.calendars), this.tasks = new lk(this, rk, (e) => this.today(e)?.lists), this.steady = /* @__PURE__ */ new Map(), new Y(this);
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
		if (!t) return b;
		let n = /* @__PURE__ */ new Date(), r = ak(e, this.tasks.known ?? []).map((t) => this.listView(e, t)), i = r.flatMap(({ lines: e }) => e.filter(({ hasFailed: e }) => e));
		return y`<div class="columns" style=${mv(N(this.dashboard), P(e))}>
        ${t.calendars.length > 0 ? y`<div class="page">${this.days(e, n)}</div>` : b}
        ${r.length > 0 ? y`<div class="page">
                ${fn(r, ({ list: e }) => e, (t) => this.list(e, t, n))}
              </div>` : b}
      </div>
      <span class="said" role="status">
        ${i.map(({ title: t }) => `${t}: ${w(e, "save_failed")}`).join(", ")}
      </span>`;
	}
	days(e, t) {
		let { state: n, events: r } = this.events.known ?? {
			state: "loading",
			events: []
		}, i = function(e, t, n, r) {
			let i = fO(uO(e, n), vD);
			return oO(rO(e, t, n, r), (t) => dO(e, t, n)).map((t) => ({
				day: dO(e, t[0], n),
				events: t.slice(0, yD),
				more: Math.max(0, t.length - yD)
			})).filter(({ day: e }) => e < i);
		}(e, r, t, R(this.dashboard.topics?.show));
		return i.length === 0 ? y`${hE(w(e, "next_days"))} ${this.empty(e, hk[n])}` : i.map(({ day: n, events: r, more: i }) => y`${hE(gO(e, n, t))}
          <ul class="surface" role="list" lang=${C(e)}>
            ${r.map((n) => this.event(e, n, t))}
            ${this.more(e, "more_events", i)}
          </ul>`);
	}
	event(e, t, n) {
		return y`<li>
      <div class="line event">
        <span class="when">${hO(e, t, n)}</span>
        <span>
          <span class="name">${t.title}</span>
          <span class="label">${G(e.states[t.calendar], t.calendar)}</span>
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
		let n = new mk((e, t) => ik(this.hass, e, t), () => this.requestUpdate());
		return this.steady.set(e, n), n;
	}
	list(e, t, n) {
		let { list: r, message: i, lines: a, more: o } = t, s = e.states[r], c = s !== void 0 && K(s, cg.UPDATE);
		return y`${hE(G(s, r))}
    ${i ? this.empty(e, i) : y`<ul class="surface" role="list" lang=${C(e)}>
            ${fn(a, ({ uid: e }) => e, (t) => y`<li>${this.task(e, t, c, n)}</li>`)}
            ${this.more(e, "more_tasks", o)}
          </ul>`}`;
	}
	task(e, t, n, r) {
		let { title: i, isDone: a, hasFailed: o } = t, s = y`<span>
      <span class="name">${i}</span>
      <span class="label">${o ? w(e, "save_failed") : function(e, t, n) {
			let r = ck(e, t, n);
			return r ? [
				r.isOverdue && w(e, "overdue"),
				r.day,
				r.time
			].filter(Boolean).join(" · ") : "";
		}(e, t, r)}</span>
    </span>`, c = `${a ? "done" : ""} ${o ? "warning" : ""}`;
		return n ? y`<button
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
    </button>` : y`<div class="line fixed ${c}">${s}</div>`;
	}
	more(e, t, n) {
		return n === 0 ? b : y`<li class="more">${w(e, t, { count: n })}</li>`;
	}
	empty(e, t) {
		return y`<div class="surface empty">${w(e, t)}</div>`;
	}
};
S(), xv(), dl(), J(), h_(), T(), D(), F(), v2(), _3(), t6(), E4(), $();
var _k = class extends Q {
	static {
		this.styles = [Z, l`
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
		super(), new Y(this);
	}
	setConfig(e) {
		wc(e, "topic", Object.keys(w3)), super.setConfig(e);
	}
	tile(e) {
		let t = this.config?.topic;
		return t && n_(this.discovery(e), t);
	}
	unsure(e, t) {
		return e6(t) ? r2(this.discovery(e)) : [];
	}
	hintsCard(e, t) {
		if (!this.hasHintsCard) return;
		let [n, r] = [this.home(e), this.discovery(e)];
		return { hasHints: d3({
			hass: e,
			config: this.dashboard,
			home: n,
			discovery: r,
			now: t
		}) };
	}
	watched(e) {
		let t = this.tile(e);
		return t ? [
			...w4(e, t.household),
			...w4(e, t.security),
			...this.unsure(e, t),
			...this.hasHintsCard ? f3(e, this.home(e), this.discovery(e)) : []
		] : [];
	}
	render() {
		let { hass: e } = this, t = e && this.tile(e);
		if (!t) return b;
		let { name: n, icon: r } = w3[t.topic], i = /* @__PURE__ */ new Date(), { figure: a, line: o, isWarning: s, isQuiet: c } = v3(e, this.dashboard, t, i, this.unsure(e, t), this.hintsCard(e, i));
		return y`<div
      class="surface ${c ? "quiet" : ""} ${s ? "warning" : ""}"
      style=${mv(N(this.dashboard), P(e))}
    >
      <span class="icon"><ha-icon .icon=${r}></ha-icon></span>
      ${this.pageButton(E[t.topic], y`<span class="name">${w(e, n)}</span>
          <span class="figure">${a}</span>
          <span class="label">${o}</span>`)}
    </div>`;
	}
};
S(), dl(), z(), V(), T(), D(), $();
var vk = "mdi:home-search-outline", yk = 7, bk = class extends Q {
	constructor(...e) {
		super(...e), this.lists = /* @__PURE__ */ new Map();
	}
	static {
		this.styles = [
			Z,
			mE,
			l`
      /* The kinds of a row share its width, so that no row ends in an empty space. */
      .kinds {
        display: flex;
        flex-wrap: wrap;
        align-items: start;
        gap: var(--fh-gap);
      }
      section {
        flex: 1 1 min(100%, 320px);
        min-width: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--fh-gap);
        /* As many tiles side by side as fit, not only two as in the column of a room. */
        --tile-min: 140px;
      }
      /* Beside it, the rest of its height would stay empty. */
      .long {
        flex-basis: 100%;
      }
      p {
        margin: 0 4px 8px;
        font-size: 14px;
        line-height: 1.35;
      }
      .surface {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 14px;
        min-height: 64px;
        padding: 10px 16px;
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `
		];
	}
	setConfig(e) {
		wc(e, "entities"), Tc(e, {
			entities: "entities",
			is_most: "flag"
		}), super.setConfig(e);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched() {
		return this.config?.entities.map(L) ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return b;
		let n = Sl(e, t.entities.map(L)), r = n.reduce((e, { entities: t }) => e + t.length, 0);
		return r === 0 ? b : t.is_most ? y`${hE(w(e, "not_assigned"))}
      <p>${w(e, "assign_devices")}</p>
      <div class="kinds">
        ${fn(n, ({ title: e }) => e, ({ title: t, entities: n }) => y`<section class=${n.length >= yk ? "long" : ""}>
              ${hE(w(e, t), !0)}
              <fh-devices-card
                .hass=${e}
                .config=${this.listConfig(t, n)}
              ></fh-devices-card>
            </section>`)}
      </div>` : y`<div class="surface">
        <span class="icon"><ha-icon .icon=${vk}></ha-icon></span>
        ${this.pageButton(E.unassigned, y`<span class="name">${w(e, "devices_without_room", { count: r })}</span>`)}
      </div>`;
	}
	listConfig(e, t) {
		let n = this.lists.get(e);
		if (n && n.dashboard === this.ownDashboard && n.entities?.join() === t.join()) return n;
		let r = {
			type: "",
			entities: t,
			dashboard: this.ownDashboard
		};
		return this.lists.set(e, r), r;
	}
};
// src/components/dial.ts
S();
var xk = 130, Sk = 135, Ck = 270, wk = 54, Tk = (e, t) => {
	let n = (e + Sk) * Math.PI / 180, r = (e) => (xk + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, Ek = `M${Tk(0, 96)}A96 96 0 1 1 ${Tk(Ck, 96)}`, eA = `M${Tk(0, 96)}h0.01`, tA = Array.from({ length: 55 }, (e, t) => {
	let n = t / wk * Ck;
	return `M${Tk(n, 112)}L${Tk(n, t % 9 == 0 ? 124 : 118)}`;
}), nA = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, rA = class extends x {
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
		this.styles = l`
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
      transform-origin: ${xk}px ${xk}px;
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
    /* Narrower than the ring; what is longer takes a second line. */
    .note {
      max-width: 60cqw;
      margin: auto;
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
		super(), this.pending = new m9(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
		return y`<svg viewBox="0 0 260 226" class=${this.dragged === void 0 ? "" : "dragging"}>
        <g class="ticks">
          ${tA.map((e, n) => st`<path class=${!this.disabled && n / wk <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${Ek} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${Ek} />
        <g class="knob" style="transform:rotate(${t * Ck}deg)">
          <path d=${eA} />
          <path d=${eA} />
        </g>
        <path
          class="touch"
          d=${Ek}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - xk * n, i = e.clientY - t.top - xk * n, a = (Math.atan2(i, r) * 180 / Math.PI - Sk + 720) % 360, o = a > 315 ? 0 : Math.min(Ck, a);
		return this.toStep(this.min + o / Ck * (this.max - this.min));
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
		let t = nA[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
// src/components/slider.ts
S();
var iA = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, aA = 6, oA = class extends x {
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
		this.styles = l`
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
		super(), this.pending = new m9(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return y`<div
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < aA || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = iA[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
S(), ty(), T();
var sA = class extends x {
	static {
		this.properties = {
			hass: { attribute: !1 },
			config: { attribute: !1 },
			card: { state: !0 },
			failed: { state: !0 }
		};
	}
	static {
		this.styles = l`
    :host {
      display: block;
      min-width: 0;
      ${c(ey)}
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
		e.has("config") && !cA(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? y`${this.card}` : y`<div class="failed">
        ${this.hass ? w(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !cA(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function cA(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
S(), W();
var lA = l`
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
    hyphens: auto;
    hyphenate-limit-chars: 10 4 4;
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
`, uA = class extends x {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = lA;
	}
	isUsable(e) {
		return !du(e);
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || !this.isUsable(t) ? [] : this.controls(e, t).filter((e) => e !== b);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? b : y`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(U(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return y`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e, t = !1) {
		return e.length === 0 ? b : y`<div class="buttons ${t ? "with-text" : ""}">
      ${e.map(({ icon: e, label: n, action: r, on: i, disabled: a }) => y`<button
            class=${i ? "on" : ""}
            aria-label=${n}
            title=${n}
            aria-pressed=${i === void 0 ? b : i}
            ?disabled=${a ?? !1}
            @click=${r}
          >
            <ha-icon .icon=${e}></ha-icon
            >${t ? y`<span>${n.replaceAll("/", "/​")}</span>` : b}
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i, a = !1) {
		if (!Array.isArray(t) || t.length < 2) return b;
		let o = t.map(String), s = o.includes(String(n));
		return this.row(e, "", y`<select
        aria-label=${e}
        ?disabled=${a}
        @change=${(e) => i(e.target.value)}
      >
        ${s ? b : y`<option value="" disabled selected>–</option>`}
        ${o.map((e) => y`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
};
S(), $(), J(), h_(), T(), W(), r1();
var dA = class extends uA {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			lA,
			c9,
			l`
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
		super(), new Y(this);
	}
	isUsable() {
		return !0;
	}
	controls(e) {
		let t = X(e, this.dashboard ?? T7), n = c_(t, this.entity);
		if (!n?.program) return [];
		let r = n.program, i = g_(e, n, /* @__PURE__ */ new Date()), a = r.remaining !== void 0 || r.end !== void 0, o = __(e, n);
		return [
			this.time(e, i),
			r.progress ? l9(i.name, i.progress) : b,
			r.program ? this.line(w(e, "program"), i.program) : b,
			r.phase && a ? this.line(w(e, "phase"), i.phase) : b,
			a ? this.line(w(e, "title_done_at"), i.doneAt) : b,
			r.pause || r.resume || r.unload ? y`<div class="actions">
            ${this.buttons(this.actions(e, r, i.state), !0)}
          </div>` : b,
			o ? this.due(e, o) : b
		];
	}
	line(e, t = "–") {
		return this.row(e, t, b);
	}
	time(e, { state: t, figure: n }) {
		let r = t === "unreachable" ? n : w(e, `program_${t}`);
		return y`<div class="time">
      <span class="figure">${n}</span>
      ${r === n ? b : y`<span class="value">${r}</span>`}
    </div>`;
	}
	actions(e, { pause: t, resume: n, unload: r }, i) {
		let a = (t, n, r) => t && !du(e.states[t]) ? [{
			icon: n,
			label: w(e, r),
			action: () => void e.callService("button", "press", { entity_id: t })
		}] : [];
		return [
			...i === "running" ? a(t, "mdi:pause", "pause") : [],
			...i === "paused" ? a(n, "mdi:play", "resume") : [],
			...a(r, "mdi:check", "unloaded")
		];
	}
	due(e, t) {
		return y`<div class="row maintenance">
      <div class="caption">${w(e, "maintenance_due")}</div>
      ${t.length > 0 ? y`<div class="tasks">${t.join(" · ")}</div>` : b}
    </div>`;
	}
};
S(), fg(), T(), W();
var fA = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, pA = class extends uA {
	constructor(...e) {
		super(...e), this.pending = new m9(this);
	}
	static {
		this.styles = [lA, l`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? w(e, "now_degrees", { value: vu(e, r) }) : "", a = K(t, ag.RANGE) && (typeof n.target_temp_low == "number" || !K(t, ag.TARGET)), o = a ? [this.target(e, t, "target_temp_low", w(e, "heat_to"), i), this.target(e, t, "target_temp_high", w(e, "cool_to"), "")] : [this.target(e, t, "temperature", w(e, "target_temperature"), i)], s = typeof n.temperature == "number" || K(t, ag.TARGET | ag.RANGE), c = y`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [y`<div class="targets">
              ${a ? y`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			K(t, ag.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : b,
			K(t, ag.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : b,
			K(t, ag.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : b
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !K(t, n === "temperature" ? ag.TARGET : ag.RANGE)) return i ? this.row(i, "", b) : b;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, ig(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => y`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? y`<div class="dial-row">
        ${l("mdi:minus", w(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${rg(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => vu(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", w(e, "increase"), 1)}
      </div>` : this.row(r, i, y`<div class="buttons">
        ${l("mdi:minus", w(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? vu(e, this.pending.value(n, a)) : "–"}</output
        >
        ${l("mdi:plus", w(e, "increase"), 1)}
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
		return !Array.isArray(n) || n.length < 2 ? b : this.buttons(n.map(String).map((n) => ({
			icon: fA[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(w(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
};
S(), fg(), T();
var mA = [
	"curtain",
	"door",
	"gate"
], hA = class extends uA {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = mA.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			K(t, og.POSITION) && typeof n == "number" ? this.slider(w(e, "position"), n, "set_cover_position", "position") : b,
			this.buttons([
				...K(t, og.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: w(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...K(t, og.STOP) ? [{
					icon: "mdi:stop",
					label: w(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...K(t, og.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: w(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			K(t, og.TILT_POSITION) && typeof r == "number" ? this.slider(w(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : b
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, y`<fh-slider
        label=${e}
        unit=" %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
};
S(), fg(), T();
var gA = class extends uA {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [K(t, lg.SPEED) ? this.row(w(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", y`<fh-slider
              label=${w(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : b, K(t, lg.PRESET) ? this.choice(w(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : b];
	}
};
S(), T(), W();
var _A = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], vA = [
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
], yA = class extends uA {
	static {
		this.styles = [lA, l`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = hu(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = _A.includes(String(r.color_mode));
		return [
			gu(t) ? this.row(w(e, "brightness"), n ? `${a} %` : "–", y`<fh-slider
              label=${w(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : b,
			i.includes("color_temp") ? this.row(w(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", y`<fh-slider
              kind="temperature"
              label=${w(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : b,
			i.some((e) => _A.includes(String(e))) ? this.row(w(e, "color"), n && d ? `${Math.round(u)}°` : "–", y`<fh-slider
                kind="hue"
                label=${w(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${vA.map(({ key: t, shown: n, hs: r }) => y`<button
                      class="color"
                      aria-label=${w(e, t)}
                      title=${w(e, t)}
                      style="background:${n}"
                      @click=${() => this.call("turn_on", { hs_color: r })}
                    ></button>`)}
              </div>`) : b
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
};
S(), T();
var bA = ["locked", "locking"], xA = class extends uA {
	constructor(...e) {
		super(...e), this.question = new lE(this);
	}
	static {
		this.styles = [
			lA,
			cE,
			l`
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	controls(e, t) {
		return t.attributes.code_format ? [y`<div class="note">${w(e, "lock_needs_code")}</div>`] : [bA.includes(t.state) ? this.question.button(w(e, "unlock"), () => this.call("unlock"), w(e, "unlock_confirm")) : this.question.button(w(e, "lock"), () => this.call("lock"))];
	}
};
S(), fg(), T(), W();
var SA = (e) => ["off", "standby"].includes(e.state), CA = class extends uA {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [lA, l`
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
			K(t, q.SOURCE) ? this.choice(w(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), SA(t)) : b
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return y`<div class="now">
      ${typeof a == "string" && a !== this.broken ? y`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : y`<span class="picture"><ha-icon .icon=${mu(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? y`<div class="artist">${o}</div>` : b}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = SA(t), i = [];
		return K(t, q.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: w(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), K(t, q.PAUSE | q.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: w(e, n ? "pause" : "play"),
			disabled: r || !K(t, n ? q.PAUSE : q.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), K(t, q.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: w(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = SA(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = K(t, q.MUTE) ? y`<button
          class=${o ? "on" : ""}
          aria-label=${w(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : b;
		if (K(t, q.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(w(e, "volume"), o ? w(e, "muted") : typeof n == "number" ? `${t} %` : "–", y`<div class="volume">
          <fh-slider
            label=${w(e, "volume")}
            unit=" %"
            .disabled=${r || typeof n != "number"}
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${s}
        </div>`);
		}
		return K(t, q.VOLUME_STEP) ? this.row(w(e, "volume"), o ? w(e, "muted") : "", y`<div class="buttons">
        <button
          ?disabled=${r}
          aria-label=${w(e, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${r}
          aria-label=${w(e, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${s}
      </div>`) : s;
	}
};
fg(), T();
var wA = class extends uA {
	constructor(...e) {
		super(...e), this.question = new lE(this);
	}
	static {
		this.styles = [lA, cE];
	}
	willUpdate() {
		let e = this.hass?.states[this.entity];
		e && dg(e) || this.question.stop();
	}
	controls(e, t) {
		return [dg(t) ? this.question.button(w(e, "turn_off"), () => this.call("turn_off"), w(e, "turn_off_confirm")) : this.question.button(w(e, "turn_on"), () => this.call("turn_on"))];
	}
};
S(), $(), T(), md(), W(), e4();
var TA = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: ud(e, t.sensor)
}));
function EA(e, { source: t, value: n, isPercent: r, isUsed: i }) {
	let a = _u(e, e.states[t]);
	return i ? r ? w(e, "part_left", { amount: id(e, n) }) : w(e, "part_used", { amount: a }) : a;
}
var ej = class extends uA {
	constructor(...e) {
		super(...e), this.atOpening = [], this.question = new lE(this);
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
			lA,
			cE,
			l`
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
      /* Without a button, no gap for one either. */
      .part .row:only-child {
        grid-column: 1 / -1;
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
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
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
		let t = this.dashboard ?? T7, n = S2(e, t, X(e, t), this.entity);
		if (!n) return [];
		let r = sd(e, n);
		if (this.atOpening.length === 0) {
			let t = n.keepsUnknownParts ? TA(e, n, r) : [];
			this.atOpening = [...r, ...t];
		}
		return this.atOpening.map((t) => this.level(e, t, r.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = Cd(e, i?.source ?? t), o = i?.isPercent ? i.value : 0;
		return y`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? EA(e, i) : "–"}</span>
        </div>
        ${r ? y`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
              </div>` : b}
      </div>
      ${n ? this.question.button(w(e, "part_replaced"), () => void e.callService("button", "press", { entity_id: n }), w(e, "part_replaced_confirm"), {
			key: n,
			name: a,
			isDisabled: e.states[n]?.state === "unavailable"
		}) : b}
    </div>`;
	}
}, 
// src/core/vacuum-rooms.ts
tj = 3e3;
async function nj(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), tj);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
S(), fg(), V(), T(), W(), _f();
var rj = class extends uA {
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
		this.styles = [lA, l`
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
		let t = this.hass?.states[this.entity], n = !!t && !du(t) && K(t, sg.CLEAN_AREA);
		this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
	}
	async loadAreas(e, t) {
		let n = await nj(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
		t === this.entity && (this.areas = n);
	}
	controls(e, t) {
		let n = wd(e, this.entity, this.dashboard?.hide), r = function(e, t) {
			let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && B(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
			return Number.isFinite(o) ? Math.round(o) : void 0;
		}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : b], a = K(t, sg.CLEAN_AREA);
		return a && this.areas === void 0 ? i : [
			...i,
			a ? this.rooms(e) : b,
			this.settings(e, t, n),
			n ? this.station(e, n) : b,
			r === void 0 ? b : this.row(w(e, "battery"), `${r} %`, b)
		];
	}
	mainButtons(e, t) {
		let n = ["cleaning", "returning"].includes(t.state), r = n && K(t, sg.PAUSE), i = [];
		return r ? i.push({
			icon: "mdi:pause",
			label: w(e, "pause"),
			action: () => this.call("pause")
		}) : K(t, sg.START) && i.push({
			icon: "mdi:play",
			label: w(e, "start"),
			disabled: t.state === "cleaning",
			action: () => this.call("start")
		}), K(t, sg.STOP) && i.push({
			icon: "mdi:stop",
			label: w(e, "stop"),
			disabled: !n && t.state !== "paused",
			action: () => this.call("stop")
		}), K(t, sg.RETURN) && i.push({
			icon: "mdi:home-import-outline",
			label: w(e, "return_home"),
			disabled: ["docked", "returning"].includes(t.state),
			action: () => this.call("return_to_base")
		}), K(t, sg.LOCATE) && i.push({
			icon: "mdi:map-marker-outline",
			label: w(e, "locate"),
			action: () => this.call("locate")
		}), i;
	}
	alert(e, t, n) {
		let r = n.alerts.filter((t) => Td(e, t)), i = r.some((t) => hf(e, t)), a = [...t.state === "error" && !i ? [ef(e, t)] : [], ...r.map((t) => Ed(e, t))].join(" · "), { alertHeight: o } = this, s = H(e, t.entity_id) === void 0;
		return y`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : b}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || (s ? w(e, "device_not_reachable") : w(e, "all_good"))}
      </button>
    </div>`;
	}
	async toggleAlert(e) {
		let t = e.currentTarget;
		this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
	}
	rooms(e) {
		if (this.areas === void 0 || this.areas === "failed") return b;
		if (this.areas.length === 0) return e.user?.is_admin ? y`<div class="note">${w(e, "rooms_not_assigned")}</div>` : b;
		let t = this.areas.map((t) => ({
			id: t,
			name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
		})).sort((t, n) => t.name.localeCompare(n.name, C(e)));
		return this.row(w(e, "rooms_to_clean"), "", y`<div class="rooms">
          ${t.map(({ id: e, name: t }) => {
			let n = this.chosen.includes(e);
			return y`<button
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
          ${w(e, "clean_rooms")}
        </button>`);
	}
	settings(e, t, n) {
		let r = [K(t, sg.SPEED) ? this.choice(w(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : b, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== b);
		return r.length === 0 ? b : y`<div class="settings">${r}</div>`;
	}
	setting(e, t) {
		let n = e.states[t], r = Cd(e, t);
		return n.state === "unavailable" ? this.row(r, "", y`<select aria-label=${r} disabled>
          <option>–</option>
        </select>`) : this.choice(r, n.attributes.options, n.state, (t) => e.formatEntityState?.(n, t) ?? t, (n) => void e.callService("select", "select_option", {
			entity_id: t,
			option: n
		}));
	}
	station(e, t) {
		return this.buttons(t.actions.map(({ entity: t, label: n, icon: r }) => ({
			icon: r,
			label: w(e, n),
			disabled: e.states[t]?.state === "unavailable",
			action: () => void e.callService("button", "press", { entity_id: t })
		})), !0);
	}
};
S(), W(), $(), J();
var ij = {
	"fh-light-controls": yA,
	"fh-climate-controls": pA,
	"fh-cover-controls": hA,
	"fh-media-controls": CA,
	"fh-vacuum-controls": rj,
	"fh-upkeep-controls": ej,
	"fh-fan-controls": gA,
	"fh-lock-controls": xA,
	"fh-appliance-controls": dA,
	"fh-socket-controls": wA
}, aj = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), oj = (e, t, n) => c_(X(e, n), t) !== void 0, sj = (e, t, n) => X(e, n).sockets.has(t), cj = sj, lj = (e, t, n, r) => cj(e, t, n) && !r.includes("controls") ? ["controls", ...r] : r;
// node_modules/lit-html/directives/keyed.js
St();
var uj = n(class extends tn {
	constructor() {
		super(...arguments), this.key = b;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (ln(e), this.key = t), n;
	}
});
S(), T(), b0(), ev();
var dj = {
	config: { views: [] },
	editMode: !0
}, fj = { views: [] }, pj = class extends x {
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
		this.styles = [_0, l`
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
		super.connectedCallback(), x0().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return b;
		if (!t) return y`<p class="note">${w(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return y`${this.cards.length > 0 ? this.list(e) : b}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? y`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${w(e, "add_another_card")}
            </button>` : this.isInvalid ? y`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${w(e, "discard")}
            </button>` : b}`;
	}
	list(e) {
		return this.cards.map((t, n) => y`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? y`<button
                  class="icon"
                  aria-label="${w(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : b}
          <button
            class="icon"
            aria-label="${w(e, "remove")}: ${t.type}"
            ?disabled=${this.isInvalid && n !== this.selected}
            @click=${() => this.removeCard(n)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`);
	}
	picker(e, t) {
		return t.picker ? y`<hui-card-picker
      .hass=${e}
      .lovelace=${fj}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? y`<hui-card-element-editor
        .hass=${e}
        .lovelace=${dj}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			mj(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${w(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? y`${uj(this.revision, y`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && mj(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : y`<p class="note">${w(e, "no_card_editor")}</p>`;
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
}, mj = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "";
z(), W();
function hj(e, t, n) {
	return cc(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
var gj = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function _j(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var vj = (e) => e?.sections !== void 0 || e?.add !== void 0;
function yj(e, t, n, r, i, a = (e) => e) {
	let o = U(t), s = (e) => xj(a(e), i), c = wj(s(r), s(hj(t, e, n))), l = c ? {} : { sections: r }, u = { ...e?.entities }, d = { ...e?.domains };
	if (u[t] = Sj(u[t]), n === "domains") {
		d[o] = {
			...Sj(d[o]),
			...l
		};
		for (let [t, n] of Object.entries(u)) {
			if (U(t) !== o || !vj(n)) continue;
			let r = cc(t, e).sections;
			wj(r, cc(t, {
				domains: d,
				entities: u
			}).sections) || (u[t] = {
				...Sj(n),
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
	return Cj({
		domains: Cj(d),
		entities: Cj(u)
	});
}
function bj(e, t, n = !1) {
	return dc.filter((r) => (r !== "controls" || t) && (r !== "members" || U(e) === "light") && (r !== "upkeep" || n || ["vacuum", "fan"].includes(U(e))));
}
var xj = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function Sj(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function Cj(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var wj = (e, t) => JSON.stringify(e) === JSON.stringify(t);
S(), z(), T(), b0(), ev();
var Tj = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], Ej = class extends x {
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
		this.styles = [_0, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), x0().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? b : y`<label>
        ${w(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return y`<label>
        ${w(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return y`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return y`<p class="note">${w(e, "loading")}</p>`;
		let n = t.entities.map(L);
		return this.hasForm ? y`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${Tj}
        .computeLabel=${(t) => w(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : y`<label>
      ${w(e, "entities_by_line")}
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
eM = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = tM(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = tM(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function tM(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
S(), $(), g6(), T(), W(), e4(), _b(), b0();
var nM = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, rM = [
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
], iM = class extends x {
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
			_0,
			v0,
			y0,
			l`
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
    `
		];
	}
	constructor() {
		super(), this.sort = new eM(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.complete = (e) => {
			let { hass: t, entity: n, dashboard: r } = this;
			return t ? lj(t, n, r, e) : e;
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
		return e ? y`${this.scopes(e)}
      <ul data-list="sections" @keydown=${this.sort.onKey}>
        ${fn(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${rM.map(({ section: t, icon: n }) => y`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${w(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${w(e, "reset")}
      </button>
      ${this.footer(e)}` : b;
	}
	scopes(e) {
		let t = U(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => y`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && U(t) === U(e) && vj(n)).length;
		}(this.entity, this.dashboard.popups);
		return y`<fieldset>
      <legend>${w(e, "applies_to")}</legend>
      ${r("entities", w(e, "only_this_device"))}
      ${r("domains", `${w(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? y`<p class="note">${w(e, "others_keep_own")}: ${i}</p>` : b}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => y`<button
        class="icon"
        aria-label="${w(e, n)}: ${a}"
        title=${w(e, n)}
        aria-expanded=${i === void 0 ? b : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return y`<li
      data-key=${n}
      class="${i ? "" : "hidden"} ${this.sort.isDragged("sections", n) ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${w(e, "move")}: ${a}"
          title=${w(e, "move")}
          @pointerdown=${this.sort.start}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${r === "controls" && cj(e, this.entity, this.dashboard) ? b : typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : y`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
                ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? y`<fh-section-editor
              .hass=${e}
              .section=${r}
              @fh-section-changed=${(e) => this.change(n, {
			section: e.detail.section,
			isInvalid: e.detail.isValid === !1
		})}
            ></fh-section-editor>` : b}
    </li>`;
	}
	footer(e) {
		return this.isAsking ? y`<div class="footer" role="alert">
        <p class="problem">${w(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${w(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${w(e, "discard")}</button>
        </div>
      </div>` : y`<div class="footer">
      ${this.message ? y`<p class="problem" role="alert">${this.message}</p>` : b}
      ${this.yaml ? y`<pre tabindex="0">${this.yaml}</pre>` : b}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${w(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${w(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? w(t, nM[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || w(t, "text") : e.type === "entities" ? w(t, "entities") : [w(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		let { hass: e, entity: t, dashboard: n } = this;
		if (!e) return bj(t, !1);
		let r = S2(e, n, X(e, n), t);
		return bj(t, ((e, t, n) => aj.has(U(t)) || oj(e, t, n) || sj(e, t, n))(e, t, n), !!r);
	}
	draft(e) {
		return function(e, t) {
			let n = xj(e, t), r = t.filter((e) => !n.includes(e));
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
		this.items = this.draft(function(e, t, n) {
			return cc(e, n === "entities" ? t : { domains: t?.domains }).sections;
		}(this.entity, e, this.scope)), this.opened = void 0;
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
		return t ? this.message = this.hass ? w(this.hass, "code_invalid") : "" : this.opened = e, !t;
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
		return this.draft(hj(this.entity, this.dashboard.popups, this.scope));
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(gj(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(_j(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = w(e, "section_empty");
			return;
		}
		let n = gj(this.items), r = (e) => yj(e, this.entity, this.scope, n, this.available(), this.complete);
		this.isSaving = !0;
		try {
			this.finish(await h6(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof d6 && t.reason === "yaml", i = n ? t.block : void 0, a = t instanceof Error ? t.message : String(t);
			this.message = n ? w(e, i ? "yaml_settings" : "yaml_dashboard") : `${w(e, "save_failed")}: ${a}`, n && (this.yaml = pb(i ?? { popups: r(this.dashboard.popups) ?? {} }));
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
};
S(), xv(), F(), $(), z(), b2(), J(), V(), T(), md(), W(), C4(), r1(), e4(), b1(), p0(), wb(), t8();
var aM = 12, oM = "lamplight", sM = class extends x {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
		};
	}
	static {
		this.styles = [e8, l`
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
      /* The buttons of the editor stick to the bottom edge and bring their own space. */
      .body.editing {
        padding-bottom: 0;
      }
      ${i9}
    `];
	}
	constructor() {
		super(), this.dashboard = T7, this.backButton = new Cb(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.wasDue = /* @__PURE__ */ new Map(), this.withLines = /* @__PURE__ */ new Set(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = u1(), this.stopListening = w1(() => this.requestUpdate()), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopListening?.(), window.removeEventListener("location-changed", this.onNavigate), this.backButton.leave();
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
		return !e || !t ? b : y`<dialog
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
		let [n, r] = [N(this.dashboard), P(e)];
		if (ec(n)) return "";
		if (!("entityId" in t)) return hv(t.kind && ls[t.kind][r], oM, r);
		let i = El(e, C7(e, this.dashboard), t.entityId), a = e.states[t.entityId], o = this.machine(e, t.entityId);
		return hv(o ? yv(g_(e, o, /* @__PURE__ */ new Date()), a, n, r, i) : fv(a, n, r, i), oM, r);
	}
	machine(e, t) {
		return c_(X(e, this.dashboard), t);
	}
	upkeep(e, t) {
		return S2(e, this.dashboard, X(e, this.dashboard), t);
	}
	hasUpkeepLines(e, t) {
		let n = this.upkeep(e, t);
		return n ? ((n.keepsUnknownParts || sd(e, n).length > 0) && this.withLines.add(t), this.withLines.has(t)) : !1;
	}
	sections(e, t, n) {
		let r = lj(e, t, this.dashboard, n), i = this.wasDue.get(t) ?? function(e, t, n, r) {
			let i = new Set(n.rated.flatMap(({ isShown: e, parts: t = [] }) => e ? t.map(({ sensor: e }) => e) : []));
			return sd(e, { parts: x2(e, (S2(e, t, n, r)?.parts ?? []).flatMap(dd).filter(({ sensor: e }) => i.has(e))) }).some(({ isDue: e }) => e);
		}(e, this.dashboard, X(e, this.dashboard), t);
		return this.wasDue.set(t, i), i ? function(e) {
			if (e.includes("upkeep")) return e;
			let t = e.indexOf("controls") + 1;
			return [
				...e.slice(0, t),
				"upkeep",
				...e.slice(t)
			];
		}(r) : r;
	}
	isSocket(e, t) {
		return X(e, this.dashboard).sockets.has(t);
	}
	onClose(e) {
		e.target === e.currentTarget && (!this.isClosing && (this.isEditing || this.stack.length > 1) ? (e.currentTarget.showModal(), this.renderRoot.querySelector("h2")?.focus(), this.goBack()) : (this.stack = [], this.isEditing = !1, this.remove()));
	}
	header(e, t, n, r, i) {
		let a = i !== void 0 && this.isSocket(e, i), o = a || i !== void 0 && !!this.machine(e, i), s = i && !a && !this.isEditing ? g9(e, e.states[i], t) : b;
		return y`<header>
      ${this.stack.length > 1 || this.isEditing ? y`<button class="tool" aria-label=${w(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : b}
      ${r}
      <div class="titles ${o ? "steady" : ""}">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${s}
      <button class="tool" aria-label=${w(e, "close")} @click=${this.requestClose}>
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
		let n = t.kind !== void 0 && !ec(N(this.dashboard)), r = y`<span class="circle ${n ? "active" : ""}">
      <ha-icon .icon=${t.icon}></ha-icon>
    </span>`;
		return y`${this.header(e, t.title, String(t.entities.length), r)}
      <div class="body">
        ${t.groups ? t.groups.map(({ title: e, entities: t }) => this.block(e, this.entityCards(t))) : y`<section>${this.entityCards(t.entities, !0)}</section>`}
        ${t.allOff ? y`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${w(e, "all_lights_off")}
              </button>` : b}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = cc(t, this.dashboard.popups), i = this.machine(e, t), a = /* @__PURE__ */ new Date(), o = i && g_(e, i, a), s = C2(X(e, this.dashboard), t), c = i ? n1(e, i, a) : !s && pu(n), l = s ? t4(n) : (o ?? mu(n)).icon, u = y`<span class="circle ${c ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? l}></ha-icon>
    </span>`, d = El(e, C7(e, this.dashboard), t)?.name, f = s ? Sd(e, t) : o?.name ?? G(n, t), p = r.title ?? xd(f, d), m = s ? s.state : t, h = [d, m && _u(e, e.states[m])].filter(Boolean).join(" · "), g = this.sections(e, t, r.sections);
		return y`${this.header(e, p, h, u, t)}
    ${uj(t, y`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, g)}
      </div>`)}`;
	}
	content(e, t, n) {
		return y`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin && this.canSavePopups(e) ? y`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${w(e, "edit_popup")}
              </button>` : b}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${w(e, "more")}
        </button>
      </div>`;
	}
	canSavePopups(e) {
		let t = i0(e, this.urlPath);
		return typeof t != "object" || t.canSavePopups;
	}
	editor(e) {
		return y`<fh-popup-editor
      .hass=${this.hass}
      .dashboard=${this.dashboard}
      .entity=${e}
      .urlPath=${this.urlPath}
      @fh-editor-close=${(e) => {
			this.dashboard = e.detail.dashboard ?? this.dashboard, this.isEditing = !1;
		}}
    ></fh-popup-editor>`;
	}
	singleLights(e, t) {
		let { rooms: n } = C7(e, this.dashboard), r = n.find(({ lightMembers: e }) => t in e);
		if (r) return r.lightMembers[t];
		let { unassigned: i } = X(e, this.dashboard).layout;
		return function(e, t, n) {
			return xl(e, lu(t, "light").filter((t) => e.states[t])).members[n] ?? [];
		}(e, i.entities, t);
	}
	section(e, t, n, r) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = this.singleLights(e, t);
			return n.length === 0 ? b : this.block(w(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return this.hasUpkeepLines(e, t) ? this.block(w(e, "upkeep"), y`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : b;
		if (n === "history") {
			let n = C2(X(e, this.dashboard), t), r = [w(e, "history"), n && Cd(e, t)];
			return this.block(r.filter(Boolean).join(" · "), this.card({
				type: "history-graph",
				hours_to_show: 24,
				entities: [t]
			}));
		}
		if (n === "device") {
			let n = this.others(e, t, r), i = y2(e, t, this.dashboard.hide) !== void 0, a = (t) => U(t) === "lock" || this.isSocket(e, t), o = n.filter(a), s = n.filter((e) => !a(e));
			return n.length === 0 ? b : this.block(w(e, "also_on_device"), y`${this.entityCards(o)}
            ${s.length > 0 ? this.card({
				type: "entities",
				entities: i ? s.map((t) => ({
					entity: t,
					name: Cd(e, t)
				})) : s,
				show_header_toggle: !1
			}) : b}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(L), !0)) : this.block(n.title, y`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = y2(e, t, r), a = this.upkeep(e, t), o = n.includes("controls"), s = n.includes("upkeep"), c = o && s ? fd(i) : void 0;
		if (c) {
			let n = this.readings.get(t) ?? c.filter((t) => !du(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let l = this.machine(e, t), u = [...o ? i?.controls ?? l?.entities ?? [] : [], ...s && a ? pd(a) : []];
		return Tl(e, t, r).filter((e) => !u.includes(e)).slice(0, aM);
	}
	controls(e, t) {
		if (U(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (U(t)) {
				case "light": return y`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
				case "climate": return y`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
				case "cover": return y`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
				case "media_player": return y`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
				case "vacuum": return y`<fh-vacuum-controls
        .hass=${e}
        .entity=${t}
        .dashboard=${n}
      ></fh-vacuum-controls>`;
				case "fan": return y`<fh-fan-controls .hass=${e} .entity=${t}></fh-fan-controls>`;
				case "lock": return y`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
				case "sensor": return oj(e, t, n) ? y`<fh-appliance-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-appliance-controls>` : b;
				case "switch": return sj(e, t, n) ? y`<fh-socket-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-socket-controls>` : b;
				default: return b;
			}
		}(e, t, this.dashboard);
		return n === b ? b : this.block(void 0, n);
	}
	block(e, t) {
		return y`<section>${e ? y`<h3>${e}</h3>` : b}${t}</section>`;
	}
	card(e) {
		return y`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return !this.hass || e.length === 0 ? b : o9(this.hass, this.dashboard, e, t);
	}
};
ax(), T();
var cM = "var(--fh-background)", lM = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), uM = (e, t, n) => n.map(({ title: n, entities: r }) => ({
	type: "grid",
	cards: [lM(t, w(e, n)), {
		type: "custom:fh-devices-card",
		entities: r,
		dashboard: t
	}]
})), dM = (e) => ({
	title: e,
	hide_date: !0,
	hide_chips: [...x8]
}), fM = ({ config: e, header: t, sections: n, ...r }) => ({
	...r,
	subview: !0,
	type: "sections",
	max_columns: 3,
	background: cM,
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
V(), T(), D(), t6();
function pM(e, t, { layout: { today: n, tiles: r, unassigned: i } }) {
	let a = r.map(({ topic: e }) => ({
		type: "custom:fh-topic-card",
		dashboard: t,
		topic: e
	}));
	return {
		today: n ? [{
			type: "custom:fh-today-card",
			dashboard: t
		}] : [],
		unassigned: i.entities.length > 0 ? [{
			type: "custom:fh-unassigned-card",
			dashboard: t,
			entities: i.entities,
			is_most: i.isMost
		}] : [],
		topics: a.length > 0 ? [lM(t, w(e, "topics")), ...a] : [],
		suggestions: [{
			type: "custom:fh-suggestions-card",
			dashboard: t
		}]
	};
}
var mM = (e, t, { layout: { today: n, tiles: r, unassigned: i } }) => [
	...n ? [function(e, t) {
		let n = w(e, "today");
		return fM({
			config: t,
			title: n,
			path: E.today,
			icon: v9,
			header: dM(n),
			sections: [hM({
				type: "custom:fh-today-page-card",
				dashboard: t
			}), gM(t)]
		});
	}(e, t)] : [],
	...r.map((n) => function(e, t, n) {
		let { name: r, icon: i } = w3[n.topic], a = w(e, r), o = _M(e, t, n), s = vM(e, t, n);
		return fM({
			config: t,
			title: a,
			path: E[n.topic],
			icon: i,
			header: dM(a),
			sections: [...n.topic === "household" ? [...o, ...s] : [...s, ...o], gM(t)]
		});
	}(e, t, n)),
	...i.entities.length > 0 && !i.isMost ? [function(e, t, n) {
		let r = w(e, "not_assigned");
		return fM({
			config: t,
			title: r,
			path: E.unassigned,
			icon: vk,
			header: dM(r),
			sections: uM(e, t, Sl(e, n))
		});
	}(e, t, i.entities)] : [],
	function(e, t) {
		let n = w(e, "found");
		return fM({
			config: t,
			title: n,
			path: E.found,
			icon: "mdi:text-search",
			header: dM(n),
			sections: [hM({
				type: "custom:fh-found-card",
				dashboard: t
			})]
		});
	}(e, t)
], hM = (e) => ({
	type: "grid",
	column_span: 3,
	cards: [e]
}), gM = (e) => hM({
	type: "custom:fh-found-link-card",
	dashboard: e
});
function _M(e, t, { household: n, security: r }) {
	if (n.length === 0) return [];
	let i = n.flatMap(({ program: e }) => e ? [e.state] : []), a = i.length > 0 || n.some(({ ability: e }) => e === "cleans"), o = r.length > 0, s = {
		type: "custom:fh-household-card",
		dashboard: t,
		below_heading: o
	}, c = [...i.map((e) => ({
		type: "custom:fh-appliance-card",
		dashboard: t,
		entity: e
	})), ...a ? [{
		type: "custom:fh-devices-card",
		dashboard: t,
		robots: !0
	}] : []], l = lM(t, w(e, o ? "topic_household" : "devices"));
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
function vM(e, t, { household: n, security: r }) {
	if (r.length === 0) return [];
	let i = n.length > 0, a = {
		type: "custom:fh-security-card",
		dashboard: t,
		below_heading: i
	};
	return i ? [{
		type: "grid",
		cards: [lM(t, w(e, "topic_security")), a]
	}] : [{
		type: "grid",
		column_span: 3,
		cards: [a]
	}];
}
$(), z(), J(), T(), u5(), D(), b1();
function yM(e, t, n, { today: r, unassigned: i, topics: a, suggestions: o }) {
	let s = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: _1(t),
		path: sa,
		icon: "mdi:home-outline",
		type: "sections",
		max_columns: 3,
		background: cM,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				s("fh-header-card", { grid_options: { columns: "full" } }),
				...r,
				...n.length > 0 ? [lM(t, w(e, "rooms"))] : [],
				...c5(t, n).map(({ room: e, wide: t }) => s("fh-room-card", {
					room: e.id,
					wide: t
				})),
				...i,
				...a,
				...o
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [s("fh-hints-card")]
		}, {
			type: "grid",
			cards: [lM(t, w(e, "active_now")), s("fh-active-card")]
		}] }
	};
}
var bM = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function xM(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var SM = class extends HTMLElement {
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
			title: w(e, "home"),
			icon: "mdi:home-outline"
		};
	}
	static async generate(e, t) {
		return function(e, t) {
			uc(e, t), function(e) {
				v1.add(e);
			}(e);
			let n = C7(t, e), r = t_(t, e, n), i = [
				yM(t, e, n.rooms, pM(t, e, r)),
				...n.rooms.map((n) => function(e, t, n) {
					return fM({
						config: t,
						title: n.name,
						path: ca(n.id),
						icon: n.icon,
						header: { room: n.id },
						sections: uM(e, t, gl(n))
					});
				}(t, e, n)),
				...mM(t, e, r)
			];
			return {
				title: _1(e),
				views: function(e, t, n, r) {
					let i = (t) => ({
						type: "custom:fh-navigation-card",
						dashboard: e,
						pages: r,
						current: t
					}), a = r.length < 2;
					return [...t.map((e) => ({
						...e,
						sections: e.sections.map((t, n) => n === e.sections.length - 1 && !a ? {
							...t,
							cards: [...t.cards, i(((e) => r.some((t) => t.path === e) ? e : sa)(e.path))]
						} : t)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: xM(e.cards ?? [], bM, (e) => ({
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
								sections: xM(e.sections, (e) => bM(e) && r(e).some(bM), (e) => ({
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
						}(e, i(e.path), a),
						subview: !0
					}))];
				}(e, i, (e.views ?? []).map((e, t) => ({
					background: cM,
					...e.sections && { type: "sections" },
					...e,
					path: hc(e, t)
				})), x9(t, e, r.layout)),
				[h1]: e
			};
		}(e, t);
	}
};
S(), $(), z(), _a(), ty(), V(), T(), D(), db(), p0(), Eb(), F(), b0(), ev();
var CM = (e) => typeof e == "string" && e.trim() !== "" ? e : "", wM = {
	title: CM,
	name: CM,
	icon: CM,
	path: (e) => CM(e).trim(),
	weather: CM,
	color: (e) => eN(e),
	accent_color: (e) => eN(e)
}, TM = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, wM[e]?.(t) ?? t])), EM = (e) => e === void 0 ? void 0 : String(e).split(",").map(Number), eN = (e) => Array.isArray(e) ? e.join(", ") : void 0, tN = O(cs.base).join(", "), nN = class extends x {
	static {
		this.properties = {
			hass: { attribute: !1 },
			isTakenOver: { attribute: !1 },
			config: { state: !0 },
			opened: { state: !0 },
			hasForm: { state: !0 },
			message: { state: !0 },
			announcement: { state: !0 }
		};
	}
	static {
		this.styles = [
			_0,
			v0,
			l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${Tb}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${c(ey)}
      }
      details {
        border-radius: var(--fh-radius);
        background: var(--fh-popup);
      }
      .found-link {
        display: grid;
        gap: 4px;
      }
      .found {
        color: inherit;
        text-decoration: none;
        background: var(--fh-popup);
      }
      .found:focus-visible {
        outline: 2px solid var(--fh-accent-text);
        outline-offset: 2px;
      }
      summary,
      .found {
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
      .arrow {
        margin-inline-start: auto;
      }
      summary .arrow {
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.pathsInBar = /* @__PURE__ */ new Map(), this.sort = new eM(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : e === "bar" ? this.moveInBar(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = ab(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return v6(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, w(e, "new_page"))));
		}, this.isTakenOver = !1, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		uc(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.pathsInBar.clear(), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), this.stopListening = w1(() => this.requestUpdate()), x0().then(({ form: e }) => this.hasForm = e);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopListening?.();
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && ss(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? b : this.hasForm === void 0 ? y`<p class="note">${w(e, "loading")}</p>` : this.hasForm ? y`${this.message ? y`<p class="problem" role="alert">${this.message}</p>` : b}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.group("left_out_hints", "mdi:bell-off-outline", this.leftOutHints(e, t))}
      ${this.isTakenOver ? b : this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.bar(e, t)}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      ${this.foundLink(e, t)}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : y`<p class="note">${w(e, "no_form")}</p>`;
	}
	foundLink(e, t) {
		let n = i0(e);
		if (!(typeof n == "object" && n.canSavePopups && n.hasPage(E.found))) return b;
		let r = window.location.pathname.split("/")[1] ?? "", i = !this.isTakenOver && JSON.stringify(n.config) !== JSON.stringify(t);
		return y`<div class="found-link">
      <a class="found" href="/${r}/${E.found}">
        <ha-icon icon="mdi:text-search"></ha-icon>${w(e, "found")}
        <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
      </a>
      <p class="note">${w(e, i ? "found_unsaved" : "found_link_note")}</p>
    </div>`;
	}
	group(e, t, n, r = !1) {
		return y`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${w(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = Es.map((t) => ({
			value: t,
			label: w(e, `style_${t}`)
		})), r = {
			name: "accent_color",
			label: "accent_color",
			selector: { color_rgb: {} }
		}, i = {
			name: "theme_color",
			label: "theme_color",
			selector: { boolean: {} }
		}, a = N(t) === "focus", o = N(t) === "lamplight";
		return y`${this.form([
			{
				name: "title",
				label: "title",
				selector: { text: {} }
			},
			{
				name: "weather",
				label: "weather",
				selector: { entity: { filter: { domain: "weather" } } }
			},
			{
				name: "style",
				label: "style",
				selector: { select: {
					mode: "dropdown",
					options: n
				} }
			},
			...a ? [r] : [],
			...o ? [i] : []
		], {
			title: t.title,
			style: N(t),
			...a && { accent_color: EM(t.accent_color ?? tN) },
			...o && { theme_color: t.theme_color === !0 },
			weather: t.weather
		}, (e) => {
			let n = TM(e);
			(e.style ?? N(t)) === N({}) && (n.style = void 0), n.accent_color === tN && (n.accent_color = void 0), this.change(v6(t, n));
		})}
    ${a && t.accent_color ? y`<button
            class="reset-accent"
            @click=${() => this.change(v6(t, { accent_color: void 0 }))}
          >
            <ha-icon icon="mdi:restore"></ha-icon>${w(e, "standard_color")}
          </button>` : b}`;
	}
	rooms(e, t) {
		let { isTakenOver: n } = this, r = y6(e, t).filter((e) => !(n && e.isHidden)), i = r.length > 0 || X(e, t).layout.unassigned.entities.length > 0;
		return y`<p class="note">${w(e, i ? n ? "rooms_note_taken_over" : "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${fn(r, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order && !n ? y`<button
              class="reset-order"
              @click=${() => this.change(v6(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${w(e, "sort_by_name")}
            </button>` : b}`;
	}
	room(e, t, n) {
		let r = t.rooms?.[n.id], i = {
			name: r?.name,
			icon: r?.icon,
			color: EM(n.color)
		};
		return this.row({
			list: "rooms",
			key: n.id,
			label: n.name,
			isHidden: n.isHidden,
			isSortable: !this.isTakenOver,
			head: y`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.isTakenOver ? b : this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(b6(t, n.id, { hide: !n.isHidden }))),
			details: () => y`${this.form([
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
			], i, (e) => this.change(b6(t, n.id, TM(e))))}
        ${r?.color ? y`<button
                class="reset-color"
                @click=${() => this.change(b6(t, n.id, { color: void 0 }))}
              >
                ${w(e, "automatic_color")}
              </button>` : b}`
		});
	}
	hiddenDevices(e, t) {
		return y`<p class="note">
        ${w(e, this.isTakenOver ? "hidden_note_taken_over" : "hidden_note")}
      </p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(L) }, ({ hide: e }) => this.change(rb(t, Array.isArray(e) ? e : [])))}`;
	}
	leftOutHints(e, t) {
		return y`<p class="note">${w(e, "left_out_hints_note")}</p>
      ${this.form([{
			name: "leave_out",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { leave_out: (t.hints?.leave_out ?? []).map(L) }, ({ leave_out: e }) => this.change(ib(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return y`<p class="note">${w(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${fn(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${w(e, "add_page")}
      </button>`;
	}
	page(e, t, n, r) {
		let i = String(this.pageKeys[r]);
		return this.row({
			list: "pages",
			key: i,
			label: CM(n.title) || w(e, "new_page"),
			isSortable: !0,
			head: n.icon ? y`<ha-icon class="room" .icon=${n.icon}></ha-icon>` : b,
			tools: this.tool("mdi:delete-outline", "remove", n.title, () => this.removePage(t, r)),
			details: () => y`${this.form([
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
				path: hc(n, r)
			}, (e) => this.changePage(t, r, TM(e)))}
        ${n.sections ? y`<p class="note">${w(e, "sections_note")}</p>` : y`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(w6(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	pagesForBar(e, t) {
		let n = (e, n) => {
			let r = e.map(({ path: e }) => e);
			return S9(t, e.filter(({ path: e }, t) => e !== "home" && r.indexOf(e) === t), n);
		};
		if (!this.isTakenOver) return n(x9(e, t, X(e, t).layout), () => !0);
		let r = i0(e);
		if (typeof r == "object" && r.bars?.size) return n([...r.bars.values()].flat(), r.hasPage);
	}
	bar(e, t) {
		let n = this.pagesForBar(e, t);
		return n ? this.group("bar", "mdi:dock-bottom", y`<p class="note">${w(e, n.length > 0 ? "bar_note" : "bar_empty")}</p>
        <ul data-list="bar" @keydown=${this.sort.onKey}>
          ${fn(C9(t, n), ({ path: e }) => e, (n) => this.pageInBar(e, t, n))}
        </ul>
        ${t.bar?.order ? y`<button class="reset-bar" @click=${() => this.change(sb(t))}>
                <ha-icon icon="mdi:restore"></ha-icon>${w(e, "default_order")}
              </button>` : b}`) : b;
	}
	pageInBar(e, t, n) {
		let r = t.bar?.hide?.includes(n.path) === !0, i = CM(n.title) || w(e, "new_page");
		return this.row({
			list: "bar",
			key: n.path,
			label: i,
			isHidden: r,
			isSortable: !0,
			head: y`<ha-icon class="room" .icon=${n.icon ?? "mdi:view-dashboard-outline"}></ha-icon>`,
			tools: this.tool(r ? "mdi:eye-off-outline" : "mdi:eye-outline", r ? "show" : "hide", i, () => this.change(function(e, t, n) {
				let r = (e.bar?.hide ?? []).filter((e) => e !== t);
				return ob(e, { hide: n ? [...r, t] : r });
			}(t, n.path, !r)))
		});
	}
	popups(e, t) {
		let n = su.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(T6(t, e, n, {}));
		};
		return y`<p class="note">${w(e, "popups_note")}</p>
      <ul data-list="popups">
        ${fn(function(e) {
			return ["domains", "entities"].flatMap((t) => Object.entries(e?.[t] ?? {}).map(([e, n]) => ({
				scope: t,
				id: e,
				popup: n ?? {}
			})));
		}(t.popups), ({ scope: e, id: t }) => `${e}/${t}`, ({ scope: n, id: r, popup: i }) => this.row({
			list: "popups",
			key: `${n}/${r}`,
			label: n === "domains" ? this.kind(e, r) : G(e.states[r], r),
			note: w(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : G(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], E6({
					...e,
					popups: {
						...e.popups,
						[t]: r
					}
				});
			}(t, n, r))),
			details: () => y`${this.form([{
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
			}, (e) => this.change(T6(t, n, r, TM(e))))}
                ${i.sections || i.add ? y`<button
                        class="reset-content"
                        @click=${() => this.change(T6(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${w(e, "reset_content")}
                      </button>` : b}`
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
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", CM(e)) : r("domains", CM(t)))}`;
	}
	row({ list: e, key: t, label: n, note: r, isHidden: i = !1, isSortable: a = !1, head: o = b, tools: s, details: c }) {
		let l = `${e}/${t}`, u = this.opened === l, d = [
			i && "hidden",
			!a && "plain",
			this.sort.isDragged(e, t) && "dragged"
		];
		return y`<li data-key=${t} class=${d.filter(Boolean).join(" ")}>
      <div class="row">
        ${a ? y`<button
                class="icon handle"
                aria-label="${w(this.hass, "move")}: ${n}"
                title=${w(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : b}
        ${o}
        <span class="grow"
          >${n}${r ? y`<span class="kind">${r}</span>` : b}</span
        >
        ${s}
        ${c ? this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u) : b}
      </div>
      ${u && c ? y`<div class="form">${c()}</div>` : b}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return y`<button
      class="icon"
      aria-label="${w(this.hass, t)}: ${n}"
      title=${w(this.hass, t)}
      aria-expanded=${i ?? b}
      @click=${r}
    >
      <ha-icon .icon=${e}></ha-icon>
    </button>`;
	}
	form(e, t, n) {
		let r = Object.fromEntries(e.map(({ name: e, label: t }) => [e, t]));
		return y`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${e.map(({ name: e, selector: t }) => ({
			name: e,
			selector: t
		}))}
      .computeLabel=${({ name: e }) => w(this.hass, r[e])}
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
		let i = _j(y6(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return v6(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	moveInBar(e, t) {
		let { hass: n, config: r } = this, i = n && r && this.pagesForBar(n, r);
		if (!i) return;
		let a = _j(C9(r, i), e, t);
		this.announce(a[t].title, t, a.length);
		let o = (e) => e.map(({ path: e }) => e);
		this.change(function(e, t, n) {
			let r = (e) => {
				let r = t.slice(0, e);
				return lb(t.slice(e), n.filter((e) => !r.includes(e)));
			}, i = t.findIndex((e, t) => r(t)), a = (e.bar?.order ?? []).filter((e) => !t.includes(e));
			return ob(e, { order: [...t.slice(0, i), ...a] });
		}(r, o(a), o(i)));
	}
	changePage(e, t, n) {
		let r = this.pageKeys[t], i = this.pathsInBar.get(r) ?? hc(e.views[t], t);
		n.path !== void 0 && (cb(e, t, n.path) ? this.pathsInBar.set(r, i) : this.pathsInBar.delete(r)), this.change(w6(e, t, n, i));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = _j(this.pageKeys, e, t), this.change(x6(n, (n) => _j(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0);
		let n = this.pathsInBar.get(this.pageKeys[t]);
		this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(C6(e, t, n));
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
	reportCheck(e) {
		this.dispatchEvent(new CustomEvent("fh-settings-checked", { detail: { isValid: e } }));
	}
	change(e) {
		let { hass: t } = this;
		if (!t) return;
		this.config = e;
		let n = E6(e);
		try {
			if (this.isCodeInvalid) throw Error(w(t, "code_invalid"));
			uc(n, t);
		} catch (e) {
			let n = (e instanceof Error ? e.message : String(e)).replace(/^Full House Dashboard: /, "");
			this.message = w(t, "not_applied", { details: n }), this.reportCheck(!1);
			return;
		}
		this.message = "", this.reportCheck(!0);
		let r = JSON.stringify(n);
		r !== this.known && (this.known = r, this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: n },
			bubbles: !0,
			composed: !0
		})));
	}
};
ax(), g5(), w5(), T(), F(), wb(), i8();
var rN = {
	"fh-slider": oA,
	"fh-switch": h9,
	"fh-dial": rA,
	...ij,
	"fh-popup-editor": iM,
	"fh-section-editor": Ej,
	"fh-cards-editor": pj,
	"fh-settings-editor": nN,
	"fh-settings-dialog": r8,
	"fh-card-editor": uv,
	"fh-embedded-card": sA,
	"fh-popup": sM,
	"fh-entity-card": _9,
	"fh-room-card": C5,
	"fh-header-card": rx,
	"fh-heading-card": gE,
	"fh-devices-card": f9,
	"fh-navigation-card": pD,
	"fh-active-card": r,
	"fh-hints-card": cD,
	"fh-appliance-card": u9,
	"fh-today-card": dk,
	"fh-today-page-card": gk,
	"fh-topic-card": _k,
	"fh-unassigned-card": bk,
	"fh-household-card": dD,
	"fh-security-card": mD,
	"fh-found-card": eD,
	"fh-found-link-card": nD,
	"fh-suggestions-card": hD,
	"ll-strategy-dashboard-full-house": SM
};
function iN() {
	(function() {
		if (document.getElementById(nc)) return;
		let e = document.createElement("style");
		e.id = nc, e.textContent = `${ro}
${(
		// src/core/tokens.ts
		function() {
			let e = {
				"accent-base": cs.base,
				"accent-bright": cs.bright,
				...ps
			};
			return [
				`:root { ${rc(e)} }`,
				...Es.flatMap((e) => {
					let { shared: t, light: n, dark: r } = Ts[e], i = `:root[data-fh-style="${e}"]`;
					return [`${i} { ${rc({
						...t,
						...n
					})} }`, `${i}[data-fh-mode="dark"] { ${rc(r)} }`];
				}),
				po.flatMap((e) => ["light", "dark"].flatMap((t) => oo.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(Co[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
			].join("\n");
		})()}`, document.head.append(e);
	})(), customElements.get("fh-popup") || (
	// src/popup/back-button.ts
	function() {
		let e = (e) => {
			Sb === 0 && bb(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	})();
	for (let [e, t] of Object.entries(rN)) customElements.get(e) || customElements.define(e, t);
	(
	// src/cards/picker.ts
	function() {
		window.customCards = window.customCards ?? [];
		for (let e of m5) window.customCards.some(({ type: t }) => t === `fh-${e}-card`) || window.customCards.push(h5(e));
	})(), window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
		get description() {
			return w({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
iN();
export { iN as register };
