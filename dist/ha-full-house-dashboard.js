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
y5, i, a, o, s, c, l, u, d, f = e((() => {
	y5 = globalThis, i = y5.ShadowRoot && (y5.ShadyCSS === void 0 || y5.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, a = Symbol(), o = /* @__PURE__ */ new WeakMap(), s = class {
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
			let t = document.createElement("style"), r = y5.litNonce;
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
function j(e, t) {
	let [n, r] = [br(e), br(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function xr(e, t, n) {
	let r = j(Cr, t) > j(M, t) ? Cr : M;
	for (let i = 100; i > 0; i -= Er) {
		let a = A(e, i, r);
		if (j(a, t) >= n) return a;
	}
	return r;
}
function Sr(e, t, n, r) {
	for (let i = 100; i > 0; i -= Er) {
		let a = A(e, i, r);
		if (t.every((e) => j(a, e) >= n)) return a;
	}
	return r;
}
var Cr, M, wr, Tr, Er, N, ei, ti = e((() => {
	Cr = [
		0,
		0,
		0
	], M = [
		255,
		255,
		255
	], wr = [
		21,
		24,
		28
	], Tr = 4.5, Er = 2, N = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`, ei = (e) => j(M, e) >= 4.5 ? M : xr(wr, e, Tr);
}));
// src/core/filled.ts
function ni(e, t, n) {
	let r = n === "light" ? Cr : M, i = Sr(e, t, 3, r), a = ei(e), o = Sr(A(a, ri, e), [e], Tr, a), s = A(a, ii, e), c = j(o, s) >= 4.5 ? s : A(a === M ? Cr : M, ii, e), l = {
		"accent-base": e,
		accent: i,
		"accent-text": Sr(e, t, Tr, r),
		"on-accent": ei(i),
		fill: i,
		"switch-on": i,
		"switch-knob": j(M, i) >= 3 ? M : ei(i),
		"icon-on": i,
		"text-on": a,
		"text-soft-on": o,
		"control-on": c,
		"track-on": A(a, ai, e)
	};
	return Object.fromEntries(Object.entries(l).map(([e, t]) => [e, N(t)]));
}
var ri, ii, ai, oi = e((() => {
	ti(), ri = 86, ii = 18, ai = 34;
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?inline
si, ci = e((() => {
	si = "data:font/woff2;base64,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";
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-ext-wght-normal.woff2?inline
li, ui = e((() => {
	li = "data:font/woff2;base64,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";
})), 
// src/core/fonts.ts
di, fi, pi, mi, hi = e((() => {
	ci(), ui(), di = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", fi = "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF", pi = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, mi = [pi("Full House Figtree", si, di), pi("Full House Figtree", li, fi)].join("\n");
}));
// src/core/time-of-day.ts
function gi(e) {
	return e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening";
}
var _i, vi, yi = e((() => {
	_i = [
		"morning",
		"day",
		"evening",
		"night"
	], vi = 6;
}));
// src/core/scenes.ts
function bi(e, t) {
	let [n, r] = wi[e][t];
	return {
		background: `linear-gradient(180deg, ${n}, ${r} 189px, ${Ti[e]} 420px)`,
		header: n
	};
}
function xi(e, t) {
	let [n, r] = Ei[e][t], i = (e) => N(A(k(r), e, k(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
	return {
		background: `radial-gradient(circle at ${ea[t]}, ${a})`,
		header: n
	};
}
function Si(e, t) {
	let { text: n, tones: r, hills: i } = ta[e][t], a = k(na[t]).join(", "), o = `radial-gradient(circle closest-side, ${na[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = ra[t], c = s ? ia.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
	return {
		background: [
			`${function(e) {
				return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${aa.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
			}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
			...c,
			`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
		].join(", "),
		header: r[0],
		text: n,
		sun: o
	};
}
var Ci, wi, Ti, Ei, ea, ta, na, ra, ia, aa, oa, sa = e((() => {
	ti(), yi(), Ci = [
		"lamplight",
		"rooms",
		"sky"
	], wi = {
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
	}, Ti = {
		light: "#fbfbfc",
		dark: "#101215"
	}, Ei = {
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
	}, ea = {
		morning: "110px 350px",
		day: "50% -20px",
		evening: "calc(100% - 100px) 320px",
		night: "calc(100% - 190px) 40px"
	}, ta = {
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
	}, na = {
		morning: "#fff0d2",
		day: "#fff6cf",
		evening: "#ffd9a6",
		night: "#f6f8ff"
	}, ra = {
		evening: .35,
		night: .9
	}, ia = [
		["12% 13%", 1.5],
		["28% 29%", 1],
		["41% 8%", 2],
		["57% 20%", 1],
		["69% 11%", 1.5],
		["83% 31%", 1],
		["93% 18%", 2]
	], aa = [
		[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
		[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
		[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
	], 100 * (1 - aa.reduce((e, [t]) => e * (1 - t), 1)), oa = {
		lamplight: bi,
		rooms: xi,
		sky: Si
	};
}));
// src/core/theme-colors.ts
function ca({ themes: e, selectedTheme: t }, n) {
	let r = e?.themes?.[e.theme ?? ""];
	if (!r || n === "primary-color" && t?.primaryColor) return !0;
	let { modes: i, ...a } = r;
	return Object.keys({
		...a,
		...i?.[e?.darkMode ? "dark" : "light"]
	}).some((e) => e === n || ma[n]?.test(e));
}
function la(e) {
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
	let c = o.slice(0, 3).map((e) => s ? ha(e, 1) * 255 : ha(e, 255)).map((e) => Math.min(255, Math.max(0, Math.round(e)))), l = Math.min(1, Math.max(0, ha(o[3] ?? "1", 1)));
	if ([...c, l].every(Number.isFinite)) return {
		color: [
			c[0],
			c[1],
			c[2]
		],
		alpha: l
	};
}
var ua, da, fa, pa, ma, ha, ga = e((() => {
	ti(), oi(), ua = 14, da = 18, fa = 7, pa = 1.03, ma = {
		"primary-color": /^ha-color-primary-/,
		"primary-text-color": /^ha-color-text-primary$/,
		"secondary-text-color": /^ha-color-text-secondary$/
	}, ha = (e, t) => e.endsWith("%") ? Number(e.slice(0, -1)) / 100 * t : Number(e);
}));
function _a(e, t) {
	let { dataset: n } = document.documentElement, { mode: r, values: i } = function(e, t) {
		let n = [
			e.themes,
			e.selectedTheme?.primaryColor,
			P(t),
			t.accent_color
		];
		return (!_o || n.some((e, t) => e !== _o.key[t])) && (_o = {
			key: n,
			look: function(e, t) {
				let n = F(e), r = P(t);
				if (r === "theme") return function(e, t) {
					let n = getComputedStyle(document.documentElement);
					return function(e, t, n, r) {
						let i = (t, n) => {
							let r = e(t);
							return r && A(r.color, r.alpha * 100, n);
						}, a = t[n ? "dark" : "light"], o = i("primary-background-color", n ? Cr : M), s = o ?? k(a.background), c = j(Cr, s) >= j(M, s) ? "light" : "dark", l = c === "light" ? Cr : M, u = t[c], d = (e, t) => e && j(l, e) >= 4.5 ? e : k(t), f = i("card-background-color", s), p = d(f && j(l, A(l, ua, f)) >= 4.5 ? f : void 0, u.surface), m = d(i("secondary-background-color", p), u.control), h = j(m, p) < pa ? function(e, t) {
							let n = A(t, fa, e);
							return j(t, n) >= 4.5 ? n : A(t === M ? Cr : M, fa, e);
						}(p, l) : m, g = o ?? k(u.popup), _ = [
							s,
							g,
							p,
							h
						], ee = Sr(k(r.warning), _, Tr, l), te = Sr(k(r.caution), _, 3, l), ne = [..._, A(ee, ua, p)], re = (e, t) => Sr(i(e, p) ?? k(t), ne, Tr, l), ie = re("primary-text-color", u.text), ae = N(i("divider-color", p) ?? k(u.line)), oe = i("primary-color", p) ?? k(u.accent);
						return {
							mode: c,
							values: {
								background: N(s),
								header: N(s),
								popup: N(g),
								surface: N(p),
								"surface-solid": N(p),
								control: N(h),
								track: N(A(ie, da, p)),
								text: N(ie),
								"text-soft": N(re("secondary-text-color", u["text-soft"])),
								line: ae,
								shadow: `0 0 0 1px ${ae}`,
								"shadow-solid": `0 0 0 1px ${ae}`,
								warning: N(ee),
								caution: N(te),
								"on-warning": N(ei(ee)),
								"tint-white": "0%",
								...ni(oe, _, c)
							}
						};
					}((t) => ca(e, t) ? function(e) {
						let t = e.trim();
						return t ? la(t) ?? function(e) {
							let t = document.createElement("fh-probe");
							if (t.style.color = `color-mix(in srgb, ${e}, ${e})`, !t.style.color) return;
							document.head.append(t);
							let { color: n } = getComputedStyle(t);
							return t.remove(), la(n);
						}(t) : void 0;
					}(n.getPropertyValue(`--${t}`)) : void 0, go, t, {
						warning: ba,
						caution: Sa
					});
				}(e, n === "dark");
				let i = r === "focus" ? k(String(t.accent_color ?? "")) : void 0;
				if (!i || N(i) === va.base) return {
					mode: n,
					values: {}
				};
				let { background: a, surface: o, popup: s, control: c } = so[n];
				return {
					mode: n,
					values: ni(i, [
						a,
						o,
						s,
						c
					].map((e) => k(e)), n)
				};
			}(e, t)
		}), _o.look;
	}(e, t), a = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? gi(t.getHours()) : r < -6 ? "night" : r > vi ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), o = P(t);
	(function(e) {
		if (e === vo) return;
		let { style: t } = document.documentElement;
		for (let n of Object.keys(vo)) n in e || t.removeProperty(`--fh-${n}`);
		for (let [n, r] of Object.entries(e)) t.setProperty(`--fh-${n}`, r);
		vo = e;
	})(i), n.fhMode !== r && (n.fhMode = r), n.fhStyle !== o && (n.fhStyle = o), n.fhTime !== a && (n.fhTime = a);
}
var va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, P, po, mo, F, ho, go, _o, vo, I = e((() => {
	ti(), oi(), hi(), sa(), yi(), ga(), va = {
		base: "#12707a",
		bright: "#6cc7d0"
	}, ya = {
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
	}, ba = "#be4a32", xa = [
		"47, 122, 76",
		"178, 84, 26",
		"106, 86, 184",
		"28, 115, 146",
		"168, 66, 92",
		"122, 108, 40",
		"52, 92, 176",
		"140, 72, 140"
	], Sa = "#c27b0a", Ca = {
		warning: ba,
		"warning-text": "var(--fh-warning)",
		caution: Sa,
		"on-warning": "#fff"
	}, wa = {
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
	}, Ta = {
		accent: "var(--fh-text)",
		"accent-text": "var(--fh-text)",
		"on-accent": "var(--fh-surface-solid)",
		fill: "var(--fh-text)",
		"switch-on": "var(--fh-text)",
		"switch-knob": "var(--fh-surface-solid)",
		"icon-on": "var(--fh-text)",
		"shadow-accent": "none"
	}, Ea = {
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
		"accent-foreign": ya.media.light
	}, eo = { "text-soft": "#535b65" }, to = {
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
		"accent-foreign": ya.media.dark
	}, no = {
		"surface-rest": "rgba(255, 255, 255, 0.58)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#fff",
		"text-on": "#15181c",
		"text-soft-on": "#5b636d",
		"control-on": "#eef1f4",
		"track-on": "#d5dae0",
		"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
	}, ro = {
		"surface-rest": "rgba(26, 29, 34, 0.7)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#2a2f37",
		"text-on": "#f2f4f6",
		"text-soft-on": "#b0b8c2",
		"control-on": "rgba(255, 255, 255, 0.1)",
		"track-on": "rgba(255, 255, 255, 0.2)",
		"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
	}, io = {
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)",
		"surface-on": "var(--fh-accent-base)",
		"text-on": "#fff",
		"text-soft-on": "rgba(255, 255, 255, 0.86)",
		"control-on": "rgba(255, 255, 255, 0.18)",
		"track-on": "rgba(255, 255, 255, 0.34)",
		"accent-foreign": "var(--fh-accent-text)",
		"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
	}, ao = {
		control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
		"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
		line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)"
	}, oo = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", so = {
		shared: {
			...wa,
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
			...Ea,
			...io
		},
		dark: {
			"accent-text": "var(--fh-accent-bright)",
			background: "#101215",
			header: "#101215",
			...to,
			...io
		}
	}, co = {
		lamplight: {
			shared: {
				...wa,
				...Ta
			},
			light: {
				...Ea,
				...eo,
				...no,
				shadow: oo
			},
			dark: {
				...to,
				...ro,
				shadow: oo
			}
		},
		rooms: {
			shared: {
				...wa,
				...Ta
			},
			light: {
				...Ea,
				...eo,
				...no
			},
			dark: {
				...to,
				...ro
			}
		},
		sky: {
			shared: {
				...wa,
				...Ta
			},
			light: {
				...Ea,
				...no,
				...ao,
				surface: "rgba(255, 255, 255, 0.4)",
				"surface-on": "rgba(255, 255, 255, 0.95)",
				"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
			},
			dark: {
				...to,
				...ro,
				...ao,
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
		focus: so,
		theme: so
	}, lo = Object.keys(co), uo = (e) => e === "focus" || e === "theme", fo = "lamplight", P = ({ style: e = fo }) => e === "air" ? "lamplight" : e, po = "full-house-tokens", mo = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), F = (e) => e.themes?.darkMode ? "dark" : "light", ho = ({ background: e, popup: t, surface: n, control: r, text: i, line: a, ...o }) => ({
		background: e,
		popup: t,
		surface: n,
		control: r,
		text: i,
		"text-soft": o["text-soft"],
		line: a,
		accent: va.base
	}), go = {
		light: ho(so.light),
		dark: ho(so.dark)
	}, vo = {};
}));
// src/core/config.ts
function yo(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? es, ...i?.add ?? r?.add ?? []]
	};
}
function L(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function bo(e, t, n) {
	if (typeof e == "string") So.includes(e) || n(t, "config_section_name");
	else {
		if (!L(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(is) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function xo(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${w(t, n)}`);
	};
	e.style !== void 0 && !lo.includes(P(e)) && n("style", "config_style"), e.accent_color !== void 0 && !rs(e.accent_color) && n("accent_color", "config_color"), e.theme_color !== void 0 && typeof e.theme_color != "boolean" && n("theme_color", "config_flag");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(is) && n("hide", "config_entities"), function(e, t) {
		if (e !== void 0) {
			if (!L(e)) return t("topics", "config_topics");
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
					n === "hide" ? r.every((e) => Co.includes(e)) || t("topics.hide", "config_topic") : r.every(is) || t(`topics.${n}`, "config_entities");
				}
			}
			for (let [n, r, i] of ss) {
				let a = e[n];
				a !== void 0 && (L(a) && Object.entries(a).every(r) || t(`topics.${n}`, i));
			}
		}
	}(e.topics, n), function(e, t) {
		if (e === void 0) return;
		if (!L(e)) return t("hints", "config_hints");
		let { leave_out: n } = e;
		if (n !== void 0) {
			if (!Array.isArray(n)) return t("hints.leave_out", "config_list");
			n.every(is) || t("hints.leave_out", "config_entities");
		}
	}(e.hints, n), function(e, t) {
		if (e !== void 0) {
			if (!L(e)) return t("bar", "config_bar");
			for (let n of ["hide", "order"]) {
				let r = e[n];
				r !== void 0 && (Array.isArray(r) && r.every((e) => typeof e == "string") || t(`bar.${n}`, "config_paths"));
			}
		}
	}(e.bar, n);
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !ns.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = Object.values(D), i = /* @__PURE__ */ new Set([vr]);
	(e.views ?? []).forEach((e, t) => {
		let a = `views[${t}]`;
		if (!L(e) || typeof e.title != "string" || !e.title.trim()) return n(a, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(a, "config_view_content");
		ts(e.path ?? void 0) || n(`${a}.path`, "config_view_segment");
		let o = Eo(e, t);
		(o.startsWith(yr("")) || r.includes(o)) && n(`${a}.path`, "config_view_reserved"), i.has(o) && n(`${a}.path`, "config_view_path"), i.add(o);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => bo(e, `${o}[${t}]`, n));
	}
}
var So, R, z, Co, wo, To, Eo, es, ts, ns, rs, is, as, os, ss, B = e((() => {
	ur(), E(), O(), I(), So = [
		"controls",
		"members",
		"upkeep",
		"history",
		"device"
	], R = (e) => typeof e == "string" ? e : e.entity, z = (e = []) => new Set(e.map(R)), Co = [
		"today",
		"household",
		"security"
	], wo = ["show", "leave_out"], To = [...En, "leave_out"], Eo = (e, t) => e.path ?? `page-${t + 1}`, es = So, ts = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e)), ns = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/, rs = (e) => ns.test(String(e)) && String(e).split(",").every((e) => Number(e) <= 255), is = (e) => {
		let t = L(e) ? e.entity : e;
		return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
	}, as = ([e, t]) => e.startsWith("person.") && is(e) && typeof t == "string" && is(t), os = (e, t) => typeof t == "string" && e.includes(t), ss = [
		[
			"presence",
			as,
			"config_presence"
		],
		[
			"fields",
			([e, t]) => os(En, e) && os(wo, t),
			"config_fields"
		],
		[
			"sources",
			([, e]) => os(To, e),
			"config_sources"
		]
	];
}));
// src/core/card-options.ts
function cs(e, t) {
	let n = e[t];
	fs(n) && xs(t, "config_required");
}
function ls(e, t) {
	for (let [n, r] of Object.entries(t)) {
		let t = e[n];
		if (!fs(t)) {
			if (typeof r == "string") {
				let { isValid: e, reason: i } = bs[r];
				e(t) || xs(n, i);
			} else hs(t, (e) => r.listOf.includes(e)) || xs(n, "config_list_of", ` ${r.listOf.join(", ")}`);
		}
	}
}
function us(e, t, n) {
	let r = e.states[t];
	if (!r) return "–";
	if (!n) return e.formatEntityState?.(r) ?? r.state;
	let i = r.attributes[n];
	return i == null ? "–" : e.formatEntityAttributeValue?.(r, n) ?? String(i);
}
var ds, fs, ps, ms, hs, gs, _s, vs, ys, bs, xs, Ss = e((() => {
	B(), E(), ds = (e) => Array.isArray(e) ? e.join(", ") : e, fs = (e) => e == null, ps = (e) => typeof e == "string", ms = (e) => ps(e) && is(e), hs = (e, t) => Array.isArray(e) && e.every(t), gs = (e) => {
		if (Array.isArray(e) && !e.every((e) => typeof e == "number")) return !1;
		let t = ds(e);
		return typeof t == "string" && ns.test(t);
	}, _s = (e) => L(e) && ps(e.action), vs = (e) => is(e) && (!L(e) || [e.name, e.icon].every((e) => fs(e) || ps(e))), ys = (e) => is(e) && (!L(e) || (fs(e.icon) || ps(e.icon)) && (fs(e.tap_action) || _s(e.tap_action))), bs = {
		text: {
			isValid: ps,
			reason: "config_text"
		},
		flag: {
			isValid: (e) => typeof e == "boolean",
			reason: "config_flag"
		},
		entity: {
			isValid: ms,
			reason: "config_entity"
		},
		entities: {
			isValid: (e) => hs(e, is),
			reason: "config_entities"
		},
		devices: {
			isValid: (e) => hs(e, vs),
			reason: "config_entities"
		},
		color: {
			isValid: gs,
			reason: "config_color"
		},
		areas: {
			isValid: (e) => hs(e, ps),
			reason: "config_areas"
		},
		action: {
			isValid: _s,
			reason: "config_action"
		},
		buttons: {
			isValid: (e) => hs(e, ys),
			reason: "config_buttons"
		}
	}, xs = (e, t, n = "") => {
		let r = { language: document.documentElement.lang };
		throw Error(`Full House: ${e} ${w(r, t)}${n}`);
	};
})), 
// src/core/discovery/integrations.ts
Cs, ws, Ts, Es = e((() => {
	Cs = /* @__PURE__ */ new Set([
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
	]), ws = {
		browser_mod: "none",
		spook: "none",
		sun: "none",
		backup: "none",
		uptime: "none",
		systemmonitor: "none",
		speedtestdotnet: "technology",
		ookla_speedtest: "technology"
	}, Ts = /* @__PURE__ */ new Set(["browser_mod"]);
}));
// src/core/room-groups.ts
function ec(e) {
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
function tc(e, t) {
	let n = t.room_order ?? [], r = (e) => {
		let t = n.indexOf(e);
		return t < 0 ? n.length : t;
	};
	return Object.values(e.areas).sort((t, n) => r(t.area_id) - r(n.area_id) || t.name.localeCompare(n.name, C(e)));
}
function nc(e, t) {
	let n = tc(e, t), r = new Map(n.map(({ area_id: e }, t) => [e, t]));
	return (e) => r.get(e ?? "") ?? n.length;
}
function rc(e) {
	let t = Object.values(e.entities), n = new Set(t.filter((e) => V(e.entity_id) === "media_player").flatMap((e) => e.device_id ?? []));
	return new Set(t.filter(({ entity_id: e, device_id: t }) => V(e) === "light" && t).filter(({ device_id: e }) => n.has(e)).map(({ entity_id: e }) => e));
}
function ic(e, t) {
	let n = Object.values(e.entities).filter(({ platform: e }) => Ts.has(e ?? "")), r = z(t?.show), i = (e) => e.device_id ?? e.entity_id, a = new Set(n.filter(({ entity_id: e }) => r.has(e)).map(i));
	return new Set(n.filter((e) => !a.has(i(e))).map(({ entity_id: e }) => e));
}
function ac(e, t) {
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
function oc(e, t) {
	let n = t.filter((t) => e.states[t]);
	return ec({
		lights: ac(e, bc(n, "light")).lights,
		climates: bc(n, "climate"),
		covers: bc(n, "cover"),
		media: bc(n, "media_player"),
		devices: n.filter((e) => mc.includes(V(e)))
	});
}
function sc(e, t) {
	return new xc(e, t).build();
}
function cc(e, t) {
	return t.batteries.filter((t) => {
		let n = e.states[t]?.state;
		if (n === void 0) return !1;
		if (V(t) === "binary_sensor") return n === "on";
		let r = Number(n);
		return n.trim() !== "" && Number.isFinite(r) && r <= _c;
	});
}
function lc(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(R);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function uc(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
var dc, fc, pc, mc, hc, gc, _c, vc, V, yc, bc, xc, H = e((() => {
	B(), Es(), E(), I(), dc = [
		"window",
		"door",
		"garage_door",
		"opening"
	], fc = [
		"smoke",
		"gas",
		"moisture",
		"carbon_monoxide"
	], pc = [
		"occupancy",
		"presence",
		"motion"
	], mc = [
		"vacuum",
		"lawn_mower",
		"fan",
		"humidifier",
		"lock",
		"plant",
		"camera"
	], hc = [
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
	], gc = /module|target|_pin|moving|still|zone/, _c = 20, vc = [
		"light",
		"climate",
		"cover",
		"media_player",
		...mc,
		"switch",
		"binary_sensor"
	], V = (e) => e.split(".")[0] ?? "", yc = (e, { area_id: t, name: n }) => e.rooms?.[t]?.name ?? n, bc = (e, t) => e.filter((e) => V(e) === t).sort(), xc = class {
		constructor(e, t) {
			this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(R)), this.screens = rc(e);
			for (let t of Object.values(e.entities)) {
				if (!t.device_id) continue;
				let e = this.byDevice.get(t.device_id);
				e ? e.push(t) : this.byDevice.set(t.device_id, [t]);
			}
		}
		build() {
			let e = ic(this.hass, this.config.topics), t = Object.values(this.hass.entities).filter((t) => !t.hidden && !this.hiddenIds.has(t.entity_id) && !e.has(t.entity_id) && this.hass.states[t.entity_id]), n = t.filter((e) => !e.entity_category), r = /* @__PURE__ */ new Map();
			for (let e of n) {
				let t = this.areaOf(e);
				if (!t) continue;
				let n = r.get(t);
				n ? n.push(e.entity_id) : r.set(t, [e.entity_id]);
			}
			return {
				rooms: this.rooms(r),
				batteries: this.batteries(t),
				problems: n.map((e) => e.entity_id).filter((e) => V(e) === "binary_sensor").filter((e) => fc.includes(this.classOf(e))),
				weather: this.weather(n)
			};
		}
		rooms(e) {
			return tc(this.hass, this.config).filter((e) => !this.config.rooms?.[e.area_id]?.hide).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
				...e,
				color: String(this.config.rooms?.[e.id]?.color ?? xa[t % xa.length] ?? xa[0])
			}));
		}
		room(e, t) {
			let n = this.hass.areas[e], r = (e) => bc(t, e), i = this.config.rooms?.[e], { lights: a, members: o } = ac(this.hass, r("light").filter((e) => !this.screens.has(e))), s = {
				id: e,
				name: yc(this.config, n),
				icon: i?.icon ?? n.icon ?? "mdi:home-outline",
				lights: a,
				lightMembers: o,
				climates: r("climate"),
				covers: r("cover"),
				media: r("media_player"),
				devices: this.devices(t),
				presence: this.presence(r("binary_sensor")),
				openings: r("binary_sensor").filter((e) => dc.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
			let t = e.filter((e) => mc.includes(V(e))), n = new Set(t.filter((e) => V(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => V(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => pc.includes(this.classOf(e))));
			return [...t.filter((e) => !n.has(e)), ...r];
		}
		presence(e) {
			let t = /* @__PURE__ */ new Map(), n = (e) => (gc.test(e) ? 100 : 0) + pc.indexOf(this.classOf(e));
			for (let r of e) {
				if (!pc.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
				t.has(e) && V(n) !== "sensor" || t.set(e, n);
			}
			return [...t.values()];
		}
		weather(e) {
			return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => V(e) === "weather");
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
			return this.siblings(e).some((e) => hc.includes(V(e)) && !t.includes(V(e)) && !this.hass.entities[e]?.entity_category);
		}
		belongsToLeadingDevice(e) {
			return this.belongsToOther(e, []);
		}
		isPlantReading(e) {
			return V(e) === "plant" || this.classOf(e) === "moisture";
		}
	};
}));
// src/core/state.ts
function Sc(e) {
	return !e || e.state === "unavailable";
}
function U(e, t) {
	let n = e.states[t]?.state.trim();
	return n && n !== "unavailable" && n !== "unknown" ? n : void 0;
}
function Cc(e, t) {
	let n = Number(t && U(e, t) || NaN);
	return Number.isFinite(n) ? n : void 0;
}
function wc(e) {
	if (!e || cl.has(W(e.entity_id))) return !1;
	if (W(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !sl.has(e.state);
	}
	return !sl.has(e.state);
}
function Tc(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? fl[t] : void 0) ?? dl[W(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = W(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = ["binary_sensor", "cover"].includes(t) && wc(e) ? ml(e?.attributes.device_class) : void 0;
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
function Ec(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function el(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function tl(e, t) {
	if (!t || Sc(t)) return w(e, "unavailable");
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
	if (t.state === "on" && W(t.entity_id) === "light") {
		let e = Ec(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (W(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${nl(e, r)}` : n;
	}
	if (W(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function nl(e, t) {
	return `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function rl(e, t) {
	return new Intl.DateTimeFormat(C(e), {
		timeStyle: "short",
		hourCycle: {
			12: "h12",
			24: "h23"
		}[e.locale?.time_format],
		timeZone: e.config?.time_zone
	}).format(t);
}
function il(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = W(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
var al, ol, W, sl, cl, ll, ul, dl, fl, pl, ml, hl, G = e((() => {
	E(), al = 6e4, ol = {
		ms: 1,
		s: 1e3,
		min: al,
		h: 60 * al,
		d: 1440 * al,
		w: 10080 * al
	}, W = (e) => e.split(".")[0] ?? "", sl = /* @__PURE__ */ new Set([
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
	]), cl = /* @__PURE__ */ new Set([
		"scene",
		"button",
		"input_button"
	]), ll = /* @__PURE__ */ new Set([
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
	]), ul = (e) => !ll.has(W(e)), dl = {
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
	}, fl = {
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
	}, pl = {
		window: "mdi:window-open-variant",
		door: "mdi:door-open",
		opening: "mdi:door-open",
		garage_door: "mdi:garage-open",
		garage: "mdi:garage-open",
		gate: "mdi:gate-open"
	}, ml = (e) => typeof e == "string" ? pl[e] : void 0, hl = (e, t) => `${new Intl.NumberFormat(C(e), { maximumFractionDigits: 0 }).format(t)} %`;
}));
// src/core/preset.ts
function gl(e, t, n) {
	let r = new Set(t.map(R)), i = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.entities)) {
		if (e.states[t.entity_id] === void 0) continue;
		let r = n(t);
		if (!r) continue;
		let a = `${W(t.entity_id)}.${r}`, o = i.get(a);
		(o === void 0 || t.entity_id.length < o.length) && i.set(a, t.entity_id);
	}
	let a = (t) => !r.has(t) && !e.entities[t]?.hidden, o = (e, t) => t.map((t) => i.get(`${e}.${t}`)).filter((e) => e !== void 0);
	return {
		keys: [...i.keys()],
		all: (e, t) => o(e, t).filter(a),
		best: (e, t) => o(e, t).slice(0, 1).filter(a)
	};
}
function _l(e, t, n = !1) {
	let r = Cc(e, t);
	if (r === void 0) return;
	if (!xl(e, t)) return {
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
		isDue: i <= (typeof a == "number" && a >= 0 ? a : bl)
	};
}
function vl(e, { parts: t }) {
	return t.map((t) => function(e, t) {
		let n = Sl(t).flatMap(({ sensor: n, isUsed: r }) => {
			let i = _l(e, n, r);
			return i ? [{
				...i,
				sensor: t.sensor,
				source: n,
				reset: t.reset
			}] : [];
		});
		return n.find(({ isDue: e }) => e) ?? n[0];
	}(e, t)).filter((e) => e !== void 0).sort((t, n) => Number(n.isDue) - Number(t.isDue) || Number(n.isPercent) - Number(t.isPercent) || yl(e, t) - yl(e, n));
}
function yl(e, { source: t, value: n, isPercent: r }) {
	if (r) return n;
	let i = String(e.states[t]?.attributes.unit_of_measurement);
	return n * (ol[i] ?? ol.h);
}
var bl, xl, Sl, Cl, wl, Tl = e((() => {
	B(), G(), bl = 10, xl = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", Sl = ({ also: e = [], ...t }) => [t, ...e], Cl = (e) => e && e.parts.length > 0 && e.readings.length > 0 ? e.readings : void 0, wl = ({ parts: e }) => e.flatMap(Sl).flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]);
}));
// src/core/air-purifier-preset.ts
function El(e, t, n = []) {
	let r = e.entities[t];
	if (W(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = gl(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${nu}${r}` : void 0;
	}(e, t, r) : void 0), o = eu.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: ru.flatMap((e) => a("sensor", e))
	};
}
var eu, tu, nu, ru, iu = e((() => {
	Tl(), G(), eu = [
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
	], tu = (e) => eu.find(({ sensor: t }) => t === e)?.resets, nu = "class:", ru = [
		["aqi", `${nu}pm25`],
		[`${nu}pm10`],
		[`${nu}temperature`],
		[`${nu}humidity`],
		[`${nu}carbon_dioxide`]
	];
}));
function K(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function au(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function ou(e, t) {
	let n = e.entities[t]?.device_id, r = n ? e.devices[n] : void 0;
	return r?.name_by_user || r?.name || K(e.states[t], t);
}
function su(e, t) {
	return e.entities[t]?.name || K(e.states[t], t);
}
function cu(e, t, n = []) {
	if (W(t) !== "vacuum") return;
	let r = (
	// src/core/vacuum-preset.ts
	function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	})(e, t), { keys: i, all: a, best: o } = gl(e, n, (e) => wu(e, r) && !function(e, t) {
		if (W(e.entity_id) !== "select") return !1;
		let n = Cu(e.entity_id), r = `${Cu(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${bu}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: xu(e) ?? []
	})), c = {
		settings: a("select", fu),
		actions: pu.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", mu), ...a("sensor", gu)],
		readings: vu.flatMap((e) => o("sensor", e)),
		parts: [...yu, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
function lu(e, t) {
	let n = e.states[t]?.state ?? "";
	return W(t) === "binary_sensor" ? n === "on" : !_u.includes(n);
}
function uu(e, t) {
	let n = su(e, t);
	if (W(t) === "binary_sensor") return n;
	let r = e.states[t], i = r?.attributes.description;
	return `${n}: ${typeof i == "string" ? i : tl(e, r)}`;
}
function du(e, t) {
	let { error: n } = t.attributes, r = tl(e, t);
	return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
}
var fu, pu, mu, hu, gu, _u, vu, yu, bu, xu, Su, Cu, wu, Tu, Eu, ed = e((() => {
	Tl(), G(), fu = [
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
	], pu = [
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
	], mu = [
		"water_shortage",
		"is_water_shortage",
		"no_water",
		"clean_box_empty",
		"dirty_box_full",
		"clean_fluid_empty",
		"bin_full"
	], hu = ["error", "vacuum_error"], gu = [
		...hu,
		"dock_error",
		"low_water_warning",
		"dirty_water_tank_status",
		"dust_bag_status",
		"detergent_status"
	], _u = [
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
	], vu = [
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
	], yu = [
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
	], bu = "lifespan_", xu = (e) => e.startsWith(bu) ? [`reset_${e}`] : yu.find(({ sensors: t }) => t.includes(e))?.resets, Su = (e) => yu.find(({ sensors: t }) => t.includes(e))?.sensors[0] ?? e, Cu = (e) => e.slice(e.indexOf(".") + 1), wu = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), Tu = (e, t) => hu.includes(e.entities[t]?.translation_key ?? ""), Eu = ({ settings: e, actions: t, alerts: n }) => [
		...e,
		...t.map(({ entity: e }) => e),
		...n
	];
}));
// src/core/discovery/appliance-preset.ts
function td({ facts: e }) {
	let t = (t, n) => e.find((e) => e.platform === "ha_washdata" && e.domain === t && e.key === n)?.id;
	return {
		unload: t("button", "mark_unloaded"),
		maintenance: t("binary_sensor", "maintenance_due")
	};
}
// src/core/discovery/abilities.ts
function nd(e, t = {}) {
	let n = z(t.leave_out), r = {
		leftOut: n,
		shown: new Set([...z(t.show)].filter((e) => !n.has(e))),
		used: z(t.used)
	}, i = [], a = [];
	for (let t of e.things) {
		let e = ad(t, r), n = e.found.length > 0;
		for (let o of [
			e,
			rd(t),
			...n ? [] : [od(t, r)],
			sd(t, r)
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
function rd({ facts: e }) {
	let t = e.filter(({ category: e }) => !e), n = t.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && fc.includes(t));
	return {
		found: [...dd.map(({ ability: e, domains: n }) => ({
			ability: e,
			entities: vd(t.filter(({ domain: e }) => n.includes(e)))
		})), {
			ability: "danger",
			entities: vd(n)
		}].filter(({ entities: e }) => e.length > 0),
		doubts: []
	};
}
function id({ domain: e, deviceClass: t, options: n }) {
	if (e !== "sensor" || t !== "enum") return !1;
	let r = new Set(n.map(bn));
	return r.has("running") && (r.has("finished") || r.has("paused") || r.has("waiting"));
}
function ad(e, { leftOut: t, shown: n }) {
	let { facts: r } = e;
	if (r.some(({ domain: e }) => ld.includes(e))) return _d();
	let i = function(e) {
		let t = e.filter(id), n = t.filter(({ key: e }) => !gd.test(e)), r = n.length > 0 ? n : t, i = Math.max(...r.map(xd));
		return yd(r.filter((e) => xd(e) === i));
	}(r);
	if (!i) return _d();
	let a = r.filter((e) => e.domain === "sensor" && e !== i && !cd(e)), o = r.filter(({ domain: e }) => e === "button"), s = (e, t) => yd(e.filter(t))?.id, c = a.filter(({ key: e }) => (
	// src/core/discovery/words.ts
	function(e) {
		if (!xn(e, [hn])) return xn(e, mn.remaining) ? "remaining" : xn(e, mn.end) ? "end" : void 0;
	})(e) && !Sn(e)), l = s(c, Cd), u = s(c, ({ deviceClass: e }) => e === "timestamp"), d = s(a.filter(({ unit: e }) => e === "%"), bd("progress")), f = !l && !u && !d;
	if (f && !n.has(i.id) && !t.has(i.id) && Sd(r, i)) return _d();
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
		program: s(r.filter((e) => e !== i && ["sensor", "select"].includes(e.domain)), ({ key: e }) => hd.test(e)),
		phase: s(a, ({ key: e, deviceClass: t, unit: n }) => gd.test(e) && n === "" && ["", "enum"].includes(t)),
		pause: s(o, bd("pause")),
		resume: s(o, bd("resume")),
		...td(e)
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
function od({ facts: e }, { shown: t }) {
	let n = e.filter(({ category: e }) => !e);
	if (n.some(({ domain: e }) => hc.includes(e) && !fd.includes(e))) return _d();
	let r = n.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && dc.includes(t)), i = n.filter((e) => e.domain === "lock" && !wd(e) || e.domain === "cover" && pd.includes(e.deviceClass)), a = (e) => ({
		found: [{
			ability: "opens",
			entities: vd(e)
		}],
		doubts: []
	});
	if (i.length > 0) return a([...i, ...r]);
	if (r.length === 0 || n.some(({ domain: e }) => e !== "lock" && hc.includes(e))) return _d();
	if (n.every(Td)) return a(r);
	let o = r.filter(({ id: e }) => t.has(e));
	return {
		found: o.length > 0 ? [{
			ability: "opens",
			entities: vd(o),
			asked: "part_of_building"
		}] : [],
		doubts: r.filter(({ id: e }) => !t.has(e)).map(({ id: e }) => ({
			entity: e,
			question: "part_of_building"
		}))
	};
}
function sd({ facts: e }, { shown: t, used: n }) {
	let r = [], i = [];
	for (let a of e) {
		let o = cd(a);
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
function cd(e) {
	if (!Ed(e)) return;
	let t = xu(e.key) ?? tu(e.key), n = t ? "left" : function(e, t) {
		let n = t === "%";
		if ((n || vn.includes(t)) && Sn(e) && !xn(e, gn.care)) return xn(e, gn.left) ? "left" : xn(e, gn.used) ? "used" : n && xn(e, gn.leftInPercent) ? "left" : "unclear";
	}(e.key, e.unit);
	return n && {
		meaning: n,
		resets: t
	};
}
var ld, ud, dd, fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td, Ed, ef = e((() => {
	iu(), B(), H(), ed(), wn(), ld = ["vacuum", "lawn_mower"], ud = ["data_size", "data_rate"], dd = [
		{
			ability: "cleans",
			domains: ld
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
	], fd = [
		"lock",
		"cover",
		"light",
		"camera",
		"media_player"
	], pd = [
		"garage",
		"gate",
		"door",
		"window"
	], md = [
		...dc,
		...fc,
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
	], hd = /(^|_)program(_id|_name)?$/, gd = /(^|_)(phase|stage|job_state)(_|$)/, _d = () => ({
		found: [],
		doubts: []
	}), vd = (e) => e.map(({ id: e }) => e), yd = (e) => e.reduce((e, t) => e && e.key.length <= t.key.length ? e : t, void 0), bd = (e) => ({ key: t }) => t.split("_").includes(e), xd = ({ options: e }) => e.filter((e) => bn(e)).length, Sd = (e, t) => e.some(({ domain: e, deviceClass: n, platform: r }) => e === "sensor" && ud.includes(n) && r === t.platform), Cd = ({ deviceClass: e, unit: t }) => e === "duration" || e === "" && vn.includes(t), wd = bd("child"), Td = ({ domain: e, deviceClass: t }) => (e === "sensor" || e === "binary_sensor") && md.includes(t), Ed = ({ domain: e, deviceClass: t, unit: n }) => e === "sensor" && (t === "" || t === "duration") && (n === "%" || vn.includes(n));
}));
function tf({ readings: e, everyday: t, faults: n }, r) {
	let i = new Set([...r].filter(([e]) => e !== "energy").flatMap(([, e]) => e.flatMap((e) => e.readings)).map(({ thing: e }) => e)), a = new Set(Cf("energy", e).map(({ thing: e }) => e));
	return [...t].filter(([e, t]) => !i.has(e) && Ef(t, a.has(e))).map(([e, t]) => uf(e.id, t, lf(t, n))).sort((e, t) => t.values.length - e.values.length);
}
function nf({ inventory: e, found: t, doubts: n, topics: r }) {
	let i = /* @__PURE__ */ new Set([...t.filter(({ ability: e }) => ff.includes(e)).map(({ thing: e }) => e), ...n.map(({ thing: e }) => e)]), a = new Map(Object.entries(r?.sources ?? {})), o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
	for (let t of e.things) {
		let e = i.has(t);
		for (let n of t.facts) {
			n.domain === "weather" && u.add(bf(n, t)), n.domain === "switch" && !n.category && d.add(t), pf.includes(n.domain) && f.add(t);
			let r = [t.id, n.platform].find((e) => a.has(e)), i = r !== void 0;
			if (i && rf(s, r, a.get(r), n, t), xf(n.platform) === "none") continue;
			let p = Tn(n);
			if (!i && !e && !t.isService && Tf(n) && df(c, t, {
				fact: n,
				thing: t,
				field: p?.field,
				meaning: n.deviceClass
			}), !p) continue;
			let { field: m, name: h } = p;
			e && m !== "energy" || (m !== "media" || t.isService) && (h === "fault" && df(l, t, n), o.push({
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
function rf(e, t, n, r, i) {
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
		meaning: n === "leave_out" ? o?.name ?? (Tf(r) ? r.deviceClass : vf) : o?.field === n ? o.name : vf
	});
}
function af(e) {
	let t = xf(e);
	return t === "none" ? void 0 : t;
}
function of(e, t) {
	let n;
	for (let r of gf) {
		if (!sf(r, e, t)) continue;
		let i = wf(Cf(r, e.readings)).size;
		(!n || i > n.count) && (n = {
			name: r,
			count: i
		});
	}
	return n?.name;
}
function sf(e, { known: t, readings: n }, r) {
	if (t) return t === e && n.length > 0;
	let i = Cf(e, n);
	return i.length > 0 && Sf[e](i, n, r);
}
function cf(e) {
	return e.some(({ meaning: e }) => e === "steps");
}
function lf(e, t) {
	let n = new Set(e.map(({ fact: e, thing: t }) => bf(e, t)));
	return ep(e).flatMap((e) => (t.get(e) ?? []).filter((t) => n.has(bf(t, e))).map(({ id: e }) => e));
}
function uf(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { meaning: e, fact: n } of t) df(r, e, n.id);
	return {
		id: e,
		platform: t[0].fact.platform,
		things: ep(t),
		values: [...r].map(([e, t]) => ({
			meaning: e,
			entities: t
		})),
		faults: n,
		isByHand: !1,
		isPrivate: np(t)
	};
}
function df(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
var ff, pf, mf, hf, gf, _f, vf, yf, bf, xf, Sf, Cf, wf, Tf, Ef, ep, tp, np, rp = e((() => {
	Es(), ur(), ff = [
		"program",
		"cleans",
		"wears",
		"opens",
		"guards",
		"danger",
		"care"
	], pf = [
		"fan",
		"humidifier",
		"climate"
	], mf = [
		"volume_storage",
		"volume",
		"volume_flow_rate",
		"ph",
		"precipitation"
	], hf = ["activity", "health"], gf = En.filter((e) => !hf.includes(e)), _f = ["activity", "technology"], vf = "other", yf = ({ values: e, faults: t }) => [...e.flatMap(({ entities: e }) => e), ...t], bf = ({ platform: e }, t) => Cs.has(e) ? t.id : e, xf = (e) => Object.hasOwn(ws, e) ? ws[e] : void 0, Sf = {
		activity: cf,
		health: (e, t) => wf(e).size >= 2 || cf(t),
		technology: (e) => {
			let t = wf(e);
			return t.size >= 2 && [
				"storage",
				"traffic",
				"load"
			].some((e) => t.has(e));
		},
		development: (e) => new Set(e.map(({ fact: e }) => e.key)).size >= 3,
		energy: (e, t, { measuresEnergy: n }) => n,
		media: () => !0,
		environment: (e, t, { realAreas: n, weather: r, changingAir: i }) => e.every(({ fact: e, thing: t }) => !r.has(bf(e, t)) && !i.has(t) && !(e.areaId && n.has(e.areaId)))
	}, Cf = (e, t) => t.filter(({ field: t }) => t === e), wf = (e) => new Set(e.map(({ meaning: e }) => e)), Tf = (e) => e.domain === "sensor" && !e.category && (lr(e) || e.deviceClass === "pressure"), Ef = (e, t) => t ? e.some(({ fact: e }) => mf.includes(e.deviceClass)) : e.length > 1 || e.some(({ fact: e }) => lr(e)), ep = (e) => [...new Set(e.map(({ thing: e }) => e))], tp = ({ id: e, choice: t, readings: n, faults: r }) => ({
		...uf(e, n, r),
		isByHand: !0,
		isPrivate: t === "health" || np(n)
	}), np = (e) => e.some(({ field: e }) => e === "health");
}));
// src/core/discovery/inventory.ts
function ip(e, t = []) {
	let n = z(t), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = 0, c = (t, c) => {
		if (!e.states[t]) return;
		let l = c?.device_id ? e.devices[c.device_id] : void 0, u = function(e, t, n, r, i) {
			let { device_class: a, unit_of_measurement: o, options: s, supported_features: c } = e.states[t].attributes;
			return {
				id: t,
				domain: W(t),
				deviceClass: ap(a),
				unit: ap(o),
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
var ap, op = e((() => {
	B(), G(), ap = (e) => typeof e == "string" ? e : "";
}));
// src/core/discovery/layout.ts
function sp(e) {
	return gp.includes(e) ? "today" : pp.includes(e) ? "household" : "security";
}
function cp(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { thing: n, points: r } of e) t.set(n, Math.max(r, t.get(n) ?? r));
	return [...t.values()].sort((e, t) => t - e).slice(0, vp).reduce((e, t) => e + t, 0);
}
function lp({ facts: e }, t) {
	let n = Tp(t);
	return e.some(({ id: e }) => n.has(e));
}
function up({ things: e }, t) {
	let n = z(t.leave_out);
	return e.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "person" && !n.has(e)).map(({ id: e }) => e);
}
function dp({ things: e }, t, n, r) {
	let i = Tp(t), a = e.flatMap(fp).filter(({ id: e }) => !n.has(e)), o = ({ areaId: e }) => !!(e && r?.[e]?.hide);
	return {
		entities: a.filter((e) => !i.has(e.id) && !o(e)).map(({ id: e }) => e),
		isMost: a.filter(({ areaId: e }) => !e).length > a.length / 2
	};
}
function fp({ facts: e, isService: t }) {
	return t ? [] : e.filter(({ domain: e, category: t }) => !t && bp.includes(e));
}
var pp, mp, hp, gp, _p, vp, yp, bp, xp, Sp, Cp, wp, Tp, Ep, em = e((() => {
	B(), pp = [
		"program",
		"cleans",
		"wears",
		"care"
	], mp = [
		"opens",
		"guards",
		"danger"
	], hp = ["guards", "danger"], gp = ["events", "tasks"], _p = 2, vp = 5, yp = "shopping_list", bp = [
		"light",
		"climate",
		"cover",
		"media_player",
		"fan",
		"lock",
		"vacuum"
	], xp = (e, t, n, r) => t.hide?.includes(n) ? [] : e.filter(({ isShown: e, ability: t }) => e && r.includes(t)), Sp = (e, t = {}) => ({
		household: xp(e, t, "household", pp),
		security: xp(e, t, "security", mp)
	}), Cp = (e) => [...new Set(e.map(({ thing: e }) => e))], wp = (e) => Cp(e).length >= _p || e.some(({ ability: e }) => hp.includes(e)), Tp = ({ rooms: e }) => new Set(e.flatMap(Ep)), Ep = (e) => [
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
function tm(e, { facts: t }) {
	let n = t.filter(cm).map(({ id: t }) => e.states[t]?.attributes ?? {}), r = n.filter(({ source_type: e }) => !dm.includes(String(e))), i = n.map(({ mac: e }) => e).filter((e) => typeof e == "string");
	return r.length > 1 || new Set(i).size > 1;
}
function nm(e, { things: t, withHidden: n }, r = {}) {
	let i = z(r.leave_out), a = t.flatMap(({ facts: e }) => e), o = new Map([...t, ...n].map((e) => [e.id, e])), s = [...o.values()].flatMap(({ facts: e }) => e), c = s.filter(sm), l = c.length === 1, u = (t) => om(e.states[t]?.attributes.device_trackers), d = new Set(c.flatMap(({ id: e }) => u(e))), f = (t) => om(e.states[t]?.attributes.entity_id), p = (e, t = [e]) => f(e).filter((e) => !t.includes(e)).flatMap((e) => [e, ...p(e, [...t, e])]), m = a.filter((e) => um(e) && !i.has(e.id)).map(({ id: e }) => ({
		id: e,
		members: [...new Set(p(e))]
	})).filter(({ members: e }) => e.length > 0), h = a.filter(({ id: e, domain: t, deviceClass: n, platform: r, areaId: i }) => t === "binary_sensor" && n === "presence" && am.includes(r) && i === void 0 && f(e).length === 0).map(({ id: e }) => e), g = (t) => {
		let n = u(t), r = n.map((t) => o.get(e.entities[t]?.device_id ?? t)).filter((t) => t !== void 0 && !tm(e, t)).flatMap((e) => e.facts).filter((e) => (cm(e) || lm(e)) && !d.has(e.id));
		return /* @__PURE__ */ new Set([
			t,
			...n,
			...r.map((e) => e.id)
		]);
	}, _ = a.filter(sm).map(({ id: e }) => {
		let t = g(e), n = (e) => t.has(e) || f(e).length > 0, o = m.filter(({ members: e }) => e.every(n) && e.some((e) => t.has(e))), s = l ? h.filter((e) => !i.has(e)) : [], c = [...o, ...s.map((e) => ({
			id: e,
			members: []
		}))], u = r.presence?.[e];
		return {
			id: e,
			helpers: c,
			trackers: a.filter((e) => cm(e) && t.has(e.id) && !i.has(e.id)).map((e) => e.id).filter((e) => !c.some((t) => t.id === e)),
			...u !== void 0 && { chosen: u }
		};
	}), ee = new Set(_.map(({ chosen: e }) => e)), te = _.length > 0 ? h.filter((e) => !ee.has(e)) : [];
	return {
		persons: _,
		asked: l ? [] : te.filter((e) => !i.has(e)),
		dismissed: te.filter((e) => i.has(e)),
		combined: new Set(s.filter(({ domain: e }) => rm.includes(e)).flatMap(({ id: e }) => f(e)))
	};
}
var rm, im, am, om, sm, cm, lm, um, dm, fm, pm = e((() => {
	B(), rm = [
		"group",
		"binary_sensor",
		"device_tracker"
	], im = [
		"presence",
		"occupancy",
		"connectivity"
	], am = ["template", "bayesian"], om = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string") : [], sm = ({ domain: e }) => e === "person", cm = ({ domain: e }) => e === "device_tracker", lm = ({ domain: e, deviceClass: t }) => e === "binary_sensor" && im.includes(t), um = (e) => rm.includes(e.domain) && (e.domain !== "binary_sensor" || e.deviceClass === "" || lm(e)), dm = [
		"gps",
		"bluetooth",
		"bluetooth_le"
	], fm = ({ id: e, helpers: t, trackers: n }) => [
		...t.map((e) => e.id),
		e,
		...n
	];
}));
// src/core/features.ts
function q(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
function mm(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function hm(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * mm(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
var gm, _m, J, vm, ym, bm, xm, Sm, Cm = e((() => {
	gm = {
		TARGET: 1,
		RANGE: 2,
		FAN: 8,
		PRESET: 16,
		SWING: 32,
		TURN_OFF: 128,
		TURN_ON: 256
	}, _m = {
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
	}, vm = {
		PAUSE: 4,
		STOP: 8,
		RETURN: 16,
		SPEED: 32,
		LOCATE: 512,
		START: 8192,
		CLEAN_AREA: 16384
	}, ym = { UPDATE: 4 }, bm = {
		SPEED: 1,
		PRESET: 8,
		TURN_OFF: 16,
		TURN_ON: 32
	}, xm = {
		light: void 0,
		switch: void 0,
		input_boolean: void 0,
		humidifier: void 0,
		fan: bm,
		climate: gm,
		media_player: J
	}, Sm = (e) => ![
		"off",
		"standby",
		"unknown",
		"unavailable"
	].includes(e.state);
}));
// src/core/discovery/rating.ts
function wm(e, t, n = {}) {
	let r = z(n.show), i = function(e, t) {
		let n = new Set(e.filter(({ ability: e, entities: n }) => rh.includes(e) && n.some((e) => t.has(e))).map(({ thing: e }) => e));
		return e.flatMap((e) => (e.ability === "wears" || rh.includes(e.ability)) && n.has(e.thing) ? [{
			entry: e,
			isLeftOut: !0
		}] : [!1, !0].map((n) => ({
			entry: ch(e, (e) => t.has(e) === n),
			isLeftOut: n
		})).filter(({ entry: { entities: e } }) => e.length > 0));
	}(e.filter(({ ability: e }) => e !== "person").flatMap(sh), z(n.leave_out)).map(({ entry: e, isLeftOut: n }) => {
		let r = Em(e, t), i = Tm(e, r);
		return {
			entry: e,
			isLeftOut: n,
			reasons: r,
			points: i,
			isEnough: !n && (e.ability === "danger" || i >= 2)
		};
	}), a = function(e) {
		let t = /* @__PURE__ */ new Map(), n = e.filter(({ ability: e }) => nh.includes(e)).map((e) => ({
			entry: e,
			fact: lh(e)[0]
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
function Tm({ ability: e }, t) {
	let n = th.use[e];
	return n === void 0 ? 0 : t.reduce((e, t) => e + th.reasons[t], n);
}
function Em(e, { realAreas: t }) {
	let { ability: n, thing: r } = e, i = lh(e), a = {
		can_act: eh(e, i),
		in_room: i.some(({ areaId: e }) => e !== void 0 && t.has(e)),
		service: r.isService,
		mirror: n === "tasks" && !i.some(uh),
		only_counts: n === "events" && i.some(({ platform: e }) => ih.includes(e)),
		device_schedule: n === "events" && !r.isService && r.facts.some(({ domain: e, category: t }) => !t && ah.includes(e))
	};
	return Object.keys(a).filter((e) => a[e]);
}
function eh({ ability: e, program: t, parts: n }, r) {
	switch (e) {
		case "program": return !!(t?.pause ?? t?.resume ?? t?.unload);
		case "cleans": return r.some(({ domain: e, features: t }) => e === "vacuum" && (t & (vm.START | vm.PAUSE)) !== 0);
		case "wears": return !!n?.some(({ reset: e }) => e);
		case "opens": return r.some(({ domain: e }) => e === "lock" || e === "cover");
		case "tasks": return r.some(uh);
		default: return !1;
	}
}
var th, nh, rh, ih, ah, oh, sh, ch, lh, uh, dh = e((() => {
	B(), Cm(), H(), th = {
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
	}, nh = ["events", "tasks"], rh = ["program", "cleans"], ih = ["workday"], ah = [
		...hc,
		"switch",
		"valve"
	], oh = 3, sh = (e) => nh.includes(e.ability) ? e.entities.map((t) => ({
		...e,
		entities: [t]
	})) : [e], ch = (e, t) => ({
		...e,
		entities: e.entities.filter(t),
		...e.parts && { parts: e.parts.filter(({ sensor: e }) => t(e)) }
	}), lh = ({ thing: e, entities: t }) => e.facts.filter(({ id: e }) => t.includes(e)), uh = ({ features: e }) => (e & oh) === oh;
}));
// src/core/discovery/discovery.ts
function fh(e, t, n) {
	let r = _h.get(n);
	if (r) return r;
	let i = function(e, t, n) {
		let { topics: r } = t, i = ic(e, r), a = ip(e, [...t.hide ?? [], ...i]), { found: o, doubts: s } = nd(a, r), c = z(r?.leave_out), l = s.filter(({ entity: e }) => c.has(e)).map(({ thing: e, entity: t, question: n }) => ({
			ability: gh[n],
			thing: e,
			entities: [t],
			asked: n
		})), u = z(r?.switchable), d = [...wm(o, a, r), ...wm(l, a, r)], f = function(e, t, n) {
			let { things: r, withHidden: i } = e, a = [...t, ...nd({
				...e,
				things: i
			}, n).found].filter(({ program: e }) => e).map((e) => ({
				id: e.thing.id,
				areas: [e.thing.areaId, bh(e) ?? e.thing.areaId]
			}));
			if (a.length === 0) return [];
			let o = new Set(a.map(({ id: e }) => e)), s = new Set(a.flatMap((e) => e.areas)), c = new Map(r.map((e) => [e.id, e])), l = new Map(i.map((e) => [e.id, e]));
			return [...r.map((e) => l.get(e.id) ?? e), ...i.filter(({ id: e }) => !c.has(e))].flatMap(({ id: e, facts: t }) => {
				if (!t.some(wh)) return [];
				let n = o.has(e);
				return !n && c.get(e)?.facts.some(Ch) ? [] : t.filter(({ domain: e, category: t }) => e === "switch" && !t).filter(({ areaId: e }) => n || e === void 0 || s.has(void 0) || s.has(e)).map((e) => e.id);
			});
		}(a, d, r), p = f.filter((e) => !u.has(e)), m = new Set(a.things.flatMap(({ facts: e }) => e.map(({ id: e }) => e))), h = [...f, ...hh(e, a, p)].filter((e) => m.has(e)), g = nm(e, a, r), { household: _, security: ee } = Sp(d), te = /* @__PURE__ */ new Set([
			...Tp(n),
			...[..._, ...ee].flatMap(({ entities: e }) => e),
			...n.weather ? [n.weather] : []
		]), ne = (
		// src/core/discovery/fields.ts
		function(e) {
			let { inventory: t, shown: n, topics: r } = e, i = nf(e), { readings: a, chosen: o, faults: s, weather: c, switching: l, changingAir: u } = i, d = (e) => ({
				realAreas: t.realAreas,
				weather: c,
				changingAir: u,
				measuresEnergy: function(e, t) {
					let n = Cf("energy", e);
					return n.some(({ meaning: e, thing: n }) => e === "grid" && !t.has(n)) || new Set(n.map(({ thing: e }) => e).filter(({ isDevice: e }) => e)).size >= 3;
				}(e, l)
			}), f = ({ fact: e }) => !n.has(e.id), p = function(e, t) {
				let n = /* @__PURE__ */ new Map(), { personal: r, shared: i } = function(e) {
					let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
					for (let r of e) {
						let { fact: e, thing: i } = r, a = af(e.platform), o = hf.includes(a ?? r.field), s = o ? i.id : bf(e, i), c = o && !a ? t : n, l = c.get(s);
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
				for (let e of r) for (let r of hf) sf(r, e, t) && df(n, r, {
					group: e,
					readings: Cf(r, e.readings)
				});
				for (let e of i) {
					let r = e.known ?? of(e, t);
					r && df(n, r, {
						group: e,
						readings: e.known ? e.readings : Cf(r, e.readings)
					});
				}
				return n;
			}(a.filter(({ isDecided: e }) => !e), d(a));
			for (let e of o) e.choice !== "leave_out" && df(p, e.choice, {
				group: {
					id: e.id,
					known: e.choice,
					readings: e.readings
				},
				readings: e.readings,
				chosen: e
			});
			let m = d(a.filter(f)), h = En.filter((e) => p.has(e)).map((e) => {
				let t = p.get(e), n = t.filter((e) => e.chosen), i = r?.fields?.[e] === "leave_out" && n.length > 0 ? n : t, a = i.map((e) => e.chosen ? tp(e.chosen) : uf(e.group.id, e.readings, lf(e.readings, s))), o = function(e, t, n) {
					return t === "leave_out" && !n ? "left_out" : t ? "accepted" : _f.includes(e) ? "clear" : n ? "accepted" : "open";
				}(e, r?.fields?.[e], n.length > 0);
				return {
					name: e,
					status: o,
					isPrivate: e === "health",
					isNew: i.some(({ group: t }) => sf(e, {
						...t,
						readings: t.readings.filter(f)
					}, m)),
					hasEnough: o !== "clear" && o !== "accepted" ? !1 : new Set(a.flatMap(({ values: e }) => e.map(({ meaning: e }) => e))).size >= 2 || a.some(({ things: e }) => e.length > 1),
					sources: a
				};
			}), g = o.filter(({ choice: e }) => e === "leave_out").map(tp);
			return {
				fields: h,
				candidates: tf(i, p),
				leftOut: g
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
				let { inventory: n, home: r, screens: i, topics: a = {}, rooms: o } = t, { household: s, security: c } = Sp(e, a), l = function(e, t, n) {
					let r = wp(e), i = wp(t);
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
						return cp(e) > cp(t) ? n.reverse() : n;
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
					let a = Cp([...e, ...t]);
					return a.length === 0 || a.length === 1 && lp(a[0], n) ? [] : [{
						topic: "home",
						household: e,
						security: t
					}];
				}(s, c, r), u = (t) => xp(e, a, "today", [t]);
				return {
					today: function(e, t, n) {
						let r = z(n.show);
						if (e.length === 0 && !t.some(({ thing: e, entities: t }) => e.facts.some(({ id: e, platform: n }) => t.includes(e) && (n !== yp || r.has(e))))) return;
						let i = (e) => e.flatMap(({ entities: e }) => e);
						return {
							calendars: i(e),
							lists: i(t)
						};
					}(u("events"), u("tasks"), a),
					tiles: l,
					people: up(n, a),
					unassigned: dp(n, r, i, o)
				};
			}(d, {
				inventory: a,
				home: n,
				screens: rc(e),
				topics: r,
				rooms: t.rooms
			}),
			items: Sp(d, r),
			building: ee,
			rated: d,
			doubts: s.filter(({ entity: e }) => !c.has(e)),
			fields: ne,
			shown: te,
			rest: mh(a, o, s, g, ne),
			sockets: new Set(h.filter((e) => !u.has(e))),
			switchable: h.filter((e) => u.has(e)),
			people: o.filter(({ ability: e }) => e === "person").flatMap(({ entities: e }) => e),
			presence: g,
			browsers: function(e, t, n) {
				let r = /* @__PURE__ */ new Map();
				for (let i of t) {
					let t = e.entities[i];
					if (t.hidden || n.has(i) || !e.states[i]) continue;
					let a = t.device_id ?? i, o = r.get(a), s = W(i) === "media_player" && W(o ?? "") !== "media_player";
					(o === void 0 || s) && r.set(a, i);
				}
				return [...r.values()];
			}(e, i, z(t.hide))
		};
	}(e, t, n);
	return _h.set(n, i), i;
}
function ph({ layout: e, items: t }, n) {
	let r = e.tiles.find((e) => e.topic === n);
	if (r) return r;
	let i = n === "security" ? [] : t.household, a = n === "household" ? [] : t.security;
	return i.length + a.length > 0 ? {
		topic: n,
		household: i,
		security: a
	} : void 0;
}
function mh({ things: e }, t, n, { persons: r, asked: i, dismissed: a }, { fields: o }) {
	let s = /* @__PURE__ */ new Set([
		...t.flatMap(({ entities: e }) => e),
		...n.map(({ entity: e }) => e),
		...r.flatMap(fm),
		...i,
		...a,
		...o.flatMap(({ sources: e }) => e.flatMap(yf))
	]), c = /* @__PURE__ */ new Map();
	for (let { facts: t } of e) for (let { id: e, platform: n } of t) s.has(e) || c.set(n, (c.get(n) ?? 0) + 1);
	return [...c].map(([e, t]) => ({
		platform: e,
		count: t
	})).sort((e, t) => t.count - e.count);
}
function hh(e, { things: t }, n) {
	if (n.length === 0) return [];
	let r = new Set(n), i = (t, n = /* @__PURE__ */ new Set()) => {
		let a = e.states[t]?.attributes.entity_id;
		if (!Array.isArray(a) || n.has(t)) return !1;
		let o = /* @__PURE__ */ new Set([...n, t]);
		return a.some((e) => r.has(e) || i(String(e), o));
	};
	return t.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "switch" && !r.has(e) && i(e)).map(({ id: e }) => e);
}
var gh, _h, vh, yh, bh, xh, Sh, Ch, wh, Y = e((() => {
	B(), H(), G(), ef(), rp(), op(), em(), pm(), dh(), gh = {
		left_or_used: "wears",
		part_of_building: "opens",
		is_program: "program"
	}, _h = /* @__PURE__ */ new WeakMap(), vh = ({ rated: e }) => e.filter(({ isShown: e, program: t }) => e && t), yh = (e, t) => vh(e).find(({ program: e }) => e?.state === t), bh = ({ program: e, thing: t }) => t.facts.find(({ id: t }) => t === e?.state)?.areaId, xh = ({ rated: e }, t) => e.flatMap((e) => e.isShown && e.thing === t ? e.parts ?? [] : []), Sh = [
		"climate",
		"media_player",
		"vacuum",
		"lawn_mower",
		"humidifier",
		"camera"
	], Ch = ({ domain: e, category: t }) => !t && Sh.includes(e), wh = ({ domain: e, deviceClass: t }) => e === "sensor" && t === "power";
})), 
// src/core/every-minute.ts
Th, Eh, eg = e((() => {
	Th = 6e4, Eh = class {
		constructor(e) {
			this.host = e, e.addController(this);
		}
		hostConnected() {
			this.timer = setInterval(() => this.host.requestUpdate(), Th);
		}
		hostDisconnected() {
			clearInterval(this.timer);
		}
	};
}));
// src/core/topics/machine.ts
function tg(e, t, n) {
	let r = fg(t), i = ig(e, r), a = e.states[r.state]?.attributes.icon;
	return {
		entity: r.state,
		name: ou(e, r.state),
		icon: typeof a == "string" ? a : sg,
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
			let a = og(e, t.program);
			if (n === "finished" || n === "stopped") return {
				figure: i,
				detail: a ?? "",
				program: a
			};
			let [o, s] = ag(e, t, n, r), c = o ?? s, l = {
				running: c,
				waiting: s,
				paused: void 0
			}[n], u = l && rl(e, l), d = n === "waiting" ? void 0 : og(e, t.phase), f = (c && function(e, t) {
				let n = Math.max(1, Math.round((e.getTime() - t.getTime()) / cg));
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
					let n = Cc(e, t);
					return n === void 0 ? void 0 : Math.min(100, Math.max(0, n));
				}(e, t.progress),
				program: a,
				phase: d,
				doneAt: u
			};
		}(e, r, i, n)
	};
}
function ng(e, t) {
	let { maintenance: n } = fg(t), r = n ? e.states[n] : void 0;
	if (r?.state !== "on") return;
	let i = r.attributes.due_tasks;
	return Array.isArray(i) ? i.map((e) => Object(e).name).filter((e) => typeof e == "string") : [];
}
function rg(e, t, n) {
	let r = fg(t);
	if (!["finished", "stopped"].includes(ig(e, r))) return !1;
	let { state: i, last_changed: a } = e.states[r.state];
	return i === ug || !a || n.getTime() - Date.parse(a) < lg;
}
function ig(e, { state: t }) {
	let n = U(e, t);
	return n === void 0 ? "unreachable" : bn(n) ?? "off";
}
function ag(e, { state: t, remaining: n, end: r }, i, a) {
	let o = n && e.states[n]?.attributes.unit_of_measurement, s = (Cc(e, n) ?? NaN) * (ol[String(o)] ?? NaN), c = [n, t].map((t) => Date.parse(t && e.states[t]?.last_changed || "")), l = i === "running" && Math.max(...c) || a.getTime();
	return [Math.min(l, a.getTime()) + s, Date.parse(r && U(e, r) || "")].map((e) => e > a.getTime() ? new Date(e) : void 0);
}
function og(e, t) {
	let n = t && U(e, t);
	if (t && n && !dg.includes(n)) return [
		"off",
		"finished",
		"stopped"
	].includes(bn(n) ?? "") ? void 0 : tl(e, e.states[t]);
}
var sg, cg, lg, ug, dg, fg, pg, mg, hg = e((() => {
	wn(), E(), G(), sg = "mdi:progress-clock", cg = 6e4, lg = 720 * cg, ug = "clean", dg = [
		"none",
		"no_program",
		"not_running"
	], fg = ({ program: e, entities: t }) => e ?? { state: t[0] ?? "" }, pg = (e, t) => [
		"running",
		"paused",
		"waiting"
	].includes(ig(e, fg(t))), mg = (e, t, n) => pg(e, t) || rg(e, t, n);
}));
function* gg(e) {
	let t = e;
	for (; t;) t instanceof Element ? (yield t, t = t.assignedSlot ?? t.parentNode) : t = t instanceof ShadowRoot ? t.host : null;
}
var _g, vg, yg, bg, xg = e((() => {
	_g = /* @__PURE__ */ new Set(), vg = /* @__PURE__ */ new Set(), yg = () => [..._g][0], bg = class {
		constructor(e) {
			this.host = e, this.isBelow = !1, this.check = () => {
				let e = yg();
				e !== this.observed && (this.observed && this.observer?.unobserve(this.observed), e && this.observer?.observe(e), this.observed = e);
				let t = e !== void 0 && function(e, t) {
					let n = e.getBoundingClientRect();
					if (n.width === 0) return !1;
					let r = [...gg(t)].find((e) => e.getBoundingClientRect().width > 0);
					if (!r) return !1;
					let i = r.getBoundingClientRect();
					return [...gg(e)].includes(r) ? n.width >= i.width - 80 : Math.min(n.right, i.right) - Math.max(n.left, i.left) > 0 && i.top > n.top;
				}(this.host, e);
				t !== this.isBelow && (this.isBelow = t, this.host.requestUpdate());
			}, e.addController(this);
		}
		hostConnected() {
			this.observer = new ResizeObserver(this.check), this.observer.observe(this.host), vg.add(this.check), this.stopListening = () => vg.delete(this.check), this.check();
		}
		hostDisconnected() {
			this.stopListening?.(), this.observer?.disconnect(), this.observed = void 0;
		}
	};
}));
// src/core/saved-dashboard.ts
function Sg() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function Cg(e) {
	if (typeof e == "object" && e) {
		if ("dashboard" in e && t_(e.dashboard)) return e.dashboard;
		for (let t of Object.values(e)) {
			let e = Cg(t);
			if (e) return e;
		}
	}
}
function wg(e) {
	if (t_(e.strategy)) return {
		config: e.strategy,
		source: "strategy"
	};
	if (e.strategy) return;
	let t = e[e_];
	if (L(t)) return {
		config: {
			...t,
			type: Eg
		},
		source: "block"
	};
	let n = Cg(e.views);
	return n && {
		config: n,
		source: "card"
	};
}
function Tg(e, t, { config: n, source: r }, i) {
	if (r === "strategy") return {
		...t,
		strategy: i
	};
	let a = function(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		t.title !== n.title && r.set(vr, { title: n_(n) });
		let { rooms: i } = sc(e, n);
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
	}(e, n, i), o = Array.isArray(t.views) ? t.views.map((e) => L(e) ? {
		...e,
		...a.get(String(e.path))
	} : e) : t.views;
	return {
		...t,
		...a.get(vr),
		[e_]: i,
		views: o
	};
}
var Eg, e_, t_, n_, r_, i_, a_ = e((() => {
	B(), H(), O(), Eg = "custom:full-house", e_ = "full_house", t_ = (e) => L(e) && e.type === "custom:full-house", n_ = (e) => e.title ?? "", r_ = /* @__PURE__ */ new WeakSet(), i_ = (e) => r_.has(e);
}));
// src/core/answer.ts
async function o_(e, t) {
	let n, r = new Promise((e, r) => {
		n = setTimeout(() => r(t()), s_);
	});
	try {
		return await Promise.race([e, r]);
	} finally {
		clearTimeout(n);
	}
}
var s_, c_ = e((() => {
	s_ = 15e3;
}));
// src/core/shown-dashboard.ts
function l_(e) {
	return y_.add(e), () => y_.delete(e);
}
function u_(e) {
	if (typeof e != "object" || !e) return [];
	let t = Object.entries(e).flatMap(([e, t]) => e === "dashboard" ? [] : u_(t));
	return "type" in e ? [e, ...t] : t;
}
function d_(e, { type: t, room: n, hide_chips: r }, i) {
	if (t !== "custom:fh-header-card" || n) return !1;
	let a = Array.isArray(r) ? r : [];
	return (e !== "security" || i || !a.includes("problems")) && !S_[e].some((e) => a.includes(e));
}
function f_(e) {
	let t = wg(e);
	if (t?.source === "strategy") return {
		...t,
		canSavePopups: !0,
		hasPage: () => !0,
		hasRoomPage: () => !0
	};
	let n = Array.isArray(e.views) ? e.views : [], r = (e) => n.some((t) => L(t) && t.path === e), i = u_(n), a = i.some(({ type: e }) => e === "custom:fh-hints-card");
	return {
		...t,
		canSavePopups: t !== void 0,
		hasPage: r,
		hasRoomPage: (e) => r(yr(e)),
		bars: new Map(n.flatMap((e) => {
			let t = function(e) {
				let t = u_(e).find(({ type: e }) => e === "custom:fh-navigation-card");
				return t && (Array.isArray(t.pages) ? t.pages.filter(C_) : []);
			}(e);
			return L(e) && t ? [[String(e.path), t]] : [];
		})),
		byHand: {
			topicTiles: new Set(i.filter(({ type: e }) => e === "custom:fh-topic-card").map(({ topic: e }) => e)),
			topicPages: new Set(x_.filter(([e]) => i.some(({ type: t }) => t === e)).map(([, e]) => e)),
			hasRobots: i.some(({ type: e, robots: t, entities: n }) => e === "custom:fh-devices-card" && t === !0 && !n),
			machines: new Set(i.filter(({ type: e }) => e === "custom:fh-appliance-card").map(({ entity: e }) => e)),
			headerTopics: new Set(["security", "household"].filter((e) => i.some((t) => d_(e, t, a)))),
			hasHints: a,
			hasToday: i.some(({ type: e }) => w_.includes(e))
		}
	};
}
function p_(e, t) {
	return typeof t == "object" ? t.source === "block" ? t.config : e ?? t.config : e;
}
function m_(e, t) {
	v_.set(e, {
		answer: f_(t),
		isAsking: !1,
		isStale: !1,
		retryAt: 0
	}), y_.forEach((e) => e());
}
async function h_(e, t, n) {
	n.isAsking = !0, n.isStale = !1;
	try {
		n.answer = f_(await o_(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), () => /* @__PURE__ */ Error("no answer")));
	} catch (e) {
		console.warn("Full House: the dashboard could not be read", e), n.answer === "pending" && (n.answer = "unknown"), n.isStale = !0, n.retryAt = Date.now() + __;
	}
	n.isAsking = !1, v_.get(t) === n && y_.forEach((e) => e());
}
function g_(e, t = Sg()) {
	let n = v_.get(t);
	return e.callWS ? (n || (n = {
		answer: "pending",
		isAsking: !1,
		isStale: !0,
		retryAt: 0
	}, v_.set(t, n)), function(e) {
		let { connection: t } = e;
		t && !b_.has(t) && (b_.add(t), t.subscribeEvents(({ data: e }) => {
			let t = v_.get(e.url_path === "lovelace" ? null : e.url_path);
			t && (t.isStale = !0, t.retryAt = 0);
		}, "lovelace_updated").catch((e) => console.warn("Full House: no dashboard events", e)));
	}(e), !n.isAsking && n.isStale && Date.now() >= n.retryAt && h_(e, t, n), n.answer) : n?.answer ?? "unknown";
}
var __, v_, y_, b_, x_, S_, C_, w_, T_ = e((() => {
	c_(), B(), O(), a_(), __ = 3e4, v_ = /* @__PURE__ */ new Map(), y_ = /* @__PURE__ */ new Set(), b_ = /* @__PURE__ */ new WeakSet(), x_ = [["custom:fh-security-card", "security"], ["custom:fh-household-card", "household"]], S_ = {
		household: ["device"],
		security: ["device", "openings"]
	}, C_ = (e) => L(e) && typeof e.path == "string" && typeof e.title == "string", w_ = ["custom:fh-today-card", "custom:fh-today-page-card"];
}));
// src/popup/controller.ts
function E_() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
var e1, t1 = e((() => {})), 
// src/popup/editor/editor-styles.ts
n1, r1, i1, a1 = e((() => {
	n1 = l`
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
`, r1 = l`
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
`, i1 = l`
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
function o1() {
	return u1 ??= s1().then((e) => (e.cardEditor || (u1 = void 0), e));
}
async function s1() {
	try {
		await Promise.race([c1(), d1()]);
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
async function c1() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var l1, u1, d1, f1 = e((() => {
	l1 = 5e3, d1 = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), l1));
})), p1, m1, h1, g1, _1, v1, y1 = e((() => {
	B(), p1 = /* @__PURE__ */ new Set(/* @__PURE__ */ "areas.buttons.color.entities.entity.exclude.full_name.heading.hide_buttons.hide_chips.hide_control.hide_date.hide_subtitle.hide_value.icon.name.robots.room.subtitle.subtitle_attribute.subtitle_entity.tap_action.title.value_attribute.value_entity.wide".split(".")), m1 = /* @__PURE__ */ new Set([
		"entity",
		"name",
		"icon",
		"tap_action"
	]), h1 = ["buttons", "entities"], g1 = (e) => e == null || e === !1 || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0, _1 = (e, t) => Object.fromEntries(Object.entries(e).filter(([e, n]) => !t.has(e) || !g1(n))), v1 = (e) => e.map((e) => L(e) ? _1(e, m1) : e).filter((e) => !g1(L(e) ? e.entity : e));
})), 
// src/cards/editor/card-editor.ts
b1 = /* @__PURE__ */ t({
	CardEditor: () => S1,
	cardEditor: () => x1
});
function x1(e) {
	let t = document.createElement("fh-card-editor");
	return t.description = e, t;
}
var S1, C1 = e((() => {
	x(), B(), E(), T_(), I(), a1(), f1(), $(), y1(), S1 = class extends b {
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
			this.styles = [n1, l`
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
			super.connectedCallback(), this.stopListening = l_(() => this.requestUpdate()), o1().then(({ form: e }) => this.hasForm = e);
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
			let r = this.home(e, t), i = this.dashboard(e, t), a = P(i), o = n.toForm?.(e, t, r, a) ?? t, s = n.actions?.(e, t, r) ?? [];
			return v`${this.form(e, n, n.fields(e, t, r, i), o)}
    ${s.map(({ label: t, icon: n, change: r }) => v`<button @click=${() => this.change(r)}>
          <ha-icon .icon=${n}></ha-icon>${w(e, t)}
        </button>`)}`;
		}
		dashboard(e, { dashboard: t }) {
			return p_(L(t) ? t : void 0, g_(e)) ?? u5;
		}
		home(e, t) {
			return c5(e, this.dashboard(e, t));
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
				let t = h1.filter((t) => Array.isArray(e[t])).map((t) => [t, v1(e[t])]);
				return _1({
					...e,
					...Object.fromEntries(t)
				}, p1);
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
function w1(e, t, n, r) {
	if (uo(t)) return;
	if (e && W(e.entity_id) === "lock" && r0.has(e.state)) return ba;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = Tc(e);
	return (i === "light" ? (
	// src/core/accent.ts
	function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	})(e) : void 0) ?? ya[i][n];
}
function T1(e, t) {
	return [t0.lamplight, t0[uo(e) ? "lamplight" : e]].map((e) => e[t]);
}
function E1(e, t) {
	if (e === "theme") return "";
	let n = e === "sky" && t === "dark" ? [t0.lamplight.dark, n0] : T1(e, t);
	return `--fh-warning-text: ${N(a0(n, k(ba), Tr))};`;
}
function e0(e, t, n) {
	let r = e === void 0 ? void 0 : k(e);
	if (!r || uo(t)) return "";
	let i = (e) => a0(T1(t, n), r, e), a = i(3), o = {
		accent: a,
		"accent-text": i(Tr),
		"on-accent": ei(a),
		fill: a,
		"switch-on": a,
		"switch-knob": n === "light" ? M : wr,
		"icon-on": a
	};
	return Object.entries(o).map(([e, t]) => `--fh-${e}: ${N(t)};`).join(" ");
}
var t0, n0, r0, i0, a0, o0 = e((() => {
	ti(), G(), I(), t0 = {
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
	}, n0 = "#2f5869", r0 = /* @__PURE__ */ new Set([
		"unlocked",
		"open",
		"opening",
		"jammed"
	]), i0 = ({ state: e }, t, ...n) => e === "stopped" ? ba : w1(t, ...n), a0 = (e, t, n) => e.reduce((e, t) => xr(e, k(t), n), t);
}));
// src/core/dark-mode.ts
function s0({ themes: e }) {
	if (typeof e?.darkMode != "boolean") return !1;
	let t = e.themes?.[e.theme ?? ""];
	return !t || !!(t.modes?.light && t.modes.dark);
}
var c0 = e((() => {
	I();
})), 
// src/core/ha-theme.ts
l0, u0, d0, f0, p0 = e((() => {
	l0 = {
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
	}, u0 = {
		accent: "var(--fh-accent-foreign)",
		caution: "var(--fh-caution)",
		warning: "var(--fh-warning)"
	}, d0 = {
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
		...Object.fromEntries(Object.entries(l0).map(([e, t]) => [`--${e}`, u0[t]]))
	}, f0 = Object.entries(d0).map(([e, t]) => `${e}: ${t};`).join(" ");
}));
// src/core/page.ts
function m0(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function h0(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = v0.get(e) ?? /* @__PURE__ */ new Map();
	v0.set(e, r);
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
function g0(e, t = !0) {
	let n = m0(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [h0(n, _0)];
	return t && i.push(h0(r ?? void 0, y0)), () => i.forEach((e) => e());
}
var _0, v0, y0, b0, x0, S0 = e((() => {
	p0(), _0 = {
		"--app-header-background-color": "var(--fh-header)",
		"--app-header-text-color": "var(--fh-text)",
		"--app-header-border-bottom": "none",
		"font-family": "var(--fh-font)",
		"--ha-section-grid-column-gap": "var(--fh-gap)",
		"--ha-section-grid-row-gap": "var(--fh-gap)"
	}, v0 = /* @__PURE__ */ new WeakMap(), y0 = {
		position: "fixed",
		top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
		width: "auto",
		height: "auto",
		bottom: "0",
		left: "var(--ha-sidebar-width, 0px)",
		right: "0"
	}, b0 = (e) => h0(m0(e, "hui-view-container"), d0), x0 = (e, t) => h0(m0(e, "hui-view-container"), { "padding-bottom": t });
}));
// src/core/topics/presence.ts
function C0(e, t) {
	if (t && t !== "unknown" && t !== "unavailable") return ["person", "device_tracker"].includes(W(e)) ? t === "home" : t === "home" || t === "on" ? !0 : t === "not_home" || t === "off" ? !1 : void 0;
}
function w0(e, t) {
	let n = e.states[t];
	if (!n) return !1;
	let { device_trackers: r } = n.attributes, i = W(t) === "person" && Array.isArray(r) ? r : [];
	return iv(n) || i.some((n) => n !== t && w0(e, n));
}
function T0(e, t, n) {
	let r = e.states[t];
	if (!r || C0(t, U(e, t)) === void 0) return "unknown";
	let { source: i } = r.attributes, a = n.getTime() - Date.parse(r.last_updated ?? "");
	return iv(r) && a > rv ? "stale" : W(t) === "person" && typeof i == "string" && i !== t && e.states[i] ? T0(e, i, n) : void 0;
}
function E0({ changes: e, days: t = 0 }) {
	return e === void 0 ? "no_history" : e > 35 ? "jumpy" : t < 2 ? "no_history" : void 0;
}
function ev(e, t, { combined: n }, r, i) {
	let a = (a) => {
		let o = r(a) ?? {}, s = a === t.chosen;
		return {
			id: a,
			isHome: C0(a, U(e, a)),
			problem: T0(e, a, i) ?? (s ? void 0 : E0(o)),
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
		return o([e], av([e])[0]);
	}
	if (fm(t).some((e) => r(e) === void 0)) return {
		person: t,
		is: "checking",
		read: []
	};
	let s = t.helpers.map(({ id: e }) => a(e)), c = new Set(av(s).map(({ id: e }) => e)), l = new Set(t.helpers.filter(({ id: e }) => c.has(e)).flatMap(({ members: e }) => e)), u = av(s).filter(({ id: e }) => !l.has(e));
	if (u.length > 0) {
		let e = ov(u) ?? ov(u.filter(({ isUsed: e }) => e));
		return o(s, e, !e);
	}
	let d = [t.id, ...t.trackers].map(a), f = ov(av(d));
	return o([...s, ...d], f, !f && av(d).length > 0);
}
function tv(e, { person: { id: t }, is: n, source: r, read: i }) {
	if (n === "checking") return "–";
	if (!r) return w(e, "not_sure");
	let a = av(i).find((e) => e.id === t);
	return a && a.isHome === r.isHome ? tl(e, e.states[t]) : T(w(e, n === "home" ? "at_home" : "away"));
}
var nv, rv, iv, av, ov, sv, cv, lv, uv, dv = e((() => {
	pm(), E(), G(), rv = nv = 864e5, iv = ({ attributes: { source_type: e, entity_id: t } }) => e === "gps" && !Array.isArray(t), av = (e) => e.filter(({ problem: e }) => !e), ov = (e) => e.every(({ isHome: t }) => t === e[0]?.isHome) ? e.find(({ isUsed: e }) => e) ?? e[0] : void 0, sv = (e, { presence: t, layout: n }, r, i = /* @__PURE__ */ new Date()) => cv({
		presence: t,
		layout: n
	}).map((n) => ev(e, n, t, r, i)), cv = ({ presence: e, layout: t }) => e.persons.filter(({ id: e }) => t.people.includes(e)), lv = (e) => [...new Set(e.filter(({ chosen: e }) => e === void 0).flatMap(fm))], uv = (e) => e.flatMap((e) => [...fm(e), ...e.chosen ? [e.chosen] : []]);
}));
function fv(e, t, n) {
	let r = n.filter(({ isShown: e }) => e), i = (e) => r.filter((t) => t.ability === e).map(({ thing: e, entities: t }) => ({
		thing: e,
		facts: e.facts.filter(({ id: e }) => t.includes(e))
	})), a = nc(e, t);
	return {
		openings: i("opens").flatMap(({ thing: t, facts: n }) => function(e) {
			let t = e.filter(({ domain: e }) => e !== "binary_sensor"), n = e.filter(({ domain: e }) => e === "binary_sensor");
			return t.length === 1 && n.length === 1 ? [[t[0], n[0]]] : e.map((e) => [e]);
		}(n).map(([n, r]) => function(e, t, n, r) {
			let i = U(e, n.id), a = r && U(e, r.id), o = n.domain === "lock", s = n.deviceClass === "window", c = i !== void 0 && !wv(n.domain, i), l = a === "on", u = r !== void 0 && a === void 0, d = c || l, f = i === void 0 || u, p = (t) => `${w(e, t)} ${w(e, "not_reachable")}`, m = [
				...l && (o || !c) ? [w(e, s ? "window_open" : "door_open")] : [],
				...c ? [tl(e, e.states[n.id])] : [],
				...i === void 0 ? [p(o ? "door_lock" : "door_opener")] : [],
				...u ? [p("door_contact")] : []
			], h = f ? Tv(e) : tl(e, e.states[n.id]), g = o ? l ? "mdi:door-open" : Sv[i ?? ""] ?? "mdi:lock-open-variant-outline" : ml(n.deviceClass), _ = d ? g : f ? o ? "mdi:lock-question" : "mdi:help-circle-outline" : void 0;
			return {
				...xv(e, t, n),
				shownBy: r && l && !c ? r.id : n.id,
				isWrong: d,
				isUnreachable: f,
				text: d ? m.join(" · ") : h,
				icon: _ ?? Tc(e.states[n.id]).icon,
				isWarning: d && o,
				canOperate: n.domain !== "binary_sensor" && i !== void 0
			};
		}(e, t, n, r))).sort((e, t) => a(e.areaId) - a(t.areaId)),
		detectors: i("danger").flatMap(({ thing: n, facts: r }) => r.map((r) => function(e, t, n, r) {
			let i = U(e, r.id), a = xv(e, n, r);
			return {
				...a,
				kind: r.deviceClass,
				place: bv(e, t, a.areaId) ?? a.name,
				isWrong: i === "on",
				isUnreachable: i === void 0
			};
		}(e, t, n, r))),
		alarms: i("guards").flatMap(({ thing: t, facts: n }) => n.map((n) => function(e, t, n) {
			let r = U(e, n.id);
			return {
				...xv(e, t, n),
				kind: "alarm",
				place: r === void 0 ? Tv(e) : tl(e, e.states[n.id]),
				isWrong: r === "triggered",
				isUnreachable: r === void 0,
				isPending: r === "pending"
			};
		}(e, t, n)))
	};
}
function pv(e, { detectors: t, alarms: n }) {
	let r = [...t, ...n].filter(({ isWrong: e }) => e);
	return mv.map((t) => {
		let n = r.filter((e) => e.kind === t);
		return {
			name: w(e, `danger_${t}`),
			places: [...new Set(n.map(({ place: e }) => e))],
			entities: n.map(({ entity: e }) => e)
		};
	}).filter(({ entities: e }) => e.length > 0);
}
var mv, hv, gv, _v, vv, yv, bv, xv, Sv, Cv, wv, Tv, Ev, ey, ty, ny, ry = e((() => {
	H(), E(), G(), dv(), mv = [
		"smoke",
		"carbon_monoxide",
		"gas",
		"alarm",
		"moisture"
	], hv = ({ doubts: e }) => e.filter(({ question: e }) => e === "part_of_building").map(({ entity: e }) => e), gv = ({ openings: e }) => e.filter(({ isWrong: e }) => e).map(({ shownBy: e }) => e), _v = ({ openings: e }) => e.filter(({ isWrong: e, isUnreachable: t }) => t && !e).map(({ entity: e }) => e), vv = ({ openings: e, detectors: t, alarms: n }) => [
		...e,
		...t,
		...n
	].filter(({ isUnreachable: e }) => e), yv = (e) => e.find(({ isWrong: e }) => e) ?? e.find(({ isPending: e }) => e) ?? e[0], bv = (e, t, n) => {
		let r = e.areas[n ?? ""];
		return r && yc(t, r);
	}, xv = (e, t, { id: n, areaId: r }) => {
		let i = r ?? t.areaId;
		return {
			entity: n,
			thing: t,
			name: e.states[n] ? K(e.states[n], n) : ou(e, n),
			areaId: i !== void 0 && e.areas[i] ? i : void 0
		};
	}, Sv = { jammed: "mdi:lock-alert-outline" }, Cv = {
		lock: "locked",
		cover: "closed"
	}, wv = (e, t) => t === (Cv[e] ?? "off"), Tv = (e) => T(w(e, "not_reachable")), Ev = ({ detectors: e, alarms: t }) => [...e, ...t].filter(({ isWrong: e }) => e), ey = ({ name: e, places: t }) => `${e}: ${t.join(", ")}`, ty = ({ alarms: e }) => ny(e.filter(({ isPending: e }) => e)), ny = (e) => [...new Set(e.map(({ place: e }) => e))];
}));
// src/core/device-preset.ts
function iy(e, t, n) {
	switch (W(t)) {
		case "vacuum": {
			let r = cu(e, t, n);
			return r && {
				...r,
				controls: Eu(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = El(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
var ay = e((() => {
	iu(), G(), ed();
}));
// src/core/upkeep.ts
function oy(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = e.entities[r.sensor], i = t?.translation_key, a = i ? `${t.device_id ?? ""} ${Cn(Su(i))}` : `sensor ${r.sensor}`;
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
function sy(e, t, n, r) {
	let i = iy(e, r, t.hide), a = ly(n, r), o = i?.parts ?? [], s = a ? xh(n, a) : [], c = z(t.topics?.used), l = [...o.map((e) => ({
		...e,
		isUsed: c.has(e.sensor)
	})), ...s.filter(({ sensor: e }) => !o.some((t) => t.sensor === e))];
	if (l.length !== 0) return {
		parts: oy(e, l),
		keepsUnknownParts: i?.keepsUnknownParts ?? !0
	};
}
function cy(e, t) {
	let n = ly(e, t);
	if (!n || !xh(e, n).some(({ sensor: e }) => e === t) || e.rated.some((e) => e.isShown && e.thing === n && uy.includes(e.ability)) || n.facts.some(({ domain: e }) => e === "fan")) return;
	let r = n.facts.filter(dy);
	return { state: r.length === 1 ? r[0].id : void 0 };
}
var ly, uy, dy, fy = e((() => {
	B(), ay(), Y(), wn(), Tl(), ed(), ly = ({ rated: e }, t) => e.find(({ thing: e }) => e.facts.some(({ id: e }) => e === t))?.thing, uy = [
		"program",
		"cleans",
		"care"
	], dy = ({ domain: e, deviceClass: t, category: n }) => e === "sensor" && t === "enum" && n === void 0;
}));
// src/core/topics/household.ts
function py(e) {
	let t = e?.attributes.icon;
	return typeof t == "string" ? t : t2;
}
function my(e, t, n, r, i = !1) {
	let a = hy(e, n).map((t) => ({
		device: t,
		needs: vy(e, t, r)
	})).filter(({ needs: e }) => !i || e.length === 0 || !e.every(e2)), o = a.map(({ device: e }) => e), s = a.flatMap(({ device: t, needs: n }) => n.length === 0 && gy(e, t) ? [] : [{
		device: t,
		...yy(e, t, i ? n.filter((e) => !e2(e)) : n)
	}]), c = nc(e, t), l = s.sort((e, t) => e.rank - t.rank || c(e.device.thing.areaId) - c(t.device.thing.areaId)), u = o.filter((e) => !s.some((t) => t.device === e));
	return {
		machines: o.flatMap(({ machine: t }) => t ? [tg(e, t, r)] : []),
		vacuums: o.flatMap(({ cleaners: e }) => e),
		needs: l.filter(({ rank: e }) => e < 1e400).map(({ line: e }) => e),
		fine: l.filter(({ rank: e, line: t }) => e === 1e400 && t.text !== "").map(({ line: e }) => e),
		silent: u.map((t) => ({
			...yy(e, t, []).line,
			text: T(w(e, "not_reachable")),
			pieces: void 0,
			level: void 0
		})),
		unreachable: u.length
	};
}
function hy(e, t) {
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
		parts: oy(e, t.parts)
	}));
}
function gy(e, t) {
	let { machine: n, plants: r, parts: i } = t, a = o2(t), o = n?.program?.maintenance;
	return a.some((t) => U(e, t) === void 0) || i.some((t) => s2(e, [t]).length === 0 && Sl(t).some(({ sensor: t }) => Sc(e.states[t]))) || o !== void 0 && Sc(e.states[o]) || a.length === 0 && s2(e, i).length === 0 || r.some((t) => wy(e, t)?.length === 0);
}
function _y(e) {
	let t = e.thing.facts.find(({ domain: e }) => e === "fan");
	return o2(e)[0] ?? t?.id ?? e.parts[0].sensor;
}
function vy(e, t, n) {
	let { thing: r, machine: i, cleaners: a, plants: o, parts: s } = t, c = [], l = (e, t, n) => {
		c.push({
			kind: e,
			text: t,
			rank: Ey[e],
			isWarning: e2({ kind: e }),
			...n
		});
	};
	if (i && rg(e, i, n)) {
		let { figure: t, state: r, entity: a } = tg(e, i, n);
		l(r === "stopped" ? "fault" : "finished", t, { source: a });
	}
	for (let t of a) e.states[t]?.state === "error" && l("fault", Cy(e, r, t), { source: t });
	i && ng(e, i) && l("maintenance", w(e, "maintenance_due"), { source: i.program?.maintenance });
	let u = s2(e, s).filter(({ isDue: e }) => e), d = xy(e, u);
	d && l("part", c2(d), {
		part: d,
		onlyPart: u.length === 1 ? d : void 0
	});
	for (let t of o) for (let { text: n, isBattery: r } of wy(e, t) ?? []) l(r ? "plant_battery" : "plant", n, { source: t });
	return c;
}
function yy(e, t, n) {
	let r = _y(t), [i] = s2(e, t.parts), a = n.length > 0 ? n.find((e) => e.part)?.part : i, o = n.length > 0 ? n.filter((e) => !e.part).map(({ text: e }) => e) : t.plants.map((t) => tl(e, e.states[t])), s = [...o.length > 0 ? [{ name: o.join(" · ") }] : [], ...a ? [a] : []];
	return {
		rank: Math.min(...n.map(({ rank: e }) => e)),
		line: {
			entity: r,
			name: ou(e, r),
			text: s.map(c2).join(" · "),
			pieces: a && s,
			icon: by(e, t, r),
			level: n.length === 0 || i?.isDue ? i?.percent : void 0,
			isWarning: n.some(({ isWarning: e }) => e)
		}
	};
}
function by(e, { machine: t }, n) {
	let r = e.states[n], i = r?.attributes.icon;
	return typeof i == "string" ? i : t ? sg : n.startsWith("sensor.") ? py(r) : Tc(r).icon;
}
function xy(e, [t, ...n]) {
	if (!t || n.length === 0) return t;
	let r = w(e, "and_more").replace("{count}", String(n.length));
	return {
		name: t.name,
		amount: `${t.amount} ${r}`
	};
}
function Sy(e, { source: t, value: n, isPercent: r, isUsed: i, isDue: a }) {
	let o = r ? hl(e, n) : tl(e, e.states[t]);
	return {
		name: su(e, t),
		amount: i ? `${o} ${w(e, r ? "part_left" : "part_used")}` : o,
		percent: r ? n : void 0,
		isDue: a
	};
}
function Cy(e, { facts: t }, n) {
	let r = t.map(({ id: e }) => e).filter((t) => Tu(e, t) && lu(e, t));
	return r.length > 0 ? r.map((t) => uu(e, t)).join(" · ") : du(e, e.states[n]);
}
function wy(e, t) {
	let n = e.states[t];
	if (n?.state !== "problem") return;
	let r = Ty(n.attributes), i = r.filter(({ status: e }) => e !== "unavailable");
	if (r.length > 0 && i.length === 0) return [];
	let a = i.flatMap(({ reading: t, status: n }) => {
		if (t === "battery" && n === "low") return [{
			text: T(w(e, "battery_low")),
			isBattery: !0
		}];
		let [r, i] = [n2.get(t), r2.get(n)];
		return r && i ? [{ text: `${w(e, r)} ${w(e, i)}` }] : [];
	});
	return a.length > 0 ? a : [{ text: w(e, "needs_care") }];
}
function Ty({ problems: e, problem: t }) {
	return (Array.isArray(e) && e.length > 0 ? e.map((e) => {
		let { sensor_type: t, status: n } = Object(e);
		return [t, n];
	}) : typeof t == "string" ? t.split(", ").map((e) => e.split(" ")) : []).map(([e, t]) => ({
		reading: String(e),
		status: String(t).toLowerCase()
	}));
}
var Ey, e2, t2, n2, r2, i2, a2, o2, s2, c2, l2 = e((() => {
	H(), E(), Tl(), G(), fy(), ed(), hg(), Ey = {
		finished: 0,
		fault: 0,
		maintenance: 1,
		part: 2,
		plant: 3,
		plant_battery: 3
	}, e2 = ({ kind: e }) => e !== "finished", t2 = "mdi:progress-wrench", n2 = /* @__PURE__ */ new Map([
		["moisture", "plant_moisture"],
		["conductivity", "plant_conductivity"],
		["temperature", "plant_temperature"],
		["humidity", "plant_humidity"],
		["illuminance", "brightness"],
		["brightness", "brightness"]
	]), r2 = /* @__PURE__ */ new Map([["low", "too_low"], ["high", "too_high"]]), i2 = (e, t, n) => hy(e, t).filter((t) => gy(e, t) && vy(e, t, n).length === 0).map((t) => ({
		thing: t.thing,
		name: ou(e, _y(t))
	})), a2 = (e, t, n, r) => hy(e, t).map((t) => {
		let i = _y(t), a = t.parts.filter((e) => !Sl(e).some(({ sensor: e }) => r.has(e)));
		return {
			thing: t.thing,
			entity: i,
			name: ou(e, i),
			icon: by(e, t, i),
			needs: vy(e, {
				...t,
				parts: a
			}, n).filter(({ source: e }) => e === void 0 || !r.has(e))
		};
	}), o2 = ({ machine: e, cleaners: t, plants: n }) => [
		...e?.program ? [e.program.state] : [],
		...t,
		...n
	], s2 = (e, t) => vl(e, { parts: t }).map((t) => Sy(e, t)), c2 = ({ name: e, amount: t }) => t === void 0 ? e : `${e} ${t}`;
}));
// src/core/topics/watched.ts
function u2(e, t) {
	let n = d2.get(t);
	if (n) return n;
	let r = t.flatMap(({ ability: t, entities: n, thing: { facts: r } }) => [...n, ...r.filter(({ id: n, domain: r }) => t === "cleans" && Tu(e, n) || t === "wears" && r === "fan").map(({ id: e }) => e)]), i = [...new Set(r)];
	return d2.set(t, i), i;
}
var d2, f2 = e((() => {
	ed(), d2 = /* @__PURE__ */ new WeakMap();
}));
// src/core/topics/hints.ts
function p2(e, t) {
	let { hass: n, config: r } = e, i = nc(n, r), a = /* @__PURE__ */ new Set();
	return [
		...m2(e),
		...h2(e, t),
		...g2(e, t)
	].filter(({ key: e }) => !a.has(e) && a.add(e)).sort((e, t) => y2.indexOf(e.urgency) - y2.indexOf(t.urgency) || i(e.areaId) - i(t.areaId));
}
function m2({ hass: e, config: t, home: n, discovery: r }) {
	return (t.topics?.hide?.includes("security") ? n.problems.filter((t) => wc(e.states[t])).map((n) => ({
		entity: n,
		kind: String(e.states[n].attributes.device_class),
		place: bv(e, t, v2(e, n))
	})) : Ev(fv(e, t, r.items.security))).map(({ entity: t, kind: n, place: r }) => {
		let i = ou(e, t);
		return {
			key: `${n4(e, t)}|${n}`,
			entity: t,
			name: i,
			text: w(e, `danger_${n}`),
			value: r && !i.includes(r) ? r : void 0,
			icon: b2,
			isDanger: !0,
			urgency: "danger",
			areaId: v2(e, t)
		};
	});
}
function h2({ hass: e, home: t, discovery: n, now: r }, i) {
	return a2(e, n.items.household, r, i).flatMap(({ thing: n, entity: r, name: a, icon: o, needs: s }) => {
		let c = {
			entity: r,
			name: a,
			isDanger: !1,
			areaId: n.areaId
		};
		return [...new Set(s.filter(e2).map(({ kind: e }) => e))].flatMap((a) => {
			let l = s.filter((e) => e.kind === a);
			if (a === "plant_battery") {
				let a = function(e, t, n) {
					let { sensors: r } = e.states[n]?.attributes ?? {}, { battery: i } = Object(r);
					if (typeof i == "string" && e.states[i]) return i;
					let a = n4(e, n);
					return t.batteries.find((t) => n4(e, t) === a);
				}(e, t, r);
				return a && i.has(a) ? [] : [{
					...c,
					..._2(e, a),
					key: e4(e, a ?? r),
					areaId: n.areaId ?? (a && v2(e, a)),
					icon: x2,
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
				urgency: S2[a]
			}];
		});
	});
}
function g2({ hass: e, home: t, config: n }, r) {
	return cc(e, t).filter((e) => !r.has(e)).map((t) => {
		let r = function(e, t, n) {
			let r = (e) => vc.indexOf(W(e)), [i] = lc(e, n, t.hide).filter((t) => r(t) >= 0 && t4(e, t) !== "battery").sort((e, t) => r(e) - r(t) || e.length - t.length);
			return i ?? n;
		}(e, n, t);
		return {
			..._2(e, t),
			key: e4(e, t),
			entity: r,
			name: ou(e, r),
			icon: x2,
			isDanger: !1,
			urgency: "battery",
			areaId: v2(e, t)
		};
	});
}
function _2(e, t) {
	let n = Cc(e, t);
	return {
		text: T(w(e, "battery_low")),
		value: n === void 0 ? void 0 : hl(e, n)
	};
}
function v2(e, t) {
	let n = e.entities[t], r = n?.device_id ? e.devices[n.device_id] : void 0;
	return n?.area_id ?? r?.area_id ?? void 0;
}
var y2, b2, x2, S2, C2, w2, T2, E2, e4, t4, n4, r4 = e((() => {
	B(), H(), E(), G(), l2(), ry(), f2(), y2 = [
		"danger",
		"fault",
		"upkeep",
		"plant",
		"battery"
	], b2 = "mdi:alert-outline", x2 = "mdi:battery-alert-variant-outline", S2 = {
		fault: "fault",
		maintenance: "upkeep",
		part: "upkeep",
		plant: "plant"
	}, C2 = (e) => p2(e, z(e.config.hints?.leave_out)), w2 = (e) => p2(e, /* @__PURE__ */ new Set()).length > 0, T2 = (e, t, { items: n }) => [
		...u2(e, n.household),
		...u2(e, n.security),
		...t.batteries,
		...t.problems
	], E2 = (e, { items: t }) => t.household.length + e.batteries.length + e.problems.length, e4 = (e, t) => `${n4(e, t)}|battery`, t4 = (e, t) => e.states[t]?.attributes.device_class, n4 = (e, t) => e.entities[t]?.device_id ?? t;
}));
// src/core/topics/summary.ts
function i4(e, t, n, r, i = [], a) {
	let o = fv(e, t, n.security), [s, ...c] = pv(e, o), l = yv(o.alarms), u = l?.isWrong || l?.isPending || l?.isUnreachable, d = l && !u ? [l.place] : [], f = o4(e, t, o), p = [
		...s ? [{
			figure: s.name,
			details: [f4(s.places), ...c.map(ey)]
		}] : [],
		...ty(o).map((e) => ({
			figure: e,
			details: l ? [l.name] : []
		})),
		...f,
		...s4(e, t, n, r, a !== void 0),
		...c4(e, n, o, r)
	], [m, ...h] = p, { figure: g, details: _ } = m ? {
		figure: m.figure,
		details: [...m.details, ...h.map(({ mention: e, figure: t }) => e ?? t)]
	} : l4(e, n, o, i.filter((t) => U(e, t) !== "off"), a?.hasHints);
	return {
		figure: g,
		line: [..._, ...d.filter((e) => e !== g)].join(" · "),
		isWarning: s !== void 0,
		isQuiet: m === void 0,
		isQuietButOpen: p.length === f.length
	};
}
function a4(e, t, n, r, i, a = !1) {
	let { items: o } = n, s = new Set(r.flatMap((e) => {
		let t = ph(n, e);
		return t ? [...t.household, ...t.security] : [];
	})), c = fv(e, t, o.security), l = [
		...c.openings,
		...c.detectors,
		...c.alarms
	], u = new Set(l.filter(({ isWrong: e }) => e).map(({ thing: e }) => e)), d = (e) => !s.has(e) && !u.has(e.thing), f = o.household.filter(d), p = o.security.filter(d), m = fv(e, t, p), { needs: h, silent: g } = my(e, t, f, i, a), _ = m.alarms.filter(({ isPending: e }) => e), ee = vv(m), te = h.length + g.length > 0, ne = _.length + ee.length > 0, re = new Map(f.flatMap(({ thing: e }) => e.facts.map(({ id: t }) => [t, e]))), ie = /* @__PURE__ */ new Set(), ae = ({ thing: e }) => !ie.has(e) && !!ie.add(e), oe = (e) => e.map(({ entity: e }) => ({
		entity: e,
		thing: re.get(e)
	})), se = [
		["topic_security", _],
		["needs_you", oe(h)],
		["not_reachable", [...oe(g), ...ee]]
	].map(([e, t]) => [e, t.filter(ae).map(({ entity: e }) => e)]).filter(([, e]) => e.length > 0);
	if (se.length !== 0) return {
		figure: i4(e, t, {
			topic: "home",
			household: f,
			security: p
		}, i, [], a ? { hasHints: !0 } : void 0).figure,
		title: se.length === 1 ? se[0][0] : "devices",
		topic: te ? ne ? "home" : "household" : "security",
		entities: se.flatMap(([, e]) => e),
		saidSilent: _.length + h.length === 0 ? _v(m) : []
	};
}
function o4(e, t, { openings: n }) {
	let r = n.filter(({ isWrong: e }) => e);
	if (r.length === 0) return [];
	let i = r.map(({ areaId: n, name: r }) => bv(e, t, n) ?? r);
	return [{
		figure: `${r.length} ${w(e, "open_now")}`,
		details: [f4(i)]
	}];
}
function s4(e, t, { household: n }, r, i) {
	let { needs: a } = my(e, t, n, r, i);
	if (a.length === 0) return [];
	let o = (t) => w(e, t === 1 ? "needs_you" : "need_you"), s = new Set(a.map(({ name: e }) => e)), c = f4([...s]);
	return [{
		figure: `${a.length} ${o(a.length)}`,
		details: [c],
		mention: `${o(s.size)}: ${c}`
	}];
}
function c4(e, { household: t }, n, r) {
	let i = new Map([...vv(n), ...i2(e, t, r)].map(({ thing: e, name: t }) => [e, t]));
	return i.size === 0 ? [] : [{
		figure: `${i.size} ${w(e, "not_reachable")}`,
		details: [f4([...i.values()])]
	}];
}
function l4(e, { topic: t, household: n, security: r }, { openings: i, detectors: a, alarms: o }, s, c = !1) {
	let l = (t) => [`${t} ${w(e, "watched")}`], u = yv(o), d = new Set([...n, ...r].map(({ thing: e }) => e)), f = (t) => c ? l(d.size)[0] : w(e, t);
	if (p4({
		topic: t,
		household: n,
		security: r
	}) && s.length > 0) {
		let t = s.map((t) => K(e.states[t], t)), n = [`${w(e, "found_unsure")}: ${f4(t)}`], [r] = l(i.length + a.length);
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
var u4, d4, f4, p4, m4 = e((() => {
	Y(), E(), G(), l2(), ry(), u4 = {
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
	}, d4 = (e) => typeof e == "string" && Object.hasOwn(u4, e), f4 = (e) => [...new Set(e)].join(", "), p4 = ({ topic: e, security: t }) => e !== "household" || t.length > 0;
}));
// src/core/hold-place.ts
function h4() {
	let { body: e, documentElement: t } = document, n = window.location.pathname, r = !0, i = () => {
		if (r) {
			r = !1;
			for (let e of _4) window.removeEventListener(e, a);
			--v4 > 0 || (e.style.minHeight = "", t.style.removeProperty("overflow-anchor"));
		}
	}, a = () => {
		window.location.pathname !== n && i();
	};
	e.style.minHeight = `${t.scrollHeight}px`, t.style.setProperty("overflow-anchor", "none"), v4 += 1;
	for (let e of _4) window.addEventListener(e, a);
	return () => void setTimeout(i, g4);
}
var g4, _4, v4, y4 = e((() => {
	g4 = 2e3, _4 = ["location-changed", "popstate"], v4 = 0;
}));
// src/core/dashboard-store.ts
function b4(e, t) {
	if (e instanceof w4) return e;
	let n = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return /not supported/i.test(n) ? new w4("yaml", n, t) : new w4("other", n);
}
async function x4(e) {
	T4 += 1, window.addEventListener("beforeunload", E4);
	try {
		return await e;
	} finally {
		--T4 === 0 && window.removeEventListener("beforeunload", E4);
	}
}
function S4(e, t, n) {
	let r = x4((e3.get(t) ?? Promise.resolve()).then(() => C4(e, t, n)));
	return e3.set(t, r.catch(() => void 0)), r;
}
async function C4(e, t, n) {
	let r;
	try {
		if (!e.callWS) throw new w4("other", w(e, "no_connection"));
		let i = () => new w4("other", w(e, "no_answer")), a = await o_(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), i), o = wg(a);
		if (!o) throw new w4("other", w(e, "not_our_dashboard"));
		let s = n(o.config);
		xo(s, e), o.source !== "strategy" && (r = { [e_]: s });
		let c = Tg(e, a, o, s), l = h4();
		try {
			await o_(e.callWS({
				type: "lovelace/config/save",
				url_path: t,
				config: c
			}), i);
		} finally {
			l();
		}
		return m_(t, c), s;
	} catch (e) {
		throw b4(e, r);
	}
}
var w4, T4, E4, e3, t3, n3 = e((() => {
	c_(), B(), y4(), E(), a_(), T_(), w4 = class extends Error {
		constructor(e, t, n) {
			super(t), this.reason = e, this.block = n;
		}
	}, T4 = 0, E4 = (e) => e.preventDefault(), e3 = /* @__PURE__ */ new Map(), t3 = (e, t, n) => S4(e, t, ({ popups: e, ...t }) => {
		let r = n(e);
		return r ? {
			...t,
			popups: r
		} : t;
	});
}));
// src/core/settings-edit.ts
function r3(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !m3(e)));
}
function i3(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) m3(n[e]) && delete n[e];
	return n;
}
function a3(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(sc(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return sc(e, {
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
function o3(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) m3(r[e]) && delete r[e];
	return i3(e, { rooms: r3({
		...e.rooms,
		[t]: r
	}) });
}
function s3(e, t) {
	return i3(e, { views: t(v3(e.views)) });
}
function c3(e, t, n) {
	if (!e.bar || t === n) return e;
	let r = (e = []) => e.flatMap((e) => e === t ? n === void 0 ? [] : [n] : [e]);
	return y3(e, {
		hide: r(e.bar.hide),
		order: r(e.bar.order)
	});
}
function l3(e, t, n = Eo(e.views[t], t)) {
	return c3(s3(e, (e) => e.filter((e, n) => n !== t)), n);
}
function u3(e, t, n, r = Eo(e.views[t], t)) {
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
	}, o = Eo(i[t], t);
	return !("path" in n) || x3(e, t, o) ? a : c3(a, r, o);
}
function d3(e, t, n, r) {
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
function f3(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = r3(t[e] ?? {});
		m3(n) ? delete t[e] : t[e] = n;
	}
	return i3(e, { popups: t });
}
function p3(e, t, n) {
	if (S3(t, n)) return e;
	let r = n === void 0 && L(t);
	if (!L(n) && !r) return n;
	let [i, a, o] = [
		e,
		t,
		n
	].map((e) => L(e) ? e : {}), s = Object.fromEntries(Object.keys({
		...i,
		...o
	}).map((e) => [e, p3(i[e], a[e], o[e])]).filter(([, e]) => e !== void 0));
	return r && m3(s) ? void 0 : s;
}
var m3, h3, g3, _3, v3, y3, b3, x3, S3, C3, w3 = e((() => {
	B(), H(), O(), m3 = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0, h3 = (e, t = []) => e.map((e) => t.find((t) => R(t) === e) ?? e), g3 = (e, t) => i3(e, { hide: h3(t, e.hide) }), _3 = (e, t) => i3(e, { hints: r3({
		...e.hints,
		leave_out: h3(t, e.hints?.leave_out)
	}) }), v3 = (e = []) => e.map((e, t) => ({
		...e,
		path: Eo(e, t)
	})), y3 = (e, t) => i3(e, { bar: r3({
		...e.bar,
		...t
	}) }), b3 = (e) => y3(e, { order: void 0 }), x3 = (e, t, n) => ["home", ...Object.values(D)].includes(n) || (e.views ?? []).some((e, r) => r !== t && Eo(e, r) === n), S3 = (e, t) => JSON.stringify(e) === JSON.stringify(t), C3 = (e, t, n) => p3(e, t, n);
}));
// src/core/yaml.ts
function T3(e) {
	return typeof e == "string" ? e6.test(e) && !t6.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
function E3(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${T3(e)}`;
	if (n6(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${E3(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !n6(r) ? `${t}${T3(e)}:
${E3(r, n)}` : `${t}${T3(e)}: ${E3(r)}`).join("\n");
}
var e6, t6, n6, r6 = e((() => {
	e6 = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, t6 = /^(true|false|null|yes|no|on|off|y|n)$/i, n6 = (e) => Object.keys(e).length === 0;
})), i6, a6, o6, s6, c6, l6, u6 = e((() => {
	i6 = "fhPopup", a6 = 300, o6 = (e) => typeof e == "object" && !!e && i6 in e, s6 = Promise.resolve(), c6 = 0, l6 = class {
		constructor(e) {
			this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
				o6(e.state) || this.onBack();
			};
		}
		async enter() {
			this.isEntered = !0, c6 += 1, await s6, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
		}
		leave() {
			return !this.isEntered || (this.isEntered = !1, --c6, window.removeEventListener("popstate", this.onPopState), !o6(window.history.state)) || (s6 = new Promise((e) => {
				let t = () => {
					window.removeEventListener("popstate", t), clearTimeout(n), e();
				}, n = setTimeout(t, a6);
				window.addEventListener("popstate", t);
			}), window.history.back()), s6;
		}
		mark() {
			this.isEntered && !o6(window.history.state) && window.history.pushState({ [i6]: !0 }, "");
		}
	};
})), 
// src/core/surfaces.ts
d6, f6 = e((() => {
	x(), d6 = l`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
})), 
// src/popup/frame-styles.ts
p6, m6 = e((() => {
	x(), f6(), p6 = l`
  dialog {
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - 48px));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${d6}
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
})), h6, g6, _6 = e((() => {
	x(), n3(), E(), w3(), r6(), u6(), t1(), a1(), m6(), h6 = (e) => e instanceof Error ? e.message : String(e), g6 = class extends b {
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
				n1,
				p6,
				i1,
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
			super(), this.urlPath = null, this.path = "", this.backButton = new l6(() => this.requestClose()), this.onUnload = (e) => e.preventDefault(), this.onNavigate = () => {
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
				this.message = h6(e);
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
					await S4(e, this.urlPath, (e) => C3(e, t, n)), this.remove();
				} catch (t) {
					let n = t instanceof w4 ? t.block : void 0;
					this.message = n ? w(e, "yaml_settings") : `${w(e, "save_failed")}: ${h6(t)}`, n && (this.yaml = E3(n));
				} finally {
					this.isSaving = !1;
				}
			}
		}
	};
})), 
// src/cards/notice.ts
v6, y6, b6 = e((() => {
	x(), E(), v6 = l`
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
`, y6 = (e, t) => v`<div class="surface notice" lang=${C(e)}>${w(e, t)}</div>`;
}));
async function x6(e, t) {
	let n = t.map((e) => {
		let t = {
			check: eb.get(e)?.check,
			isAsking: !0,
			askAt: 0
		};
		return eb.set(e, t), {
			id: e,
			entry: t
		};
	}), [r, ...i] = await Promise.all([S6(e, t), ...n.map(({ id: t, entry: n }) => n.check?.automations ?? w6(e, t, n))]);
	n.forEach(({ id: e, entry: t }, n) => {
		t.check = {
			...r ? r(e) : t.check,
			automations: i[n]
		}, t.isAsking = !1, t.askAt = Date.now() + (r ? T6 : E6);
	});
	for (let e of [...tb]) e();
}
async function S6(e, t) {
	let n = Date.now(), r = {
		type: "history/history_during_period",
		start_time: (/* @__PURE__ */ new Date(n - 7 * nv)).toISOString(),
		entity_ids: t,
		minimal_response: !0,
		no_attributes: !0
	};
	try {
		let t = await o_(e.callWS(r), rb);
		return (e) => C6(e, L(t) ? t[e] : void 0, n);
	} catch (e) {
		console.warn("Full House: the history of the people could not be read", e);
	}
}
function C6(e, t, n) {
	let r = (Array.isArray(t) ? t : []).filter(L).map(({ s: t, lu: n }) => ({
		isHome: C0(e, String(t)),
		at: Number(n) * 1e3
	})).filter(({ isHome: e, at: t }) => e !== void 0 && Number.isFinite(t));
	return r.length === 0 ? {} : {
		changes: r.filter(({ isHome: e }, t) => t > 0 && e !== r[t - 1].isHome).length,
		days: (n - r[0].at) / nv
	};
}
async function w6(e, t, { check: n }) {
	if (n) return;
	let r = {
		type: "search/related",
		item_type: "entity",
		item_id: t
	};
	try {
		let t = await o_(e.callWS(r), rb), n = L(t) ? t.automation : void 0;
		return Array.isArray(n) ? n.length : 0;
	} catch {}
}
var T6, E6, eb, tb, nb, rb, ib = e((() => {
	c_(), B(), dv(), T6 = 36e5, E6 = 3e5, eb = /* @__PURE__ */ new Map(), tb = /* @__PURE__ */ new Set(), nb = (e, t) => e.callWS ? eb.get(t)?.check : {}, rb = () => /* @__PURE__ */ Error("no answer");
})), 
// src/cards/presence-check.ts
ab, ob = e((() => {
	ib(), ab = class {
		constructor(e, t) {
			this.host = e, this.idsOf = t, this.checks = (e) => this.host.hass && nb(this.host.hass, e), e.addController(this);
		}
		hostConnected() {
			this.stop = (
			// src/core/topics/presence-store.ts
			function(e) {
				return tb.add(e), () => tb.delete(e);
			})(() => this.host.requestUpdate());
		}
		hostUpdated() {
			let { hass: e } = this.host;
			e && function(e, t) {
				if (!e.callWS) return;
				let n = Date.now(), r = t.filter((e) => {
					let t = eb.get(e);
					return !t || !t.isAsking && n >= t.askAt;
				});
				r.length > 0 && x6(e, r);
			}(e, this.idsOf(e));
		}
		hostDisconnected() {
			this.stop?.();
		}
	};
})), 
// src/cards/header-card.ts
sb, cb, lb, ub, db, fb, pb, mb, hb, gb, _b = e((() => {
	x(), eg(), xg(), H(), E(), G(), o0(), Ss(), c0(), I(), S0(), yi(), dv(), ry(), r4(), m4(), f2(), _6(), $(), b6(), ob(), sb = [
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
	], cb = [
		"temperature",
		"humidity",
		"presence"
	], lb = [...sb, ...cb], ub = {
		night: "good_night",
		morning: "good_morning",
		day: "good_afternoon",
		evening: "good_evening"
	}, db = (e) => ub[gi(e)], fb = "mdi:window-open-variant", pb = (e) => ({
		name: "all_good",
		icon: "mdi:check-circle-outline",
		kind: "cover",
		text: w(e, "all_good")
	}), mb = (e, t, n) => n.rooms.flatMap(t).filter((t) => wc(e.states[t])), hb = class extends Q {
		static {
			this.styles = [
				Z,
				v6,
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
			super(), this.hintsBelow = new bg(this), this.presence = new ab(this, (e) => this.hasPeople ? lv(cv(this.discovery(e))) : []), new Eh(this);
		}
		static getStubConfig() {
			return {};
		}
		static getConfigElement() {
			return l5("header");
		}
		setConfig(e) {
			ls(e, {
				room: "text",
				title: "text",
				hide_date: "flag",
				hide_chips: { listOf: lb }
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
				this.restoreFrame = g0(this);
			}
		}
		get hasChips() {
			let { room: e, hide_chips: t } = this.config ?? {};
			return (e ? cb : sb).some((e) => !t?.includes(e));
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
				...u2(e, r.items.household),
				...u2(e, r.building),
				...hv(r),
				...this.hasPeople ? uv(cv(r)) : []
			];
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return y;
			let n = t.room ? e.areas[t.room] : void 0;
			if (t.room && !n) return y6(e, "room_unknown");
			let r = this.home(e).rooms.find((e) => e.id === t.room), i = /* @__PURE__ */ new Date(), a = w(e, db(i.getHours())), o = e.user?.name?.split(" ")[0], s = t.title || r?.name || n?.name || (o ? `${a}, ${o}` : a), c = new Intl.DateTimeFormat(C(e), {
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
				if (E_().querySelector("fh-settings-dialog")) return;
				let r = document.createElement("fh-settings-dialog");
				Object.assign(r, {
					hass: e,
					urlPath: t,
					opened: n
				}), E_().appendChild(r);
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
			let n = t.widest ? v`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = v`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i, action: a } = t, o = a?.run ?? (i && (() => this.popup(i))), [s, c] = [P(this.dashboard), F(e)], l = t.kind && (s === "lamplight" || s === "rooms") ? e0(ya[t.kind][c], s, c) : "", u = `chip surface ${t.isWarning ? "warning" : ""} ${t.isReserved ? "reserved" : ""}`;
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
			return mb(e, (e) => e.lights, this.home(e));
		}
		reports(e) {
			let { dashboard: t } = this, n = this.home(e), r = this.discovery(e), { items: i } = r, a = cc(e, n), { isQuietButOpen: o } = i4(e, t, {
				topic: "home",
				...i
			}, /* @__PURE__ */ new Date()), s = o ? void 0 : this.untold(e, r), c = s && this.deviceChip(e, s), l = (t) => U(e, t) !== void 0, u = (t) => wc(e.states[t]), d = hv(r);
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
					isGoodButOpen: o && s.length + a.length === 0 && [...n.problems, ...i].every(l) && i4(e, t, f, /* @__PURE__ */ new Date()).isQuiet && d.every((t) => U(e, t) === "off")
				};
			}
			let f = fv(e, t, i.security), { openings: p } = f, m = pv(e, f).flatMap(({ entities: e }) => e), h = d.filter((e) => !l(e)), g = [..._v(f), ...h], _ = this.config?.hide_chips?.includes("device"), ee = new Set(_ ? [] : s?.saidSilent);
			return {
				problems: m,
				openings: [...gv(f), ...d.filter(u)],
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
			return n ? [...n].filter(d4) : e.tiles.map(({ topic: e }) => e);
		}
		untold(e, t) {
			let n = this.topicsWithTile(t);
			return n && a4(e, this.dashboard, t, n, /* @__PURE__ */ new Date(), this.hasHintsCard);
		}
		deviceChip(e, { figure: t, title: n, topic: r, entities: i }) {
			let { icon: a } = u4[r];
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
				icon: gb[f.state] ?? "mdi:weather-partly-cloudy",
				kind: "media",
				text: `${nl(e, p)} ${e.formatEntityState?.(f) ?? ""}`.trim(),
				target: { entityId: f.entity_id }
			});
			let { hasHintsCard: m } = this;
			m && this.hintsBelow.isBelow && u.push(this.hintsChip(e)), m || d("problems", "problem", "mdi:alert-outline", i), u.push(...this.lightsChip(e, n)), l ? u.push(this.openingsChip(e, r, l)) : d("openings", "open_now", fb, a, "cover"), s && u.push(s), m === !1 && d("batteries", "battery_low", "mdi:battery-alert-variant-outline", o);
			let h = c && a.length === 0;
			return !l && h && !m && u.push(pb(e)), this.hasPeople && u.push(...this.peopleChip(e)), s0(e) && u.push({
				name: "dark_mode",
				icon: "mdi:theme-light-dark",
				text: "",
				action: {
					label: w(e, F(e) === "dark" ? "switch_to_light" : "switch_to_dark"),
					run: () => function(e, t) {
						let n = {
							...t.selectedTheme,
							dark: F(t) === "light"
						};
						e.dispatchEvent(new CustomEvent("settheme", {
							detail: n,
							bubbles: !0,
							composed: !0
						}));
					}(this, e)
				}
			}), !l && a.length === 0 && m && u.push({
				...pb(e),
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
				...pb(e),
				widest: f
			};
			let p = t.length === 0 && !a, m = p ? c : s, h = p ? "mdi:help-circle-outline" : fb, g = p ? i : t;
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
			let t = sv(e, this.discovery(e), this.presence.checks), n = function(e, t) {
				let n = (e) => t.filter(({ is: t }) => t === e).length, [r, i] = [n("home"), n("unsure")];
				if (!(i === t.length || n("checking") > 0)) {
					if (t.length === 1) {
						let { id: n } = t[0].person;
						return `${K(e.states[n], n)} ${w(e, r ? "at_home" : "away")}`;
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
			let [t, n] = [this.home(e), this.discovery(e)], { length: r } = C2({
				hass: e,
				config: this.dashboard,
				home: t,
				discovery: n,
				now: /* @__PURE__ */ new Date()
			}), i = [r, w(e, r === 1 ? "hint" : "hints")].join(" "), a = "8".repeat(String(E2(t, n)).length);
			return {
				name: "hints",
				icon: "mdi:bell-alert-outline",
				isWarning: r > 0,
				text: i,
				widest: [a, w(e, "hints")].join(" "),
				isIdle: r === 0,
				action: {
					label: i,
					run: () => yg()?.showHints()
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
			let n = [], r = il(e, t.temperature);
			r !== void 0 && t.temperature && n.push({
				name: "temperature",
				icon: "mdi:thermometer",
				kind: "media",
				text: nl(e, r),
				target: { entityId: t.temperature }
			});
			let i = il(e, t.humidity);
			i !== void 0 && t.humidity && n.push({
				name: "humidity",
				icon: "mdi:water-outline",
				kind: "media",
				text: `${Math.round(i)} %`,
				target: { entityId: t.humidity }
			});
			let a = t.presence.find((t) => wc(e.states[t]));
			return a && n.push({
				name: "presence",
				icon: "mdi:motion-sensor",
				kind: "cover",
				text: w(e, "presence_on"),
				target: { entityId: a }
			}), n;
		}
	}, gb = {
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
function vb(e, t, n) {
	let r = W(t), i = bb[r];
	i ? e.callService(r, i, { entity_id: t }) : n();
}
function yb(e, t) {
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
var bb, xb = e((() => {
	G(), bb = {
		light: "toggle",
		scene: "turn_on",
		script: "turn_on",
		button: "press",
		input_button: "press"
	};
})), Sb, Cb, wb, Tb, Eb, e8, t8, n8, r8, i8, a8, o8, s8, c8 = e((() => {
	ti(), Sb = [
		255,
		255,
		255
	], Cb = {
		base: [
			255,
			243,
			220
		],
		ground: ["#fff8ea", "#ffeccb"],
		text: "#2a1a08",
		soft: "#3a280c"
	}, wb = [
		255,
		220,
		168
	], Tb = 1.25, Eb = 5, e8 = [8, 17], t8 = {
		text: "#15181c",
		soft: "#262c33"
	}, n8 = 1.6, r8 = [
		92,
		50,
		8
	], i8 = 62, a8 = 6, o8 = [[.55, 38], [.16, 72]], s8 = (e) => Math.round(e * 1e3) / 1e3;
}));
function l8({ color: e, style: t, mode: n, isLit: r, lamps: i, themeColor: a }) {
	let o = k(e);
	if (!o) return "";
	if (t === "rooms") return (
	// src/core/room-look.ts
	function(e, t, n) {
		let { text: r, soft: i } = m8[t], { base: a, rest: o, lit: s } = f8[t], c = (t, n) => xr(A(e, t, k(n)), k(i), u8);
		if (!n) {
			let t = c(o, a), n = {
				surface: N(t),
				text: r,
				"text-soft": i,
				"accent-text": r
			};
			return h8({
				...n,
				"icon-rest": g8(e, [t], d8)
			});
		}
		let [l, u] = s.map((e) => c(e, p8[t]));
		return h8({
			"surface-on": `linear-gradient(155deg, ${N(l)}, ${N(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": g8(e, [l, u], d8)
		});
	})(o, n, r);
	if (t !== "lamplight") return "";
	if (!r) return h8({ "icon-rest": g8(o, [k(f8[n].base)], d8) });
	let { surface: s, text: c, soft: l } = function(e, t) {
		let n = t && xr(t, Sb, n8), { base: r, ground: i, text: a, soft: o } = n ? function(e) {
			let [t, n] = e8.map((t) => N(A(e, t, Sb)));
			return {
				...t8,
				base: Sb,
				ground: [t, n]
			};
		}(n) : Cb, s = 1 / Math.max(1, e.filter(Boolean).length / 2);
		return {
			surface: [...e.flatMap((e, t) => {
				let i = e && (n ?? k(e.color));
				if (!i) return [];
				let { brightness: a } = e, c = A(i, i8, r), l = xr(n ? c : (
				// src/core/lamp-light.ts
				function(e) {
					for (let t = 100; t > 0; t -= Eb) {
						let n = A(e, t, wb);
						if (j(n, Sb) >= Tb) return n;
					}
					return wb;
				})(c), k(o), a8).join(", "), u = `${s8(60 + .4 * a)}% ${s8(85 + .5 * a)}%`, d = 1 - (1 - (50 + .35 * a) / 100) ** s, f = [
					`rgba(${l}, ${s8(d)})`,
					...o8.map(([e, t]) => `rgba(${l}, ${s8(d * e)}) ${t}%`),
					`rgba(${l}, 0)`
				];
				return `radial-gradient(${u} at ${r8[t % r8.length]}% -12%, ${f.join(", ")})`;
			}), `linear-gradient(200deg, ${i.join(", ")})`].join(", "),
			text: a,
			soft: o
		};
	}(i, a);
	return h8({
		"surface-on": s,
		"text-on": c,
		"text-soft-on": l,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": c,
		"icon-on": c
	});
}
var u8, d8, f8, p8, m8, h8, g8, _8 = e((() => {
	ti(), c8(), u8 = 4.5, d8 = 3, f8 = {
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
	}, p8 = {
		light: "#ffffff",
		dark: "#23262c"
	}, m8 = {
		light: {
			text: "#15181c",
			soft: "#4b535d"
		},
		dark: {
			text: "#f2f4f6",
			soft: "#c3cad2"
		}
	}, h8 = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), g8 = (e, t, n) => N(t.reduce((e, t) => xr(e, t, n), e));
})), v8, y8 = e((() => {
	ti();
}));
// src/core/main-room.ts
function b8(e, t) {
	let n = e.room_order?.length ? t[0] : t.reduce((e, t) => x8(t) > x8(e) ? t : e, t[0]);
	return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
		room: e,
		wide: e === n
	}));
}
var x8, S8 = e((() => {
	x8 = (e) => [
		e.lights,
		e.climates,
		e.covers,
		e.media,
		e.devices
	].flat().length;
}));
function C8(e) {
	let t = g_(e);
	return typeof t == "object" && t.config || u5;
}
function w8(e) {
	let t = C8(e);
	return b8(t, c5(e, t).rooms).map(({ room: e }) => e);
}
function T8(e) {
	let t = ic(e, C8(e).topics), n = Object.keys(e.states).filter((n) => {
		let r = e.entities[n];
		return !r?.hidden && !r?.entity_category && !t.has(n);
	});
	return n.find((e) => W(e) === "light") ?? n.find((e) => vc.includes(W(e)));
}
var E8, ex, tx = e((() => {
	H(), E(), S8(), T_(), G(), $(), E8 = [
		"room",
		"entity",
		"devices",
		"heading",
		"header",
		"active",
		"hints"
	], ex = (e) => ({
		type: `fh-${e}-card`,
		get name() {
			return w({ language: document.documentElement.lang }, `card_${e}_name`);
		},
		get description() {
			return w({ language: document.documentElement.lang }, `card_${e}_description`);
		},
		preview: !0
	});
})), nx, rx, ix, ax, ox, sx, cx, lx = e((() => {
	x(), o0(), xb(), Ss(), B(), E(), O(), _8(), y8(), I(), G(), $(), b6(), tx(), nx = 3, rx = 5, ix = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, ax = (e) => e.devices.filter((e) => ix.test(e)), ox = (e) => [
		e.lights,
		e.media,
		e.climates,
		e.covers,
		e.openings,
		e.presence
	], sx = (e, t, n) => (
	// src/cards/room-card.ts
	function(e, t, n) {
		let r = (t) => Number(!wc(e.states[t])), i = ox(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
		return [...a, ...o].slice(0, n);
	})(e, t, n ? rx : nx).map((e) => ({ entity: e })), cx = class extends Q {
		static {
			this.styles = [
				Z,
				v6,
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
			let [t] = w8(e);
			return t ? { room: t.id } : {};
		}
		static getConfigElement() {
			return l5("room");
		}
		setConfig(e) {
			ls(e, {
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
				color: ds(i) || t.color
			};
		}
		watched(e) {
			let t = this.room(e);
			if (!t) return [];
			let { value_entity: n, subtitle_entity: r, buttons: i } = this.config, a = [
				n,
				r,
				...(i ?? []).map(R)
			], o = [t.temperature, t.humidity];
			return [
				...ox(t).flat(),
				...ax(t),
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
			let r = n.lights.some((t) => wc(e.states[t])), [i, a] = [P(this.dashboard), F(e)], o = n.lights.map((t) => function(e, t) {
				let n = wc(e) ? w1(e, "lamplight", t) : void 0;
				return n === void 0 ? void 0 : {
					color: n,
					brightness: Ec(e) ?? 100
				};
			}(e.states[t], a)), s = l8({
				color: n.color,
				style: i,
				mode: a,
				isLit: r,
				lamps: o,
				themeColor: this.dashboard.theme_color ? function() {
					let e = getComputedStyle(document.documentElement).getPropertyValue("--primary-color").trim();
					return e !== v8?.text && (v8 = {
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
					}), v8.color;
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
			return t && (n = e.areas[t] ? "room_empty" : "room_unknown"), y6(e, n);
		}
		value(e, t) {
			let { hide_value: n, value_entity: r, value_attribute: i } = this.config;
			if (n) return;
			if (r) return us(e, r, i);
			let a = il(e, t.temperature);
			return a === void 0 ? void 0 : nl(e, a);
		}
		subtitle(e, t) {
			let { subtitle: n, subtitle_entity: r, subtitle_attribute: i } = this.config;
			return n || (r ? us(e, r, i) : function(e, t) {
				let n = (t) => t.filter((t) => wc(e.states[t])), r = n(t.lights).length;
				if (r > 0) return `${r} ${w(e, r === 1 ? "light_on" : "lights_on")}`;
				let i = n(t.climates).map((t) => e.states[t]);
				if (i.length > 0) return w(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
				if (n(t.media).length > 0) return w(e, "media_on");
				let a = n(ax(t)).length;
				return a > 0 ? `${a} ${w(e, a === 1 ? "device_on" : "devices_on")}` : w(e, "all_off");
			}(e, t));
		}
		tap(e, t, n) {
			yb(e.currentTarget, {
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
			let n = ec(t).map(({ title: t, entities: n }) => ({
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
			let { buttons: r, wide: i } = this.config, a = (r ?? []).map((e) => typeof e == "string" ? { entity: e } : e), o = a.length > 0, s = o ? a : sx(e, t, i === !0), c = n && P(this.dashboard) !== "sky" ? "light" : F(e);
			return v`<div class="icons ${o ? "own" : ""}">
      ${s.map((n) => this.icon(e, n, t, c))}
    </div>`;
		}
		icon(e, { entity: t, icon: n, tap_action: r }, i, a) {
			let o = e.states[t], s = P(this.dashboard), c = () => this.popup({ entityId: t });
			return v`<button
      class="device ${ul(t) && wc(o) ? "active" : ""} ${o ? "" : "missing"}"
      style=${e0(w1(o, s, a, i), s, a)}
      aria-label="${K(o, t)}: ${tl(e, o)}"
      @click=${(n) => {
				o && yb(n.currentTarget, {
					entityId: t,
					action: r,
					automatic: () => vb(e, t, c),
					openPopup: (e = t) => this.popup({ entityId: e })
				});
			}}
      @contextmenu=${(e) => {
				e.preventDefault(), o && c();
			}}
    >
      <ha-icon .icon=${o ? n || Tc(o).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
		}
	};
})), 
// src/cards/editor/descriptions.ts
ux = /* @__PURE__ */ t({ DESCRIPTIONS: () => o5 }), dx, fx, px, mx, hx, gx, _x, vx, yx, bx, xx, Sx, Cx, wx, Tx, Ex, e5, t5, n5, r5, i5, a5, o5, s5 = e((() => {
	o0(), Ss(), ti(), B(), Y(), H(), E(), I(), $(), _b(), lx(), y1(), dx = [
		"more-info",
		"navigate",
		"url",
		"perform-action",
		"assist",
		"none"
	], fx = ["toggle", ...dx], px = {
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
	}, mx = (e, t, n) => ({
		name: e,
		label: t,
		helper: n,
		selector: { boolean: {} }
	}), hx = (e) => e.rooms.map(({ id: e, name: t }) => ({
		value: e,
		label: t
	})), gx = (e, t, n, r, i) => {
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
	}, _x = (e, t) => ({ object: {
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
	} }), vx = (e, t) => {
		let n = e[t];
		if (!Array.isArray(n)) return e;
		let r = n.map((e) => typeof e == "string" ? { entity: e } : e);
		return {
			...e,
			[t]: r
		};
	}, yx = (e, t) => {
		let n = ds(e.color ?? t);
		return {
			...e,
			color: typeof n == "string" ? k(n) : void 0
		};
	}, bx = (e) => "color" in e ? {
		...e,
		color: ds(e.color)
	} : e, xx = (e) => e.color ? [{
		label: "automatic_color",
		icon: "mdi:palette-outline",
		change: { color: void 0 }
	}] : [], Sx = (e, t, n, r) => {
		let [i, a] = [`${r}_entity`, `${r}_attribute`];
		if (!(i in t)) return t;
		let o = e.states[String(t[i])]?.attributes ?? {};
		return String(n[a]) in o ? t : {
			...t,
			[a]: void 0
		};
	}, Cx = {
		fields: (e, t, n) => [
			{
				name: "room",
				label: "room",
				helper: "room_note",
				selector: { select: {
					mode: "dropdown",
					options: hx(n)
				} },
				required: !0
			},
			mx("wide", "wide"),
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
			...gx(t, "subtitle_entity", "subtitle_attribute", "subtitle_entity", "subtitle_entity_note"),
			mx("hide_subtitle", "hide_subtitle"),
			...gx(t, "value_entity", "value_attribute", "value_entity", "value_note"),
			mx("hide_value", "hide_value"),
			{
				name: "buttons",
				label: "buttons",
				selector: _x(e, {
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					},
					tap_action: {
						label: "tap",
						helper: "tap_button_note",
						selector: { ui_action: { actions: fx } }
					}
				})
			},
			mx("hide_buttons", "hide_buttons"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_room_note",
				selector: { ui_action: { actions: dx } }
			}
		],
		toForm: (e, t, n) => yx(vx(t, "buttons"), n.rooms.find(({ id: e }) => e === t.room)?.color),
		fromForm: (e, t, n) => {
			let r = Sx(e, bx(t), n, "value");
			return Sx(e, r, n, "subtitle");
		},
		actions: (e, t, n) => [...function(e, t, n) {
			if (Array.isArray(t.buttons) && t.buttons.length > 0) return [{
				label: "buttons_automatic",
				icon: "mdi:restore",
				change: { buttons: void 0 }
			}];
			let r = n.rooms.find(({ id: e }) => e === t.room), i = r ? sx(e, r, t.wide === !0) : [];
			return i.length === 0 ? [] : [{
				label: "buttons_take_over",
				icon: "mdi:playlist-edit",
				change: { buttons: i }
			}];
		}(e, t, n), ...xx(t)]
	}, wx = {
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
			mx("full_name", "full_name", "full_name_note"),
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
			mx("hide_control", "hide_control", "hide_control_note"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_device_note",
				selector: { ui_action: {
					actions: fx,
					default_action: "more-info"
				} }
			}
		],
		toForm: (e, t, n, r) => {
			let i = String(t.entity), a = uo(r) ? "lamplight" : r, o = w1(e.states[i], a, F(e), uc(e, n, i));
			return yx(t, o);
		},
		fromForm: (e, t) => bx(t),
		actions: (e, t) => xx(t)
	}, Tx = (e) => typeof e == "object" && !!e && Object.keys(e).join() === "entity", Ex = ({ robots: e, entities: t }) => e === !0 && !t, e5 = {
		fields: (e, t) => [
			{
				name: "entities",
				label: "devices",
				selector: _x(e, {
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
				required: !Ex(t)
			},
			mx("robots", "robots", "robots_note"),
			mx("full_name", "full_name", "full_name_note")
		],
		toForm: (e, t) => ({
			...vx(t, "entities"),
			robots: Ex(t)
		}),
		fromForm: (e, t, n) => {
			if ("robots" in t) return {
				...t,
				entities: t.robots ? void 0 : n.entities ?? []
			};
			if (!("entities" in t)) return t;
			let r = Array.isArray(t.entities) ? v1(t.entities) : [];
			return r.length === 0 && Ex(n) ? {
				...t,
				entities: void 0
			} : {
				...t,
				robots: void 0,
				entities: r.map((e) => Tx(e) ? e.entity : e)
			};
		}
	}, t5 = ({ exclude: e }) => Array.isArray(e) ? e.filter(is) : [], n5 = {
		fields: (e, t, n, r) => [{
			name: "areas",
			label: "rooms",
			helper: "areas_note",
			selector: { select: {
				mode: "dropdown",
				multiple: !0,
				options: function(e, t, n) {
					let r = /* @__PURE__ */ new Set([...t.rooms.map(({ id: e }) => e), ...vh(X(e, n)).map(bh)]);
					return tc(e, n).filter(({ area_id: e }) => r.has(e)).map((e) => ({
						value: e.area_id,
						label: yc(n, e)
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
			exclude: t5(t).map(R)
		}),
		fromForm: (e, t, n) => {
			if (!Array.isArray(t.exclude)) return t;
			let r = new Map(t5(n).map((e) => [R(e), e]));
			return {
				...t,
				exclude: t.exclude.map((e) => r.get(e) ?? e)
			};
		}
	}, r5 = { fields: (e, t, n) => {
		let r = !!t.room, i = (r ? cb : sb).map((t) => ({
			value: t,
			label: w(e, px[t])
		}));
		return [
			{
				name: "room",
				label: "room",
				helper: "header_room_note",
				selector: { select: {
					mode: "dropdown",
					options: hx(n)
				} }
			},
			{
				name: "title",
				label: "title",
				helper: r ? "as_room" : "greeting_note",
				selector: { text: {} }
			},
			...r ? [] : [mx("hide_date", "hide_date")],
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
	} }, i5 = { fields: () => [{
		name: "heading",
		label: "heading",
		selector: { text: {} },
		required: !0
	}, {
		name: "icon",
		label: "icon",
		selector: { icon: {} }
	}] }, a5 = {
		note: "hints_card_note",
		fields: () => []
	}, o5 = {
		room: Cx,
		entity: wx,
		devices: e5,
		active: n5,
		header: r5,
		heading: i5,
		hints: a5
	};
}));
function c5(e, t) {
	let n = d5.get(t);
	if (n?.hass === e) return n.home;
	if (n && (
	// src/cards/base-card.ts
	function(e, t) {
		if (e.entities !== t.entities || e.devices !== t.devices || e.areas !== t.areas) return !1;
		let n = Object.keys(t.states);
		return n.length !== e.ids.length || n.some((t, n) => t !== e.ids[n]) ? !1 : e.deciding.every(([e, n]) => {
			let r = t.states[e];
			return r === n || p5(r) === p5(n);
		});
	})(n, e)) return n.hass = e, n.deciding = n.deciding.map(([t]) => [t, e.states[t]]), n.home;
	let r = sc(e, t), { entities: i, devices: a, areas: o, states: s } = e, c = Object.keys(s), l = c.filter((e) => f5.test(e)).map((e) => [e, s[e]]);
	return d5.set(t, {
		hass: e,
		entities: i,
		devices: a,
		areas: o,
		ids: c,
		deciding: l,
		home: r
	}), r;
}
async function l5(e) {
	let [{ cardEditor: t }, { DESCRIPTIONS: n }] = await Promise.all([Promise.resolve().then(() => (C1(), b1)), Promise.resolve().then(() => (s5(), ux))]);
	return t(n[e]);
}
var u5, d5, f5, p5, X, Z, m5, h5, Q, $ = e((() => {
	x(), Y(), xg(), H(), O(), a_(), T_(), I(), t1(), u5 = { type: "custom:full-house" }, d5 = /* @__PURE__ */ new WeakMap(), f5 = /^(light|switch|person|group|binary_sensor|device_tracker)\./, p5 = ({ attributes: e }) => [
		e.entity_id,
		e.device_trackers,
		e.source_type,
		e.mac
	].join(";"), X = (e, t) => fh(e, t, c5(e, t)), Z = l`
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
`, m5 = 100, Q = class extends b {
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
			super.connectedCallback(), this.urlPath = Sg(), this.page = window.location.pathname;
			let e = h5?.page === this.page && performance.now() - h5.at < m5;
			this.toggleAttribute("redrawn", e), this.stopListening = l_(this.onAnswer), this.onAnswer(), this.hass && this.config && this.isLookKnown && _a(this.hass, this.dashboard);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.(), h5 = {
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
			return e === u5 ? void 0 : e;
		}
		get isAutomatic() {
			return this.ownDashboard !== void 0 && i_(this.ownDashboard);
		}
		get answer() {
			return this.hass ? g_(this.hass, this.urlPath) : "pending";
		}
		get hasHintsCard() {
			if (this.isAutomatic) return !0;
			let { answer: e } = this;
			if (e !== "pending") return e === "unknown" ? yg() !== void 0 : !e.byHand || e.byHand.hasHints;
		}
		get dashboard() {
			let { ownDashboard: e } = this;
			return e && this.isAutomatic ? e : p_(e, this.answer) ?? u5;
		}
		get isLookKnown() {
			return this.isAutomatic || this.answer !== "pending";
		}
		home(e) {
			return c5(e, this.dashboard);
		}
		discovery(e) {
			return X(e, this.dashboard);
		}
		roomOf(e, t) {
			return uc(e, this.home(e), t);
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
				e1?.isConnected || (e1 = document.createElement("fh-popup"), E_().appendChild(e1)), e1.hass = e, e1.open(t, n);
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
				r_.delete(e);
			}(this.ownDashboard), this.look = P(this.dashboard), this.hass && (this.isLookKnown && _a(this.hass, this.dashboard), this.drawn = this.home(this.hass));
		}
		requestUpdate(e, t) {
			super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
				e1?.isConnected && e1.hass !== e && (e1.hass = e);
			}(this.hass), this.isConnected && this.config && this.isLookKnown && _a(this.hass, this.dashboard));
		}
	};
}));
x(), B();
var g5 = l`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--tile-min, max(140px, calc(50% - var(--fh-gap)))), 1fr)
    );
  }
`, _5 = (e, t, n, r = !1) => S(n, R, (n) => {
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
}), v5 = (...e) => v`<div class="devices">${_5(...e)}</div>`;
x(), Ss(), B(), Y(), eg(), E(), G(), hg(), $(), b6();
var r = class extends Q {
	static {
		this.styles = [
			Z,
			g5,
			v6,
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
		super(), new Eh(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return l5("active");
	}
	setConfig(e) {
		ls(e, {
			areas: "areas",
			exclude: "entities"
		}), super.setConfig(e);
	}
	isChosen(e) {
		let { areas: t } = this.config ?? {};
		return !t?.length || e !== void 0 && t.includes(e);
	}
	excluded() {
		return z(this.config?.exclude ?? []);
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
		return vh(this.discovery(e)).filter((e) => this.isChosen(bh(e)) && !e.entities.some((e) => t.has(e)));
	}
	watched(e) {
		return [...this.machines(e).flatMap(({ entities: e }) => e), ...this.devices(e)];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let { areas: t } = this.config ?? {};
		if (t?.length && !t.some((t) => e.areas[t])) return y6(e, "room_unknown");
		let n = this.machines(e), r = /* @__PURE__ */ new Date(), i = [...n.filter((t) => pg(e, t)), ...n.filter((t) => rg(e, t, r))], a = new Set(i.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), o = this.devices(e).filter((t) => wc(e.states[t]) && !Sc(e.states[t]) && !a.has(t));
		return i.length + o.length === 0 ? v`<div class="surface empty">${w(e, "nothing_active")}</div>` : v`<div class="devices">
      ${S(i.map(({ program: e }) => e.state), (e) => e, (t) => v`<fh-appliance-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			dashboard: this.ownDashboard
		}}
          ></fh-appliance-card>`)}
      ${_5(e, this.ownDashboard, o, !0)}
    </div>`;
	}
};
// src/components/progress.ts
x();
var b5 = l`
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
function x5(e, t) {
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
x(), o0(), Ss(), Y(), eg(), I(), hg(), $();
var S5 = class extends Q {
	static {
		this.styles = [
			Z,
			b5,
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
		super(), new Eh(this);
	}
	setConfig(e) {
		cs(e, "entity"), ls(e, { entity: "entity" }), super.setConfig(e);
	}
	machine(e) {
		return this.config && yh(this.discovery(e), this.config.entity);
	}
	watched(e) {
		return this.machine(e)?.entities ?? [];
	}
	render() {
		let { hass: e } = this, t = e && this.machine(e);
		if (!t) return y;
		let n = /* @__PURE__ */ new Date(), r = tg(e, t, n), { entity: i, name: a, figure: o, detail: s, progress: c, state: l } = r, [u, d] = [P(this.dashboard), F(e)], f = i0(r, e.states[i], u, d, this.roomOf(e, i)), p = mg(e, t, n);
		return v`<div class=${`surface ${l === "unreachable" ? "missing" : ""} ${p ? "on" : ""}`} style=${e0(f, u, d)}>
      <span class="icon"><ha-icon .icon=${r.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: i })}>
        <span class="name">${a}</span>
        <span class="figure">${o}</span>
        <span class="label">${s}</span>
      </button>
      ${t.program?.progress ? x5(a, c) : y}
    </div>`;
	}
};
C1(), x(), Ss(), B(), Y(), E(), $(), b6(), tx();
var C5 = 4, w5 = class extends Q {
	static {
		this.styles = [
			Z,
			g5,
			v6,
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
		let [t] = w8(e);
		return { entities: ((t ? [
			t.lights,
			t.devices,
			...ec(t).map((e) => e.entities)
		] : []).find((e) => e.length > 0) ?? [T8(e)].filter((e) => e !== void 0)).slice(0, C5) };
	}
	static getConfigElement() {
		return l5("devices");
	}
	setConfig(e) {
		ls(e, {
			entities: "devices",
			robots: "flag",
			full_name: "flag"
		}), e.robots || cs(e, "entities"), super.setConfig(e);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return this.items(e).map(R);
	}
	items(e) {
		let { entities: t, robots: n } = this.config ?? {};
		return t || !n ? t ?? [] : this.discovery(e).items.household.flatMap(({ ability: e, entities: t }) => e === "cleans" ? t : []);
	}
	withoutRobots(e) {
		return vh(this.discovery(e)).length > 0 ? this.preview ? y6(e, "no_robots") : y : v`<p lang=${C(e)}>${w(e, "no_devices_left")}</p>`;
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return y;
		let n = this.items(e);
		return n.length === 0 ? t.entities ? y6(e, "devices_missing") : this.withoutRobots(e) : v5(e, this.ownDashboard, n, t.full_name);
	}
}, 
// src/core/pending.ts
T5 = 5e3, E5 = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), T5), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
};
x(), Cm(), G();
var e7 = class extends b {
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
		super(), this.pending = new E5(this), this.checked = !1, this.label = "";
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
function t7(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in xm) || e.state === "unavailable") return !1;
		let n = xm[t];
		return !n || q(e, Sm(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return y;
	let { entity_id: r } = t;
	return v`<fh-switch
    .checked=${Sm(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(W(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
x(), o0(), xb(), Ss(), Cm(), E(), G(), I(), $(), tx();
var n7 = class extends Q {
	constructor(...e) {
		super(...e), this.pending = new E5(this);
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
		let t = w8(e), [n = T8(e) ?? ""] = [...t.flatMap((e) => [...e.lights, ...e.devices]), ...t.flatMap(ec).flatMap((e) => e.entities)];
		return { entity: n };
	}
	static getConfigElement() {
		return l5("entity");
	}
	setConfig(e) {
		cs(e, "entity"), ls(e, {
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
		let n = e.states[t.entity], r = K(n, t.entity), i = this.roomOf(e, t.entity), a = t.name || au(r, t.full_name ? void 0 : i?.name), [o, s] = [P(this.dashboard), F(e)], c = e0(ds(t.color) ?? w1(n, o, s, i), o, s), l = Sc(n), u = `surface ${l ? "missing" : ""} ${wc(n) ? "on" : ""}`, d = l || !n || t.hide_control ? y : this.control(e, n, a);
		return v`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${t.icon || Tc(n).icon}></ha-icon></span>
      <button class="text cover" @click=${(e) => this.tap(e)}>
        <span class="name">${a}</span>
        <span class="label">${tl(e, n)}</span>
      </button>
      ${this.isSocket(e, t.entity) ? y : t7(e, n, a)}
      ${d === y ? y : v`<div class="control">${d}</div>`}
    </div>`;
	}
	isSocket(e, t) {
		return W(t) === "switch" && this.discovery(e).sockets.has(t);
	}
	tap(e) {
		let { entity: t, tap_action: n } = this.config, r = (e = t) => this.popup({ entityId: e });
		yb(e.currentTarget, {
			entityId: t,
			action: n,
			automatic: r,
			openPopup: r
		});
	}
	control(e, t, n) {
		switch (W(t.entity_id)) {
			case "light": return el(t) ? v`<fh-slider
          .value=${Ec(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${w(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : y;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !q(t, _m.POSITION) ? y : v`<fh-slider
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
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? J.PAUSE : J.PLAY, o = q(t, r ? J.PAUSE | J.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = q(t, J.VOLUME) && c !== void 0;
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
		if (i === void 0 && !q(t, gm.TARGET | gm.RANGE)) return y;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = hm(t, this.pending.value("temperature", i), e);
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
        ${a ? "–" : nl(e, this.pending.value("temperature", i))}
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
B(), E(), O(), m4();
var r7 = "mdi:calendar-outline", i7 = [
	"household",
	"security",
	"home"
], a7 = (e) => i7.find((t) => D[t] === e);
function o7(e, t, { today: n, tiles: r }) {
	let i = i7.filter((e) => r.some((t) => t.topic === e)), a = (t.views ?? []).map((e, t) => ({
		view: e,
		path: Eo(e, t)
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
			icon: r7
		}] : [],
		...i.map((t) => ({
			title: w(e, u4[t].name),
			path: D[t],
			icon: u4[t].icon
		})),
		...a.filter(({ view: e }) => !e.subview).map(({ view: { title: e, icon: t, visible: n }, path: r }) => ({
			title: e,
			path: r,
			icon: t,
			visible: n
		}))
	];
}
function s7({ topics: e }, t, n) {
	let r = (t) => {
		let n = function(e) {
			if (e === D.today) return ["today"];
			let t = a7(e);
			return t ? t === "home" ? ["household", "security"] : [t] : [];
		}(t);
		return n.length > 0 && n.every((t) => e?.hide?.includes(t));
	};
	return t.filter(({ path: e }) => n(e) && !r(e));
}
function c7({ bar: e }, t) {
	let n = ({ path: t }) => {
		if (t === "home") return -1;
		let n = e?.order?.indexOf(t) ?? -1;
		return n < 0 ? 2 ** 53 - 1 : n;
	};
	return [...t].sort((e, t) => n(e) - n(t));
}
var l7 = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1;
function u7(e, t, n, r) {
	let i = s7(t, n, r).filter((n) => l7(n, e) && !((e) => e !== "home" && t.bar?.hide?.includes(e) === !0)(n.path));
	return i.length < 2 ? [] : c7(t, i);
}
B(), w3();
function d7(e, t, n, r) {
	let i = e.topics?.[t] ?? [];
	if (i.some((e) => R(e) === n) === r) return e;
	let a = r ? [...i, n] : i.filter((e) => R(e) !== n), o = {
		...e.topics,
		[t]: a
	};
	return a.length === 0 && delete o[t], i3(e, { topics: o });
}
var f7 = (e, t) => d7(d7(e, "show", t, !1), "leave_out", t, !0), p7 = (e, t) => d7(e, "leave_out", t, !1), m7 = (e, t, n) => function(e, t, n, r) {
	let i = new Map(Object.entries(e.topics?.[t] ?? {}));
	if (i.get(n) === r) return e;
	r === void 0 ? i.delete(n) : i.set(n, r);
	let a = {
		...e.topics,
		[t]: Object.fromEntries(i)
	};
	return i.size === 0 && delete a[t], i3(e, { topics: a });
}(e, "presence", t, n);
function h7(e, t, n) {
	let r = Object.entries(e.topics?.presence ?? {}).filter(([e, r]) => r === t && e !== n).reduce((e, [t]) => m7(e, t), e);
	return n === void 0 ? f7(r, t) : m7(p7(r, t), n, t);
}
var g7 = (e, t, n) => d7(e, "switchable", t, n);
em(), m4();
var _7 = /* @__PURE__ */ new WeakMap();
function v7(e) {
	let t = _7.get(e);
	if (t) return t;
	let n = {
		rated: new Map(e.rated.flatMap((e) => e.entities.map((t) => [t, e]))),
		doubts: new Set(e.doubts.map(({ entity: e }) => e)),
		leftWhole: new Set(e.rated.filter((e) => y7(e) && e.reasons.includes("left_out")).map(({ thing: e }) => e.id))
	};
	return _7.set(e, n), n;
}
var y7 = ({ ability: e, program: t }) => e === "cleans" || t !== void 0, b7 = ({ layout: e }, t, n) => t === "today" ? e.today && "today" : e.tiles.find((e) => e[t].some((e) => !n || e.thing.id === n.id))?.topic, x7 = ({ layout: e }, { ability: t }) => sp(t) === "today" && !e.today, S7 = (e) => e === "today" || e === "people" ? e : u4[e].name;
B(), em(), E();
function C7(e, t, n, { type: r, question: i, thing: a, leads: o }) {
	let s = o[0];
	if (r === "socket") return n.sockets.has(s) ? { is: "no_switch" } : { is: n.switchable.includes(s) ? "switch" : "settled" };
	let { rated: c, doubts: l, leftWhole: u } = v7(n), d = c.get(s), f = d ? d.ability === "wears" : i === "left_or_used";
	if (e.states[s] === void 0) return { is: "settled" };
	if (r === "person") {
		let e = z(t.topics?.leave_out).has(s);
		return n.layout.people.includes(s) ? {
			is: "shown",
			option: t.topics?.presence?.[s]
		} : { is: e ? "left_out" : "settled" };
	}
	if (r === "presence") {
		let { persons: e, asked: t, dismissed: r } = n.presence, i = e.find(({ chosen: e }) => e === s);
		return i ? {
			is: "shown",
			option: i.id
		} : r.includes(s) ? { is: "left_out" } : { is: t.includes(s) ? "unsure" : "settled" };
	}
	return f && u.has(a?.id ?? "") ? { is: "taken" } : d ? d.isShown && !x7(n, d) ? {
		is: "shown",
		...i === "left_or_used" && { isUsed: d.parts?.find(({ sensor: e }) => e === s)?.isUsed === !0 }
	} : { is: "left_out" } : { is: l.has(s) ? "unsure" : "settled" };
}
var w7 = (e, t) => (n) => e.reduce(t, n);
function T7(e, { is: t, isUsed: n, option: r }) {
	let { type: i, question: a, ids: o, leads: s, leave: c, options: l = [] } = e, u = t === "taken" || t === "settled", d = (e) => (t) => s.reduce((t, n) => function(e, t, n) {
		let r = d7(p7(e, t), "show", t, !0);
		return n ? d7(r, "used", t, n === "used") : r;
	}(t, n, e), w7(o, p7)(t)), f = w7(c, f7);
	if (i === "socket") {
		let e = t === "switch", n = ["add_switch", "remove_switch"], [r, i] = e ? n.reverse() : n;
		return [{
			label: r,
			other: i,
			isDisabled: u,
			change: (t) => g7(t, o[0], !e)
		}];
	}
	if (i === "person") {
		let e = o[0], n = t === "shown";
		return [
			{
				label: "found_presence_automatic",
				isPressed: n && r === void 0,
				isDisabled: !n,
				setting: "presence",
				change: (t) => m7(t, e)
			},
			...l.map((t) => ({
				label: "found_source",
				text: t.name,
				isPressed: n && r === t.id,
				isDisabled: !n,
				setting: "presence",
				change: (n) => m7(n, e, t.id)
			})),
			n ? {
				label: "leave_out",
				other: "show",
				change: f
			} : {
				label: "show",
				other: "leave_out",
				isDisabled: u,
				change: w7(o, p7)
			}
		];
	}
	if (i === "presence") {
		let e = o[0];
		return [...l.map((n) => ({
			label: "found_person",
			text: n.name,
			isPressed: t === "shown" && r === n.id,
			isDisabled: u,
			change: (t) => h7(t, e, n.id)
		})), {
			label: "leave_out",
			isPressed: t === "left_out",
			isDisabled: u,
			change: (t) => h7(t, e)
		}];
	}
	if (i === "device") return t === "shown" ? [{
		label: "leave_out",
		other: "show",
		change: f
	}] : [{
		label: "show",
		other: "leave_out",
		isDisabled: u,
		change: d()
	}];
	let p = t === "shown";
	return [...a === "left_or_used" ? [{
		label: "level_left",
		isPressed: p && !n,
		change: d("left")
	}, {
		label: "level_used",
		isPressed: p && n === !0,
		change: d("used")
	}] : [{
		label: "show",
		isPressed: p,
		change: d()
	}], {
		label: "leave_out",
		isPressed: t === "left_out",
		change: f
	}].map((e) => ({
		...e,
		...u && { isDisabled: u }
	}));
}
function E7(e, t, n, { is: r, isUsed: i, option: a }, o) {
	switch (r) {
		case "shown":
			if (n.type === "presence") {
				let t = n.options?.find(({ id: e }) => e === a)?.name;
				return w(e, "found_presence_for").replace("{name}", t ?? "");
			}
			return o.is === "shown" ? w(e, i ? "found_read_used" : "found_read_left") : e9(e, t, n);
		case "left_out": return w(e, "found_now_left_out");
		case "taken": return w(e, "found_with_device");
		case "switch": return w(e, "found_has_switch");
		case "no_switch": return w(e, "found_no_switch");
		case "unsure": return w(e, "found_unsure");
		case "settled": return w(e, "found_settled");
	}
}
function e9(e, t, { type: n, leads: [r = ""] }) {
	let i = v7(t).rated.get(r), a = n === "person" ? "people" : i && b7(t, sp(i.ability), i.thing);
	return a ? `${w(e, "found_now_in")}: ${w(e, S7(a))}` : w(e, "found_now_without_tile");
}
function t9({ items: { household: e } }, { topicPages: t, hasRobots: n, machines: r }) {
	let i = e.filter(({ ability: e }) => e === "wears" || e === "care"), a = new Set(t.has("household") ? i.map(({ thing: e }) => e) : []);
	return e.filter(({ ability: e, program: t, thing: i }) => a.has(i) || n && e === "cleans" || t !== void 0 && r.has(t.state));
}
Y(), m4(), dh(), E();
var n9 = {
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
}, r9 = {
	left_out: "found_by_user",
	too_many: "found_too_many",
	only_counts: "found_only_counts",
	device_schedule: "found_schedule",
	mirror: "found_mirror",
	service: "found_service",
	default_list: "found_default_list",
	today_gone: "found_today_gone"
}, i9 = {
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
}, a9 = Object.fromEntries(Object.entries(n9).map(([e, { things: t }]) => [e, t])), o9 = "found_parts", s9 = "mdi:power-socket-eu", c9 = (e = "") => e.startsWith("lawn_mower."), l9 = (e, t) => c9(t) ? "mdi:robot-mower-outline" : n9[e].icon, u9 = (e, { ability: t, entities: n }) => w(e, c9(n[0]) ? "found_mows" : n9[t].text), d9 = (e, t) => w(e, r9[t]).replaceAll("{count}", "20");
pm(), E(), dv();
var f9 = {
	unknown: "found_source_unknown",
	stale: "found_source_stale",
	jumpy: "found_source_jumpy",
	no_history: "found_source_no_history"
}, p9 = (e) => e.filter(Boolean).join(" · "), m9 = (e, t) => K(e.states[t], t), h9 = (e, t, n) => n === t.id ? w(e, "found_person_itself") : m9(e, n);
function g9(e, { presence: t, layout: n }, r, i) {
	let a = w(e, "found_person"), o = t.persons.find((e) => e.id === i);
	if (!o || !n.people.includes(i)) return p9([a, w(e, "found_by_user")]);
	let s = ev(e, o, t, r, /* @__PURE__ */ new Date());
	return s.is === "checking" ? p9([a, w(e, "found_checking")]) : p9([
		a,
		s.source ? p9([`${w(e, "found_source")}: ${h9(e, o, s.source.id)}`, ...y9(e, o, s.source, _9(o, s))]) : p9([w(e, s.isDisputed ? "found_disputed" : "not_sure"), o.chosen && w(e, "found_chosen")]),
		...s.read.map((t) => {
			let n = b9(e, s, t);
			return n && `${h9(e, o, t.id)}: ${n}`;
		})
	]);
}
var _9 = ({ trackers: e }, { read: t }) => t.filter(({ id: t, problem: n }) => !n && e.includes(t)).length > 1;
function v9(e, t, n, { combined: r }, i) {
	let a = (e) => e.reduce((e, t) => t.length > e.length ? t : e, ""), o = n.flatMap(({ id: n }) => {
		let a = `${w(e, "found_source")}: ${h9(e, t, n)}`, o = {
			id: n,
			isUsed: r.has(n) || (i(n)?.automations ?? 0) > 0,
			changes: i(n)?.changes
		}, s = {
			...t,
			chosen: void 0
		};
		return [p9([a, w(e, "found_chosen")]), ...[!0, !1].map((t) => p9([a, ...y9(e, s, o, t)]))];
	}), s = n.map(({ id: n }) => {
		let { changes: r, days: o } = i(n) ?? {}, s = [.../* @__PURE__ */ new Set([
			"unknown",
			...w0(e, n) ? ["stale"] : [],
			...i(n) ? [E0({
				changes: r,
				days: o
			})] : []
		])].map((t) => b9(e, { isDisputed: !0 }, {
			problem: t,
			isHome: !1,
			changes: r
		}));
		return `${h9(e, t, n)}: ${a(s.map((e) => e ?? ""))}`;
	});
	return p9([
		w(e, "found_person"),
		a([
			...o,
			w(e, "found_disputed"),
			p9([w(e, "not_sure"), w(e, "found_chosen")])
		]),
		...s
	]);
}
function y9(e, t, { id: n, isUsed: r, changes: i = 0 }, a) {
	if (t.chosen !== void 0) return [w(e, "found_chosen")];
	let o = t.helpers.find((e) => e.id === n), s = [o && w(e, o.members.length > 0 ? "found_combines" : "found_helper"), r && w(e, "found_used")].filter((e) => typeof e == "string");
	return s.length > 0 ? s : [a ? w(e, "found_agreed") : w(e, "found_steady").replace("{count}", String(i))];
}
function b9(e, { isDisputed: t }, { problem: n, isHome: r, changes: i }) {
	return n ? w(e, f9[n]).replace("{count}", String(i)) : t ? w(e, r ? "at_home" : "away") : void 0;
}
B(), Y(), em(), dh(), E(), ry(), fy();
var x9 = (e) => [...new Set(e)], S9 = (e) => e.filter(Boolean).join(" · ");
function C9({ index: e }, t) {
	let { parts: n, thing: r } = t;
	if (!n || e.leftWhole.has(r.id)) return [t];
	let i = n.filter(({ isAnswered: e }) => !e), a = (e) => ({
		...t,
		parts: e,
		entities: e.map(({ sensor: e }) => e)
	});
	return [...n.filter(({ isAnswered: e }) => e).map((e) => a([e])), ...i.length > 0 ? [a(i)] : []];
}
var w9 = ({ ability: e }) => T9({ ability: e }) || e === "wears", T9 = ({ ability: e }) => e === "program" || e === "cleans", E9 = ({ parts: e, reasons: t }) => t.includes("left_out") && (e ?? []).some(({ isAnswered: e }) => !e);
function eS({ index: e, discovery: t }, { ability: n, parts: r, program: i, thing: a }) {
	if (n === "program") return i || t.rated.some((e) => e.thing === a && E9(e)) ? void 0 : "is_program";
	if (!(n !== "wears" || e.leftWhole.has(a.id))) return !r || r[0]?.isAnswered ? "left_or_used" : void 0;
}
var tS = ({ hass: e, config: t }, n, r) => {
	let i = n.facts.find((e) => e.id === r);
	return bv(e, t, i?.areaId ?? n.areaId);
}, nS = (e, t, n) => ({
	type: "question",
	question: n,
	thing: e,
	ids: [t],
	leads: [t],
	leave: [t]
});
function rS(e, t, n) {
	let { hass: r } = e, { thing: i, ability: a, isShown: o, parts: s } = t, c = t.entities[0], l = s?.[0]?.isUsed ? "found_read_used" : "found_read_left", u = w(r, o ? "found_part" : "found_by_user");
	return {
		key: `asked ${c}`,
		group: o ? "shown" : "left_out",
		topic: sp(a),
		name: K(r.states[c], c),
		text: o ? S9([
			u,
			w(r, l),
			tS(e, i, c)
		]) : u,
		icon: l9(a),
		kind: `${n} ${o}`,
		things: n === "left_or_used" ? o9 : a9[a],
		shared: u,
		subject: nS(i, c, n)
	};
}
var iS = ({ layout: e }, { ability: t }) => e.isTodayGone === !0 && sp(t) === "today";
function aS({ discovery: e }, t) {
	return iS(e, t) ? "today_gone" : t.isShown ? x7(e, t) ? "default_list" : void 0 : [
		"left_out",
		"too_many",
		"only_counts",
		"device_schedule",
		"mirror",
		"service"
	].find((e) => t.reasons.includes(e));
}
function oS({ ability: e, asked: t, entities: n, parts: r, points: i, program: a }) {
	if (t) return a ? [a.state] : n;
	let o = (r ?? []).filter(({ isAnswered: e }) => e);
	return o.length > 0 ? o.map(({ sensor: e }) => e) : e !== "danger" && i < 2 ? n.slice(0, 1) : [];
}
var sS = ({ rated: e }, { asked: t, program: n, thing: r }) => t && n ? e.filter((e) => e.thing === r && e.isShown && e.ability === "wears") : [], cS = 4;
function lS(e, t) {
	let n = u9(e, t);
	if (!t.parts) return n;
	let r = oy(e, t.parts).map(({ sensor: t }) => su(e, t)), i = r.length - cS, a = i > 0 ? ` ${w(e, "and_more").replace("{count}", String(i))}` : "";
	return `${n}: ${r.slice(0, cS).join(", ")}${a}`;
}
function uS({ hass: e, discovery: t, index: n }) {
	return t.doubts.filter(({ thing: e, question: t }) => t !== "left_or_used" || !n.leftWhole.has(e.id)).map(({ thing: t, entity: n, question: r }) => {
		let i = gh[r], a = w(e, i9[r].text);
		return {
			key: `asked ${n}`,
			group: "unsure",
			topic: sp(i),
			name: K(e.states[n], n),
			text: a,
			icon: l9(i),
			kind: r,
			things: i9[r].things,
			shared: a,
			subject: nS(t, n, r)
		};
	});
}
function dS({ hass: e, config: t, discovery: n }, r) {
	let i = !n.sockets.has(r), a = w(e, i ? "found_has_switch" : "found_no_switch"), o = e.entities[r], s = o?.area_id ?? e.devices[o?.device_id ?? ""]?.area_id ?? void 0;
	return {
		key: `socket ${r}`,
		group: "sockets",
		name: K(e.states[r], r),
		text: S9([a, bv(e, t, s)]),
		icon: s9,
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
var fS = ({ rated: e, doubts: t }, n) => e.some(({ ability: e }) => sp(e) === n) || t.some(({ question: e }) => sp(gh[e]) === n);
function pS({ hass: e, config: t, discovery: n, index: r, chosen: i }) {
	let a = z(t.hide), o = w(e, "found_no_topic");
	return [...i].filter((t) => e.states[t] && !a.has(t) && !r.rated.has(t) && !r.doubts.has(t) && !n.people.includes(t) && !n.presence.asked.includes(t)).map((t) => ({
		key: `none ${t}`,
		group: "left_out",
		name: K(e.states[t], t),
		text: o,
		icon: "mdi:help-circle-outline",
		kind: "none",
		things: "entities",
		shared: o
	}));
}
var mS = ({ layout: e }, t) => e.tiles.length === 0 && t.some(({ group: e, topic: t }) => e === "shown" && (t === "household" || t === "security"));
function hS(e, { rest: t }, n = e.localize) {
	if (t.length === 0) return;
	let r = (t, n) => w(e, t).replace("{count}", String(n)), i = t.filter(({ platform: e }) => e !== ""), a = (e) => e.reduce((e, { count: t }) => e + t, 0), o = a(t) - a(i), s = i.length > 0 ? a(i) : o, c = [`${s} ${w(e, s === 1 ? "further_value" : "further_values")}`];
	return i.length > 0 && c.push(r(i.length === 1 ? "of_integration" : "of_integrations", i.length)), i.length > 0 && o > 0 && c.push(r("and_without_integration", o)), {
		title: c.join(" "),
		sources: t.map(({ platform: t, count: r }) => ({
			name: t ? n?.(`component.${t}.title`) || t : w(e, "without_integration"),
			count: r
		}))
	};
}
// src/popup/controls/ask-controller.ts
E(), x();
var gS = 5e3, _S = l`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`, vS = l`
  ${_S}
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
`, yS = class {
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
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stop(), gS), this.host.requestUpdate();
	}
};
n3(), a_(), T_(), r6();
var bS = class {
	constructor() {
		this.path = window.location.pathname, this.opened = /* @__PURE__ */ new Set(), this.made = [], this.errors = /* @__PURE__ */ new Map(), this.isFile = !1, this.isBlock = !1, this.urlPath = Sg(), this.listeners = /* @__PURE__ */ new Set();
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
		return this.isBlock ? E3({ [e_]: t }) : E3({ topics: t.topics ?? {} }, "  ");
	}
	async choose(e, t, n, r) {
		let i = {
			key: t,
			setting: r,
			change: n,
			isSaved: !1
		};
		if (this.made = [...this.made, i], this.errors.delete(t), this.changed(), this.isFile) this.replaceEarlier(i);
		else {
			try {
				await S4(e, this.urlPath, n), i.isSaved = !0;
				let t = g_(e, this.urlPath);
				typeof t == "object" && t.source !== "strategy" && (this.settled = void 0), this.replaceEarlier(i);
			} catch (e) {
				if (e instanceof w4 && e.reason === "yaml") this.isFile = !0, this.isBlock = e.block !== void 0;
				else {
					let r = !this.made.some((e) => this.isAfter(e, i));
					this.drop(i);
					let a = e instanceof Error ? e.message : String(e);
					r && this.errors.set(t, {
						message: a,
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
}, xS, SS = () => xS?.path === window.location.pathname;
x(), Ss(), E(), $();
var CS = l`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`, wS = (e, t = !1) => t ? v`<h3>${e}</h3>` : v`<h2>${e}</h2>`, TS = class extends Q {
	static {
		this.styles = [
			Z,
			CS,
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
		return l5("heading");
	}
	setConfig(e) {
		cs(e, "heading"), ls(e, {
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
var ES = l`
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
`, eC = (e) => v`<span class="label pieces">
    ${e.map(({ name: e, amount: t }, n) => v`${n === 0 ? y : v`<span class="dot">·</span>`}
          <span class="what">${e}</span>
          ${t === void 0 ? y : v`<span class="amount">${t}</span>`}`)}
  </span>`, tC = (e, t, n) => v`<ul class="surface" role="list" lang=${C(e)}>
    ${S(t, ({ entity: e }) => e, ({ entity: e, name: t, text: r, pieces: i, icon: a, level: o, isWarning: s, isOpen: c }) => v`<li>
          <button
            class="line ${c ? "open" : ""} ${s ? "warning" : ""}"
            @click=${() => n(e)}
          >
            <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
            <span>
              <span class="name">${t}</span>
              ${i ? eC(i) : v`<span class="label">${r}</span>`}
            </span>
            ${o === void 0 ? y : v`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
                  </span>`}
          </button>
        </li>`)}
  </ul>`, nC = class {
	constructor() {
		this.shown = [];
	}
	update(e, t) {
		let n = new Map(e.map((e) => [e.entity, e])), r = this.shown.map((e) => n.get(e.entity) ?? t(e)), i = new Set(r.map(({ entity: e }) => e));
		return this.shown = [...r, ...e.filter(({ entity: e }) => !i.has(e))], this.shown;
	}
};
x(), o0(), Y(), eg(), E(), O(), I(), dv(), $(), ob();
var rC = 6, iC = "rest", aC = class extends Q {
	static {
		this.styles = [
			Z,
			CS,
			ES,
			vS,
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
      .choices button:disabled:not(.waiting) {
        opacity: 0.4;
        cursor: default;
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
      [aria-expanded="true"] > .arrow {
        transform: rotate(180deg);
      }
      .source {
        display: flex;
        justify-content: space-between;
        gap: 14px;
        padding: 12px 16px;
        font-size: 14px;
        overflow-wrap: anywhere;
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
		super(), this.presence = new ab(this, (e) => {
			let { config: t } = this;
			return t ? lv(this.discoveryNow(e).presence.persons) : [];
		}), new Eh(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.session = (xS && SS() || (xS = new bS()), xS), this.stopSession = this.session.onChange(() => this.requestUpdate()), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopSession?.(), SS() || (xS = void 0);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		return uv(this.discoveryNow(e).presence.persons);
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
			discovery: fh(e, t, { ...n })
		}), this.corrected.discovery;
	}
	render() {
		var e;
		let { hass: t, session: n } = this;
		if (!t || !n) return y;
		let r = this.isAutomatic ? "unknown" : this.answer, i = typeof r == "object" ? r : void 0, a = i?.canSavePopups === !1, o = n.configOf(this.dashboard), s = this.discoveryWith(t, o), c = i?.byHand ? function(e, t) {
			let { layout: n, items: r } = e, { topicTiles: i, topicPages: a, hasToday: o } = t, s = [...i].filter(d4).flatMap((t) => ph(e, t) ?? []), c = {
				security: a.has("security") ? r.security : [],
				household: t9(e, t)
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
		}, f = n.frozen ?? this.viewOf(d), p = i?.byHand !== void 0, m = a ? "found_note_fixed" : (e = {
			isAdmin: l,
			isByHand: p,
			canChoose: u
		}).isAdmin ? e.canChoose ? e.isByHand ? "found_note_by_hand" : "found_note" : "found_note_editing" : e.isByHand ? "found_note_read_by_hand" : "found_note_read";
		return v`<div
        class="page"
        lang=${C(t)}
        style="${E1(P(this.dashboard), F(t))} --space-below: ${this.hasBar(t, i) ? 84 : 14}px"
      >
        <p>${w(t, f.lines.length > 0 ? m : "found_nothing")}</p>
        ${f.isAlone && !p ? v`<p>${w(t, "found_alone")}</p>` : y}
        ${f.lines.length > 0 ? this.groups(d, f, i?.byHand) : y}
        ${this.rest(d)} ${this.problem(t, n)}
      </div>
      <span class="said" role="status">${this.saidText(d, f)}</span>`;
	}
	hasBar(e, t) {
		let { dashboard: n } = this;
		return u7(e, n, t?.bars ? t.bars.get(D.found) ?? [] : o7(e, n, this.discovery(e).layout), (e) => this.hasPage(e)).length > 0;
	}
	viewOf({ hass: e, config: t, discovery: n }) {
		let r = function(e, t, n, r) {
			let i = {
				hass: e,
				config: t,
				discovery: n,
				index: v7(n),
				chosen: z(t.topics?.show)
			}, a = new Set(t.topics?.hide), { tiles: o } = n.layout, s = o[0]?.topic === "household" ? [
				"today",
				"household",
				"security"
			] : [
				"today",
				"security",
				"household"
			], c = [
				"today",
				...o.map(({ topic: e }) => e),
				"people"
			], l = [
				...function(e) {
					let { discovery: t, index: n } = e, r = /* @__PURE__ */ new Map(), i = [];
					for (let a of t.rated.flatMap((t) => C9(e, t))) {
						let t = eS(e, a);
						if (t) {
							i.push(rS(e, a, t));
							continue;
						}
						let { ability: o, thing: s, entities: c, isShown: l } = a, u = sp(o), d = u === "today" ? c[0] : "", f = !l && n.leftWhole.has(s.id) && w9(a), p = [
							u,
							s.id,
							d,
							l,
							f || aS(e, a)
						].join(" ");
						r.set(p, [...r.get(p) ?? [], a]);
					}
					return [...i, ...[...r.values()].map((t) => function(e, t) {
						let { hass: n, discovery: r, chosen: i } = e, [a, ...o] = [...t].sort((e, t) => Number(T9(t)) - Number(T9(e))), { thing: s, ability: c } = a, l = sp(c), u = sS(r, a), d = a.program?.state ?? a.entities[0], f = a.isShown && !x7(r, a), p = iS(r, a), m = aS(e, a), h = y7(a), g = h && !a.isShown ? t.filter(({ parts: e }) => !e) : t, _ = x9([...g, ...u].flatMap(({ entities: e }) => e)), ee = h && !f ? [a] : [a, ...o], te = x9(ee.map((e) => u9(n, e))), ne = _.some((e) => i.has(e)), re = f ? ne && w(n, "found_chosen") : m && d9(n, m), ie = f && c === "events" && !ne && w(n, "found_counting"), ae = _.length === 1 || !d.startsWith("binary_sensor."), oe = l === "household" || !ae ? ou(n, d) : K(n.states[d], d);
						return {
							key: `${l} ${f} ${d}`,
							group: f ? "shown" : "left_out",
							topic: l,
							name: oe,
							text: S9([
								...x9(ee.map((e) => lS(n, e))),
								f && tS(e, s, d),
								ie,
								re
							]),
							icon: l9(c, d),
							kind: [
								l,
								f,
								...t.map((e) => e.ability),
								m,
								ie
							].join(" "),
							things: a9[c],
							shared: S9([
								...te,
								ie,
								!f && re
							]),
							subject: p ? void 0 : {
								type: "device",
								thing: s,
								ids: _,
								leads: x9([d, ...[...g, ...u].flatMap(oS)]),
								leave: h ? x9([d, ...[...o.filter(({ ability: e }) => e !== "wears"), ...u].flatMap(({ entities: e }) => e)]) : _
							}
						};
					}(e, t))];
				}(i).filter(({ topic: e }) => !a.has(e)),
				...function(e, t, n) {
					let { presence: r, layout: i } = t, a = w(e, "found_person"), o = r.persons.map((o) => {
						let { id: s } = o, c = i.people.includes(s), l = function(e, t) {
							let n = [.../* @__PURE__ */ new Set([...fm(t), ...t.chosen ? [t.chosen] : []])].map((n) => ({
								id: n,
								name: h9(e, t, n)
							}));
							return n.map(({ id: e, name: t }) => ({
								id: e,
								name: ((e) => n.filter((t) => t.name === e).length > 1)(t) ? `${t} (${e})` : t
							}));
						}(e, o);
						return {
							key: `person ${s}`,
							group: c ? "shown" : "left_out",
							place: c ? "people" : void 0,
							name: m9(e, s),
							text: g9(e, t, n, s),
							longest: c ? v9(e, o, l, r, n) : void 0,
							icon: l9("person"),
							kind: `person ${c}`,
							things: a9.person,
							shared: c ? a : p9([a, w(e, "found_by_user")]),
							subject: {
								type: "person",
								ids: [s],
								leads: [s],
								leave: [s],
								options: l
							}
						};
					}), s = r.persons.filter(({ id: e }) => i.people.includes(e)).map(({ id: t }) => ({
						id: t,
						name: m9(e, t)
					}));
					if (s.length === 0) return o;
					let c = [...r.asked, ...r.dismissed].map((t) => {
						let n = r.asked.includes(t), i = w(e, n ? "found_presence_asked" : "found_by_user");
						return {
							key: `presence ${t}`,
							group: n ? "unsure" : "left_out",
							name: m9(e, t),
							text: i,
							icon: l9("person"),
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
				...uS(i).filter(({ topic: e }) => !a.has(e)),
				...[...n.sockets, ...n.switchable].map((e) => dS(i, e)),
				...s.filter((e) => a.has(e) && fS(n, e)).map((t) => function(e, t) {
					let n = w(e, "found_topic_hidden");
					return {
						key: `hidden ${t}`,
						group: "left_out",
						name: w(e, S7(t)),
						text: n,
						icon: "mdi:eye-off-outline",
						kind: `hidden ${t}`,
						things: "devices",
						shared: n
					};
				}(e, t)),
				...pS(i)
			], u = [
				"shown",
				"unsure",
				"sockets",
				"left_out"
			], d = ({ group: e, topic: t, place: n }) => u.indexOf(e) * 100 + (e === "shown" ? c.indexOf(n) * 10 + s.indexOf(t) : 0);
			return l.map((e) => e.group === "shown" && !e.place ? {
				...e,
				place: b7(n, e.topic, e.subject?.thing)
			} : e).sort((e, t) => d(e) - d(t)).map((r) => r.subject ? {
				...r,
				before: C7(e, t, n, r.subject)
			} : r);
		}(e, t, n, this.presence.checks);
		return {
			lines: r,
			isAlone: mS(n, r)
		};
	}
	groups(e, t, n) {
		let { hass: r } = e, i = (e) => t.lines.filter((t) => t.group === e), [a, o, s, c] = [
			i("shown"),
			i("unsure"),
			i("sockets"),
			i("left_out")
		], l = (n) => this.list(e, t, n), u = (e, t, n) => n.length === 0 ? y : v`<div class="group">
            ${wS(w(r, e))}
            <p>${w(r, t)}</p>
            ${l(n)}
          </div>`, d = [...new Set(a.map(({ place: e }) => e))], f = (e) => {
			if (e) return wS(w(r, S7(e)), !0);
			if (!n) return y;
			let t = a.every(({ place: e, topic: t }) => e || t === "today" || t && n.headerTopics.has(t));
			return v`<p>
        ${w(r, "found_no_tile")}
        ${t ? w(r, n.hasHints ? "found_header_and_hints_speak" : "found_header_speaks") : y}
      </p>`;
		}, p = this.session.opened.has("left_out");
		return v`<div class="group">
        ${wS(w(r, "found_shown"))}
        ${d.length === 0 ? v`<div class="surface empty">${w(r, "found_none")}</div>` : d.map((e) => v`${f(e)} ${l(a.filter((t) => t.place === e))}`)}
      </div>
      ${u("found_unsure", "found_unsure_note", o)}
      ${u("found_sockets", "found_sockets_note", s)}
      ${c.length === 0 ? y : v`<div class="group">
              <h2>
                <button aria-expanded=${p} @click=${() => this.toggle("left_out")}>
                  <span>${w(r, "found_left_out")} · ${c.length}</span>
                  <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
                </button>
              </h2>
              ${p ? l(c) : y}
            </div>`}`;
	}
	list(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let e of n) r.set(e.kind, [...r.get(e.kind) ?? [], e]);
		let i = [...r.values()].flatMap((e) => e.length < rC ? e.map((e) => [e]) : [e]);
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
      class="bundle ${e === iC ? iC : ""}"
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
		return r.subject && C7(e, t, n, r.subject);
	}
	changeOf(e, t) {
		let { hass: n, discovery: r } = e;
		if (this.session.hasProblem(t.key)) return w(n, "found_not_saved");
		let i = this.stateOf(e, t), { subject: a, before: o } = t;
		if (a && i && o) {
			if (a.type === "person" && i.is === "shown" && o.is === "shown") {
				let e = g9(n, r, this.presence.checks, a.leads[0]);
				return e === t.text ? void 0 : e;
			}
			if (i.is !== o.is || i.isUsed !== o.isUsed || i.option !== o.option) return E7(n, r, a, i, o);
		}
	}
	item(e, t, n) {
		let { canChoose: r } = e, { key: i, name: a, text: o, longest: s, icon: c, subject: l, group: u } = n, d = this.changeOf(e, n), f = this.stateOf(e, n), p = v`<span class="name">${a}</span>
      <span class="texts">
        <span class="label" aria-hidden=${d === void 0 ? y : "true"}>${o}</span>
        ${d === void 0 ? y : v`<span class="label">${d}</span>`}
        ${s === void 0 ? y : v`<span class="label space" aria-hidden="true">${s}</span>`}
      </span>`;
		return v`<li
      class="item ${this.session.hasProblem(i) ? "warning" : ""} ${s === void 0 ? "" : "person"}"
    >
      <span class="icon"><ha-icon .icon=${c}></ha-icon></span>
      ${u === "unsure" ? v`<button class="words" @click=${() => this.popup({ entityId: l.leads[0] })}>
              ${p}
            </button>` : v`<span class="words">${p}</span>`}
      ${r && l && f ? v`<span class="choices">
              ${T7(l, f).map((r, i) => this.button(e, t, n, r, i))}
            </span>` : y}
    </li>`;
	}
	button({ hass: e, isWaiting: t }, n, r, { label: i, text: a = w(e, i), other: o, isPressed: s, isDisabled: c = !1, setting: l, change: u }, d) {
		let f = `${r.key} ${d}`;
		return v`<button
      class=${t && !c ? "asks waiting" : "asks"}
      data-id=${f}
      data-other=${o ? w(e, o) : ""}
      aria-label="${a}: ${r.name}"
      aria-pressed=${s ?? y}
      ?disabled=${c || t}
      @click=${() => {
			if (s) return;
			let e = this.session;
			e.frozen ??= n, e.pressed = f, this.said = {
				key: r.key,
				name: r.name
			}, e.choose(this.hass, r.key, u, l);
		}}
    >
      <span>${a}</span>
    </button>`;
	}
	saidText(e, { lines: t }) {
		let n = t.find(({ key: e }) => e === this.said?.key);
		return n ? `${n.name}: ${this.changeOf(e, n) ?? n.text}` : "";
	}
	rest({ hass: e, discovery: t }) {
		let n = hS(e, t, this.session.localize);
		return n ? v`<ul class="surface" role="list">
      <li>${this.opener(iC, "mdi:counter", n.title, w(e, "found_rest_note"))}</li>
      ${this.session.opened.has(iC) ? n.sources.map(({ name: e, count: t }) => v`<li class="source"><span>${e}</span> <span>${t}</span></li>`) : y}
    </ul>` : y;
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
		t.delete(e) || t.add(e), e === iC && this.loadNames(), this.requestUpdate();
	}
	async loadNames() {
		let e = this.session;
		if (!e.localize) try {
			let t = await this.hass?.loadBackendTranslation?.("title");
			t && e.setLocalize(t);
		} catch {}
	}
};
x(), E(), O(), $();
var oC = class extends Q {
	static {
		this.styles = [Z, l`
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
		let { hass: e } = this;
		return !e || !this.hasPage(D.found) ? y : v`<button @click=${() => _r(this, D.found)}>
      ${w(e, "found")}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
	}
};
x(), o0(), eg(), xg(), E(), I(), r4(), $();
var sC = "(max-width: 870px)", cC = 3, lC = 5, uC = class extends Q {
	static {
		this.properties = { isOpen: { state: !0 } };
	}
	static {
		this.styles = [
			Z,
			CS,
			ES,
			l`
      :host {
        /* Below the bar of Home Assistant when the chip leads here. */
        scroll-margin-top: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px) + 8px);
      }
      :host([hidden]) {
        display: none;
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
		super(), this.connectedWhileHidden = !0, this.narrow = window.matchMedia(sC), this.onWidth = () => this.requestUpdate(), this.isOpen = !1, new Eh(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return l5("hints");
	}
	connectedCallback() {
		super.connectedCallback(), this.stopOffering = (
		// src/core/hints-place.ts
		function(e) {
			return _g.add(e), vg.forEach((e) => e()), () => {
				_g.delete(e), vg.forEach((e) => e());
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
		return T2(e, this.home(e), this.discovery(e));
	}
	hints(e) {
		return C2({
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
		if (!t) return;
		let n = !this.preview && this.hints(t).length === 0;
		n !== this.hidden && (this.hidden = n, this.dispatchEvent(new CustomEvent("card-visibility-changed", {
			detail: { value: !n },
			bubbles: !0,
			composed: !0
		})));
	}
	render() {
		let { hass: e } = this;
		if (!e || this.hidden) return y;
		let t = this.hints(e), { length: n } = t, r = this.narrow.matches ? cC : lC, i = this.isOpen ? t : t.slice(0, r);
		return v`<div class="page" style=${E1(P(this.dashboard), F(e))}>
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
        ${r ? eC(r) : v`<span class="label">${n}</span>`}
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
x(), o0(), eg(), E(), I(), l2(), f2(), $();
var dC = "mdi:check", fC = (e, t) => ({
	...e,
	text: t,
	pieces: void 0,
	icon: dC,
	level: void 0,
	isWarning: !1
}), pC = class extends Q {
	static {
		this.styles = [
			Z,
			CS,
			ES
		];
	}
	constructor() {
		super(), this.needs = new nC(), this.silent = new nC(), this.fine = new nC(), new Eh(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.needs = new nC(), this.silent = new nC(), this.fine = new nC(), this.requestUpdate();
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
		return u2(e, this.items(e));
	}
	render() {
		let { hass: e } = this, t = e && this.items(e);
		if (!t || t.length === 0) return y;
		let { needs: n, silent: r, fine: i } = this.lines(e, t), a = (e) => wS(e, this.config?.below_heading), o = (t, n) => n.length === 0 ? y : v`${a(t)} ${tC(e, n, (e) => this.popup({ entityId: e }))}`, s = T(w(e, "needs_you")), c = n.length + r.length === 0;
		return v`<div class="page" style=${E1(P(this.dashboard), F(e))}>
      ${c ? v`${a(s)}
              <div class="surface empty">${w(e, "all_done")}</div>` : o(s, n)}
      ${o(T(w(e, "not_reachable")), r)} ${o(w(e, "all_good"), i)}
    </div>`;
	}
	lines(e, t) {
		let n = my(e, this.dashboard, t, /* @__PURE__ */ new Date()), r = new Set(t.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), i = /* @__PURE__ */ new Set(), a = (e, t, n) => {
			let a = ({ entity: e }) => r.has(e) && !i.has(e), o = e.update(t.filter(a), n).filter(a);
			for (let { entity: e } of o) i.add(e);
			return o;
		}, o = new Map(n.silent.map((e) => [e.entity, e]));
		return {
			needs: a(this.needs, n.needs, (t) => o.get(t.entity) ?? fC(t, w(e, "done"))),
			silent: a(this.silent, n.silent, (t) => fC(t, w(e, "reachable_again"))),
			fine: a(this.fine, n.fine, (e) => ({
				...e,
				text: "–",
				pieces: void 0,
				level: void 0
			}))
		};
	}
};
x(), B(), Y(), eg(), E(), O(), S0(), m4(), f2(), $();
var mC = 5, hC = class extends Q {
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
		super(), this.restore = [], this.isNew = !0, new Eh(this);
	}
	connectedCallback() {
		super.connectedCallback();
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => Eo(t, n) === e);
		this.restore = [g0(this, t?.background === void 0)], t && this.restore.push(b0(this)), this.isNew = !0, this.requestUpdate();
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
		this.releaseSpace ??= x0(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"), this.isNew && function(e) {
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
		return u7(e, this.dashboard, t, (e) => this.hasPage(e));
	}
	tile(e, { path: t }) {
		let n = a7(t);
		return n && ph(this.discovery(e), n);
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
			return n ? [...u2(e, n.household), ...u2(e, n.security)] : [];
		});
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return y;
		let n = this.pages(e);
		if (n.length === 0) return y;
		let r = n.length > mC ? "scrolls" : n.length === mC ? "full" : "";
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
			let { openings: i, detectors: a, alarms: o } = fv(e, t, n.security), { needs: s } = my(e, t, n.household, r), c = [...a, ...o].filter(({ isWrong: e }) => e), l = i.filter(({ isWrong: e }) => e), u = o.filter(({ isPending: e }) => e);
			return {
				count: c.length + l.length + u.length + s.length,
				isWarning: c.length > 0
			};
		}(e, this.dashboard, n, /* @__PURE__ */ new Date());
		return r === 0 ? y : v`<span class="count ${i ? "warning" : ""}">${r}</span>`;
	}
};
x(), o0(), eg(), E(), I(), dv(), ry(), m4(), f2(), $(), ob();
var gC = class extends Q {
	static {
		this.styles = [
			Z,
			ES,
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
		super(), this.presence = new ab(this, (e) => {
			let t = this.discovery(e);
			return t.items.security.length > 0 ? lv(cv(t)) : [];
		}), new Eh(this);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		let t = this.discovery(e);
		return [...u2(e, t.items.security), ...uv(cv(t))];
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let t = this.discovery(e), { items: n } = t;
		if (n.security.length === 0) return y;
		let r = sv(e, t, this.presence.checks), { danger: i, alarm: a, groups: o, people: s } = (
		// src/core/topics/security.ts
		function(e, t, n, r) {
			let i = fv(e, t, n), { openings: a, alarms: o } = i, s = yv(o);
			return {
				danger: function(e, t) {
					let { detectors: n, alarms: r } = t, i = [...n, ...r];
					if (i.length === 0) return;
					let a = pv(e, t), o = i.filter(({ isPending: e, isUnreachable: t }) => e || t), s = new Set(i.filter(({ isUnreachable: e }) => e).map(({ thing: e }) => e)), c = [
						...a.map(ey),
						...ty(t),
						...s.size > 0 ? [`${s.size} ${w(e, "not_reachable")}`] : []
					], l = n.length > 0 ? [w(e, "no_danger")] : ny(r), u = a.length > 0 ? a.flatMap(({ entities: e }) => e) : (o.length > 0 ? o : i).map(({ entity: e }) => e);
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
					icon: Tc(e.states[s.entity]).icon,
					isWarning: s.isWrong
				},
				groups: function(e, t, n) {
					let r = /* @__PURE__ */ new Map();
					for (let { entity: i, name: a, text: o, icon: s, isWarning: c, isWrong: l, areaId: u } of n) {
						let n = r.get(u) ?? [];
						r.set(u, n), n.push({
							entity: i,
							name: au(a, bv(e, t, u)),
							text: o,
							icon: s,
							isWarning: c,
							isOpen: l
						});
					}
					return [...r].map(([n, r]) => ({
						name: bv(e, t, n) ?? w(e, "without_area"),
						lines: r
					}));
				}(e, t, a),
				people: r.map((t) => {
					let { id: n } = t.person;
					return {
						entity: n,
						name: K(e.states[n], n),
						text: tv(e, t),
						icon: Tc(e.states[n]).icon
					};
				}),
				open: a.filter(({ isWrong: e }) => e).map(({ entity: e }) => e),
				watched: a.length,
				unreachable: new Set(vv(i).map(({ thing: e }) => e)).size
			};
		})(e, this.dashboard, n.security, r), c = (t) => tC(e, t, (e) => this.popup({ entityId: e })), l = [...o, {
			name: w(e, "people"),
			lines: s
		}];
		return v`<div class="page" style=${E1(P(this.dashboard), F(e))}>
      ${i ? this.danger(e, i) : y} ${a ? c([a]) : y}
      <div class="groups">
        ${l.filter(({ lines: e }) => e.length > 0).map(({ name: e, lines: t }) => v`<section>
                ${wS(e, this.config?.below_heading)} ${c(t)}
              </section>`)}
      </div>
    </div>`;
	}
	danger(e, { text: t, isWarning: n, entities: r }) {
		let { icon: i } = u4.security, [a, ...o] = r;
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
E(), G();
var _C = 6e4, vC = 1440 * _C, yC = 7, bC = 10, xC = 3, SC = "holiday", CC = /^\d{4}-\d{2}-\d{2}$/, wC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/, TC = (e) => Object(e);
function EC(e, t) {
	let { summary: n, ...r } = TC(t), i = typeof n == "string" ? n.trim() : "", [a, o] = [r.start, r.end].map((e) => {
		let { date: t, dateTime: n } = TC(e), r = t ?? n ?? e;
		return typeof r == "string" ? r : "";
	}), s = ew(a) && ew(o);
	if (i !== "" && (s || tw(a) && tw(o))) return {
		calendar: e,
		title: i,
		start: a,
		end: o,
		isAllDay: s
	};
}
var ew = (e) => CC.test(e) && !Number.isNaN(Date.parse(e)) && pw(e, 0) === e, tw = (e) => wC.test(e) && !Number.isNaN(Date.parse(e)), nw = (e) => e.length >= xC && e.every(({ title: e, isAllDay: t }) => t && /\p{Nd}/u.test(e)) && new Set(e.map(({ title: e }) => e)).size === e.length && new Set(e.map(({ title: e }) => e.replace(/\p{Nd}+/gu, ""))).size === 1, rw = /* @__PURE__ */ new Set();
function iw(e, t, n, r = rw) {
	let i = dw(e, n), a = ({ isAllDay: e, start: t, end: r }) => e ? r <= i && t < i : Date.parse(r) <= n.getTime();
	return function(e, t) {
		let n = (t, n) => n.title.length - t.title.length || Number(aw(e, t)) - Number(aw(e, n)) || ow(t.calendar, n.calendar) || ow(t.title, n.title);
		return sw(t, ({ isAllDay: e, start: t }) => e ? t : Date.parse(t)).flatMap((t) => {
			let r = [];
			for (let i of [...t].sort(n)) {
				let t = r.find((t) => t.every((t) => lw(e, t, i)));
				t ? t.push(i) : r.push([i]);
			}
			return r.map((t) => ({
				...t.find((t) => !aw(e, t)) ?? t[0],
				title: t[0].title
			}));
		});
	}(e, sw(t, ({ calendar: e }) => e).filter((e) => r.has(e[0].calendar) || !nw(e)).flat().filter((e) => !a(e))).map((t) => ({
		event: t,
		day: fw(e, t, n),
		time: t.isAllDay ? -1e400 : Date.parse(t.start)
	})).sort((e, t) => ow(e.day, t.day) || ow(e.time, t.time)).map(({ event: e }) => e);
}
var aw = (e, { calendar: t }) => e.entities[t]?.platform === SC, ow = (e, t) => e < t ? -1 : +(e > t);
function sw(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r);
		n.set(e, [...n.get(e) ?? [], r]);
	}
	return [...n.values()];
}
var cw = (e, t) => t.startsWith(e) && !/^[\p{L}\p{M}\p{N}]/u.test(t.slice(e.length));
function lw(e, t, n) {
	return t.title === n.title || t.isAllDay && t.calendar !== n.calendar && (aw(e, t) || aw(e, n)) && (cw(t.title, n.title) || cw(n.title, t.title));
}
var uw = /* @__PURE__ */ new Map();
function dw(e, t) {
	let n = e.config?.time_zone, r = uw.get(n) ?? new Intl.DateTimeFormat("en-CA", { timeZone: n });
	return uw.set(n, r), r.format(t);
}
function fw(e, t, n) {
	let r = t.isAllDay ? t.start : dw(e, new Date(t.start)), i = dw(e, n);
	return r < i ? i : r;
}
var pw = (e, t) => new Date(Date.parse(e) + t * vC).toISOString().slice(0, 10);
function mw(e, t, n = "00:00:00") {
	let r = Date.parse(`${t}T${n}Z`), [i, a] = [-864e5, vC].map((t) => new Date(r - hw(e, new Date(r + t)))), o = (t) => t.getTime() + hw(e, t) === r;
	return !o(i) && o(a) ? a : i;
}
function hw(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeStyle: "medium",
		timeZone: e.config?.time_zone
	}).format(t);
	return Date.parse(`${dw(e, t)}T${n}Z`) - Math.floor(t.getTime() / 1e3) * 1e3;
}
function gw(e, t, n) {
	if (t.isAllDay) return w(e, "all_day");
	let r = new Date(t.start);
	return r <= n ? w(e, "now") : rl(e, r);
}
function _w(e, t, n) {
	let r = dw(e, n);
	return t === r ? w(e, "today") : t === pw(r, 1) ? w(e, "tomorrow") : function(e, t, n) {
		let r = t >= n && t < pw(n, 7) ? { weekday: "long" } : {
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
G();
var vw = 3e4, yw = class {
	constructor(e) {
		this.source = e, this.feedsOf = /* @__PURE__ */ new WeakMap();
	}
	watch(e, t, n, r) {
		let i = this.feedsOf.get(t) ?? /* @__PURE__ */ new Map();
		this.feedsOf.set(t, i);
		let a = n.map((n) => {
			let r = i.get(n) ?? new bw(this.source, e, t, n);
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
}, bw = class {
	constructor(e, t, n, r) {
		this.source = e, this.hass = t, this.connection = n, this.id = r, this.known = {
			state: "loading",
			entries: []
		}, this.listeners = /* @__PURE__ */ new Set(), this.turn = 0, this.isReturning = !1, this.onReady = () => {
			this.subscription = void 0, this.isReturning = !0, this.start();
		}, n.addEventListener?.("ready", this.onReady), this.start();
	}
	follow(e) {
		let t = Sc(this.hass.states[this.id]);
		this.hass = e, t && !Sc(e.states[this.id]) && (this.isReturning = !0, this.start());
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
		clearTimeout(this.retry), this.retry = setTimeout(() => this.start(), vw);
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
G();
var xw = 28, Sw = (e, t) => pw(dw(e, t), xw), Cw = new yw({
	message: (e, t, n) => ({
		type: "calendar/event/subscribe",
		entity_id: t,
		start: mw(e, dw(e, n)).toISOString(),
		end: mw(e, Sw(e, n)).toISOString()
	}),
	read: (e, t) => {
		let { events: n } = Object(t);
		if (Array.isArray(n)) return n.map((t) => EC(e, t)).filter((e) => e !== void 0);
	},
	renewAt: (e, t) => mw(e, pw(dw(e, t), 1))
});
function ww(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? Cw.watch(e, e.connection, r, (e) => n(Tw(e))) : (n(Tw(r.map((t) => function(e, t) {
		if (U(e, t) === void 0) return {
			state: "failed",
			entries: []
		};
		let n = /* @__PURE__ */ new Date(), r = function(e, t) {
			let { message: n, start_time: r, end_time: i, all_day: a } = e.states[t]?.attributes ?? {}, [o, s] = [r, i].map((t) => {
				let [n = "", r = ""] = String(t).split(" ");
				return a === !0 || !tw(`${n}T${r}Z`) ? n : mw(e, n, r).toISOString();
			});
			return EC(t, {
				summary: n,
				start: o,
				end: s
			});
		}(e, t);
		return {
			state: "ready",
			entries: r && fw(e, r, n) < Sw(e, n) ? [r] : []
		};
	}(e, t)))), () => void 0);
}
function Tw(e) {
	let t = (t) => e.some(({ state: e }) => e === t);
	return {
		state: t("loading") ? "loading" : t("failed") ? "failed" : "ready",
		events: e.flatMap(({ entries: e }) => e)
	};
}
E(), G();
var Ew = {
	open: "needs_action",
	done: "completed"
};
function eT(e, t) {
	let { uid: n, summary: r, status: i, due: a } = Object(t), o = typeof r == "string" ? r.trim() : "";
	if (!(o === "" || i !== Ew.open && i !== Ew.done)) return {
		list: e,
		uid: typeof n == "string" && n !== "" ? n : r,
		title: o,
		...typeof a == "string" && nT(a) && { due: a },
		isDone: i === Ew.done
	};
}
var tT = (e) => /(Z|[+-]\d{2}:\d{2})$/.test(e), nT = (e) => ew(e) || tw(tT(e) ? e : `${e}Z`), rT = new yw({
	message: (e, t) => ({
		type: "todo/item/subscribe",
		entity_id: t
	}),
	read: (e, t) => function(e, t) {
		if (!Array.isArray(t)) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			let t = eT(e, r);
			t && !n.has(t.uid) && n.set(t.uid, t);
		}
		return [...n.values()];
	}(e, Object(t).items)
});
function iT(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? rT.watch(e, e.connection, r, (e) => n(e.map(({ state: e, entries: t }, n) => ({
		list: r[n],
		state: e,
		tasks: t
	})))) : (n(r.map((e) => ({
		list: e,
		state: "failed",
		tasks: []
	}))), () => void 0);
}
async function aT(e, t, n) {
	await e.callService("todo", "update_item", {
		entity_id: t.list,
		item: t.uid,
		status: n ? Ew.done : Ew.open
	});
}
var oT = (e, t) => t.map((t) => Cc(e, t.list) === void 0 ? {
	...t,
	state: "failed",
	tasks: []
} : t);
function sT(e, { due: t }) {
	if (t === void 0) return;
	let [n = "", r] = t.split("T");
	if (r === void 0) return { day: n };
	let i = tT(t) ? new Date(t) : mw(e, n, r);
	return {
		day: dw(e, i),
		time: i
	};
}
function cT(e, t) {
	let n = t.filter(({ isDone: e }) => !e);
	return [...n.flatMap((t) => {
		let n = sT(e, t);
		return n ? [{
			task: t,
			day: n.day,
			time: n.time?.getTime() ?? -1e400
		}] : [];
	}).sort((e, t) => ow(e.day, t.day) || ow(e.time, t.time)).map(({ task: e }) => e), ...n.filter(({ due: e }) => e === void 0)];
}
function lT(e, t, n) {
	let r = sT(e, t);
	if (r) return {
		day: _w(e, r.day, n),
		...r.time && { time: rl(e, r.time) },
		isOverdue: !t.isDone && (r.time ? r.time <= n : r.day < dw(e, n))
	};
}
// src/cards/subscription.ts
G();
var uT = class {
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
		let n = t.map((t) => `${t} ${Sc(e.states[t])}`), r = [e.config?.time_zone, ...n].join();
		if (r === this.key && e.connection) return;
		this.key = r;
		let i = this.stop;
		this.stop = this.watch(e, t, (e) => {
			this.known = e, this.host.requestUpdate();
		}), i?.();
	}
};
x(), B(), eg(), E(), O(), $();
var dT = 3, fT = class extends Q {
	static {
		this.styles = [
			Z,
			CS,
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
		super(), this.events = new uT(this, ww, (e) => this.today(e)?.calendars), this.tasks = new uT(this, iT, (e) => {
			let t = this.today(e);
			return t && (t.calendars.length > 0 ? [] : t.lists);
		}), new Eh(this);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	chosen() {
		return z(this.dashboard.topics?.show);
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
		let n = ((e, t) => t.reduce((t, n) => t + (Cc(e, n) ?? 0), 0))(e, t.lists), r = /* @__PURE__ */ new Date(), i = t.calendars.length > 0 ? this.eventRows(e, r) : this.taskRows(e, r), a = typeof i == "string", o = a ? [{ title: w(e, i) }] : i, s = w(e, "today");
		return v`<div class="head">
        <h2>${s}</h2>
        ${n > 0 ? v`<span class="count">
                ${n} ${w(e, n === 1 ? "open_task" : "open_tasks")}
              </span>` : y}
      </div>
      <div class="surface">
        ${this.pageButton(D.today, y, s)}
        <ul role="list" lang=${C(e)}>
          ${Array.from({ length: dT }, (e, t) => {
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
			let i = iw(e, t, n, r), a = i.map((t) => ({
				event: t,
				day: fw(e, t, n),
				rank: aw(e, t) ? 2 : Number(t.isAllDay)
			})).sort((e, t) => ow(e.day, t.day) || e.rank - t.rank).slice(0, 3).map(({ event: e }) => e);
			return i.filter((e) => a.includes(e));
		}(e, r, t, this.chosen());
		return i.length > 0 ? i.map((n) => ({
			title: n.title,
			...function(e, t, n) {
				let r = fw(e, t, n), i = K(e.states[t.calendar], t.calendar), a = gw(e, t, n), o = new Date(t.start);
				return r === dw(e, n) ? {
					when: a,
					detail: !t.isAllDay && o > n ? function(e, t, n) {
						let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / _C)), i = r < 60 ? `${r} min` : `${Math.round(r / 60)} h`;
						return `${w(e, "in_time")} ${i}`;
					}(e, o, n) : i
				} : {
					when: _w(e, r, n),
					detail: t.isAllDay ? i : a
				};
			}(e, n, t)
		})) : n === "loading" ? "loading" : n === "failed" ? "calendar_unreadable" : "nothing_planned";
	}
	taskRows(e, t) {
		let n = oT(e, this.tasks.known ?? []), r = cT(e, n.flatMap(({ tasks: e }) => e)).slice(0, dT);
		return r.length > 0 ? r.map((n) => function(e, t, n) {
			let r = lT(e, t, n), i = K(e.states[t.list], t.list);
			return {
				when: r?.isOverdue ? w(e, "overdue") : r?.day ?? w(e, "no_date"),
				title: t.title,
				detail: r?.time ? `${r.time} · ${i}` : i
			};
		}(e, n, t)) : n.some(({ state: e }) => e === "loading") ? "loading" : n.some(({ state: e }) => e === "failed") ? "tasks_unreadable" : "no_open_tasks";
	}
}, 
// src/cards/steady-tasks.ts
pT = 5, mT = 6e4, hT = class {
	constructor(e, t) {
		this.save = e, this.changed = t, this.shown = [], this.reported = [], this.choices = /* @__PURE__ */ new Map();
	}
	update(e, t) {
		this.reported = t;
		let n = new Map(t.map((e) => [e.uid, e])), r = this.shown.map((e) => n.get(e.uid) ?? {
			...e,
			isDone: !0
		}), i = new Set(r.map(({ uid: e }) => e)), a = cT(e, t).filter(({ uid: e }) => !i.has(e)), o = a.slice(0, Math.max(0, pT - r.length));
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
			t.isRunning = !1, t.until = Date.now() + mT, this.changed();
		}
	}
};
x(), o0(), B(), eg(), Cm(), E(), I(), $();
var gT = {
	loading: "loading",
	ready: "nothing_planned",
	failed: "calendar_unreadable"
}, _T = class extends Q {
	static {
		this.styles = [
			Z,
			CS,
			ES,
			_S,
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
		super(), this.events = new uT(this, ww, (e) => this.today(e)?.calendars), this.tasks = new uT(this, iT, (e) => this.today(e)?.lists), this.steady = /* @__PURE__ */ new Map(), new Eh(this);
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
		let n = /* @__PURE__ */ new Date(), r = oT(e, this.tasks.known ?? []).map((t) => this.listView(e, t)), i = r.flatMap(({ lines: e }) => e.filter(({ hasFailed: e }) => e));
		return v`<div class="columns" style=${E1(P(this.dashboard), F(e))}>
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
			let i = pw(dw(e, n), yC);
			return sw(iw(e, t, n, r), (t) => fw(e, t, n)).map((t) => ({
				day: fw(e, t[0], n),
				events: t.slice(0, bC),
				more: Math.max(0, t.length - bC)
			})).filter(({ day: e }) => e < i);
		}(e, r, t, z(this.dashboard.topics?.show));
		return i.length === 0 ? v`${wS(w(e, "next_days"))} ${this.empty(e, gT[n])}` : i.map(({ day: n, events: r, more: i }) => v`${wS(_w(e, n, t))}
          <ul class="surface" role="list" lang=${C(e)}>
            ${r.map((n) => this.event(e, n, t))} ${this.more(e, i)}
          </ul>`);
	}
	event(e, t, n) {
		return v`<li>
      <div class="line event">
        <span class="when">${gw(e, t, n)}</span>
        <span>
          <span class="name">${t.title}</span>
          <span class="label">${K(e.states[t.calendar], t.calendar)}</span>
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
		let n = new hT((e, t) => aT(this.hass, e, t), () => this.requestUpdate());
		return this.steady.set(e, n), n;
	}
	list(e, t, n) {
		let { list: r, message: i, lines: a, more: o } = t, s = e.states[r], c = s !== void 0 && q(s, ym.UPDATE);
		return v`${wS(K(s, r))}
    ${i ? this.empty(e, i) : v`<ul class="surface" role="list" lang=${C(e)}>
            ${S(a, ({ uid: e }) => e, (t) => v`<li>${this.task(e, t, c, n)}</li>`)}
            ${this.more(e, o)}
          </ul>`}`;
	}
	task(e, t, n, r) {
		let { title: i, isDone: a, hasFailed: o } = t, s = v`<span>
      <span class="name">${i}</span>
      <span class="label">${o ? w(e, "save_failed") : function(e, t, n) {
			let r = lT(e, t, n);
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
x(), o0(), Y(), eg(), E(), O(), I(), ry(), r4(), m4(), f2(), $();
var vT = class extends Q {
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
		super(), new Eh(this);
	}
	setConfig(e) {
		if (!Object.hasOwn(u4, e.topic ?? "")) throw Error("Full House: a topic is required");
		super.setConfig(e);
	}
	tile(e) {
		let t = this.config?.topic;
		return t && ph(this.discovery(e), t);
	}
	unsure(e, t) {
		return p4(t) ? hv(this.discovery(e)) : [];
	}
	hintsCard(e, t) {
		if (!this.hasHintsCard) return;
		let [n, r] = [this.home(e), this.discovery(e)];
		return { hasHints: w2({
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
			...u2(e, t.household),
			...u2(e, t.security),
			...this.unsure(e, t),
			...this.hasHintsCard ? T2(e, this.home(e), this.discovery(e)) : []
		] : [];
	}
	render() {
		let { hass: e } = this, t = e && this.tile(e);
		if (!t) return y;
		let { name: n, icon: r } = u4[t.topic], i = /* @__PURE__ */ new Date(), { figure: a, line: o, isWarning: s, isQuiet: c } = i4(e, this.dashboard, t, i, this.unsure(e, t), this.hintsCard(e, i));
		return v`<div
      class="surface ${c ? "quiet" : ""} ${s ? "warning" : ""}"
      style=${E1(P(this.dashboard), F(e))}
    >
      <span class="icon"><ha-icon .icon=${r}></ha-icon></span>
      ${this.pageButton(D[t.topic], v`<span class="name">${w(e, n)}</span>
          <span class="figure">${a}</span>
          <span class="label">${o}</span>`)}
    </div>`;
	}
};
x(), Ss(), B(), H(), E(), O(), $();
var yT = "mdi:home-search-outline", bT = 7, xT = class extends Q {
	constructor(...e) {
		super(...e), this.lists = /* @__PURE__ */ new Map();
	}
	static {
		this.styles = [
			Z,
			CS,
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
		cs(e, "entities"), ls(e, {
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
		return this.config?.entities.map(R) ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return y;
		let n = oc(e, t.entities.map(R)), r = n.reduce((e, { entities: t }) => e + t.length, 0);
		return r === 0 ? y : t.is_most ? v`${wS(w(e, "not_assigned"))}
      <p>${w(e, "assign_devices")}</p>
      <div class="kinds">
        ${S(n, ({ title: e }) => e, ({ title: t, entities: n }) => v`<section class=${n.length >= bT ? "long" : ""}>
              ${wS(w(e, t), !0)}
              <fh-devices-card
                .hass=${e}
                .config=${this.listConfig(t, n)}
              ></fh-devices-card>
            </section>`)}
      </div>` : v`<div class="surface">
        <span class="icon"><ha-icon .icon=${yT}></ha-icon></span>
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
var ST = 130, CT = 135, wT = 270, TT = 54, ET = (e, t) => {
	let n = (e + CT) * Math.PI / 180, r = (e) => (ST + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, eE = `M${ET(0, 96)}A96 96 0 1 1 ${ET(wT, 96)}`, tE = `M${ET(0, 96)}h0.01`, nE = Array.from({ length: 55 }, (e, t) => {
	let n = t / TT * wT;
	return `M${ET(n, 112)}L${ET(n, t % 9 == 0 ? 124 : 118)}`;
}), rE = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, iE = class extends b {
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
      transform-origin: ${ST}px ${ST}px;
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
		super(), this.pending = new E5(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
          ${nE.map((e, n) => ct`<path class=${!this.disabled && n / TT <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${eE} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${eE} />
        <g class="knob" style="transform:rotate(${t * wT}deg)">
          <path d=${tE} />
          <path d=${tE} />
        </g>
        <path
          class="touch"
          d=${eE}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - ST * n, i = e.clientY - t.top - ST * n, a = (Math.atan2(i, r) * 180 / Math.PI - CT + 720) % 360, o = a > 315 ? 0 : Math.min(wT, a);
		return this.toStep(this.min + o / wT * (this.max - this.min));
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
		let t = rE[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
// src/components/slider.ts
x();
var aE = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, oE = 6, sE = class extends b {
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
		super(), this.pending = new E5(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < oE || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = aE[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
x(), p0(), E();
var cE = class extends b {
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
      ${c(f0)}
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
		e.has("config") && !lE(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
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
			if (this.config !== e && !lE(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function lE(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
x(), G();
var uE = l`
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
`, dE = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = uE;
	}
	isUsable(e) {
		return !Sc(e);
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
		this.hass?.callService(W(this.entity), e, {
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
x(), $(), Y(), eg(), E(), G(), hg();
var fE = class extends dE {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			uE,
			b5,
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
		super(), new Eh(this);
	}
	isUsable() {
		return !0;
	}
	controls(e) {
		let t = X(e, this.dashboard ?? u5), n = yh(t, this.entity);
		if (!n?.program) return [];
		let r = n.program, i = tg(e, n, /* @__PURE__ */ new Date()), a = r.remaining !== void 0 || r.end !== void 0, o = ng(e, n);
		return [
			this.time(e, i),
			r.progress ? x5(i.name, i.progress) : y,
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
		let a = (t, n, r) => t && !Sc(e.states[t]) ? [{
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
x(), Cm(), E(), G();
var pE = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, mE = class extends dE {
	constructor(...e) {
		super(...e), this.pending = new E5(this);
	}
	static {
		this.styles = [uE, l`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${w(e, "now")} ${nl(e, r)}` : "", a = q(t, gm.RANGE) && (typeof n.target_temp_low == "number" || !q(t, gm.TARGET)), o = a ? [this.target(e, t, "target_temp_low", w(e, "heat_to"), i), this.target(e, t, "target_temp_high", w(e, "cool_to"), "")] : [this.target(e, t, "temperature", w(e, "target_temperature"), i)], s = typeof n.temperature == "number" || q(t, gm.TARGET | gm.RANGE), c = v`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [v`<div class="targets">
              ${a ? v`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			q(t, gm.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : y,
			q(t, gm.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : y,
			q(t, gm.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : y
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !q(t, n === "temperature" ? gm.TARGET : gm.RANGE)) return i ? this.row(i, "", y) : y;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, hm(t, r, e)), this.sendTarget(t, n);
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
          .step=${mm(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => nl(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", w(e, "increase"), 1)}
      </div>` : this.row(r, i, v`<div class="buttons">
        ${l("mdi:minus", w(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? nl(e, this.pending.value(n, a)) : "–"}</output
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
			icon: pE[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(w(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
};
x(), Cm(), E();
var hE = [
	"curtain",
	"door",
	"gate"
], gE = class extends dE {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = hE.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			q(t, _m.POSITION) && typeof n == "number" ? this.slider(w(e, "position"), n, "set_cover_position", "position") : y,
			this.buttons([
				...q(t, _m.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: w(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...q(t, _m.STOP) ? [{
					icon: "mdi:stop",
					label: w(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...q(t, _m.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: w(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			q(t, _m.TILT_POSITION) && typeof r == "number" ? this.slider(w(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : y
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
x(), Cm(), E();
var _E = class extends dE {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [q(t, bm.SPEED) ? this.row(w(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", v`<fh-slider
              label=${w(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : y, q(t, bm.PRESET) ? this.choice(w(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : y];
	}
};
x(), E(), G();
var vE = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], yE = [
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
], bE = class extends dE {
	static {
		this.styles = [uE, l`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = Ec(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = vE.includes(String(r.color_mode));
		return [
			el(t) ? this.row(w(e, "brightness"), n ? `${a} %` : "–", v`<fh-slider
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
			i.some((e) => vE.includes(String(e))) ? this.row(w(e, "color"), n && d ? `${Math.round(u)}°` : "–", v`<fh-slider
                kind="hue"
                label=${w(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${yE.map(({ key: t, shown: n, hs: r }) => v`<button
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
var xE = ["locked", "locking"], SE = class extends dE {
	constructor(...e) {
		super(...e), this.question = new yS(this);
	}
	static {
		this.styles = [
			uE,
			vS,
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
		return t.attributes.code_format ? [v`<div class="note">${w(e, "lock_needs_code")}</div>`] : [xE.includes(t.state) ? this.question.button(w(e, "unlock"), () => this.call("unlock"), w(e, "unlock_confirm")) : this.question.button(w(e, "lock"), () => this.call("lock"))];
	}
};
x(), Cm(), E(), G();
var CE = (e) => ["off", "standby"].includes(e.state), wE = class extends dE {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [uE, l`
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
			q(t, J.SOURCE) ? this.choice(w(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), CE(t)) : y
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return v`<div class="now">
      ${typeof a == "string" && a !== this.broken ? v`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : v`<span class="picture"><ha-icon .icon=${Tc(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? v`<div class="artist">${o}</div>` : y}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = CE(t), i = [];
		return q(t, J.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: w(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), q(t, J.PAUSE | J.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: w(e, n ? "pause" : "play"),
			disabled: r || !q(t, n ? J.PAUSE : J.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), q(t, J.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: w(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = CE(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = q(t, J.MUTE) ? v`<button
          class=${o ? "on" : ""}
          aria-label=${w(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : y;
		if (q(t, J.VOLUME) && a !== void 0) {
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
		return q(t, J.VOLUME_STEP) ? this.row(w(e, "volume"), o ? w(e, "muted") : "", v`<div class="buttons">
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
Cm(), E();
var TE = class extends dE {
	constructor(...e) {
		super(...e), this.question = new yS(this);
	}
	static {
		this.styles = [uE, vS];
	}
	willUpdate() {
		let e = this.hass?.states[this.entity];
		e && Sm(e) || this.question.stop();
	}
	controls(e, t) {
		return [Sm(t) ? this.question.button(w(e, "turn_off"), () => this.call("turn_off"), w(e, "turn_off_confirm")) : this.question.button(w(e, "turn_on"), () => this.call("turn_on"))];
	}
};
x(), $(), E(), Tl(), G(), fy();
var EE = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: xl(e, t.sensor)
}));
function eD(e, { source: t, value: n, isPercent: r, isUsed: i }) {
	let a = tl(e, e.states[t]);
	return i ? r ? `${hl(e, n)} ${w(e, "part_left")}` : `${a} ${w(e, "part_used")}` : a;
}
var tD = class extends dE {
	constructor(...e) {
		super(...e), this.atOpening = [], this.question = new yS(this);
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
			uE,
			vS,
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
		let t = this.dashboard ?? u5, n = sy(e, t, X(e, t), this.entity);
		if (!n) return [];
		let r = vl(e, n);
		if (this.atOpening.length === 0) {
			let t = n.keepsUnknownParts ? EE(e, n, r) : [];
			this.atOpening = [...r, ...t];
		}
		return this.atOpening.map((t) => this.level(e, t, r.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = su(e, i?.source ?? t), o = i?.isPercent ? i.value : 0;
		return v`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? eD(e, i) : "–"}</span>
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
nD = 3e3;
async function rD(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), nD);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
x(), Cm(), H(), E(), G(), ed();
var iD = class extends dE {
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
		this.styles = [uE, l`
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
		let t = this.hass?.states[this.entity], n = !!t && !Sc(t) && q(t, vm.CLEAN_AREA);
		this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
	}
	async loadAreas(e, t) {
		let n = await rD(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
		t === this.entity && (this.areas = n);
	}
	controls(e, t) {
		let n = cu(e, this.entity, this.dashboard?.hide), r = function(e, t) {
			let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && V(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
			return Number.isFinite(o) ? Math.round(o) : void 0;
		}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : y], a = q(t, vm.CLEAN_AREA);
		return a && this.areas === void 0 ? i : [
			...i,
			a ? this.rooms(e) : y,
			this.settings(e, t, n),
			n ? this.station(e, n) : y,
			r === void 0 ? y : this.row(w(e, "battery"), `${r} %`, y)
		];
	}
	mainButtons(e, t) {
		let n = ["cleaning", "returning"].includes(t.state), r = n && q(t, vm.PAUSE), i = [];
		return r ? i.push({
			icon: "mdi:pause",
			label: w(e, "pause"),
			action: () => this.call("pause")
		}) : q(t, vm.START) && i.push({
			icon: "mdi:play",
			label: w(e, "start"),
			disabled: t.state === "cleaning",
			action: () => this.call("start")
		}), q(t, vm.STOP) && i.push({
			icon: "mdi:stop",
			label: w(e, "stop"),
			disabled: !n && t.state !== "paused",
			action: () => this.call("stop")
		}), q(t, vm.RETURN) && i.push({
			icon: "mdi:home-import-outline",
			label: w(e, "return_home"),
			disabled: ["docked", "returning"].includes(t.state),
			action: () => this.call("return_to_base")
		}), q(t, vm.LOCATE) && i.push({
			icon: "mdi:map-marker-outline",
			label: w(e, "locate"),
			action: () => this.call("locate")
		}), i;
	}
	alert(e, t, n) {
		let r = n.alerts.filter((t) => lu(e, t)), i = r.some((t) => Tu(e, t)), a = [...t.state === "error" && !i ? [du(e, t)] : [], ...r.map((t) => uu(e, t))].join(" · "), { alertHeight: o } = this, s = U(e, t.entity_id) === void 0;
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
		let r = [q(t, vm.SPEED) ? this.choice(w(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : y, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== y);
		return r.length === 0 ? y : v`<div class="settings">${r}</div>`;
	}
	setting(e, t) {
		let n = e.states[t], r = su(e, t);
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
x(), G(), $(), Y();
var aD = {
	"fh-light-controls": bE,
	"fh-climate-controls": mE,
	"fh-cover-controls": gE,
	"fh-media-controls": wE,
	"fh-vacuum-controls": iD,
	"fh-upkeep-controls": tD,
	"fh-fan-controls": _E,
	"fh-lock-controls": SE,
	"fh-appliance-controls": fE,
	"fh-socket-controls": TE
}, oD = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), sD = (e, t, n) => yh(X(e, n), t) !== void 0, cD = (e, t, n) => X(e, n).sockets.has(t), lD = cD, uD = (e, t, n, r) => lD(e, t, n) && !r.includes("controls") ? ["controls", ...r] : r;
// node_modules/lit-html/directives/keyed.js
Ct();
var dD = n(class extends nn {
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
x(), E(), a1(), f1();
var fD = {
	config: { views: [] },
	editMode: !0
}, pD = { views: [] }, mD = class extends b {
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
		this.styles = [n1, l`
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
		super.connectedCallback(), o1().then((e) => this.elements = e);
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
      .lovelace=${pD}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? v`<hui-card-element-editor
        .hass=${e}
        .lovelace=${fD}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			hD(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${w(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? v`${dD(this.revision, v`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && hD(t) ? r(t) : this.reportInvalid();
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
}, hD = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "";
B(), G();
function gD(e, t, n) {
	return yo(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
var _D = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function vD(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var yD = (e) => e?.sections !== void 0 || e?.add !== void 0;
function bD(e, t, n, r, i, a = (e) => e) {
	let o = W(t), s = (e) => SD(a(e), i), c = TD(s(r), s(gD(t, e, n))), l = c ? {} : { sections: r }, u = { ...e?.entities }, d = { ...e?.domains };
	if (u[t] = CD(u[t]), n === "domains") {
		d[o] = {
			...CD(d[o]),
			...l
		};
		for (let [t, n] of Object.entries(u)) {
			if (W(t) !== o || !yD(n)) continue;
			let r = yo(t, e).sections;
			TD(r, yo(t, {
				domains: d,
				entities: u
			}).sections) || (u[t] = {
				...CD(n),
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
	return wD({
		domains: wD(d),
		entities: wD(u)
	});
}
function xD(e, t, n = !1) {
	return So.filter((r) => (r !== "controls" || t) && (r !== "members" || W(e) === "light") && (r !== "upkeep" || n || ["vacuum", "fan"].includes(W(e))));
}
var SD = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function CD(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function wD(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var TD = (e, t) => JSON.stringify(e) === JSON.stringify(t);
x(), B(), E(), a1(), f1();
var ED = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], eO = class extends b {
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
		this.styles = [n1, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), o1().then(({ form: e }) => this.hasForm = e);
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
		let n = t.entities.map(R);
		return this.hasForm ? v`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${ED}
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
tO = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = nO(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = nO(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function nO(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
x(), $(), n3(), E(), G(), fy(), r6(), a1();
var rO = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, iO = [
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
], aO = class extends b {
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
			n1,
			r1,
			i1,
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
		super(), this.sort = new tO(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.complete = (e) => {
			let { hass: t, entity: n, dashboard: r } = this;
			return t ? uD(t, n, r, e) : e;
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
        ${iO.map(({ section: t, icon: n }) => v`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${w(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${w(e, "reset")}
      </button>
      ${this.footer(e)}` : y;
	}
	scopes(e) {
		let t = W(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => v`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && W(t) === W(e) && yD(n)).length;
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
        ${r === "controls" && lD(e, this.entity, this.dashboard) ? y : typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : v`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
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
		return t ? typeof e == "string" ? w(t, rO[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || w(t, "text") : e.type === "entities" ? w(t, "entities") : [w(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		let { hass: e, entity: t, dashboard: n } = this;
		if (!e) return xD(t, !1);
		let r = sy(e, n, X(e, n), t);
		return xD(t, ((e, t, n) => oD.has(W(t)) || sD(e, t, n) || cD(e, t, n))(e, t, n), !!r);
	}
	draft(e) {
		return function(e, t) {
			let n = SD(e, t), r = t.filter((e) => !n.includes(e));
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
			return yo(e, n === "entities" ? t : { domains: t?.domains }).sections;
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
		return this.draft(gD(this.entity, this.dashboard.popups, this.scope));
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(_D(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(vD(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = w(e, "section_empty");
			return;
		}
		let n = _D(this.items), r = (e) => bD(e, this.entity, this.scope, n, this.available(), this.complete);
		this.isSaving = !0;
		try {
			this.finish(await t3(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof w4 && t.reason === "yaml", i = n ? t.block : void 0, a = t instanceof Error ? t.message : String(t);
			this.message = n ? w(e, i ? "yaml_settings" : "yaml_dashboard") : `${w(e, "save_failed")}: ${a}`, n && (this.yaml = E3(i ?? { popups: r(this.dashboard.popups) ?? {} }));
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
x(), o0(), I(), $(), B(), ay(), Y(), H(), E(), Tl(), G(), l2(), hg(), fy(), a_(), T_(), u6(), m6();
var oO = 12, sO = "lamplight", cO = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
		};
	}
	static {
		this.styles = [p6, l`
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
      ${g5}
    `];
	}
	constructor() {
		super(), this.dashboard = u5, this.backButton = new l6(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.wasDue = /* @__PURE__ */ new Map(), this.withLines = /* @__PURE__ */ new Set(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = Sg(), this.stopListening = l_(() => this.requestUpdate()), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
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
		let [n, r] = [P(this.dashboard), F(e)];
		if (uo(n)) return "";
		if (!("entityId" in t)) return e0(t.kind && ya[t.kind][r], sO, r);
		let i = uc(e, c5(e, this.dashboard), t.entityId), a = e.states[t.entityId], o = this.machine(e, t.entityId);
		return e0(o ? i0(tg(e, o, /* @__PURE__ */ new Date()), a, n, r, i) : w1(a, n, r, i), sO, r);
	}
	machine(e, t) {
		return yh(X(e, this.dashboard), t);
	}
	upkeep(e, t) {
		return sy(e, this.dashboard, X(e, this.dashboard), t);
	}
	hasUpkeepLines(e, t) {
		let n = this.upkeep(e, t);
		return n ? ((n.keepsUnknownParts || vl(e, n).length > 0) && this.withLines.add(t), this.withLines.has(t)) : !1;
	}
	sections(e, t, n) {
		let r = uD(e, t, this.dashboard, n), i = this.wasDue.get(t) ?? function(e, t, n, r) {
			let i = new Set(n.rated.flatMap(({ isShown: e, parts: t = [] }) => e ? t.map(({ sensor: e }) => e) : []));
			return vl(e, { parts: oy(e, (sy(e, t, n, r)?.parts ?? []).flatMap(Sl).filter(({ sensor: e }) => i.has(e))) }).some(({ isDue: e }) => e);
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
		let a = i !== void 0 && this.isSocket(e, i), o = a || i !== void 0 && !!this.machine(e, i), s = i && !a && !this.isEditing ? t7(e, e.states[i], t) : y;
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
		let n = t.kind !== void 0 && !uo(P(this.dashboard)), r = v`<span class="circle ${n ? "active" : ""}">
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
		let n = e.states[t], r = yo(t, this.dashboard.popups), i = this.machine(e, t), a = /* @__PURE__ */ new Date(), o = i && tg(e, i, a), s = cy(X(e, this.dashboard), t), c = i ? mg(e, i, a) : !s && wc(n), l = s ? py(n) : (o ?? Tc(n)).icon, u = v`<span class="circle ${c ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? l}></ha-icon>
    </span>`, d = uc(e, c5(e, this.dashboard), t)?.name, f = s ? ou(e, t) : o?.name ?? K(n, t), p = r.title ?? au(f, d), m = s ? s.state : t, h = [d, m && tl(e, e.states[m])].filter(Boolean).join(" · "), g = this.sections(e, t, r.sections);
		return v`${this.header(e, p, h, u, t)}
    ${dD(t, v`<div class="body ${this.isEditing ? "editing" : ""}">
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
		let t = g_(e, this.urlPath);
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
		let { rooms: n } = c5(e, this.dashboard), r = n.find(({ lightMembers: e }) => t in e);
		if (r) return r.lightMembers[t];
		let { unassigned: i } = X(e, this.dashboard).layout;
		return function(e, t, n) {
			return ac(e, bc(t, "light").filter((t) => e.states[t])).members[n] ?? [];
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
			let n = cy(X(e, this.dashboard), t), r = [w(e, "history"), n && su(e, t)];
			return this.block(r.filter(Boolean).join(" · "), this.card({
				type: "history-graph",
				hours_to_show: 24,
				entities: [t]
			}));
		}
		if (n === "device") {
			let n = this.others(e, t, r), i = iy(e, t, this.dashboard.hide) !== void 0, a = (t) => W(t) === "lock" || this.isSocket(e, t), o = n.filter(a), s = n.filter((e) => !a(e));
			return n.length === 0 ? y : this.block(w(e, "also_on_device"), v`${this.entityCards(o)}
            ${s.length > 0 ? this.card({
				type: "entities",
				entities: i ? s.map((t) => ({
					entity: t,
					name: su(e, t)
				})) : s,
				show_header_toggle: !1
			}) : y}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(R), !0)) : this.block(n.title, v`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = iy(e, t, r), a = this.upkeep(e, t), o = n.includes("controls"), s = n.includes("upkeep"), c = o && s ? Cl(i) : void 0;
		if (c) {
			let n = this.readings.get(t) ?? c.filter((t) => !Sc(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let l = this.machine(e, t), u = [...o ? i?.controls ?? l?.entities ?? [] : [], ...s && a ? wl(a) : []];
		return lc(e, t, r).filter((e) => !u.includes(e)).slice(0, oO);
	}
	controls(e, t) {
		if (W(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (W(t)) {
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
				case "sensor": return sD(e, t, n) ? v`<fh-appliance-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-appliance-controls>` : y;
				case "switch": return cD(e, t, n) ? v`<fh-socket-controls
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
		return !this.hass || e.length === 0 ? y : v5(this.hass, this.dashboard, e, t);
	}
};
_b(), E();
var lO = "var(--fh-background)", uO = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), dO = (e, t, n) => n.map(({ title: n, entities: r }) => ({
	type: "grid",
	cards: [uO(t, w(e, n)), {
		type: "custom:fh-devices-card",
		entities: r,
		dashboard: t
	}]
})), fO = (e) => ({
	title: e,
	hide_date: !0,
	hide_chips: [...sb]
}), pO = ({ config: e, header: t, sections: n, ...r }) => ({
	...r,
	subview: !0,
	type: "sections",
	max_columns: 3,
	background: lO,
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
H(), E(), O(), m4();
function mO(e, t, { layout: { today: n, tiles: r, unassigned: i } }) {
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
		topics: a.length > 0 ? [uO(t, w(e, "topics")), ...a] : []
	};
}
var hO = (e, t, { layout: { today: n, tiles: r, unassigned: i } }) => [
	...n ? [function(e, t) {
		let n = w(e, "today");
		return pO({
			config: t,
			title: n,
			path: D.today,
			icon: r7,
			header: fO(n),
			sections: [gO({
				type: "custom:fh-today-page-card",
				dashboard: t
			}), _O(t)]
		});
	}(e, t)] : [],
	...r.map((n) => function(e, t, n) {
		let { name: r, icon: i } = u4[n.topic], a = w(e, r), o = vO(e, t, n), s = yO(e, t, n);
		return pO({
			config: t,
			title: a,
			path: D[n.topic],
			icon: i,
			header: fO(a),
			sections: [...n.topic === "household" ? [...o, ...s] : [...s, ...o], _O(t)]
		});
	}(e, t, n)),
	...i.entities.length > 0 && !i.isMost ? [function(e, t, n) {
		let r = w(e, "not_assigned");
		return pO({
			config: t,
			title: r,
			path: D.unassigned,
			icon: yT,
			header: fO(r),
			sections: dO(e, t, oc(e, n))
		});
	}(e, t, i.entities)] : [],
	function(e, t) {
		let n = w(e, "found");
		return pO({
			config: t,
			title: n,
			path: D.found,
			icon: "mdi:text-search",
			header: fO(n),
			sections: [gO({
				type: "custom:fh-found-card",
				dashboard: t
			})]
		});
	}(e, t)
], gO = (e) => ({
	type: "grid",
	column_span: 3,
	cards: [e]
}), _O = (e) => gO({
	type: "custom:fh-found-link-card",
	dashboard: e
});
function vO(e, t, { household: n, security: r }) {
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
	}] : []], l = uO(t, w(e, o ? "topic_household" : "devices"));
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
function yO(e, t, { household: n, security: r }) {
	if (r.length === 0) return [];
	let i = n.length > 0, a = {
		type: "custom:fh-security-card",
		dashboard: t,
		below_heading: i
	};
	return i ? [{
		type: "grid",
		cards: [uO(t, w(e, "topic_security")), a]
	}] : [{
		type: "grid",
		column_span: 3,
		cards: [a]
	}];
}
$(), B(), Y(), E(), S8(), O(), a_();
function bO(e, t, n, { today: r, unassigned: i, topics: a }) {
	let o = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: n_(t),
		path: vr,
		icon: "mdi:home-outline",
		type: "sections",
		max_columns: 3,
		background: lO,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				o("fh-header-card", { grid_options: { columns: "full" } }),
				...r,
				...n.length > 0 ? [uO(t, w(e, "rooms"))] : [],
				...b8(t, n).map(({ room: e, wide: t }) => o("fh-room-card", {
					room: e.id,
					wide: t
				})),
				...i,
				...a
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [o("fh-hints-card")]
		}, {
			type: "grid",
			cards: [uO(t, w(e, "active_now")), o("fh-active-card")]
		}] }
	};
}
var xO = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function SO(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var CO = class extends HTMLElement {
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
			xo(e, t), function(e) {
				r_.add(e);
			}(e);
			let n = c5(t, e), r = fh(t, e, n), i = [
				bO(t, e, n.rooms, mO(t, e, r)),
				...n.rooms.map((n) => function(e, t, n) {
					return pO({
						config: t,
						title: n.name,
						path: yr(n.id),
						icon: n.icon,
						header: { room: n.id },
						sections: dO(e, t, ec(n))
					});
				}(t, e, n)),
				...hO(t, e, r)
			];
			return {
				title: n_(e),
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
								cards: SO(e.cards ?? [], xO, (e) => ({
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
								sections: SO(e.sections, (e) => xO(e) && r(e).some(xO), (e) => ({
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
					background: lO,
					...e.sections && { type: "sections" },
					...e,
					path: Eo(e, t)
				})), o7(t, e, r.layout)),
				[e_]: e
			};
		}(e, t);
	}
};
x(), $(), B(), ti(), p0(), H(), E(), O(), w3(), T_(), f6(), I(), a1(), f1();
var wO = (e) => typeof e == "string" && e.trim() !== "" ? e : "", TO = {
	title: wO,
	name: wO,
	icon: wO,
	path: (e) => wO(e).trim(),
	weather: wO,
	color: (e) => tk(e),
	accent_color: (e) => tk(e)
}, EO = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, TO[e]?.(t) ?? t])), ek = (e) => e === void 0 ? void 0 : String(e).split(",").map(Number), tk = (e) => Array.isArray(e) ? e.join(", ") : void 0, nk = k(va.base).join(", "), rk = class extends b {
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
			n1,
			r1,
			l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${d6}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${c(f0)}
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.pathsInBar = /* @__PURE__ */ new Map(), this.sort = new tO(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : e === "bar" ? this.moveInBar(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = v3(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return i3(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, w(e, "new_page"))));
		}, this.isTakenOver = !1, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		xo(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.pathsInBar.clear(), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), this.stopListening = l_(() => this.requestUpdate()), o1().then(({ form: e }) => this.hasForm = e);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopListening?.();
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && _a(this.hass, this.config);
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
		let n = g_(e);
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
		let n = lo.map((t) => ({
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
		}, a = P(t) === "focus", o = P(t) === "lamplight";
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
			style: P(t),
			...a && { accent_color: ek(t.accent_color ?? nk) },
			...o && { theme_color: t.theme_color === !0 },
			weather: t.weather
		}, (e) => {
			let n = EO(e);
			(e.style ?? P(t)) === P({}) && (n.style = void 0), n.accent_color === nk && (n.accent_color = void 0), this.change(i3(t, n));
		})}
    ${a && t.accent_color ? v`<button
            class="reset-accent"
            @click=${() => this.change(i3(t, { accent_color: void 0 }))}
          >
            <ha-icon icon="mdi:restore"></ha-icon>${w(e, "standard_color")}
          </button>` : y}`;
	}
	rooms(e, t) {
		let { isTakenOver: n } = this, r = a3(e, t).filter((e) => !(n && e.isHidden)), i = r.length > 0 || X(e, t).layout.unassigned.entities.length > 0;
		return v`<p class="note">${w(e, i ? n ? "rooms_note_taken_over" : "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${S(r, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order && !n ? v`<button
              class="reset-order"
              @click=${() => this.change(i3(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${w(e, "sort_by_name")}
            </button>` : y}`;
	}
	room(e, t, n) {
		let r = t.rooms?.[n.id], i = {
			name: r?.name,
			icon: r?.icon,
			color: ek(n.color)
		};
		return this.row({
			list: "rooms",
			key: n.id,
			label: n.name,
			isHidden: n.isHidden,
			isSortable: !this.isTakenOver,
			head: v`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.isTakenOver ? y : this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(o3(t, n.id, { hide: !n.isHidden }))),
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
			], i, (e) => this.change(o3(t, n.id, EO(e))))}
        ${r?.color ? v`<button
                class="reset-color"
                @click=${() => this.change(o3(t, n.id, { color: void 0 }))}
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
		}], { hide: (t.hide ?? []).map(R) }, ({ hide: e }) => this.change(g3(t, Array.isArray(e) ? e : [])))}`;
	}
	leftOutHints(e, t) {
		return v`<p class="note">${w(e, "left_out_hints_note")}</p>
      ${this.form([{
			name: "leave_out",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { leave_out: (t.hints?.leave_out ?? []).map(R) }, ({ leave_out: e }) => this.change(_3(t, Array.isArray(e) ? e : [])))}`;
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
			label: wO(n.title) || w(e, "new_page"),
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
				path: Eo(n, r)
			}, (e) => this.changePage(t, r, EO(e)))}
        ${n.sections ? v`<p class="note">${w(e, "sections_note")}</p>` : v`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(u3(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	pagesForBar(e, t) {
		let n = (e, n) => {
			let r = e.map(({ path: e }) => e);
			return s7(t, e.filter(({ path: e }, t) => e !== "home" && r.indexOf(e) === t), n);
		};
		if (!this.isTakenOver) return n(o7(e, t, X(e, t).layout), () => !0);
		let r = g_(e);
		if (typeof r == "object" && r.bars?.size) return n([...r.bars.values()].flat(), r.hasPage);
	}
	bar(e, t) {
		let n = this.pagesForBar(e, t);
		return n ? this.group("bar", "mdi:dock-bottom", v`<p class="note">${w(e, n.length > 0 ? "bar_note" : "bar_empty")}</p>
        <ul data-list="bar" @keydown=${this.sort.onKey}>
          ${S(c7(t, n), ({ path: e }) => e, (n) => this.pageInBar(e, t, n))}
        </ul>
        ${t.bar?.order ? v`<button class="reset-bar" @click=${() => this.change(b3(t))}>
                <ha-icon icon="mdi:restore"></ha-icon>${w(e, "default_order")}
              </button>` : y}`) : y;
	}
	pageInBar(e, t, n) {
		let r = t.bar?.hide?.includes(n.path) === !0, i = wO(n.title) || w(e, "new_page");
		return this.row({
			list: "bar",
			key: n.path,
			label: i,
			isHidden: r,
			isSortable: !0,
			head: v`<ha-icon class="room" .icon=${n.icon ?? "mdi:view-dashboard-outline"}></ha-icon>`,
			tools: this.tool(r ? "mdi:eye-off-outline" : "mdi:eye-outline", r ? "show" : "hide", i, () => this.change(function(e, t, n) {
				let r = (e.bar?.hide ?? []).filter((e) => e !== t);
				return y3(e, { hide: n ? [...r, t] : r });
			}(t, n.path, !r)))
		});
	}
	popups(e, t) {
		let n = vc.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(d3(t, e, n, {}));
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
			label: n === "domains" ? this.kind(e, r) : K(e.states[r], r),
			note: w(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : K(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], f3({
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
			}, (e) => this.change(d3(t, n, r, EO(e))))}
                ${i.sections || i.add ? v`<button
                        class="reset-content"
                        @click=${() => this.change(d3(t, n, r, {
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
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", wO(e)) : r("domains", wO(t)))}`;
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
		let i = vD(a3(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return i3(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	moveInBar(e, t) {
		let { hass: n, config: r } = this, i = n && r && this.pagesForBar(n, r);
		if (!i) return;
		let a = vD(c7(r, i), e, t);
		this.announce(a[t].title, t, a.length);
		let o = (e) => e.map(({ path: e }) => e);
		this.change(function(e, t, n) {
			let r = (e) => {
				let r = t.slice(0, e);
				return S3(t.slice(e), n.filter((e) => !r.includes(e)));
			}, i = t.findIndex((e, t) => r(t)), a = (e.bar?.order ?? []).filter((e) => !t.includes(e));
			return y3(e, { order: [...t.slice(0, i), ...a] });
		}(r, o(a), o(i)));
	}
	changePage(e, t, n) {
		let r = this.pageKeys[t], i = this.pathsInBar.get(r) ?? Eo(e.views[t], t);
		n.path !== void 0 && (x3(e, t, n.path) ? this.pathsInBar.set(r, i) : this.pathsInBar.delete(r)), this.change(u3(e, t, n, i));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = vD(this.pageKeys, e, t), this.change(s3(n, (n) => vD(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0);
		let n = this.pathsInBar.get(this.pageKeys[t]);
		this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(l3(e, t, n));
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
		let n = f3(e);
		try {
			if (this.isCodeInvalid) throw Error(w(t, "code_invalid"));
			xo(n, t);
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
_b(), tx(), lx(), E(), I(), u6(), _6();
var ik = {
	"fh-slider": sE,
	"fh-switch": e7,
	"fh-dial": iE,
	...aD,
	"fh-popup-editor": aO,
	"fh-section-editor": eO,
	"fh-cards-editor": mD,
	"fh-settings-editor": rk,
	"fh-settings-dialog": g6,
	"fh-card-editor": S1,
	"fh-embedded-card": cE,
	"fh-popup": cO,
	"fh-entity-card": n7,
	"fh-room-card": cx,
	"fh-header-card": hb,
	"fh-heading-card": TS,
	"fh-devices-card": w5,
	"fh-navigation-card": hC,
	"fh-active-card": r,
	"fh-hints-card": uC,
	"fh-appliance-card": S5,
	"fh-today-card": fT,
	"fh-today-page-card": _T,
	"fh-topic-card": vT,
	"fh-unassigned-card": xT,
	"fh-household-card": pC,
	"fh-security-card": gC,
	"fh-found-card": aC,
	"fh-found-link-card": oC,
	"ll-strategy-dashboard-full-house": CO
};
function ak() {
	(function() {
		if (document.getElementById(po)) return;
		let e = document.createElement("style");
		e.id = po, e.textContent = `${mi}
${(
		// src/core/tokens.ts
		function() {
			let e = {
				"accent-base": va.base,
				"accent-bright": va.bright,
				...Ca
			};
			return [
				`:root { ${mo(e)} }`,
				...lo.flatMap((e) => {
					let { shared: t, light: n, dark: r } = co[e], i = `:root[data-fh-style="${e}"]`;
					return [`${i} { ${mo({
						...t,
						...n
					})} }`, `${i}[data-fh-mode="dark"] { ${mo(r)} }`];
				}),
				Ci.flatMap((e) => ["light", "dark"].flatMap((t) => _i.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(oa[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
			].join("\n");
		})()}`, document.head.append(e);
	})(), customElements.get("fh-popup") || (
	// src/popup/back-button.ts
	function() {
		let e = (e) => {
			c6 === 0 && o6(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	})();
	for (let [e, t] of Object.entries(ik)) customElements.get(e) || customElements.define(e, t);
	(
	// src/cards/picker.ts
	function() {
		window.customCards = window.customCards ?? [];
		for (let e of E8) window.customCards.some(({ type: t }) => t === `fh-${e}-card`) || window.customCards.push(ex(e));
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
ak();
export { ak as register };
