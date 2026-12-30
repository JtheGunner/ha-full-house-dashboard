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
var tn = Object.defineProperty, e = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) tn(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || tn(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, 
// node_modules/@lit/reactive-element/css-tag.js
b5, i, a, o, s, c, l, u, d, f = e((() => {
	b5 = globalThis, i = b5.ShadowRoot && (b5.ShadyCSS === void 0 || b5.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, a = Symbol(), o = /* @__PURE__ */ new WeakMap(), s = class {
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
			let t = document.createElement("style"), r = b5.litNonce;
			r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
		}
	}, d = i ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
		let t = "";
		for (let n of e.cssRules) t += n.cssText;
		return c(t);
	})(e) : e;
})), 
// node_modules/@lit/reactive-element/reactive-element.js
p, m, h, g, _, ee, te, ne, re, ie, ae, oe, se, ce, le, ue = e((() => {
	f(), {is: p, defineProperty: m, getOwnPropertyDescriptor: h, getOwnPropertyNames: g, getOwnPropertySymbols: _, getPrototypeOf: ee} = Object, te = globalThis, ne = te.trustedTypes, re = ne ? ne.emptyScript : "", ie = te.reactiveElementPolyfillSupport, ae = (e, t) => e, oe = {
		toAttribute(e, t) {
			switch (t) {
				case Boolean:
					e = e ? re : null;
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
	}, se = (e, t) => !p(e, t), ce = {
		attribute: !0,
		type: String,
		converter: oe,
		reflect: !1,
		useDefault: !1,
		hasChanged: se
	}, Symbol.metadata ??= Symbol("metadata"), te.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap(), le = class extends HTMLElement {
		static addInitializer(e) {
			this._$Ei(), (this.l ??= []).push(e);
		}
		static get observedAttributes() {
			return this.finalize(), this._$Eh && [...this._$Eh.keys()];
		}
		static createProperty(e, t = ce) {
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
			return this.elementProperties.get(e) ?? ce;
		}
		static _$Ei() {
			if (this.hasOwnProperty(ae("elementProperties"))) return;
			let e = ee(this);
			e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
		}
		static finalize() {
			if (this.hasOwnProperty(ae("finalized"))) return;
			if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ae("properties"))) {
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
				let i = (n.converter?.toAttribute === void 0 ? oe : n.converter).toAttribute(t, n.type);
				this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
			}
		}
		_$AK(e, t) {
			let n = this.constructor, r = n._$Eh.get(e);
			if (r !== void 0 && this._$Em !== r) {
				let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? oe : e.converter;
				this._$Em = r;
				let a = i.fromAttribute(t, e.type);
				this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
			}
		}
		requestUpdate(e, t, n, r = !1, i) {
			if (e !== void 0) {
				let a = this.constructor;
				if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? se)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
	}, le.elementStyles = [], le.shadowRootOptions = { mode: "open" }, le[ae("elementProperties")] = /* @__PURE__ */ new Map(), le[ae("finalized")] = /* @__PURE__ */ new Map(), ie?.({ ReactiveElement: le }), (te.reactiveElementVersions ??= []).push("2.1.2");
}));
// node_modules/lit-html/lit-html.js
function de(e, t) {
	if (!we(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ge === void 0 ? t : ge.createHTML(t);
}
function fe(e, t, n = e, r) {
	if (t === lt) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = Ce(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = fe(e, i._$AS(e, t.values), i, r)), t;
}
var pe, me, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, et, tt, nt, rt, it, at, ot, st, v, ct, lt, y, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct = e((() => {
	pe = globalThis, me = (e) => e, he = pe.trustedTypes, ge = he ? he.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, _e = "$lit$", ve = `lit$${Math.random().toFixed(9).slice(2)}$`, ye = "?" + ve, be = `<${ye}>`, xe = document, Se = () => xe.createComment(""), Ce = (e) => e === null || typeof e != "object" && typeof e != "function", we = Array.isArray, Te = (e) => we(e) || typeof e?.[Symbol.iterator] == "function", Ee = "[ 	\n\f\r]", et = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, tt = /-->/g, nt = />/g, rt = RegExp(`>|${Ee}(?:([^\\s"'>=/]+)(${Ee}*=${Ee}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), it = /'/g, at = /"/g, ot = /^(?:script|style|textarea|title)$/i, st = (e) => (t, ...n) => ({
		_$litType$: e,
		strings: t,
		values: n
	}), v = st(1), ct = st(2), st(3), lt = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), ut = /* @__PURE__ */ new WeakMap(), dt = xe.createTreeWalker(xe, 129), ft = (e, t) => {
		let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = et;
		for (let t = 0; t < n; t++) {
			let n = e[t], s, c, l = -1, u = 0;
			for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === et ? c[1] === "!--" ? o = tt : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = rt) : (ot.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = rt) : o = nt : o === rt ? c[0] === ">" ? (o = i ?? et, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? rt : c[3] === "\"" ? at : it) : o === at || o === it ? o = rt : o === tt || o === nt ? o = et : (o = rt, i = void 0);
			let d = o === rt && e[t + 1].startsWith("/>") ? " " : "";
			a += o === et ? n + be : l >= 0 ? (r.push(s), n.slice(0, l) + _e + n.slice(l) + ve + d) : n + ve + (l === -2 ? t : d);
		}
		return [de(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
	}, pt = class e {
		constructor({ strings: t, _$litType$: n }, r) {
			let i;
			this.parts = [];
			let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ft(t, n);
			if (this.el = e.createElement(l, r), dt.currentNode = this.el.content, n === 2 || n === 3) {
				let e = this.el.content.firstChild;
				e.replaceWith(...e.childNodes);
			}
			for (; (i = dt.nextNode()) !== null && c.length < s;) {
				if (i.nodeType === 1) {
					if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(_e)) {
						let t = u[o++], n = i.getAttribute(e).split(ve), r = /([.?@])?(.*)/.exec(t);
						c.push({
							type: 1,
							index: a,
							name: r[2],
							strings: n,
							ctor: r[1] === "." ? _t : r[1] === "?" ? vt : r[1] === "@" ? yt : gt
						}), i.removeAttribute(e);
					} else e.startsWith(ve) && (c.push({
						type: 6,
						index: a
					}), i.removeAttribute(e));
					if (ot.test(i.tagName)) {
						let e = i.textContent.split(ve), t = e.length - 1;
						if (t > 0) {
							i.textContent = he ? he.emptyScript : "";
							for (let n = 0; n < t; n++) i.append(e[n], Se()), dt.nextNode(), c.push({
								type: 2,
								index: ++a
							});
							i.append(e[t], Se());
						}
					}
				} else if (i.nodeType === 8) {
					if (i.data === ye) c.push({
						type: 2,
						index: a
					});
					else {
						let e = -1;
						for (; (e = i.data.indexOf(ve, e + 1)) !== -1;) c.push({
							type: 7,
							index: a
						}), e += ve.length - 1;
					}
				}
				a++;
			}
		}
		static createElement(e, t) {
			let n = xe.createElement("template");
			return n.innerHTML = e, n;
		}
	}, mt = class {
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
			let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? xe).importNode(t, !0);
			dt.currentNode = r;
			let i = dt.nextNode(), a = 0, o = 0, s = n[0];
			for (; s !== void 0;) {
				if (a === s.index) {
					let t;
					s.type === 2 ? t = new ht(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new bt(i, this, e)), this._$AV.push(t), s = n[++o];
				}
				a !== s?.index && (i = dt.nextNode(), a++);
			}
			return dt.currentNode = xe, r;
		}
		p(e) {
			let t = 0;
			for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
		}
	}, ht = class e {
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
			e = fe(this, e, t), Ce(e) ? e === y || e == null || e === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : e !== this._$AH && e !== lt && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? Te(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
		}
		O(e) {
			return this._$AA.parentNode.insertBefore(e, this._$AB);
		}
		T(e) {
			this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
		}
		_(e) {
			this._$AH !== y && Ce(this._$AH) ? this._$AA.nextSibling.data = e : this.T(xe.createTextNode(e)), this._$AH = e;
		}
		$(e) {
			let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = pt.createElement(de(n.h, n.h[0]), this.options)), n);
			if (this._$AH?._$AD === r) this._$AH.p(t);
			else {
				let e = new mt(r, this), n = e.u(this.options);
				e.p(t), this.T(n), this._$AH = e;
			}
		}
		_$AC(e) {
			let t = ut.get(e.strings);
			return t === void 0 && ut.set(e.strings, t = new pt(e)), t;
		}
		k(t) {
			we(this._$AH) || (this._$AH = [], this._$AR());
			let n = this._$AH, r, i = 0;
			for (let a of t) i === n.length ? n.push(r = new e(this.O(Se()), this.O(Se()), this, this.options)) : r = n[i], r._$AI(a), i++;
			i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
		}
		_$AR(e = this._$AA.nextSibling, t) {
			for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
				let t = me(e).nextSibling;
				me(e).remove(), e = t;
			}
		}
		setConnected(e) {
			this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
		}
	}, gt = class {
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
			if (i === void 0) e = fe(this, e, t, 0), (a = !Ce(e) || e !== this._$AH && e !== lt) && (this._$AH = e);
			else {
				let r = e, o, s;
				for (e = i[0], o = 0; o < i.length - 1; o++) (s = fe(this, r[n + o], t, o)) === lt && (s = this._$AH[o]), a ||= !Ce(s) || s !== this._$AH[o], s === y ? e = y : e !== y && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
			}
			a && !r && this.j(e);
		}
		j(e) {
			e === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
		}
	}, _t = class extends gt {
		constructor() {
			super(...arguments), this.type = 3;
		}
		j(e) {
			this.element[this.name] = e === y ? void 0 : e;
		}
	}, vt = class extends gt {
		constructor() {
			super(...arguments), this.type = 4;
		}
		j(e) {
			this.element.toggleAttribute(this.name, !!e && e !== y);
		}
	}, yt = class extends gt {
		constructor(e, t, n, r, i) {
			super(e, t, n, r, i), this.type = 5;
		}
		_$AI(e, t = this) {
			if ((e = fe(this, e, t, 0) ?? y) === lt) return;
			let n = this._$AH, r = e === y && n !== y || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== y && (n === y || r);
			r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
		}
		handleEvent(e) {
			typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
		}
	}, bt = class {
		constructor(e, t, n) {
			this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		_$AI(e) {
			fe(this, e);
		}
	}, xt = {
		M: _e,
		P: ve,
		A: ye,
		C: 1,
		L: ft,
		R: mt,
		D: Te,
		V: fe,
		I: ht,
		H: gt,
		N: vt,
		U: yt,
		B: _t,
		F: bt
	}, (0, pe.litHtmlPolyfillSupport)?.(pt, ht), (pe.litHtmlVersions ??= []).push("3.3.3"), St = (e, t, n) => {
		let r = n?.renderBefore ?? t, i = r._$litPart$;
		if (i === void 0) {
			let e = n?.renderBefore ?? null;
			r._$litPart$ = i = new ht(t.insertBefore(Se(), e), e, void 0, n ?? {});
		}
		return i._$AI(e), i;
	};
})), 
// node_modules/lit-element/lit-element.js
wt, b, Tt = e((() => {
	ue(), ue(), Ct(), Ct(), wt = globalThis, b = class extends le {
		constructor() {
			super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
		}
		createRenderRoot() {
			let e = super.createRenderRoot();
			return this.renderOptions.renderBefore ??= e.firstChild, e;
		}
		update(e) {
			let t = this.render();
			this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = St(t, this.renderRoot, this.renderOptions);
		}
		connectedCallback() {
			super.connectedCallback(), this._$Do?.setConnected(!0);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this._$Do?.setConnected(!1);
		}
		render() {
			return lt;
		}
	}, b._$litElement$ = !0, b.finalized = !0, wt.litElementHydrateSupport?.({ LitElement: b }), (0, wt.litElementPolyfillSupport)?.({ LitElement: b }), (wt.litElementVersions ??= []).push("4.2.2");
})), 
// node_modules/lit-html/is-server.js
Et = e((() => {})), 
// node_modules/lit/index.js
x = e((() => {
	ue(), Ct(), Tt(), Et();
}));
// node_modules/lit-html/directive.js
x();
var en = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, n = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), nn = class {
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
Ct();
var { I: rn } = xt, an = (e) => e, on = () => document.createComment(""), sn = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new rn(r.insertBefore(on(), i), r.insertBefore(on(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = an(e).nextSibling;
				an(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, cn = (e, t, n = e) => (e._$AI(t, n), e), ln = {}, un = (e, t = ln) => e._$AH = t, dn = (e) => {
	e._$AR(), e._$AA.remove();
};
// node_modules/lit-html/directives/repeat.js
Ct();
var fn = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, S = n(class extends nn {
	constructor(e) {
		if (super(e), e.type !== en.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = cn(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = cn(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = cn(i[d], a[m]), sn(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = cn(i[f], a[p]), sn(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = fn(o, p, m), u = fn(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = sn(e, i[d]);
					cn(t, a[p]), c[p] = t;
				} else c[p] = cn(n, a[p]), sn(e, i[d], n), i[t] = null;
				p++;
			} else dn(i[f]), f--;
		} else dn(i[d]), d++;
		for (; p <= m;) {
			let t = sn(e, c[m + 1]);
			cn(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && dn(e);
		}
		return this.ut = o, un(e, c), lt;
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
	if (!er.includes(e.domain) || e.category && !or(e)) return;
	let t = new Set(e.key.split("_")), n = cr.find((n) => n.fits(e, t));
	return n && {
		field: n.field,
		name: n.name
	};
}
var En, er, tr, nr, rr, ir, ar, or, sr, cr, lr, ur = e((() => {
	wn(), En = [
		"activity",
		"health",
		"technology",
		"development",
		"energy",
		"media",
		"environment"
	], er = [
		"sensor",
		"binary_sensor",
		"media_player"
	], tr = [
		"kcal",
		"cal",
		"kJ"
	], nr = [
		"bit/s",
		"kbit/s",
		"Mbit/s",
		"Gbit/s",
		"B/s",
		"kB/s",
		"MB/s",
		"GB/s"
	], rr = vn.filter((e) => e !== "d" && e !== "w"), ir = [
		"aqi",
		"pm1",
		"pm25",
		"pm10",
		"ozone",
		"nitrogen_dioxide",
		"sulphur_dioxide"
	], ar = [
		"volume_storage",
		"volume",
		"volume_flow_rate",
		"water",
		"gas",
		"monetary",
		"ph",
		"precipitation"
	], or = (e) => e.domain === "binary_sensor" && e.deviceClass === "problem", sr = (e, ...t) => t.some((t) => e.has(t)), cr = [
		{
			field: "technology",
			name: "fault",
			fits: or
		},
		{
			field: "activity",
			name: "steps",
			fits: (e, t) => e.unit === "steps" || t.has("steps")
		},
		{
			field: "activity",
			name: "floors",
			fits: (e, t) => sr(t, "floors", "flights")
		},
		{
			field: "activity",
			name: "calories",
			fits: (e, t) => t.has("active") && (tr.includes(e.unit) || t.has("calories"))
		},
		{
			field: "activity",
			name: "minutes",
			fits: (e, t) => sr(t, "active", "activity") && rr.includes(e.unit)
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
			fits: (e, t) => sr(t, "body", "bmi")
		},
		{
			field: "health",
			name: "breath",
			fits: (e, t) => sr(t, "respiratory", "oxygen")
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
			fits: (e) => e.deviceClass === "data_rate" || nr.includes(e.unit)
		},
		{
			field: "technology",
			name: "load",
			fits: (e, t) => e.unit === "%" && sr(t, "cpu", "memory", "ram", "disk", "load", "swap")
		},
		{
			field: "technology",
			name: "latency",
			fits: (e) => e.unit === "ms"
		},
		{
			field: "energy",
			name: "grid",
			fits: (e, t) => ["energy", "power"].includes(e.deviceClass) && !tr.includes(e.unit) && sr(t, "grid", "import", "export", "solar", "production", "tariff")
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
			fits: (e) => ir.includes(e.deviceClass)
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
			fits: (e, t) => sr(t, "repository", "repositories")
		},
		{
			field: "development",
			name: "changes",
			fits: (e, t) => sr(t, "commit", "commits", "branch", "branches")
		},
		{
			field: "development",
			name: "reviews",
			fits: (e, t) => t.has("pull")
		},
		{
			field: "development",
			name: "tickets",
			fits: (e, t) => sr(t, "issue", "issues", "ticket", "tickets")
		},
		{
			field: "development",
			name: "releases",
			fits: (e, t) => sr(t, "release", "releases")
		},
		{
			field: "development",
			name: "builds",
			fits: (e, t) => sr(t, "build", "builds", "pipeline", "ci")
		},
		{
			field: "development",
			name: "popularity",
			fits: (e, t) => sr(t, "stars", "forks")
		},
		{
			field: "media",
			name: "player",
			fits: (e) => e.domain === "media_player"
		}
	], lr = (e) => ar.includes(e.deviceClass);
})), 
// src/core/locales/de.ts
dr, fr = e((() => {
	dr = {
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
		battery_low: "Batterie schwach",
		hint: "Hinweis",
		hints: "Hinweise",
		no_hints: "Zurzeit keine Hinweise",
		one_suggestion: "1 Vorschlag",
		suggestions: "{count} Vorschläge",
		part_due: "{part} fällig",
		show_less: "Weniger anzeigen",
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
		not_applied: "Die letzte Änderung gilt noch nicht:",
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
		window_open: "Fenster offen",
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
		at_home: "zu Hause",
		away: "abwesend",
		nobody_home: "Niemand zu Hause",
		unsure: "unsicher",
		not_sure: "Nicht sicher",
		not_assigned: "Nicht zugeordnet",
		assign_devices: "Ordne deine Geräte in Home Assistant Bereichen zu, dann werden daraus Räume.",
		device_without_room: "Gerät ohne Raum",
		devices_without_room: "Geräte ohne Raum",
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
		calendar_unreadable: "Ein Kalender kann nicht gelesen werden",
		tasks_unreadable: "Die Aufgaben können nicht gelesen werden",
		list_unreadable: "Diese Liste kann nicht gelesen werden",
		next_days: "Nächste sieben Tage",
		and_more: "und {count} weitere",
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
		found_header_speaks: "Die Kopfzeile sagt, wenn diese Geräte dich brauchen.",
		found_header_and_hints_speak: "Die Kopfzeile und die Karte mit den Hinweisen sagen, wenn diese Geräte dich brauchen.",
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
		found_browsers: "Browser",
		found_field_sources: "Quellen",
		found_sources: "{count} Integrationen",
		found_sources_one: "{count} Integration",
		found_devices: "{count} Geräte oder Projekte",
		found_devices_one: "{count} Gerät oder Projekt",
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
		found_helpers: "Helfer für Anwesenheit",
		found_checking: "Die Quellen werden geprüft",
		found_source: "Quelle",
		found_combines: "Fasst mehrere Quellen zusammen",
		found_helper: "Ein Helfer für Anwesenheit",
		found_agreed: "Die verlässlichen Quellen stimmen überein",
		found_steady: "Beständig, Wechsel in 7 Tagen: {count}",
		found_used: "Von einer Automation oder einem Helfer verwendet",
		found_disputed: "Nicht sicher, die Quellen widersprechen sich",
		found_person_itself: "Person in Home Assistant",
		found_source_unknown: "sagt gerade nichts",
		found_source_stale: "seit über einem Tag kein neuer Standort",
		found_source_jumpy: "wechselt zu oft, {count}-mal in 7 Tagen",
		found_source_no_history: "weniger als zwei Tage Verlauf",
		found_now_in: "Jetzt angezeigt unter",
		found_now_without_tile: "Jetzt dabei, ohne eigene Kachel",
		found_now_left_out: "Jetzt weggelassen",
		found_with_device: "Mit seinem Gerät weggelassen",
		found_settled: "Durch eine andere Wahl erledigt",
		found_not_saved: "Nicht gespeichert, siehe unten",
		found_yaml: "Dieses Dashboard steht in einer YAML-Datei, die Home Assistant nicht ändern kann. Setze das in deiner Datei unter strategy: ein, an der Stelle von topics, falls es dort schon steht.",
		found_same_kind: "derselben Art",
		found_programs: "Geräte mit Programm",
		found_cleaners: "Roboter",
		found_worn: "Geräte mit Teilen zum Ersetzen",
		found_parts: "Teile zum Ersetzen",
		found_openings: "Fenster, Türen und Schlösser",
		found_alarms: "Alarmanlagen",
		found_detectors: "Melder",
		found_plants: "Pflanzen",
		found_calendars: "Kalender",
		found_lists: "Aufgabenlisten",
		found_contacts: "Kontakte",
		found_socket_list: "Steckdosen",
		further_value: "weiterer Wert",
		further_values: "weitere Werte",
		of_integration: "von {count} Integration",
		of_integrations: "von {count} Integrationen",
		and_without_integration: "und {count} ohne Integration",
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
pr, mr = e((() => {
	pr = {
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
		battery_low: "battery low",
		hint: "hint",
		hints: "hints",
		no_hints: "No hints at the moment",
		one_suggestion: "1 suggestion",
		suggestions: "{count} suggestions",
		part_due: "{part} due",
		show_less: "Show less",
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
		not_applied: "The latest change does not count yet:",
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
		window_open: "Window open",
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
		at_home: "at home",
		away: "away",
		nobody_home: "Nobody at home",
		unsure: "unsure",
		not_sure: "Not sure",
		not_assigned: "Not assigned",
		assign_devices: "Assign your devices to areas in Home Assistant, and they become rooms.",
		device_without_room: "device without a room",
		devices_without_room: "devices without a room",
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
		calendar_unreadable: "A calendar cannot be read",
		tasks_unreadable: "The tasks cannot be read",
		list_unreadable: "This list cannot be read",
		next_days: "Next seven days",
		and_more: "and {count} more",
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
		found_header_speaks: "The header card says when these devices need you.",
		found_header_and_hints_speak: "The header card and the card with the hints say when these devices need you.",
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
		found_browsers: "browsers",
		found_field_sources: "sources",
		found_sources: "{count} integrations",
		found_sources_one: "{count} integration",
		found_devices: "{count} devices or projects",
		found_devices_one: "{count} device or project",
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
		found_helpers: "helpers for presence",
		found_checking: "The sources are being checked",
		found_source: "Source",
		found_combines: "Combines several sources",
		found_helper: "A helper for presence",
		found_agreed: "The reliable sources agree",
		found_steady: "Steady, changes in 7 days: {count}",
		found_used: "Used by an automation or a helper",
		found_disputed: "Not sure, the sources contradict each other",
		found_person_itself: "Person in Home Assistant",
		found_source_unknown: "says nothing right now",
		found_source_stale: "no new position for more than a day",
		found_source_jumpy: "changes too often, {count} times in 7 days",
		found_source_no_history: "less than two days of history",
		found_now_in: "Now shown in",
		found_now_without_tile: "Now included, without its own tile",
		found_now_left_out: "Now left out",
		found_with_device: "Left out with its device",
		found_settled: "Settled by another choice",
		found_not_saved: "Not saved, see below",
		found_yaml: "This dashboard is kept in a YAML file, which Home Assistant cannot change. Put this into your file under strategy:, in place of topics if it is already there.",
		found_same_kind: "of the same kind",
		found_programs: "machines",
		found_cleaners: "robots",
		found_worn: "devices with parts to replace",
		found_parts: "parts to replace",
		found_openings: "windows, doors and locks",
		found_alarms: "alarm systems",
		found_detectors: "detectors",
		found_plants: "plants",
		found_calendars: "calendars",
		found_lists: "to-do lists",
		found_contacts: "contacts",
		found_socket_list: "sockets",
		further_value: "further value",
		further_values: "further values",
		of_integration: "of {count} integration",
		of_integrations: "of {count} integrations",
		and_without_integration: "and {count} without one",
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
}));
// src/core/i18n.ts
function C(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(hr, gr(t)) ? t : "en";
}
function w(e, t) {
	return (hr[gr(C(e))] ?? pr)[t];
}
var hr, gr, T, E = e((() => {
	fr(), mr(), hr = {
		en: pr,
		de: dr
	}, gr = (e) => e.toLowerCase().split("-")[0] ?? "", T = (e) => e.charAt(0).toUpperCase() + e.slice(1);
}));
// src/core/navigate.ts
function _r(e, t) {
	let n = `/${window.location.pathname.split("/")[1] ?? ""}/${t}`;
	window.location.pathname !== n && (window.history.pushState(null, "", n), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	})));
}
var vr, yr, D, O = e((() => {
	vr = "home", yr = (e) => `room-${e}`, D = {
		today: "topic-today",
		household: "topic-household",
		security: "topic-security",
		home: "topic-home",
		unassigned: "topic-unassigned",
		found: "topic-found"
	};
}));
// src/core/color.ts
function k(e) {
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
function A(e, t, n) {
	let r = (r) => Math.round((e[r] * t + n[r] * (100 - t)) / 100);
	return [
		r(0),
		r(1),
		r(2)
	];
}
function br(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function xr(e, t) {
	let [n, r] = [br(e), br(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function Sr(e, t, n) {
	let r = xr(wr, t) > xr(j, t) ? wr : j;
	for (let i = 100; i > 0; i -= ei) {
		let a = A(e, i, r);
		if (xr(a, t) >= n) return a;
	}
	return r;
}
function Cr(e, t, n, r) {
	for (let i = 100; i > 0; i -= ei) {
		let a = A(e, i, r);
		if (t.every((e) => xr(a, e) >= n)) return a;
	}
	return r;
}
var wr, j, Tr, Er, ei, M, ti, ni = e((() => {
	wr = [
		0,
		0,
		0
	], j = [
		255,
		255,
		255
	], Tr = [
		21,
		24,
		28
	], Er = 4.5, ei = 2, M = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`, ti = (e) => xr(j, e) >= 4.5 ? j : Sr(Tr, e, Er);
}));
// src/core/filled.ts
function ri(e, t, n) {
	let r = n === "light" ? wr : j, i = Cr(e, t, 3, r), a = ti(e), o = Cr(A(a, ii, e), [e], Er, a), s = A(a, ai, e), c = xr(o, s) >= 4.5 ? s : A(a === j ? wr : j, ai, e), l = {
		"accent-base": e,
		accent: i,
		"accent-text": Cr(e, t, Er, r),
		"on-accent": ti(i),
		fill: i,
		"switch-on": i,
		"switch-knob": xr(j, i) >= 3 ? j : ti(i),
		"icon-on": i,
		"text-on": a,
		"text-soft-on": o,
		"control-on": c,
		"track-on": A(a, oi, e)
	};
	return Object.fromEntries(Object.entries(l).map(([e, t]) => [e, M(t)]));
}
var ii, ai, oi, si = e((() => {
	ni(), ii = 86, ai = 18, oi = 34;
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?inline
ci, li = e((() => {
	ci = "data:font/woff2;base64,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";
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-ext-wght-normal.woff2?inline
ui, di = e((() => {
	ui = "data:font/woff2;base64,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";
})), 
// src/core/fonts.ts
fi, pi, mi, hi, gi = e((() => {
	li(), di(), fi = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", pi = "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF", mi = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, hi = [mi("Full House Figtree", ci, fi), mi("Full House Figtree", ui, pi)].join("\n");
}));
// src/core/time-of-day.ts
function _i(e) {
	return e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening";
}
var vi, yi, bi = e((() => {
	vi = [
		"morning",
		"day",
		"evening",
		"night"
	], yi = 6;
}));
// src/core/scenes.ts
function xi(e, t) {
	let [n, r] = Ti[e][t];
	return {
		background: `linear-gradient(180deg, ${n}, ${r} 189px, ${Ei[e]} 420px)`,
		header: n
	};
}
function Si(e, t) {
	let [n, r] = ea[e][t], i = (e) => M(A(k(r), e, k(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
	return {
		background: `radial-gradient(circle at ${ta[t]}, ${a})`,
		header: n
	};
}
function Ci(e, t) {
	let { text: n, tones: r, hills: i } = na[e][t], a = k(ra[t]).join(", "), o = `radial-gradient(circle closest-side, ${ra[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = ia[t], c = s ? aa.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
	return {
		background: [
			`${function(e) {
				return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${oa.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
			}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
			...c,
			`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
		].join(", "),
		header: r[0],
		text: n,
		sun: o
	};
}
var wi, Ti, Ei, ea, ta, na, ra, ia, aa, oa, sa, ca = e((() => {
	ni(), bi(), wi = [
		"lamplight",
		"rooms",
		"sky"
	], Ti = {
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
	}, Ei = {
		light: "#fbfbfc",
		dark: "#101215"
	}, ea = {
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
	}, ta = {
		morning: "110px 350px",
		day: "50% -20px",
		evening: "calc(100% - 100px) 320px",
		night: "calc(100% - 190px) 40px"
	}, na = {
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
	}, ra = {
		morning: "#fff0d2",
		day: "#fff6cf",
		evening: "#ffd9a6",
		night: "#f6f8ff"
	}, ia = {
		evening: .35,
		night: .9
	}, aa = [
		["12% 13%", 1.5],
		["28% 29%", 1],
		["41% 8%", 2],
		["57% 20%", 1],
		["69% 11%", 1.5],
		["83% 31%", 1],
		["93% 18%", 2]
	], oa = [
		[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
		[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
		[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
	], 100 * (1 - oa.reduce((e, [t]) => e * (1 - t), 1)), sa = {
		lamplight: xi,
		rooms: Si,
		sky: Ci
	};
}));
// src/core/theme-colors.ts
function la({ themes: e, selectedTheme: t }, n) {
	let r = e?.themes?.[e.theme ?? ""];
	if (!r || n === "primary-color" && t?.primaryColor) return !0;
	let { modes: i, ...a } = r;
	return Object.keys({
		...a,
		...i?.[e?.darkMode ? "dark" : "light"]
	}).some((e) => e === n || ha[n]?.test(e));
}
function ua(e) {
	let t = /^#([\da-f]{3})([\da-f])$/i.exec(e), [, n, r] = /^#([\da-f]{6})([\da-f]{2})$/i.exec(e) ?? t ?? [];
	if (n && r) {
		let e = r.length === 1 ? r.repeat(2) : r;
		return {
			color: k(`#${n}`),
			alpha: Number.parseInt(e, 16) / 255
		};
	}
	if (e.startsWith("#")) {
		let t = k(e);
		return t && {
			color: t,
			alpha: 1
		};
	}
	let [, i, a] = /^(rgba?|color)\((.*)\)$/i.exec(e) ?? [];
	if (!i || a === void 0) return;
	let o = a.split(/[\s,/]+/).filter(Boolean), s = i.toLowerCase() === "color";
	if (s && o.shift() !== "srgb" || o.length < 3 || o.length > 4) return;
	let c = o.slice(0, 3).map((e) => s ? ga(e, 1) * 255 : ga(e, 255)).map((e) => Math.min(255, Math.max(0, Math.round(e)))), l = Math.min(1, Math.max(0, ga(o[3] ?? "1", 1)));
	if ([...c, l].every(Number.isFinite)) return {
		color: [
			c[0],
			c[1],
			c[2]
		],
		alpha: l
	};
}
var da, fa, pa, ma, ha, ga, _a = e((() => {
	ni(), si(), da = 14, fa = 18, pa = 7, ma = 1.03, ha = {
		"primary-color": /^ha-color-primary-/,
		"primary-text-color": /^ha-color-text-primary$/,
		"secondary-text-color": /^ha-color-text-secondary$/
	}, ga = (e, t) => e.endsWith("%") ? Number(e.slice(0, -1)) / 100 * t : Number(e);
}));
function va(e, t) {
	let { dataset: n } = document.documentElement, { mode: r, values: i } = function(e, t) {
		let n = [
			e.themes,
			e.selectedTheme?.primaryColor,
			N(t),
			t.accent_color
		];
		return (!vo || n.some((e, t) => e !== vo.key[t])) && (vo = {
			key: n,
			look: function(e, t) {
				let n = P(e), r = N(t);
				if (r === "theme") return function(e, t) {
					let n = getComputedStyle(document.documentElement);
					return function(e, t, n, r) {
						let i = (t, n) => {
							let r = e(t);
							return r && A(r.color, r.alpha * 100, n);
						}, a = t[n ? "dark" : "light"], o = i("primary-background-color", n ? wr : j), s = o ?? k(a.background), c = xr(wr, s) >= xr(j, s) ? "light" : "dark", l = c === "light" ? wr : j, u = t[c], d = (e, t) => e && xr(l, e) >= 4.5 ? e : k(t), f = i("card-background-color", s), p = d(f && xr(l, A(l, da, f)) >= 4.5 ? f : void 0, u.surface), m = d(i("secondary-background-color", p), u.control), h = xr(m, p) < ma ? function(e, t) {
							let n = A(t, pa, e);
							return xr(t, n) >= 4.5 ? n : A(t === j ? wr : j, pa, e);
						}(p, l) : m, g = o ?? k(u.popup), _ = [
							s,
							g,
							p,
							h
						], ee = Cr(k(r.warning), _, Er, l), te = Cr(k(r.caution), _, 3, l), ne = [..._, A(ee, da, p)], re = (e, t) => Cr(i(e, p) ?? k(t), ne, Er, l), ie = re("primary-text-color", u.text), ae = M(i("divider-color", p) ?? k(u.line)), oe = i("primary-color", p) ?? k(u.accent);
						return {
							mode: c,
							values: {
								background: M(s),
								header: M(s),
								popup: M(g),
								surface: M(p),
								"surface-solid": M(p),
								control: M(h),
								track: M(A(ie, fa, p)),
								text: M(ie),
								"text-soft": M(re("secondary-text-color", u["text-soft"])),
								line: ae,
								shadow: `0 0 0 1px ${ae}`,
								"shadow-solid": `0 0 0 1px ${ae}`,
								warning: M(ee),
								caution: M(te),
								"on-warning": M(ti(ee)),
								"tint-white": "0%",
								...ri(oe, _, c)
							}
						};
					}((t) => la(e, t) ? function(e) {
						let t = e.trim();
						return t ? ua(t) ?? function(e) {
							let t = document.createElement("fh-probe");
							if (t.style.color = `color-mix(in srgb, ${e}, ${e})`, !t.style.color) return;
							document.head.append(t);
							let { color: n } = getComputedStyle(t);
							return t.remove(), ua(n);
						}(t) : void 0;
					}(n.getPropertyValue(`--${t}`)) : void 0, _o, t, {
						warning: xa,
						caution: Ca
					});
				}(e, n === "dark");
				let i = r === "focus" ? k(String(t.accent_color ?? "")) : void 0;
				if (!i || M(i) === ya.base) return {
					mode: n,
					values: {}
				};
				let { background: a, surface: o, popup: s, control: c } = co[n];
				return {
					mode: n,
					values: ri(i, [
						a,
						o,
						s,
						c
					].map((e) => k(e)), n)
				};
			}(e, t)
		}), vo.look;
	}(e, t), a = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? _i(t.getHours()) : r < -6 ? "night" : r > yi ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), o = N(t);
	(function(e) {
		if (e === yo) return;
		let { style: t } = document.documentElement;
		for (let n of Object.keys(yo)) n in e || t.removeProperty(`--fh-${n}`);
		for (let [n, r] of Object.entries(e)) t.setProperty(`--fh-${n}`, r);
		yo = e;
	})(i), n.fhMode !== r && (n.fhMode = r), n.fhStyle !== o && (n.fhStyle = o), n.fhTime !== a && (n.fhTime = a);
}
var ya, ba, xa, Sa, Ca, wa, Ta, Ea, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, N, mo, ho, P, go, _o, vo, yo, F = e((() => {
	ni(), si(), gi(), ca(), bi(), _a(), ya = {
		base: "#12707a",
		bright: "#6cc7d0"
	}, ba = {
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
	}, xa = "#be4a32", Sa = [
		"47, 122, 76",
		"178, 84, 26",
		"106, 86, 184",
		"28, 115, 146",
		"168, 66, 92",
		"122, 108, 40",
		"52, 92, 176",
		"140, 72, 140"
	], Ca = "#c27b0a", wa = {
		warning: xa,
		"warning-text": "var(--fh-warning)",
		caution: Ca,
		"on-warning": "#fff"
	}, Ta = {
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
	}, Ea = {
		accent: "var(--fh-text)",
		"accent-text": "var(--fh-text)",
		"on-accent": "var(--fh-surface-solid)",
		fill: "var(--fh-text)",
		"switch-on": "var(--fh-text)",
		"switch-knob": "var(--fh-surface-solid)",
		"icon-on": "var(--fh-text)",
		"shadow-accent": "none"
	}, eo = {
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
		"accent-foreign": ba.media.light
	}, to = { "text-soft": "#535b65" }, no = {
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
		"accent-foreign": ba.media.dark
	}, ro = {
		"surface-rest": "rgba(255, 255, 255, 0.58)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#fff",
		"text-on": "#15181c",
		"text-soft-on": "#5b636d",
		"control-on": "#eef1f4",
		"track-on": "#d5dae0",
		"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
	}, io = {
		"surface-rest": "rgba(26, 29, 34, 0.7)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#2a2f37",
		"text-on": "#f2f4f6",
		"text-soft-on": "#b0b8c2",
		"control-on": "rgba(255, 255, 255, 0.1)",
		"track-on": "rgba(255, 255, 255, 0.2)",
		"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
	}, ao = {
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)",
		"surface-on": "var(--fh-accent-base)",
		"text-on": "#fff",
		"text-soft-on": "rgba(255, 255, 255, 0.86)",
		"control-on": "rgba(255, 255, 255, 0.18)",
		"track-on": "rgba(255, 255, 255, 0.34)",
		"accent-foreign": "var(--fh-accent-text)",
		"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
	}, oo = {
		control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
		"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
		line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)"
	}, so = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", co = {
		shared: {
			...Ta,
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
			...eo,
			...ao
		},
		dark: {
			"accent-text": "var(--fh-accent-bright)",
			background: "#101215",
			header: "#101215",
			...no,
			...ao
		}
	}, lo = {
		lamplight: {
			shared: {
				...Ta,
				...Ea
			},
			light: {
				...eo,
				...to,
				...ro,
				shadow: so
			},
			dark: {
				...no,
				...io,
				shadow: so
			}
		},
		rooms: {
			shared: {
				...Ta,
				...Ea
			},
			light: {
				...eo,
				...to,
				...ro
			},
			dark: {
				...no,
				...io
			}
		},
		sky: {
			shared: {
				...Ta,
				...Ea
			},
			light: {
				...eo,
				...ro,
				...oo,
				surface: "rgba(255, 255, 255, 0.4)",
				"surface-on": "rgba(255, 255, 255, 0.95)",
				"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
			},
			dark: {
				...no,
				...io,
				...oo,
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
		focus: co,
		theme: co
	}, uo = Object.keys(lo), fo = (e) => e === "focus" || e === "theme", po = "lamplight", N = ({ style: e = po }) => e === "air" ? "lamplight" : e, mo = "full-house-tokens", ho = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), P = (e) => e.themes?.darkMode ? "dark" : "light", go = ({ background: e, popup: t, surface: n, control: r, text: i, line: a, ...o }) => ({
		background: e,
		popup: t,
		surface: n,
		control: r,
		text: i,
		"text-soft": o["text-soft"],
		line: a,
		accent: ya.base
	}), _o = {
		light: go(co.light),
		dark: go(co.dark)
	}, yo = {};
}));
// src/core/config.ts
function bo(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? ts, ...i?.add ?? r?.add ?? []]
	};
}
function I(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function xo(e, t, n) {
	if (typeof e == "string") Co.includes(e) || n(t, "config_section_name");
	else {
		if (!I(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(as) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function So(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${w(t, n)}`);
	};
	e.style !== void 0 && !uo.includes(N(e)) && n("style", "config_style"), e.accent_color !== void 0 && !is(e.accent_color) && n("accent_color", "config_color"), e.theme_color !== void 0 && typeof e.theme_color != "boolean" && n("theme_color", "config_flag");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(as) && n("hide", "config_entities"), function(e, t) {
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
					n === "hide" ? r.every((e) => wo.includes(e)) || t("topics.hide", "config_topic") : r.every(as) || t(`topics.${n}`, "config_entities");
				}
			}
			for (let [n, r, i] of cs) {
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
			n.every(as) || t("hints.leave_out", "config_entities");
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
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !rs.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = Object.values(D), i = /* @__PURE__ */ new Set([vr]);
	(e.views ?? []).forEach((e, t) => {
		let a = `views[${t}]`;
		if (!I(e) || typeof e.title != "string" || !e.title.trim()) return n(a, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(a, "config_view_content");
		ns(e.path ?? void 0) || n(`${a}.path`, "config_view_segment");
		let o = es(e, t);
		(o.startsWith(yr("")) || r.includes(o)) && n(`${a}.path`, "config_view_reserved"), i.has(o) && n(`${a}.path`, "config_view_path"), i.add(o);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => xo(e, `${o}[${t}]`, n));
	}
}
var Co, L, R, wo, To, Eo, es, ts, ns, rs, is, as, os, ss, cs, z = e((() => {
	ur(), E(), O(), F(), Co = [
		"controls",
		"members",
		"upkeep",
		"history",
		"device"
	], L = (e) => typeof e == "string" ? e : e.entity, R = (e = []) => new Set(e.map(L)), wo = [
		"today",
		"household",
		"security"
	], To = ["show", "leave_out"], Eo = [...En, "leave_out"], es = (e, t) => e.path ?? `page-${t + 1}`, ts = Co, ns = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e)), rs = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/, is = (e) => rs.test(String(e)) && String(e).split(",").every((e) => Number(e) <= 255), as = (e) => {
		let t = I(e) ? e.entity : e;
		return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
	}, os = ([e, t]) => e.startsWith("person.") && as(e) && typeof t == "string" && as(t), ss = (e, t) => typeof t == "string" && e.includes(t), cs = [
		[
			"presence",
			os,
			"config_presence"
		],
		[
			"fields",
			([e, t]) => ss(En, e) && ss(To, t),
			"config_fields"
		],
		[
			"sources",
			([, e]) => ss(Eo, e),
			"config_sources"
		]
	];
}));
// src/core/card-options.ts
function ls(e, t) {
	let n = e[t];
	ps(n) && Ss(t, "config_required");
}
function us(e, t) {
	for (let [n, r] of Object.entries(t)) {
		let t = e[n];
		if (!ps(t)) {
			if (typeof r == "string") {
				let { isValid: e, reason: i } = xs[r];
				e(t) || Ss(n, i);
			} else gs(t, (e) => r.listOf.includes(e)) || Ss(n, "config_list_of", ` ${r.listOf.join(", ")}`);
		}
	}
}
function ds(e, t, n) {
	let r = e.states[t];
	if (!r) return "–";
	if (!n) return e.formatEntityState?.(r) ?? r.state;
	let i = r.attributes[n];
	return i == null ? "–" : e.formatEntityAttributeValue?.(r, n) ?? String(i);
}
var fs, ps, ms, hs, gs, _s, vs, ys, bs, xs, Ss, Cs = e((() => {
	z(), E(), fs = (e) => Array.isArray(e) ? e.join(", ") : e, ps = (e) => e == null, ms = (e) => typeof e == "string", hs = (e) => ms(e) && as(e), gs = (e, t) => Array.isArray(e) && e.every(t), _s = (e) => {
		if (Array.isArray(e) && !e.every((e) => typeof e == "number")) return !1;
		let t = fs(e);
		return typeof t == "string" && rs.test(t);
	}, vs = (e) => I(e) && ms(e.action), ys = (e) => as(e) && (!I(e) || [e.name, e.icon].every((e) => ps(e) || ms(e))), bs = (e) => as(e) && (!I(e) || (ps(e.icon) || ms(e.icon)) && (ps(e.tap_action) || vs(e.tap_action))), xs = {
		text: {
			isValid: ms,
			reason: "config_text"
		},
		flag: {
			isValid: (e) => typeof e == "boolean",
			reason: "config_flag"
		},
		entity: {
			isValid: hs,
			reason: "config_entity"
		},
		entities: {
			isValid: (e) => gs(e, as),
			reason: "config_entities"
		},
		devices: {
			isValid: (e) => gs(e, ys),
			reason: "config_entities"
		},
		color: {
			isValid: _s,
			reason: "config_color"
		},
		areas: {
			isValid: (e) => gs(e, ms),
			reason: "config_areas"
		},
		action: {
			isValid: vs,
			reason: "config_action"
		},
		buttons: {
			isValid: (e) => gs(e, bs),
			reason: "config_buttons"
		}
	}, Ss = (e, t, n = "") => {
		let r = { language: document.documentElement.lang };
		throw Error(`Full House: ${e} ${w(r, t)}${n}`);
	};
})), 
// src/core/discovery/integrations.ts
ws, Ts, Es, ec = e((() => {
	ws = /* @__PURE__ */ new Set([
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
	]), Ts = {
		browser_mod: "none",
		spook: "none",
		sun: "none",
		backup: "none",
		uptime: "none",
		systemmonitor: "none",
		speedtestdotnet: "technology",
		ookla_speedtest: "technology"
	}, Es = /* @__PURE__ */ new Set(["browser_mod"]);
}));
// src/core/room-groups.ts
function tc(e) {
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
function nc(e, t) {
	let n = t.room_order ?? [], r = (e) => {
		let t = n.indexOf(e);
		return t < 0 ? n.length : t;
	};
	return Object.values(e.areas).sort((t, n) => r(t.area_id) - r(n.area_id) || t.name.localeCompare(n.name, C(e)));
}
function rc(e, t) {
	let n = nc(e, t), r = new Map(n.map(({ area_id: e }, t) => [e, t]));
	return (e) => r.get(e ?? "") ?? n.length;
}
function ic(e) {
	let t = Object.values(e.entities), n = new Set(t.filter((e) => B(e.entity_id) === "media_player").flatMap((e) => e.device_id ?? []));
	return new Set(t.filter(({ entity_id: e, device_id: t }) => B(e) === "light" && t).filter(({ device_id: e }) => n.has(e)).map(({ entity_id: e }) => e));
}
function ac(e, t) {
	let n = Object.values(e.entities).filter(({ platform: e }) => Es.has(e ?? "")), r = R(t?.show), i = (e) => e.device_id ?? e.entity_id, a = new Set(n.filter(({ entity_id: e }) => r.has(e)).map(i));
	return new Set(n.filter((e) => !a.has(i(e))).map(({ entity_id: e }) => e));
}
function oc(e, t) {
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
function sc(e, t) {
	let n = t.filter((t) => e.states[t]);
	return tc({
		lights: oc(e, xc(n, "light")).lights,
		climates: xc(n, "climate"),
		covers: xc(n, "cover"),
		media: xc(n, "media_player"),
		devices: n.filter((e) => hc.includes(B(e)))
	});
}
function cc(e, t) {
	return new Sc(e, t).build();
}
function lc(e, t) {
	return t.batteries.filter((t) => {
		let n = e.states[t]?.state;
		if (n === void 0) return !1;
		if (B(t) === "binary_sensor") return n === "on";
		let r = Number(n);
		return n.trim() !== "" && Number.isFinite(r) && r <= vc;
	});
}
function uc(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(L);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function dc(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
var fc, pc, mc, hc, gc, _c, vc, yc, B, bc, xc, Sc, V = e((() => {
	z(), ec(), E(), F(), fc = [
		"window",
		"door",
		"garage_door",
		"opening"
	], pc = [
		"smoke",
		"gas",
		"moisture",
		"carbon_monoxide"
	], mc = [
		"occupancy",
		"presence",
		"motion"
	], hc = [
		"vacuum",
		"lawn_mower",
		"fan",
		"humidifier",
		"lock",
		"plant",
		"camera"
	], gc = [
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
	], _c = /module|target|_pin|moving|still|zone/, vc = 20, yc = [
		"light",
		"climate",
		"cover",
		"media_player",
		...hc,
		"switch",
		"binary_sensor"
	], B = (e) => e.split(".")[0] ?? "", bc = (e, { area_id: t, name: n }) => e.rooms?.[t]?.name ?? n, xc = (e, t) => e.filter((e) => B(e) === t).sort(), Sc = class {
		constructor(e, t) {
			this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(L)), this.screens = ic(e);
			for (let t of Object.values(e.entities)) {
				if (!t.device_id) continue;
				let e = this.byDevice.get(t.device_id);
				e ? e.push(t) : this.byDevice.set(t.device_id, [t]);
			}
		}
		build() {
			let e = ac(this.hass, this.config.topics), t = Object.values(this.hass.entities).filter((t) => !t.hidden && !this.hiddenIds.has(t.entity_id) && !e.has(t.entity_id) && this.hass.states[t.entity_id]), n = t.filter((e) => !e.entity_category), r = /* @__PURE__ */ new Map();
			for (let e of n) {
				let t = this.areaOf(e);
				if (!t) continue;
				let n = r.get(t);
				n ? n.push(e.entity_id) : r.set(t, [e.entity_id]);
			}
			return {
				rooms: this.rooms(r),
				batteries: this.batteries(t),
				problems: n.map((e) => e.entity_id).filter((e) => B(e) === "binary_sensor").filter((e) => pc.includes(this.classOf(e))),
				weather: this.weather(n)
			};
		}
		rooms(e) {
			return nc(this.hass, this.config).filter((e) => !this.config.rooms?.[e.area_id]?.hide).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
				...e,
				color: String(this.config.rooms?.[e.id]?.color ?? Sa[t % Sa.length] ?? Sa[0])
			}));
		}
		room(e, t) {
			let n = this.hass.areas[e], r = (e) => xc(t, e), i = this.config.rooms?.[e], { lights: a, members: o } = oc(this.hass, r("light").filter((e) => !this.screens.has(e))), s = {
				id: e,
				name: bc(this.config, n),
				icon: i?.icon ?? n.icon ?? "mdi:home-outline",
				lights: a,
				lightMembers: o,
				climates: r("climate"),
				covers: r("cover"),
				media: r("media_player"),
				devices: this.devices(t),
				presence: this.presence(r("binary_sensor")),
				openings: r("binary_sensor").filter((e) => fc.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
			let t = e.filter((e) => hc.includes(B(e))), n = new Set(t.filter((e) => B(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => B(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => mc.includes(this.classOf(e))));
			return [...t.filter((e) => !n.has(e)), ...r];
		}
		presence(e) {
			let t = /* @__PURE__ */ new Map(), n = (e) => (_c.test(e) ? 100 : 0) + mc.indexOf(this.classOf(e));
			for (let r of e) {
				if (!mc.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
			return this.siblings(e).some((e) => gc.includes(B(e)) && !t.includes(B(e)) && !this.hass.entities[e]?.entity_category);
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
function Cc(e) {
	return !e || e.state === "unavailable";
}
function H(e, t) {
	let n = e.states[t]?.state.trim();
	return n && n !== "unavailable" && n !== "unknown" ? n : void 0;
}
function wc(e, t) {
	let n = Number(t && H(e, t) || NaN);
	return Number.isFinite(n) ? n : void 0;
}
function Tc(e) {
	if (!e || ll.has(U(e.entity_id))) return !1;
	if (U(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !cl.has(e.state);
	}
	return !cl.has(e.state);
}
function Ec(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? pl[t] : void 0) ?? fl[U(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = U(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = ["binary_sensor", "cover"].includes(t) && Tc(e) ? hl(e?.attributes.device_class) : void 0;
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
function el(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function tl(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function nl(e, t) {
	if (!t || Cc(t)) return w(e, "unavailable");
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
		let e = el(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (U(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${rl(e, r)}` : n;
	}
	if (U(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function rl(e, t) {
	return `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function il(e, t) {
	return new Intl.DateTimeFormat(C(e), {
		timeStyle: "short",
		hourCycle: {
			12: "h12",
			24: "h23"
		}[e.locale?.time_format],
		timeZone: e.config?.time_zone
	}).format(t);
}
function al(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = U(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
var ol, sl, U, cl, ll, ul, dl, fl, pl, ml, hl, gl, W = e((() => {
	E(), ol = 6e4, sl = {
		ms: 1,
		s: 1e3,
		min: ol,
		h: 60 * ol,
		d: 1440 * ol,
		w: 10080 * ol
	}, U = (e) => e.split(".")[0] ?? "", cl = /* @__PURE__ */ new Set([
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
	]), ll = /* @__PURE__ */ new Set([
		"scene",
		"button",
		"input_button"
	]), ul = /* @__PURE__ */ new Set([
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
	]), dl = (e) => !ul.has(U(e)), fl = {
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
	}, pl = {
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
	}, ml = {
		window: "mdi:window-open-variant",
		door: "mdi:door-open",
		opening: "mdi:door-open",
		garage_door: "mdi:garage-open",
		garage: "mdi:garage-open",
		gate: "mdi:gate-open"
	}, hl = (e) => typeof e == "string" ? ml[e] : void 0, gl = (e, t) => `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 0 }).format(t)} %`;
}));
// src/core/preset.ts
function _l(e, t, n) {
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
function vl(e, t, n = !1) {
	let r = wc(e, t);
	if (r === void 0) return;
	if (!Sl(e, t)) return {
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
		isDue: i <= (typeof a == "number" && a >= 0 ? a : xl)
	};
}
function yl(e, { parts: t }) {
	return t.map((t) => function(e, t) {
		let n = Cl(t).flatMap(({ sensor: n, isUsed: r }) => {
			let i = vl(e, n, r);
			return i ? [{
				...i,
				sensor: t.sensor,
				source: n,
				reset: t.reset
			}] : [];
		});
		return n.find(({ isDue: e }) => e) ?? n[0];
	}(e, t)).filter((e) => e !== void 0).sort((t, n) => Number(n.isDue) - Number(t.isDue) || Number(n.isPercent) - Number(t.isPercent) || bl(e, t) - bl(e, n));
}
function bl(e, { source: t, value: n, isPercent: r }) {
	if (r) return n;
	let i = String(e.states[t]?.attributes.unit_of_measurement);
	return n * (sl[i] ?? sl.h);
}
var xl, Sl, Cl, wl, Tl, El = e((() => {
	z(), W(), xl = 10, Sl = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", Cl = ({ also: e = [], ...t }) => [t, ...e], wl = (e) => e && e.parts.length > 0 && e.readings.length > 0 ? e.readings : void 0, Tl = ({ parts: e }) => e.flatMap(Cl).flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]);
}));
// src/core/air-purifier-preset.ts
function eu(e, t, n = []) {
	let r = e.entities[t];
	if (U(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = _l(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${ru}${r}` : void 0;
	}(e, t, r) : void 0), o = tu.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: iu.flatMap((e) => a("sensor", e))
	};
}
var tu, nu, ru, iu, au = e((() => {
	El(), W(), tu = [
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
	], nu = (e) => tu.find(({ sensor: t }) => t === e)?.resets, ru = "class:", iu = [
		["aqi", `${ru}pm25`],
		[`${ru}pm10`],
		[`${ru}temperature`],
		[`${ru}humidity`],
		[`${ru}carbon_dioxide`]
	];
}));
function G(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function ou(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function su(e, t) {
	let n = e.entities[t]?.device_id, r = n ? e.devices[n] : void 0;
	return r?.name_by_user || r?.name || G(e.states[t], t);
}
function cu(e, t) {
	return e.entities[t]?.name || G(e.states[t], t);
}
function lu(e, t, n = []) {
	if (U(t) !== "vacuum") return;
	let r = (
	// src/core/vacuum-preset.ts
	function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	})(e, t), { keys: i, all: a, best: o } = _l(e, n, (e) => Tu(e, r) && !function(e, t) {
		if (U(e.entity_id) !== "select") return !1;
		let n = wu(e.entity_id), r = `${wu(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${xu}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: Su(e) ?? []
	})), c = {
		settings: a("select", pu),
		actions: mu.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", hu), ...a("sensor", _u)],
		readings: yu.flatMap((e) => o("sensor", e)),
		parts: [...bu, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
function uu(e, t) {
	let n = e.states[t]?.state ?? "";
	return U(t) === "binary_sensor" ? n === "on" : !vu.includes(n);
}
function du(e, t) {
	let n = cu(e, t);
	if (U(t) === "binary_sensor") return n;
	let r = e.states[t], i = r?.attributes.description;
	return `${n}: ${typeof i == "string" ? i : nl(e, r)}`;
}
function fu(e, t) {
	let { error: n } = t.attributes, r = nl(e, t);
	return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
}
var pu, mu, hu, gu, _u, vu, yu, bu, xu, Su, Cu, wu, Tu, Eu, ed, td = e((() => {
	El(), W(), pu = [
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
	], mu = [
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
	], hu = [
		"water_shortage",
		"is_water_shortage",
		"no_water",
		"clean_box_empty",
		"dirty_box_full",
		"clean_fluid_empty",
		"bin_full"
	], gu = ["error", "vacuum_error"], _u = [
		...gu,
		"dock_error",
		"low_water_warning",
		"dirty_water_tank_status",
		"dust_bag_status",
		"detergent_status"
	], vu = [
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
	], yu = [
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
	], bu = [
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
	], xu = "lifespan_", Su = (e) => e.startsWith(xu) ? [`reset_${e}`] : bu.find(({ sensors: t }) => t.includes(e))?.resets, Cu = (e) => bu.find(({ sensors: t }) => t.includes(e))?.sensors[0] ?? e, wu = (e) => e.slice(e.indexOf(".") + 1), Tu = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), Eu = (e, t) => gu.includes(e.entities[t]?.translation_key ?? ""), ed = ({ settings: e, actions: t, alerts: n }) => [
		...e,
		...t.map(({ entity: e }) => e),
		...n
	];
}));
// src/core/discovery/appliance-preset.ts
function nd({ facts: e }) {
	let t = (t, n) => e.find((e) => e.platform === "ha_washdata" && e.domain === t && e.key === n)?.id;
	return {
		unload: t("button", "mark_unloaded"),
		maintenance: t("binary_sensor", "maintenance_due")
	};
}
// src/core/discovery/abilities.ts
function rd(e, t = {}) {
	let n = R(t.leave_out), r = {
		leftOut: n,
		shown: new Set([...R(t.show)].filter((e) => !n.has(e))),
		used: R(t.used)
	}, i = [], a = [];
	for (let t of e.things) {
		let e = od(t, r), n = e.found.length > 0;
		for (let o of [
			e,
			id(t),
			...n ? [] : [sd(t, r)],
			cd(t, r)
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
function id({ facts: e }) {
	let t = e.filter(({ category: e }) => !e), n = t.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && pc.includes(t));
	return {
		found: [...fd.map(({ ability: e, domains: n }) => ({
			ability: e,
			entities: yd(t.filter(({ domain: e }) => n.includes(e)))
		})), {
			ability: "danger",
			entities: yd(n)
		}].filter(({ entities: e }) => e.length > 0),
		doubts: []
	};
}
function ad({ domain: e, deviceClass: t, options: n }) {
	if (e !== "sensor" || t !== "enum") return !1;
	let r = new Set(n.map(bn));
	return r.has("running") && (r.has("finished") || r.has("paused") || r.has("waiting"));
}
function od(e, { leftOut: t, shown: n }) {
	let { facts: r } = e;
	if (r.some(({ domain: e }) => ud.includes(e))) return vd();
	let i = function(e) {
		let t = e.filter(ad), n = t.filter(({ key: e }) => !_d.test(e)), r = n.length > 0 ? n : t, i = Math.max(...r.map(Sd));
		return bd(r.filter((e) => Sd(e) === i));
	}(r);
	if (!i) return vd();
	let a = r.filter((e) => e.domain === "sensor" && e !== i && !ld(e)), o = r.filter(({ domain: e }) => e === "button"), s = (e, t) => bd(e.filter(t))?.id, c = a.filter(({ key: e }) => (
	// src/core/discovery/words.ts
	function(e) {
		if (!xn(e, [hn])) return xn(e, mn.remaining) ? "remaining" : xn(e, mn.end) ? "end" : void 0;
	})(e) && !Sn(e)), l = s(c, wd), u = s(c, ({ deviceClass: e }) => e === "timestamp"), d = s(a.filter(({ unit: e }) => e === "%"), xd("progress")), f = !l && !u && !d;
	if (f && !n.has(i.id) && !t.has(i.id) && Cd(r, i)) return vd();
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
		program: s(r.filter((e) => e !== i && ["sensor", "select"].includes(e.domain)), ({ key: e }) => gd.test(e)),
		phase: s(a, ({ key: e, deviceClass: t, unit: n }) => _d.test(e) && n === "" && ["", "enum"].includes(t)),
		pause: s(o, xd("pause")),
		resume: s(o, xd("resume")),
		...nd(e)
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
function sd({ facts: e }, { shown: t }) {
	let n = e.filter(({ category: e }) => !e);
	if (n.some(({ domain: e }) => gc.includes(e) && !pd.includes(e))) return vd();
	let r = n.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && fc.includes(t)), i = n.filter((e) => e.domain === "lock" && !Td(e) || e.domain === "cover" && md.includes(e.deviceClass)), a = (e) => ({
		found: [{
			ability: "opens",
			entities: yd(e)
		}],
		doubts: []
	});
	if (i.length > 0) return a([...i, ...r]);
	if (r.length === 0 || n.some(({ domain: e }) => e !== "lock" && gc.includes(e))) return vd();
	if (n.every(Ed)) return a(r);
	let o = r.filter(({ id: e }) => t.has(e));
	return {
		found: o.length > 0 ? [{
			ability: "opens",
			entities: yd(o),
			asked: "part_of_building"
		}] : [],
		doubts: r.filter(({ id: e }) => !t.has(e)).map(({ id: e }) => ({
			entity: e,
			question: "part_of_building"
		}))
	};
}
function cd({ facts: e }, { shown: t, used: n }) {
	let r = [], i = [];
	for (let a of e) {
		let o = ld(a);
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
function ld(e) {
	if (!ef(e)) return;
	let t = Su(e.key) ?? nu(e.key), n = t ? "left" : function(e, t) {
		let n = t === "%";
		if ((n || vn.includes(t)) && Sn(e) && !xn(e, gn.care)) return xn(e, gn.left) ? "left" : xn(e, gn.used) ? "used" : n && xn(e, gn.leftInPercent) ? "left" : "unclear";
	}(e.key, e.unit);
	return n && {
		meaning: n,
		resets: t
	};
}
var ud, dd, fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td, Ed, ef, tf = e((() => {
	au(), z(), V(), td(), wn(), ud = ["vacuum", "lawn_mower"], dd = ["data_size", "data_rate"], fd = [
		{
			ability: "cleans",
			domains: ud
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
	], pd = [
		"lock",
		"cover",
		"light",
		"camera",
		"media_player"
	], md = [
		"garage",
		"gate",
		"door",
		"window"
	], hd = [
		...fc,
		...pc,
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
	], gd = /(^|_)program(_id|_name)?$/, _d = /(^|_)(phase|stage|job_state)(_|$)/, vd = () => ({
		found: [],
		doubts: []
	}), yd = (e) => e.map(({ id: e }) => e), bd = (e) => e.reduce((e, t) => e && e.key.length <= t.key.length ? e : t, void 0), xd = (e) => ({ key: t }) => t.split("_").includes(e), Sd = ({ options: e }) => e.filter((e) => bn(e)).length, Cd = (e, t) => e.some(({ domain: e, deviceClass: n, platform: r }) => e === "sensor" && dd.includes(n) && r === t.platform), wd = ({ deviceClass: e, unit: t }) => e === "duration" || e === "" && vn.includes(t), Td = xd("child"), Ed = ({ domain: e, deviceClass: t }) => (e === "sensor" || e === "binary_sensor") && hd.includes(t), ef = ({ domain: e, deviceClass: t, unit: n }) => e === "sensor" && (t === "" || t === "duration") && (n === "%" || vn.includes(n));
}));
function nf({ readings: e, everyday: t, faults: n }, r) {
	let i = new Set([...r].filter(([e]) => e !== "energy").flatMap(([, e]) => e.flatMap((e) => e.readings)).map(({ thing: e }) => e)), a = new Set(Tf("energy", e).map(({ thing: e }) => e));
	return [...t].filter(([e, t]) => !i.has(e) && tp(t, a.has(e))).map(([e, t]) => df(e.id, t, uf(t, n))).sort((e, t) => t.values.length - e.values.length);
}
function rf({ inventory: e, found: t, doubts: n, topics: r }) {
	let i = /* @__PURE__ */ new Set([...t.filter(({ ability: e }) => pf.includes(e)).map(({ thing: e }) => e), ...n.map(({ thing: e }) => e)]), a = new Map(Object.entries(r?.sources ?? {})), o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
	for (let t of e.things) {
		let e = i.has(t);
		for (let n of t.facts) {
			n.domain === "weather" && u.add(Sf(n, t)), n.domain === "switch" && !n.category && d.add(t), mf.includes(n.domain) && f.add(t);
			let r = [t.id, n.platform].find((e) => a.has(e)), i = r !== void 0;
			if (i && af(s, r, a.get(r), n, t), Cf(n.platform) === "none") continue;
			let p = Tn(n);
			if (!i && !e && !t.isService && ep(n) && ff(c, t, {
				fact: n,
				thing: t,
				field: p?.field,
				meaning: n.deviceClass
			}), !p) continue;
			let { field: m, name: h } = p;
			e && m !== "energy" || (m !== "media" || t.isService) && (h === "fault" && ff(l, t, n), o.push({
				fact: n,
				thing: t,
				field: m,
				meaning: h,
				isDecided: i
			}));
		}
	}
	return {
		readings: o,
		chosen: [...s.values()].filter((e) => e.readings.length > 0),
		everyday: c,
		faults: l,
		weather: u,
		switching: d,
		changingAir: f
	};
}
function af(e, t, n, r, i) {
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
		field: o?.field,
		meaning: n === "leave_out" ? o?.name ?? (ep(r) ? r.deviceClass : bf) : o?.field === n ? o.name : bf
	});
}
function of(e) {
	let t = Cf(e);
	return t === "none" ? void 0 : t;
}
function sf(e, t) {
	let n;
	for (let r of _f) {
		if (!cf(r, e, t)) continue;
		let i = Ef(Tf(r, e.readings)).size;
		(!n || i > n.count) && (n = {
			name: r,
			count: i
		});
	}
	return n?.name;
}
function cf(e, { known: t, readings: n }, r) {
	if (t) return t === e && n.length > 0;
	let i = Tf(e, n);
	return i.length > 0 && wf[e](i, n, r);
}
function lf(e) {
	return e.some(({ meaning: e }) => e === "steps");
}
function uf(e, t) {
	let n = new Set(e.map(({ fact: e, thing: t }) => Sf(e, t)));
	return np(e).flatMap((e) => (t.get(e) ?? []).filter((t) => n.has(Sf(t, e))).map(({ id: e }) => e));
}
function df(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { meaning: e, fact: n } of t) ff(r, e, n.id);
	return {
		id: e,
		platform: t[0].fact.platform,
		things: np(t),
		values: [...r].map(([e, t]) => ({
			meaning: e,
			entities: t
		})),
		faults: n,
		isByHand: !1,
		isPrivate: ip(t)
	};
}
function ff(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
var pf, mf, hf, gf, _f, vf, yf, bf, xf, Sf, Cf, wf, Tf, Ef, ep, tp, np, rp, ip, ap = e((() => {
	ec(), ur(), pf = [
		"program",
		"cleans",
		"wears",
		"opens",
		"guards",
		"danger",
		"care"
	], mf = [
		"fan",
		"humidifier",
		"climate"
	], hf = [
		"volume_storage",
		"volume",
		"volume_flow_rate",
		"ph",
		"precipitation"
	], gf = ["activity", "health"], _f = En.filter((e) => !gf.includes(e)), vf = ["activity", "technology"], yf = (e) => vf.includes(e), bf = "other", xf = ({ values: e, faults: t }) => [...e.flatMap(({ entities: e }) => e), ...t], Sf = ({ platform: e }, t) => ws.has(e) ? t.id : e, Cf = (e) => Object.hasOwn(Ts, e) ? Ts[e] : void 0, wf = {
		activity: lf,
		health: (e, t) => Ef(e).size >= 2 || lf(t),
		technology: (e) => {
			let t = Ef(e);
			return t.size >= 2 && [
				"storage",
				"traffic",
				"load"
			].some((e) => t.has(e));
		},
		development: (e) => new Set(e.map(({ fact: e }) => e.key)).size >= 3,
		energy: (e, t, { measuresEnergy: n }) => n,
		media: () => !0,
		environment: (e, t, { realAreas: n, weather: r, changingAir: i }) => e.every(({ fact: e, thing: t }) => !r.has(Sf(e, t)) && !i.has(t) && !(e.areaId && n.has(e.areaId)))
	}, Tf = (e, t) => t.filter(({ field: t }) => t === e), Ef = (e) => new Set(e.map(({ meaning: e }) => e)), ep = (e) => e.domain === "sensor" && !e.category && (lr(e) || e.deviceClass === "pressure"), tp = (e, t) => t ? e.some(({ fact: e }) => hf.includes(e.deviceClass)) : e.length > 1 || e.some(({ fact: e }) => lr(e)), np = (e) => [...new Set(e.map(({ thing: e }) => e))], rp = ({ id: e, choice: t, readings: n, faults: r }) => ({
		...df(e, n, r),
		isByHand: !0,
		isPrivate: t === "health" || ip(n)
	}), ip = (e) => e.some(({ field: e }) => e === "health");
}));
// src/core/discovery/inventory.ts
function op(e, t = []) {
	let n = R(t), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = 0, c = (t, c) => {
		if (!e.states[t]) return;
		let l = c?.device_id ? e.devices[c.device_id] : void 0, u = function(e, t, n, r, i) {
			let { device_class: a, unit_of_measurement: o, options: s, supported_features: c } = e.states[t].attributes;
			return {
				id: t,
				domain: U(t),
				deviceClass: sp(a),
				unit: sp(o),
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
var sp, cp = e((() => {
	z(), W(), sp = (e) => typeof e == "string" ? e : "";
}));
// src/core/discovery/layout.ts
function lp(e) {
	return vp.includes(e) ? "today" : hp.includes(e) ? "household" : "security";
}
function up(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { thing: n, points: r } of e) t.set(n, Math.max(r, t.get(n) ?? r));
	return [...t.values()].sort((e, t) => t - e).slice(0, bp).reduce((e, t) => e + t, 0);
}
function dp({ facts: e }, t) {
	let n = em(t);
	return e.some(({ id: e }) => n.has(e));
}
function fp({ things: e }, t) {
	let n = R(t.leave_out);
	return e.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "person" && !n.has(e)).map(({ id: e }) => e);
}
function pp({ things: e }, t, n, r) {
	let i = em(t), a = e.flatMap(mp).filter(({ id: e }) => !n.has(e)), o = ({ areaId: e }) => !!(e && r?.[e]?.hide);
	return {
		entities: a.filter((e) => !i.has(e.id) && !o(e)).map(({ id: e }) => e),
		isMost: a.filter(({ areaId: e }) => !e).length > a.length / 2
	};
}
function mp({ facts: e, isService: t }) {
	return t ? [] : e.filter(({ domain: e, category: t }) => !t && Sp.includes(e));
}
var hp, gp, _p, vp, yp, bp, xp, Sp, Cp, wp, Tp, Ep, em, tm, nm = e((() => {
	z(), hp = [
		"program",
		"cleans",
		"wears",
		"care"
	], gp = [
		"opens",
		"guards",
		"danger"
	], _p = ["guards", "danger"], vp = ["events", "tasks"], yp = 2, bp = 5, xp = "shopping_list", Sp = [
		"light",
		"climate",
		"cover",
		"media_player",
		"fan",
		"lock",
		"vacuum"
	], Cp = (e, t, n, r) => t.hide?.includes(n) ? [] : e.filter(({ isShown: e, ability: t }) => e && r.includes(t)), wp = (e, t = {}) => ({
		household: Cp(e, t, "household", hp),
		security: Cp(e, t, "security", gp)
	}), Tp = (e) => [...new Set(e.map(({ thing: e }) => e))], Ep = (e) => Tp(e).length >= yp || e.some(({ ability: e }) => _p.includes(e)), em = ({ rooms: e }) => new Set(e.flatMap(tm)), tm = (e) => [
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
function rm(e, { facts: t }) {
	let n = t.filter(um).map(({ id: t }) => e.states[t]?.attributes ?? {}), r = n.filter(({ source_type: e }) => !pm.includes(String(e))), i = n.map(({ mac: e }) => e).filter((e) => typeof e == "string");
	return r.length > 1 || new Set(i).size > 1;
}
function im(e, { things: t, withHidden: n }, r = {}) {
	let i = R(r.leave_out), a = t.flatMap(({ facts: e }) => e), o = new Map([...t, ...n].map((e) => [e.id, e])), s = [...o.values()].flatMap(({ facts: e }) => e), c = s.filter(lm), l = c.length === 1, u = (t) => cm(e.states[t]?.attributes.device_trackers), d = new Set(c.flatMap(({ id: e }) => u(e))), f = (t) => cm(e.states[t]?.attributes.entity_id), p = (e, t = [e]) => f(e).filter((e) => !t.includes(e)).flatMap((e) => [e, ...p(e, [...t, e])]), m = a.filter((e) => fm(e) && !i.has(e.id)).map(({ id: e }) => ({
		id: e,
		members: [...new Set(p(e))]
	})).filter(({ members: e }) => e.length > 0), h = a.filter(({ id: e, domain: t, deviceClass: n, platform: r, areaId: i }) => t === "binary_sensor" && n === "presence" && sm.includes(r) && i === void 0 && f(e).length === 0).map(({ id: e }) => e), g = (t) => {
		let n = u(t), r = n.map((t) => o.get(e.entities[t]?.device_id ?? t)).filter((t) => t !== void 0 && !rm(e, t)).flatMap((e) => e.facts).filter((e) => (um(e) || dm(e)) && !d.has(e.id));
		return /* @__PURE__ */ new Set([
			t,
			...n,
			...r.map((e) => e.id)
		]);
	}, _ = a.filter(lm).map(({ id: e }) => {
		let t = g(e), n = (e) => t.has(e) || f(e).length > 0, o = m.filter(({ members: e }) => e.every(n) && e.some((e) => t.has(e))), s = l ? h.filter((e) => !i.has(e)) : [], c = [...o, ...s.map((e) => ({
			id: e,
			members: []
		}))], u = r.presence?.[e];
		return {
			id: e,
			helpers: c,
			trackers: a.filter((e) => um(e) && t.has(e.id) && !i.has(e.id)).map((e) => e.id).filter((e) => !c.some((t) => t.id === e)),
			...u !== void 0 && { chosen: u }
		};
	}), ee = new Set(_.map(({ chosen: e }) => e)), te = _.length > 0 ? h.filter((e) => !ee.has(e)) : [];
	return {
		persons: _,
		asked: l ? [] : te.filter((e) => !i.has(e)),
		dismissed: te.filter((e) => i.has(e)),
		combined: new Set(s.filter(({ domain: e }) => am.includes(e)).flatMap(({ id: e }) => f(e)))
	};
}
var am, om, sm, cm, lm, um, dm, fm, pm, mm, hm = e((() => {
	z(), am = [
		"group",
		"binary_sensor",
		"device_tracker"
	], om = [
		"presence",
		"occupancy",
		"connectivity"
	], sm = ["template", "bayesian"], cm = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string") : [], lm = ({ domain: e }) => e === "person", um = ({ domain: e }) => e === "device_tracker", dm = ({ domain: e, deviceClass: t }) => e === "binary_sensor" && om.includes(t), fm = (e) => am.includes(e.domain) && (e.domain !== "binary_sensor" || e.deviceClass === "" || dm(e)), pm = [
		"gps",
		"bluetooth",
		"bluetooth_le"
	], mm = ({ id: e, helpers: t, trackers: n }) => [
		...t.map((e) => e.id),
		e,
		...n
	];
}));
// src/core/features.ts
function K(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
function gm(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function _m(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * gm(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
var vm, ym, q, bm, xm, Sm, Cm, wm, Tm = e((() => {
	vm = {
		TARGET: 1,
		RANGE: 2,
		FAN: 8,
		PRESET: 16,
		SWING: 32,
		TURN_OFF: 128,
		TURN_ON: 256
	}, ym = {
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
	}, bm = {
		PAUSE: 4,
		STOP: 8,
		RETURN: 16,
		SPEED: 32,
		LOCATE: 512,
		START: 8192,
		CLEAN_AREA: 16384
	}, xm = { UPDATE: 4 }, Sm = {
		SPEED: 1,
		PRESET: 8,
		TURN_OFF: 16,
		TURN_ON: 32
	}, Cm = {
		light: void 0,
		switch: void 0,
		input_boolean: void 0,
		humidifier: void 0,
		fan: Sm,
		climate: vm,
		media_player: q
	}, wm = (e) => ![
		"off",
		"standby",
		"unknown",
		"unavailable"
	].includes(e.state);
}));
// src/core/discovery/rating.ts
function Em(e, t, n = {}) {
	let r = R(n.show), i = function(e, t) {
		let n = new Set(e.filter(({ ability: e, entities: n }) => ah.includes(e) && n.some((e) => t.has(e))).map(({ thing: e }) => e));
		return e.flatMap((e) => (e.ability === "wears" || ah.includes(e.ability)) && n.has(e.thing) ? [{
			entry: e,
			isLeftOut: !0
		}] : [!1, !0].map((n) => ({
			entry: uh(e, (e) => t.has(e) === n),
			isLeftOut: n
		})).filter(({ entry: { entities: e } }) => e.length > 0));
	}(e.filter(({ ability: e }) => e !== "person").flatMap(lh), R(n.leave_out)).map(({ entry: e, isLeftOut: n }) => {
		let r = th(e, t), i = eh(e, r);
		return {
			entry: e,
			isLeftOut: n,
			reasons: r,
			points: i,
			isEnough: !n && (e.ability === "danger" || i >= 2)
		};
	}), a = function(e) {
		let t = /* @__PURE__ */ new Map(), n = e.filter(({ ability: e }) => ih.includes(e)).map((e) => ({
			entry: e,
			fact: dh(e)[0]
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
function eh({ ability: e }, t) {
	let n = rh.use[e];
	return n === void 0 ? 0 : t.reduce((e, t) => e + rh.reasons[t], n);
}
function th(e, { realAreas: t }) {
	let { ability: n, thing: r } = e, i = dh(e), a = {
		can_act: nh(e, i),
		in_room: i.some(({ areaId: e }) => e !== void 0 && t.has(e)),
		service: r.isService,
		mirror: n === "tasks" && !i.some(fh),
		only_counts: n === "events" && i.some(({ platform: e }) => oh.includes(e)),
		device_schedule: n === "events" && !r.isService && r.facts.some(({ domain: e, category: t }) => !t && sh.includes(e))
	};
	return Object.keys(a).filter((e) => a[e]);
}
function nh({ ability: e, program: t, parts: n }, r) {
	switch (e) {
		case "program": return !!(t?.pause ?? t?.resume ?? t?.unload);
		case "cleans": return r.some(({ domain: e, features: t }) => e === "vacuum" && (t & (bm.START | bm.PAUSE)) !== 0);
		case "wears": return !!n?.some(({ reset: e }) => e);
		case "opens": return r.some(({ domain: e }) => e === "lock" || e === "cover");
		case "tasks": return r.some(fh);
		default: return !1;
	}
}
var rh, ih, ah, oh, sh, ch, lh, uh, dh, fh, ph = e((() => {
	z(), Tm(), V(), rh = {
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
	}, ih = ["events", "tasks"], ah = ["program", "cleans"], oh = ["workday"], sh = [
		...gc,
		"switch",
		"valve"
	], ch = 3, lh = (e) => ih.includes(e.ability) ? e.entities.map((t) => ({
		...e,
		entities: [t]
	})) : [e], uh = (e, t) => ({
		...e,
		entities: e.entities.filter(t),
		...e.parts && { parts: e.parts.filter(({ sensor: e }) => t(e)) }
	}), dh = ({ thing: e, entities: t }) => e.facts.filter(({ id: e }) => t.includes(e)), fh = ({ features: e }) => (e & ch) === ch;
}));
// src/core/discovery/discovery.ts
function mh(e, t, n) {
	let r = yh.get(n);
	if (r) return r;
	let i = function(e, t, n) {
		let { topics: r } = t, i = ac(e, r), a = op(e, [...t.hide ?? [], ...i]), { found: o, doubts: s } = rd(a, r), c = R(r?.leave_out), l = s.filter(({ entity: e }) => c.has(e)).map(({ thing: e, entity: t, question: n }) => ({
			ability: vh[n],
			thing: e,
			entities: [t],
			asked: n
		})), u = R(r?.switchable), d = [...Em(o, a, r), ...Em(l, a, r)], f = function(e, t, n) {
			let { things: r, withHidden: i } = e, a = [...t, ...rd({
				...e,
				things: i
			}, n).found].filter(({ program: e }) => e).map((e) => ({
				id: e.thing.id,
				areas: [e.thing.areaId, Sh(e) ?? e.thing.areaId]
			}));
			if (a.length === 0) return [];
			let o = new Set(a.map(({ id: e }) => e)), s = new Set(a.flatMap((e) => e.areas)), c = new Map(r.map((e) => [e.id, e])), l = new Map(i.map((e) => [e.id, e]));
			return [...r.map((e) => l.get(e.id) ?? e), ...i.filter(({ id: e }) => !c.has(e))].flatMap(({ id: e, facts: t }) => {
				if (!t.some(Eh)) return [];
				let n = o.has(e);
				return !n && c.get(e)?.facts.some(Th) ? [] : t.filter(({ domain: e, category: t }) => e === "switch" && !t).filter(({ areaId: e }) => n || e === void 0 || s.has(void 0) || s.has(e)).map((e) => e.id);
			});
		}(a, d, r), p = f.filter((e) => !u.has(e)), m = new Set(a.things.flatMap(({ facts: e }) => e.map(({ id: e }) => e))), h = [...f, ..._h(e, a, p)].filter((e) => m.has(e)), g = im(e, a, r), { household: _, security: ee } = wp(d), te = /* @__PURE__ */ new Set([
			...em(n),
			...[..._, ...ee].flatMap(({ entities: e }) => e),
			...n.weather ? [n.weather] : []
		]), ne = (
		// src/core/discovery/fields.ts
		function(e) {
			let { inventory: t, shown: n, topics: r } = e, i = rf(e), { readings: a, chosen: o, faults: s, weather: c, switching: l, changingAir: u } = i, d = (e) => ({
				realAreas: t.realAreas,
				weather: c,
				changingAir: u,
				measuresEnergy: function(e, t) {
					let n = Tf("energy", e);
					return n.some(({ meaning: e, thing: n }) => e === "grid" && !t.has(n)) || new Set(n.map(({ thing: e }) => e).filter(({ isDevice: e }) => e)).size >= 3;
				}(e, l)
			}), f = ({ fact: e }) => !n.has(e.id), p = function(e, t) {
				let n = /* @__PURE__ */ new Map(), { personal: r, shared: i } = function(e) {
					let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
					for (let r of e) {
						let { fact: e, thing: i } = r, a = of(e.platform), o = gf.includes(a ?? r.field), s = o ? i.id : Sf(e, i), c = o && !a ? t : n, l = c.get(s);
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
				for (let e of r) for (let r of gf) cf(r, e, t) && ff(n, r, {
					group: e,
					readings: Tf(r, e.readings)
				});
				for (let e of i) {
					let r = e.known ?? sf(e, t);
					r && ff(n, r, {
						group: e,
						readings: e.known ? e.readings : Tf(r, e.readings)
					});
				}
				return n;
			}(a.filter(({ isDecided: e }) => !e), d(a));
			for (let e of o) e.choice !== "leave_out" && ff(p, e.choice, {
				group: {
					id: e.id,
					known: e.choice,
					readings: e.readings
				},
				readings: e.readings,
				chosen: e
			});
			let m = d(a.filter(f)), h = En.filter((e) => p.has(e)).map((e) => {
				let t = p.get(e), n = t.filter((e) => e.chosen), i = r?.fields?.[e] === "leave_out" && n.length > 0 ? n : t, a = i.map((e) => e.chosen ? rp(e.chosen) : df(e.group.id, e.readings, uf(e.readings, s))), o = function(e, t, n) {
					return t === "leave_out" && !n ? "left_out" : t ? "accepted" : yf(e) ? "clear" : n ? "accepted" : "open";
				}(e, r?.fields?.[e], n.length > 0);
				return {
					name: e,
					status: o,
					isPrivate: e === "health",
					isNew: i.some(({ group: t }) => cf(e, {
						...t,
						readings: t.readings.filter(f)
					}, m)),
					hasEnough: o !== "clear" && o !== "accepted" ? !1 : new Set(a.flatMap(({ values: e }) => e.map(({ meaning: e }) => e))).size >= 2 || a.some(({ things: e }) => e.length > 1),
					sources: a
				};
			}), g = o.filter(({ choice: e }) => e === "leave_out").map(rp), _ = new Set([...Tf("health", a), ...o.flatMap((e) => e.choice === "health" ? e.readings : Tf("health", e.readings))].map(({ thing: e }) => e));
			return {
				fields: h,
				candidates: nf(i, p),
				leftOut: g,
				privateThings: _
			};
		})({
			inventory: a,
			found: o,
			doubts: s,
			shown: te,
			topics: r
		});
		return {
			layout: function(e, t) {
				let { inventory: n, home: r, screens: i, topics: a = {}, rooms: o } = t, { household: s, security: c } = wp(e, a), l = function(e, t, n) {
					let r = Ep(e), i = Ep(t);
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
						return up(e) > up(t) ? n.reverse() : n;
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
					let a = Tp([...e, ...t]);
					return a.length === 0 || a.length === 1 && dp(a[0], n) ? [] : [{
						topic: "home",
						household: e,
						security: t
					}];
				}(s, c, r), u = (t) => Cp(e, a, "today", [t]);
				return {
					today: function(e, t, n) {
						let r = R(n.show);
						if (e.length === 0 && !t.some(({ thing: e, entities: t }) => e.facts.some(({ id: e, platform: n }) => t.includes(e) && (n !== xp || r.has(e))))) return;
						let i = (e) => e.flatMap(({ entities: e }) => e);
						return {
							calendars: i(e),
							lists: i(t)
						};
					}(u("events"), u("tasks"), a),
					tiles: l,
					people: fp(n, a),
					unassigned: pp(n, r, i, o)
				};
			}(d, {
				inventory: a,
				home: n,
				screens: ic(e),
				topics: r,
				rooms: t.rooms
			}),
			items: wp(d, r),
			building: ee,
			rated: d,
			doubts: s.filter(({ entity: e }) => !c.has(e)),
			fields: ne,
			shown: te,
			rest: gh(a, o, s, g, ne),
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
	return yh.set(n, i), i;
}
function hh({ layout: e, items: t }, n) {
	let r = e.tiles.find((e) => e.topic === n);
	if (r) return r;
	let i = n === "security" ? [] : t.household, a = n === "household" ? [] : t.security;
	return i.length + a.length > 0 ? {
		topic: n,
		household: i,
		security: a
	} : void 0;
}
function gh({ things: e }, t, n, { persons: r, asked: i, dismissed: a }, { fields: o }) {
	let s = /* @__PURE__ */ new Set([
		...t.flatMap(({ entities: e }) => e),
		...n.map(({ entity: e }) => e),
		...r.flatMap(mm),
		...i,
		...a,
		...o.flatMap(({ sources: e }) => e.flatMap(xf))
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
function _h(e, { things: t }, n) {
	if (n.length === 0) return [];
	let r = new Set(n), i = (t, n = /* @__PURE__ */ new Set()) => {
		let a = e.states[t]?.attributes.entity_id;
		if (!Array.isArray(a) || n.has(t)) return !1;
		let o = /* @__PURE__ */ new Set([...n, t]);
		return a.some((e) => r.has(e) || i(String(e), o));
	};
	return t.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "switch" && !r.has(e) && i(e)).map(({ id: e }) => e);
}
var vh, yh, bh, xh, Sh, Ch, wh, Th, Eh, J = e((() => {
	z(), V(), W(), tf(), ap(), cp(), nm(), hm(), ph(), vh = {
		left_or_used: "wears",
		part_of_building: "opens",
		is_program: "program"
	}, yh = /* @__PURE__ */ new WeakMap(), bh = ({ rated: e }) => e.filter(({ isShown: e, program: t }) => e && t), xh = (e, t) => bh(e).find(({ program: e }) => e?.state === t), Sh = ({ program: e, thing: t }) => t.facts.find(({ id: t }) => t === e?.state)?.areaId, Ch = ({ rated: e }, t) => e.flatMap((e) => e.isShown && e.thing === t ? e.parts ?? [] : []), wh = [
		"climate",
		"media_player",
		"vacuum",
		"lawn_mower",
		"humidifier",
		"camera"
	], Th = ({ domain: e, category: t }) => !t && wh.includes(e), Eh = ({ domain: e, deviceClass: t }) => e === "sensor" && t === "power";
})), 
// src/core/every-minute.ts
eg, Y, tg = e((() => {
	eg = 6e4, Y = class {
		constructor(e) {
			this.host = e, e.addController(this);
		}
		hostConnected() {
			this.timer = setInterval(() => this.host.requestUpdate(), eg);
		}
		hostDisconnected() {
			clearInterval(this.timer);
		}
	};
}));
// src/core/topics/machine.ts
function ng(e, t, n) {
	let r = pg(t), i = ag(e, r), a = e.states[r.state]?.attributes.icon;
	return {
		entity: r.state,
		name: su(e, r.state),
		icon: typeof a == "string" ? a : cg,
		state: i,
		...function(e, t, n, r) {
			if (n === "unreachable") return {
				figure: T(w(e, "not_reachable")),
				detail: ""
			};
			let i = w(e, `program_${n}`);
			if (n === "off") return {
				figure: i,
				detail: ""
			};
			let a = sg(e, t.program);
			if (n === "finished" || n === "stopped") return {
				figure: i,
				detail: a ?? "",
				program: a
			};
			let [o, s] = og(e, t, n, r), c = o ?? s, l = {
				running: c,
				waiting: s,
				paused: void 0
			}[n], u = l && il(e, l), d = n === "waiting" ? void 0 : sg(e, t.phase), f = (c && function(e, t) {
				let n = Math.max(1, Math.round((e.getTime() - t.getTime()) / lg));
				return n < 60 ? `${n} min` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")} h`;
			}(c, r)) ?? d ?? i;
			return {
				figure: f,
				detail: [
					n === "running" || f === i ? void 0 : i,
					a,
					u && `${w(e, "done_at")} ${u}`
				].filter((e) => e !== void 0).join(" · "),
				progress: function(e, t) {
					let n = wc(e, t);
					return n === void 0 ? void 0 : Math.min(100, Math.max(0, n));
				}(e, t.progress),
				program: a,
				phase: d,
				doneAt: u
			};
		}(e, r, i, n)
	};
}
function rg(e, t) {
	let { maintenance: n } = pg(t), r = n ? e.states[n] : void 0;
	if (r?.state !== "on") return;
	let i = r.attributes.due_tasks;
	return Array.isArray(i) ? i.map((e) => Object(e).name).filter((e) => typeof e == "string") : [];
}
function ig(e, t, n) {
	let r = pg(t);
	if (!["finished", "stopped"].includes(ag(e, r))) return !1;
	let { state: i, last_changed: a } = e.states[r.state];
	return i === dg || !a || n.getTime() - Date.parse(a) < ug;
}
function ag(e, { state: t }) {
	let n = H(e, t);
	return n === void 0 ? "unreachable" : bn(n) ?? "off";
}
function og(e, { state: t, remaining: n, end: r }, i, a) {
	let o = n && e.states[n]?.attributes.unit_of_measurement, s = (wc(e, n) ?? NaN) * (sl[String(o)] ?? NaN), c = [n, t].map((t) => Date.parse(t && e.states[t]?.last_changed || "")), l = i === "running" && Math.max(...c) || a.getTime();
	return [Math.min(l, a.getTime()) + s, Date.parse(r && H(e, r) || "")].map((e) => e > a.getTime() ? new Date(e) : void 0);
}
function sg(e, t) {
	let n = t && H(e, t);
	if (t && n && !fg.includes(n)) return [
		"off",
		"finished",
		"stopped"
	].includes(bn(n) ?? "") ? void 0 : nl(e, e.states[t]);
}
var cg, lg, ug, dg, fg, pg, mg, hg, gg = e((() => {
	wn(), E(), W(), cg = "mdi:progress-clock", lg = 6e4, ug = 720 * lg, dg = "clean", fg = [
		"none",
		"no_program",
		"not_running"
	], pg = ({ program: e, entities: t }) => e ?? { state: t[0] ?? "" }, mg = (e, t) => [
		"running",
		"paused",
		"waiting"
	].includes(ag(e, pg(t))), hg = (e, t, n) => mg(e, t) || ig(e, t, n);
}));
function* _g(e) {
	let t = e;
	for (; t;) t instanceof Element ? (yield t, t = t.assignedSlot ?? t.parentNode) : t = t instanceof ShadowRoot ? t.host : null;
}
var vg, yg, bg, xg, Sg = e((() => {
	vg = /* @__PURE__ */ new Set(), yg = /* @__PURE__ */ new Set(), bg = () => [...vg][0], xg = class {
		constructor(e) {
			this.host = e, this.isBelow = !1, this.check = () => {
				let e = bg();
				e !== this.observed && (this.observed && this.observer?.unobserve(this.observed), e && this.observer?.observe(e), this.observed = e);
				let t = e !== void 0 && function(e, t) {
					let n = e.getBoundingClientRect();
					if (n.width === 0) return !1;
					let r = [..._g(t)].find((e) => e.getBoundingClientRect().width > 0);
					if (!r) return !1;
					let i = r.getBoundingClientRect();
					return [..._g(e)].includes(r) ? n.width >= i.width - 80 : Math.min(n.right, i.right) - Math.max(n.left, i.left) > 0 && i.top > n.top;
				}(this.host, e);
				t !== this.isBelow && (this.isBelow = t, this.host.requestUpdate());
			}, e.addController(this);
		}
		hostConnected() {
			this.observer = new ResizeObserver(this.check), this.observer.observe(this.host), yg.add(this.check), this.stopListening = () => yg.delete(this.check), this.check();
		}
		hostDisconnected() {
			this.stopListening?.(), this.observer?.disconnect(), this.observed = void 0;
		}
	};
}));
// src/core/saved-dashboard.ts
function Cg() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function wg(e) {
	if (typeof e == "object" && e) {
		if ("dashboard" in e && n_(e.dashboard)) return e.dashboard;
		for (let t of Object.values(e)) {
			let e = wg(t);
			if (e) return e;
		}
	}
}
function Tg(e) {
	if (n_(e.strategy)) return {
		config: e.strategy,
		source: "strategy"
	};
	if (e.strategy) return;
	let t = e[t_];
	if (I(t)) return {
		config: {
			...t,
			type: e_
		},
		source: "block"
	};
	let n = wg(e.views);
	return n && {
		config: n,
		source: "card"
	};
}
function Eg(e, t, { config: n, source: r }, i) {
	if (r === "strategy") return {
		...t,
		strategy: i
	};
	let a = function(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		t.title !== n.title && r.set(vr, { title: r_(n) });
		let { rooms: i } = cc(e, n);
		for (let a of Object.keys({
			...t.rooms,
			...n.rooms
		})) {
			let [o, s] = [t.rooms?.[a], n.rooms?.[a]];
			if (o?.name === s?.name && o?.icon === s?.icon) continue;
			let c = i.find((e) => e.id === a), l = c?.name ?? s?.name ?? e.areas[a]?.name, u = c?.icon ?? s?.icon;
			r.set(yr(a), {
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
		...a.get(vr),
		[t_]: i,
		views: o
	};
}
var e_, t_, n_, r_, i_, a_, o_ = e((() => {
	z(), V(), O(), e_ = "custom:full-house", t_ = "full_house", n_ = (e) => I(e) && e.type === "custom:full-house", r_ = (e) => e.title ?? "", i_ = /* @__PURE__ */ new WeakSet(), a_ = (e) => i_.has(e);
}));
// src/core/answer.ts
async function s_(e, t) {
	let n, r = new Promise((e, r) => {
		n = setTimeout(() => r(t()), c_);
	});
	try {
		return await Promise.race([e, r]);
	} finally {
		clearTimeout(n);
	}
}
var c_, l_ = e((() => {
	c_ = 15e3;
}));
// src/core/shown-dashboard.ts
function u_(e) {
	return b_.add(e), () => b_.delete(e);
}
function d_(e) {
	if (typeof e != "object" || !e) return [];
	let t = Object.entries(e).flatMap(([e, t]) => e === "dashboard" ? [] : d_(t));
	return "type" in e ? [e, ...t] : t;
}
function f_(e, { type: t, room: n, hide_chips: r }, i) {
	if (t !== "custom:fh-header-card" || n) return !1;
	let a = Array.isArray(r) ? r : [];
	return (e !== "security" || i || !a.includes("problems")) && !C_[e].some((e) => a.includes(e));
}
function p_(e) {
	let t = Tg(e);
	if (t?.source === "strategy") return {
		...t,
		canSavePopups: !0,
		hasPage: () => !0,
		hasRoomPage: () => !0
	};
	let n = Array.isArray(e.views) ? e.views : [], r = (e) => n.some((t) => I(t) && t.path === e), i = d_(n), a = i.some(({ type: e }) => e === "custom:fh-hints-card");
	return {
		...t,
		canSavePopups: t !== void 0,
		hasPage: r,
		hasRoomPage: (e) => r(yr(e)),
		bars: new Map(n.flatMap((e) => {
			let t = function(e) {
				let t = d_(e).find(({ type: e }) => e === "custom:fh-navigation-card");
				return t && (Array.isArray(t.pages) ? t.pages.filter(w_) : []);
			}(e);
			return I(e) && t ? [[String(e.path), t]] : [];
		})),
		byHand: {
			topicTiles: new Set(i.filter(({ type: e }) => e === "custom:fh-topic-card").map(({ topic: e }) => e)),
			topicPages: new Set(S_.filter(([e]) => i.some(({ type: t }) => t === e)).map(([, e]) => e)),
			hasRobots: i.some(({ type: e, robots: t, entities: n }) => e === "custom:fh-devices-card" && t === !0 && !n),
			machines: new Set(i.filter(({ type: e }) => e === "custom:fh-appliance-card").map(({ entity: e }) => e)),
			headerTopics: new Set(["security", "household"].filter((e) => i.some((t) => f_(e, t, a)))),
			hasHints: a,
			hasToday: i.some(({ type: e }) => T_.includes(e))
		}
	};
}
function m_(e, t) {
	return typeof t == "object" ? t.source === "block" ? t.config : e ?? t.config : e;
}
function h_(e, t) {
	y_.set(e, {
		answer: p_(t),
		isAsking: !1,
		isStale: !1,
		retryAt: 0
	}), b_.forEach((e) => e());
}
async function g_(e, t, n) {
	n.isAsking = !0, n.isStale = !1;
	try {
		n.answer = p_(await s_(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), () => /* @__PURE__ */ Error("no answer")));
	} catch (e) {
		console.warn("Full House: the dashboard could not be read", e), n.answer === "pending" && (n.answer = "unknown"), n.isStale = !0, n.retryAt = Date.now() + v_;
	}
	n.isAsking = !1, y_.get(t) === n && b_.forEach((e) => e());
}
function __(e, t = Cg()) {
	let n = y_.get(t);
	return e.callWS ? (n || (n = {
		answer: "pending",
		isAsking: !1,
		isStale: !0,
		retryAt: 0
	}, y_.set(t, n)), function(e) {
		let { connection: t } = e;
		t && !x_.has(t) && (x_.add(t), t.subscribeEvents(({ data: e }) => {
			let t = y_.get(e.url_path === "lovelace" ? null : e.url_path);
			t && (t.isStale = !0, t.retryAt = 0);
		}, "lovelace_updated").catch((e) => console.warn("Full House: no dashboard events", e)));
	}(e), !n.isAsking && n.isStale && Date.now() >= n.retryAt && g_(e, t, n), n.answer) : n?.answer ?? "unknown";
}
var v_, y_, b_, x_, S_, C_, w_, T_, E_ = e((() => {
	l_(), z(), O(), o_(), v_ = 3e4, y_ = /* @__PURE__ */ new Map(), b_ = /* @__PURE__ */ new Set(), x_ = /* @__PURE__ */ new WeakSet(), S_ = [["custom:fh-security-card", "security"], ["custom:fh-household-card", "household"]], C_ = {
		household: ["device"],
		security: ["device", "openings"]
	}, w_ = (e) => I(e) && typeof e.path == "string" && typeof e.title == "string", T_ = ["custom:fh-today-card", "custom:fh-today-page-card"];
}));
// src/popup/controller.ts
function e1() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
var t1, n1 = e((() => {})), 
// src/popup/editor/editor-styles.ts
r1, i1, a1, o1 = e((() => {
	r1 = l`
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
`, i1 = l`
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
`, a1 = l`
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
`;
}));
// src/popup/editor/ha-elements.ts
function s1() {
	return d1 ??= c1().then((e) => (e.cardEditor || (d1 = void 0), e));
}
async function c1() {
	try {
		await Promise.race([l1(), f1()]);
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
async function l1() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var u1, d1, f1, p1 = e((() => {
	u1 = 5e3, f1 = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), u1));
})), m1, h1, g1, _1, v1, y1, b1 = e((() => {
	z(), m1 = /* @__PURE__ */ new Set(/* @__PURE__ */ "areas.buttons.color.entities.entity.exclude.full_name.heading.hide_buttons.hide_chips.hide_control.hide_date.hide_subtitle.hide_value.icon.name.robots.room.subtitle.subtitle_attribute.subtitle_entity.tap_action.title.value_attribute.value_entity.wide".split(".")), h1 = /* @__PURE__ */ new Set([
		"entity",
		"name",
		"icon",
		"tap_action"
	]), g1 = ["buttons", "entities"], _1 = (e) => e == null || e === !1 || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0, v1 = (e, t) => Object.fromEntries(Object.entries(e).filter(([e, n]) => !t.has(e) || !_1(n))), y1 = (e) => e.map((e) => I(e) ? v1(e, h1) : e).filter((e) => !_1(I(e) ? e.entity : e));
})), 
// src/cards/editor/card-editor.ts
x1 = /* @__PURE__ */ t({
	CardEditor: () => C1,
	cardEditor: () => S1
});
function S1(e) {
	let t = document.createElement("fh-card-editor");
	return t.description = e, t;
}
var C1, w1 = e((() => {
	x(), z(), E(), E_(), F(), o1(), p1(), $(), b1(), C1 = class extends b {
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
			this.styles = [r1, l`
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
			super.connectedCallback(), this.stopListening = u_(() => this.requestUpdate()), s1().then(({ form: e }) => this.hasForm = e);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.();
		}
		render() {
			let { hass: e, draft: t, description: n } = this;
			if (!e || !t || !n) return y;
			if (n.note) return v`<p class="note">${w(e, n.note)}</p>`;
			if (this.hasForm === void 0) return v`<p class="note">${w(e, "loading")}</p>`;
			if (!this.hasForm) return v`<p class="note">${w(e, "no_form")}</p>`;
			let r = this.home(e, t), i = this.dashboard(e, t), a = N(i), o = n.toForm?.(e, t, r, a) ?? t, s = n.actions?.(e, t, r) ?? [];
			return v`${this.form(e, n, n.fields(e, t, r, i), o)}
    ${s.map(({ label: t, icon: n, change: r }) => v`<button @click=${() => this.change(r)}>
          <ha-icon .icon=${n}></ha-icon>${w(e, t)}
        </button>`)}`;
		}
		dashboard(e, { dashboard: t }) {
			return m_(I(t) ? t : void 0, __(e)) ?? d5;
		}
		home(e, t) {
			return l5(e, this.dashboard(e, t));
		}
		form(e, t, n, r) {
			let i = (t, r) => {
				let i = n.find((e) => e.name === t)?.[r];
				return i && w(e, i);
			};
			return v`<ha-form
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
				let t = g1.filter((t) => Array.isArray(e[t])).map((t) => [t, y1(e[t])]);
				return v1({
					...e,
					...Object.fromEntries(t)
				}, m1);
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
function T1(e, t, n, r) {
	if (fo(t)) return;
	if (e && U(e.entity_id) === "lock" && i0.has(e.state)) return xa;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = Ec(e);
	return (i === "light" ? (
	// src/core/accent.ts
	function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	})(e) : void 0) ?? ba[i][n];
}
function E1(e, t) {
	return [n0.lamplight, n0[fo(e) ? "lamplight" : e]].map((e) => e[t]);
}
function e0(e, t) {
	if (e === "theme") return "";
	let n = e === "sky" && t === "dark" ? [n0.lamplight.dark, r0] : E1(e, t);
	return `--fh-warning-text: ${M(o0(n, k(xa), Er))};`;
}
function t0(e, t, n) {
	let r = e === void 0 ? void 0 : k(e);
	if (!r || fo(t)) return "";
	let i = (e) => o0(E1(t, n), r, e), a = i(3), o = {
		accent: a,
		"accent-text": i(Er),
		"on-accent": ti(a),
		fill: a,
		"switch-on": a,
		"switch-knob": n === "light" ? j : Tr,
		"icon-on": a
	};
	return Object.entries(o).map(([e, t]) => `--fh-${e}: ${M(t)};`).join(" ");
}
var n0, r0, i0, a0, o0, s0 = e((() => {
	ni(), W(), F(), n0 = {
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
	}, r0 = "#2f5869", i0 = /* @__PURE__ */ new Set([
		"unlocked",
		"open",
		"opening",
		"jammed"
	]), a0 = ({ state: e }, t, ...n) => e === "stopped" ? xa : T1(t, ...n), o0 = (e, t, n) => e.reduce((e, t) => Sr(e, k(t), n), t);
}));
// src/core/dark-mode.ts
function c0({ themes: e }) {
	if (typeof e?.darkMode != "boolean") return !1;
	let t = e.themes?.[e.theme ?? ""];
	return !t || !!(t.modes?.light && t.modes.dark);
}
var l0 = e((() => {
	F();
})), 
// src/core/ha-theme.ts
u0, d0, f0, p0, m0 = e((() => {
	u0 = {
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
	}, d0 = {
		accent: "var(--fh-accent-foreign)",
		caution: "var(--fh-caution)",
		warning: "var(--fh-warning)"
	}, f0 = {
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
		...Object.fromEntries(Object.entries(u0).map(([e, t]) => [`--${e}`, d0[t]]))
	}, p0 = Object.entries(f0).map(([e, t]) => `${e}: ${t};`).join(" ");
}));
// src/core/page.ts
function h0(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function g0(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = y0.get(e) ?? /* @__PURE__ */ new Map();
	y0.set(e, r);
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
function _0(e, t = !0) {
	let n = h0(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [g0(n, v0)];
	return t && i.push(g0(r ?? void 0, b0)), () => i.forEach((e) => e());
}
var v0, y0, b0, x0, S0, C0 = e((() => {
	m0(), v0 = {
		"--app-header-background-color": "var(--fh-header)",
		"--app-header-text-color": "var(--fh-text)",
		"--app-header-border-bottom": "none",
		"font-family": "var(--fh-font)",
		"--ha-section-grid-column-gap": "var(--fh-gap)",
		"--ha-section-grid-row-gap": "var(--fh-gap)"
	}, y0 = /* @__PURE__ */ new WeakMap(), b0 = {
		position: "fixed",
		top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
		width: "auto",
		height: "auto",
		bottom: "0",
		left: "var(--ha-sidebar-width, 0px)",
		right: "0"
	}, x0 = (e) => g0(h0(e, "hui-view-container"), f0), S0 = (e, t) => g0(h0(e, "hui-view-container"), { "padding-bottom": t });
}));
// src/core/topics/presence.ts
function w0(e, t) {
	if (t && t !== "unknown" && t !== "unavailable") return ["person", "device_tracker"].includes(U(e)) ? t === "home" : t === "home" || t === "on" ? !0 : t === "not_home" || t === "off" ? !1 : void 0;
}
function T0(e, t) {
	let n = e.states[t];
	if (!n) return !1;
	let { device_trackers: r } = n.attributes, i = U(t) === "person" && Array.isArray(r) ? r : [];
	return av(n) || i.some((n) => n !== t && T0(e, n));
}
function E0(e, t, n) {
	let r = e.states[t];
	if (!r || w0(t, H(e, t)) === void 0) return "unknown";
	let { source: i } = r.attributes, a = n.getTime() - Date.parse(r.last_updated ?? "");
	return av(r) && a > iv ? "stale" : U(t) === "person" && typeof i == "string" && i !== t && e.states[i] ? E0(e, i, n) : void 0;
}
function ev({ changes: e, days: t = 0 }) {
	return e === void 0 ? "no_history" : e > 35 ? "jumpy" : t < 2 ? "no_history" : void 0;
}
function tv(e, t, { combined: n }, r, i) {
	let a = (a) => {
		let o = r(a) ?? {}, s = a === t.chosen;
		return {
			id: a,
			isHome: w0(a, H(e, a)),
			problem: E0(e, a, i) ?? (s ? void 0 : ev(o)),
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
		return o([e], ov([e])[0]);
	}
	if (mm(t).some((e) => r(e) === void 0)) return {
		person: t,
		is: "checking",
		read: []
	};
	let s = t.helpers.map(({ id: e }) => a(e)), c = new Set(ov(s).map(({ id: e }) => e)), l = new Set(t.helpers.filter(({ id: e }) => c.has(e)).flatMap(({ members: e }) => e)), u = ov(s).filter(({ id: e }) => !l.has(e));
	if (u.length > 0) {
		let e = sv(u) ?? sv(u.filter(({ isUsed: e }) => e));
		return o(s, e, !e);
	}
	let d = [t.id, ...t.trackers].map(a), f = sv(ov(d));
	return o([...s, ...d], f, !f && ov(d).length > 0);
}
function nv(e, { person: { id: t }, is: n, source: r, read: i }) {
	if (n === "checking") return "–";
	if (!r) return w(e, "not_sure");
	let a = ov(i).find((e) => e.id === t);
	return a && a.isHome === r.isHome ? nl(e, e.states[t]) : T(w(e, n === "home" ? "at_home" : "away"));
}
var rv, iv, av, ov, sv, cv, lv, uv, dv, fv = e((() => {
	hm(), E(), W(), iv = rv = 864e5, av = ({ attributes: { source_type: e, entity_id: t } }) => e === "gps" && !Array.isArray(t), ov = (e) => e.filter(({ problem: e }) => !e), sv = (e) => e.every(({ isHome: t }) => t === e[0]?.isHome) ? e.find(({ isUsed: e }) => e) ?? e[0] : void 0, cv = (e, { presence: t, layout: n }, r, i = /* @__PURE__ */ new Date()) => lv({
		presence: t,
		layout: n
	}).map((n) => tv(e, n, t, r, i)), lv = ({ presence: e, layout: t }) => e.persons.filter(({ id: e }) => t.people.includes(e)), uv = (e) => [...new Set(e.filter(({ chosen: e }) => e === void 0).flatMap(mm))], dv = (e) => e.flatMap((e) => [...mm(e), ...e.chosen ? [e.chosen] : []]);
}));
function pv(e, t, n) {
	let r = n.filter(({ isShown: e }) => e), i = (e) => r.filter((t) => t.ability === e).map(({ thing: e, entities: t }) => ({
		thing: e,
		facts: e.facts.filter(({ id: e }) => t.includes(e))
	})), a = rc(e, t);
	return {
		openings: i("opens").flatMap(({ thing: t, facts: n }) => function(e) {
			let t = e.filter(({ domain: e }) => e !== "binary_sensor"), n = e.filter(({ domain: e }) => e === "binary_sensor");
			return t.length === 1 && n.length === 1 ? [[t[0], n[0]]] : e.map((e) => [e]);
		}(n).map(([n, r]) => function(e, t, n, r) {
			let i = H(e, n.id), a = r && H(e, r.id), o = n.domain === "lock", s = n.deviceClass === "window", c = i !== void 0 && !Tv(n.domain, i), l = a === "on", u = r !== void 0 && a === void 0, d = c || l, f = i === void 0 || u, p = (t) => `${w(e, t)} ${w(e, "not_reachable")}`, m = [
				...l && (o || !c) ? [w(e, s ? "window_open" : "door_open")] : [],
				...c ? [nl(e, e.states[n.id])] : [],
				...i === void 0 ? [p(o ? "door_lock" : "door_opener")] : [],
				...u ? [p("door_contact")] : []
			], h = f ? Ev(e) : nl(e, e.states[n.id]), g = o ? l ? "mdi:door-open" : Cv[i ?? ""] ?? "mdi:lock-open-variant-outline" : hl(n.deviceClass), _ = d ? g : f ? o ? "mdi:lock-question" : "mdi:help-circle-outline" : void 0;
			return {
				...Sv(e, t, n),
				shownBy: r && l && !c ? r.id : n.id,
				isWrong: d,
				isUnreachable: f,
				text: d ? m.join(" · ") : h,
				icon: _ ?? Ec(e.states[n.id]).icon,
				isWarning: d && o,
				canOperate: n.domain !== "binary_sensor" && i !== void 0
			};
		}(e, t, n, r))).sort((e, t) => a(e.areaId) - a(t.areaId)),
		detectors: i("danger").flatMap(({ thing: n, facts: r }) => r.map((r) => function(e, t, n, r) {
			let i = H(e, r.id), a = Sv(e, n, r);
			return {
				...a,
				kind: r.deviceClass,
				place: xv(e, t, a.areaId) ?? a.name,
				isWrong: i === "on",
				isUnreachable: i === void 0
			};
		}(e, t, n, r))),
		alarms: i("guards").flatMap(({ thing: t, facts: n }) => n.map((n) => function(e, t, n) {
			let r = H(e, n.id);
			return {
				...Sv(e, t, n),
				kind: "alarm",
				place: r === void 0 ? Ev(e) : nl(e, e.states[n.id]),
				isWrong: r === "triggered",
				isUnreachable: r === void 0,
				isPending: r === "pending"
			};
		}(e, t, n)))
	};
}
function mv(e, { detectors: t, alarms: n }) {
	let r = [...t, ...n].filter(({ isWrong: e }) => e);
	return hv.map((t) => {
		let n = r.filter((e) => e.kind === t);
		return {
			name: w(e, `danger_${t}`),
			places: [...new Set(n.map(({ place: e }) => e))],
			entities: n.map(({ entity: e }) => e)
		};
	}).filter(({ entities: e }) => e.length > 0);
}
var hv, gv, _v, vv, yv, bv, xv, Sv, Cv, wv, Tv, Ev, ey, ty, ny, ry, iy = e((() => {
	V(), E(), W(), fv(), hv = [
		"smoke",
		"carbon_monoxide",
		"gas",
		"alarm",
		"moisture"
	], gv = ({ doubts: e }) => e.filter(({ question: e }) => e === "part_of_building").map(({ entity: e }) => e), _v = ({ openings: e }) => e.filter(({ isWrong: e }) => e).map(({ shownBy: e }) => e), vv = ({ openings: e }) => e.filter(({ isWrong: e, isUnreachable: t }) => t && !e).map(({ entity: e }) => e), yv = ({ openings: e, detectors: t, alarms: n }) => [
		...e,
		...t,
		...n
	].filter(({ isUnreachable: e }) => e), bv = (e) => e.find(({ isWrong: e }) => e) ?? e.find(({ isPending: e }) => e) ?? e[0], xv = (e, t, n) => {
		let r = e.areas[n ?? ""];
		return r && bc(t, r);
	}, Sv = (e, t, { id: n, areaId: r }) => {
		let i = r ?? t.areaId;
		return {
			entity: n,
			thing: t,
			name: e.states[n] ? G(e.states[n], n) : su(e, n),
			areaId: i !== void 0 && e.areas[i] ? i : void 0
		};
	}, Cv = { jammed: "mdi:lock-alert-outline" }, wv = {
		lock: "locked",
		cover: "closed"
	}, Tv = (e, t) => t === (wv[e] ?? "off"), Ev = (e) => T(w(e, "not_reachable")), ey = ({ detectors: e, alarms: t }) => [...e, ...t].filter(({ isWrong: e }) => e), ty = ({ name: e, places: t }) => `${e}: ${t.join(", ")}`, ny = ({ alarms: e }) => ry(e.filter(({ isPending: e }) => e)), ry = (e) => [...new Set(e.map(({ place: e }) => e))];
}));
// src/core/device-preset.ts
function ay(e, t, n) {
	switch (U(t)) {
		case "vacuum": {
			let r = lu(e, t, n);
			return r && {
				...r,
				controls: ed(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = eu(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
var oy = e((() => {
	au(), W(), td();
}));
// src/core/upkeep.ts
function sy(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = e.entities[r.sensor], i = t?.translation_key, a = i ? `${t.device_id ?? ""} ${Cn(Cu(i))}` : `sensor ${r.sensor}`;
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
function cy(e, t, n, r) {
	let i = ay(e, r, t.hide), a = uy(n, r), o = i?.parts ?? [], s = a ? Ch(n, a) : [], c = R(t.topics?.used), l = [...o.map((e) => ({
		...e,
		isUsed: c.has(e.sensor)
	})), ...s.filter(({ sensor: e }) => !o.some((t) => t.sensor === e))];
	if (l.length !== 0) return {
		parts: sy(e, l),
		keepsUnknownParts: i?.keepsUnknownParts ?? !0
	};
}
function ly(e, t) {
	let n = uy(e, t);
	if (!n || !Ch(e, n).some(({ sensor: e }) => e === t) || e.rated.some((e) => e.isShown && e.thing === n && dy.includes(e.ability)) || n.facts.some(({ domain: e }) => e === "fan")) return;
	let r = n.facts.filter(fy);
	return { state: r.length === 1 ? r[0].id : void 0 };
}
var uy, dy, fy, py = e((() => {
	z(), oy(), J(), wn(), El(), td(), uy = ({ rated: e }, t) => e.find(({ thing: e }) => e.facts.some(({ id: e }) => e === t))?.thing, dy = [
		"program",
		"cleans",
		"care"
	], fy = ({ domain: e, deviceClass: t, category: n }) => e === "sensor" && t === "enum" && n === void 0;
}));
// src/core/topics/household.ts
function my(e) {
	let t = e?.attributes.icon;
	return typeof t == "string" ? t : n2;
}
function hy(e, t, n, r, i = !1) {
	let a = gy(e, n).map((t) => ({
		device: t,
		needs: yy(e, t, r)
	})).filter(({ needs: e }) => !i || e.length === 0 || !e.every(t2)), o = a.map(({ device: e }) => e), s = a.flatMap(({ device: t, needs: n }) => n.length === 0 && _y(e, t) ? [] : [{
		device: t,
		...by(e, t, i ? n.filter((e) => !t2(e)) : n)
	}]), c = rc(e, t), l = s.sort((e, t) => e.rank - t.rank || c(e.device.thing.areaId) - c(t.device.thing.areaId)), u = o.filter((e) => !s.some((t) => t.device === e));
	return {
		machines: o.flatMap(({ machine: t }) => t ? [ng(e, t, r)] : []),
		vacuums: o.flatMap(({ cleaners: e }) => e),
		needs: l.filter(({ rank: e }) => e < 1e400).map(({ line: e }) => e),
		fine: l.filter(({ rank: e, line: t }) => e === 1e400 && t.text !== "").map(({ line: e }) => e),
		silent: u.map((t) => ({
			...by(e, t, []).line,
			text: T(w(e, "not_reachable")),
			pieces: void 0,
			level: void 0
		})),
		unreachable: u.length
	};
}
function gy(e, t) {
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
		parts: sy(e, t.parts)
	}));
}
function _y(e, t) {
	let { machine: n, plants: r, parts: i } = t, a = s2(t), o = n?.program?.maintenance;
	return a.some((t) => H(e, t) === void 0) || i.some((t) => c2(e, [t]).length === 0 && Cl(t).some(({ sensor: t }) => Cc(e.states[t]))) || o !== void 0 && Cc(e.states[o]) || a.length === 0 && c2(e, i).length === 0 || r.some((t) => Ty(e, t)?.length === 0);
}
function vy(e) {
	let t = e.thing.facts.find(({ domain: e }) => e === "fan");
	return s2(e)[0] ?? t?.id ?? e.parts[0].sensor;
}
function yy(e, t, n) {
	let { thing: r, machine: i, cleaners: a, plants: o, parts: s } = t, c = [], l = (e, t, n) => {
		c.push({
			kind: e,
			text: t,
			rank: e2[e],
			isWarning: t2({ kind: e }),
			...n
		});
	};
	if (i && ig(e, i, n)) {
		let { figure: t, state: r, entity: a } = ng(e, i, n);
		l(r === "stopped" ? "fault" : "finished", t, { source: a });
	}
	for (let t of a) e.states[t]?.state === "error" && l("fault", wy(e, r, t), { source: t });
	i && rg(e, i) && l("maintenance", w(e, "maintenance_due"), { source: i.program?.maintenance });
	let u = c2(e, s).filter(({ isDue: e }) => e), d = Sy(e, u);
	d && l("part", l2(d), {
		part: d,
		onlyPart: u.length === 1 ? d : void 0
	});
	for (let t of o) for (let { text: n, isBattery: r } of Ty(e, t) ?? []) l(r ? "plant_battery" : "plant", n, { source: t });
	return c;
}
function by(e, t, n) {
	let r = vy(t), [i] = c2(e, t.parts), a = n.length > 0 ? n.find((e) => e.part)?.part : i, o = n.length > 0 ? n.filter((e) => !e.part).map(({ text: e }) => e) : t.plants.map((t) => nl(e, e.states[t])), s = [...o.length > 0 ? [{ name: o.join(" · ") }] : [], ...a ? [a] : []];
	return {
		rank: Math.min(...n.map(({ rank: e }) => e)),
		line: {
			entity: r,
			name: su(e, r),
			text: s.map(l2).join(" · "),
			pieces: a && s,
			icon: xy(e, t, r),
			level: n.length === 0 || i?.isDue ? i?.percent : void 0,
			isWarning: n.some(({ isWarning: e }) => e)
		}
	};
}
function xy(e, { machine: t }, n) {
	let r = e.states[n], i = r?.attributes.icon;
	return typeof i == "string" ? i : t ? cg : n.startsWith("sensor.") ? my(r) : Ec(r).icon;
}
function Sy(e, [t, ...n]) {
	if (!t || n.length === 0) return t;
	let r = w(e, "and_more").replace("{count}", String(n.length));
	return {
		name: t.name,
		amount: `${t.amount} ${r}`
	};
}
function Cy(e, { source: t, value: n, isPercent: r, isUsed: i, isDue: a }) {
	let o = r ? gl(e, n) : nl(e, e.states[t]);
	return {
		name: cu(e, t),
		amount: i ? `${o} ${w(e, r ? "part_left" : "part_used")}` : o,
		percent: r ? n : void 0,
		isDue: a
	};
}
function wy(e, { facts: t }, n) {
	let r = t.map(({ id: e }) => e).filter((t) => Eu(e, t) && uu(e, t));
	return r.length > 0 ? r.map((t) => du(e, t)).join(" · ") : fu(e, e.states[n]);
}
function Ty(e, t) {
	let n = e.states[t];
	if (n?.state !== "problem") return;
	let r = Ey(n.attributes), i = r.filter(({ status: e }) => e !== "unavailable");
	if (r.length > 0 && i.length === 0) return [];
	let a = i.flatMap(({ reading: t, status: n }) => {
		if (t === "battery" && n === "low") return [{
			text: T(w(e, "battery_low")),
			isBattery: !0
		}];
		let [r, i] = [r2.get(t), i2.get(n)];
		return r && i ? [{ text: `${w(e, r)} ${w(e, i)}` }] : [];
	});
	return a.length > 0 ? a : [{ text: w(e, "needs_care") }];
}
function Ey({ problems: e, problem: t }) {
	return (Array.isArray(e) && e.length > 0 ? e.map((e) => {
		let { sensor_type: t, status: n } = Object(e);
		return [t, n];
	}) : typeof t == "string" ? t.split(", ").map((e) => e.split(" ")) : []).map(([e, t]) => ({
		reading: String(e),
		status: String(t).toLowerCase()
	}));
}
var e2, t2, n2, r2, i2, a2, o2, s2, c2, l2, u2 = e((() => {
	V(), E(), El(), W(), py(), td(), gg(), e2 = {
		finished: 0,
		fault: 0,
		maintenance: 1,
		part: 2,
		plant: 3,
		plant_battery: 3
	}, t2 = ({ kind: e }) => e !== "finished", n2 = "mdi:progress-wrench", r2 = /* @__PURE__ */ new Map([
		["moisture", "plant_moisture"],
		["conductivity", "plant_conductivity"],
		["temperature", "plant_temperature"],
		["humidity", "plant_humidity"],
		["illuminance", "brightness"],
		["brightness", "brightness"]
	]), i2 = /* @__PURE__ */ new Map([["low", "too_low"], ["high", "too_high"]]), a2 = (e, t, n) => gy(e, t).filter((t) => _y(e, t) && yy(e, t, n).length === 0).map((t) => ({
		thing: t.thing,
		name: su(e, vy(t))
	})), o2 = (e, t, n, r) => gy(e, t).map((t) => {
		let i = vy(t), a = t.parts.filter((e) => !Cl(e).some(({ sensor: e }) => r.has(e)));
		return {
			thing: t.thing,
			entity: i,
			name: su(e, i),
			icon: xy(e, t, i),
			needs: yy(e, {
				...t,
				parts: a
			}, n).filter(({ source: e }) => e === void 0 || !r.has(e))
		};
	}), s2 = ({ machine: e, cleaners: t, plants: n }) => [
		...e?.program ? [e.program.state] : [],
		...t,
		...n
	], c2 = (e, t) => yl(e, { parts: t }).map((t) => Cy(e, t)), l2 = ({ name: e, amount: t }) => t === void 0 ? e : `${e} ${t}`;
}));
// src/core/topics/watched.ts
function d2(e, t) {
	let n = f2.get(t);
	if (n) return n;
	let r = t.flatMap(({ ability: t, entities: n, thing: { facts: r } }) => [...n, ...r.filter(({ id: n, domain: r }) => t === "cleans" && Eu(e, n) || t === "wears" && r === "fan").map(({ id: e }) => e)]), i = [...new Set(r)];
	return f2.set(t, i), i;
}
var f2, p2 = e((() => {
	td(), f2 = /* @__PURE__ */ new WeakMap();
}));
// src/core/topics/hints.ts
function m2(e, t) {
	let { hass: n, config: r } = e, i = rc(n, r), a = /* @__PURE__ */ new Set();
	return [
		...h2(e),
		...g2(e, t),
		..._2(e, t)
	].filter(({ key: e }) => !a.has(e) && a.add(e)).sort((e, t) => b2.indexOf(e.urgency) - b2.indexOf(t.urgency) || i(e.areaId) - i(t.areaId));
}
function h2({ hass: e, config: t, home: n, discovery: r }) {
	return (t.topics?.hide?.includes("security") ? n.problems.filter((t) => Tc(e.states[t])).map((n) => ({
		entity: n,
		kind: String(e.states[n].attributes.device_class),
		place: xv(e, t, y2(e, n))
	})) : ey(pv(e, t, r.items.security))).map(({ entity: t, kind: n, place: r }) => {
		let i = su(e, t);
		return {
			key: `${r4(e, t)}|${n}`,
			entity: t,
			name: i,
			text: w(e, `danger_${n}`),
			value: r && !i.includes(r) ? r : void 0,
			icon: x2,
			isDanger: !0,
			urgency: "danger",
			areaId: y2(e, t)
		};
	});
}
function g2({ hass: e, home: t, discovery: n, now: r }, i) {
	return o2(e, n.items.household, r, i).flatMap(({ thing: n, entity: r, name: a, icon: o, needs: s }) => {
		let c = {
			entity: r,
			name: a,
			isDanger: !1,
			areaId: n.areaId
		};
		return [...new Set(s.filter(t2).map(({ kind: e }) => e))].flatMap((a) => {
			let l = s.filter((e) => e.kind === a);
			if (a === "plant_battery") {
				let a = function(e, t, n) {
					let { sensors: r } = e.states[n]?.attributes ?? {}, { battery: i } = Object(r);
					if (typeof i == "string" && e.states[i]) return i;
					let a = r4(e, n);
					return t.batteries.find((t) => r4(e, t) === a);
				}(e, t, r);
				return a && i.has(a) ? [] : [{
					...c,
					...v2(e, a),
					key: t4(e, a ?? r),
					areaId: n.areaId ?? (a && y2(e, a)),
					icon: S2,
					urgency: "battery"
				}];
			}
			return [{
				...c,
				...function(e, t) {
					let [{ part: n, onlyPart: r } = {}] = t;
					return r ? {
						text: w(e, "part_due").replace("{part}", r.name),
						value: r.amount
					} : {
						text: t.map(({ text: e }) => e).join(" · "),
						pieces: n && [n]
					};
				}(e, l),
				key: `${n.id}|${a}`,
				icon: o,
				urgency: C2[a]
			}];
		});
	});
}
function _2({ hass: e, home: t, config: n }, r) {
	return lc(e, t).filter((e) => !r.has(e)).map((t) => {
		let r = function(e, t, n) {
			let r = (e) => yc.indexOf(U(e)), [i] = uc(e, n, t.hide).filter((t) => r(t) >= 0 && n4(e, t) !== "battery").sort((e, t) => r(e) - r(t) || e.length - t.length);
			return i ?? n;
		}(e, n, t);
		return {
			...v2(e, t),
			key: t4(e, t),
			entity: r,
			name: su(e, r),
			icon: S2,
			isDanger: !1,
			urgency: "battery",
			areaId: y2(e, t)
		};
	});
}
function v2(e, t) {
	let n = wc(e, t);
	return {
		text: T(w(e, "battery_low")),
		value: n === void 0 ? void 0 : gl(e, n)
	};
}
function y2(e, t) {
	let n = e.entities[t], r = n?.device_id ? e.devices[n.device_id] : void 0;
	return n?.area_id ?? r?.area_id ?? void 0;
}
var b2, x2, S2, C2, w2, T2, E2, e4, t4, n4, r4, i4 = e((() => {
	z(), V(), E(), W(), u2(), iy(), p2(), b2 = [
		"danger",
		"fault",
		"upkeep",
		"plant",
		"battery"
	], x2 = "mdi:alert-outline", S2 = "mdi:battery-alert-variant-outline", C2 = {
		fault: "fault",
		maintenance: "upkeep",
		part: "upkeep",
		plant: "plant"
	}, w2 = (e) => m2(e, R(e.config.hints?.leave_out)), T2 = (e) => m2(e, /* @__PURE__ */ new Set()).length > 0, E2 = (e, t, { items: n }) => [
		...d2(e, n.household),
		...d2(e, n.security),
		...t.batteries,
		...t.problems
	], e4 = (e, { items: t }) => t.household.length + e.batteries.length + e.problems.length, t4 = (e, t) => `${r4(e, t)}|battery`, n4 = (e, t) => e.states[t]?.attributes.device_class, r4 = (e, t) => e.entities[t]?.device_id ?? t;
}));
// src/core/topics/summary.ts
function a4(e, t, n, r, i = [], a) {
	let o = pv(e, t, n.security), [s, ...c] = mv(e, o), l = bv(o.alarms), u = l?.isWrong || l?.isPending || l?.isUnreachable, d = l && !u ? [l.place] : [], f = s4(e, t, o), p = [
		...s ? [{
			figure: s.name,
			details: [p4(s.places), ...c.map(ty)]
		}] : [],
		...ny(o).map((e) => ({
			figure: e,
			details: l ? [l.name] : []
		})),
		...f,
		...c4(e, t, n, r, a !== void 0),
		...l4(e, n, o, r)
	], [m, ...h] = p, { figure: g, details: _ } = m ? {
		figure: m.figure,
		details: [...m.details, ...h.map(({ mention: e, figure: t }) => e ?? t)]
	} : u4(e, n, o, i.filter((t) => H(e, t) !== "off"), a?.hasHints);
	return {
		figure: g,
		line: [..._, ...d.filter((e) => e !== g)].join(" · "),
		isWarning: s !== void 0,
		isQuiet: m === void 0,
		isQuietButOpen: p.length === f.length
	};
}
function o4(e, t, n, r, i, a = !1) {
	let { items: o } = n, s = new Set(r.flatMap((e) => {
		let t = hh(n, e);
		return t ? [...t.household, ...t.security] : [];
	})), c = pv(e, t, o.security), l = [
		...c.openings,
		...c.detectors,
		...c.alarms
	], u = new Set(l.filter(({ isWrong: e }) => e).map(({ thing: e }) => e)), d = (e) => !s.has(e) && !u.has(e.thing), f = o.household.filter(d), p = o.security.filter(d), m = pv(e, t, p), { needs: h, silent: g } = hy(e, t, f, i, a), _ = m.alarms.filter(({ isPending: e }) => e), ee = yv(m), te = h.length + g.length > 0, ne = _.length + ee.length > 0, re = new Map(f.flatMap(({ thing: e }) => e.facts.map(({ id: t }) => [t, e]))), ie = /* @__PURE__ */ new Set(), ae = ({ thing: e }) => !ie.has(e) && !!ie.add(e), oe = (e) => e.map(({ entity: e }) => ({
		entity: e,
		thing: re.get(e)
	})), se = [
		["topic_security", _],
		["needs_you", oe(h)],
		["not_reachable", [...oe(g), ...ee]]
	].map(([e, t]) => [e, t.filter(ae).map(({ entity: e }) => e)]).filter(([, e]) => e.length > 0);
	if (se.length !== 0) return {
		figure: a4(e, t, {
			topic: "home",
			household: f,
			security: p
		}, i, [], a ? { hasHints: !0 } : void 0).figure,
		title: se.length === 1 ? se[0][0] : "devices",
		topic: te ? ne ? "home" : "household" : "security",
		entities: se.flatMap(([, e]) => e),
		saidSilent: _.length + h.length === 0 ? vv(m) : []
	};
}
function s4(e, t, { openings: n }) {
	let r = n.filter(({ isWrong: e }) => e);
	if (r.length === 0) return [];
	let i = r.map(({ areaId: n, name: r }) => xv(e, t, n) ?? r);
	return [{
		figure: `${r.length} ${w(e, "open_now")}`,
		details: [p4(i)]
	}];
}
function c4(e, t, { household: n }, r, i) {
	let { needs: a } = hy(e, t, n, r, i);
	if (a.length === 0) return [];
	let o = (t) => w(e, t === 1 ? "needs_you" : "need_you"), s = new Set(a.map(({ name: e }) => e)), c = p4([...s]);
	return [{
		figure: `${a.length} ${o(a.length)}`,
		details: [c],
		mention: `${o(s.size)}: ${c}`
	}];
}
function l4(e, { household: t }, n, r) {
	let i = new Map([...yv(n), ...a2(e, t, r)].map(({ thing: e, name: t }) => [e, t]));
	return i.size === 0 ? [] : [{
		figure: `${i.size} ${w(e, "not_reachable")}`,
		details: [p4([...i.values()])]
	}];
}
function u4(e, { topic: t, household: n, security: r }, { openings: i, detectors: a, alarms: o }, s, c = !1) {
	let l = (t) => [`${t} ${w(e, "watched")}`], u = bv(o), d = new Set([...n, ...r].map(({ thing: e }) => e)), f = (t) => c ? l(d.size)[0] : w(e, t);
	if (m4({
		topic: t,
		household: n,
		security: r
	}) && s.length > 0) {
		let t = s.map((t) => G(e.states[t], t)), n = [`${w(e, "found_unsure")}: ${p4(t)}`], [r] = l(i.length + a.length);
		return i.length + a.length > 0 ? {
			figure: r,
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
		details: l(i.length)
	} : a.length > 0 ? {
		figure: w(e, "no_danger"),
		details: l(a.length)
	} : {
		figure: u?.place ?? f("all_good"),
		details: u ? [u.name] : []
	};
}
var d4, f4, p4, m4, h4 = e((() => {
	J(), E(), W(), u2(), iy(), d4 = {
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
	}, f4 = (e) => typeof e == "string" && Object.hasOwn(d4, e), p4 = (e) => [...new Set(e)].join(", "), m4 = ({ topic: e, security: t }) => e !== "household" || t.length > 0;
}));
// src/core/hold-place.ts
function g4() {
	let { body: e, documentElement: t } = document, n = window.location.pathname, r = !0, i = () => {
		if (r) {
			r = !1;
			for (let e of v4) window.removeEventListener(e, a);
			--y4 > 0 || (e.style.minHeight = "", t.style.removeProperty("overflow-anchor"));
		}
	}, a = () => {
		window.location.pathname !== n && i();
	};
	e.style.minHeight = `${t.scrollHeight}px`, t.style.setProperty("overflow-anchor", "none"), y4 += 1;
	for (let e of v4) window.addEventListener(e, a);
	return () => void setTimeout(i, _4);
}
var _4, v4, y4, b4 = e((() => {
	_4 = 2e3, v4 = ["location-changed", "popstate"], y4 = 0;
}));
// src/core/dashboard-store.ts
function x4(e, t) {
	if (e instanceof T4) return e;
	let n = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return /not supported/i.test(n) ? new T4("yaml", n, t) : new T4("other", n);
}
async function S4(e) {
	E4 += 1, window.addEventListener("beforeunload", e3);
	try {
		return await e;
	} finally {
		--E4 === 0 && window.removeEventListener("beforeunload", e3);
	}
}
function C4(e, t, n) {
	let r = S4((t3.get(t) ?? Promise.resolve()).then(() => w4(e, t, n)));
	return t3.set(t, r.catch(() => void 0)), r;
}
async function w4(e, t, n) {
	let r;
	try {
		if (!e.callWS) throw new T4("other", w(e, "no_connection"));
		let i = () => new T4("other", w(e, "no_answer")), a = await s_(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), i), o = Tg(a);
		if (!o) throw new T4("other", w(e, "not_our_dashboard"));
		let s = n(o.config);
		So(s, e), o.source !== "strategy" && (r = { [t_]: s });
		let c = Eg(e, a, o, s), l = g4();
		try {
			await s_(e.callWS({
				type: "lovelace/config/save",
				url_path: t,
				config: c
			}), i);
		} finally {
			l();
		}
		return h_(t, c), s;
	} catch (e) {
		throw x4(e, r);
	}
}
var T4, E4, e3, t3, n3, r3 = e((() => {
	l_(), z(), b4(), E(), o_(), E_(), T4 = class extends Error {
		constructor(e, t, n) {
			super(t), this.reason = e, this.block = n;
		}
	}, E4 = 0, e3 = (e) => e.preventDefault(), t3 = /* @__PURE__ */ new Map(), n3 = (e, t, n) => C4(e, t, ({ popups: e, ...t }) => {
		let r = n(e);
		return r ? {
			...t,
			popups: r
		} : t;
	});
}));
// src/core/settings-edit.ts
function i3(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !h3(e)));
}
function a3(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) h3(n[e]) && delete n[e];
	return n;
}
function o3(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(cc(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return cc(e, {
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
function s3(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) h3(r[e]) && delete r[e];
	return a3(e, { rooms: i3({
		...e.rooms,
		[t]: r
	}) });
}
function c3(e, t) {
	return a3(e, { views: t(y3(e.views)) });
}
function l3(e, t, n) {
	if (!e.bar || t === n) return e;
	let r = (e = []) => e.flatMap((e) => e === t ? n === void 0 ? [] : [n] : [e]);
	return b3(e, {
		hide: r(e.bar.hide),
		order: r(e.bar.order)
	});
}
function u3(e, t, n = es(e.views[t], t)) {
	return l3(c3(e, (e) => e.filter((e, n) => n !== t)), n);
}
function d3(e, t, n, r = es(e.views[t], t)) {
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
	}, o = es(i[t], t);
	return !("path" in n) || S3(e, t, o) ? a : l3(a, r, o);
}
function f3(e, t, n, r) {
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
function p3(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = i3(t[e] ?? {});
		h3(n) ? delete t[e] : t[e] = n;
	}
	return a3(e, { popups: t });
}
function m3(e, t, n) {
	if (C3(t, n)) return e;
	let r = n === void 0 && I(t);
	if (!I(n) && !r) return n;
	let [i, a, o] = [
		e,
		t,
		n
	].map((e) => I(e) ? e : {}), s = Object.fromEntries(Object.keys({
		...i,
		...o
	}).map((e) => [e, m3(i[e], a[e], o[e])]).filter(([, e]) => e !== void 0));
	return r && h3(s) ? void 0 : s;
}
var h3, g3, _3, v3, y3, b3, x3, S3, C3, w3, T3 = e((() => {
	z(), V(), O(), h3 = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0, g3 = (e, t = []) => e.map((e) => t.find((t) => L(t) === e) ?? e), _3 = (e, t) => a3(e, { hide: g3(t, e.hide) }), v3 = (e, t) => a3(e, { hints: i3({
		...e.hints,
		leave_out: g3(t, e.hints?.leave_out)
	}) }), y3 = (e = []) => e.map((e, t) => ({
		...e,
		path: es(e, t)
	})), b3 = (e, t) => a3(e, { bar: i3({
		...e.bar,
		...t
	}) }), x3 = (e) => b3(e, { order: void 0 }), S3 = (e, t, n) => ["home", ...Object.values(D)].includes(n) || (e.views ?? []).some((e, r) => r !== t && es(e, r) === n), C3 = (e, t) => JSON.stringify(e) === JSON.stringify(t), w3 = (e, t, n) => m3(e, t, n);
}));
// src/core/yaml.ts
function E3(e) {
	return typeof e == "string" ? t6.test(e) && !n6.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
function e6(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${E3(e)}`;
	if (r6(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${e6(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !r6(r) ? `${t}${E3(e)}:
${e6(r, n)}` : `${t}${E3(e)}: ${e6(r)}`).join("\n");
}
var t6, n6, r6, i6 = e((() => {
	t6 = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, n6 = /^(true|false|null|yes|no|on|off|y|n)$/i, r6 = (e) => Object.keys(e).length === 0;
})), a6, o6, s6, c6, l6, u6, d6 = e((() => {
	a6 = "fhPopup", o6 = 300, s6 = (e) => typeof e == "object" && !!e && a6 in e, c6 = Promise.resolve(), l6 = 0, u6 = class {
		constructor(e) {
			this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
				s6(e.state) || this.onBack();
			};
		}
		async enter() {
			this.isEntered = !0, l6 += 1, await c6, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
		}
		leave() {
			return !this.isEntered || (this.isEntered = !1, --l6, window.removeEventListener("popstate", this.onPopState), !s6(window.history.state)) || (c6 = new Promise((e) => {
				let t = () => {
					window.removeEventListener("popstate", t), clearTimeout(n), e();
				}, n = setTimeout(t, o6);
				window.addEventListener("popstate", t);
			}), window.history.back()), c6;
		}
		mark() {
			this.isEntered && !s6(window.history.state) && window.history.pushState({ [a6]: !0 }, "");
		}
	};
})), 
// src/core/surfaces.ts
f6, p6 = e((() => {
	x(), f6 = l`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
})), 
// src/popup/frame-styles.ts
m6, h6 = e((() => {
	x(), p6(), m6 = l`
  dialog {
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - 48px));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${f6}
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
})), g6, _6, v6 = e((() => {
	x(), r3(), E(), T3(), i6(), d6(), n1(), o1(), h6(), g6 = (e) => e instanceof Error ? e.message : String(e), _6 = class extends b {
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
				r1,
				m6,
				a1,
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
			super(), this.urlPath = null, this.path = "", this.backButton = new u6(() => this.requestClose()), this.onUnload = (e) => e.preventDefault(), this.onNavigate = () => {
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
				this.message = g6(e);
			}
		}
		updated() {
			this.isConnected && this.isChanged ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload);
		}
		render() {
			let { hass: e } = this;
			return e ? v`<dialog aria-labelledby="title" @close=${this.onClose} @cancel=${this.onCancel}>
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
    </dialog>` : y;
		}
		onChange(e) {
			e.stopPropagation();
			let { config: t } = e.detail, n = JSON.stringify(t) === JSON.stringify(this.opened);
			this.edited = n ? void 0 : t;
		}
		footer(e) {
			return this.isAsking ? v`<div class="footer" role="alert">
        <p class="problem">${w(e, "discard_question")}</p>
        <div class="row">
          <button class="keep" @click=${() => this.isAsking = !1}>
            ${w(e, "keep_editing")}
          </button>
          <button class="discard" @click=${() => this.remove()}>${w(e, "discard")}</button>
        </div>
      </div>` : v`<div class="footer">
      ${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.yaml ? v`<pre tabindex="0">${this.yaml}</pre>` : y}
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
					await C4(e, this.urlPath, (e) => w3(e, t, n)), this.remove();
				} catch (t) {
					let n = t instanceof T4 ? t.block : void 0;
					this.message = n ? w(e, "yaml_settings") : `${w(e, "save_failed")}: ${g6(t)}`, n && (this.yaml = e6(n));
				} finally {
					this.isSaving = !1;
				}
			}
		}
	};
})), 
// src/cards/notice.ts
y6, b6, x6 = e((() => {
	x(), E(), y6 = l`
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
`, b6 = (e, t) => v`<div class="surface notice" lang=${C(e)}>${w(e, t)}</div>`;
}));
async function S6(e, t) {
	let n = t.map((e) => {
		let t = {
			check: tb.get(e)?.check,
			isAsking: !0,
			askAt: 0
		};
		return tb.set(e, t), {
			id: e,
			entry: t
		};
	}), [r, ...i] = await Promise.all([C6(e, t), ...n.map(({ id: t, entry: n }) => n.check?.automations ?? T6(e, t, n))]);
	n.forEach(({ id: e, entry: t }, n) => {
		t.check = {
			...r ? r(e) : t.check,
			automations: i[n]
		}, t.isAsking = !1, t.askAt = Date.now() + (r ? E6 : eb);
	});
	for (let e of [...nb]) e();
}
async function C6(e, t) {
	let n = Date.now(), r = {
		type: "history/history_during_period",
		start_time: (/* @__PURE__ */ new Date(n - 7 * rv)).toISOString(),
		entity_ids: t,
		minimal_response: !0,
		no_attributes: !0
	};
	try {
		let t = await s_(e.callWS(r), ib);
		return (e) => w6(e, I(t) ? t[e] : void 0, n);
	} catch (e) {
		console.warn("Full House: the history of the people could not be read", e);
	}
}
function w6(e, t, n) {
	let r = (Array.isArray(t) ? t : []).filter(I).map(({ s: t, lu: n }) => ({
		isHome: w0(e, String(t)),
		at: Number(n) * 1e3
	})).filter(({ isHome: e, at: t }) => e !== void 0 && Number.isFinite(t));
	return r.length === 0 ? {} : {
		changes: r.filter(({ isHome: e }, t) => t > 0 && e !== r[t - 1].isHome).length,
		days: (n - r[0].at) / rv
	};
}
async function T6(e, t, { check: n }) {
	if (n) return;
	let r = {
		type: "search/related",
		item_type: "entity",
		item_id: t
	};
	try {
		let t = await s_(e.callWS(r), ib), n = I(t) ? t.automation : void 0;
		return Array.isArray(n) ? n.length : 0;
	} catch {}
}
var E6, eb, tb, nb, rb, ib, ab = e((() => {
	l_(), z(), fv(), E6 = 36e5, eb = 3e5, tb = /* @__PURE__ */ new Map(), nb = /* @__PURE__ */ new Set(), rb = (e, t) => e.callWS ? tb.get(t)?.check : {}, ib = () => /* @__PURE__ */ Error("no answer");
})), 
// src/cards/presence-check.ts
ob, sb = e((() => {
	ab(), ob = class {
		constructor(e, t) {
			this.host = e, this.idsOf = t, this.checks = (e) => this.host.hass && rb(this.host.hass, e), e.addController(this);
		}
		hostConnected() {
			this.stop = (
			// src/core/topics/presence-store.ts
			function(e) {
				return nb.add(e), () => nb.delete(e);
			})(() => this.host.requestUpdate());
		}
		hostUpdated() {
			let { hass: e } = this.host;
			e && function(e, t) {
				if (!e.callWS) return;
				let n = Date.now(), r = t.filter((e) => {
					let t = tb.get(e);
					return !t || !t.isAsking && n >= t.askAt;
				});
				r.length > 0 && S6(e, r);
			}(e, this.idsOf(e));
		}
		hostDisconnected() {
			this.stop?.();
		}
	};
})), 
// src/cards/header-card.ts
cb, lb, ub, db, fb, pb, mb, hb, gb, _b, vb = e((() => {
	x(), tg(), Sg(), V(), E(), W(), s0(), Cs(), l0(), F(), C0(), bi(), fv(), iy(), i4(), h4(), p2(), v6(), $(), x6(), sb(), cb = [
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
	], lb = [
		"temperature",
		"humidity",
		"presence"
	], ub = [...cb, ...lb], db = {
		night: "good_night",
		morning: "good_morning",
		day: "good_afternoon",
		evening: "good_evening"
	}, fb = (e) => db[_i(e)], pb = "mdi:window-open-variant", mb = (e) => ({
		name: "all_good",
		icon: "mdi:check-circle-outline",
		kind: "cover",
		text: w(e, "all_good")
	}), hb = (e, t, n) => n.rooms.flatMap(t).filter((t) => Tc(e.states[t])), gb = class extends Q {
		static {
			this.styles = [
				Z,
				y6,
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
			super(), this.hintsBelow = new xg(this), this.presence = new ob(this, (e) => this.hasPeople ? uv(lv(this.discovery(e))) : []), new Y(this);
		}
		static getStubConfig() {
			return {};
		}
		static getConfigElement() {
			return u5("header");
		}
		setConfig(e) {
			us(e, {
				room: "text",
				title: "text",
				hide_date: "flag",
				hide_chips: { listOf: ub }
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
				this.restoreFrame = _0(this);
			}
		}
		get hasChips() {
			let { room: e, hide_chips: t } = this.config ?? {};
			return (e ? lb : cb).some((e) => !t?.includes(e));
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
				...d2(e, r.items.household),
				...d2(e, r.building),
				...gv(r),
				...this.hasPeople ? dv(lv(r)) : []
			];
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return y;
			let n = t.room ? e.areas[t.room] : void 0;
			if (t.room && !n) return b6(e, "room_unknown");
			let r = this.home(e).rooms.find((e) => e.id === t.room), i = /* @__PURE__ */ new Date(), a = w(e, fb(i.getHours())), o = e.user?.name?.split(" ")[0], s = t.title || r?.name || n?.name || (o ? `${a}, ${o}` : a), c = new Intl.DateTimeFormat(C(e), {
				weekday: "long",
				day: "numeric",
				month: "long"
			}).format(i), l;
			return !n && this.hasChips ? l = this.homeChips(e) : r && (l = this.roomChips(e, r)), v`<div class="top">
        <h1>${s}</h1>
        ${this.settings(e)}
      </div>
      ${n || t.hide_date ? y : v`<div class="label date">${c}</div>`}
      ${l ? this.chipRow(e, l) : y}`;
		}
		settings(e) {
			if (this.isAutomatic || this.preview || !e.user?.is_admin) return y;
			let { answer: t } = this;
			if (typeof t != "object" || !t.config || t.source === "strategy") return y;
			let { config: n } = t;
			return v`<button
      class="settings"
      aria-label=${w(e, "dashboard_settings")}
      title=${w(e, "dashboard_settings")}
      @click=${() => (
			// src/strategy/settings-dialog.ts
			function(e, t, n) {
				if (e1().querySelector("fh-settings-dialog")) return;
				let r = document.createElement("fh-settings-dialog");
				Object.assign(r, {
					hass: e,
					urlPath: t,
					opened: n
				}), e1().appendChild(r);
			})(e, this.urlPath ?? null, n)}
    >
      <ha-icon icon="mdi:cog-outline"></ha-icon>
    </button>`;
		}
		chipRow(e, t) {
			let n = this.config?.hide_chips ?? [], r = t.filter((e) => !n.includes(e.name));
			return r.length === 0 && n.length > 0 ? y : v`<div class="chips">${r.map((t) => this.chip(e, t))}</div>`;
		}
		chip(e, t) {
			let n = t.widest ? v`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = v`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i, action: a } = t, o = a?.run ?? (i && (() => this.popup(i))), [s, c] = [N(this.dashboard), P(e)], l = t.kind && (s === "lamplight" || s === "rooms") ? t0(ba[t.kind][c], s, c) : "", u = `chip surface ${t.isWarning ? "warning" : ""} ${t.isReserved ? "reserved" : ""}`;
			return o ? v`<button
          class=${u}
          style=${l}
          aria-label=${a?.label ?? y}
          title=${a?.label ?? y}
          ?disabled=${t.isIdle}
          @click=${o}
        >
          ${r}
        </button>` : v`<span class=${u} style=${l}>${r}</span>`;
		}
		lit(e) {
			return hb(e, (e) => e.lights, this.home(e));
		}
		reports(e) {
			let { dashboard: t } = this, n = this.home(e), r = this.discovery(e), { items: i } = r, a = lc(e, n), { isQuietButOpen: o } = a4(e, t, {
				topic: "home",
				...i
			}, /* @__PURE__ */ new Date()), s = o ? void 0 : this.untold(e, r), c = s && this.deviceChip(e, s), l = (t) => H(e, t) !== void 0, u = (t) => Tc(e.states[t]), d = gv(r);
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
					isGoodButOpen: o && s.length + a.length === 0 && [...n.problems, ...i].every(l) && a4(e, t, f, /* @__PURE__ */ new Date()).isQuiet && d.every((t) => H(e, t) === "off")
				};
			}
			let f = pv(e, t, i.security), { openings: p } = f, m = mv(e, f).flatMap(({ entities: e }) => e), h = d.filter((e) => !l(e)), g = [...vv(f), ...h], _ = this.config?.hide_chips?.includes("device"), ee = new Set(_ ? [] : s?.saidSilent);
			return {
				problems: m,
				openings: [..._v(f), ...d.filter(u)],
				batteries: a,
				rest: c,
				isGoodButOpen: o && m.length + a.length + h.length === 0,
				operable: p.some(({ canOperate: e }) => e) ? {
					total: p.length + d.length,
					silent: g,
					isSilenceSaid: g.every((e) => ee.has(e)),
					hasUnreachable: h.length > 0 || p.some(({ isUnreachable: e }) => e)
				} : void 0
			};
		}
		topicsWithTile({ layout: e }) {
			let t = this.isAutomatic ? "unknown" : this.answer;
			if (t === "pending") return;
			let n = typeof t == "object" ? t.byHand?.topicTiles : void 0;
			return n ? [...n].filter(f4) : e.tiles.map(({ topic: e }) => e);
		}
		untold(e, t) {
			let n = this.topicsWithTile(t);
			return n && o4(e, this.dashboard, t, n, /* @__PURE__ */ new Date(), this.hasHintsCard);
		}
		deviceChip(e, { figure: t, title: n, topic: r, entities: i }) {
			let { icon: a } = d4[r];
			return {
				name: "device",
				icon: a,
				text: t,
				target: {
					title: T(w(e, n)),
					icon: a,
					entities: i
				}
			};
		}
		homeChips(e) {
			let t = this.home(e), n = this.lit(e), r = this.reports(e), { problems: i, openings: a, batteries: o, rest: s, isGoodButOpen: c, operable: l } = r, u = [], d = (t, n, r, i, a) => {
				if (i.length === 0) return;
				let o = w(e, n);
				u.push({
					name: t,
					icon: r,
					kind: a,
					isWarning: a === void 0,
					text: `${i.length} ${o}`,
					target: {
						title: T(o),
						icon: r,
						entities: i,
						kind: a
					}
				});
			}, f = t.weather ? e.states[t.weather] : void 0, p = f?.attributes.temperature;
			f && typeof p == "number" && u.push({
				name: "weather",
				icon: _b[f.state] ?? "mdi:weather-partly-cloudy",
				kind: "media",
				text: `${rl(e, p)} ${e.formatEntityState?.(f) ?? ""}`.trim(),
				target: { entityId: f.entity_id }
			});
			let { hasHintsCard: m } = this;
			m && this.hintsBelow.isBelow && u.push(this.hintsChip(e)), m || d("problems", "problem", "mdi:alert-outline", i), u.push(...this.lightsChip(e, n)), l ? u.push(this.openingsChip(e, r, l)) : d("openings", "open_now", pb, a, "cover"), s && u.push(s), m === !1 && d("batteries", "battery_low", "mdi:battery-alert-variant-outline", o);
			let h = c && a.length === 0;
			return !l && h && !m && u.push(mb(e)), this.hasPeople && u.push(...this.peopleChip(e)), c0(e) && u.push({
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
				...mb(e),
				isReserved: !h
			}), u;
		}
		openingsChip(e, { openings: t, isGoodButOpen: n }, { total: r, silent: i, isSilenceSaid: a, hasUnreachable: o }) {
			let s = w(e, "open_now"), c = w(e, "not_reachable"), l = this.config?.hide_chips?.includes("all_good"), u = n && !l, d = "8".repeat(String(r).length), f = [
				`${d} ${s}`,
				...u || this.hasHintsCard && !l ? [w(e, "all_good")] : [],
				...o ? [`${d} ${c}`] : []
			].join("\n");
			if (u && t.length === 0) return {
				...mb(e),
				widest: f
			};
			let p = t.length === 0 && !a, m = p ? c : s, h = p ? "mdi:help-circle-outline" : pb, g = p ? i : t;
			return {
				name: "openings",
				icon: h,
				kind: "cover",
				text: `${g.length} ${m}`,
				widest: f,
				isIdle: g.length === 0,
				target: {
					title: T(m),
					icon: h,
					entities: g,
					kind: "cover"
				}
			};
		}
		peopleChip(e) {
			let t = cv(e, this.discovery(e), this.presence.checks), n = function(e, t) {
				let n = (e) => t.filter(({ is: t }) => t === e).length, [r, i] = [n("home"), n("unsure")];
				if (!(i === t.length || n("checking") > 0)) {
					if (t.length === 1) {
						let { id: n } = t[0].person;
						return `${G(e.states[n], n)} ${w(e, r ? "at_home" : "away")}`;
					}
					return i > 0 ? `${r} ${w(e, "at_home")} · ${i} ${w(e, "unsure")}` : r > 0 ? `${r} ${w(e, "at_home")}` : w(e, "nobody_home");
				}
			}(e, t), r = t.length === 1 ? "mdi:account-outline" : "mdi:account-multiple-outline";
			return n ? [{
				name: "people",
				icon: r,
				kind: "cover",
				text: n
			}] : [];
		}
		hintsChip(e) {
			let [t, n] = [this.home(e), this.discovery(e)], { length: r } = w2({
				hass: e,
				config: this.dashboard,
				home: t,
				discovery: n,
				now: /* @__PURE__ */ new Date()
			}), i = [r, w(e, r === 1 ? "hint" : "hints")].join(" "), a = "8".repeat(String(e4(t, n)).length);
			return {
				name: "hints",
				icon: "mdi:bell-alert-outline",
				isWarning: r > 0,
				text: i,
				widest: [a, w(e, "hints")].join(" "),
				isIdle: r === 0,
				action: {
					label: i,
					run: () => bg()?.showHints()
				}
			};
		}
		lightsChip(e, t) {
			let n = this.home(e).rooms.flatMap((e) => e.lights).length;
			if (n === 0) return [];
			let r = "mdi:lightbulb-group-outline", i = w(e, t.length === 1 ? "light_on" : "lights_on");
			return [{
				name: "lights",
				icon: r,
				text: `${t.length} ${i}`,
				widest: `${"8".repeat(String(n).length)} ${w(e, "lights_on")}`,
				isIdle: t.length === 0,
				kind: "light",
				target: {
					title: T(i),
					icon: r,
					entities: t,
					kind: "light",
					allOff: !0
				}
			}];
		}
		roomChips(e, t) {
			let n = [], r = al(e, t.temperature);
			r !== void 0 && t.temperature && n.push({
				name: "temperature",
				icon: "mdi:thermometer",
				kind: "media",
				text: rl(e, r),
				target: { entityId: t.temperature }
			});
			let i = al(e, t.humidity);
			i !== void 0 && t.humidity && n.push({
				name: "humidity",
				icon: "mdi:water-outline",
				kind: "media",
				text: `${Math.round(i)} %`,
				target: { entityId: t.humidity }
			});
			let a = t.presence.find((t) => Tc(e.states[t]));
			return a && n.push({
				name: "presence",
				icon: "mdi:motion-sensor",
				kind: "cover",
				text: w(e, "presence_on"),
				target: { entityId: a }
			}), n;
		}
	}, _b = {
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
function yb(e, t, n) {
	let r = U(t), i = xb[r];
	i ? e.callService(r, i, { entity_id: t }) : n();
}
function bb(e, t) {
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
var xb, Sb = e((() => {
	W(), xb = {
		light: "toggle",
		scene: "turn_on",
		script: "turn_on",
		button: "press",
		input_button: "press"
	};
})), Cb, wb, Tb, Eb, e8, t8, n8, r8, i8, a8, o8, s8, c8, l8 = e((() => {
	ni(), Cb = [
		255,
		255,
		255
	], wb = {
		base: [
			255,
			243,
			220
		],
		ground: ["#fff8ea", "#ffeccb"],
		text: "#2a1a08",
		soft: "#3a280c"
	}, Tb = [
		255,
		220,
		168
	], Eb = 1.25, e8 = 5, t8 = [8, 17], n8 = {
		text: "#15181c",
		soft: "#262c33"
	}, r8 = 1.6, i8 = [
		92,
		50,
		8
	], a8 = 62, o8 = 6, s8 = [[.55, 38], [.16, 72]], c8 = (e) => Math.round(e * 1e3) / 1e3;
}));
function u8({ color: e, style: t, mode: n, isLit: r, lamps: i, themeColor: a }) {
	let o = k(e);
	if (!o) return "";
	if (t === "rooms") return (
	// src/core/room-look.ts
	function(e, t, n) {
		let { text: r, soft: i } = h8[t], { base: a, rest: o, lit: s } = p8[t], c = (t, n) => Sr(A(e, t, k(n)), k(i), d8);
		if (!n) {
			let t = c(o, a), n = {
				surface: M(t),
				text: r,
				"text-soft": i,
				"accent-text": r
			};
			return g8({
				...n,
				"icon-rest": _8(e, [t], f8)
			});
		}
		let [l, u] = s.map((e) => c(e, m8[t]));
		return g8({
			"surface-on": `linear-gradient(155deg, ${M(l)}, ${M(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": _8(e, [l, u], f8)
		});
	})(o, n, r);
	if (t !== "lamplight") return "";
	if (!r) return g8({ "icon-rest": _8(o, [k(p8[n].base)], f8) });
	let { surface: s, text: c, soft: l } = function(e, t) {
		let n = t && Sr(t, Cb, r8), { base: r, ground: i, text: a, soft: o } = n ? function(e) {
			let [t, n] = t8.map((t) => M(A(e, t, Cb)));
			return {
				...n8,
				base: Cb,
				ground: [t, n]
			};
		}(n) : wb, s = 1 / Math.max(1, e.filter(Boolean).length / 2);
		return {
			surface: [...e.flatMap((e, t) => {
				let i = e && (n ?? k(e.color));
				if (!i) return [];
				let { brightness: a } = e, c = A(i, a8, r), l = Sr(n ? c : (
				// src/core/lamp-light.ts
				function(e) {
					for (let t = 100; t > 0; t -= e8) {
						let n = A(e, t, Tb);
						if (xr(n, Cb) >= Eb) return n;
					}
					return Tb;
				})(c), k(o), o8).join(", "), u = `${c8(60 + .4 * a)}% ${c8(85 + .5 * a)}%`, d = 1 - (1 - (50 + .35 * a) / 100) ** s, f = [
					`rgba(${l}, ${c8(d)})`,
					...s8.map(([e, t]) => `rgba(${l}, ${c8(d * e)}) ${t}%`),
					`rgba(${l}, 0)`
				];
				return `radial-gradient(${u} at ${i8[t % i8.length]}% -12%, ${f.join(", ")})`;
			}), `linear-gradient(200deg, ${i.join(", ")})`].join(", "),
			text: a,
			soft: o
		};
	}(i, a);
	return g8({
		"surface-on": s,
		"text-on": c,
		"text-soft-on": l,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": c,
		"icon-on": c
	});
}
var d8, f8, p8, m8, h8, g8, _8, v8 = e((() => {
	ni(), l8(), d8 = 4.5, f8 = 3, p8 = {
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
	}, m8 = {
		light: "#ffffff",
		dark: "#23262c"
	}, h8 = {
		light: {
			text: "#15181c",
			soft: "#4b535d"
		},
		dark: {
			text: "#f2f4f6",
			soft: "#c3cad2"
		}
	}, g8 = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), _8 = (e, t, n) => M(t.reduce((e, t) => Sr(e, t, n), e));
})), y8, b8 = e((() => {
	ni();
}));
// src/core/main-room.ts
function x8(e, t) {
	let n = e.room_order?.length ? t[0] : t.reduce((e, t) => S8(t) > S8(e) ? t : e, t[0]);
	return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
		room: e,
		wide: e === n
	}));
}
var S8, C8 = e((() => {
	S8 = (e) => [
		e.lights,
		e.climates,
		e.covers,
		e.media,
		e.devices
	].flat().length;
}));
function w8(e) {
	let t = __(e);
	return typeof t == "object" && t.config || d5;
}
function T8(e) {
	let t = w8(e);
	return x8(t, l5(e, t).rooms).map(({ room: e }) => e);
}
function E8(e) {
	let t = ac(e, w8(e).topics), n = Object.keys(e.states).filter((n) => {
		let r = e.entities[n];
		return !r?.hidden && !r?.entity_category && !t.has(n);
	});
	return n.find((e) => U(e) === "light") ?? n.find((e) => yc.includes(U(e)));
}
var ex, tx, nx = e((() => {
	V(), E(), C8(), E_(), W(), $(), ex = [
		"room",
		"entity",
		"devices",
		"heading",
		"header",
		"active",
		"hints"
	], tx = (e) => ({
		type: `fh-${e}-card`,
		get name() {
			return w({ language: document.documentElement.lang }, `card_${e}_name`);
		},
		get description() {
			return w({ language: document.documentElement.lang }, `card_${e}_description`);
		},
		preview: !0
	});
})), rx, ix, ax, ox, sx, cx, lx, ux = e((() => {
	x(), s0(), Sb(), Cs(), z(), E(), O(), v8(), b8(), F(), W(), $(), x6(), nx(), rx = 3, ix = 5, ax = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, ox = (e) => e.devices.filter((e) => ax.test(e)), sx = (e) => [
		e.lights,
		e.media,
		e.climates,
		e.covers,
		e.openings,
		e.presence
	], cx = (e, t, n) => (
	// src/cards/room-card.ts
	function(e, t, n) {
		let r = (t) => Number(!Tc(e.states[t])), i = sx(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
		return [...a, ...o].slice(0, n);
	})(e, t, n ? ix : rx).map((e) => ({ entity: e })), lx = class extends Q {
		static {
			this.styles = [
				Z,
				y6,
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
			let [t] = T8(e);
			return t ? { room: t.id } : {};
		}
		static getConfigElement() {
			return u5("room");
		}
		setConfig(e) {
			us(e, {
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
				color: fs(i) || t.color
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
				...sx(t).flat(),
				...ox(t),
				...o,
				...a
			].filter((e) => e !== void 0);
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return y;
			let n = this.room(e);
			if (!n) return this.missingRoom(e, t.room);
			t.tap_action || this.answer;
			let r = n.lights.some((t) => Tc(e.states[t])), [i, a] = [N(this.dashboard), P(e)], o = n.lights.map((t) => function(e, t) {
				let n = Tc(e) ? T1(e, "lamplight", t) : void 0;
				return n === void 0 ? void 0 : {
					color: n,
					brightness: el(e) ?? 100
				};
			}(e.states[t], a)), s = u8({
				color: n.color,
				style: i,
				mode: a,
				isLit: r,
				lamps: o,
				themeColor: this.dashboard.theme_color ? function() {
					let e = getComputedStyle(document.documentElement).getPropertyValue("--primary-color").trim();
					return e !== y8?.text && (y8 = {
						text: e,
						color: k(e) ?? (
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
					}), y8.color;
				}() : void 0
			});
			return v`<div class="surface ${r ? "on" : ""}" style=${s} lang=${C(e)}>
      ${i === "rooms" ? v`<ha-icon class="mark" aria-hidden="true" .icon=${n.icon}></ha-icon>` : y}
      <div class="top">
        <span class="icon">
          <ha-icon .icon=${n.icon}></ha-icon>
        </span>
        <span class="temperature">${this.value(e, n)}</span>
      </div>
      <button class="open cover" @click=${(t) => this.tap(t, e, n)}>
        <span class="name">${n.name}</span>
        ${t.hide_subtitle ? y : v`<span class="label">${this.subtitle(e, n)}</span>`}
      </button>
      ${t.hide_buttons ? y : this.icons(e, n, r)}
    </div>`;
		}
		missingRoom(e, t) {
			let n = "room_missing";
			return t && (n = e.areas[t] ? "room_empty" : "room_unknown"), b6(e, n);
		}
		value(e, t) {
			let { hide_value: n, value_entity: r, value_attribute: i } = this.config;
			if (n) return;
			if (r) return ds(e, r, i);
			let a = al(e, t.temperature);
			return a === void 0 ? void 0 : rl(e, a);
		}
		subtitle(e, t) {
			let { subtitle: n, subtitle_entity: r, subtitle_attribute: i } = this.config;
			return n || (r ? ds(e, r, i) : function(e, t) {
				let n = (t) => t.filter((t) => Tc(e.states[t])), r = n(t.lights).length;
				if (r > 0) return `${r} ${w(e, r === 1 ? "light_on" : "lights_on")}`;
				let i = n(t.climates).map((t) => e.states[t]);
				if (i.length > 0) return w(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
				if (n(t.media).length > 0) return w(e, "media_on");
				let a = n(ox(t)).length;
				return a > 0 ? `${a} ${w(e, a === 1 ? "device_on" : "devices_on")}` : w(e, "all_off");
			}(e, t));
		}
		tap(e, t, n) {
			bb(e.currentTarget, {
				action: this.config.tap_action,
				automatic: () => this.openRoom(t, n),
				openPopup: (e) => e ? this.popup({ entityId: e }) : this.listDevices(t, n)
			});
		}
		openRoom(e, t) {
			let { answer: n } = this;
			(typeof n == "object" ? n.hasRoomPage(t.id) : this.ownDashboard !== void 0) ? _r(this, yr(t.id)) : this.listDevices(e, t);
		}
		listDevices(e, t) {
			let n = tc(t).map(({ title: t, entities: n }) => ({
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
			let { buttons: r, wide: i } = this.config, a = (r ?? []).map((e) => typeof e == "string" ? { entity: e } : e), o = a.length > 0, s = o ? a : cx(e, t, i === !0), c = n && N(this.dashboard) !== "sky" ? "light" : P(e);
			return v`<div class="icons ${o ? "own" : ""}">
      ${s.map((n) => this.icon(e, n, t, c))}
    </div>`;
		}
		icon(e, { entity: t, icon: n, tap_action: r }, i, a) {
			let o = e.states[t], s = N(this.dashboard), c = () => this.popup({ entityId: t });
			return v`<button
      class="device ${dl(t) && Tc(o) ? "active" : ""} ${o ? "" : "missing"}"
      style=${t0(T1(o, s, a, i), s, a)}
      aria-label="${G(o, t)}: ${nl(e, o)}"
      @click=${(n) => {
				o && bb(n.currentTarget, {
					entityId: t,
					action: r,
					automatic: () => yb(e, t, c),
					openPopup: (e = t) => this.popup({ entityId: e })
				});
			}}
      @contextmenu=${(e) => {
				e.preventDefault(), o && c();
			}}
    >
      <ha-icon .icon=${o ? n || Ec(o).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
		}
	};
})), 
// src/cards/editor/descriptions.ts
dx = /* @__PURE__ */ t({ DESCRIPTIONS: () => s5 }), fx, px, mx, hx, gx, _x, vx, yx, bx, xx, Sx, Cx, wx, Tx, Ex, e5, t5, n5, r5, i5, a5, o5, s5, c5 = e((() => {
	s0(), Cs(), ni(), z(), J(), V(), E(), F(), $(), vb(), ux(), b1(), fx = [
		"more-info",
		"navigate",
		"url",
		"perform-action",
		"assist",
		"none"
	], px = ["toggle", ...fx], mx = {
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
	}, hx = (e, t, n) => ({
		name: e,
		label: t,
		helper: n,
		selector: { boolean: {} }
	}), gx = (e) => e.rooms.map(({ id: e, name: t }) => ({
		value: e,
		label: t
	})), _x = (e, t, n, r, i) => {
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
	}, vx = (e, t) => ({ object: {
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
	} }), yx = (e, t) => {
		let n = e[t];
		if (!Array.isArray(n)) return e;
		let r = n.map((e) => typeof e == "string" ? { entity: e } : e);
		return {
			...e,
			[t]: r
		};
	}, bx = (e, t) => {
		let n = fs(e.color ?? t);
		return {
			...e,
			color: typeof n == "string" ? k(n) : void 0
		};
	}, xx = (e) => "color" in e ? {
		...e,
		color: fs(e.color)
	} : e, Sx = (e) => e.color ? [{
		label: "automatic_color",
		icon: "mdi:palette-outline",
		change: { color: void 0 }
	}] : [], Cx = (e, t, n, r) => {
		let [i, a] = [`${r}_entity`, `${r}_attribute`];
		if (!(i in t)) return t;
		let o = e.states[String(t[i])]?.attributes ?? {};
		return String(n[a]) in o ? t : {
			...t,
			[a]: void 0
		};
	}, wx = {
		fields: (e, t, n) => [
			{
				name: "room",
				label: "room",
				helper: "room_note",
				selector: { select: {
					mode: "dropdown",
					options: gx(n)
				} },
				required: !0
			},
			hx("wide", "wide"),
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
			..._x(t, "subtitle_entity", "subtitle_attribute", "subtitle_entity", "subtitle_entity_note"),
			hx("hide_subtitle", "hide_subtitle"),
			..._x(t, "value_entity", "value_attribute", "value_entity", "value_note"),
			hx("hide_value", "hide_value"),
			{
				name: "buttons",
				label: "buttons",
				selector: vx(e, {
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					},
					tap_action: {
						label: "tap",
						helper: "tap_button_note",
						selector: { ui_action: { actions: px } }
					}
				})
			},
			hx("hide_buttons", "hide_buttons"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_room_note",
				selector: { ui_action: { actions: fx } }
			}
		],
		toForm: (e, t, n) => bx(yx(t, "buttons"), n.rooms.find(({ id: e }) => e === t.room)?.color),
		fromForm: (e, t, n) => {
			let r = Cx(e, xx(t), n, "value");
			return Cx(e, r, n, "subtitle");
		},
		actions: (e, t, n) => [...function(e, t, n) {
			if (Array.isArray(t.buttons) && t.buttons.length > 0) return [{
				label: "buttons_automatic",
				icon: "mdi:restore",
				change: { buttons: void 0 }
			}];
			let r = n.rooms.find(({ id: e }) => e === t.room), i = r ? cx(e, r, t.wide === !0) : [];
			return i.length === 0 ? [] : [{
				label: "buttons_take_over",
				icon: "mdi:playlist-edit",
				change: { buttons: i }
			}];
		}(e, t, n), ...Sx(t)]
	}, Tx = {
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
			hx("full_name", "full_name", "full_name_note"),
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
			hx("hide_control", "hide_control", "hide_control_note"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_device_note",
				selector: { ui_action: {
					actions: px,
					default_action: "more-info"
				} }
			}
		],
		toForm: (e, t, n, r) => {
			let i = String(t.entity), a = fo(r) ? "lamplight" : r, o = T1(e.states[i], a, P(e), dc(e, n, i));
			return bx(t, o);
		},
		fromForm: (e, t) => xx(t),
		actions: (e, t) => Sx(t)
	}, Ex = (e) => typeof e == "object" && !!e && Object.keys(e).join() === "entity", e5 = ({ robots: e, entities: t }) => e === !0 && !t, t5 = {
		fields: (e, t) => [
			{
				name: "entities",
				label: "devices",
				selector: vx(e, {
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
				required: !e5(t)
			},
			hx("robots", "robots", "robots_note"),
			hx("full_name", "full_name", "full_name_note")
		],
		toForm: (e, t) => ({
			...yx(t, "entities"),
			robots: e5(t)
		}),
		fromForm: (e, t, n) => {
			if ("robots" in t) return {
				...t,
				entities: t.robots ? void 0 : n.entities ?? []
			};
			if (!("entities" in t)) return t;
			let r = Array.isArray(t.entities) ? y1(t.entities) : [];
			return r.length === 0 && e5(n) ? {
				...t,
				entities: void 0
			} : {
				...t,
				robots: void 0,
				entities: r.map((e) => Ex(e) ? e.entity : e)
			};
		}
	}, n5 = ({ exclude: e }) => Array.isArray(e) ? e.filter(as) : [], r5 = {
		fields: (e, t, n, r) => [{
			name: "areas",
			label: "rooms",
			helper: "areas_note",
			selector: { select: {
				mode: "dropdown",
				multiple: !0,
				options: function(e, t, n) {
					let r = /* @__PURE__ */ new Set([...t.rooms.map(({ id: e }) => e), ...bh(X(e, n)).map(Sh)]);
					return nc(e, n).filter(({ area_id: e }) => r.has(e)).map((e) => ({
						value: e.area_id,
						label: bc(n, e)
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
			exclude: n5(t).map(L)
		}),
		fromForm: (e, t, n) => {
			if (!Array.isArray(t.exclude)) return t;
			let r = new Map(n5(n).map((e) => [L(e), e]));
			return {
				...t,
				exclude: t.exclude.map((e) => r.get(e) ?? e)
			};
		}
	}, i5 = { fields: (e, t, n) => {
		let r = !!t.room, i = (r ? lb : cb).map((t) => ({
			value: t,
			label: w(e, mx[t])
		}));
		return [
			{
				name: "room",
				label: "room",
				helper: "header_room_note",
				selector: { select: {
					mode: "dropdown",
					options: gx(n)
				} }
			},
			{
				name: "title",
				label: "title",
				helper: r ? "as_room" : "greeting_note",
				selector: { text: {} }
			},
			...r ? [] : [hx("hide_date", "hide_date")],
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
	} }, a5 = { fields: () => [{
		name: "heading",
		label: "heading",
		selector: { text: {} },
		required: !0
	}, {
		name: "icon",
		label: "icon",
		selector: { icon: {} }
	}] }, o5 = {
		note: "hints_card_note",
		fields: () => []
	}, s5 = {
		room: wx,
		entity: Tx,
		devices: t5,
		active: r5,
		header: i5,
		heading: a5,
		hints: o5
	};
}));
function l5(e, t) {
	let n = f5.get(t);
	if (n?.hass === e) return n.home;
	if (n && (
	// src/cards/base-card.ts
	function(e, t) {
		if (e.entities !== t.entities || e.devices !== t.devices || e.areas !== t.areas) return !1;
		let n = Object.keys(t.states);
		return n.length !== e.ids.length || n.some((t, n) => t !== e.ids[n]) ? !1 : e.deciding.every(([e, n]) => {
			let r = t.states[e];
			return r === n || m5(r) === m5(n);
		});
	})(n, e)) return n.hass = e, n.deciding = n.deciding.map(([t]) => [t, e.states[t]]), n.home;
	let r = cc(e, t), { entities: i, devices: a, areas: o, states: s } = e, c = Object.keys(s), l = c.filter((e) => p5.test(e)).map((e) => [e, s[e]]);
	return f5.set(t, {
		hass: e,
		entities: i,
		devices: a,
		areas: o,
		ids: c,
		deciding: l,
		home: r
	}), r;
}
async function u5(e) {
	let [{ cardEditor: t }, { DESCRIPTIONS: n }] = await Promise.all([Promise.resolve().then(() => (w1(), x1)), Promise.resolve().then(() => (c5(), dx))]);
	return t(n[e]);
}
var d5, f5, p5, m5, X, Z, h5, g5, Q, $ = e((() => {
	x(), J(), Sg(), V(), O(), o_(), E_(), F(), n1(), d5 = { type: "custom:full-house" }, f5 = /* @__PURE__ */ new WeakMap(), p5 = /^(light|switch|person|group|binary_sensor|device_tracker)\./, m5 = ({ attributes: e }) => [
		e.entity_id,
		e.device_trackers,
		e.source_type,
		e.mac
	].join(";"), X = (e, t) => mh(e, t, l5(e, t)), Z = l`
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
`, h5 = 100, Q = class extends b {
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
			super.connectedCallback(), this.urlPath = Cg(), this.page = window.location.pathname;
			let e = g5?.page === this.page && performance.now() - g5.at < h5;
			this.toggleAttribute("redrawn", e), this.stopListening = u_(this.onAnswer), this.onAnswer(), this.hass && this.config && this.isLookKnown && va(this.hass, this.dashboard);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.(), g5 = {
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
			return e === d5 ? void 0 : e;
		}
		get isAutomatic() {
			return this.ownDashboard !== void 0 && a_(this.ownDashboard);
		}
		get answer() {
			return this.hass ? __(this.hass, this.urlPath) : "pending";
		}
		get hasHintsCard() {
			if (this.isAutomatic) return !0;
			let { answer: e } = this;
			if (e !== "pending") return e === "unknown" ? bg() !== void 0 : !e.byHand || e.byHand.hasHints;
		}
		get dashboard() {
			let { ownDashboard: e } = this;
			return e && this.isAutomatic ? e : m_(e, this.answer) ?? d5;
		}
		get isLookKnown() {
			return this.isAutomatic || this.answer !== "pending";
		}
		home(e) {
			return l5(e, this.dashboard);
		}
		discovery(e) {
			return X(e, this.dashboard);
		}
		roomOf(e, t) {
			return dc(e, this.home(e), t);
		}
		hasPage(e) {
			if (this.isAutomatic) return !0;
			let { answer: t } = this;
			return typeof t != "object" || t.hasPage(e);
		}
		pageButton(e, t, n) {
			return this.hasPage(e) ? v`<button
      class="cover"
      aria-label=${n ?? y}
      @click=${() => _r(this, e)}
    >
      ${t}
    </button>` : v`<div>${t}</div>`;
		}
		popup(e) {
			this.hass && function(e, t, n) {
				t1?.isConnected || (t1 = document.createElement("fh-popup"), e1().appendChild(t1)), t1.hass = e, t1.open(t, n);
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
				i_.delete(e);
			}(this.ownDashboard), this.look = N(this.dashboard), this.hass && (this.isLookKnown && va(this.hass, this.dashboard), this.drawn = this.home(this.hass));
		}
		requestUpdate(e, t) {
			super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
				t1?.isConnected && t1.hass !== e && (t1.hass = e);
			}(this.hass), this.isConnected && this.config && this.isLookKnown && va(this.hass, this.dashboard));
		}
	};
}));
x(), z();
var _5 = l`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--tile-min, max(140px, calc(50% - var(--fh-gap)))), 1fr)
    );
  }
`, v5 = (e, t, n, r = !1) => S(n, L, (n) => {
	let { entity: i, name: a, icon: o } = typeof n == "string" ? { entity: n } : n;
	return v`<fh-entity-card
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
}), y5 = (...e) => v`<div class="devices">${v5(...e)}</div>`;
x(), Cs(), z(), J(), tg(), E(), W(), gg(), $(), x6();
var r = class extends Q {
	static {
		this.styles = [
			Z,
			_5,
			y6,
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
		return u5("active");
	}
	setConfig(e) {
		us(e, {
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
		return bh(this.discovery(e)).filter((e) => this.isChosen(Sh(e)) && !e.entities.some((e) => t.has(e)));
	}
	watched(e) {
		return [...this.machines(e).flatMap(({ entities: e }) => e), ...this.devices(e)];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let { areas: t } = this.config ?? {};
		if (t?.length && !t.some((t) => e.areas[t])) return b6(e, "room_unknown");
		let n = this.machines(e), r = /* @__PURE__ */ new Date(), i = [...n.filter((t) => mg(e, t)), ...n.filter((t) => ig(e, t, r))], a = new Set(i.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), o = this.devices(e).filter((t) => Tc(e.states[t]) && !Cc(e.states[t]) && !a.has(t));
		return i.length + o.length === 0 ? v`<div class="surface empty">${w(e, "nothing_active")}</div>` : v`<div class="devices">
      ${S(i.map(({ program: e }) => e.state), (e) => e, (t) => v`<fh-appliance-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			dashboard: this.ownDashboard
		}}
          ></fh-appliance-card>`)}
      ${v5(e, this.ownDashboard, o, !0)}
    </div>`;
	}
};
// src/components/progress.ts
x();
var x5 = l`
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
function S5(e, t) {
	return t === void 0 ? v`<div class="progress unknown"></div>` : v`<div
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
x(), s0(), Cs(), J(), tg(), F(), gg(), $();
var C5 = class extends Q {
	static {
		this.styles = [
			Z,
			x5,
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
		super(), new Y(this);
	}
	setConfig(e) {
		ls(e, "entity"), us(e, { entity: "entity" }), super.setConfig(e);
	}
	machine(e) {
		return this.config && xh(this.discovery(e), this.config.entity);
	}
	watched(e) {
		return this.machine(e)?.entities ?? [];
	}
	render() {
		let { hass: e } = this, t = e && this.machine(e);
		if (!t) return y;
		let n = /* @__PURE__ */ new Date(), r = ng(e, t, n), { entity: i, name: a, figure: o, detail: s, progress: c, state: l } = r, [u, d] = [N(this.dashboard), P(e)], f = a0(r, e.states[i], u, d, this.roomOf(e, i)), p = hg(e, t, n);
		return v`<div class=${`surface ${l === "unreachable" ? "missing" : ""} ${p ? "on" : ""}`} style=${t0(f, u, d)}>
      <span class="icon"><ha-icon .icon=${r.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: i })}>
        <span class="name">${a}</span>
        <span class="figure">${o}</span>
        <span class="label">${s}</span>
      </button>
      ${t.program?.progress ? S5(a, c) : y}
    </div>`;
	}
};
w1(), x(), Cs(), z(), J(), E(), $(), x6(), nx();
var w5 = 4, T5 = class extends Q {
	static {
		this.styles = [
			Z,
			_5,
			y6,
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
		let [t] = T8(e);
		return { entities: ((t ? [
			t.lights,
			t.devices,
			...tc(t).map((e) => e.entities)
		] : []).find((e) => e.length > 0) ?? [E8(e)].filter((e) => e !== void 0)).slice(0, w5) };
	}
	static getConfigElement() {
		return u5("devices");
	}
	setConfig(e) {
		us(e, {
			entities: "devices",
			robots: "flag",
			full_name: "flag"
		}), e.robots || ls(e, "entities"), super.setConfig(e);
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
		return bh(this.discovery(e)).length > 0 ? this.preview ? b6(e, "no_robots") : y : v`<p lang=${C(e)}>${w(e, "no_devices_left")}</p>`;
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return y;
		let n = this.items(e);
		return n.length === 0 ? t.entities ? b6(e, "devices_missing") : this.withoutRobots(e) : y5(e, this.ownDashboard, n, t.full_name);
	}
}, 
// src/core/pending.ts
E5 = 5e3, e7 = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), E5), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
};
x(), Tm(), W();
var t7 = class extends b {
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
		super(), this.pending = new e7(this), this.checked = !1, this.label = "";
	}
	get isOn() {
		return this.pending.value("on", Number(this.checked)) === 1;
	}
	willUpdate(e) {
		(e.has("checked") || e.has("device")) && this.pending.forget();
	}
	render() {
		return v`<button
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
function n7(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in Cm) || e.state === "unavailable") return !1;
		let n = Cm[t];
		return !n || K(e, wm(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return y;
	let { entity_id: r } = t;
	return v`<fh-switch
    .checked=${wm(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(U(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
x(), s0(), Sb(), Cs(), Tm(), E(), W(), F(), $(), nx();
var r7 = class extends Q {
	constructor(...e) {
		super(...e), this.pending = new e7(this);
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
		let t = T8(e), [n = E8(e) ?? ""] = [...t.flatMap((e) => [...e.lights, ...e.devices]), ...t.flatMap(tc).flatMap((e) => e.entities)];
		return { entity: n };
	}
	static getConfigElement() {
		return u5("entity");
	}
	setConfig(e) {
		ls(e, "entity"), us(e, {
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
		if (!e || !t) return y;
		let n = e.states[t.entity], r = G(n, t.entity), i = this.roomOf(e, t.entity), a = t.name || ou(r, t.full_name ? void 0 : i?.name), [o, s] = [N(this.dashboard), P(e)], c = t0(fs(t.color) ?? T1(n, o, s, i), o, s), l = Cc(n), u = `surface ${l ? "missing" : ""} ${Tc(n) ? "on" : ""}`, d = l || !n || t.hide_control ? y : this.control(e, n, a);
		return v`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${t.icon || Ec(n).icon}></ha-icon></span>
      <button class="text cover" @click=${(e) => this.tap(e)}>
        <span class="name">${a}</span>
        <span class="label">${nl(e, n)}</span>
      </button>
      ${this.isSocket(e, t.entity) ? y : n7(e, n, a)}
      ${d === y ? y : v`<div class="control">${d}</div>`}
    </div>`;
	}
	isSocket(e, t) {
		return U(t) === "switch" && this.discovery(e).sockets.has(t);
	}
	tap(e) {
		let { entity: t, tap_action: n } = this.config, r = (e = t) => this.popup({ entityId: e });
		bb(e.currentTarget, {
			entityId: t,
			action: n,
			automatic: r,
			openPopup: r
		});
	}
	control(e, t, n) {
		switch (U(t.entity_id)) {
			case "light": return tl(t) ? v`<fh-slider
          .value=${el(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${w(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : y;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !K(t, ym.POSITION) ? y : v`<fh-slider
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
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? q.PAUSE : q.PLAY, o = K(t, r ? q.PAUSE | q.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = K(t, q.VOLUME) && c !== void 0;
		return v`${o ? v`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${w(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : y}
    ${l ? v`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${w(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : y}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !K(t, vm.TARGET | vm.RANGE)) return y;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = _m(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return v`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${w(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : rl(e, this.pending.value("temperature", i))}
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
z(), E(), O(), h4();
var i7 = "mdi:calendar-outline", a7 = [
	"household",
	"security",
	"home"
], o7 = (e) => a7.find((t) => D[t] === e);
function s7(e, t, { today: n, tiles: r }) {
	let i = a7.filter((e) => r.some((t) => t.topic === e)), a = (t.views ?? []).map((e, t) => ({
		view: e,
		path: es(e, t)
	}));
	return [
		{
			title: w(e, "bar_home"),
			path: vr,
			icon: "mdi:home-outline"
		},
		...n ? [{
			title: w(e, "today"),
			path: D.today,
			icon: i7
		}] : [],
		...i.map((t) => ({
			title: w(e, d4[t].name),
			path: D[t],
			icon: d4[t].icon
		})),
		...a.filter(({ view: e }) => !e.subview).map(({ view: { title: e, icon: t, visible: n }, path: r }) => ({
			title: e,
			path: r,
			icon: t,
			visible: n
		}))
	];
}
function c7({ topics: e }, t, n) {
	let r = (t) => {
		let n = function(e) {
			if (e === D.today) return ["today"];
			let t = o7(e);
			return t ? t === "home" ? ["household", "security"] : [t] : [];
		}(t);
		return n.length > 0 && n.every((t) => e?.hide?.includes(t));
	};
	return t.filter(({ path: e }) => n(e) && !r(e));
}
function l7({ bar: e }, t) {
	let n = ({ path: t }) => {
		if (t === "home") return -1;
		let n = e?.order?.indexOf(t) ?? -1;
		return n < 0 ? 2 ** 53 - 1 : n;
	};
	return [...t].sort((e, t) => n(e) - n(t));
}
var u7 = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1;
function d7(e, t, n, r) {
	let i = c7(t, n, r).filter((n) => u7(n, e) && !((e) => e !== "home" && t.bar?.hide?.includes(e) === !0)(n.path));
	return i.length < 2 ? [] : l7(t, i);
}
z(), T3();
function f7(e, t, n, r) {
	let i = e.topics?.[t] ?? [];
	if (i.some((e) => L(e) === n) === r) return e;
	let a = r ? [...i, n] : i.filter((e) => L(e) !== n), o = {
		...e.topics,
		[t]: a
	};
	return a.length === 0 && delete o[t], a3(e, { topics: o });
}
var p7 = (e, t) => f7(f7(e, "show", t, !1), "leave_out", t, !0), m7 = (e, t) => f7(e, "leave_out", t, !1);
function h7(e, t, n, r) {
	let i = new Map(Object.entries(e.topics?.[t] ?? {}));
	if (i.get(n) === r) return e;
	r === void 0 ? i.delete(n) : i.set(n, r);
	let a = {
		...e.topics,
		[t]: Object.fromEntries(i)
	};
	return i.size === 0 && delete a[t], a3(e, { topics: a });
}
var g7 = (e, t, n) => h7(e, "presence", t, n), _7 = (e, t, n) => h7(e, "fields", t, n), v7 = (e, t, n) => h7(e, "sources", t, n);
function y7(e, t, n) {
	let r = Object.entries(e.topics?.presence ?? {}).filter(([e, r]) => r === t && e !== n).reduce((e, [t]) => g7(e, t), e);
	return n === void 0 ? p7(r, t) : g7(m7(r, t), n, t);
}
ph(), E();
var b7 = {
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
		things: "people",
		icon: "mdi:account-outline"
	}
}, x7 = {
	left_out: "found_by_user",
	too_many: "found_too_many",
	only_counts: "found_only_counts",
	device_schedule: "found_schedule",
	mirror: "found_mirror",
	service: "found_service",
	default_list: "found_default_list",
	today_gone: "found_today_gone"
}, S7 = {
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
		things: "devices"
	}
}, C7 = Object.fromEntries(Object.entries(b7).map(([e, { things: t }]) => [e, t])), w7 = "found_parts", T7 = "mdi:power-socket-eu", E7 = {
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
}, e9 = "mdi:gauge", t9 = "mdi:monitor", n9 = {
	volume_storage: "class_volume_storage",
	volume: "class_volume",
	volume_flow_rate: "class_volume_flow_rate",
	water: "class_water",
	gas: "class_gas",
	monetary: "class_monetary",
	ph: "class_ph",
	precipitation: "class_precipitation",
	pressure: "class_pressure"
}, r9 = (e = "") => e.startsWith("lawn_mower."), i9 = (e, t) => r9(t) ? "mdi:robot-mower-outline" : b7[e].icon, a9 = (e, { ability: t, entities: n }) => w(e, r9(n[0]) ? "found_mows" : b7[t].text), o9 = (e, t) => w(e, x7[t]).replaceAll("{count}", "20"), s9 = 4;
function c9(e, t) {
	let n = t.length - s9, r = n > 0 ? ` ${w(e, "and_more").replace("{count}", String(n))}` : "";
	return `${t.slice(0, s9).join(", ")}${r}`;
}
ap(), E();
var l9 = {
	ids: [],
	leads: [],
	leave: []
}, u9 = (e) => ({
	type: "field",
	field: e,
	...l9
}), d9 = (e, t) => ({
	type: "source",
	source: e,
	field: t,
	...l9
}), f9 = [
	"technology",
	"environment",
	"energy"
], p9 = {
	clear: "recognised",
	accepted: "accepted",
	open: "suggested",
	left_out: "left_out"
};
function m9(e, t, { fields: { fields: n, candidates: r, leftOut: i } }, { source: a, field: o }) {
	if (a === void 0) {
		let e = n.find((e) => e.name === o);
		return e ? { is: t.topics?.fields?.[e.name] === "leave_out" ? "left_out" : p9[e.status] } : { is: "settled" };
	}
	if (i.some((e) => e.id === a)) return { is: "left_out" };
	let s = n.filter(({ sources: e }) => e.some((e) => e.id === a)), c = s.find((e) => e.name === o) ?? s[0];
	return c ? {
		is: p9[c.status],
		option: c.name
	} : { is: r.some((e) => e.id === a) || o !== void 0 && h9(e, a) ? "suggested" : "settled" };
}
var h9 = (e, t) => e.states[t] !== void 0 || Object.values(e.entities).some(({ entity_id: n, device_id: r, platform: i }) => (r === t || i === t) && e.states[n] !== void 0), g9 = ({ is: e }) => e === "recognised" || e === "accepted", _9 = (e, t, n) => t.map((t) => ({
	label: E7[t].name,
	isPressed: g9(n) && n.option === t,
	change: (n) => v7(n, e, t)
}));
function v9(e, { field: t }, n) {
	if (n.is === "left_out" && !n.option) return { change: (t) => v7(t, e) };
	let r = n.option ?? t;
	return r ? { change: (t) => v7(t, e, r) } : y9(e, n);
}
var y9 = (e, t) => ({
	change: (e) => e,
	asks: _9(e, f9, t)
});
function b9(e, { source: t }, { is: n, option: r }) {
	if (n === "suggested") return w(e, "found_presence_automatic");
	let i = w(e, n === "recognised" ? "found_recognised" : "found_accepted");
	return t !== void 0 && r ? `${w(e, E7[r].name)} · ${i}` : i;
}
nm(), ec(), h4();
var x9 = /* @__PURE__ */ new WeakMap();
function S9(e) {
	let t = x9.get(e);
	if (t) return t;
	let n = {
		rated: new Map(e.rated.flatMap((e) => e.entities.map((t) => [t, e]))),
		doubts: new Set(e.doubts.map(({ entity: e }) => e)),
		leftWhole: new Set(e.rated.filter((e) => C9(e) && e.reasons.includes("left_out")).map(({ thing: e }) => e.id))
	};
	return x9.set(e, n), n;
}
var C9 = ({ ability: e, program: t }) => e === "cleans" || t !== void 0, w9 = ({ layout: e }, t, n) => t === "today" ? e.today && "today" : e.tiles.find((e) => e[t].some((e) => !n || e.thing.id === n.id))?.topic, T9 = (e, t) => e.states[t] !== void 0 && Es.has(e.entities[t]?.platform ?? ""), E9 = ({ layout: e }, { ability: t }) => lp(t) === "today" && !e.today, eS = (e) => e === "fields" ? "found_no_page" : e === "today" || e === "people" ? e : d4[e].name;
z(), nm(), V(), E();
function tS(e, t, n, r) {
	let { type: i, question: a, thing: o, leads: s } = r;
	if (i === "field" || i === "source") return m9(e, t, n, r);
	let c = s[0];
	if (T9(e, c)) return { is: ac(e, t.topics).has(c) ? "left_out" : "shown" };
	if (i === "socket") return n.sockets.has(c) ? { is: "no_switch" } : { is: n.switchable.includes(c) ? "switch" : "settled" };
	let { rated: l, doubts: u, leftWhole: d } = S9(n), f = l.get(c), p = f ? f.ability === "wears" : a === "left_or_used";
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
	return p && d.has(o?.id ?? "") ? { is: "taken" } : f ? f.isShown && !E9(n, f) ? {
		is: "shown",
		...a === "left_or_used" && { isUsed: f.parts?.find(({ sensor: e }) => e === c)?.isUsed === !0 }
	} : { is: "left_out" } : { is: u.has(c) ? "unsure" : "settled" };
}
var nS = (e, t) => (n) => e.reduce(t, n);
function rS(e, t, { type: n, leads: [r = ""] }) {
	let i = S9(t).rated.get(r), a = n === "person" ? "people" : i && w9(t, lp(i.ability), i.thing);
	return a ? `${w(e, "found_now_in")}: ${w(e, eS(a))}` : w(e, "found_now_without_tile");
}
J(), h4();
function iS({ items: { household: e } }, { topicPages: t, hasRobots: n, machines: r }) {
	let i = e.filter(({ ability: e }) => e === "wears" || e === "care"), a = new Set(t.has("household") ? i.map(({ thing: e }) => e) : []);
	return e.filter(({ ability: e, program: t, thing: i }) => a.has(i) || n && e === "cleans" || t !== void 0 && r.has(t.state));
}
// src/core/found/private.ts
function aS(e, { fields: { privateThings: t } }, n) {
	let r = e.entities[n]?.device_id ?? n;
	return [...t].some((e) => e.id === r);
}
var oS = ({ id: e, platform: t }) => e === t, sS = ({ fields: { privateThings: e } }, t) => t.isPrivate || !oS(t) && t.things.some((t) => e.has(t));
z(), ec(), E();
var cS = (e, t, n = e.localize) => n?.(`component.${t}.title`) || t;
function lS(e, t, n = e.localize) {
	let r = e.user?.is_admin ? t.rest : fS(t);
	if (r.length === 0) return;
	let i = (t, n) => w(e, t).replace("{count}", String(n)), a = r.filter(({ platform: e }) => e !== ""), o = dS(r) - dS(a), s = a.length > 0 ? dS(a) : o, c = [`${s} ${w(e, s === 1 ? "further_value" : "further_values")}`];
	return a.length > 0 && c.push(i(a.length === 1 ? "of_integration" : "of_integrations", a.length)), a.length > 0 && o > 0 && c.push(i("and_without_integration", o)), {
		title: c.join(" "),
		get sources() {
			return r.map((t) => pS(e, t, n));
		}
	};
}
function uS(e, { hide: t, topics: n }) {
	let r = R(t), i = new Set(Object.keys(n?.sources ?? {}));
	return new Set(Object.values(e.entities).filter((t) => !t.hidden && !t.entity_category && !r.has(t.entity_id) && !i.has(t.device_id ?? t.entity_id) && e.states[t.entity_id] !== void 0).map(({ platform: e }) => e ?? ""));
}
var dS = (e) => e.reduce((e, { count: t }) => e + t, 0), fS = ({ rest: e, fields: { privateThings: t } }) => t.size === 0 ? e : e.map(({ platform: e, things: n }) => {
	let r = n.filter(({ thing: e }) => !t.has(e));
	return {
		platform: e,
		count: dS(r),
		things: r
	};
}).filter(({ count: e }) => e > 0).sort((e, t) => t.count - e.count);
function pS(e, { platform: t, count: n, things: r }, i) {
	let a = {
		id: t,
		name: t ? cS(e, t, i) : w(e, "without_integration"),
		count: n
	};
	if (!ws.has(t)) {
		let e = ({ facts: e }) => e.some((e) => e.platform === t && !e.category);
		return r.some(({ thing: t }) => e(t)) ? a : {
			...a,
			isFixed: !0
		};
	}
	let o = r.filter(({ thing: e }) => e.facts.some(({ category: e }) => !e)).map((t) => ({
		id: t.thing.id,
		name: su(e, t.thing.facts[0].id),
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
ap(), W();
var mS = [
	"health",
	"development",
	"energy",
	"environment",
	"media"
], hS = ["activity", "health"], gS = 864e5, _S = ["timestamp", "date"], vS = /(^|_)last_sync|^last_update$/, yS = /^\d{4}-\d{2}-\d{2}/, bS = /^\d{4}-\d{2}-\d{2}$/;
function xS(e, t, n, r) {
	let i = n && hS.includes(n) ? gS : 7 * gS, a = new Set(t.values.flatMap(({ entities: e }) => e));
	return t.things.some((t) => {
		let n = wS(e, t);
		return t.facts.some(({ id: t }) => a.has(t) && H(e, t) !== void 0 && ((e) => !(r.getTime() - e >= i))(n ?? SS(e, t)));
	});
}
var SS = (e, t) => Date.parse(e.states[t]?.last_updated ?? e.states[t]?.last_changed ?? ""), CS = ({ domain: e, deviceClass: t, key: n }) => e === "sensor" && _S.includes(t) && vS.test(n);
function wS(e, { facts: t }) {
	let n = t.filter(CS).map(({ id: t }) => H(e, t) ?? "").filter((e) => yS.test(e)).map((e) => Date.parse(bS.test(e) ? `${e}T23:59:59` : e)).filter((e) => !Number.isNaN(e));
	return n.length > 0 ? Math.max(...n) : void 0;
}
var TS = ({ fields: { fields: e, candidates: t } }) => [...e.filter(({ status: e }) => e === "open").flatMap(({ sources: e }) => e), ...t].flatMap(({ values: e, things: t }) => [...e.flatMap(({ entities: e }) => e), ...t.flatMap(({ facts: e }) => e.filter(CS).map(({ id: e }) => e))]);
function ES(e, { fields: { fields: t, candidates: n }, shown: r }, i = /* @__PURE__ */ new Date(), a = /* @__PURE__ */ new Set()) {
	if (!e.user?.is_admin) return [];
	let o = ({ key: t, field: n, source: o }) => a.has(t) ? !0 : n ? n.isNew && n.sources.some((t) => xS(e, t, n.name, i)) : !xf(o).some((e) => r.has(e)) && xS(e, o, void 0, i), s = [...mS.flatMap((e) => t.filter((t) => t.name === e && t.status === "open")).map((e) => ({
		key: `field ${e.name}`,
		field: e
	})), ...n.map((e) => ({
		key: `source ${e.id}`,
		source: e
	}))].filter(o), c = ({ key: e }) => a.has(e), l = Math.max(0, 3 - s.filter(c).length), u = s.filter((e) => !c(e)).slice(0, l);
	return s.filter((e) => c(e) || u.includes(e));
}
z(), E();
var eC = (e, t) => oS(t) ? cS(e, t.platform) : su(e, t.values[0].entities[0]), tC = (e, t, n) => {
	let r = n.map((t) => eC(e, t)), i = w(e, E7[t].name);
	return r.length > 0 ? `${i} · ${c9(e, r)}` : i;
};
function nC({ hass: e, discovery: t, offered: n, now: r }) {
	let i = ES(e, t, r, n);
	for (let { key: e } of i) n.add(e);
	return i.map(({ key: t, field: n, source: r }) => {
		let i = n ? function(e, t) {
			let n = (t, n, r) => w(e, t === 1 ? n : r).replace("{count}", String(t)), r = new Set(t.map(({ platform: e }) => e).filter(Boolean)).size, i = new Set(t.flatMap((e) => e.things)).size;
			return [...r > 0 ? [n(r, "found_sources_one", "found_sources")] : [], n(i, "found_devices_one", "found_devices")].join(", ");
		}(e, n.sources) : function(e, t) {
			let n = t.flatMap((e) => n9[e] ?? []).map((t) => w(e, t)), r = new Intl.ListFormat(C(e), { type: "conjunction" });
			return w(e, "found_measures").replace("{what}", () => r.format(n));
		}(e, r.values.map(({ meaning: e }) => e));
		return {
			key: t,
			group: "suggested",
			name: n ? tC(e, n.name, n.sources) : eC(e, r),
			text: i,
			icon: n ? E7[n.name].icon : e9,
			kind: t,
			things: "found_field_sources",
			shared: i,
			subject: {
				...n ? u9(n.name) : d9(r.id),
				isSuggestion: !0
			},
			isPrivate: n ? n.isPrivate : r.isPrivate,
			hasIntegration: (n ? n.sources : [r]).some(oS)
		};
	});
}
function rC({ hass: e, discovery: t }) {
	return t.fields.fields.filter(({ status: e }) => e === "clear" || e === "accepted").flatMap((n) => n.sources.map((r) => {
		let { name: i, status: a } = n, o = a === "clear" ? "recognised" : "accepted", s = b9(e, { source: r.id }, {
			is: o,
			option: i
		});
		return {
			key: `source ${i} ${r.id}`,
			group: "shown",
			place: "fields",
			name: eC(e, r),
			text: s,
			icon: E7[i].icon,
			kind: `source ${i}`,
			things: "found_field_sources",
			shared: s,
			subject: d9(r.id, i),
			isPrivate: ((e, n) => e.isPrivate || (e.name === "activity" ? n.isPrivate : sS(t, n)))(n, r),
			hasIntegration: oS(r)
		};
	}));
}
function iC({ hass: e, config: t, discovery: n }) {
	let { fields: r, leftOut: i } = n.fields, a = w(e, "found_by_user"), o = e.user?.is_admin === !0, s = {
		group: "left_out",
		text: a,
		things: "found_field_sources",
		shared: a
	};
	return [...r.filter(({ name: e }) => t.topics?.fields?.[e] === "leave_out").map(({ name: t, status: r, sources: i, isPrivate: a }) => {
		let c = r === "left_out" ? i : [], l = o ? c : c.filter((e) => !sS(n, e));
		return {
			...s,
			key: `left field ${t}`,
			name: tC(e, t, l),
			icon: E7[t].icon,
			kind: `left field ${t}`,
			subject: u9(t),
			isPrivate: a || c.length > 0 && l.length === 0,
			hasIntegration: l.some(oS)
		};
	}), ...i.map((t) => ({
		...s,
		key: `left source ${t.id}`,
		name: eC(e, t),
		icon: e9,
		kind: "left source",
		subject: d9(t.id),
		isPrivate: t.isPrivate,
		hasIntegration: oS(t)
	}))];
}
function aC({ hass: e, config: t, discovery: n, chosen: r }) {
	let i = (t, n) => {
		let r = w(e, "found_browser"), i = n ? `${r} · ${w(e, "found_chosen")}` : r;
		return {
			key: `browser ${t[0]}`,
			group: n ? "shown" : "left_out",
			name: su(e, t[0]),
			text: i,
			icon: t9,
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
		if (!T9(e, t) || a.has(t)) continue;
		let n = e.entities[t]?.device_id ?? t;
		o.set(n, [...o.get(n) ?? [], t]);
	}
	return [...[...o.values()].map((e) => i(e, !0)), ...n.browsers.map((e) => i([e], !1))];
}
hm(), E(), fv();
var oC = {
	unknown: "found_source_unknown",
	stale: "found_source_stale",
	jumpy: "found_source_jumpy",
	no_history: "found_source_no_history"
}, sC = (e) => e.filter(Boolean).join(" · "), cC = (e, t) => G(e.states[t], t);
function lC(e, t, n, r) {
	return r === n.id ? w(e, "found_person_itself") : !e.user?.is_admin && aS(e, t, r) ? w(e, "found_private_device") : cC(e, r);
}
function uC(e, t, n, r) {
	let { presence: i, layout: a } = t, o = w(e, "found_person"), s = i.persons.find((e) => e.id === r);
	if (!s || !a.people.includes(r)) return sC([o, w(e, "found_by_user")]);
	let c = tv(e, s, i, n, /* @__PURE__ */ new Date());
	return c.is === "checking" ? sC([o, w(e, "found_checking")]) : sC([
		o,
		c.source ? sC([`${w(e, "found_source")}: ${lC(e, t, s, c.source.id)}`, ...fC(e, s, c.source, dC(s, c))]) : sC([w(e, c.isDisputed ? "found_disputed" : "not_sure"), s.chosen && w(e, "found_chosen")]),
		...c.read.map((n) => {
			let r = pC(e, c, n);
			return r && `${lC(e, t, s, n.id)}: ${r}`;
		})
	]);
}
var dC = ({ trackers: e }, { read: t }) => t.filter(({ id: t, problem: n }) => !n && e.includes(t)).length > 1;
function fC(e, t, { id: n, isUsed: r, changes: i = 0 }, a) {
	if (t.chosen !== void 0) return [w(e, "found_chosen")];
	let o = t.helpers.find((e) => e.id === n), s = [o && w(e, o.members.length > 0 ? "found_combines" : "found_helper"), r && w(e, "found_used")].filter((e) => typeof e == "string");
	return s.length > 0 ? s : [a ? w(e, "found_agreed") : w(e, "found_steady").replace("{count}", String(i))];
}
function pC(e, { isDisputed: t }, { problem: n, isHome: r, changes: i }) {
	return n ? w(e, oC[n]).replace("{count}", String(i)) : t ? w(e, r ? "at_home" : "away") : void 0;
}
z(), J(), nm(), ph(), E(), iy(), py();
function mC(e, t, n, r, i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Date()) {
	let o = {
		hass: e,
		config: t,
		discovery: n,
		index: S9(n),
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
			for (let a of t.rated.flatMap((t) => _C(e, t))) {
				let t = xC(e, a);
				if (t) {
					i.push(wC(e, a, t));
					continue;
				}
				let { ability: o, thing: s, entities: c, isShown: l } = a, u = lp(o), d = u === "today" ? c[0] : "", f = !l && n.leftWhole.has(s.id) && vC(a), p = [
					u,
					s.id,
					d,
					l,
					f || EC(e, a)
				].join(" ");
				r.set(p, [...r.get(p) ?? [], a]);
			}
			return [...i, ...[...r.values()].map((t) => function(e, t) {
				let { hass: n, discovery: r, chosen: i } = e, [a, ...o] = [...t].sort((e, t) => Number(yC(t)) - Number(yC(e))), { thing: s, ability: c } = a, l = lp(c), u = tw(r, a), d = a.program?.state ?? a.entities[0], f = a.isShown && !E9(r, a), p = TC(r, a), m = EC(e, a), h = C9(a), g = h && !a.isShown ? t.filter(({ parts: e }) => !e) : t, _ = hC([...g, ...u].flatMap(({ entities: e }) => e)), ee = h && !f ? [a] : [a, ...o], te = hC(ee.map((e) => a9(n, e))), ne = _.some((e) => i.has(e)), re = f ? ne && w(n, "found_chosen") : m && o9(n, m), ie = f && c === "events" && !ne && w(n, "found_counting"), ae = _.length === 1 || !d.startsWith("binary_sensor."), oe = l === "household" || !ae ? su(n, d) : G(n.states[d], d);
				return {
					key: `${l} ${f} ${d}`,
					group: f ? "shown" : "left_out",
					topic: l,
					name: oe,
					text: gC([
						...hC(ee.map((e) => nw(n, e))),
						f && SC(e, s, d),
						ie,
						re
					]),
					icon: i9(c, d),
					kind: [
						l,
						f,
						...t.map((e) => e.ability),
						m,
						ie
					].join(" "),
					things: C7[c],
					shared: gC([
						...te,
						ie,
						!f && re
					]),
					subject: p ? void 0 : {
						type: "device",
						thing: s,
						ids: _,
						leads: hC([d, ...[...g, ...u].flatMap(ew)]),
						leave: h ? hC([d, ...[...o.filter(({ ability: e }) => e !== "wears"), ...u].flatMap(({ entities: e }) => e)]) : _
					}
				};
			}(e, t))];
		}(o).filter(({ topic: e }) => !s.has(e)),
		...function(e, t, n) {
			let { presence: r, layout: i } = t, a = w(e, "found_person"), o = r.persons.map((r) => {
				let { id: o } = r, s = i.people.includes(o), c = function(e, t, n) {
					let r = [.../* @__PURE__ */ new Set([...mm(n), ...n.chosen ? [n.chosen] : []])].map((r) => ({
						id: r,
						name: lC(e, t, n, r)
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
					name: cC(e, o),
					text: uC(e, t, n, o),
					longest: s ? function(e, t, n, r, i) {
						let { combined: a } = r.presence, o = (e) => e.reduce((e, t) => t.length > e.length ? t : e, ""), s = n.flatMap(({ id: n }) => {
							let o = `${w(e, "found_source")}: ${lC(e, r, t, n)}`, s = {
								id: n,
								isUsed: a.has(n) || (i(n)?.automations ?? 0) > 0,
								changes: i(n)?.changes
							}, c = {
								...t,
								chosen: void 0
							};
							return [sC([o, w(e, "found_chosen")]), ...[!0, !1].map((t) => sC([o, ...fC(e, c, s, t)]))];
						}), c = n.map(({ id: n }) => {
							let { changes: a, days: s } = i(n) ?? {}, c = [.../* @__PURE__ */ new Set([
								"unknown",
								...T0(e, n) ? ["stale"] : [],
								...i(n) ? [ev({
									changes: a,
									days: s
								})] : []
							])].map((t) => pC(e, { isDisputed: !0 }, {
								problem: t,
								isHome: !1,
								changes: a
							}));
							return `${lC(e, r, t, n)}: ${o(c.map((e) => e ?? ""))}`;
						});
						return sC([
							w(e, "found_person"),
							o([
								...s,
								w(e, "found_disputed"),
								sC([w(e, "not_sure"), w(e, "found_chosen")])
							]),
							...c
						]);
					}(e, r, c, t, n) : void 0,
					icon: i9("person"),
					kind: `person ${s}`,
					things: C7.person,
					shared: s ? a : sC([a, w(e, "found_by_user")]),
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
				name: cC(e, t)
			}));
			if (s.length === 0) return o;
			let c = [...r.asked, ...r.dismissed].map((t) => {
				let n = r.asked.includes(t), i = w(e, n ? "found_presence_asked" : "found_by_user");
				return {
					key: `presence ${t}`,
					group: n ? "unsure" : "left_out",
					name: cC(e, t),
					text: i,
					icon: i9("person"),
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
		...rw(o).filter(({ topic: e }) => !s.has(e)),
		...[...n.sockets, ...n.switchable].map((e) => iw(o, e)),
		...l.filter((e) => s.has(e) && aw(n, e)).map((t) => function(e, t) {
			let n = w(e, "found_topic_hidden");
			return {
				key: `hidden ${t}`,
				group: "left_out",
				name: w(e, eS(t)),
				text: n,
				icon: "mdi:eye-off-outline",
				kind: `hidden ${t}`,
				things: "devices",
				shared: n
			};
		}(e, t)),
		...ow(o),
		...nC(o),
		...rC(o),
		...iC(o),
		...aC(o)
	], { privateThings: f } = n.fields, p = ({ isPrivate: t, subject: r }) => e.user?.is_admin === !0 || !(t || r?.thing && f.has(r.thing) || r?.ids.some((t) => aS(e, n, t))), m = [
		"suggested",
		"shown",
		"unsure",
		"sockets",
		"left_out"
	], h = ({ group: e, topic: t, place: n }) => m.indexOf(e) * 100 + (e === "shown" ? u.indexOf(n) * 10 + l.indexOf(t) : 0);
	return d.filter(p).map((e) => e.group === "shown" && !e.place && e.topic ? {
		...e,
		place: w9(n, e.topic, e.subject?.thing)
	} : e).sort((e, t) => h(e) - h(t)).map((r) => r.subject ? {
		...r,
		before: tS(e, t, n, r.subject)
	} : r);
}
var hC = (e) => [...new Set(e)], gC = (e) => e.filter(Boolean).join(" · ");
function _C({ index: e }, t) {
	let { parts: n, thing: r } = t;
	if (!n || e.leftWhole.has(r.id)) return [t];
	let i = n.filter(({ isAnswered: e }) => !e), a = (e) => ({
		...t,
		parts: e,
		entities: e.map(({ sensor: e }) => e)
	});
	return [...n.filter(({ isAnswered: e }) => e).map((e) => a([e])), ...i.length > 0 ? [a(i)] : []];
}
var vC = ({ ability: e }) => yC({ ability: e }) || e === "wears", yC = ({ ability: e }) => e === "program" || e === "cleans", bC = ({ parts: e, reasons: t }) => t.includes("left_out") && (e ?? []).some(({ isAnswered: e }) => !e);
function xC({ index: e, discovery: t }, { ability: n, parts: r, program: i, thing: a }) {
	if (n === "program") return i || t.rated.some((e) => e.thing === a && bC(e)) ? void 0 : "is_program";
	if (!(n !== "wears" || e.leftWhole.has(a.id))) return !r || r[0]?.isAnswered ? "left_or_used" : void 0;
}
var SC = ({ hass: e, config: t }, n, r) => {
	let i = n.facts.find((e) => e.id === r);
	return xv(e, t, i?.areaId ?? n.areaId);
}, CC = (e, t, n) => ({
	type: "question",
	question: n,
	thing: e,
	ids: [t],
	leads: [t],
	leave: [t]
});
function wC(e, t, n) {
	let { hass: r } = e, { thing: i, ability: a, isShown: o, parts: s } = t, c = t.entities[0], l = s?.[0]?.isUsed ? "found_read_used" : "found_read_left", u = w(r, o ? "found_part" : "found_by_user");
	return {
		key: `asked ${c}`,
		group: o ? "shown" : "left_out",
		topic: lp(a),
		name: G(r.states[c], c),
		text: o ? gC([
			u,
			w(r, l),
			SC(e, i, c)
		]) : u,
		icon: i9(a),
		kind: `${n} ${o}`,
		things: n === "left_or_used" ? w7 : C7[a],
		shared: u,
		subject: CC(i, c, n)
	};
}
var TC = ({ layout: e }, { ability: t }) => e.isTodayGone === !0 && lp(t) === "today";
function EC({ discovery: e }, t) {
	return TC(e, t) ? "today_gone" : t.isShown ? E9(e, t) ? "default_list" : void 0 : [
		"left_out",
		"too_many",
		"only_counts",
		"device_schedule",
		"mirror",
		"service"
	].find((e) => t.reasons.includes(e));
}
function ew({ ability: e, asked: t, entities: n, parts: r, points: i, program: a }) {
	if (t) return a ? [a.state] : n;
	let o = (r ?? []).filter(({ isAnswered: e }) => e);
	return o.length > 0 ? o.map(({ sensor: e }) => e) : e !== "danger" && i < 2 ? n.slice(0, 1) : [];
}
var tw = ({ rated: e }, { asked: t, program: n, thing: r }) => t && n ? e.filter((e) => e.thing === r && e.isShown && e.ability === "wears") : [];
function nw(e, t) {
	let n = a9(e, t);
	return t.parts ? `${n}: ${c9(e, sy(e, t.parts).map(({ sensor: t }) => cu(e, t)))}` : n;
}
function rw({ hass: e, discovery: t, index: n }) {
	return t.doubts.filter(({ thing: e, question: t }) => t !== "left_or_used" || !n.leftWhole.has(e.id)).map(({ thing: t, entity: n, question: r }) => {
		let i = vh[r], a = w(e, S7[r].text);
		return {
			key: `asked ${n}`,
			group: "unsure",
			topic: lp(i),
			name: G(e.states[n], n),
			text: a,
			icon: i9(i),
			kind: r,
			things: S7[r].things,
			shared: a,
			subject: CC(t, n, r)
		};
	});
}
function iw({ hass: e, config: t, discovery: n }, r) {
	let i = !n.sockets.has(r), a = w(e, i ? "found_has_switch" : "found_no_switch"), o = e.entities[r], s = o?.area_id ?? e.devices[o?.device_id ?? ""]?.area_id ?? void 0;
	return {
		key: `socket ${r}`,
		group: "sockets",
		name: G(e.states[r], r),
		text: gC([a, xv(e, t, s)]),
		icon: T7,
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
var aw = ({ rated: e, doubts: t }, n) => e.some(({ ability: e }) => lp(e) === n) || t.some(({ question: e }) => lp(vh[e]) === n);
function ow({ hass: e, config: t, discovery: n, index: r, chosen: i }) {
	let a = R(t.hide), o = w(e, "found_no_topic");
	return [...i].filter((t) => e.states[t] && !a.has(t) && !T9(e, t) && !r.rated.has(t) && !r.doubts.has(t) && !n.people.includes(t) && !n.presence.asked.includes(t)).map((t) => ({
		key: `none ${t}`,
		group: "left_out",
		name: G(e.states[t], t),
		text: o,
		icon: "mdi:help-circle-outline",
		kind: "none",
		things: "entities",
		shared: o,
		isPrivate: aS(e, n, t)
	}));
}
var sw = ({ layout: e }, t) => e.tiles.length === 0 && t.some(({ group: e, topic: t }) => e === "shown" && (t === "household" || t === "security"));
// src/popup/controls/ask-controller.ts
x();
var cw = 5e3, lw = l`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`, uw = l`
  ${lw}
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
`, dw = class {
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
		return v`<button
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
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stop(), cw), this.host.requestUpdate();
	}
};
r3(), o_(), E_(), i6();
var fw = class {
	constructor() {
		this.path = window.location.pathname, this.opened = /* @__PURE__ */ new Set(), this.offered = /* @__PURE__ */ new Set(), this.made = [], this.errors = /* @__PURE__ */ new Map(), this.isFile = !1, this.isBlock = !1, this.urlPath = Cg(), this.listeners = /* @__PURE__ */ new Set();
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
			let t = ({ change: t }) => JSON.stringify(t(e)) === JSON.stringify(e);
			this.made = this.made.filter((e) => !(e.isSaved && t(e)));
			for (let [e, n] of this.errors) t(n) && this.errors.delete(e);
			this.settled = e, this.corrected = void 0;
		}
		return this.made.length === 0 ? e : (this.corrected ??= {
			dashboard: e,
			config: this.made.reduce((e, { change: t }) => t(e), e)
		}, this.corrected.config);
	}
	hasProblem(e) {
		return this.errors.has(e) || this.isFile && this.made.some((t) => t.key === e);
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
		return this.isBlock ? e6({ [t_]: t }) : e6({ topics: t.topics ?? {} }, "  ");
	}
	async choose(e, t, n, r, i = []) {
		let a = {
			key: t,
			setting: r,
			change: n,
			isSaved: !1
		};
		this.made = [...this.made, a];
		for (let e of [t, ...i]) this.errors.delete(e);
		if (this.changed(), this.isFile) this.replaceEarlier(a);
		else {
			try {
				await C4(e, this.urlPath, n), a.isSaved = !0;
				let t = __(e, this.urlPath);
				typeof t == "object" && t.source !== "strategy" && (this.settled = void 0), this.replaceEarlier(a);
			} catch (e) {
				if (e instanceof T4 && e.reason === "yaml") this.isFile = !0, this.isBlock = e.block !== void 0;
				else {
					let r = !this.made.some((e) => this.isAfter(e, a));
					this.drop(a);
					let i = e instanceof Error ? e.message : String(e);
					r && this.errors.set(t, {
						message: i,
						change: n
					});
				}
			}
			this.changed();
		}
	}
	replaceEarlier(e) {
		this.made = this.made.filter((t) => !this.isAfter(e, t));
	}
	isAfter(e, t) {
		return e.key === t.key && e.setting === t.setting && this.made.indexOf(e) > this.made.indexOf(t);
	}
	drop(e) {
		this.made = this.made.filter((t) => t !== e);
	}
	changed() {
		this.corrected = void 0;
		for (let e of this.listeners) e();
	}
}, pw, mw = () => pw?.path === window.location.pathname;
x(), Cs(), E(), $();
var hw = l`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`, gw = (e, t = !1) => t ? v`<h3>${e}</h3>` : v`<h2>${e}</h2>`, _w = class extends Q {
	static {
		this.styles = [
			Z,
			hw,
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
		return u5("heading");
	}
	setConfig(e) {
		ls(e, "heading"), us(e, {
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
		let { heading: e, icon: t } = this.config ?? {}, n = t ? v`<ha-icon aria-hidden="true" .icon=${t}></ha-icon>` : y;
		return v`<h2>${n}${e}</h2>`;
	}
};
x(), E();
var vw = l`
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
`, yw = (e) => v`<span class="label pieces">
    ${e.map(({ name: e, amount: t }, n) => v`${n === 0 ? y : v`<span class="dot">·</span>`}
          <span class="what">${e}</span>
          ${t === void 0 ? y : v`<span class="amount">${t}</span>`}`)}
  </span>`, bw = (e, t, n) => v`<ul class="surface" role="list" lang=${C(e)}>
    ${S(t, ({ entity: e }) => e, ({ entity: e, name: t, text: r, pieces: i, icon: a, level: o, isWarning: s, isOpen: c }) => v`<li>
          <button
            class="line ${c ? "open" : ""} ${s ? "warning" : ""}"
            @click=${() => n(e)}
          >
            <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
            <span>
              <span class="name">${t}</span>
              ${i ? yw(i) : v`<span class="label">${r}</span>`}
            </span>
            ${o === void 0 ? y : v`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
                  </span>`}
          </button>
        </li>`)}
  </ul>`, xw = class {
	constructor() {
		this.shown = [];
	}
	update(e, t) {
		let n = new Map(e.map((e) => [e.entity, e])), r = this.shown.map((e) => n.get(e.entity) ?? t(e)), i = new Set(r.map(({ entity: e }) => e));
		return this.shown = [...r, ...e.filter(({ entity: e }) => !i.has(e))], this.shown;
	}
};
x(), s0(), J(), ur(), tg(), E(), O(), F(), fv(), $(), sb();
var Sw = 6, Cw = "rest", ww = "all", Tw = 50, Ew = ({ key: e, subject: t }) => t?.source === void 0 ? t?.field ? `field ${t.field}` : e : `source ${t.source}`, eT = class extends Q {
	static {
		this.styles = [
			Z,
			hw,
			vw,
			uw,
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
		super(), this.presence = new ob(this, (e) => {
			let { config: t } = this;
			return t ? uv(this.discoveryNow(e).presence.persons) : [];
		}), this.isLoadingNames = !1, this.hasAskedForNames = !1, new Y(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.session = (pw && mw() || (pw = new fw()), pw), this.stopSession = this.session.onChange(() => this.requestUpdate()), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopSession?.(), mw() || (pw = void 0);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return dv(this.discoveryNow(e).presence.persons);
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
			discovery: mh(e, t, { ...n })
		}), this.corrected.discovery;
	}
	render() {
		var e;
		let { hass: t, session: n } = this;
		if (!t || !n) return y;
		let r = this.isAutomatic ? "unknown" : this.answer, i = typeof r == "object" ? r : void 0, a = i?.canSavePopups === !1, o = n.configOf(this.dashboard), s = this.discoveryWith(t, o), c = i?.byHand ? function(e, t) {
			let { layout: n, items: r } = e, { topicTiles: i, topicPages: a, hasToday: o } = t, s = [...i].filter(f4).flatMap((t) => hh(e, t) ?? []), c = {
				security: a.has("security") ? r.security : [],
				household: iS(e, t)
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
		return v`<div
        class="page"
        lang=${C(t)}
        style="${e0(N(this.dashboard), P(t))} --space-below: ${this.hasBar(t, i) ? 84 : 14}px"
      >
        <p>${w(t, f.lines.length > 0 ? m : "found_nothing")}</p>
        ${f.isAlone && !p ? v`<p>${w(t, "found_alone")}</p>` : y}
        ${f.lines.length > 0 ? this.groups(d, f, i?.byHand) : y}
        ${this.rest(d, f)} ${this.problem(t, n)}
      </div>
      <span class="said" role="status">${this.saidText(d)}</span>`;
	}
	hasBar(e, t) {
		let { dashboard: n } = this;
		return d7(e, n, t?.bars ? t.bars.get(D.found) ?? [] : s7(e, n, this.discovery(e).layout), (e) => this.hasPage(e)).length > 0;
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
		return mC({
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
			isAlone: sw(n, r),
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
		], u = (n) => this.list(e, t, n), d = (e, t, n, i = y) => n.length === 0 ? y : v`<div class="group">
            ${gw(w(r, e))}
            <p>${w(r, t)}</p>
            ${u(n)} ${i}
          </div>`, f = o.filter(({ isBrowser: e }) => e), p = o.filter(({ isBrowser: e }) => !e), m = [...new Set(p.map(({ place: e }) => e))], h = (e) => {
			if (e) return gw(w(r, eS(e)), !0);
			if (!n) return y;
			let t = p.every(({ place: e, topic: t }) => e || t === "today" || t && n.headerTopics.has(t));
			return v`<p>
        ${w(r, "found_no_tile")}
        ${t ? w(r, n.hasHints ? "found_header_and_hints_speak" : "found_header_speaks") : y}
      </p>`;
		}, g = this.session.opened.has("left_out");
		return v`${d("found_suggested", "found_suggested_note", a, this.leaveAll(e, t, a))}
      <div class="group">
        ${gw(w(r, "found_shown"))}
        ${o.length === 0 ? v`<div class="surface empty">${w(r, "found_none")}</div>` : y}
        ${f.length > 0 ? u(f) : y}
        ${m.map((e) => v`${h(e)} ${u(p.filter((t) => t.place === e))}`)}
      </div>
      ${d("found_unsure", "found_unsure_note", s)}
      ${d("found_sockets", "found_sockets_note", c)}
      ${l.length === 0 ? y : v`<div class="group">
              <h2>
                <button aria-expanded=${g} @click=${() => this.toggle("left_out")}>
                  <span>${w(r, "found_left_out")} · ${l.length}</span>
                  <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
                </button>
              </h2>
              ${g ? u(l) : y}
            </div>`}`;
	}
	list(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let e of n) r.set(e.kind, [...r.get(e.kind) ?? [], e]);
		let i = [...r.values()].flatMap((e) => e.length < Sw ? e.map((e) => [e]) : [e]);
		return v`<ul class="surface" role="list">
      ${S(i, ([e]) => e.key, (n) => n.length === 1 ? this.item(e, t, n[0]) : this.bundle(e, t, n))}
    </ul>`;
	}
	bundle(e, t, n) {
		let { hass: r } = e, { group: i, kind: a, things: o, shared: s, icon: c } = n[0], l = this.session.opened.has(a), u = i === "left_out" ? ` ${w(r, "found_same_kind")}` : "";
		return v`<li>
        ${this.opener(a, c, `${n.length} ${w(r, o)}${u}`, s)}
      </li>
      ${l ? S(n, ({ key: e }) => e, (n) => this.item(e, t, n)) : y}`;
	}
	opener(e, t, n, r) {
		return v`<button
      class="bundle ${e === Cw ? Cw : ""}"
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
		return r.subject && tS(e, t, n, r.subject);
	}
	changeOf(e, t) {
		let { hass: n, discovery: r } = e;
		if (this.hasProblem(e, t)) return w(n, "found_not_saved");
		let i = this.stateOf(e, t), { subject: a, before: o } = t;
		if (a && i && o) {
			if (a.type === "person" && i.is === "shown" && o.is === "shown") {
				let e = uC(n, r, this.presence.checks, a.leads[0]);
				return e === t.text ? void 0 : e;
			}
			if (i.is !== o.is || i.isUsed !== o.isUsed || i.option !== o.option) return function(e, t, n, r, i) {
				let { is: a, isUsed: o, option: s } = r;
				switch (a) {
					case "shown":
						if (n.type === "presence") {
							let t = n.options?.find(({ id: e }) => e === s)?.name;
							return w(e, "found_presence_for").replace("{name}", t ?? "");
						}
						return i.is === "shown" ? w(e, o ? "found_read_used" : "found_read_left") : rS(e, t, n);
					case "left_out": return w(e, n.type === "source" && s ? "found_left_out_with_field" : "found_now_left_out");
					case "taken": return w(e, "found_with_device");
					case "switch": return w(e, "found_has_switch");
					case "no_switch": return w(e, "found_no_switch");
					case "unsure": return w(e, "found_unsure");
					case "settled": return w(e, "found_settled");
					case "suggested":
					case "recognised":
					case "accepted": return b9(e, n, r);
				}
			}(n, r, a, i, o);
		}
	}
	hasProblem(e, t) {
		let n = this.session;
		if (n.hasProblem(Ew(t))) return !0;
		if (t.group !== "suggested" || !n.hasProblem(ww)) return !1;
		let r = n.linesToCopy(this.dashboard) === void 0 ? "suggested" : "left_out";
		return this.stateOf(e, t)?.is === r;
	}
	leaveAll(e, t, n) {
		if (!e.canChoose || n.length < 2) return y;
		let r = n.filter((t) => this.stateOf(e, t)?.is === "suggested"), i = {
			key: ww,
			name: "",
			text: w(e.hass, "found_now_left_out"),
			covers: r
		}, a = {
			label: "leave_all_out",
			isDisabled: r.length < 2,
			change: ((e) => (t) => e.reduce((e, { field: t, source: n }) => n === void 0 ? !t || e.topics?.fields?.[t] ? e : _7(e, t, "leave_out") : e.topics?.sources?.[n] ? e : v7(e, n, "leave_out"), t))(r.map(({ subject: e }) => e))
		};
		return v`<div class="choices all">${this.button(e, t, i, a, ww)}</div>`;
	}
	item(e, t, n) {
		let { canChoose: r } = e, { name: i, text: a, longest: o, icon: s, subject: c, group: l } = n, u = this.changeOf(e, n), d = this.stateOf(e, n), f = r && c && d ? function(e, t) {
			let { is: n, isUsed: r, option: i } = t, { type: a, question: o, ids: s, leads: c, leave: l, options: u = [] } = e;
			if (a === "field" || a === "source") return function(e, t) {
				let { source: n, field: r, isSuggestion: i } = e, a = t.is === "settled", o = n === void 0 ? ((e) => ({ change: (t) => _7(t, e, yf(e) ? void 0 : "show") }))(r) : v9(n, e, t), s = (e) => n === void 0 ? _7(e, r, "leave_out") : v7(e, n, "leave_out");
				return i ? [{
					label: "show",
					isPressed: g9(t),
					isDisabled: a,
					...n === void 0 ? o : y9(n, t)
				}, {
					label: "leave_out",
					isPressed: t.is === "left_out",
					isDisabled: a,
					change: s
				}] : g9(t) ? [{
					label: "leave_out",
					other: "show",
					change: s
				}] : [{
					label: "show",
					other: "leave_out",
					isDisabled: a,
					...o
				}];
			}(e, t);
			let d = n === "taken" || n === "settled", f = (e) => (t) => c.reduce((t, n) => function(e, t, n) {
				let r = f7(m7(e, t), "show", t, !0);
				return n ? f7(r, "used", t, n === "used") : r;
			}(t, n, e), nS(s, m7)(t)), p = nS(l, p7);
			if (a === "socket") {
				let e = n === "switch", t = ["add_switch", "remove_switch"], [r, i] = e ? t.reverse() : t;
				return [{
					label: r,
					other: i,
					isDisabled: d,
					change: (t) => ((e, t, n) => f7(e, "switchable", t, n))(t, s[0], !e)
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
						change: (t) => g7(t, e)
					},
					...u.map((n) => ({
						label: "found_source",
						text: n.name,
						isPressed: t && i === n.id,
						isDisabled: !t,
						setting: "presence",
						change: (t) => g7(t, e, n.id)
					})),
					t ? {
						label: "leave_out",
						other: "show",
						change: p
					} : {
						label: "show",
						other: "leave_out",
						isDisabled: d,
						change: nS(s, m7)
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
					change: (n) => y7(n, e, t.id)
				})), {
					label: "leave_out",
					isPressed: n === "left_out",
					isDisabled: d,
					change: (t) => y7(t, e)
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
		}(c, d) : [], p = v`<span class="name">${i}</span>
      <span class="texts">
        <span class="label" aria-hidden=${u === void 0 ? y : "true"}>${a}</span>
        ${u === void 0 ? y : v`<span class="label">${u}</span>`}
        ${o === void 0 ? y : v`<span class="label space" aria-hidden="true">${o}</span>`}
      </span>`;
		return v`<li
      class="item ${this.hasProblem(e, n) ? "warning" : ""} ${o === void 0 ? "" : "person"}"
    >
      <span class="icon"><ha-icon .icon=${s}></ha-icon></span>
      ${l === "unsure" ? v`<button class="words" @click=${() => this.popup({ entityId: c.leads[0] })}>
              ${p}
            </button>` : v`<span class="words">${p}</span>`}
      ${f.length > 0 ? v`<span class="choices">
              ${f.map((r, i) => this.button(e, t, n, r, `${n.key} ${i}`))}
            </span>` : y}
      ${f.map((r, i) => this.answers(e, t, n, r, `${n.key} ${i}`))}
    </li>`;
	}
	button({ hass: e, isWaiting: t }, n, r, i, a) {
		let { label: o, text: s = w(e, o), other: c, isPressed: l, isDisabled: u = !1 } = i, { name: d } = r, f = u && this.session.pressed === a;
		return v`<button
      class=${t && !u ? "asks waiting" : "asks"}
      data-id=${a}
      data-other=${c ? w(e, c) : ""}
      aria-label=${d ? `${s}: ${d}` : s}
      aria-expanded=${i.asks ? this.session.opened.has(a) : y}
      aria-pressed=${l ?? y}
      aria-disabled=${f ? "true" : y}
      ?disabled=${u && !f || t}
      @click=${() => {
			if (u) return;
			if (i.asks) return this.toggle(a);
			if (l) return;
			let e = this.session;
			e.frozen ??= n, e.pressed = a, this.said = r;
			let t = (r.covers ?? []).map(Ew);
			e.choose(this.hass, Ew(r), i.change, i.setting, t);
		}}
    >
      <span
        >${s}${i.asks ? v`<ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>` : y}</span
      >
    </button>`;
	}
	answers(e, t, n, { asks: r }, i, a) {
		if (!r || !this.session.opened.has(i)) return y;
		let o = w(e.hass, "found_where");
		return v`<span class="choices answers" role="group" aria-label="${o} ${n.name}">
      <span class="texts">
        <span class="label" aria-hidden=${a === void 0 ? y : "true"}>${o}</span>
        ${a === void 0 ? y : v`<span class="label">${a}</span>`}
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
		let { hass: n } = e, r = lS(n, t.discovery, this.session.localize);
		if (!r) return y;
		let i = this.session.opened.has(Cw) ? uS(n, e.config) : void 0;
		return v`<ul class="surface" role="list">
      <li>${this.opener(Cw, "mdi:counter", r.title, w(n, "found_rest_note"))}</li>
      ${i ? r.sources.map((n) => this.restSource(e, t, n, i)) : y}
    </ul>`;
	}
	restSource(e, t, n, r) {
		let { hass: i, canChoose: a } = e, { id: o, name: s, count: c, devices: l, isFixed: u } = n;
		if (!a || u) return this.restLine(s, c);
		if (!l) return this.restItem(e, t, n, `rest ${o}`, { isDisabled: !r.has(o) });
		let d = `devices ${o}`, f = l.length - Tw;
		return v`${this.restLine(s, c, this.button(e, t, {
			key: d,
			name: s,
			text: ""
		}, {
			label: "add_source",
			asks: [],
			change: (e) => e
		}, d))}
    ${this.session.opened.has(d) ? v`${l.slice(0, Tw).map((n) => this.restItem(e, t, n, `rest ${o} ${n.id}`, { isDevice: !0 }))}
          ${f > 0 ? v`<li class="source device">
                  <span>${w(i, "and_more").replace("{count}", String(f))}</span>
                </li>` : y}` : y}`;
	}
	restLine(e, t, n = y) {
		return v`<li class="source">
      <span>${e}</span> <span>${t}</span>
      ${n === y ? y : v`<span class="choices">${n}</span>`}
    </li>`;
	}
	restItem(e, t, { id: n, name: r, count: i }, a, { isDevice: o = !1, isDisabled: s = !1 } = {}) {
		let { hass: c, config: l } = e, u = d9(n), d = {
			key: a,
			name: r,
			text: "",
			subject: u,
			before: tS(c, l, t.discovery, u)
		}, f = this.stateOf(e, d), p = this.session.opened.has(a), m = {
			label: "add_source",
			isDisabled: s && !p,
			asks: _9(n, En, f).map((e) => ({
				...e,
				isDisabled: s
			})),
			change: (e) => e
		}, h = this.changeOf(e, d);
		return v`<li
      class="source ${o ? "device" : ""} ${this.hasProblem(e, d) ? "warning" : ""}"
    >
      <span
        >${r}
        ${h !== void 0 && !p ? v`<span class="label">${h}</span>` : y}</span
      >
      <span>${i}</span>
      <span class="choices">${this.button(e, t, d, m, a)}</span>
      ${this.answers(e, t, d, m, a, h)}
    </li>`;
	}
	problem(e, t) {
		let { messages: n } = t, r = t.linesToCopy(this.dashboard);
		return n.length === 0 && r === void 0 ? y : v`<div class="problem">
      <p role="alert">
        ${r === void 0 ? `${w(e, "save_failed")}: ${n.join(" ")}` : w(e, t.fileNote)}
      </p>
      ${r === void 0 ? y : v`<pre tabindex="0">${r}</pre>`}
    </div>`;
	}
	toggle(e) {
		let { opened: t } = this.session;
		t.delete(e) || t.add(e), e === Cw && this.loadNames(), this.requestUpdate();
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
x(), E(), O(), $();
var tT = l`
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
`, nT = class extends Q {
	static {
		this.styles = [Z, tT];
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
		return !e || !this.hasPage(D.found) ? y : v`<button @click=${() => _r(this, D.found)}>
      ${w(e, "found")}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
	}
};
// src/cards/hiding.ts
x();
var rT = l`
  :host([hidden]) {
    display: none;
  }
`;
function iT(e, t) {
	t !== e.hidden && (e.hidden = t, e.dispatchEvent(new CustomEvent("card-visibility-changed", {
		detail: { value: !t },
		bubbles: !0,
		composed: !0
	})));
}
x(), s0(), tg(), Sg(), E(), F(), i4(), $();
var aT = "(max-width: 870px)", oT = 3, sT = 5, cT = class extends Q {
	static {
		this.properties = { isOpen: { state: !0 } };
	}
	static {
		this.styles = [
			Z,
			hw,
			vw,
			rT,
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
		super(), this.connectedWhileHidden = !0, this.narrow = window.matchMedia(aT), this.onWidth = () => this.requestUpdate(), this.isOpen = !1, new Y(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return u5("hints");
	}
	connectedCallback() {
		super.connectedCallback(), this.stopOffering = (
		// src/core/hints-place.ts
		function(e) {
			return vg.add(e), yg.forEach((e) => e()), () => {
				vg.delete(e), yg.forEach((e) => e());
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
		return E2(e, this.home(e), this.discovery(e));
	}
	hints(e) {
		return w2({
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
		t && iT(this, !this.preview && this.hints(t).length === 0);
	}
	render() {
		let { hass: e } = this;
		if (!e || this.hidden) return y;
		let t = this.hints(e), { length: n } = t, r = this.narrow.matches ? oT : sT, i = this.isOpen ? t : t.slice(0, r);
		return v`<div class="page" style=${e0(N(this.dashboard), P(e))}>
      <h2 tabindex="-1">${n} ${w(e, n === 1 ? "hint" : "hints")}</h2>
      ${n === 0 ? v`<div class="surface empty">${w(e, "no_hints")}</div>` : v`<ul class="surface" role="list" lang=${C(e)}>
              ${S(i, ({ key: e }) => e, (e) => v`<li>${this.line(e)}</li>`)}
              ${n > r ? v`<li>${this.toggle(e, n - r)}</li>` : y}
            </ul>`}
    </div>`;
	}
	line({ entity: e, name: t, text: n, pieces: r, value: i, icon: a, isDanger: o }) {
		return v`<button
      class="line ${o ? "danger" : ""}"
      @click=${() => this.popup({ entityId: e })}
    >
      <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
      <span>
        <span class="name">${t}</span>
        ${r ? yw(r) : v`<span class="label">${n}</span>`}
      </span>
      ${i === void 0 ? y : v`<span class="value">${i}</span>`}
    </button>`;
	}
	toggle(e, t) {
		let { isOpen: n } = this;
		return v`<button
      class="more"
      aria-expanded=${n}
      @click=${() => this.isOpen = !n}
    >
      ${n ? w(e, "show_less") : w(e, "and_more").replace("{count}", String(t))}
    </button>`;
	}
};
x(), s0(), tg(), E(), F(), u2(), p2(), $();
var lT = "mdi:check", uT = (e, t) => ({
	...e,
	text: t,
	pieces: void 0,
	icon: lT,
	level: void 0,
	isWarning: !1
}), dT = class extends Q {
	static {
		this.styles = [
			Z,
			hw,
			vw
		];
	}
	constructor() {
		super(), this.needs = new xw(), this.silent = new xw(), this.fine = new xw(), new Y(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.needs = new xw(), this.silent = new xw(), this.fine = new xw(), this.requestUpdate();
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
		return d2(e, this.items(e));
	}
	render() {
		let { hass: e } = this, t = e && this.items(e);
		if (!t || t.length === 0) return y;
		let { needs: n, silent: r, fine: i } = this.lines(e, t), a = (e) => gw(e, this.config?.below_heading), o = (t, n) => n.length === 0 ? y : v`${a(t)} ${bw(e, n, (e) => this.popup({ entityId: e }))}`, s = T(w(e, "needs_you")), c = n.length + r.length === 0;
		return v`<div class="page" style=${e0(N(this.dashboard), P(e))}>
      ${c ? v`${a(s)}
              <div class="surface empty">${w(e, "all_done")}</div>` : o(s, n)}
      ${o(T(w(e, "not_reachable")), r)} ${o(w(e, "all_good"), i)}
    </div>`;
	}
	lines(e, t) {
		let n = hy(e, this.dashboard, t, /* @__PURE__ */ new Date()), r = new Set(t.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), i = /* @__PURE__ */ new Set(), a = (e, t, n) => {
			let a = ({ entity: e }) => r.has(e) && !i.has(e), o = e.update(t.filter(a), n).filter(a);
			for (let { entity: e } of o) i.add(e);
			return o;
		}, o = new Map(n.silent.map((e) => [e.entity, e]));
		return {
			needs: a(this.needs, n.needs, (t) => o.get(t.entity) ?? uT(t, w(e, "done"))),
			silent: a(this.silent, n.silent, (t) => uT(t, w(e, "reachable_again"))),
			fine: a(this.fine, n.fine, (e) => ({
				...e,
				text: "–",
				pieces: void 0,
				level: void 0
			}))
		};
	}
};
x(), z(), J(), tg(), E(), O(), C0(), h4(), p2(), $();
var fT = 5, pT = class extends Q {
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
        padding: 6px;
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
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => es(t, n) === e);
		this.restore = [_0(this, t?.background === void 0)], t && this.restore.push(x0(this)), this.isNew = !0, this.requestUpdate();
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
		this.releaseSpace ??= S0(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"), this.isNew && function(e) {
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
		return d7(e, this.dashboard, t, (e) => this.hasPage(e));
	}
	tile(e, { path: t }) {
		let n = o7(t);
		return n && hh(this.discovery(e), n);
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
			return n ? [...d2(e, n.household), ...d2(e, n.security)] : [];
		});
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return y;
		let n = this.pages(e);
		if (n.length === 0) return y;
		let r = n.length > fT ? "scrolls" : n.length === fT ? "full" : "";
		return v`<nav aria-label=${w(e, "pages")}>
      <div class="bar ${r}">
        ${n.map((n) => v`<button
              class="page"
              aria-current=${n.path === t.current ? "page" : y}
              @click=${() => _r(this, n.path)}
            >
              <ha-icon .icon=${n.icon ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span class="title">${n.title}</span> ${this.count(e, n)}
            </button>`)}
      </div>
    </nav>`;
	}
	count(e, t) {
		let n = this.tile(e, t);
		if (!n) return y;
		let { count: r, isWarning: i } = function(e, t, n, r) {
			let { openings: i, detectors: a, alarms: o } = pv(e, t, n.security), { needs: s } = hy(e, t, n.household, r), c = [...a, ...o].filter(({ isWrong: e }) => e), l = i.filter(({ isWrong: e }) => e), u = o.filter(({ isPending: e }) => e);
			return {
				count: c.length + l.length + u.length + s.length,
				isWarning: c.length > 0
			};
		}(e, this.dashboard, n, /* @__PURE__ */ new Date());
		return r === 0 ? y : v`<span class="count ${i ? "warning" : ""}">${r}</span>`;
	}
};
x(), s0(), tg(), E(), F(), fv(), iy(), h4(), p2(), $(), sb();
var mT = class extends Q {
	static {
		this.styles = [
			Z,
			vw,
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
		super(), this.presence = new ob(this, (e) => {
			let t = this.discovery(e);
			return t.items.security.length > 0 ? uv(lv(t)) : [];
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
		return [...d2(e, t.items.security), ...dv(lv(t))];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let t = this.discovery(e), { items: n } = t;
		if (n.security.length === 0) return y;
		let r = cv(e, t, this.presence.checks), { danger: i, alarm: a, groups: o, people: s } = (
		// src/core/topics/security.ts
		function(e, t, n, r) {
			let i = pv(e, t, n), { openings: a, alarms: o } = i, s = bv(o);
			return {
				danger: function(e, t) {
					let { detectors: n, alarms: r } = t, i = [...n, ...r];
					if (i.length === 0) return;
					let a = mv(e, t), o = i.filter(({ isPending: e, isUnreachable: t }) => e || t), s = new Set(i.filter(({ isUnreachable: e }) => e).map(({ thing: e }) => e)), c = [
						...a.map(ty),
						...ny(t),
						...s.size > 0 ? [`${s.size} ${w(e, "not_reachable")}`] : []
					], l = n.length > 0 ? [w(e, "no_danger")] : ry(r), u = a.length > 0 ? a.flatMap(({ entities: e }) => e) : (o.length > 0 ? o : i).map(({ entity: e }) => e);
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
					icon: Ec(e.states[s.entity]).icon,
					isWarning: s.isWrong
				},
				groups: function(e, t, n) {
					let r = /* @__PURE__ */ new Map();
					for (let { entity: i, name: a, text: o, icon: s, isWarning: c, isWrong: l, areaId: u } of n) {
						let n = r.get(u) ?? [];
						r.set(u, n), n.push({
							entity: i,
							name: ou(a, xv(e, t, u)),
							text: o,
							icon: s,
							isWarning: c,
							isOpen: l
						});
					}
					return [...r].map(([n, r]) => ({
						name: xv(e, t, n) ?? w(e, "without_area"),
						lines: r
					}));
				}(e, t, a),
				people: r.map((t) => {
					let { id: n } = t.person;
					return {
						entity: n,
						name: G(e.states[n], n),
						text: nv(e, t),
						icon: Ec(e.states[n]).icon
					};
				}),
				open: a.filter(({ isWrong: e }) => e).map(({ entity: e }) => e),
				watched: a.length,
				unreachable: new Set(yv(i).map(({ thing: e }) => e)).size
			};
		})(e, this.dashboard, n.security, r), c = (t) => bw(e, t, (e) => this.popup({ entityId: e })), l = [...o, {
			name: w(e, "people"),
			lines: s
		}];
		return v`<div class="page" style=${e0(N(this.dashboard), P(e))}>
      ${i ? this.danger(e, i) : y} ${a ? c([a]) : y}
      <div class="groups">
        ${l.filter(({ lines: e }) => e.length > 0).map(({ name: e, lines: t }) => v`<section>
                ${gw(e, this.config?.below_heading)} ${c(t)}
              </section>`)}
      </div>
    </div>`;
	}
	danger(e, { text: t, isWarning: n, entities: r }) {
		let { icon: i } = d4.security, [a, ...o] = r;
		return v`<button class="danger surface ${n ? "warning" : ""}" @click=${() => this.popup(a !== void 0 && o.length === 0 ? { entityId: a } : {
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
x(), tg(), E(), O(), $();
var hT = class extends Q {
	static {
		this.styles = [
			Z,
			tT,
			rT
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
		return this.canSuggest(e) ? TS(this.discovery(e)) : [];
	}
	canSuggest(e) {
		return e.user?.is_admin === !0 && this.isLookKnown;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let { hass: t } = this;
		if (!t) return;
		let n = this.canSuggest(t) && !this.preview && this.hasPage(D.found);
		this.count = n ? ES(t, this.discovery(t)).length : 0, iT(this, this.count === 0);
	}
	render() {
		let { hass: e, count: t } = this;
		if (!e || t === 0) return y;
		let n = t === 1 ? w(e, "one_suggestion") : w(e, "suggestions").replace("{count}", String(t));
		return v`<button @click=${() => _r(this, D.found)}>
      <ha-icon icon="mdi:lightbulb-on-outline" aria-hidden="true"></ha-icon>${n}<ha-icon
        icon="mdi:chevron-right"
        aria-hidden="true"
      ></ha-icon>
    </button>`;
	}
};
E(), W();
var gT = 6e4, _T = 1440 * gT, vT = 7, yT = 10, bT = 3, xT = "holiday", ST = /^\d{4}-\d{2}-\d{2}$/, CT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/, wT = (e) => Object(e);
function TT(e, t) {
	let { summary: n, ...r } = wT(t), i = typeof n == "string" ? n.trim() : "", [a, o] = [r.start, r.end].map((e) => {
		let { date: t, dateTime: n } = wT(e), r = t ?? n ?? e;
		return typeof r == "string" ? r : "";
	}), s = ET(a) && ET(o);
	if (i !== "" && (s || eE(a) && eE(o))) return {
		calendar: e,
		title: i,
		start: a,
		end: o,
		isAllDay: s
	};
}
var ET = (e) => ST.test(e) && !Number.isNaN(Date.parse(e)) && fE(e, 0) === e, eE = (e) => CT.test(e) && !Number.isNaN(Date.parse(e)), tE = (e) => e.length >= bT && e.every(({ title: e, isAllDay: t }) => t && /\p{Nd}/u.test(e)) && new Set(e.map(({ title: e }) => e)).size === e.length && new Set(e.map(({ title: e }) => e.replace(/\p{Nd}+/gu, ""))).size === 1, nE = /* @__PURE__ */ new Set();
function rE(e, t, n, r = nE) {
	let i = uE(e, n), a = ({ isAllDay: e, start: t, end: r }) => e ? r <= i && t < i : Date.parse(r) <= n.getTime();
	return function(e, t) {
		let n = (t, n) => n.title.length - t.title.length || Number(iE(e, t)) - Number(iE(e, n)) || aE(t.calendar, n.calendar) || aE(t.title, n.title);
		return oE(t, ({ isAllDay: e, start: t }) => e ? t : Date.parse(t)).flatMap((t) => {
			let r = [];
			for (let i of [...t].sort(n)) {
				let t = r.find((t) => t.every((t) => cE(e, t, i)));
				t ? t.push(i) : r.push([i]);
			}
			return r.map((t) => ({
				...t.find((t) => !iE(e, t)) ?? t[0],
				title: t[0].title
			}));
		});
	}(e, oE(t, ({ calendar: e }) => e).filter((e) => r.has(e[0].calendar) || !tE(e)).flat().filter((e) => !a(e))).map((t) => ({
		event: t,
		day: dE(e, t, n),
		time: t.isAllDay ? -1e400 : Date.parse(t.start)
	})).sort((e, t) => aE(e.day, t.day) || aE(e.time, t.time)).map(({ event: e }) => e);
}
var iE = (e, { calendar: t }) => e.entities[t]?.platform === xT, aE = (e, t) => e < t ? -1 : +(e > t);
function oE(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r);
		n.set(e, [...n.get(e) ?? [], r]);
	}
	return [...n.values()];
}
var sE = (e, t) => t.startsWith(e) && !/^[\p{L}\p{M}\p{N}]/u.test(t.slice(e.length));
function cE(e, t, n) {
	return t.title === n.title || t.isAllDay && t.calendar !== n.calendar && (iE(e, t) || iE(e, n)) && (sE(t.title, n.title) || sE(n.title, t.title));
}
var lE = /* @__PURE__ */ new Map();
function uE(e, t) {
	let n = e.config?.time_zone, r = lE.get(n) ?? new Intl.DateTimeFormat("en-CA", { timeZone: n });
	return lE.set(n, r), r.format(t);
}
function dE(e, t, n) {
	let r = t.isAllDay ? t.start : uE(e, new Date(t.start)), i = uE(e, n);
	return r < i ? i : r;
}
var fE = (e, t) => new Date(Date.parse(e) + t * _T).toISOString().slice(0, 10);
function pE(e, t, n = "00:00:00") {
	let r = Date.parse(`${t}T${n}Z`), [i, a] = [-864e5, _T].map((t) => new Date(r - mE(e, new Date(r + t)))), o = (t) => t.getTime() + mE(e, t) === r;
	return !o(i) && o(a) ? a : i;
}
function mE(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeStyle: "medium",
		timeZone: e.config?.time_zone
	}).format(t);
	return Date.parse(`${uE(e, t)}T${n}Z`) - Math.floor(t.getTime() / 1e3) * 1e3;
}
function hE(e, t, n) {
	if (t.isAllDay) return w(e, "all_day");
	let r = new Date(t.start);
	return r <= n ? w(e, "now") : il(e, r);
}
function gE(e, t, n) {
	let r = uE(e, n);
	return t === r ? w(e, "today") : t === fE(r, 1) ? w(e, "tomorrow") : function(e, t, n) {
		let r = t >= n && t < fE(n, 7) ? { weekday: "long" } : {
			weekday: "short",
			day: "numeric",
			month: "short"
		}, i = new Intl.DateTimeFormat(C(e), {
			...r,
			timeZone: "UTC"
		});
		return T(i.format(Date.parse(t)));
	}(e, t, r);
}
// src/core/topics/feed.ts
W();
var _E = 3e4, vE = class {
	constructor(e) {
		this.source = e, this.feedsOf = /* @__PURE__ */ new WeakMap();
	}
	watch(e, t, n, r) {
		let i = this.feedsOf.get(t) ?? /* @__PURE__ */ new Map();
		this.feedsOf.set(t, i);
		let a = n.map((n) => {
			let r = i.get(n) ?? new yE(this.source, e, t, n);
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
}, yE = class {
	constructor(e, t, n, r) {
		this.source = e, this.hass = t, this.connection = n, this.id = r, this.known = {
			state: "loading",
			entries: []
		}, this.listeners = /* @__PURE__ */ new Set(), this.turn = 0, this.isReturning = !1, this.onReady = () => {
			this.subscription = void 0, this.isReturning = !0, this.start();
		}, n.addEventListener?.("ready", this.onReady), this.start();
	}
	follow(e) {
		let t = Cc(this.hass.states[this.id]);
		this.hass = e, t && !Cc(e.states[this.id]) && (this.isReturning = !0, this.start());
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
		clearTimeout(this.retry), this.retry = setTimeout(() => this.start(), _E);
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
var bE = 28, xE = (e, t) => fE(uE(e, t), bE), SE = new vE({
	message: (e, t, n) => ({
		type: "calendar/event/subscribe",
		entity_id: t,
		start: pE(e, uE(e, n)).toISOString(),
		end: pE(e, xE(e, n)).toISOString()
	}),
	read: (e, t) => {
		let { events: n } = Object(t);
		if (Array.isArray(n)) return n.map((t) => TT(e, t)).filter((e) => e !== void 0);
	},
	renewAt: (e, t) => pE(e, fE(uE(e, t), 1))
});
function CE(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? SE.watch(e, e.connection, r, (e) => n(wE(e))) : (n(wE(r.map((t) => function(e, t) {
		if (H(e, t) === void 0) return {
			state: "failed",
			entries: []
		};
		let n = /* @__PURE__ */ new Date(), r = function(e, t) {
			let { message: n, start_time: r, end_time: i, all_day: a } = e.states[t]?.attributes ?? {}, [o, s] = [r, i].map((t) => {
				let [n = "", r = ""] = String(t).split(" ");
				return a === !0 || !eE(`${n}T${r}Z`) ? n : pE(e, n, r).toISOString();
			});
			return TT(t, {
				summary: n,
				start: o,
				end: s
			});
		}(e, t);
		return {
			state: "ready",
			entries: r && dE(e, r, n) < xE(e, n) ? [r] : []
		};
	}(e, t)))), () => void 0);
}
function wE(e) {
	let t = (t) => e.some(({ state: e }) => e === t);
	return {
		state: t("loading") ? "loading" : t("failed") ? "failed" : "ready",
		events: e.flatMap(({ entries: e }) => e)
	};
}
E(), W();
var TE = {
	open: "needs_action",
	done: "completed"
};
function EE(e, t) {
	let { uid: n, summary: r, status: i, due: a } = Object(t), o = typeof r == "string" ? r.trim() : "";
	if (!(o === "" || i !== TE.open && i !== TE.done)) return {
		list: e,
		uid: typeof n == "string" && n !== "" ? n : r,
		title: o,
		...typeof a == "string" && tD(a) && { due: a },
		isDone: i === TE.done
	};
}
var eD = (e) => /(Z|[+-]\d{2}:\d{2})$/.test(e), tD = (e) => ET(e) || eE(eD(e) ? e : `${e}Z`), nD = new vE({
	message: (e, t) => ({
		type: "todo/item/subscribe",
		entity_id: t
	}),
	read: (e, t) => function(e, t) {
		if (!Array.isArray(t)) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			let t = EE(e, r);
			t && !n.has(t.uid) && n.set(t.uid, t);
		}
		return [...n.values()];
	}(e, Object(t).items)
});
function rD(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? nD.watch(e, e.connection, r, (e) => n(e.map(({ state: e, entries: t }, n) => ({
		list: r[n],
		state: e,
		tasks: t
	})))) : (n(r.map((e) => ({
		list: e,
		state: "failed",
		tasks: []
	}))), () => void 0);
}
async function iD(e, t, n) {
	await e.callService("todo", "update_item", {
		entity_id: t.list,
		item: t.uid,
		status: n ? TE.done : TE.open
	});
}
var aD = (e, t) => t.map((t) => wc(e, t.list) === void 0 ? {
	...t,
	state: "failed",
	tasks: []
} : t);
function oD(e, { due: t }) {
	if (t === void 0) return;
	let [n = "", r] = t.split("T");
	if (r === void 0) return { day: n };
	let i = eD(t) ? new Date(t) : pE(e, n, r);
	return {
		day: uE(e, i),
		time: i
	};
}
function sD(e, t) {
	let n = t.filter(({ isDone: e }) => !e);
	return [...n.flatMap((t) => {
		let n = oD(e, t);
		return n ? [{
			task: t,
			day: n.day,
			time: n.time?.getTime() ?? -1e400
		}] : [];
	}).sort((e, t) => aE(e.day, t.day) || aE(e.time, t.time)).map(({ task: e }) => e), ...n.filter(({ due: e }) => e === void 0)];
}
function cD(e, t, n) {
	let r = oD(e, t);
	if (r) return {
		day: gE(e, r.day, n),
		...r.time && { time: il(e, r.time) },
		isOverdue: !t.isDone && (r.time ? r.time <= n : r.day < uE(e, n))
	};
}
// src/cards/subscription.ts
W();
var lD = class {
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
		let n = t.map((t) => `${t} ${Cc(e.states[t])}`), r = [e.config?.time_zone, ...n].join();
		if (r === this.key && e.connection) return;
		this.key = r;
		let i = this.stop;
		this.stop = this.watch(e, t, (e) => {
			this.known = e, this.host.requestUpdate();
		}), i?.();
	}
};
x(), z(), tg(), E(), O(), $();
var uD = 3, dD = class extends Q {
	static {
		this.styles = [
			Z,
			hw,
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
		super(), this.events = new lD(this, CE, (e) => this.today(e)?.calendars), this.tasks = new lD(this, rD, (e) => {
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
		if (!t) return y;
		let n = ((e, t) => t.reduce((t, n) => t + (wc(e, n) ?? 0), 0))(e, t.lists), r = /* @__PURE__ */ new Date(), i = t.calendars.length > 0 ? this.eventRows(e, r) : this.taskRows(e, r), a = typeof i == "string", o = a ? [{ title: w(e, i) }] : i, s = w(e, "today");
		return v`<div class="head">
        <h2>${s}</h2>
        ${n > 0 ? v`<span class="count">
                ${n} ${w(e, n === 1 ? "open_task" : "open_tasks")}
              </span>` : y}
      </div>
      <div class="surface">
        ${this.pageButton(D.today, y, s)}
        <ul role="list" lang=${C(e)}>
          ${Array.from({ length: uD }, (e, t) => {
			let { when: n, title: r, detail: i } = o[t] ?? {};
			return v`<li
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
		}, i = function(e, t, n, r) {
			let i = rE(e, t, n, r), a = i.map((t) => ({
				event: t,
				day: dE(e, t, n),
				rank: iE(e, t) ? 2 : Number(t.isAllDay)
			})).sort((e, t) => aE(e.day, t.day) || e.rank - t.rank).slice(0, 3).map(({ event: e }) => e);
			return i.filter((e) => a.includes(e));
		}(e, r, t, this.chosen());
		return i.length > 0 ? i.map((n) => ({
			title: n.title,
			...function(e, t, n) {
				let r = dE(e, t, n), i = G(e.states[t.calendar], t.calendar), a = hE(e, t, n), o = new Date(t.start);
				return r === uE(e, n) ? {
					when: a,
					detail: !t.isAllDay && o > n ? function(e, t, n) {
						let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / gT)), i = r < 60 ? `${r} min` : `${Math.round(r / 60)} h`;
						return `${w(e, "in_time")} ${i}`;
					}(e, o, n) : i
				} : {
					when: gE(e, r, n),
					detail: t.isAllDay ? i : a
				};
			}(e, n, t)
		})) : n === "loading" ? "loading" : n === "failed" ? "calendar_unreadable" : "nothing_planned";
	}
	taskRows(e, t) {
		let n = aD(e, this.tasks.known ?? []), r = sD(e, n.flatMap(({ tasks: e }) => e)).slice(0, uD);
		return r.length > 0 ? r.map((n) => function(e, t, n) {
			let r = cD(e, t, n), i = G(e.states[t.list], t.list);
			return {
				when: r?.isOverdue ? w(e, "overdue") : r?.day ?? w(e, "no_date"),
				title: t.title,
				detail: r?.time ? `${r.time} · ${i}` : i
			};
		}(e, n, t)) : n.some(({ state: e }) => e === "loading") ? "loading" : n.some(({ state: e }) => e === "failed") ? "tasks_unreadable" : "no_open_tasks";
	}
}, 
// src/cards/steady-tasks.ts
fD = 5, pD = 6e4, mD = class {
	constructor(e, t) {
		this.save = e, this.changed = t, this.shown = [], this.reported = [], this.choices = /* @__PURE__ */ new Map();
	}
	update(e, t) {
		this.reported = t;
		let n = new Map(t.map((e) => [e.uid, e])), r = this.shown.map((e) => n.get(e.uid) ?? {
			...e,
			isDone: !0
		}), i = new Set(r.map(({ uid: e }) => e)), a = sD(e, t).filter(({ uid: e }) => !i.has(e)), o = a.slice(0, Math.max(0, fD - r.length));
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
			t.isRunning = !1, t.until = Date.now() + pD, this.changed();
		}
	}
};
x(), s0(), z(), tg(), Tm(), E(), F(), $();
var hD = {
	loading: "loading",
	ready: "nothing_planned",
	failed: "calendar_unreadable"
}, gD = class extends Q {
	static {
		this.styles = [
			Z,
			hw,
			vw,
			lw,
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
		super(), this.events = new lD(this, CE, (e) => this.today(e)?.calendars), this.tasks = new lD(this, rD, (e) => this.today(e)?.lists), this.steady = /* @__PURE__ */ new Map(), new Y(this);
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
		let n = /* @__PURE__ */ new Date(), r = aD(e, this.tasks.known ?? []).map((t) => this.listView(e, t)), i = r.flatMap(({ lines: e }) => e.filter(({ hasFailed: e }) => e));
		return v`<div class="columns" style=${e0(N(this.dashboard), P(e))}>
        ${t.calendars.length > 0 ? v`<div class="page">${this.days(e, n)}</div>` : y}
        ${r.length > 0 ? v`<div class="page">
                ${S(r, ({ list: e }) => e, (t) => this.list(e, t, n))}
              </div>` : y}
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
			let i = fE(uE(e, n), vT);
			return oE(rE(e, t, n, r), (t) => dE(e, t, n)).map((t) => ({
				day: dE(e, t[0], n),
				events: t.slice(0, yT),
				more: Math.max(0, t.length - yT)
			})).filter(({ day: e }) => e < i);
		}(e, r, t, R(this.dashboard.topics?.show));
		return i.length === 0 ? v`${gw(w(e, "next_days"))} ${this.empty(e, hD[n])}` : i.map(({ day: n, events: r, more: i }) => v`${gw(gE(e, n, t))}
          <ul class="surface" role="list" lang=${C(e)}>
            ${r.map((n) => this.event(e, n, t))} ${this.more(e, i)}
          </ul>`);
	}
	event(e, t, n) {
		return v`<li>
      <div class="line event">
        <span class="when">${hE(e, t, n)}</span>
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
		let n = new mD((e, t) => iD(this.hass, e, t), () => this.requestUpdate());
		return this.steady.set(e, n), n;
	}
	list(e, t, n) {
		let { list: r, message: i, lines: a, more: o } = t, s = e.states[r], c = s !== void 0 && K(s, xm.UPDATE);
		return v`${gw(G(s, r))}
    ${i ? this.empty(e, i) : v`<ul class="surface" role="list" lang=${C(e)}>
            ${S(a, ({ uid: e }) => e, (t) => v`<li>${this.task(e, t, c, n)}</li>`)}
            ${this.more(e, o)}
          </ul>`}`;
	}
	task(e, t, n, r) {
		let { title: i, isDone: a, hasFailed: o } = t, s = v`<span>
      <span class="name">${i}</span>
      <span class="label">${o ? w(e, "save_failed") : function(e, t, n) {
			let r = cD(e, t, n);
			return r ? [
				r.isOverdue && w(e, "overdue"),
				r.day,
				r.time
			].filter(Boolean).join(" · ") : "";
		}(e, t, r)}</span>
    </span>`, c = `${a ? "done" : ""} ${o ? "warning" : ""}`;
		return n ? v`<button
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
    </button>` : v`<div class="line fixed ${c}">${s}</div>`;
	}
	more(e, t) {
		return t === 0 ? y : v`<li class="more">${w(e, "and_more").replace("{count}", String(t))}</li>`;
	}
	empty(e, t) {
		return v`<div class="surface empty">${w(e, t)}</div>`;
	}
};
x(), s0(), J(), tg(), E(), O(), F(), iy(), i4(), h4(), p2(), $();
var _D = class extends Q {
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
		if (!Object.hasOwn(d4, e.topic ?? "")) throw Error("Full House: a topic is required");
		super.setConfig(e);
	}
	tile(e) {
		let t = this.config?.topic;
		return t && hh(this.discovery(e), t);
	}
	unsure(e, t) {
		return m4(t) ? gv(this.discovery(e)) : [];
	}
	hintsCard(e, t) {
		if (!this.hasHintsCard) return;
		let [n, r] = [this.home(e), this.discovery(e)];
		return { hasHints: T2({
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
			...d2(e, t.household),
			...d2(e, t.security),
			...this.unsure(e, t),
			...this.hasHintsCard ? E2(e, this.home(e), this.discovery(e)) : []
		] : [];
	}
	render() {
		let { hass: e } = this, t = e && this.tile(e);
		if (!t) return y;
		let { name: n, icon: r } = d4[t.topic], i = /* @__PURE__ */ new Date(), { figure: a, line: o, isWarning: s, isQuiet: c } = a4(e, this.dashboard, t, i, this.unsure(e, t), this.hintsCard(e, i));
		return v`<div
      class="surface ${c ? "quiet" : ""} ${s ? "warning" : ""}"
      style=${e0(N(this.dashboard), P(e))}
    >
      <span class="icon"><ha-icon .icon=${r}></ha-icon></span>
      ${this.pageButton(D[t.topic], v`<span class="name">${w(e, n)}</span>
          <span class="figure">${a}</span>
          <span class="label">${o}</span>`)}
    </div>`;
	}
};
x(), Cs(), z(), V(), E(), O(), $();
var vD = "mdi:home-search-outline", yD = 7, bD = class extends Q {
	constructor(...e) {
		super(...e), this.lists = /* @__PURE__ */ new Map();
	}
	static {
		this.styles = [
			Z,
			hw,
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
		ls(e, "entities"), us(e, {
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
		if (!e || !t) return y;
		let n = sc(e, t.entities.map(L)), r = n.reduce((e, { entities: t }) => e + t.length, 0);
		return r === 0 ? y : t.is_most ? v`${gw(w(e, "not_assigned"))}
      <p>${w(e, "assign_devices")}</p>
      <div class="kinds">
        ${S(n, ({ title: e }) => e, ({ title: t, entities: n }) => v`<section class=${n.length >= yD ? "long" : ""}>
              ${gw(w(e, t), !0)}
              <fh-devices-card
                .hass=${e}
                .config=${this.listConfig(t, n)}
              ></fh-devices-card>
            </section>`)}
      </div>` : v`<div class="surface">
        <span class="icon"><ha-icon .icon=${vD}></ha-icon></span>
        ${this.pageButton(D.unassigned, v`<span class="name"
            >${r} ${w(e, r === 1 ? "device_without_room" : "devices_without_room")}</span
          >`)}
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
x();
var xD = 130, SD = 135, CD = 270, wD = 54, TD = (e, t) => {
	let n = (e + SD) * Math.PI / 180, r = (e) => (xD + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, ED = `M${TD(0, 96)}A96 96 0 1 1 ${TD(CD, 96)}`, eO = `M${TD(0, 96)}h0.01`, tO = Array.from({ length: 55 }, (e, t) => {
	let n = t / wD * CD;
	return `M${TD(n, 112)}L${TD(n, t % 9 == 0 ? 124 : 118)}`;
}), nO = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, rO = class extends b {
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
      transform-origin: ${xD}px ${xD}px;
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
		super(), this.pending = new e7(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
		return v`<svg viewBox="0 0 260 226" class=${this.dragged === void 0 ? "" : "dragging"}>
        <g class="ticks">
          ${tO.map((e, n) => ct`<path class=${!this.disabled && n / wD <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${ED} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${ED} />
        <g class="knob" style="transform:rotate(${t * CD}deg)">
          <path d=${eO} />
          <path d=${eO} />
        </g>
        <path
          class="touch"
          d=${ED}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - xD * n, i = e.clientY - t.top - xD * n, a = (Math.atan2(i, r) * 180 / Math.PI - SD + 720) % 360, o = a > 315 ? 0 : Math.min(CD, a);
		return this.toStep(this.min + o / CD * (this.max - this.min));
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
		let t = nO[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
// src/components/slider.ts
x();
var iO = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, aO = 6, oO = class extends b {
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
		super(), this.pending = new e7(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return v`<div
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < aO || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = iO[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
x(), m0(), E();
var sO = class extends b {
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
      ${c(p0)}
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
		e.has("config") && !cO(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? v`${this.card}` : v`<div class="failed">
        ${this.hass ? w(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !cO(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function cO(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
x(), W();
var lO = l`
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
`, uO = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = lO;
	}
	isUsable(e) {
		return !Cc(e);
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || !this.isUsable(t) ? [] : this.controls(e, t).filter((e) => e !== y);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? y : v`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(U(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return v`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e, t = !1) {
		return e.length === 0 ? y : v`<div class="buttons ${t ? "with-text" : ""}">
      ${e.map(({ icon: e, label: n, action: r, on: i, disabled: a }) => v`<button
            class=${i ? "on" : ""}
            aria-label=${n}
            title=${n}
            aria-pressed=${i === void 0 ? y : i}
            ?disabled=${a ?? !1}
            @click=${r}
          >
            <ha-icon .icon=${e}></ha-icon
            >${t ? v`<span>${n.replaceAll("/", "/​")}</span>` : y}
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i, a = !1) {
		if (!Array.isArray(t) || t.length < 2) return y;
		let o = t.map(String), s = o.includes(String(n));
		return this.row(e, "", v`<select
        aria-label=${e}
        ?disabled=${a}
        @change=${(e) => i(e.target.value)}
      >
        ${s ? y : v`<option value="" disabled selected>–</option>`}
        ${o.map((e) => v`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
};
x(), $(), J(), tg(), E(), W(), gg();
var dO = class extends uO {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			lO,
			x5,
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
		let t = X(e, this.dashboard ?? d5), n = xh(t, this.entity);
		if (!n?.program) return [];
		let r = n.program, i = ng(e, n, /* @__PURE__ */ new Date()), a = r.remaining !== void 0 || r.end !== void 0, o = rg(e, n);
		return [
			this.time(e, i),
			r.progress ? S5(i.name, i.progress) : y,
			r.program ? this.line(w(e, "program"), i.program) : y,
			r.phase && a ? this.line(w(e, "phase"), i.phase) : y,
			a ? this.line(T(w(e, "done_at")), i.doneAt) : y,
			r.pause || r.resume || r.unload ? v`<div class="actions">
            ${this.buttons(this.actions(e, r, i.state), !0)}
          </div>` : y,
			o ? this.due(e, o) : y
		];
	}
	line(e, t = "–") {
		return this.row(e, t, y);
	}
	time(e, { state: t, figure: n }) {
		let r = t === "unreachable" ? n : w(e, `program_${t}`);
		return v`<div class="time">
      <span class="figure">${n}</span>
      ${r === n ? y : v`<span class="value">${r}</span>`}
    </div>`;
	}
	actions(e, { pause: t, resume: n, unload: r }, i) {
		let a = (t, n, r) => t && !Cc(e.states[t]) ? [{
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
		return v`<div class="row maintenance">
      <div class="caption">${w(e, "maintenance_due")}</div>
      ${t.length > 0 ? v`<div class="tasks">${t.join(" · ")}</div>` : y}
    </div>`;
	}
};
x(), Tm(), E(), W();
var fO = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, pO = class extends uO {
	constructor(...e) {
		super(...e), this.pending = new e7(this);
	}
	static {
		this.styles = [lO, l`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${w(e, "now")} ${rl(e, r)}` : "", a = K(t, vm.RANGE) && (typeof n.target_temp_low == "number" || !K(t, vm.TARGET)), o = a ? [this.target(e, t, "target_temp_low", w(e, "heat_to"), i), this.target(e, t, "target_temp_high", w(e, "cool_to"), "")] : [this.target(e, t, "temperature", w(e, "target_temperature"), i)], s = typeof n.temperature == "number" || K(t, vm.TARGET | vm.RANGE), c = v`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [v`<div class="targets">
              ${a ? v`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			K(t, vm.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : y,
			K(t, vm.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : y,
			K(t, vm.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : y
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !K(t, n === "temperature" ? vm.TARGET : vm.RANGE)) return i ? this.row(i, "", y) : y;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, _m(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => v`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? v`<div class="dial-row">
        ${l("mdi:minus", w(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${gm(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => rl(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", w(e, "increase"), 1)}
      </div>` : this.row(r, i, v`<div class="buttons">
        ${l("mdi:minus", w(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? rl(e, this.pending.value(n, a)) : "–"}</output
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
		return !Array.isArray(n) || n.length < 2 ? y : this.buttons(n.map(String).map((n) => ({
			icon: fO[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(w(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
};
x(), Tm(), E();
var mO = [
	"curtain",
	"door",
	"gate"
], hO = class extends uO {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = mO.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			K(t, ym.POSITION) && typeof n == "number" ? this.slider(w(e, "position"), n, "set_cover_position", "position") : y,
			this.buttons([
				...K(t, ym.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: w(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...K(t, ym.STOP) ? [{
					icon: "mdi:stop",
					label: w(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...K(t, ym.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: w(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			K(t, ym.TILT_POSITION) && typeof r == "number" ? this.slider(w(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : y
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, v`<fh-slider
        label=${e}
        unit=" %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
};
x(), Tm(), E();
var gO = class extends uO {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [K(t, Sm.SPEED) ? this.row(w(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", v`<fh-slider
              label=${w(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : y, K(t, Sm.PRESET) ? this.choice(w(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : y];
	}
};
x(), E(), W();
var _O = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], vO = [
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
], yO = class extends uO {
	static {
		this.styles = [lO, l`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = el(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = _O.includes(String(r.color_mode));
		return [
			tl(t) ? this.row(w(e, "brightness"), n ? `${a} %` : "–", v`<fh-slider
              label=${w(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : y,
			i.includes("color_temp") ? this.row(w(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", v`<fh-slider
              kind="temperature"
              label=${w(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : y,
			i.some((e) => _O.includes(String(e))) ? this.row(w(e, "color"), n && d ? `${Math.round(u)}°` : "–", v`<fh-slider
                kind="hue"
                label=${w(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${vO.map(({ key: t, shown: n, hs: r }) => v`<button
                      class="color"
                      aria-label=${w(e, t)}
                      title=${w(e, t)}
                      style="background:${n}"
                      @click=${() => this.call("turn_on", { hs_color: r })}
                    ></button>`)}
              </div>`) : y
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
};
x(), E();
var bO = ["locked", "locking"], xO = class extends uO {
	constructor(...e) {
		super(...e), this.question = new dw(this);
	}
	static {
		this.styles = [
			lO,
			uw,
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
		return t.attributes.code_format ? [v`<div class="note">${w(e, "lock_needs_code")}</div>`] : [bO.includes(t.state) ? this.question.button(w(e, "unlock"), () => this.call("unlock"), w(e, "unlock_confirm")) : this.question.button(w(e, "lock"), () => this.call("lock"))];
	}
};
x(), Tm(), E(), W();
var SO = (e) => ["off", "standby"].includes(e.state), CO = class extends uO {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [lO, l`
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
			K(t, q.SOURCE) ? this.choice(w(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), SO(t)) : y
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return v`<div class="now">
      ${typeof a == "string" && a !== this.broken ? v`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : v`<span class="picture"><ha-icon .icon=${Ec(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? v`<div class="artist">${o}</div>` : y}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = SO(t), i = [];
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
		let n = t.attributes.volume_level, r = SO(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = K(t, q.MUTE) ? v`<button
          class=${o ? "on" : ""}
          aria-label=${w(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : y;
		if (K(t, q.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(w(e, "volume"), o ? w(e, "muted") : typeof n == "number" ? `${t} %` : "–", v`<div class="volume">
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
		return K(t, q.VOLUME_STEP) ? this.row(w(e, "volume"), o ? w(e, "muted") : "", v`<div class="buttons">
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
Tm(), E();
var wO = class extends uO {
	constructor(...e) {
		super(...e), this.question = new dw(this);
	}
	static {
		this.styles = [lO, uw];
	}
	willUpdate() {
		let e = this.hass?.states[this.entity];
		e && wm(e) || this.question.stop();
	}
	controls(e, t) {
		return [wm(t) ? this.question.button(w(e, "turn_off"), () => this.call("turn_off"), w(e, "turn_off_confirm")) : this.question.button(w(e, "turn_on"), () => this.call("turn_on"))];
	}
};
x(), $(), E(), El(), W(), py();
var TO = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: Sl(e, t.sensor)
}));
function EO(e, { source: t, value: n, isPercent: r, isUsed: i }) {
	let a = nl(e, e.states[t]);
	return i ? r ? `${gl(e, n)} ${w(e, "part_left")}` : `${a} ${w(e, "part_used")}` : a;
}
var ek = class extends uO {
	constructor(...e) {
		super(...e), this.atOpening = [], this.question = new dw(this);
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
			lO,
			uw,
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
		let t = this.dashboard ?? d5, n = cy(e, t, X(e, t), this.entity);
		if (!n) return [];
		let r = yl(e, n);
		if (this.atOpening.length === 0) {
			let t = n.keepsUnknownParts ? TO(e, n, r) : [];
			this.atOpening = [...r, ...t];
		}
		return this.atOpening.map((t) => this.level(e, t, r.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = cu(e, i?.source ?? t), o = i?.isPercent ? i.value : 0;
		return v`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? EO(e, i) : "–"}</span>
        </div>
        ${r ? v`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
              </div>` : y}
      </div>
      ${n ? this.question.button(w(e, "part_replaced"), () => void e.callService("button", "press", { entity_id: n }), w(e, "part_replaced_confirm"), {
			key: n,
			name: a,
			isDisabled: e.states[n]?.state === "unavailable"
		}) : y}
    </div>`;
	}
}, 
// src/core/vacuum-rooms.ts
tk = 3e3;
async function nk(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), tk);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
x(), Tm(), V(), E(), W(), td();
var rk = class extends uO {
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
		this.styles = [lO, l`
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
		let t = this.hass?.states[this.entity], n = !!t && !Cc(t) && K(t, bm.CLEAN_AREA);
		this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
	}
	async loadAreas(e, t) {
		let n = await nk(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
		t === this.entity && (this.areas = n);
	}
	controls(e, t) {
		let n = lu(e, this.entity, this.dashboard?.hide), r = function(e, t) {
			let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && B(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
			return Number.isFinite(o) ? Math.round(o) : void 0;
		}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : y], a = K(t, bm.CLEAN_AREA);
		return a && this.areas === void 0 ? i : [
			...i,
			a ? this.rooms(e) : y,
			this.settings(e, t, n),
			n ? this.station(e, n) : y,
			r === void 0 ? y : this.row(w(e, "battery"), `${r} %`, y)
		];
	}
	mainButtons(e, t) {
		let n = ["cleaning", "returning"].includes(t.state), r = n && K(t, bm.PAUSE), i = [];
		return r ? i.push({
			icon: "mdi:pause",
			label: w(e, "pause"),
			action: () => this.call("pause")
		}) : K(t, bm.START) && i.push({
			icon: "mdi:play",
			label: w(e, "start"),
			disabled: t.state === "cleaning",
			action: () => this.call("start")
		}), K(t, bm.STOP) && i.push({
			icon: "mdi:stop",
			label: w(e, "stop"),
			disabled: !n && t.state !== "paused",
			action: () => this.call("stop")
		}), K(t, bm.RETURN) && i.push({
			icon: "mdi:home-import-outline",
			label: w(e, "return_home"),
			disabled: ["docked", "returning"].includes(t.state),
			action: () => this.call("return_to_base")
		}), K(t, bm.LOCATE) && i.push({
			icon: "mdi:map-marker-outline",
			label: w(e, "locate"),
			action: () => this.call("locate")
		}), i;
	}
	alert(e, t, n) {
		let r = n.alerts.filter((t) => uu(e, t)), i = r.some((t) => Eu(e, t)), a = [...t.state === "error" && !i ? [fu(e, t)] : [], ...r.map((t) => du(e, t))].join(" · "), { alertHeight: o } = this, s = H(e, t.entity_id) === void 0;
		return v`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : y}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || (s ? T(w(e, "not_reachable")) : w(e, "all_good"))}
      </button>
    </div>`;
	}
	async toggleAlert(e) {
		let t = e.currentTarget;
		this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
	}
	rooms(e) {
		if (this.areas === void 0 || this.areas === "failed") return y;
		if (this.areas.length === 0) return e.user?.is_admin ? v`<div class="note">${w(e, "rooms_not_assigned")}</div>` : y;
		let t = this.areas.map((t) => ({
			id: t,
			name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
		})).sort((t, n) => t.name.localeCompare(n.name, C(e)));
		return this.row(w(e, "rooms_to_clean"), "", v`<div class="rooms">
          ${t.map(({ id: e, name: t }) => {
			let n = this.chosen.includes(e);
			return v`<button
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
		let r = [K(t, bm.SPEED) ? this.choice(w(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : y, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== y);
		return r.length === 0 ? y : v`<div class="settings">${r}</div>`;
	}
	setting(e, t) {
		let n = e.states[t], r = cu(e, t);
		return n.state === "unavailable" ? this.row(r, "", v`<select aria-label=${r} disabled>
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
x(), W(), $(), J();
var ik = {
	"fh-light-controls": yO,
	"fh-climate-controls": pO,
	"fh-cover-controls": hO,
	"fh-media-controls": CO,
	"fh-vacuum-controls": rk,
	"fh-upkeep-controls": ek,
	"fh-fan-controls": gO,
	"fh-lock-controls": xO,
	"fh-appliance-controls": dO,
	"fh-socket-controls": wO
}, ak = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), ok = (e, t, n) => xh(X(e, n), t) !== void 0, sk = (e, t, n) => X(e, n).sockets.has(t), ck = sk, lk = (e, t, n, r) => ck(e, t, n) && !r.includes("controls") ? ["controls", ...r] : r;
// node_modules/lit-html/directives/keyed.js
Ct();
var uk = n(class extends nn {
	constructor() {
		super(...arguments), this.key = y;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (un(e), this.key = t), n;
	}
});
x(), E(), o1(), p1();
var dk = {
	config: { views: [] },
	editMode: !0
}, fk = { views: [] }, pk = class extends b {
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
		this.styles = [r1, l`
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
		super.connectedCallback(), s1().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return y;
		if (!t) return v`<p class="note">${w(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return v`${this.cards.length > 0 ? this.list(e) : y}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? v`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${w(e, "add_another_card")}
            </button>` : this.isInvalid ? v`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${w(e, "discard")}
            </button>` : y}`;
	}
	list(e) {
		return this.cards.map((t, n) => v`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? v`<button
                  class="icon"
                  aria-label="${w(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : y}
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
		return t.picker ? v`<hui-card-picker
      .hass=${e}
      .lovelace=${fk}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? v`<hui-card-element-editor
        .hass=${e}
        .lovelace=${dk}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			mk(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${w(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? v`${uk(this.revision, v`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && mk(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : v`<p class="note">${w(e, "no_card_editor")}</p>`;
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
}, mk = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "";
z(), W();
function hk(e, t, n) {
	return bo(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
var gk = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function _k(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var vk = (e) => e?.sections !== void 0 || e?.add !== void 0;
function yk(e, t, n, r, i, a = (e) => e) {
	let o = U(t), s = (e) => xk(a(e), i), c = wk(s(r), s(hk(t, e, n))), l = c ? {} : { sections: r }, u = { ...e?.entities }, d = { ...e?.domains };
	if (u[t] = Sk(u[t]), n === "domains") {
		d[o] = {
			...Sk(d[o]),
			...l
		};
		for (let [t, n] of Object.entries(u)) {
			if (U(t) !== o || !vk(n)) continue;
			let r = bo(t, e).sections;
			wk(r, bo(t, {
				domains: d,
				entities: u
			}).sections) || (u[t] = {
				...Sk(n),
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
	return Ck({
		domains: Ck(d),
		entities: Ck(u)
	});
}
function bk(e, t, n = !1) {
	return Co.filter((r) => (r !== "controls" || t) && (r !== "members" || U(e) === "light") && (r !== "upkeep" || n || ["vacuum", "fan"].includes(U(e))));
}
var xk = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function Sk(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function Ck(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var wk = (e, t) => JSON.stringify(e) === JSON.stringify(t);
x(), z(), E(), o1(), p1();
var Tk = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], Ek = class extends b {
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
		this.styles = [r1, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), s1().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? y : v`<label>
        ${w(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return v`<label>
        ${w(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return v`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return v`<p class="note">${w(e, "loading")}</p>`;
		let n = t.entities.map(L);
		return this.hasForm ? v`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${Tk}
        .computeLabel=${(t) => w(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : v`<label>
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
eA = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = tA(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = tA(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function tA(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
x(), $(), r3(), E(), W(), py(), i6(), o1();
var nA = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, rA = [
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
], iA = class extends b {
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
			r1,
			i1,
			a1,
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
		super(), this.sort = new eA(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.complete = (e) => {
			let { hass: t, entity: n, dashboard: r } = this;
			return t ? lk(t, n, r, e) : e;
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
		return e ? v`${this.scopes(e)}
      <ul data-list="sections" @keydown=${this.sort.onKey}>
        ${S(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${rA.map(({ section: t, icon: n }) => v`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${w(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${w(e, "reset")}
      </button>
      ${this.footer(e)}` : y;
	}
	scopes(e) {
		let t = U(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => v`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && U(t) === U(e) && vk(n)).length;
		}(this.entity, this.dashboard.popups);
		return v`<fieldset>
      <legend>${w(e, "applies_to")}</legend>
      ${r("entities", w(e, "only_this_device"))}
      ${r("domains", `${w(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? v`<p class="note">${w(e, "others_keep_own")}: ${i}</p>` : y}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => v`<button
        class="icon"
        aria-label="${w(e, n)}: ${a}"
        title=${w(e, n)}
        aria-expanded=${i === void 0 ? y : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return v`<li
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
        ${r === "controls" && ck(e, this.entity, this.dashboard) ? y : typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : v`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
                ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? v`<fh-section-editor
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
		return this.isAsking ? v`<div class="footer" role="alert">
        <p class="problem">${w(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${w(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${w(e, "discard")}</button>
        </div>
      </div>` : v`<div class="footer">
      ${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.yaml ? v`<pre tabindex="0">${this.yaml}</pre>` : y}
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
		return t ? typeof e == "string" ? w(t, nA[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || w(t, "text") : e.type === "entities" ? w(t, "entities") : [w(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		let { hass: e, entity: t, dashboard: n } = this;
		if (!e) return bk(t, !1);
		let r = cy(e, n, X(e, n), t);
		return bk(t, ((e, t, n) => ak.has(U(t)) || ok(e, t, n) || sk(e, t, n))(e, t, n), !!r);
	}
	draft(e) {
		return function(e, t) {
			let n = xk(e, t), r = t.filter((e) => !n.includes(e));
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
			return bo(e, n === "entities" ? t : { domains: t?.domains }).sections;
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
		return this.draft(hk(this.entity, this.dashboard.popups, this.scope));
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(gk(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(_k(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = w(e, "section_empty");
			return;
		}
		let n = gk(this.items), r = (e) => yk(e, this.entity, this.scope, n, this.available(), this.complete);
		this.isSaving = !0;
		try {
			this.finish(await n3(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof T4 && t.reason === "yaml", i = n ? t.block : void 0, a = t instanceof Error ? t.message : String(t);
			this.message = n ? w(e, i ? "yaml_settings" : "yaml_dashboard") : `${w(e, "save_failed")}: ${a}`, n && (this.yaml = e6(i ?? { popups: r(this.dashboard.popups) ?? {} }));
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
x(), s0(), F(), $(), z(), oy(), J(), V(), E(), El(), W(), u2(), gg(), py(), o_(), E_(), d6(), h6();
var aA = 12, oA = "lamplight", sA = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
		};
	}
	static {
		this.styles = [m6, l`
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
      ${_5}
    `];
	}
	constructor() {
		super(), this.dashboard = d5, this.backButton = new u6(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.wasDue = /* @__PURE__ */ new Map(), this.withLines = /* @__PURE__ */ new Set(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = Cg(), this.stopListening = u_(() => this.requestUpdate()), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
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
		return !e || !t ? y : v`<dialog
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
		if (fo(n)) return "";
		if (!("entityId" in t)) return t0(t.kind && ba[t.kind][r], oA, r);
		let i = dc(e, l5(e, this.dashboard), t.entityId), a = e.states[t.entityId], o = this.machine(e, t.entityId);
		return t0(o ? a0(ng(e, o, /* @__PURE__ */ new Date()), a, n, r, i) : T1(a, n, r, i), oA, r);
	}
	machine(e, t) {
		return xh(X(e, this.dashboard), t);
	}
	upkeep(e, t) {
		return cy(e, this.dashboard, X(e, this.dashboard), t);
	}
	hasUpkeepLines(e, t) {
		let n = this.upkeep(e, t);
		return n ? ((n.keepsUnknownParts || yl(e, n).length > 0) && this.withLines.add(t), this.withLines.has(t)) : !1;
	}
	sections(e, t, n) {
		let r = lk(e, t, this.dashboard, n), i = this.wasDue.get(t) ?? function(e, t, n, r) {
			let i = new Set(n.rated.flatMap(({ isShown: e, parts: t = [] }) => e ? t.map(({ sensor: e }) => e) : []));
			return yl(e, { parts: sy(e, (cy(e, t, n, r)?.parts ?? []).flatMap(Cl).filter(({ sensor: e }) => i.has(e))) }).some(({ isDue: e }) => e);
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
		let a = i !== void 0 && this.isSocket(e, i), o = a || i !== void 0 && !!this.machine(e, i), s = i && !a && !this.isEditing ? n7(e, e.states[i], t) : y;
		return v`<header>
      ${this.stack.length > 1 || this.isEditing ? v`<button class="tool" aria-label=${w(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : y}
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
		let n = t.kind !== void 0 && !fo(N(this.dashboard)), r = v`<span class="circle ${n ? "active" : ""}">
      <ha-icon .icon=${t.icon}></ha-icon>
    </span>`;
		return v`${this.header(e, t.title, String(t.entities.length), r)}
      <div class="body">
        ${t.groups ? t.groups.map(({ title: e, entities: t }) => this.block(e, this.entityCards(t))) : v`<section>${this.entityCards(t.entities, !0)}</section>`}
        ${t.allOff ? v`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${w(e, "all_lights_off")}
              </button>` : y}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = bo(t, this.dashboard.popups), i = this.machine(e, t), a = /* @__PURE__ */ new Date(), o = i && ng(e, i, a), s = ly(X(e, this.dashboard), t), c = i ? hg(e, i, a) : !s && Tc(n), l = s ? my(n) : (o ?? Ec(n)).icon, u = v`<span class="circle ${c ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? l}></ha-icon>
    </span>`, d = dc(e, l5(e, this.dashboard), t)?.name, f = s ? su(e, t) : o?.name ?? G(n, t), p = r.title ?? ou(f, d), m = s ? s.state : t, h = [d, m && nl(e, e.states[m])].filter(Boolean).join(" · "), g = this.sections(e, t, r.sections);
		return v`${this.header(e, p, h, u, t)}
    ${uk(t, v`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, g)}
      </div>`)}`;
	}
	content(e, t, n) {
		return v`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin && this.canSavePopups(e) ? v`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${w(e, "edit_popup")}
              </button>` : y}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${w(e, "more")}
        </button>
      </div>`;
	}
	canSavePopups(e) {
		let t = __(e, this.urlPath);
		return typeof t != "object" || t.canSavePopups;
	}
	editor(e) {
		return v`<fh-popup-editor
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
		let { rooms: n } = l5(e, this.dashboard), r = n.find(({ lightMembers: e }) => t in e);
		if (r) return r.lightMembers[t];
		let { unassigned: i } = X(e, this.dashboard).layout;
		return function(e, t, n) {
			return oc(e, xc(t, "light").filter((t) => e.states[t])).members[n] ?? [];
		}(e, i.entities, t);
	}
	section(e, t, n, r) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = this.singleLights(e, t);
			return n.length === 0 ? y : this.block(w(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return this.hasUpkeepLines(e, t) ? this.block(w(e, "upkeep"), v`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : y;
		if (n === "history") {
			let n = ly(X(e, this.dashboard), t), r = [w(e, "history"), n && cu(e, t)];
			return this.block(r.filter(Boolean).join(" · "), this.card({
				type: "history-graph",
				hours_to_show: 24,
				entities: [t]
			}));
		}
		if (n === "device") {
			let n = this.others(e, t, r), i = ay(e, t, this.dashboard.hide) !== void 0, a = (t) => U(t) === "lock" || this.isSocket(e, t), o = n.filter(a), s = n.filter((e) => !a(e));
			return n.length === 0 ? y : this.block(w(e, "also_on_device"), v`${this.entityCards(o)}
            ${s.length > 0 ? this.card({
				type: "entities",
				entities: i ? s.map((t) => ({
					entity: t,
					name: cu(e, t)
				})) : s,
				show_header_toggle: !1
			}) : y}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(L), !0)) : this.block(n.title, v`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = ay(e, t, r), a = this.upkeep(e, t), o = n.includes("controls"), s = n.includes("upkeep"), c = o && s ? wl(i) : void 0;
		if (c) {
			let n = this.readings.get(t) ?? c.filter((t) => !Cc(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let l = this.machine(e, t), u = [...o ? i?.controls ?? l?.entities ?? [] : [], ...s && a ? Tl(a) : []];
		return uc(e, t, r).filter((e) => !u.includes(e)).slice(0, aA);
	}
	controls(e, t) {
		if (U(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (U(t)) {
				case "light": return v`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
				case "climate": return v`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
				case "cover": return v`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
				case "media_player": return v`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
				case "vacuum": return v`<fh-vacuum-controls
        .hass=${e}
        .entity=${t}
        .dashboard=${n}
      ></fh-vacuum-controls>`;
				case "fan": return v`<fh-fan-controls .hass=${e} .entity=${t}></fh-fan-controls>`;
				case "lock": return v`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
				case "sensor": return ok(e, t, n) ? v`<fh-appliance-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-appliance-controls>` : y;
				case "switch": return sk(e, t, n) ? v`<fh-socket-controls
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
		return v`<section>${e ? v`<h3>${e}</h3>` : y}${t}</section>`;
	}
	card(e) {
		return v`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return !this.hass || e.length === 0 ? y : y5(this.hass, this.dashboard, e, t);
	}
};
vb(), E();
var cA = "var(--fh-background)", lA = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), uA = (e, t, n) => n.map(({ title: n, entities: r }) => ({
	type: "grid",
	cards: [lA(t, w(e, n)), {
		type: "custom:fh-devices-card",
		entities: r,
		dashboard: t
	}]
})), dA = (e) => ({
	title: e,
	hide_date: !0,
	hide_chips: [...cb]
}), fA = ({ config: e, header: t, sections: n, ...r }) => ({
	...r,
	subview: !0,
	type: "sections",
	max_columns: 3,
	background: cA,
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
V(), E(), O(), h4();
function pA(e, t, { layout: { today: n, tiles: r, unassigned: i } }) {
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
		topics: a.length > 0 ? [lA(t, w(e, "topics")), ...a] : [],
		suggestions: [{
			type: "custom:fh-suggestions-card",
			dashboard: t
		}]
	};
}
var mA = (e, t, { layout: { today: n, tiles: r, unassigned: i } }) => [
	...n ? [function(e, t) {
		let n = w(e, "today");
		return fA({
			config: t,
			title: n,
			path: D.today,
			icon: i7,
			header: dA(n),
			sections: [hA({
				type: "custom:fh-today-page-card",
				dashboard: t
			}), gA(t)]
		});
	}(e, t)] : [],
	...r.map((n) => function(e, t, n) {
		let { name: r, icon: i } = d4[n.topic], a = w(e, r), o = _A(e, t, n), s = vA(e, t, n);
		return fA({
			config: t,
			title: a,
			path: D[n.topic],
			icon: i,
			header: dA(a),
			sections: [...n.topic === "household" ? [...o, ...s] : [...s, ...o], gA(t)]
		});
	}(e, t, n)),
	...i.entities.length > 0 && !i.isMost ? [function(e, t, n) {
		let r = w(e, "not_assigned");
		return fA({
			config: t,
			title: r,
			path: D.unassigned,
			icon: vD,
			header: dA(r),
			sections: uA(e, t, sc(e, n))
		});
	}(e, t, i.entities)] : [],
	function(e, t) {
		let n = w(e, "found");
		return fA({
			config: t,
			title: n,
			path: D.found,
			icon: "mdi:text-search",
			header: dA(n),
			sections: [hA({
				type: "custom:fh-found-card",
				dashboard: t
			})]
		});
	}(e, t)
], hA = (e) => ({
	type: "grid",
	column_span: 3,
	cards: [e]
}), gA = (e) => hA({
	type: "custom:fh-found-link-card",
	dashboard: e
});
function _A(e, t, { household: n, security: r }) {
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
	}] : []], l = lA(t, w(e, o ? "topic_household" : "devices"));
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
function vA(e, t, { household: n, security: r }) {
	if (r.length === 0) return [];
	let i = n.length > 0, a = {
		type: "custom:fh-security-card",
		dashboard: t,
		below_heading: i
	};
	return i ? [{
		type: "grid",
		cards: [lA(t, w(e, "topic_security")), a]
	}] : [{
		type: "grid",
		column_span: 3,
		cards: [a]
	}];
}
$(), z(), J(), E(), C8(), O(), o_();
function yA(e, t, n, { today: r, unassigned: i, topics: a, suggestions: o }) {
	let s = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: r_(t),
		path: vr,
		icon: "mdi:home-outline",
		type: "sections",
		max_columns: 3,
		background: cA,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				s("fh-header-card", { grid_options: { columns: "full" } }),
				...r,
				...n.length > 0 ? [lA(t, w(e, "rooms"))] : [],
				...x8(t, n).map(({ room: e, wide: t }) => s("fh-room-card", {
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
			cards: [lA(t, w(e, "active_now")), s("fh-active-card")]
		}] }
	};
}
var bA = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function xA(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var SA = class extends HTMLElement {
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
			So(e, t), function(e) {
				i_.add(e);
			}(e);
			let n = l5(t, e), r = mh(t, e, n), i = [
				yA(t, e, n.rooms, pA(t, e, r)),
				...n.rooms.map((n) => function(e, t, n) {
					return fA({
						config: t,
						title: n.name,
						path: yr(n.id),
						icon: n.icon,
						header: { room: n.id },
						sections: uA(e, t, tc(n))
					});
				}(t, e, n)),
				...mA(t, e, r)
			];
			return {
				title: r_(e),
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
							cards: [...t.cards, i(((e) => r.some((t) => t.path === e) ? e : vr)(e.path))]
						} : t)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: xA(e.cards ?? [], bA, (e) => ({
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
								sections: xA(e.sections, (e) => bA(e) && r(e).some(bA), (e) => ({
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
					background: cA,
					...e.sections && { type: "sections" },
					...e,
					path: es(e, t)
				})), s7(t, e, r.layout)),
				[t_]: e
			};
		}(e, t);
	}
};
x(), $(), z(), ni(), m0(), V(), E(), O(), T3(), E_(), p6(), F(), o1(), p1();
var CA = (e) => typeof e == "string" && e.trim() !== "" ? e : "", wA = {
	title: CA,
	name: CA,
	icon: CA,
	path: (e) => CA(e).trim(),
	weather: CA,
	color: (e) => ej(e),
	accent_color: (e) => ej(e)
}, TA = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, wA[e]?.(t) ?? t])), EA = (e) => e === void 0 ? void 0 : String(e).split(",").map(Number), ej = (e) => Array.isArray(e) ? e.join(", ") : void 0, tj = k(ya.base).join(", "), nj = class extends b {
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
			r1,
			i1,
			l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${f6}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${c(p0)}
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.pathsInBar = /* @__PURE__ */ new Map(), this.sort = new eA(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : e === "bar" ? this.moveInBar(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = y3(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return a3(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, w(e, "new_page"))));
		}, this.isTakenOver = !1, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		So(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.pathsInBar.clear(), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), this.stopListening = u_(() => this.requestUpdate()), s1().then(({ form: e }) => this.hasForm = e);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopListening?.();
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && va(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? y : this.hasForm === void 0 ? v`<p class="note">${w(e, "loading")}</p>` : this.hasForm ? v`${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.group("left_out_hints", "mdi:bell-off-outline", this.leftOutHints(e, t))}
      ${this.isTakenOver ? y : this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.bar(e, t)}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      ${this.foundLink(e, t)}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : v`<p class="note">${w(e, "no_form")}</p>`;
	}
	foundLink(e, t) {
		let n = __(e);
		if (!(typeof n == "object" && n.canSavePopups && n.hasPage(D.found))) return y;
		let r = window.location.pathname.split("/")[1] ?? "", i = !this.isTakenOver && JSON.stringify(n.config) !== JSON.stringify(t);
		return v`<div class="found-link">
      <a class="found" href="/${r}/${D.found}">
        <ha-icon icon="mdi:text-search"></ha-icon>${w(e, "found")}
        <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
      </a>
      <p class="note">${w(e, i ? "found_unsaved" : "found_link_note")}</p>
    </div>`;
	}
	group(e, t, n, r = !1) {
		return v`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${w(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = uo.map((t) => ({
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
		return v`${this.form([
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
			...a && { accent_color: EA(t.accent_color ?? tj) },
			...o && { theme_color: t.theme_color === !0 },
			weather: t.weather
		}, (e) => {
			let n = TA(e);
			(e.style ?? N(t)) === N({}) && (n.style = void 0), n.accent_color === tj && (n.accent_color = void 0), this.change(a3(t, n));
		})}
    ${a && t.accent_color ? v`<button
            class="reset-accent"
            @click=${() => this.change(a3(t, { accent_color: void 0 }))}
          >
            <ha-icon icon="mdi:restore"></ha-icon>${w(e, "standard_color")}
          </button>` : y}`;
	}
	rooms(e, t) {
		let { isTakenOver: n } = this, r = o3(e, t).filter((e) => !(n && e.isHidden)), i = r.length > 0 || X(e, t).layout.unassigned.entities.length > 0;
		return v`<p class="note">${w(e, i ? n ? "rooms_note_taken_over" : "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${S(r, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order && !n ? v`<button
              class="reset-order"
              @click=${() => this.change(a3(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${w(e, "sort_by_name")}
            </button>` : y}`;
	}
	room(e, t, n) {
		let r = t.rooms?.[n.id], i = {
			name: r?.name,
			icon: r?.icon,
			color: EA(n.color)
		};
		return this.row({
			list: "rooms",
			key: n.id,
			label: n.name,
			isHidden: n.isHidden,
			isSortable: !this.isTakenOver,
			head: v`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.isTakenOver ? y : this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(s3(t, n.id, { hide: !n.isHidden }))),
			details: () => v`${this.form([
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
			], i, (e) => this.change(s3(t, n.id, TA(e))))}
        ${r?.color ? v`<button
                class="reset-color"
                @click=${() => this.change(s3(t, n.id, { color: void 0 }))}
              >
                ${w(e, "automatic_color")}
              </button>` : y}`
		});
	}
	hiddenDevices(e, t) {
		return v`<p class="note">
        ${w(e, this.isTakenOver ? "hidden_note_taken_over" : "hidden_note")}
      </p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(L) }, ({ hide: e }) => this.change(_3(t, Array.isArray(e) ? e : [])))}`;
	}
	leftOutHints(e, t) {
		return v`<p class="note">${w(e, "left_out_hints_note")}</p>
      ${this.form([{
			name: "leave_out",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { leave_out: (t.hints?.leave_out ?? []).map(L) }, ({ leave_out: e }) => this.change(v3(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return v`<p class="note">${w(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${S(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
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
			label: CA(n.title) || w(e, "new_page"),
			isSortable: !0,
			head: n.icon ? v`<ha-icon class="room" .icon=${n.icon}></ha-icon>` : y,
			tools: this.tool("mdi:delete-outline", "remove", n.title, () => this.removePage(t, r)),
			details: () => v`${this.form([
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
				path: es(n, r)
			}, (e) => this.changePage(t, r, TA(e)))}
        ${n.sections ? v`<p class="note">${w(e, "sections_note")}</p>` : v`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(d3(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	pagesForBar(e, t) {
		let n = (e, n) => {
			let r = e.map(({ path: e }) => e);
			return c7(t, e.filter(({ path: e }, t) => e !== "home" && r.indexOf(e) === t), n);
		};
		if (!this.isTakenOver) return n(s7(e, t, X(e, t).layout), () => !0);
		let r = __(e);
		if (typeof r == "object" && r.bars?.size) return n([...r.bars.values()].flat(), r.hasPage);
	}
	bar(e, t) {
		let n = this.pagesForBar(e, t);
		return n ? this.group("bar", "mdi:dock-bottom", v`<p class="note">${w(e, n.length > 0 ? "bar_note" : "bar_empty")}</p>
        <ul data-list="bar" @keydown=${this.sort.onKey}>
          ${S(l7(t, n), ({ path: e }) => e, (n) => this.pageInBar(e, t, n))}
        </ul>
        ${t.bar?.order ? v`<button class="reset-bar" @click=${() => this.change(x3(t))}>
                <ha-icon icon="mdi:restore"></ha-icon>${w(e, "default_order")}
              </button>` : y}`) : y;
	}
	pageInBar(e, t, n) {
		let r = t.bar?.hide?.includes(n.path) === !0, i = CA(n.title) || w(e, "new_page");
		return this.row({
			list: "bar",
			key: n.path,
			label: i,
			isHidden: r,
			isSortable: !0,
			head: v`<ha-icon class="room" .icon=${n.icon ?? "mdi:view-dashboard-outline"}></ha-icon>`,
			tools: this.tool(r ? "mdi:eye-off-outline" : "mdi:eye-outline", r ? "show" : "hide", i, () => this.change(function(e, t, n) {
				let r = (e.bar?.hide ?? []).filter((e) => e !== t);
				return b3(e, { hide: n ? [...r, t] : r });
			}(t, n.path, !r)))
		});
	}
	popups(e, t) {
		let n = yc.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(f3(t, e, n, {}));
		};
		return v`<p class="note">${w(e, "popups_note")}</p>
      <ul data-list="popups">
        ${S(function(e) {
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
				return delete r[n], p3({
					...e,
					popups: {
						...e.popups,
						[t]: r
					}
				});
			}(t, n, r))),
			details: () => v`${this.form([{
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
			}, (e) => this.change(f3(t, n, r, TA(e))))}
                ${i.sections || i.add ? v`<button
                        class="reset-content"
                        @click=${() => this.change(f3(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${w(e, "reset_content")}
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
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", CA(e)) : r("domains", CA(t)))}`;
	}
	row({ list: e, key: t, label: n, note: r, isHidden: i = !1, isSortable: a = !1, head: o = y, tools: s, details: c }) {
		let l = `${e}/${t}`, u = this.opened === l, d = [
			i && "hidden",
			!a && "plain",
			this.sort.isDragged(e, t) && "dragged"
		];
		return v`<li data-key=${t} class=${d.filter(Boolean).join(" ")}>
      <div class="row">
        ${a ? v`<button
                class="icon handle"
                aria-label="${w(this.hass, "move")}: ${n}"
                title=${w(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : y}
        ${o}
        <span class="grow"
          >${n}${r ? v`<span class="kind">${r}</span>` : y}</span
        >
        ${s}
        ${c ? this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u) : y}
      </div>
      ${u && c ? v`<div class="form">${c()}</div>` : y}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return v`<button
      class="icon"
      aria-label="${w(this.hass, t)}: ${n}"
      title=${w(this.hass, t)}
      aria-expanded=${i ?? y}
      @click=${r}
    >
      <ha-icon .icon=${e}></ha-icon>
    </button>`;
	}
	form(e, t, n) {
		let r = Object.fromEntries(e.map(({ name: e, label: t }) => [e, t]));
		return v`<ha-form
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
		let i = _k(o3(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return a3(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	moveInBar(e, t) {
		let { hass: n, config: r } = this, i = n && r && this.pagesForBar(n, r);
		if (!i) return;
		let a = _k(l7(r, i), e, t);
		this.announce(a[t].title, t, a.length);
		let o = (e) => e.map(({ path: e }) => e);
		this.change(function(e, t, n) {
			let r = (e) => {
				let r = t.slice(0, e);
				return C3(t.slice(e), n.filter((e) => !r.includes(e)));
			}, i = t.findIndex((e, t) => r(t)), a = (e.bar?.order ?? []).filter((e) => !t.includes(e));
			return b3(e, { order: [...t.slice(0, i), ...a] });
		}(r, o(a), o(i)));
	}
	changePage(e, t, n) {
		let r = this.pageKeys[t], i = this.pathsInBar.get(r) ?? es(e.views[t], t);
		n.path !== void 0 && (S3(e, t, n.path) ? this.pathsInBar.set(r, i) : this.pathsInBar.delete(r)), this.change(d3(e, t, n, i));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = _k(this.pageKeys, e, t), this.change(c3(n, (n) => _k(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0);
		let n = this.pathsInBar.get(this.pageKeys[t]);
		this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(u3(e, t, n));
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
		let n = p3(e);
		try {
			if (this.isCodeInvalid) throw Error(w(t, "code_invalid"));
			So(n, t);
		} catch (e) {
			let n = e instanceof Error ? e.message : String(e);
			this.message = `${w(t, "not_applied")} ${n.replace(/^Full House Dashboard: /, "")}`, this.reportCheck(!1);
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
vb(), nx(), ux(), E(), F(), d6(), v6();
var rj = {
	"fh-slider": oO,
	"fh-switch": t7,
	"fh-dial": rO,
	...ik,
	"fh-popup-editor": iA,
	"fh-section-editor": Ek,
	"fh-cards-editor": pk,
	"fh-settings-editor": nj,
	"fh-settings-dialog": _6,
	"fh-card-editor": C1,
	"fh-embedded-card": sO,
	"fh-popup": sA,
	"fh-entity-card": r7,
	"fh-room-card": lx,
	"fh-header-card": gb,
	"fh-heading-card": _w,
	"fh-devices-card": T5,
	"fh-navigation-card": pT,
	"fh-active-card": r,
	"fh-hints-card": cT,
	"fh-appliance-card": C5,
	"fh-today-card": dD,
	"fh-today-page-card": gD,
	"fh-topic-card": _D,
	"fh-unassigned-card": bD,
	"fh-household-card": dT,
	"fh-security-card": mT,
	"fh-found-card": eT,
	"fh-found-link-card": nT,
	"fh-suggestions-card": hT,
	"ll-strategy-dashboard-full-house": SA
};
function ij() {
	(function() {
		if (document.getElementById(mo)) return;
		let e = document.createElement("style");
		e.id = mo, e.textContent = `${hi}
${(
		// src/core/tokens.ts
		function() {
			let e = {
				"accent-base": ya.base,
				"accent-bright": ya.bright,
				...wa
			};
			return [
				`:root { ${ho(e)} }`,
				...uo.flatMap((e) => {
					let { shared: t, light: n, dark: r } = lo[e], i = `:root[data-fh-style="${e}"]`;
					return [`${i} { ${ho({
						...t,
						...n
					})} }`, `${i}[data-fh-mode="dark"] { ${ho(r)} }`];
				}),
				wi.flatMap((e) => ["light", "dark"].flatMap((t) => vi.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(sa[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
			].join("\n");
		})()}`, document.head.append(e);
	})(), customElements.get("fh-popup") || (
	// src/popup/back-button.ts
	function() {
		let e = (e) => {
			l6 === 0 && s6(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	})();
	for (let [e, t] of Object.entries(rj)) customElements.get(e) || customElements.define(e, t);
	(
	// src/cards/picker.ts
	function() {
		window.customCards = window.customCards ?? [];
		for (let e of ex) window.customCards.some(({ type: t }) => t === `fh-${e}-card`) || window.customCards.push(tx(e));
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
ij();
export { ij as register };
