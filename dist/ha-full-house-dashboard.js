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
var cy = Object.defineProperty, e = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) cy(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || cy(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, 
// node_modules/@lit/reactive-element/css-tag.js
i2, i, a, o, s, c, l, u, d, f = e((() => {
	i2 = globalThis, i = i2.ShadowRoot && (i2.ShadyCSS === void 0 || i2.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, a = Symbol(), o = /* @__PURE__ */ new WeakMap(), s = class {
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
			let t = document.createElement("style"), r = i2.litNonce;
			r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
		}
	}, d = i ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
		let t = "";
		for (let n of e.cssRules) t += n.cssText;
		return c(t);
	})(e) : e;
})), 
// node_modules/@lit/reactive-element/reactive-element.js
p, m, ee, te, ne, re, ie, ae, oe, se, h, ce, le, ue, de, fe = e((() => {
	f(), {is: p, defineProperty: m, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re} = Object, ie = globalThis, ae = ie.trustedTypes, oe = ae ? ae.emptyScript : "", se = ie.reactiveElementPolyfillSupport, h = (e, t) => e, ce = {
		toAttribute(e, t) {
			switch (t) {
				case Boolean:
					e = e ? oe : null;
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
	}, le = (e, t) => !p(e, t), ue = {
		attribute: !0,
		type: String,
		converter: ce,
		reflect: !1,
		useDefault: !1,
		hasChanged: le
	}, Symbol.metadata ??= Symbol("metadata"), ie.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap(), de = class extends HTMLElement {
		static addInitializer(e) {
			this._$Ei(), (this.l ??= []).push(e);
		}
		static get observedAttributes() {
			return this.finalize(), this._$Eh && [...this._$Eh.keys()];
		}
		static createProperty(e, t = ue) {
			if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
				let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
				r !== void 0 && m(this.prototype, e, r);
			}
		}
		static getPropertyDescriptor(e, t, n) {
			let { get: r, set: i } = ee(this.prototype, e) ?? {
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
			return this.elementProperties.get(e) ?? ue;
		}
		static _$Ei() {
			if (this.hasOwnProperty(h("elementProperties"))) return;
			let e = re(this);
			e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
		}
		static finalize() {
			if (this.hasOwnProperty(h("finalized"))) return;
			if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(h("properties"))) {
				let e = this.properties, t = [...te(e), ...ne(e)];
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
				let i = (n.converter?.toAttribute === void 0 ? ce : n.converter).toAttribute(t, n.type);
				this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
			}
		}
		_$AK(e, t) {
			let n = this.constructor, r = n._$Eh.get(e);
			if (r !== void 0 && this._$Em !== r) {
				let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ce : e.converter;
				this._$Em = r;
				let a = i.fromAttribute(t, e.type);
				this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
			}
		}
		requestUpdate(e, t, n, r = !1, i) {
			if (e !== void 0) {
				let a = this.constructor;
				if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? le)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
	}, de.elementStyles = [], de.shadowRootOptions = { mode: "open" }, de[h("elementProperties")] = /* @__PURE__ */ new Map(), de[h("finalized")] = /* @__PURE__ */ new Map(), se?.({ ReactiveElement: de }), (ie.reactiveElementVersions ??= []).push("2.1.2");
}));
// node_modules/lit-html/lit-html.js
function pe(e, t) {
	if (!ot(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return et === void 0 ? t : et.createHTML(t);
}
function me(e, t, n = e, r) {
	if (t === en) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = at(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = me(e, i._$AS(e, t.values), i, r)), t;
}
var he, ge, _e, et, tt, g, nt, rt, _, it, at, ot, st, ct, lt, ut, dt, ft, pt, mt, ht, gt, v, _t, en, y, tn, nn, rn, an, on, sn, cn, ln, un, dn, fn, pn, mn, hn = e((() => {
	he = globalThis, ge = (e) => e, _e = he.trustedTypes, et = _e ? _e.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, tt = "$lit$", g = `lit$${Math.random().toFixed(9).slice(2)}$`, nt = "?" + g, rt = `<${nt}>`, _ = document, it = () => _.createComment(""), at = (e) => e === null || typeof e != "object" && typeof e != "function", ot = Array.isArray, st = (e) => ot(e) || typeof e?.[Symbol.iterator] == "function", ct = "[ 	\n\f\r]", lt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ut = /-->/g, dt = />/g, ft = RegExp(`>|${ct}(?:([^\\s"'>=/]+)(${ct}*=${ct}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), pt = /'/g, mt = /"/g, ht = /^(?:script|style|textarea|title)$/i, gt = (e) => (t, ...n) => ({
		_$litType$: e,
		strings: t,
		values: n
	}), v = gt(1), _t = gt(2), gt(3), en = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), tn = /* @__PURE__ */ new WeakMap(), nn = _.createTreeWalker(_, 129), rn = (e, t) => {
		let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = lt;
		for (let t = 0; t < n; t++) {
			let n = e[t], s, c, l = -1, u = 0;
			for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === lt ? c[1] === "!--" ? o = ut : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = ft) : (ht.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = ft) : o = dt : o === ft ? c[0] === ">" ? (o = i ?? lt, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? ft : c[3] === "\"" ? mt : pt) : o === mt || o === pt ? o = ft : o === ut || o === dt ? o = lt : (o = ft, i = void 0);
			let d = o === ft && e[t + 1].startsWith("/>") ? " " : "";
			a += o === lt ? n + rt : l >= 0 ? (r.push(s), n.slice(0, l) + tt + n.slice(l) + g + d) : n + g + (l === -2 ? t : d);
		}
		return [pe(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
	}, an = class e {
		constructor({ strings: t, _$litType$: n }, r) {
			let i;
			this.parts = [];
			let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = rn(t, n);
			if (this.el = e.createElement(l, r), nn.currentNode = this.el.content, n === 2 || n === 3) {
				let e = this.el.content.firstChild;
				e.replaceWith(...e.childNodes);
			}
			for (; (i = nn.nextNode()) !== null && c.length < s;) {
				if (i.nodeType === 1) {
					if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(tt)) {
						let t = u[o++], n = i.getAttribute(e).split(g), r = /([.?@])?(.*)/.exec(t);
						c.push({
							type: 1,
							index: a,
							name: r[2],
							strings: n,
							ctor: r[1] === "." ? ln : r[1] === "?" ? un : r[1] === "@" ? dn : cn
						}), i.removeAttribute(e);
					} else e.startsWith(g) && (c.push({
						type: 6,
						index: a
					}), i.removeAttribute(e));
					if (ht.test(i.tagName)) {
						let e = i.textContent.split(g), t = e.length - 1;
						if (t > 0) {
							i.textContent = _e ? _e.emptyScript : "";
							for (let n = 0; n < t; n++) i.append(e[n], it()), nn.nextNode(), c.push({
								type: 2,
								index: ++a
							});
							i.append(e[t], it());
						}
					}
				} else if (i.nodeType === 8) {
					if (i.data === nt) c.push({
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
	}, on = class {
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
			nn.currentNode = r;
			let i = nn.nextNode(), a = 0, o = 0, s = n[0];
			for (; s !== void 0;) {
				if (a === s.index) {
					let t;
					s.type === 2 ? t = new sn(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new fn(i, this, e)), this._$AV.push(t), s = n[++o];
				}
				a !== s?.index && (i = nn.nextNode(), a++);
			}
			return nn.currentNode = _, r;
		}
		p(e) {
			let t = 0;
			for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
		}
	}, sn = class e {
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
			e = me(this, e, t), at(e) ? e === y || e == null || e === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : e !== this._$AH && e !== en && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? st(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
		}
		O(e) {
			return this._$AA.parentNode.insertBefore(e, this._$AB);
		}
		T(e) {
			this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
		}
		_(e) {
			this._$AH !== y && at(this._$AH) ? this._$AA.nextSibling.data = e : this.T(_.createTextNode(e)), this._$AH = e;
		}
		$(e) {
			let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = an.createElement(pe(n.h, n.h[0]), this.options)), n);
			if (this._$AH?._$AD === r) this._$AH.p(t);
			else {
				let e = new on(r, this), n = e.u(this.options);
				e.p(t), this.T(n), this._$AH = e;
			}
		}
		_$AC(e) {
			let t = tn.get(e.strings);
			return t === void 0 && tn.set(e.strings, t = new an(e)), t;
		}
		k(t) {
			ot(this._$AH) || (this._$AH = [], this._$AR());
			let n = this._$AH, r, i = 0;
			for (let a of t) i === n.length ? n.push(r = new e(this.O(it()), this.O(it()), this, this.options)) : r = n[i], r._$AI(a), i++;
			i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
		}
		_$AR(e = this._$AA.nextSibling, t) {
			for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
				let t = ge(e).nextSibling;
				ge(e).remove(), e = t;
			}
		}
		setConnected(e) {
			this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
		}
	}, cn = class {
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
			if (i === void 0) e = me(this, e, t, 0), (a = !at(e) || e !== this._$AH && e !== en) && (this._$AH = e);
			else {
				let r = e, o, s;
				for (e = i[0], o = 0; o < i.length - 1; o++) (s = me(this, r[n + o], t, o)) === en && (s = this._$AH[o]), a ||= !at(s) || s !== this._$AH[o], s === y ? e = y : e !== y && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
			}
			a && !r && this.j(e);
		}
		j(e) {
			e === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
		}
	}, ln = class extends cn {
		constructor() {
			super(...arguments), this.type = 3;
		}
		j(e) {
			this.element[this.name] = e === y ? void 0 : e;
		}
	}, un = class extends cn {
		constructor() {
			super(...arguments), this.type = 4;
		}
		j(e) {
			this.element.toggleAttribute(this.name, !!e && e !== y);
		}
	}, dn = class extends cn {
		constructor(e, t, n, r, i) {
			super(e, t, n, r, i), this.type = 5;
		}
		_$AI(e, t = this) {
			if ((e = me(this, e, t, 0) ?? y) === en) return;
			let n = this._$AH, r = e === y && n !== y || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== y && (n === y || r);
			r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
		}
		handleEvent(e) {
			typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
		}
	}, fn = class {
		constructor(e, t, n) {
			this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		_$AI(e) {
			me(this, e);
		}
	}, pn = {
		M: tt,
		P: g,
		A: nt,
		C: 1,
		L: rn,
		R: on,
		D: st,
		V: me,
		I: sn,
		H: cn,
		N: un,
		U: dn,
		B: ln,
		F: fn
	}, (0, he.litHtmlPolyfillSupport)?.(an, sn), (he.litHtmlVersions ??= []).push("3.3.3"), mn = (e, t, n) => {
		let r = n?.renderBefore ?? t, i = r._$litPart$;
		if (i === void 0) {
			let e = n?.renderBefore ?? null;
			r._$litPart$ = i = new sn(t.insertBefore(it(), e), e, void 0, n ?? {});
		}
		return i._$AI(e), i;
	};
})), 
// node_modules/lit-element/lit-element.js
gn, b, _n = e((() => {
	fe(), fe(), hn(), hn(), gn = globalThis, b = class extends de {
		constructor() {
			super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
		}
		createRenderRoot() {
			let e = super.createRenderRoot();
			return this.renderOptions.renderBefore ??= e.firstChild, e;
		}
		update(e) {
			let t = this.render();
			this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = mn(t, this.renderRoot, this.renderOptions);
		}
		connectedCallback() {
			super.connectedCallback(), this._$Do?.setConnected(!0);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this._$Do?.setConnected(!1);
		}
		render() {
			return en;
		}
	}, b._$litElement$ = !0, b.finalized = !0, gn.litElementHydrateSupport?.({ LitElement: b }), (0, gn.litElementPolyfillSupport)?.({ LitElement: b }), (gn.litElementVersions ??= []).push("4.2.2");
})), 
// node_modules/lit-html/is-server.js
er = e((() => {})), 
// node_modules/lit/index.js
x = e((() => {
	fe(), hn(), _n(), er();
})), 
// src/core/locales/de.ts
tr, nr = e((() => {
	tr = {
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
		devices_missing: "Wähle Geräte",
		room_missing: "Wähle einen Raum",
		room_unknown: "Diesen Raum gibt es nicht mehr",
		room_empty: "Dieser Raum ist ausgeblendet oder hat keine Geräte, die angezeigt werden",
		all_good: "Alles in Ordnung",
		switch_to_dark: "Zu Dunkel wechseln",
		switch_to_light: "Zu Hell wechseln",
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
		chip_dark_mode: "Umschalter für Hell und Dunkel",
		chip_problems: "Probleme",
		chip_openings: "Offene Fenster und Türen",
		chip_batteries: "Schwache Batterien",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfeuchtigkeit",
		chip_presence: "Anwesenheit",
		heading: "Überschrift",
		config_required: "fehlt",
		config_view: "braucht einen Titel",
		config_view_content: "braucht entweder Karten (cards) oder Abschnitte (sections) und einen passenden Typ; Panels und Strategien gehen nicht",
		config_view_segment: "muss ein Text aus Buchstaben (ohne Umlaute), Ziffern, \"-\" und \"_\" sein, zum Beispiel energie; Zahlen gehen nicht",
		config_view_reserved: "darf nicht mit \"room-\" beginnen; diese Pfade gehören den Räumen",
		config_view_path: "kommt doppelt vor; jede Seite braucht einen eigenen Pfad",
		config_style: "muss lamplight, rooms, sky, focus oder theme sein",
		config_list: "muss eine Liste sein",
		config_color: "muss so aussehen: \"90, 160, 110\"",
		config_section: "muss ein Name oder ein Abschnitt mit einem Typ sein",
		config_section_name: "muss controls, members, upkeep, history, device oder ein Abschnitt mit einem Typ sein",
		config_section_type: "hat einen unbekannten Typ; möglich sind cards, entities oder text",
		config_cards: "braucht eine Liste von Karten",
		config_entities: "braucht eine Liste von Entitäten wie light.kitchen",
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
rr, ir = e((() => {
	rr = {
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
		devices_missing: "Choose devices",
		room_missing: "Choose a room",
		room_unknown: "This room no longer exists",
		room_empty: "This room is hidden or has no devices to show",
		all_good: "All good",
		switch_to_dark: "Switch to dark mode",
		switch_to_light: "Switch to light mode",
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
		chip_dark_mode: "Switch for light and dark",
		chip_problems: "Problems",
		chip_openings: "Open windows and doors",
		chip_batteries: "Low batteries",
		chip_temperature: "Temperature",
		chip_humidity: "Humidity",
		chip_presence: "Presence",
		heading: "Heading",
		config_required: "is required",
		config_view: "needs a title",
		config_view_content: "needs either cards or sections, and a type that fits; panels and strategies are not possible",
		config_view_segment: "must be a text of letters, digits, \"-\" and \"_\", such as energy; numbers are not possible",
		config_view_reserved: "must not begin with \"room-\"; these paths belong to the rooms",
		config_view_path: "is used twice; every page needs its own path",
		config_style: "must be lamplight, rooms, sky, focus or theme",
		config_list: "must be a list",
		config_color: "must look like \"90, 160, 110\"",
		config_section: "must be a name or a section with a type",
		config_section_name: "must be one of controls, members, upkeep, history, device or a section with a type",
		config_section_type: "has an unknown type; use cards, entities or text",
		config_cards: "needs a list of cards",
		config_entities: "needs a list of entities such as light.kitchen",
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
function ar(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(or, sr(t)) ? t : "en";
}
function S(e, t) {
	return (or[sr(ar(e))] ?? rr)[t];
}
var or, sr, cr, C = e((() => {
	nr(), ir(), or = {
		en: rr,
		de: tr
	}, sr = (e) => e.toLowerCase().split("-")[0] ?? "", cr = (e) => e.charAt(0).toUpperCase() + e.slice(1);
}));
// src/core/navigate.ts
function lr(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
var ur, dr, fr = e((() => {
	ur = "home", dr = (e) => `room-${e}`;
}));
// src/core/color.ts
function w(e) {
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
function T(e, t, n) {
	let r = (r) => Math.round((e[r] * t + n[r] * (100 - t)) / 100);
	return [
		r(0),
		r(1),
		r(2)
	];
}
function pr(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function E(e, t) {
	let [n, r] = [pr(e), pr(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function mr(e, t, n) {
	let r = E(D, t) > E(O, t) ? D : O;
	for (let i = 100; i > 0; i -= ei) {
		let a = T(e, i, r);
		if (E(a, t) >= n) return a;
	}
	return r;
}
function hr(e, t, n, r) {
	for (let i = 100; i > 0; i -= ei) {
		let a = T(e, i, r);
		if (t.every((e) => E(a, e) >= n)) return a;
	}
	return r;
}
var D, O, gr, _r, ei, k, ti, A = e((() => {
	D = [
		0,
		0,
		0
	], O = [
		255,
		255,
		255
	], gr = [
		21,
		24,
		28
	], _r = 4.5, ei = 2, k = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`, ti = (e) => E(O, e) >= 4.5 ? O : mr(gr, e, _r);
}));
// src/core/filled.ts
function ni(e, t, n) {
	let r = n === "light" ? D : O, i = hr(e, t, 3, r), a = ti(e), o = hr(T(a, ri, e), [e], _r, a), s = T(a, ii, e), c = E(o, s) >= 4.5 ? s : T(a === O ? D : O, ii, e), l = {
		"accent-base": e,
		accent: i,
		"accent-text": hr(e, t, _r, r),
		"on-accent": ti(i),
		fill: i,
		"switch-on": i,
		"switch-knob": E(O, i) >= 3 ? O : ti(i),
		"icon-on": i,
		"text-on": a,
		"text-soft-on": o,
		"control-on": c,
		"track-on": T(a, ai, e)
	};
	return Object.fromEntries(Object.entries(l).map(([e, t]) => [e, k(t)]));
}
var ri, ii, ai, oi = e((() => {
	A(), ri = 86, ii = 18, ai = 34;
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?inline
si, ci = e((() => {
	si = "data:font/woff2;base64,d09GMgABAAAAAEwQABQAAAAAlzAAAEugAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoI0G6g+HIY4P0hWQVKFYAZgP1NUQVSBHCcqAIR8L2oRCAr4CN5KC4QQADDfaAE2AiQDiBwEIAWHAAcgDAcbDIcljHHVhnrDGWv10mrbjUQIGweBZ+xTRkWwcQhG4E7N/v/zcSJDCR0Em6r+XDYVZHRSUvpKsK9WUmYwO2XXbsHx6Vv0KileuQRhy4GE2JKpVS0I6pPyqBdbVFqwlm0Xo/E0mbAxdsalD9UurpYwRXzQdL/MbC99P/fSH5vRk095X3qLRvr5zfThaERGn0iYoH/54KlJNZ7u2u3FM8CdHJF40SDS6f/s3Uk69YI4VSSBhBCiyyCajE0xuPXnh92fQ1rngLgn/ZMf2+lOtdO64zSHOM2OU3HFreCCQ+kawum6wd5WpFOveprUUkslVV3rTJQpouN5XAa84bohOuTFHV6c57/26/HXPn3vzAMKIFgiR4zzwqwRFKpUVBTblE/UR+j5Z1v1MadqK3ouM9S56L2ImN3bebNVE2UWJpgoYCCKCCJHdb1f6O6BFpF4Tr5ugqZmA50/TwRiPGjB+Xk37VEVR+U4s9hHCzR8QvxsH2TS6aZarZZQ13gvO9hcRLT++aUrgFBzH82N1e1SgFBVu1hIkBqh0KgTR8xm9z8IAD9c+5xJNgfzdq8AaIkVgdpkIf8AsMj7bUnVVQGwqqs7V1dFrkTDA6epxHEcx88ni//A3rK15A1IuA5V211cpn+oGNormqfS0lSuStW+01hvEVDkOq7z0jLulo5wqL+Eu/wK+Zdi/QezCy1mhxCX6YQgyiCpACZ7QVI6kLLOAJxABSs4JV52CGEU7FrRaZWpzAshPKlLIfz8eDwvhsf/ezxPLZ29zUuzoVQhT8abnV11+cKkKITDMmisb4pBVXv+VM3/l5NL91N5iBnUkSnQQQUvBTuWaa2+LNXnSYxkmxBKXaw6ClZ9uPy5Ey1P0nfnICGEEIwwwqiqMcI1IT+2u+Yx5gpH/txGPjkReDwQkVdqg4Wok95l7EsMuHN0BUHTGP9X2Ap4F8WAECEkNAgdHcLAjuD4EUFRRK5cRL4yRIUEokoNos48xALLEKusRvzPLYjb3Ia4w72ILl2IPn1oAwbRRoyijQcgoQkNgiAAFiHQZ8CgEaMIYC0aEAK4ATo0gEJQkjKxDLYPuMflAwi8+/U3LzjhUFQESxNkluotMizHV4WaSAuM5bieH/TTG002u8PpsiJRaCy+CJHJlWqd3u9QILSCwzHArpczSMLWB1iw5ZmWoyXjFQxciyoxDGgDdJGvUVuucdMYPheTgpnrolwNY6KR0h2vCAzj9+NTmh4dhuDp4Yw3ww5i3LTPqYyNiXYJadR69TLUH6O3DqOtr46xpk4gmNYwJitl9yw7OixBhk4ya4b4xMJLnBtUGCOk+1s3PYXk720f0E9BX8cR/79taHe1FW02rYNU3KIdA41rqiaEKmo0xbvrKMp+r29rN9tFzdvriWpB2S21pGbTOrQXV7TcwCzAVHBEkL+nO6fSSfdj2XvyYXZkazblnjQBXYb4/NRgw8uSn1Ds0YVBr0sOo22pP0jyCyB3ZmSyJL0v8YyWY/VAACAv/kd1mOB9T+aB4qgluWuXj2u3oGl9oXYvdkPrQHrHNqJjOxO63AZGTk/YyoMy0V6FB9RXR92RerweVmsm+kDpcdcZpJ0ooNtMHt/o+suT2iPO+mNxmRsuDVFUl3Us1riAnHWLZWX9f1SVvUJxemU9V9PzDGgXG2f2RCzt4+GZaq6tyWd7yVrwE2NydxmgUikyX2lk3z2PWIHsybSJDfKQiTnWTpDl+ffYA2pteqsZOhmtP2CoFc+42AHpiGATEYzcApVZXs+tVuWuGXk1cScgVHmEC56O/21NK8UpRkwNK9FUwFSkfSkUApE47d62JwBcPD8cMlva/UL6ma1XgkwwYS5rotPtafG5IXD0fjuzFK5QcJLyLf7msdRo08K3grPS2yAhyu5BQEU2+loTtExIs1YlII+i02wSbB2jrWnhN7M3PJ6+0GFhJpgOjCbuvhxVIbRAoaBvrW73C5+jVr5TE26HnJCVqQC8mCGYpGjvICJAREXNwi1DUL4icXVmm2ux/2T53YEVVKu+mgBQA4gBMgA2gAE5zPpVNdyQObkOnCdroiEuSMT1EoECdzGtFBaZmxUqgFigyIopL9qB9mRnnF5P9cHK/i90JnZ0eJExZdJL71YGGcwLxpsm3yZBTGh8dkke48YkGSfXwrLXdUELLz0JJ8p63v3n4OOLB5wQD+fIO0+h4akg1VNkB0GSka+uk49Yplwq+QqYFKlk2fe4x5QsBczNTDffChnAaC1wq7sOJGQkAXYBeTNFJ5M6U3LkorIB1T4BUfLQQ3/QAXXCIrqSKWFyc01vp8MK3OEutA8kxkcS4zOJsVdidEiMfbhKP/tF+sOfSYqyKkEgUEBhaqeFRf0I9DG0MpUPgUhtksgigTChE4ER2J/XDKJRBSA4v2Pu6Ny30/en90zXTG2TS+PhsW24rX1aH9auSVJQwoexa98M5vqmnTLqJ98igggtnRR2TgFBmY5Z3lUSymll5E4yWbUatebC6uHJvALEYnO4PL57kftNralraPrhl38IUW9b14WwNSfTslSLVm3adejUtb3hFky2vEOiMVgcgUgiU6g0OoM5ZO7nH8zKJS+lABCLzeHy4hsECUMiFMMSJanmjij0L3PAZjMQ/yyMXkIk2PTVn2DuTphxC0aXO0SiMVgcgUgiU6g0OoMprwCx2BwuT9Ad3gxXw+5NH+vTDkg0BosjEElkCpVGZzDHmR7DysolL6UAEIvN4fLiGwQJQyIUwxIl6aEMrKmAmrrGptmzvei2hxfCHRKNweIIRBKZQqXRGUx5BYjF5nB5gnEZjIOKmrrGfg9x/UCP3/ZFiTtAojFYHIFIIlOoNDqDOc6AeiMrlzwpQCx2HODy4hsECUMiFMMSJWmr3572tKc9K9JM/wRsPAMriH7qqhWQF72uh792lOMLRWJYoiTVbA3eVBybVjsaINEYLI5AJJEpVBqdMTMrbvpQfwe55KUUAGKxOVxefIMgYUiEYliiJB2XQRZU1NQ1Ds2+9BhkBlMMNt863O19XrdnO6ipa3wFFmewJNO/JnuS4wtFYliiJNU8gS1uYKcrmrpEmXx3zkoPnDjsVbUrUP8sg57KoqauUXnYpt3w3YAsdESiMVgcgUgiU6g0OoNZMueDrFzJny8oQCw2h8uLbxAkDIlQDEuUpC/ZzU4VZbVyaTeF8NHGJnpgANhBLOPz7d32/90dINEYLI5AJJEpVBqdwXx4C/IfpYcUEGKxOVyeoFXqjQo1dY3PwEYzsIOeHng05k7/rdDTQ+B75/0wXaw2/1zlu2o9evRYgcHiCEQSmUKl0RlMeQWIxeZweVCuDJ42nwAsRAYTVC2ECYP/EqQ4+fZrtNBsAYSIllNAjrkW2U9qPmABYCFgOWAVYC3gJkAT4GbALYC7AUQdgKgHWBRd1R1JMywniJKsqJpumPkCsmzH9YIisMsCAAAAAAAAAAAAAAAAAADogjDuBoqKuEAOfAghghgwJFCCFJqbSiBQ/qcewAoCIMCOwBqCEYouSRDPZOqWHx7ebRS/cSs6j/ggLn04in1VJeGoF7t/OIb9UHq8IVQfnIq7fzj1ha71JUX75tt16NSta3jYbSWt47ubohWmTdBziV1MoHZpjIuQXJ4iG7xrsf0AhUX40O3V9dViCuaNoScoN9fSGIRbA6Py1HenKmgCUy6CWBAJDNCdaVIycs4ksCGEOn9mR9rTkkTyE9DtsG996AX3srNNFuFu6EWJHSRs6MLOAIVY51GQoHhthACKlwSN0CBCaabQS495hshgG1cjbfUyI6XyXrJ0PPYXZ9PRJWV2VF/3echLkmKb6+cQRhIhYW5HuElWsyjDMFVAlKVxjIbxrG4i5jcQEurIFB6Tn6BkibDrCwMX5gnzegu8M4FYXB+z0KAzRq9RrpXnDFCd/YtT6s3KJniEkylQu5pG6cQNEYneVVNZmIH1oelklAf2YahFkiUiqsxmWQK0KPHRVDwQrVAFtxwS5RRQPi6mxZRnYEMjp1wAL9vBPYSh4H3hhYL8SqV8eeVnmyBPWomBahPzW7JDakNQoGhk0IEnmoU3c2UF7JQcXHKly5AqJJuK5uaCb2QdjRR6ZmopnKRSYmql+jTpImV5ZXRqlJlhmvUy2XlwFai4UT2S5XQKDCavi7ncYCqbbJ02mAStUDv7Q6Yysai+Yn8j5/PQSLCpJ1Ipao7z7huUSlMsQcF1UoO65nobTRfRvAPNdhyxKWWAgxJlzrNS//0XMC8atw9e/cmrd0GLLdp9bq+/dDruXCrNBRBoF/rN5oKRGEFmc4U+plzhq4IIVJ8tupsgjDJqjU5vMP7FLG8UzuEUpdDoTBabwxNKIBiRqzR6zGjGLVaPPxAMNcUSyfQPwLss3b2DM2Z/RunesxZTmmQQAPVkzQZUrw3kfBEtdyxqvtvVgPwfNG8afE2+4yb0x10B0L84DngSAPLX2g3g0IibEYYdWzbgRt1xxYrbCIAfD1dFDEiq2Dq1nSvUm2/FkATUpYHuTKHyGOTT5OlkifSG3Vao2cVr6d02bFz9xq3tBtNPxQhRssXYb2SAV/LhvW7i1QQ5YH3k7eBTNsebLWxWHSgfTJeBrBJTKz788nEYJnKZCjxglySUlWnVUYfraCM0Q7PcxpyFs3NOzssVchXcodsGx+O36+8KnPpkEkCOE1boBW8nK1NNEug2ZiPOxNmCF0Sf7Egj/G4n58L4QS1fK605ILBCZv8BADjx6okVJ7aciKMS5F1JJBF+PWwDBJALmOqwG0BeND4H5NFs8tG60wf+8LmTbvjbn76z12fOecdX3vaFd72n2yWXfeQvhJiEjIKWjp6BVQq7VByngAxBIZnC/cB7KvSD3fa57ltJIOsOQuKwtepMUW9Wcp75HcLkcit79zhKa91Kb49/ue72vWM6XLPLh7qcdsIZx3Uad8g9DrjqcBgcdcUb3gzQ4x+fRIDX3es3r3rFaz4mQKGJMIRYUhpKKmoWRiZmcg5eLm4+HhekicoSka1AujVKxExQqlhcmUo1/c1lzzTVNNNN9E7dlOpx0kyCr7nTu7p7BpupjA6XP88e3eDyTwZgTUL0Y+4VB32QWTvQbQJk+e4R21z+sUgtaS+1ym01cHWOK63MsLu82najcZLWTmgz9R+kKRnlKy8yQCnWIMtYXb9JA7Te6h33LXCSsJcCV4ywwHDS+DA2YrIZZk2uZ9AkoGE3tEYcFpMK9FIzGIOIEzArSRYsqr00UgYY54JltZDvLDybnOfR6ASCUVuUUfeeOwrh3EWk1gqfVUP5MKbxfgylljRi3SFTBQWlq6PGQ6Wug/EqIlC9BjOjRH5jokRVzGYOBC2lu7IhpEnkx4Cn0GfGomcWYEGWAXNLe9LV82dURdiY8gWbnqQhV6PdCjee3Iu+l5q1Eo8a8mxMzdvH+4lut63c1k6Fy8ffcri7kXBRWSMgy7l1hovX7vT0q+rh6kY5hZqPMHFBT/NiBCT1PupiFMwq9WjG//5XsPS393kjU2piFG5IXAk+Yx+4Q6/7BgjtmhDuIpdI7d5hs54wtEw4s8dTqMQPDNWfArrRKS6MvZb/pJzieNkQUUgFFOVX/bAWGJTJDziDaXfuY995Ts7s41lKwo9yY0F/q/2/QjG+5chClVfgNzgTOqf+uNZj0Bswqpp/Cf1Nl8VzRCl5IRhO8lKzi0swHpXHNig7lSMM0h67q0gjEB0qmMErpy7h+LguoUqmi4oQCxTQidGxbHE9vOShOtxIXEN5DR24HS2t1BYToTho9RyIaclNXUKnWbgrEEiTyvTVLzrL2YnKozG8TnEYIzR6J+AzIJ4sSustkihFlIwijvW6falTNuJYljcZLp7pU3mPtmA0OkNTRvm1HmWjXzS+XqvAASRrCel2m9OW8WrjiZ+TqLbYsu5KMMITSIAjYPciHX8CCESFS4260NnNHahDbf3LGpSkrsQ+58xzmlGeajpdtgJ3hzyBOiKyBQ8mJGh7R5mPWvJ1UOLuYQPlCGtcG86QPrdAX/MKfG9ej+qB4kqM7ogQFuLQS9MBC7nrEWs6ZH+HotvUNc5TMZ48E+b7oR7PFm88YsJ9E03HMIdGX4mIQsHx1/7irOykER6O/Y03S24S2M+2XGzvhPPcStDC0FV6EszbM/Ud1gAgsbi2xxLhxocW+vI9JN5YTjinEJtKwh+f4lGif02Bglbmpd4C59RBVo0vKwt3T66ekSM4gwIjlKsT9L6aGKwbX5llVB1/8l1vT3jM+TYK5PNzouzp8hDa0WLza72GqpZDOuYcYybM2vzkVEItJqE79Zz9hICTuAbdTFq1lLVVftrZ5G/Jrkh5KTfufKJ3l0/xupvkKjJ4N5z6IsIx3QqkM7yBZWgCDHq3zmzeXJwP5T87HoxaRAyygu1M+9CuLcmPTd6xVU0nFwt9GqK05MrTn78FpXv7ewK3hxxRS0TezQwW6UPBzXzUGmzIFTzskVi6wyUlbZrQMU3ZY+Za4/w5qnNn3iFx+fXFJDDgs6OrTP/B01b0HKefl/l2VbOqYlMCIhq/9meoNm4ewsDohQ9x3qcpD1oVZRD2M5lDbocCCTVBizKJo7qoEEL/OGFYWKMwviscyTVcbCJdfuDxPIrZJ4U3u2GKdvxJq/JNLazGCb6WIudil8NPmNSkYxYSa/0tkaHaL9JRctYxE5vgbSF8e1ECRyTdxU0ODWWnczZEiA2LOfmOLnYxsbXpBaDym7MVqRjDtl1T+lmkf6+Oqm3stHbDtu+eFMfdp3k2CNN1ORsAf2j0wLcu1JtUaY9dTMw0vr/3zexVaae5m9l8kDp/5/nNYUWAE1nPB9X6PK3A91fWCi7TCfMzyWJMX795xcjoNdbViyHxCJc7swYU03cJ82MR0YZa/DXEm7ZwcXMrRrRjO4n0ql1k2cKz32FUrAoWZ+fje+wZofrlJpCWTht5+76X4c456/lzvhoXpcfQYUc3MjyKPV7cnOaRaLvlYokRKs7rO0F0Mn5OVDm9bSEvsxktoqMKtUNATaFtC/ma9L+ogam8XpctV1GlH/FHixWIlf0hX6bXU6PSST6hl+YjxCtr/PzJi1Bq8p1qa2iQ97Cz+EgjHYNvF9c8ocSnEL/X2i/U67X45ADrLHl7kzT4zB+2J8qrLf10uEegZ+vvdSVYPC/faBoeEiRDEzkRTxMzk55KcjY/LmgW84Dv55e7P0NspGK+DrT9trcSJBWlzAqjkoBLBaw+wSj2eCqhxL1lNsQceoFJSyOeF4l7h2fYWZ/KN3fKI6MT8260QIsJsIlU9rl/w8UrnnZn+pL5D1pXjms7DtHeIOVu8bhpUW1Sz771uorY31wjx/VlQqWVqEBprWNQ4+hfskO8hQtGG09ukvX0ItLUeFkh2zqizY91O5ceuUlV4y/jzZMrtn1N6BZZnpWmskPYNF7NLVV/Tq58y6f1WRw4owR589wsFMlIahl2BtFKC30kBrSMRTXKD6joachijK3pLh5BhddQpXLZI4PAzalK+nSBLurZ7lf4J5Lu0uV6gw25Tp8WstV+1gBL5rElu/b6KDceGekkvxJPJSq2iYLs9NQ2ZzmipmKBLzPpCAmjbC3YNYauBYGEzgQno31fG3doKPdokxwZur9Hm2PwPZrbcjPxnGmKNG+IF7ciQqYNpZ+Em5uwkdqpoRGamAAtTU5D1eyfQc3FdNHlgEQfKl55z49g3orwjRv+SPclbDeeh3LOQo+0Uadqy3ziA3fsNlCkmpsgnOVKX3iKntdB8tdsLM0JR8nAbg0JU7yQKpwrpjVNCHuCxY5pHqllzMe2fjhbEj9RGKFQaPSyYpYLMpOIdDW2OM+oztu2ISJO+NlR9iRs35t5wk9PM7gbJxHxGcsUv7js9L552jdz0vWLBIMGakoWvE0/5GzgX7kUPLliRS3z+0UxNGAVk1aQ56uHDPc/MkRW4EbW/70X/xYL/sQTpN/5pc2RYrcM4trP1GEPIhO645H64+ETJWdhliZWJm2RE0msMEvp0VTbAuu4+261fQudVrHQb09mdjPCJ920LEDNZjRM4tlnWvVLgiH90tlWBz9MMxus6IaQq4cN0mMvx9YGXDumZYvT2mBsDbxWEmUZHNQWudzhhvunqGQtsKsQGfKRqtRR6bH1MhRYYZ9KqWedCHyErwAjhNZnIpGnW9oKbu5axS2NAeW+XJdR7Ktm+RdbLUtCAWC49pt6FGin8ZjsB1nAvmSlFaTHUMk+CRoTln2WFTZ2E43SzppUWEccJOYPXC6azSdOW5YmwMm6gm/gs3m19nuUN665UC6HYibxvMa76Fcw1a2W2CtAekzuNXtsHEQ+31rmQ7WFdBML3ciHAmb9Pwvt4AJz/5/tWGu46PGitcbrg1wJ+55pbXO1KZxKbY54nm5t9TyzMZyA7UNWnZOD+iUzCPxainFSF/9yTTh932Bo8SBgp0bt6dEp7ZlTDcPp2fZ277ObIqnoKo/9mf7+4rjCE4YtvZh6STqtWdKPWSht0y8LhfBKZtucdFV+79/UZCTSBKoSJAIQciJPf0KG+zFDyG/YDFJgDJ25Oe/R19w71kFyOLI62yAT+FgO3qJgbKbInHxjWNgLVoXCDhrHXvloZ9f5jq4/GppVomusP8ZF0ohC78ygxUeY2N6a+JRHltmD+2gomaphakIuw2agJMgCZX8/dPjMlBRmjGQwRBrVmAuw/HdtLK5e2DTY3KtPceS6dXt8STlm9hkUkFbSgRFbyrrblWJxoE0Mflj4GfIo8tlCEJtqGdBo+i3j6LhMEA4JEVnBjcqWl8ui7R/S5Dks+X1gjnfeHMAjj2oe6c+OWsoo+OTNUfRC8HQQPR68dHTz3ih22HHCAfJ+R78HLS9RXqRYGu582/OcFzjgYdLfT+MveTiC06wkIEBeMryAVC8/4sCXhEDSYTQnnYENE+1qu459XezXWtUlNK1fzGxzTYJy9Vmc4ePpKI24tGql8TMeBxWCRScf8ccqXTP4PB1Z738oJlJlEkOzAi9dbmjSGHSq2PsKYnR0BCW9rcuYxk6Nst9qVfS3azBDUiccsm/IbUo3OxGHtL2GdNtZ+4XYyqViWiqHbaXyDEBCgIOSFyeE4DF544szB9ZkNHC/1QIPRJ5VLLKL2FGFghV1zSKeWUTvuBxjEoEGQhuYnQyGDuWbslYXTyxxiTiR9/1yI26RROKWOPD3OvVgCqE5ZcBihftXrIFDksuN8jF4QuhySHKTZwo18pzYxhfZRazoznNkR+2Nb2BCYXyHqb+HsQ4sVDPjRXe/S7NWo9SlvKXijvJh27hThwaTSJwtCxyDC9LMSdodH1BzLsagmNyqNxuIo/dcW+kESowv3wptvQgee5WNF0o2OM/kolMaRU46J2iALoXEsCajhvtwHO7JoBo4JLzkl9/yo9M7IN6j0mWG5TJ6yCT05YWskEzODv9ygo/Ji5c52RAS4AgywF0qB26KV1PDMNibm3LAlAfyBzjQ7xKrCf2bHn3j4NfFoxPtNXtdW+E8S0IoF1r0OKC8sUaY9XPh859t566/wLUeyHX6jmR+NsYA/kA6wdBsZPBlXinD4JAhrmQX6KmRA3eDdydZhTU35aRa2Uu3LneypUIXUlqIBcUJVs4Nue7MfcvZ+2cqXSP7+Jh0YqjHmpq+fJ4an/m5316R5vFF8sby6UvjjZdDsaAJkwFT8+HP5jsXRfQXEX8gD7wQY4gglqNGaFSVgQcE2FlPHnHnmllMsYlJI0WtkzT5Rh1TH7JEmLqyyZdn/vahQPwcvSRv0gGpjmVqZLNRWz3AH4FFvghPLg/zhF6pgus57YN9ckToiDP1PBnP5FQjqAMzcAy5Orz2HbrMZlIq7bjsEZCEaDVqFUEoOCIf2QXtUtDeo0/KNg0flQIAOMARZDW3k7aGbsr1yl/m5ID3X7mvPHX45GFVywan9t+XrxhZOXJIbVu+Tb7YNMXy7Su2g7yz1IHrxuErC68Y9/18Kse08uVVL4Pkq4PlfRfOq7aPUuOv3FeePHjqoOpBeXlrJxCI4CUItIyPLFdC4KvVudtx74uq8vsvuvmv0NVqE/bM6ofFTzJZT4qbmX69oPjLKtJOyi/FCiM4u4Sto1IwDoeCcTNL6/HrUzct9QytjM2mTbjypEBJsA9FdE+3tkbciu1ptg2WR6zCJcEgYSqWB38/gU8yPQ4GDSk8/NFM+RiQIw1d7zF3DT2T0JdTmjRkNltbf2YVOvnCBHOUDWuTQklAKpTE527pO840UFsR8AiBi1e2kn7foxmk4UGfWghpM/W6PDgv2qOS1UOaenZ17UjhaWNGV8yQR7lip0CEWLDb+rBWiUQzQtB3RsNXv6a6t1m2+Qz/p38dUEeguorN3D23VgeZPEtTBLeEI2aarT64o7q9AxEU3f9GW9SgzUiRjEYjSzdLAZ1gikPSWMlsfZSyUt8U4yLCTN3s9t/wclJX97mHz/82t8Nk1jVvRmkvkuFpYT5OZ+B8PsNMOEYsDOYIToMGrPEFC5BxJLYACAjGLp7Shyj10b1fSFwSKeRNcVF1kiv1SiXS+mKvxlciKl8nzwg7s1alqmQ5Jc6GHxn0HxNPHNb7tZDCj+t1sBRQv0zgoXFzTLjH6zn3SERL49EIs8AUhLgSdLVgEzwLfkdZg5K+kaN+7UbnR/w738peP72KoxoD94h8i4SRQNWMOC7hC8ySJqtRRoLzKBcJYgZZkMtxXgP2dw1YUjrsgJ7dwpEW9jY3F2gZIKV5vbC0NG6Fbd8UVy9ubHg8+3db10WK2qKXkIIyM/TN9n++4n/xmRScJIq0rOezJ0qryPvrSufnkPI5UwW26jdpFN/3gVfY+dxYTXmqvlhzQ78HJVZTDtXXka7i5WzgWPHOWGHy0waBhw6tiM7TqZ8Fo8SK7pff8pWcLqN8TyZ/QC52Hp5d/NHn8Ic+ZcUnw7vsRdVSkwlWOq3gAhHWSKrCkKjIs+MlWu0v/CT2ewWQrGlC4s4rb9Ppr7JpMgf+K+l7MvkH0gMfB/A9kJVeHfh0dHqiFa7hD4LrRINLJYJcOgPFdJCov4MwEZVSW1dGo5XV1ZZQbzScrKo53dBwuqbqZBlqVvAFZhWKmlUCPq4A24i1nyyYxHq+QIqwKv/qW3TapxyqKzWihqpCkLDIs+Nq9WvkH0mkH8iPABL5Pxz4aBQ/BIhNLjxQOFTA6pXcMejvgN6thEWI2zf36vq91ju57NX1XPkb/bv2hTKLP85bf0udPHOSZQg5tCqvQyfA2dfWC7MaM5oQQiEZIgxGRNdn1t4o2lr0Ug/qZeFOPod2VOO0JyITBrJ/P1N54VBl5aHzxbzz6f4ukK+ILp+VXXSbPHHacPuZJ9n0HfDvgr0x5gjf3yEtA5GOUZHr/Ph4UBC8OZ76Bu+sAExx52tVmvxGFUi7dR9L0wDZJJgFg8kwZYkspVJ4De/j1Hv4KuYun5+5s7l9D/0QX8sccbuYO/A1bBT0pFAOal4jLJdbsZvX/oh+Z15lsfw+K24DBDIXibYnD/JN7lJ9zUfim4iJsL4Cx6qun+F/rXph90F5e3wkjXSoMGMhYnJTHKhdakPV8Kr04amJPXHk2nronZ3pPVOTIcyER0XqBpcPUqlFSxAj0YiAN1Nfk5aATZplo+9nBWsvYFgf9+fwZ/qJmGXkTg4doVD/3gm8ECMod6MNoF/nfqy8OIKc17L7tbNma/dns9p9s2Z1l9noNm3PLMW+rI0z6NZJiEtNF6Ni2Su7HG7TY3BLGwytLCq6FNTMKp9X2OitjiqCovWx9mHEHliLtLYj64NBZIM9btbKAvRYYe2lDV3l7mpd1P2oWt64UZdOaGWz7GIRy+n7OMidgoTYQpeY22g4TzULrwf5tcx1bEqGUuu8NrDqb77rk/zuJ0yoq5pJ12BUFhcnM7UcKl2rRVpNgvlfvU6DLDq5NELRYaQEgjY5161ygU8fQwKQIKFC+5ICEgQ5URclokSBc9PzOiJHADuIuOrJO24e1/EESt52NPIHzB0dFi1ijDoCAqzh5sr8z5wMJjdBJ38Z2GEpcLl4qqg//o/A0HBuFXFR30aS9EcK+X3WztsFDVeE1z/Ycuo1LYMvegr0xR7WAqebC7bn4QuhVBJaiONaqdSG4nJEMuVNJrMtT0vcAm4AQWqjXQIJ3y+U3vXcvLu2DtJblQrMBtVt/G7joruhAMRuPQSgLA2GrEtTPt8T1mGFgoV1ANKjUIJuNNITkJQeB2+wZhxX4lKInsDF6VXFJJKECpXEy1QhJY6qJIm3MclIyrIW0qv+3qrvEyvaxO1bkOK7xSXvlIuB44nlzytVz2qX3HnijuZZJepWtQ3DOni4DZy+SjqlIJGQE917DdkgxQ1JzdG62oM11Qdr646C1Lu/IL8gFT2HnIPhcEMCuWN5Y6WJ7RmHqWNBI4thZDIYmInBajEGE5stpvHQ6WZFFsMetz/KbeFzs1yOH+T8FtN5AzbNaPiYv31gu/rrxzWaQUAuMcQpu671/+GXo46AQsBzydCpP27D6HSU62lvalYG6J2rFnP8YgVqVoj4a79BpzQVpzNSHs8e42Xm9Mp6wQDBMSuin+Gs1MyInRdmGC1qx19SFCOR5FGryK20aGmTRUnWU6XYvw6dyRVir5ssOiw6NHx9+wIBUlX8asVBu8y+H+b7AjwY9nH5AfRrmdGEICZctn9cNj7CnupHAInKvTXPUDHuQB13roo8InfGpe6+s8twIg0aPx7VtWxQbrwGX/v3OvymgMFJ8Gzb3Xanc5orbZSs0zWYXfjirt2UhYm0lW6goxteA68ef342YGOr8uEFwrkq84gGvP51+qDjgeFr8FVYeE34z6Yt8BawgAE3w9LEdng7aPquzDr+wcxfp1S8mZA03GtsqHeI368rqHzLAQnfmQi29D2FaUewWdswzQ4M5BCciS7QM8fbHRTyUHoxZXRMfmACkTM+MbxF/gDpn0Zt90dXTGXr6BQTl0cxDpMdKEYel2LKvklXcLkKOs36eZ6txlgBJAeLI+hd/n358X+FlePwCvij349vpe+BXu7oHl5FerStKF//j/De2yLg/y29sScuAqjE5YFCxYK53qG54BPFforsP0zzZud4BufoZ8uTs84ES4VlAwOlBZWlsmWl2RveKGQqjUyhUYFRVkluE08qAFqoeOb2yvJp1PfajCkd1Py8rBFQ8f/zzfLPjk8hMLBbpbk61bZq8bCK5/9b8P10T1tzJ2svbl6xdMuSc88HAmoCCAAiGMLr8GYZe9w+7H3cAUx93GF8s9dGMD1ITkIYm49eK7LhcSrwFhUoguF7KHkSbSC5GVYbxJyaK4R1tTM7uujECJ3jjWgj2FyHLfiaYRxlGKvq/MIQhKKzEAaPgOCG5ri+290A7YZv0YgAFRobRpUbHJsN3Vs6unoaRA14tg046U9U3r6StYBPDP2ssIHk7dvZjIO7BZ6iHYuuBkmYDT1Y+sC2dNHID/uRdEBhVeQ41l4N9sJs6JYyDx5J10Yb7rgaPApD3x2L7hvQAwE9mAl3Fr+5WrZV6z5qq18PbQuoKbbC+O8pbAu/cXv9rMTn6ud5/QLwRb4UXx7Am+MP0uyIBSCyPTcMlwV7Lu/xWS5JhnoS2taNFduTZwsL3s6x+Rq8CtxGpHkP9jj27JYYOz+LJYTeGZrf6Vgt2yEd9B4VEmk4+zPU/Hl5qyqO3ePo2t2tsLecLYD5CrFR8c0/1ucBUtdOrK4537536FhZPzk5o7r6fnpiBwXK1wAA+lcAJEA93W5ZxSZxubjRaZlID9VrtU8jkH9YwyA2Scv7x3RXDaVYuCx7EPYSsfQyqqHesMZ76feRvopN4nIMZW7/iVaHQWzSPdAjacZg78XPajeK+8QO8cviLs2YUAYL0VGLOCqOwmhzAtAuG8IAUnUjkDVDAlHkL9i6pYfiHvlUV/wh10QyrOI+saPXl6jiDwqIWdglwyjuEzuwVZH0lekJA9aQv4rKLY1VQHmhyyXI6RymTqZ1BOGyuUDtAMUQpDGAfeVdfRhvzS5BQEd20AM5IDtlMpQgl4/cTENorssrnIBaSIVDIEAXguoBcRRsoveq3SvsBJm8a+o7wdyno3GEkUpBS+OG3J4SvO9F+g1SoE59tHblJiDzmJ+l/dlkAXlGsG+x00y63PBE7RaxOL+kVyyXnKhfROqO3FYdQB1qf32JuCq/cqakJmdK7QO+0iKpBnV0Mur+/2PYV9tLiAAICqidIwIAancAoOaVKV+pyaa5xTZf2+dMBESfjOSkJFWZlZY8kW15I+/nzxzLSNGUqdyVVxOrvv5Xj9Uz9XLtql/r70bT9lbU1rRH2jdtf+seFIxxcAyBIX+oGZYOdw4PDk8MPcPQSAQSgWa0jM5x93hqwgjlwrzJ7ZNvJj9ODk4OT05NiRxrqehG0Z2ih0RPiV4SfS/6XdQrMii7lOeVQ3WUPZW9kL2SvYd9hH2GfZVVs9+zv7O9rLWur94uXif+RqytP1OfdEWfLhNkpnASlLg4GZWTcpH9lh1lx9l/nMIqrMAJ3OGC3G9YEs4Nm8Kj4Vl4H36Cv+B/OAJnYAy+ww8Yh5/wC/7Cf4A81iwIgmC0fJP8bvn38gNyuIUNBysuVrysUCk+VHyp+Enxp2Kf4qDihGJQMahwtnS1jLcalPOU25RXK19X9ioPKQ2t51pH2pg2eZtBAbGGSCfyiTBRS7QTw8TZxJ3Eg8RzxMvEV4ifE/9QT8yflF+cT8kX5Mvz9fnO/CfzP8//v2cK9hR8VZhTWFNILRQU+gqXFV4p/L6otAgu0hQ5isJFbUWrikaKDhZdKLpX1PQ+Sv2G+kz9Cv0s/ep1bt3lhqIMjmEPQ8RQZ/AZmgxZQ6dhlW7SEX1WPwp4L28mYJkAsv/9fuOth/Nq77vlLAvMWm/Dp19LViVbC2gOWA6AKtlXOX6Fq+jEUvu20lZCwu2kQihy+QzILgq+LXhpcKZEjzytimWQGk0iv4koauwLuQyt/FqrznBGsDUO1vODAuDlzd70r58GTz+ikux9DBhRVRbcnbCQSvUkO4KeFLVWJF97TfuT2t1QU/P60Xbn0fxaMNJWz5JSvUZj0MsXlnoFZCON8qP1siJn2R9uB8TTruEiicEpwzQ73V7vzrfsheaMyRnnFq8co219ry/wOFWQyMbJ/wZNR3f+uNepDqDAOWN617QVpdskPVlAFG+mjIk9xCHTbu6EKe3O4UC3gLqmB3MOH48NO7GeDRtfAMn1shcQkFTpcfnLXzbrbUf5XKR0wrlc/7v6UDVAYCOkX/bj4M7vP4t9v3+QbxV6eUYWurtwZQZipKwTme5ditk+veGfaxxDbzOQbEEecseg7nyJAw444MBz/DCQ5sEQnzTt3YADDjXdoB/0Rjzq5aEd2EtcnQynfyaVKLIMknuFmjwtX29f2PDwNeZm2pvzvSoH1dpg7cZTmE4pnKzhYGXvo8f8ZGtiKZurI/aYvirtQ+kc+8snKSqLE6BTWgFZZx5lCmdeBz8FOaZ2+gky5vp8ywPjVLFH6tQ1B8ftfOsCkbk8fIdAjAT4uQn4+Y0Z0HrEDb+kr3UocytYwKj/lqHCNFKqxKbIOVWhITn0Z0IvJyq+n8loZpfxA09GallXqXKjejwSF7Lufgkk9VjkPZBGTfOjbCeop7ApipHdc1PEqa8XFnpoJVDQwm8sB7P4gOenxFOtM9rcUCNCuYoR5EKsawxuFynMAgdiuDd43z8HtMAj+o0zu5oXxJcnarCGh6SQv3fDtJ8YwHCEX9trfM3QpBVI4cm3ww9MPlZ+1F1Da1nA+tjyurUUzu2W9HzSTKjRgKQZtx15bUna29GTvNo/C/EOL5Jwr06RSBD3xleGQDEiEylWCpFCrwujKC3i+/mId6mdbG4OoFZNTCbJtOOfcdO6Qa0XCj5AqyFP+MEguau/HOzWlzdnaxNFLgoQL/6XaSb8BGeDuXJMhrkZewkWEPsbM3cRWRohyRDGDvfZv9lnm6evVPaIbtArKaGcNosZFDo/8kbSJlaKnjiDpXkMo0iWN7BCrdR45EPjklUniyv/WTnqmjK2mrzLLrEyRXDPEvbvP69bgGFtaA6fqsD+r9N0zcH2BRUOJXtNw8SsXRiRx3uVhFUH8tL37OePA70silTFMTx4t2BazFq6OD6ZDSh91WZNNij5RBjUtvq//30eodk9kfFXlgIpXHeftrKSDUyLFLeotEaa2vfkaNM5yxFUxoLvrcu8Qexk6HniovlEQZBMx3uGJEWJxVbS1O1TKa+/J01JIgcsux0ROXe366kocoWpBeEKRwtsyjiukZlc/iz50UrYtBLs4AYQ5AtyFo9EAk6VcvBr5wWZinUwcvZxprlHC9II3aiWr7Bj94UbxwcKpdKx/1lsXm6K6sjxzsPPwfzYGShcXV6KcDCaNLgmfCelCLLB8mmZtCKl3zFhtYfJDJPk5PXdzv5tLG880eANunyclq6aO5J6BSqEZakTyvIl5gl78ZgQUcQG4ygRhEXXqBDNaGLgVTRHZZWDAV4F6nAIb0+PzB+wIoJ1O09XyJXsUDgP1nqv2mPeHK3rsV6Z1U8nct+P/aOBJ9ia/l6ZySBtPyCHhVVo1Qu/uzgNKi28ZusGMtj7VXQI94ZO3lL49a6GN2etAIXXs38h3ToK8W6dEj1+Ltbbq/AMXjZ2Lh6Z1hzaUb4mDh6Pu7XL20AkWMkDK3gRQmRZIahiie9Gi1l34qHOTrDEgATont7CiXYXBiwBWwZpI7v/j1a7Ku7RBHTf0V3ywuatKslHt98WuAR0mB7PAYgDQwLeZXH/v9Q0kIrkTKScS/UFuhNJPmf1BTP8Z1MkHYyRSUqXZsY4LnC8tIhgNN5DYxyTOxHJJ1QVxSeyixWQlxfS9PoNzCtbXuvkMwnMORG3WOnQWVL1cYSoucasUgJedDiDU9D1e+mCqgQHQZCXlhpgmngt/3IO62MpJqEqkJudpGDiRAGbNHsxXOaaOCyvNA6COXjJoEf8ylb1rjh3TpNQMFhIE2jEzeJTjiUnYwmqJdMGQtfyNYUwCh6RbtX5nNfbFSjgOqQMinZqce5wBGFw4mShvWKzM0L63tjEWSJWc2vEpz4f8mQVrkyM8m6xELEbcfKg+T41Vet6VbkkoBYoItOkT+fR8Ry91S3G4+0l8PwmsUxErVErpMVFuKfkF6sTEww30fJpouxKBhOGOH36i3mJmFxIe91gmMvh4n67nsGxowTFGk2VkXjGuH+rQllMnvfYT1v/MyShYAUY4l0ybTr4Gss7ZUxk1BTX3K3SKCHc2bjcPGSP42pGTIGYGCja7++aCk/qVBEeqNVjntPUempuBWXUG/QYwRl+ktefNmat+oeLGvyeT271yMM50XA4miPT9stuNfJIhlVkibHFlZsaD5qmf/iZw80lUqWQE+VTIM370975LAnZq9Nxaa4h8VNvLfRqIJUWQNZrrnhP7/gE1f4wcM7sfSU+2C6fdPdqNZIUTbbBcz4aw3SORTH/yJndG6PfDk0EG2+YTm7sJ02Ul1Y/zQE6qDDwIuM5INQJmeJrzR8jQVOTvaSn7VL/oxz9PwIc0x2yeavPLF3PpDc+4vfte6F3QDd65O1RlK5LqZxHp5cIPM/SeeuPZX3Os9378UA+PzHT+Fg+Tgu/cCAVdo2d4Y2A+4aPvz043LuDE0RKRxXIaLxQFsDq1YZHw0cqel/qQLP0qSPH6yauHjZQcYKYSDgHGRv+YcPUZEnPYomjVGEJtnaqpdDqX0yOFDDllAKpbDKptFNUy2H5UZmrOcrR4fCyLIdK60+4PVrmns8/mEjJUquTwMiLERiWJFmAMQcXdLm2iYYK5JbMhpwM86koU4o+Ob6zUl3kyY4mQrFoPrkgj4+h/TtVzbmSr5LWD76+Pz5gVK11raPVTohahHTCWyczOjvqn6iJxtCNFTJuR3aXKi7UjLjOunVyudDc3um9QQ44fuB4ja02LF+WzaBy04V8ncmtXGxI6ITUR6JVdIhrL98VotCx/ifo0h+TeucOyQvBlPFM/HYDbKoyOBgKfazYuGxk/lcZWPgEmiRTUzUgSoSG7x/57HNXfZvMEgYShk+uOp66Ow4SublCKgcXooYXHpsMWSLnTY7MlCN/Y0YZ48P0qIKKfeB3oyitXcoCGh2NI7Tp11BII6PvQYBcvGQrFKRUctrSZDrw1gRS5BFyrlLF2tElPDKyee+fV42J2jg44wnjP7yi8YamHtqkPC63ygjcnJgaiwnzhfLE2MUBwmDlyQ9Gbw39/trtXd+vGp8FuJtPwAIezgvZ+2UPYCS/DsQQVEW8B47XB4I+u8tisVt1Nq1O91yUqFQfmoLeVDItXMHc+wVhPoEaTULVZcRqUAXd5CipCLol1LL9uCIOpWdkfJhGCxuFq4PpNLaz4S55YEKa743YZouU0grZPjY5hfottdGcqxY8hcdHTwPyS8OAycGF07m2g9rGZSrbETLMLPeBICo2Xyj/mGeq/3SHefynoYux/xezCpbYRQoWlu7UgSJP4x/1oP3U9T6HzKFPC8emh1DjfF0LoylqC/ddzyfosFsnh8IIewIQmnQVcH/56WhgWHfTDo9typEW7Qe+veilNTRPa3ZQ4eBvnezD1eN5qtPREr1exFOPrlciY3fPVBiRFY30ar9fsbBoGRynUu+t//pMrMflinPEedz0ZJ2wSq0MaCWMLUpaznKVC4HJmE0n8YLjKkfFMQaDLjNPI9Tw7SNVZVq0GBcepYDCXjhJVdX5sQobMozi3pctZ01arVRm22pdsK/KZskLVDYceRZl0IsgcS6XKq127mcX5WXOQaUXhIMZQb6DBWZe2ofLtfkZk+nBUo+gPo873qxtlCl6Ro+a5cjXuswWq/WrTskGDXNQRkY0qzT7in+SivWk7S3AiKqhvHQaDoB8kUihLOKW2YHhma5BLh9L3BmxRSJr4AqzRm3QyqSJbgWymZL0oNWKnWSsf9SOuY0fwimzrJjSYkpdvjtO87mKa1g+v6W4rAoFvEhbR7z45DsNxK46p9tX6G2pNFpb6ogXJUX3K+ZacWogY3Pu3qFhM74GIpGkVbXZsnx6Tzd7QIO58kKw5E07wU1BTAYOqgdmu/mXAsdvSYHpfNJt/QbgV9t5//Vi3J5z7gB3TNx+C0B952xPr6/Csw9Bm8jg4jWHQdyWJJT9HcZ6W2aQODwUI+s3of9WPCcoRAdHdVFdhmBRfWWigB+U9z1AP7ifwzbtNtedbl3nHaXmxpubst2LZ0n4w7F5nYr317pJKQl6DXx0vcE0B4AQQWQNcOpwcbo65eb/dalJ7+DDs/j6MMUxzYT0RCye5VMF57iSY1AyLNKVbE7J+HxN6c5GAY0g4XASKKS5vpT0uXBAkoWSGgVli3oc0C0QVirRuKdIGDAmFdJ1kLrEjPdrSqTd3lyVJc2kqTpjqEdvzT+vxwDzqNFNfdeZtUZNTOTbaSemCPx0THjhvHr1Q+Za7qk35q49ILNJv5rdaDRK4pHwzhh0fNzde43m2d9bm1yzYQEzLHtP1ApPpNNq8zqRTbacOd19v9FcqzM62cOApZnl4FF4HXbBVr6mAYT4eH4VagpGiGwpgRj/exz176e0cIzB5dUzEf2obmpoZnOzXGipAyI2JqC1X4eL7brLxwyIzspOitlThpxc/ABvXsL9wohfYbCHCpBzCrLDS3VbYONljnL70kRmZpHmK/Dx46JOZSBg6tu2Pr/9+tUXpwi1RKxk06lUAmf6KiAmxDbqj7w62nvhsSuqa1XHZ7HHLDB9vCjedDiY6xKV/bbQfZqCYcdvcbYVOVz8e3KaOWHQqQ2Q3wXfpoJS+DZ1en5OfTMJierMQdj7M0VV0i+eaJPVWcbtb9XuVkKjLYvIsZItd4kY2z/F6eljavWlq1IWXJTmcTpQ2ZSSY4NvqAYxSUplyK6vhoMXxc3ceMxiS6ldBLzy1Pcq+MqQQ+cglSATLF5sIUsLltPMYCl4npq4Fw2GtRMMfbmNXJEeBy/GIJ2Pob2PqcCngqB4jctpyNprONFRgpFjU5Hf+2MuIlGP1x0I4UJk5zwul9lsU4/9+IQwY7Ghctcrc6fY60bUJDXWBlppFCaKO/OMRwJTapsezvZeVTgA/dosnJXzZ2dAsWK/TA6jGeku04lje9yeDNcQW7SCztTCJUOokkgqE9Q6BmVw8DOTokhttWVlGpMo4+LcC7JK8R92hHAoNmtVQXz++cO+YphVwUx8RdF3+PmDqySuBx0vJ/JwoL6S2VbQCaPE6FAukumLDEb+yqFHVi4wdK3mWF0gMPlVDYNUjnJy5+AwDDdqtb/xoQv0+pBdbjr2vDfdZPoYDlAQKAcPVg1WDBaMVQOqd5swwth4bFz5uEQUCaKLjvKQLAQlckHQW1Py4buBNAmpiyay5kyoSLm1Yo721QLxPzG0mLdcMEwFWLoHsDnpaeZusnAy3c6yYIyPQVcistUJGA/YzbRQLQ+eyEBZojZdSuDhAtnonPyhMq9QDvdhMxuK4/LoBTcLvF7IxWlwc+6MECst5lG9qmCcLNSh5VfzsUhcIXZDcEejEsAKXraA8SFzDTR0ymFgSqHqZ5pFTmQ5alXdNu65ciWS/txxb5xDJsgXX6IIgAi/SJ2dVRhBMYlKsSDiAliW5wTQI5Yb2ajls7Ia9KFSYsRGmcpR3RowDsfwsL9yOF6zRMewwJxUiFie0IyuXc0yfxc4v4AarmeslESx5RbCRHS6itCNDtNJQi5oEEt0UjlIh6slcBlGeWljJ9msviiylS0Es2NJSgK9vtYas7WVNU1OYJkFzEynj4Hhf2ulclnWkgVhqSxAKVkhp9OoUjY72W6m7XJayPmdNZALL+cKVDJVXDfsd5uJRGmAkSFPIxKEw1ZhIeTUgrGEJQPT2krc7zrq7tMdmq9Aw8fSM0fBPiFBXS7KbbCnEAmREcSD5C3K4wqlS3r4JSKtDKei00VbAwEla8Pb4NzMQQIjFBLTo0KFEeUamdieEWWZarqMubEy74bALNdKQ2lrsl4jywYQgqw0Bc1AQZus06LKnqpTjcRlPuOOlXNBLtpkaZCTrYjwVKHohquJY+qcqDkcZJSKYxrkHGbjIhgXOlt3fA7WTU0zQwLszTWzoISO3wAyT6AdJhnqD9tJbp+X1gzd0oqBPSWfaeqPPDUz0czDwELeE1OHdEoPU+1SRxJupLgPCI7kL8hEFc/SZTGaBDnZZLGzpZ+zoH56yQ6IG5fn5tV1L8EGmviBW7b1jQe/c4LjfVsgaGxhQ69TnIiLMAZvSl2cJlCeWDxj0Mn7I3dVAVbx0fsb9g3DHH3h4X0bGDGZ2D3icdAcdzsOgkEhfdR8A5Z/K47MZX2Tj0uDk4dC3t8uSF+IG9c46ikJ7/PBUnqNNCiEHvuxj6nYsLb/kUzq14aBgyk27+lg89VxuZkmT537O1LwDd5M1PkJG15KwjJkDNbz2TDwwWyzM20YHf4BVwfOOAm1dhBHU3QxPzspOqV1PdTbpE7Hhurt8OYVy1fOkMtSMGbt6lCKQtZHoI66TFapOSab6YyBnwEqftyJRBCW2Sc0ojg1TO24g0JvN0jrw/1i8uhE/8NM7p8I6gnYm6S2A4XgTAGc1IWweaxU5nCKZpkD94LfRBmPZ6pGZfdxtF0lrGbKQuinWz/OtoWUCN+fiRb9QXyxSS4dGoKK94//gwdOHiH9DovielTFRJ2UfeAk/War/3DOtkPmQ3fblrxeuaAPCKRVGtmUc1KDnQJ2LhB7ZPB8fyNo5DciMYVgtJ4jQ2kJTBYPg/Ai+P8CuCrlkGkCiqnEkJLf1+waW+t5+zxl/q6J9Roz1XkGvCxUOEINIiSLdFv63hrCHidJlIXiucaJtSYiI06qGDGM6K3RT1Ij7BlFZUWjFMksKJcH7Tr4Wqj/vYEe0Cn0ufUOYIC1Oq1HRKpq915FLlU+iTjgFDPI5bP3Mym7fbbT59L92Afe61fLluL5Gtby0JngpE1s+42c6ZKb8Ydl68RhoNP34FbDLYhzwLYy5Oz/qsFv8JIiy5fnIo5OEf295Vk4pGTQl8/5bnq5pb/vYTbWxd32ikj+i0n+WtRKx3vx6p6d8KYqimtWoEAaPwjRFn4LhyD3CBowm4/Voh49l0YwW9zrYbsu5lf5XN5JkHnVILixx0fduAgF+6mhoEEN9sNX8ebKzxzUA9BtfNsjKODpESziN0PUA6Lb+sPMbY2/5OxUHgwfRxx/gSItiGDl3FniYX9YCPSfl49kgWKDCp8kzcjon6eeiROSaO+hyTXPpmmsXpdqYGvVqMMRo/I9odHhoQbeIHDtWIEtqakWmkOctdZC/Pr9hGHGosHkw5DWG3yk4sfFxZbaxLDbw2EXfv4qCBQTy7V6rEhxwwyutsfR+zUoMSHUbENxbzYZVe0eG7AJCUSuRLYoJ2DL9r1b1J392kA5f0mbo2UqtrzDUR4aKI0iYJfXu63AxwKxGGmpcfxGDk8uNuLqYXMfXGuUEPzrqjFvHqTKBzGSbepQwpCgT3foo0FXMZu9gJmNNLpYZEUDQba+ch8otBX2zCGsMtOeMtWKgha6qC70kM6aqMC+deSiGHiXW9JhHDr2eZVFTP8/rnLIcPSdQ9whrc4CI988b3DHGJS4Nxvx8o0W69CRT2Rg6Iy+7xmUU46zn5zi6yYfsDp8kV9eHXVhNZQMyhxHBuAE7bI7KRKRN8ybl5vj0JJMKldIKXEWlUkvLsb9rvLNNqfbZjcqxPRqlipyDSqrE7sC6gp5Q+hedkWdE0pLMafeu0FIUa6SNJtG1u2gzXaUnI9F4piZ8UgMI0h87oGTBJ5M4viblU5s7Gf3DMC4yDWHJO4fHj57KUtkMd/wYd7AI36sFFgFM6zyEtgvvELgq0BgOBFKjYbREUGtqlXAqMRD1cD1y8eLUwTQRXXyWJVAgpCb61PheqeBLnAeVL7cB7i3MTZAZ49tZKWzdJkDAqvUGoYHGDqnoktllhfVI2w2C4l8VUYjSxf80lqRGIRSKsNVYVE0ipH53kpNPWO8QudJLIqylRKVzxEpnIhcvrvElplyuZDLZcj/FIaVSbmcSwZ09uAfJH2wzlagmc3CxIl5DcWSjBnjjESQzWOotxWUtvK/2PeDivTinhP4HtS8N/L0vQu5SJIyrSMQcCSzU3wGhd2D5pHU86in7qihBLgkZu9FHoyBzMbjFbULuEfAS8XWMlBy+Vy9xTbV6amHfx1aaEMwyzqWjUoYnFmZ7A5MYdQrm2/m2WXy8MxSl3u1+rvF96nOzLmr7uyeu0AjP7Vjwk4AQ6QEx4gBl/+cOPnvLmaxV4tr+7jPHNB6P/cvuHEyU3X/bOkC2T0s4WZd47si2A3WqtHxL1VZ2e12p4+LZYlMRT/zeoAdUoFCVq4yUAOu5bXamTZclnQCKTfjK5rt84osQz6r1xfLZpkUlZTt9p1+8y7NWJ3Ta0u1axgBmnKhIZ2eph8mdOIHBspCmewf1VZPIDanhf5CCr9XNcQ80BhCf2MWul+Xhxp+85z+mGfw/Z8vJlsjx/Tu7u4EJknVs2DUYhlNypijIUwO2c3Uk/bBpy2jKzeO3jMW+mfPtyqTuWS7UBRk8HHj03bo6vw+s7t4X2UnNeGyOfs+SbyHj1iP9JwpWnSScZ2o20eZbvBaQvfd+xd3Dnjg8dNbV3e7DppjcB/PZaZY1HjRBsnB4jBbb3mrmPG+D1ZlZ9igK5JNlEPdvwE6HdNQWv4P8C8IeQYd9aNW/oXA8FUWd5KLfd7u7BLoeCuamG07NdN+VnPZj74tshDiJy5+zwIJjjcY0tMNknTar14gYNBpMv4aTxYsUU9ynBviLSryWoYBRAKIs3InrOVdNoUR0qXBHoyenD/LpT7oeGNfi4MzPUc0ObE5kXlWd5Po4KsPiKGX/AuLVZeaff5iQRd0JzbohDcp7rNPSAPAUGK64W3J3puOb9qDpm4oSvE8bAwfbLCHwhajyfIb3Zhd1YaDdngOtsLWSrdHl9vgOnpxDD6Mu50T245njpphRzKqFEm2l0VkN8NpuUqtTtcz8Ixn0CIuMVfXB00gwW9FkHW01ZgxybRXOWEwFPYx4/PmjQdyaHkqSAq7tMoVd5pm3WhWHoDaHQRRxUhKoUD5q9gHg2u5S0zKwlCksNzGNhiCddmsLUegSoJCfd3ny2f9fnVJa45AwUiXS77djUsngbvweBivioNPISGdLgQZDzhvifyCYvhn/cXdVDulsAy1PB05tqRFIci8Q0cXzF6iwY/iWaHhCv+NFty1dzkOjYXDgS6oToMiWgVzbAs9lbgBbPlKvgcHnvFItaqnprVZuvSgFdrhg+C0tRdOHO6gAWs2WeZuMQtj04cq0DPs9b3twCXeYyjc0dfqQIdGP/yUUNRAt6C7AMLTD5C/eBuY7OJxavXyzryunuYZRqIoiKgrErnIUivzPCVyvVVaeUMZhpH5qkMhvDEodaF0wGVwchrlzK79ZsJkkMqNQd9z//IgWd4zmXR6taR+dSzYOujw00PCMFz2Lykjbz7hv2DoIm1dZM/JXRnODTJB9VLJcMjRRuogQc61mRyBRMN3sPIJaZnbFbDKoRpQWG7gY39MehorcvjjX4//BDu1awk0Iv8icr/qbliXqvGR5zyWcS3/rbN69V7Nl35I5dJHITfXOe7rpv6cIe+6ijCsPUVz7i7CdxmPtPAUFByAh/IIHxwApfWmb6taF63G/sbS9AUAjj6T0wwAZ7ZuLeozU9JQ0x4DCFEAgAD9eVcAzK3d12poqzHkjp9EZErt1VjtJLO3nT5CLdFYB0Tozn7Ne9RXg0YAK02O0fWasIAS3mTEB26/lPQSqqpGYxFfmyQKnzCDSEKOIHmH26qq0A6FlAWs+nivlFc2kvreXFLeIGkf+6pWrHlJtYmkT9DbbjpCJVSXVRASUPswUpuygj2VGVDtqARgCgp7+6uOJO4qCpO0GAZVDqr2u7dVj6zAEysXNDnwtb+T1er9oFi5lKnO7zS9XdMmugqIkSrDJDXqy96xRwJ7RDJJatZW1QOdv1VppbGXVXmtkL6K8cLCpRGs5WII6fE1/AXaoQqWQxTmQB3MhWJ7LO1csexBydRnicysl/GbhfphnZkqNRsEThG9RqWzV3mOquULtuY8faNhmDeJOhPwtYi/BV2S0CNYcZG4NZ5c93LlFzqj6tOjPccl6jaSOI9yg8wHIPlXdoiVF5hjgXxJl+libkwkD4hJMY2Z9b4XjH5U4YcRXpWLRSTEMAtmIZvlY1S1oxpqaSwt+zGvanmyv1sEWz1R/icSCo20EmUQLIv6ypNXG+mqwJIpgaTWcAFmwF3Ru1dYC+3RzXLPllKLlVX9vvdoIkTqHXOpDZJJo/cJI07zRoy4Xfd38qqIXwFckjkk0YqkUlMyAPuJHz4CZIoZhJbBIsTIaJ4wJ7JVDeK+y+t51U9YssVPUeQBPy2cumImTQUQoyAULfurSaI6GAFkYYpZqUisnUgkZTD8Utid88sgc9gvh80evwIqb/uV4DziV2Gt86uZrPVraLafjH+jFTf+jXsc+TeZMeHftE8P3Wz+6QMnw4qQmKoCeRCwSQK+ipTLtY/zALFFp8LppKjBKALFaS5OVFBvSCcolX7JVSQDDH5CtPAEnLNVFUNhDbzAzKp14DW8JUDvU6WxFdLnivSNlFLlzxaLLTlx4MiREwq8ZXrKJJ7QLPkeCmnGXsrkYYmmGo60gnqx+JJXBG5BK31GcSzszFbHWdWWvIedJ5dsZcGJJiJ+4zAnfUGyc5XlgH0s2GGlmYGII+plsZhLm2pvr1jTtlbjs+s/OdHxy4jvM3wCAAA=";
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
var _i, ea, ta = e((() => {
	_i = [
		"morning",
		"day",
		"evening",
		"night"
	], ea = 6;
}));
// src/core/scenes.ts
function na(e, t) {
	let [n, r] = oa[e][t];
	return {
		background: `linear-gradient(180deg, ${n}, ${r} 189px, ${sa[e]} 420px)`,
		header: n
	};
}
function ra(e, t) {
	let [n, r] = ca[e][t], i = (e) => k(T(w(r), e, w(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
	return {
		background: `radial-gradient(circle at ${la[t]}, ${a})`,
		header: n
	};
}
function ia(e, t) {
	let { text: n, tones: r, hills: i } = ua[e][t], a = w(da[t]).join(", "), o = `radial-gradient(circle closest-side, ${da[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = fa[t], c = s ? pa.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
	return {
		background: [
			`${function(e) {
				return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${ma.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
			}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
			...c,
			`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
		].join(", "),
		header: r[0],
		text: n,
		sun: o
	};
}
var aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga = e((() => {
	A(), ta(), aa = [
		"lamplight",
		"rooms",
		"sky"
	], oa = {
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
	}, sa = {
		light: "#fbfbfc",
		dark: "#101215"
	}, ca = {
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
	}, la = {
		morning: "110px 350px",
		day: "50% -20px",
		evening: "calc(100% - 100px) 320px",
		night: "calc(100% - 190px) 40px"
	}, ua = {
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
	}, da = {
		morning: "#fff0d2",
		day: "#fff6cf",
		evening: "#ffd9a6",
		night: "#f6f8ff"
	}, fa = {
		evening: .35,
		night: .9
	}, pa = [
		["12% 13%", 1.5],
		["28% 29%", 1],
		["41% 8%", 2],
		["57% 20%", 1],
		["69% 11%", 1.5],
		["83% 31%", 1],
		["93% 18%", 2]
	], ma = [
		[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
		[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
		[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
	], 100 * (1 - ma.reduce((e, [t]) => e * (1 - t), 1)), ha = {
		lamplight: na,
		rooms: ra,
		sky: ia
	};
}));
// src/core/theme-colors.ts
function _a({ themes: e, selectedTheme: t }, n) {
	let r = e?.themes?.[e.theme ?? ""];
	if (!r || n === "primary-color" && t?.primaryColor) return !0;
	let { modes: i, ...a } = r;
	return Object.keys({
		...a,
		...i?.[e?.darkMode ? "dark" : "light"]
	}).some((e) => e === n || ao[n]?.test(e));
}
function eo(e) {
	let t = /^#([\da-f]{3})([\da-f])$/i.exec(e), [, n, r] = /^#([\da-f]{6})([\da-f]{2})$/i.exec(e) ?? t ?? [];
	if (n && r) {
		let e = r.length === 1 ? r.repeat(2) : r;
		return {
			color: w(`#${n}`),
			alpha: Number.parseInt(e, 16) / 255
		};
	}
	if (e.startsWith("#")) {
		let t = w(e);
		return t && {
			color: t,
			alpha: 1
		};
	}
	let [, i, a] = /^(rgba?|color)\((.*)\)$/i.exec(e) ?? [];
	if (!i || a === void 0) return;
	let o = a.split(/[\s,/]+/).filter(Boolean), s = i.toLowerCase() === "color";
	if (s && o.shift() !== "srgb" || o.length < 3 || o.length > 4) return;
	let c = o.slice(0, 3).map((e) => s ? oo(e, 1) * 255 : oo(e, 255)).map((e) => Math.min(255, Math.max(0, Math.round(e)))), l = Math.min(1, Math.max(0, oo(o[3] ?? "1", 1)));
	if ([...c, l].every(Number.isFinite)) return {
		color: [
			c[0],
			c[1],
			c[2]
		],
		alpha: l
	};
}
var to, no, ro, io, ao, oo, so = e((() => {
	A(), oi(), to = 14, no = 18, ro = 7, io = 1.03, ao = {
		"primary-color": /^ha-color-primary-/,
		"primary-text-color": /^ha-color-text-primary$/,
		"secondary-text-color": /^ha-color-text-secondary$/
	}, oo = (e, t) => e.endsWith("%") ? Number(e.slice(0, -1)) / 100 * t : Number(e);
}));
function co(e, t) {
	let { dataset: n } = document.documentElement, { mode: r, values: i } = function(e, t) {
		let n = [
			e.themes,
			e.selectedTheme?.primaryColor,
			j(t),
			t.accent_color
		];
		return (!_s || n.some((e, t) => e !== _s.key[t])) && (_s = {
			key: n,
			look: function(e, t) {
				let n = M(e), r = j(t);
				if (r === "theme") return function(e, t) {
					let n = getComputedStyle(document.documentElement);
					return function(e, t, n, r) {
						let i = (t, n) => {
							let r = e(t);
							return r && T(r.color, r.alpha * 100, n);
						}, a = t[n ? "dark" : "light"], o = i("primary-background-color", n ? D : O), s = o ?? w(a.background), c = E(D, s) >= E(O, s) ? "light" : "dark", l = c === "light" ? D : O, u = t[c], d = (e, t) => e && E(l, e) >= 4.5 ? e : w(t), f = i("card-background-color", s), p = d(f && E(l, T(l, to, f)) >= 4.5 ? f : void 0, u.surface), m = d(i("secondary-background-color", p), u.control), ee = E(m, p) < io ? function(e, t) {
							let n = T(t, ro, e);
							return E(t, n) >= 4.5 ? n : T(t === O ? D : O, ro, e);
						}(p, l) : m, te = o ?? w(u.popup), ne = [
							s,
							te,
							p,
							ee
						], re = hr(w(r.warning), ne, _r, l), ie = hr(w(r.caution), ne, 3, l), ae = [...ne, T(re, to, p)], oe = (e, t) => hr(i(e, p) ?? w(t), ae, _r, l), se = oe("primary-text-color", u.text), h = k(i("divider-color", p) ?? w(u.line)), ce = i("primary-color", p) ?? w(u.accent);
						return {
							mode: c,
							values: {
								background: k(s),
								header: k(s),
								popup: k(te),
								surface: k(p),
								"surface-solid": k(p),
								control: k(ee),
								track: k(T(se, no, p)),
								text: k(se),
								"text-soft": k(oe("secondary-text-color", u["text-soft"])),
								line: h,
								shadow: `0 0 0 1px ${h}`,
								"shadow-solid": `0 0 0 1px ${h}`,
								warning: k(re),
								caution: k(ie),
								"on-warning": k(ti(re)),
								"tint-white": "0%",
								...ni(ce, ne, c)
							}
						};
					}((t) => _a(e, t) ? function(e) {
						let t = e.trim();
						return t ? eo(t) ?? function(e) {
							let t = document.createElement("fh-probe");
							if (t.style.color = `color-mix(in srgb, ${e}, ${e})`, !t.style.color) return;
							document.head.append(t);
							let { color: n } = getComputedStyle(t);
							return t.remove(), eo(n);
						}(t) : void 0;
					}(n.getPropertyValue(`--${t}`)) : void 0, gs, t, {
						warning: fo,
						caution: mo
					});
				}(e, n === "dark");
				let i = r === "focus" ? w(String(t.accent_color ?? "")) : void 0;
				if (!i || k(i) === lo.base) return {
					mode: n,
					values: {}
				};
				let { background: a, surface: o, popup: s, control: c } = cs[n];
				return {
					mode: n,
					values: ni(i, [
						a,
						o,
						s,
						c
					].map((e) => w(e)), n)
				};
			}(e, t)
		}), _s.look;
	}(e, t), a = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? gi(t.getHours()) : r < -6 ? "night" : r > ea ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), o = j(t);
	(function(e) {
		if (e === ec) return;
		let { style: t } = document.documentElement;
		for (let n of Object.keys(ec)) n in e || t.removeProperty(`--fh-${n}`);
		for (let [n, r] of Object.entries(e)) t.setProperty(`--fh-${n}`, r);
		ec = e;
	})(i), n.fhMode !== r && (n.fhMode = r), n.fhStyle !== o && (n.fhStyle = o), n.fhTime !== a && (n.fhTime = a);
}
var lo, uo, fo, po, mo, ho, go, _o, es, ts, ns, rs, is, as, os, ss, cs, ls, us, ds, fs, j, ps, ms, M, hs, gs, _s, ec, N = e((() => {
	A(), oi(), hi(), ga(), ta(), so(), lo = {
		base: "#12707a",
		bright: "#6cc7d0"
	}, uo = {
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
	}, fo = "#be4a32", po = [
		"47, 122, 76",
		"178, 84, 26",
		"106, 86, 184",
		"28, 115, 146",
		"168, 66, 92",
		"122, 108, 40",
		"52, 92, 176",
		"140, 72, 140"
	], mo = "#c27b0a", ho = {
		warning: fo,
		caution: mo,
		"on-warning": "#fff"
	}, go = {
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
	}, _o = {
		accent: "var(--fh-text)",
		"accent-text": "var(--fh-text)",
		"on-accent": "var(--fh-surface-solid)",
		fill: "var(--fh-text)",
		"switch-on": "var(--fh-text)",
		"switch-knob": "var(--fh-surface-solid)",
		"icon-on": "var(--fh-text)",
		"shadow-accent": "none"
	}, es = {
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
		"accent-foreign": uo.media.light
	}, ts = { "text-soft": "#535b65" }, ns = {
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
		"accent-foreign": uo.media.dark
	}, rs = {
		"surface-rest": "rgba(255, 255, 255, 0.58)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#fff",
		"text-on": "#15181c",
		"text-soft-on": "#5b636d",
		"control-on": "#eef1f4",
		"track-on": "#d5dae0",
		"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
	}, is = {
		"surface-rest": "rgba(26, 29, 34, 0.7)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#2a2f37",
		"text-on": "#f2f4f6",
		"text-soft-on": "#b0b8c2",
		"control-on": "rgba(255, 255, 255, 0.1)",
		"track-on": "rgba(255, 255, 255, 0.2)",
		"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
	}, as = {
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)",
		"surface-on": "var(--fh-accent-base)",
		"text-on": "#fff",
		"text-soft-on": "rgba(255, 255, 255, 0.86)",
		"control-on": "rgba(255, 255, 255, 0.18)",
		"track-on": "rgba(255, 255, 255, 0.34)",
		"accent-foreign": "var(--fh-accent-text)",
		"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
	}, os = {
		control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
		"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
		line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)"
	}, ss = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", cs = {
		shared: {
			...go,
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
			...es,
			...as
		},
		dark: {
			"accent-text": "var(--fh-accent-bright)",
			background: "#101215",
			header: "#101215",
			...ns,
			...as
		}
	}, ls = {
		lamplight: {
			shared: {
				...go,
				..._o
			},
			light: {
				...es,
				...ts,
				...rs,
				shadow: ss
			},
			dark: {
				...ns,
				...is,
				shadow: ss
			}
		},
		rooms: {
			shared: {
				...go,
				..._o
			},
			light: {
				...es,
				...ts,
				...rs
			},
			dark: {
				...ns,
				...is
			}
		},
		sky: {
			shared: {
				...go,
				..._o
			},
			light: {
				...es,
				...rs,
				...os,
				surface: "rgba(255, 255, 255, 0.4)",
				"surface-on": "rgba(255, 255, 255, 0.95)",
				"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
			},
			dark: {
				...ns,
				...is,
				...os,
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
		focus: cs,
		theme: cs
	}, us = Object.keys(ls), ds = (e) => e === "focus" || e === "theme", fs = "lamplight", j = ({ style: e = fs }) => e === "air" ? "lamplight" : e, ps = "full-house-tokens", ms = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), M = (e) => e.themes?.darkMode ? "dark" : "light", hs = ({ background: e, popup: t, surface: n, control: r, text: i, line: a, ...o }) => ({
		background: e,
		popup: t,
		surface: n,
		control: r,
		text: i,
		"text-soft": o["text-soft"],
		line: a,
		accent: lo.base
	}), gs = {
		light: hs(cs.light),
		dark: hs(cs.dark)
	}, ec = {};
}));
// src/core/config.ts
function tc(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? oc, ...i?.add ?? r?.add ?? []]
	};
}
function P(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function nc(e, t, n) {
	if (typeof e == "string") ic.includes(e) || n(t, "config_section_name");
	else {
		if (!P(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(I) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function rc(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${S(t, n)}`);
	};
	e.style !== void 0 && !us.includes(j(e)) && n("style", "config_style"), e.accent_color !== void 0 && !lc(e.accent_color) && n("accent_color", "config_color"), e.theme_color !== void 0 && typeof e.theme_color != "boolean" && n("theme_color", "config_flag");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(I) && n("hide", "config_entities");
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !cc.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = /* @__PURE__ */ new Set([ur]);
	(e.views ?? []).forEach((e, t) => {
		let i = `views[${t}]`;
		if (!P(e) || typeof e.title != "string" || !e.title.trim()) return n(i, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(i, "config_view_content");
		sc(e.path ?? void 0) || n(`${i}.path`, "config_view_segment");
		let a = ac(e, t);
		a.startsWith(dr("")) && n(`${i}.path`, "config_view_reserved"), r.has(a) && n(`${i}.path`, "config_view_path"), r.add(a);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => nc(e, `${o}[${t}]`, n));
	}
}
var ic, F, ac, oc, sc, cc, lc, I, L = e((() => {
	C(), fr(), N(), ic = [
		"controls",
		"members",
		"upkeep",
		"history",
		"device"
	], F = (e) => typeof e == "string" ? e : e.entity, ac = (e, t) => e.path ?? `page-${t + 1}`, oc = ic, sc = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e)), cc = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/, lc = (e) => cc.test(String(e)) && String(e).split(",").every((e) => Number(e) <= 255), I = (e) => {
		let t = P(e) ? e.entity : e;
		return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
	};
}));
// src/core/card-options.ts
function uc(e, t) {
	let n = e[t];
	mc(n) && al(t, "config_required");
}
function dc(e, t) {
	for (let [n, r] of Object.entries(t)) {
		let t = e[n];
		if (!mc(t)) {
			if (typeof r == "string") {
				let { isValid: e, reason: i } = il[r];
				e(t) || al(n, i);
			} else _c(t, (e) => r.listOf.includes(e)) || al(n, "config_list_of", ` ${r.listOf.join(", ")}`);
		}
	}
}
function fc(e, t, n) {
	let r = e.states[t];
	if (!r) return "–";
	if (!n) return e.formatEntityState?.(r) ?? r.state;
	let i = r.attributes[n];
	return i == null ? "–" : e.formatEntityAttributeValue?.(r, n) ?? String(i);
}
var pc, mc, hc, gc, _c, el, tl, nl, rl, il, al, ol = e((() => {
	L(), C(), pc = (e) => Array.isArray(e) ? e.join(", ") : e, mc = (e) => e == null, hc = (e) => typeof e == "string", gc = (e) => hc(e) && I(e), _c = (e, t) => Array.isArray(e) && e.every(t), el = (e) => {
		if (Array.isArray(e) && !e.every((e) => typeof e == "number")) return !1;
		let t = pc(e);
		return typeof t == "string" && cc.test(t);
	}, tl = (e) => P(e) && hc(e.action), nl = (e) => I(e) && (!P(e) || [e.name, e.icon].every((e) => mc(e) || hc(e))), rl = (e) => I(e) && (!P(e) || (mc(e.icon) || hc(e.icon)) && (mc(e.tap_action) || tl(e.tap_action))), il = {
		text: {
			isValid: hc,
			reason: "config_text"
		},
		flag: {
			isValid: (e) => typeof e == "boolean",
			reason: "config_flag"
		},
		entity: {
			isValid: gc,
			reason: "config_entity"
		},
		entities: {
			isValid: (e) => _c(e, I),
			reason: "config_entities"
		},
		devices: {
			isValid: (e) => _c(e, nl),
			reason: "config_entities"
		},
		color: {
			isValid: el,
			reason: "config_color"
		},
		areas: {
			isValid: (e) => _c(e, hc),
			reason: "config_areas"
		},
		action: {
			isValid: tl,
			reason: "config_action"
		},
		buttons: {
			isValid: (e) => _c(e, rl),
			reason: "config_buttons"
		}
	}, al = (e, t, n = "") => {
		let r = { language: document.documentElement.lang };
		throw Error(`Full House: ${e} ${S(r, t)}${n}`);
	};
}));
// src/core/state.ts
function sl(e) {
	return !e || e.state === "unavailable";
}
function R(e) {
	if (!e || ml.has(B(e.entity_id))) return !1;
	if (B(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !pl.has(e.state);
	}
	return !pl.has(e.state);
}
function cl(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? eu[t] : void 0) ?? _l[B(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = B(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = e?.attributes.hvac_modes;
			return t !== "climate" || !Array.isArray(n) || !n.includes("cool") ? {} : {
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
function ll(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function ul(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function dl(e, t) {
	if (!t || sl(t)) return S(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return S(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && B(t.entity_id) === "light") {
		let e = ll(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (B(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${z(e, r)}` : n;
	}
	if (B(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function z(e, t) {
	return `${new Intl.NumberFormat(ar(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function fl(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = B(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
var B, pl, ml, hl, gl, _l, eu, V = e((() => {
	C(), B = (e) => e.split(".")[0] ?? "", pl = /* @__PURE__ */ new Set([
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
	]), ml = /* @__PURE__ */ new Set([
		"scene",
		"button",
		"input_button"
	]), hl = /* @__PURE__ */ new Set([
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
	]), gl = (e) => !hl.has(B(e)), _l = {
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
	}, eu = {
		window: {
			icon: "mdi:window-closed-variant",
			kind: "media"
		},
		door: {
			icon: "mdi:door",
			kind: "media"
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
	};
}));
// src/core/home-model.ts
function tu(e, t) {
	return new du(e, t).build();
}
function nu(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(F);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function ru(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
var iu, au, ou, su, cu, lu, uu, H, du, U = e((() => {
	L(), C(), N(), iu = [
		"window",
		"door",
		"garage_door",
		"opening"
	], au = [
		"occupancy",
		"presence",
		"motion"
	], ou = [
		"vacuum",
		"lawn_mower",
		"fan",
		"humidifier",
		"lock",
		"plant",
		"camera"
	], su = [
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
	], cu = /module|target|_pin|moving|still|zone/, lu = 20, uu = [
		"light",
		"climate",
		"cover",
		"media_player",
		...ou,
		"switch",
		"binary_sensor"
	], H = (e) => e.split(".")[0] ?? "", du = class {
		constructor(e, t) {
			this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(F));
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
			return Object.values(this.hass.areas).filter((e) => !this.config.rooms?.[e.area_id]?.hide).sort((e, t) => n(e.area_id) - n(t.area_id) || e.name.localeCompare(t.name, ar(this.hass))).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
				...e,
				color: String(this.config.rooms?.[e.id]?.color ?? po[t % po.length] ?? po[0])
			}));
		}
		room(e, t) {
			let n = this.hass.areas[e], r = (e) => t.filter((t) => H(t) === e).sort(), i = this.config.rooms?.[e], { lights: a, members: o } = this.lights(r("light").filter((e) => !this.isScreen(e))), s = {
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
				openings: r("binary_sensor").filter((e) => iu.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
			let t = e.filter((e) => ou.includes(H(e))), n = new Set(t.filter((e) => H(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => H(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => au.includes(this.classOf(e))));
			return [...t.filter((e) => !n.has(e)), ...r];
		}
		presence(e) {
			let t = /* @__PURE__ */ new Map(), n = (e) => (cu.test(e) ? 100 : 0) + au.indexOf(this.classOf(e));
			for (let r of e) {
				if (!au.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
			return this.siblings(e).some((e) => su.includes(H(e)) && !t.includes(H(e)));
		}
		belongsToLeadingDevice(e) {
			return this.belongsToOther(e, []);
		}
		isScreen(e) {
			return this.siblings(e).some((e) => H(e) === "media_player");
		}
		isPlantReading(e) {
			return H(e) === "plant" || this.classOf(e) === "moisture";
		}
	};
}));
// src/core/saved-dashboard.ts
function fu() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function pu(e) {
	if (typeof e == "object" && e) {
		if ("dashboard" in e && ed(e.dashboard)) return e.dashboard;
		for (let t of Object.values(e)) {
			let e = pu(t);
			if (e) return e;
		}
	}
}
function mu(e) {
	if (ed(e.strategy)) return {
		config: e.strategy,
		source: "strategy"
	};
	if (e.strategy) return;
	let t = e[_u];
	if (P(t)) return {
		config: {
			...t,
			type: gu
		},
		source: "block"
	};
	let n = pu(e.views);
	return n && {
		config: n,
		source: "card"
	};
}
function hu(e, t, { config: n, source: r }, i) {
	if (r === "strategy") return {
		...t,
		strategy: i
	};
	let a = function(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		t.title !== n.title && r.set(ur, { title: td(n) });
		let { rooms: i } = tu(e, n);
		for (let a of Object.keys({
			...t.rooms,
			...n.rooms
		})) {
			let [o, s] = [t.rooms?.[a], n.rooms?.[a]];
			if (o?.name === s?.name && o?.icon === s?.icon) continue;
			let c = i.find((e) => e.id === a), l = c?.name ?? s?.name ?? e.areas[a]?.name, u = c?.icon ?? s?.icon;
			r.set(dr(a), {
				...l && { title: l },
				...u && { icon: u }
			});
		}
		return r;
	}(e, n, i), o = Array.isArray(t.views) ? t.views.map((e) => P(e) ? {
		...e,
		...a.get(String(e.path))
	} : e) : t.views;
	return {
		...t,
		...a.get(ur),
		[_u]: i,
		views: o
	};
}
var gu, _u, ed, td, nd, rd, id = e((() => {
	L(), U(), fr(), gu = "custom:full-house", _u = "full_house", ed = (e) => P(e) && e.type === "custom:full-house", td = (e) => e.title ?? "", nd = /* @__PURE__ */ new WeakSet(), rd = (e) => nd.has(e);
}));
// src/core/answer.ts
async function ad(e, t) {
	let n, r = new Promise((e, r) => {
		n = setTimeout(() => r(t()), od);
	});
	try {
		return await Promise.race([e, r]);
	} finally {
		clearTimeout(n);
	}
}
var od, sd = e((() => {
	od = 15e3;
}));
// src/core/shown-dashboard.ts
function cd(e) {
	return gd.add(e), () => gd.delete(e);
}
function ld(e) {
	let t = mu(e);
	if (t?.source === "strategy") return {
		...t,
		canSavePopups: !0,
		hasRoomPage: () => !0
	};
	let n = Array.isArray(e.views) ? e.views : [];
	return {
		...t,
		canSavePopups: t !== void 0,
		hasRoomPage: (e) => n.some((t) => P(t) && t.path === dr(e))
	};
}
function ud(e, t) {
	return typeof t == "object" ? t.source === "block" ? t.config : e ?? t.config : e;
}
function dd(e, t) {
	hd.set(e, {
		answer: ld(t),
		isAsking: !1,
		isStale: !1,
		retryAt: 0
	}), gd.forEach((e) => e());
}
async function fd(e, t, n) {
	n.isAsking = !0, n.isStale = !1;
	try {
		n.answer = ld(await ad(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), () => /* @__PURE__ */ Error("no answer")));
	} catch (e) {
		console.warn("Full House: the dashboard could not be read", e), n.answer === "pending" && (n.answer = "unknown"), n.isStale = !0, n.retryAt = Date.now() + md;
	}
	n.isAsking = !1, hd.get(t) === n && gd.forEach((e) => e());
}
function pd(e, t = fu()) {
	let n = hd.get(t);
	return e.callWS ? (n || (n = {
		answer: "pending",
		isAsking: !1,
		isStale: !0,
		retryAt: 0
	}, hd.set(t, n)), function(e) {
		let { connection: t } = e;
		t && !_d.has(t) && (_d.add(t), t.subscribeEvents(({ data: e }) => {
			let t = hd.get(e.url_path === "lovelace" ? null : e.url_path);
			t && (t.isStale = !0, t.retryAt = 0);
		}, "lovelace_updated").catch((e) => console.warn("Full House: no dashboard events", e)));
	}(e), !n.isAsking && n.isStale && Date.now() >= n.retryAt && fd(e, t, n), n.answer) : n?.answer ?? "unknown";
}
var md, hd, gd, _d, ef = e((() => {
	sd(), L(), fr(), id(), md = 3e4, hd = /* @__PURE__ */ new Map(), gd = /* @__PURE__ */ new Set(), _d = /* @__PURE__ */ new WeakSet();
}));
// src/popup/controller.ts
function tf() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
var W, nf = e((() => {})), 
// src/popup/editor/editor-styles.ts
rf, af, of, sf = e((() => {
	x(), rf = l`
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
`, af = l`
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
`, of = l`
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
function cf() {
	return ff ??= lf().then((e) => (e.cardEditor || (ff = void 0), e));
}
async function lf() {
	try {
		await Promise.race([uf(), pf()]);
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
async function uf() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var df, ff, pf, mf = e((() => {
	df = 5e3, pf = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), df));
})), hf, gf, _f, ep, tp, np, rp = e((() => {
	L(), hf = /* @__PURE__ */ new Set([
		"areas",
		"buttons",
		"color",
		"entities",
		"entity",
		"exclude",
		"full_name",
		"heading",
		"hide_buttons",
		"hide_chips",
		"hide_control",
		"hide_date",
		"hide_subtitle",
		"hide_value",
		"icon",
		"name",
		"room",
		"subtitle",
		"subtitle_attribute",
		"subtitle_entity",
		"tap_action",
		"title",
		"value_attribute",
		"value_entity",
		"wide"
	]), gf = /* @__PURE__ */ new Set([
		"entity",
		"name",
		"icon",
		"tap_action"
	]), _f = ["buttons", "entities"], ep = (e) => e == null || e === !1 || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0, tp = (e, t) => Object.fromEntries(Object.entries(e).filter(([e, n]) => !t.has(e) || !ep(n))), np = (e) => e.map((e) => P(e) ? tp(e, gf) : e).filter((e) => !ep(P(e) ? e.entity : e));
})), 
// src/cards/editor/card-editor.ts
ip = /* @__PURE__ */ t({
	CardEditor: () => op,
	cardEditor: () => ap
});
function ap(e) {
	let t = document.createElement("fh-card-editor");
	return t.description = e, t;
}
var op, sp = e((() => {
	x(), L(), C(), ef(), N(), sf(), mf(), X(), rp(), op = class extends b {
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
			this.styles = [rf, l`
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
			super.connectedCallback(), this.stopListening = cd(() => this.requestUpdate()), cf().then(({ form: e }) => this.hasForm = e);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.();
		}
		render() {
			let { hass: e, draft: t, description: n } = this;
			if (!e || !t || !n) return y;
			if (this.hasForm === void 0) return v`<p class="note">${S(e, "loading")}</p>`;
			if (!this.hasForm) return v`<p class="note">${S(e, "no_form")}</p>`;
			let r = this.home(e, t), i = j(this.dashboard(e, t)), a = n.toForm?.(e, t, r, i) ?? t, o = n.actions?.(e, t, r) ?? [];
			return v`${this.form(e, n, n.fields(e, t, r), a)}
    ${o.map(({ label: t, icon: n, change: r }) => v`<button @click=${() => this.change(r)}>
          <ha-icon .icon=${n}></ha-icon>${S(e, t)}
        </button>`)}`;
		}
		dashboard(e, { dashboard: t }) {
			return ud(P(t) ? t : void 0, pd(e)) ?? ay;
		}
		home(e, t) {
			return ry(e, this.dashboard(e, t));
		}
		form(e, t, n, r) {
			let i = (t, r) => {
				let i = n.find((e) => e.name === t)?.[r];
				return i && S(e, i);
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
				let t = _f.filter((t) => Array.isArray(e[t])).map((t) => [t, np(e[t])]);
				return tp({
					...e,
					...Object.fromEntries(t)
				}, hf);
			})(r);
			for (let { name: e, required: a } of n.fields(t, r, this.home(t, r))) a && Array.isArray(r[e]) && (i[e] ??= []);
			let a = JSON.stringify(i);
			a !== this.known && (this.known = a, this.dispatchEvent(new CustomEvent("config-changed", {
				detail: { config: i },
				bubbles: !0,
				composed: !0
			})));
		}
	};
}));
function cp(e, t, n, r) {
	if (ds(t)) return;
	if (e && B(e.entity_id) === "lock" && dp.has(e.state)) return fo;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = cl(e);
	return (i === "light" ? (
	// src/core/accent.ts
	function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	})(e) : void 0) ?? uo[i][n];
}
function lp(e, t, n) {
	let r = e === void 0 ? void 0 : w(e);
	if (!r || ds(t)) return "";
	let i = [up.lamplight[n], up[t][n]].map((e) => w(e)), a = (e) => i.reduce((t, n) => mr(t, n, e), r), o = a(3), s = {
		accent: o,
		"accent-text": a(_r),
		"on-accent": ti(o),
		fill: o,
		"switch-on": o,
		"switch-knob": n === "light" ? O : gr,
		"icon-on": o
	};
	return Object.entries(s).map(([e, t]) => `--fh-${e}: ${k(t)};`).join(" ");
}
var up, dp, fp = e((() => {
	A(), V(), N(), up = {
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
	}, dp = /* @__PURE__ */ new Set([
		"unlocked",
		"open",
		"opening",
		"jammed"
	]);
}));
// src/core/dark-mode.ts
function pp({ themes: e }) {
	if (typeof e?.darkMode != "boolean") return !1;
	let t = e.themes?.[e.theme ?? ""];
	return !t || !!(t.modes?.light && t.modes.dark);
}
var mp = e((() => {
	N();
})), 
// src/core/ha-theme.ts
hp, gp, _p, em, tm = e((() => {
	hp = {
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
	}, gp = {
		accent: "var(--fh-accent-foreign)",
		caution: "var(--fh-caution)",
		warning: "var(--fh-warning)"
	}, _p = {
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
		...Object.fromEntries(Object.entries(hp).map(([e, t]) => [`--${e}`, gp[t]]))
	}, em = Object.entries(_p).map(([e, t]) => `${e}: ${t};`).join(" ");
}));
// src/core/page.ts
function nm(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function rm(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = om.get(e) ?? /* @__PURE__ */ new Map();
	om.set(e, r);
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
function im(e, t = !0) {
	let n = nm(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [rm(n, am)];
	return t && i.push(rm(r ?? void 0, sm)), () => i.forEach((e) => e());
}
var am, om, sm, cm, lm, um = e((() => {
	tm(), am = {
		"--app-header-background-color": "var(--fh-header)",
		"--app-header-text-color": "var(--fh-text)",
		"--app-header-border-bottom": "none",
		"font-family": "var(--fh-font)",
		"--ha-section-grid-column-gap": "var(--fh-gap)",
		"--ha-section-grid-row-gap": "var(--fh-gap)"
	}, om = /* @__PURE__ */ new WeakMap(), sm = {
		position: "fixed",
		top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
		width: "auto",
		height: "auto",
		bottom: "0",
		left: "var(--ha-sidebar-width, 0px)",
		right: "0"
	}, cm = (e) => rm(nm(e, "hui-view-container"), _p), lm = (e, t) => rm(nm(e, "hui-view-container"), { "padding-bottom": t });
}));
// src/core/dashboard-store.ts
function dm(e, t) {
	if (e instanceof G) return e;
	let n = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return /not supported/i.test(n) ? new G("yaml", n, t) : new G("other", n);
}
async function fm(e, t, n) {
	let r;
	try {
		if (!e.callWS) throw new G("other", S(e, "no_connection"));
		let i = () => new G("other", S(e, "no_answer")), a = await ad(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), i), o = mu(a);
		if (!o) throw new G("other", S(e, "not_our_dashboard"));
		let s = n(o.config);
		rc(s, e), o.source !== "strategy" && (r = { [_u]: s });
		let c = hu(e, a, o, s);
		return await ad(e.callWS({
			type: "lovelace/config/save",
			url_path: t,
			config: c
		}), i), dd(t, c), s;
	} catch (e) {
		throw dm(e, r);
	}
}
var G, pm, mm = e((() => {
	sd(), L(), C(), id(), ef(), G = class extends Error {
		constructor(e, t, n) {
			super(t), this.reason = e, this.block = n;
		}
	}, pm = (e, t, n) => fm(e, t, ({ popups: e, ...t }) => {
		let r = n(e);
		return r ? {
			...t,
			popups: r
		} : t;
	});
}));
// src/core/settings-edit.ts
function hm(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !ah(e)));
}
function K(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) ah(n[e]) && delete n[e];
	return n;
}
function gm(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(tu(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return tu(e, {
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
function _m(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) ah(r[e]) && delete r[e];
	return K(e, { rooms: hm({
		...e.rooms,
		[t]: r
	}) });
}
function eh(e, t) {
	return K(e, { views: t(oh(e.views)) });
}
function th(e, t, n) {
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
function nh(e, t, n, r) {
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
function rh(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = hm(t[e] ?? {});
		ah(n) ? delete t[e] : t[e] = n;
	}
	return K(e, { popups: t });
}
function ih(e, t, n) {
	if (sh(t, n)) return e;
	let r = n === void 0 && P(t);
	if (!P(n) && !r) return n;
	let [i, a, o] = [
		e,
		t,
		n
	].map((e) => P(e) ? e : {}), s = Object.fromEntries(Object.keys({
		...i,
		...o
	}).map((e) => [e, ih(i[e], a[e], o[e])]).filter(([, e]) => e !== void 0));
	return r && ah(s) ? void 0 : s;
}
var ah, oh, sh, ch, lh = e((() => {
	L(), U(), ah = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0, oh = (e = []) => e.map((e, t) => ({
		...e,
		path: ac(e, t)
	})), sh = (e, t) => JSON.stringify(e) === JSON.stringify(t), ch = (e, t, n) => ih(e, t, n);
}));
// src/core/yaml.ts
function uh(e) {
	return typeof e == "string" ? fh.test(e) && !ph.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
function dh(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${uh(e)}`;
	if (mh(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${dh(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !mh(r) ? `${t}${uh(e)}:
${dh(r, n)}` : `${t}${uh(e)}: ${dh(r)}`).join("\n");
}
var fh, ph, mh, hh = e((() => {
	fh = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, ph = /^(true|false|null|yes|no|on|off|y|n)$/i, mh = (e) => Object.keys(e).length === 0;
})), gh, _h, eg, tg, ng, rg, ig = e((() => {
	gh = "fhPopup", _h = 300, eg = (e) => typeof e == "object" && !!e && gh in e, tg = Promise.resolve(), ng = 0, rg = class {
		constructor(e) {
			this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
				eg(e.state) || this.onBack();
			};
		}
		async enter() {
			this.isEntered = !0, ng += 1, await tg, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
		}
		leave() {
			return !this.isEntered || (this.isEntered = !1, --ng, window.removeEventListener("popstate", this.onPopState), !eg(window.history.state)) || (tg = new Promise((e) => {
				let t = () => {
					window.removeEventListener("popstate", t), clearTimeout(n), e();
				}, n = setTimeout(t, _h);
				window.addEventListener("popstate", t);
			}), window.history.back()), tg;
		}
		mark() {
			this.isEntered && !eg(window.history.state) && window.history.pushState({ [gh]: !0 }, "");
		}
	};
})), 
// src/core/surfaces.ts
ag, og = e((() => {
	x(), ag = l`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
})), 
// src/popup/frame-styles.ts
sg, cg = e((() => {
	x(), og(), sg = l`
  dialog {
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - 48px));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${ag}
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
})), lg, ug, dg = e((() => {
	x(), mm(), C(), lh(), hh(), ig(), nf(), sf(), cg(), lg = (e) => e instanceof Error ? e.message : String(e), ug = class extends b {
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
				rf,
				sg,
				of,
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
			super(), this.urlPath = null, this.path = "", this.backButton = new rg(() => this.requestClose()), this.onUnload = (e) => e.preventDefault(), this.onNavigate = () => {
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
				this.message = lg(e);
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
          <h2 id="title" tabindex="-1">${S(e, "dashboard_settings")}</h2>
        </div>
        <button class="tool" aria-label=${S(e, "close")} @click=${this.requestClose}>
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
        <p class="problem">${S(e, "discard_question")}</p>
        <div class="row">
          <button class="keep" @click=${() => this.isAsking = !1}>
            ${S(e, "keep_editing")}
          </button>
          <button class="discard" @click=${() => this.remove()}>${S(e, "discard")}</button>
        </div>
      </div>` : v`<div class="footer">
      ${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.yaml ? v`<pre tabindex="0">${this.yaml}</pre>` : y}
      <div class="row">
        <button class="cancel" @click=${this.requestClose}>${S(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.edited || !this.isValid || this.isSaving}
          @click=${() => void this.save()}
        >
          ${S(e, "save")}
        </button>
      </div>
    </div>`;
		}
		async save() {
			let { hass: e, opened: t, edited: n } = this;
			if (e && t && n && !this.isSaving) {
				this.isSaving = !0, this.message = "", this.yaml = "";
				try {
					await fm(e, this.urlPath, (e) => ch(e, t, n)), this.remove();
				} catch (t) {
					let n = t instanceof G ? t.block : void 0;
					this.message = n ? S(e, "yaml_settings") : `${S(e, "save_failed")}: ${lg(t)}`, n && (this.yaml = dh(n));
				} finally {
					this.isSaving = !1;
				}
			}
		}
	};
})), 
// src/cards/notice.ts
fg, pg, mg = e((() => {
	x(), C(), fg = l`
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
`, pg = (e, t) => v`<div class="surface notice" lang=${ar(e)}>${S(e, t)}</div>`;
})), 
// src/cards/header-card.ts
hg, gg, _g, e_, t_, n_, r_ = e((() => {
	x(), U(), C(), V(), fp(), ol(), mp(), N(), um(), ta(), dg(), X(), mg(), hg = [
		"weather",
		"problems",
		"lights",
		"openings",
		"batteries",
		"temperature",
		"humidity",
		"presence",
		"all_good",
		"dark_mode"
	], gg = {
		night: "good_night",
		morning: "good_morning",
		day: "good_afternoon",
		evening: "good_evening"
	}, _g = (e) => gg[gi(e)], e_ = (e, t, n) => n.rooms.flatMap(t).filter((t) => R(e.states[t])), t_ = class extends Y {
		static {
			this.styles = [
				J,
				fg,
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
      }
      .chip.warning ha-icon {
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
    `
			];
		}
		static getStubConfig() {
			return {};
		}
		static getConfigElement() {
			return iy("header");
		}
		setConfig(e) {
			dc(e, {
				room: "text",
				title: "text",
				hide_date: "flag",
				hide_chips: { listOf: hg }
			}), super.setConfig(e);
		}
		connectedCallback() {
			super.connectedCallback(), this.adaptWhereOurs(), this.timer = setInterval(() => this.requestUpdate(), 6e4);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), clearInterval(this.timer), this.restoreFrame?.(), this.restoreFrame = void 0;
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
				this.restoreFrame = im(this);
			}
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
			let { hass: e, config: t } = this;
			if (!e || !t) return y;
			let n = t.room ? e.areas[t.room] : void 0;
			if (t.room && !n) return pg(e, "room_unknown");
			let r = this.home(e).rooms.find((e) => e.id === t.room), i = /* @__PURE__ */ new Date(), a = S(e, _g(i.getHours())), o = e.user?.name?.split(" ")[0], s = t.title || r?.name || n?.name || (o ? `${a}, ${o}` : a), c = new Intl.DateTimeFormat(ar(e), {
				weekday: "long",
				day: "numeric",
				month: "long"
			}).format(i), l;
			return n ? r && (l = this.roomChips(e, r)) : l = this.homeChips(e), v`<div class="top">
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
      aria-label=${S(e, "dashboard_settings")}
      title=${S(e, "dashboard_settings")}
      @click=${() => (
			// src/strategy/settings-dialog.ts
			function(e, t, n) {
				if (tf().querySelector("fh-settings-dialog")) return;
				let r = document.createElement("fh-settings-dialog");
				Object.assign(r, {
					hass: e,
					urlPath: t,
					opened: n
				}), tf().appendChild(r);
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
			let n = t.widest ? v`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = v`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i, action: a } = t, o = a?.run ?? (i && (() => this.popup(i))), [s, c] = [j(this.dashboard), M(e)], l = t.kind && (s === "lamplight" || s === "rooms") ? lp(uo[t.kind][c], s, c) : "", u = `chip surface ${t.isWarning ? "warning" : ""}`;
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
			return e_(e, (e) => e.lights, this.home(e));
		}
		opened(e) {
			return e_(e, (e) => e.openings, this.home(e));
		}
		homeChips(e) {
			let t = this.home(e), n = this.lit(e), r = this.opened(e), i = t.problems.filter((t) => R(e.states[t])), a = function(e, t) {
				return t.batteries.filter((t) => {
					let n = e.states[t]?.state;
					if (n === void 0) return !1;
					if (H(t) === "binary_sensor") return n === "on";
					let r = Number(n);
					return n.trim() !== "" && Number.isFinite(r) && r <= lu;
				});
			}(e, t), o = [], s = (t, n, r, i, a) => {
				if (i.length === 0) return;
				let s = S(e, n);
				o.push({
					name: t,
					icon: r,
					kind: a,
					isWarning: a === void 0,
					text: `${i.length} ${s}`,
					target: {
						title: cr(s),
						icon: r,
						entities: i,
						kind: a
					}
				});
			}, c = t.weather ? e.states[t.weather] : void 0, l = c?.attributes.temperature;
			return c && typeof l == "number" && o.push({
				name: "weather",
				icon: n_[c.state] ?? "mdi:weather-partly-cloudy",
				kind: "media",
				text: `${z(e, l)} ${e.formatEntityState?.(c) ?? ""}`.trim(),
				target: { entityId: c.entity_id }
			}), s("problems", "problem", "mdi:alert-outline", i), o.push(...this.lightsChip(e, n)), s("openings", "open_now", "mdi:window-open-variant", r, "cover"), s("batteries", "battery_low", "mdi:battery-alert-variant-outline", a), i.length + r.length + a.length === 0 && o.push({
				name: "all_good",
				icon: "mdi:check-circle-outline",
				kind: "cover",
				text: S(e, "all_good")
			}), pp(e) && o.push({
				name: "dark_mode",
				icon: "mdi:theme-light-dark",
				text: "",
				action: {
					label: S(e, M(e) === "dark" ? "switch_to_light" : "switch_to_dark"),
					run: () => function(e, t) {
						let n = {
							...t.selectedTheme,
							dark: M(t) === "light"
						};
						e.dispatchEvent(new CustomEvent("settheme", {
							detail: n,
							bubbles: !0,
							composed: !0
						}));
					}(this, e)
				}
			}), o;
		}
		lightsChip(e, t) {
			let n = this.home(e).rooms.flatMap((e) => e.lights).length;
			if (n === 0) return [];
			let r = "mdi:lightbulb-group-outline", i = S(e, t.length === 1 ? "light_on" : "lights_on");
			return [{
				name: "lights",
				icon: r,
				text: `${t.length} ${i}`,
				widest: `${"8".repeat(String(n).length)} ${S(e, "lights_on")}`,
				isIdle: t.length === 0,
				kind: "light",
				target: {
					title: cr(i),
					icon: r,
					entities: t,
					kind: "light",
					allOff: !0
				}
			}];
		}
		roomChips(e, t) {
			let n = [], r = fl(e, t.temperature);
			r !== void 0 && t.temperature && n.push({
				name: "temperature",
				icon: "mdi:thermometer",
				kind: "media",
				text: z(e, r),
				target: { entityId: t.temperature }
			});
			let i = fl(e, t.humidity);
			i !== void 0 && t.humidity && n.push({
				name: "humidity",
				icon: "mdi:water-outline",
				kind: "media",
				text: `${Math.round(i)} %`,
				target: { entityId: t.humidity }
			});
			let a = t.presence.find((t) => R(e.states[t]));
			return a && n.push({
				name: "presence",
				icon: "mdi:motion-sensor",
				kind: "cover",
				text: S(e, "presence_on"),
				target: { entityId: a }
			}), n;
		}
	}, n_ = {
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
function i_(e, t, n) {
	let r = B(t), i = o_[r];
	i ? e.callService(r, i, { entity_id: t }) : n();
}
function a_(e, t) {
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
var o_, s_ = e((() => {
	V(), o_ = {
		light: "toggle",
		scene: "turn_on",
		script: "turn_on",
		button: "press",
		input_button: "press"
	};
}));
function c_(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function l_(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function u_(e, t) {
	return e.entities[t]?.name || c_(e.states[t], t);
}
// src/core/room-groups.ts
function d_(e) {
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
			entities: [...e.openings, ...e.presence]
		}
	].filter(({ entities: e }) => e.length > 0);
}
var f_, p_, m_, h_, g_, __, e1, t1, n1, r1, i1, a1, o1, s1 = e((() => {
	A(), f_ = [
		255,
		255,
		255
	], p_ = {
		base: [
			255,
			243,
			220
		],
		ground: ["#fff8ea", "#ffeccb"],
		text: "#2a1a08",
		soft: "#3a280c"
	}, m_ = [
		255,
		220,
		168
	], h_ = 1.25, g_ = 5, __ = [8, 17], e1 = {
		text: "#15181c",
		soft: "#262c33"
	}, t1 = 1.6, n1 = [
		92,
		50,
		8
	], r1 = 62, i1 = 6, a1 = [[.55, 38], [.16, 72]], o1 = (e) => Math.round(e * 1e3) / 1e3;
}));
function c1({ color: e, style: t, mode: n, isLit: r, lamps: i, themeColor: a }) {
	let o = w(e);
	if (!o) return "";
	if (t === "rooms") return (
	// src/core/room-look.ts
	function(e, t, n) {
		let { text: r, soft: i } = p1[t], { base: a, rest: o, lit: s } = d1[t], c = (t, n) => mr(T(e, t, w(n)), w(i), l1);
		if (!n) {
			let t = c(o, a), n = {
				surface: k(t),
				text: r,
				"text-soft": i,
				"accent-text": r
			};
			return m1({
				...n,
				"icon-rest": h1(e, [t], u1)
			});
		}
		let [l, u] = s.map((e) => c(e, f1[t]));
		return m1({
			"surface-on": `linear-gradient(155deg, ${k(l)}, ${k(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": h1(e, [l, u], u1)
		});
	})(o, n, r);
	if (t !== "lamplight") return "";
	if (!r) return m1({ "icon-rest": h1(o, [w(d1[n].base)], u1) });
	let { surface: s, text: c, soft: l } = function(e, t) {
		let n = t && mr(t, f_, t1), { base: r, ground: i, text: a, soft: o } = n ? function(e) {
			let [t, n] = __.map((t) => k(T(e, t, f_)));
			return {
				...e1,
				base: f_,
				ground: [t, n]
			};
		}(n) : p_, s = 1 / Math.max(1, e.filter(Boolean).length / 2);
		return {
			surface: [...e.flatMap((e, t) => {
				let i = e && (n ?? w(e.color));
				if (!i) return [];
				let { brightness: a } = e, c = T(i, r1, r), l = mr(n ? c : (
				// src/core/lamp-light.ts
				function(e) {
					for (let t = 100; t > 0; t -= g_) {
						let n = T(e, t, m_);
						if (E(n, f_) >= h_) return n;
					}
					return m_;
				})(c), w(o), i1).join(", "), u = `${o1(60 + .4 * a)}% ${o1(85 + .5 * a)}%`, d = 1 - (1 - (50 + .35 * a) / 100) ** s, f = [
					`rgba(${l}, ${o1(d)})`,
					...a1.map(([e, t]) => `rgba(${l}, ${o1(d * e)}) ${t}%`),
					`rgba(${l}, 0)`
				];
				return `radial-gradient(${u} at ${n1[t % n1.length]}% -12%, ${f.join(", ")})`;
			}), `linear-gradient(200deg, ${i.join(", ")})`].join(", "),
			text: a,
			soft: o
		};
	}(i, a);
	return m1({
		"surface-on": s,
		"text-on": c,
		"text-soft-on": l,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": c,
		"icon-on": c
	});
}
var l1, u1, d1, f1, p1, m1, h1, g1 = e((() => {
	A(), s1(), l1 = 4.5, u1 = 3, d1 = {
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
	}, f1 = {
		light: "#ffffff",
		dark: "#23262c"
	}, p1 = {
		light: {
			text: "#15181c",
			soft: "#4b535d"
		},
		dark: {
			text: "#f2f4f6",
			soft: "#c3cad2"
		}
	}, m1 = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), h1 = (e, t, n) => k(t.reduce((e, t) => mr(e, t, n), e));
})), _1, e0 = e((() => {
	A();
}));
// src/core/main-room.ts
function t0(e, t) {
	let n = e.room_order?.length ? t[0] : t.reduce((e, t) => n0(t) > n0(e) ? t : e, t[0]);
	return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
		room: e,
		wide: e === n
	}));
}
var n0, r0 = e((() => {
	n0 = (e) => [
		e.lights,
		e.climates,
		e.covers,
		e.media,
		e.devices
	].flat().length;
}));
function i0(e) {
	let t = pd(e), n = typeof t == "object" && t.config || ay;
	return t0(n, ry(e, n).rooms).map(({ room: e }) => e);
}
function a0(e) {
	let t = Object.keys(e.states).filter((t) => {
		let n = e.entities[t];
		return !n?.hidden && !n?.entity_category;
	});
	return t.find((e) => B(e) === "light") ?? t.find((e) => uu.includes(B(e)));
}
var o0, s0, c0 = e((() => {
	U(), C(), r0(), ef(), V(), X(), o0 = [
		"room",
		"entity",
		"devices",
		"heading",
		"header",
		"active"
	], s0 = (e) => ({
		type: `fh-${e}-card`,
		get name() {
			return S({ language: document.documentElement.lang }, `card_${e}_name`);
		},
		get description() {
			return S({ language: document.documentElement.lang }, `card_${e}_description`);
		},
		preview: !0
	});
})), l0, u0, d0, f0, p0, m0, h0, g0 = e((() => {
	x(), fp(), s_(), ol(), L(), C(), fr(), g1(), e0(), N(), V(), X(), mg(), c0(), l0 = 3, u0 = 5, d0 = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, f0 = (e) => e.devices.filter((e) => d0.test(e)), p0 = (e) => [
		e.lights,
		e.media,
		e.climates,
		e.covers,
		e.openings,
		e.presence
	], m0 = (e, t, n) => (
	// src/cards/room-card.ts
	function(e, t, n) {
		let r = (t) => Number(!R(e.states[t])), i = p0(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
		return [...a, ...o].slice(0, n);
	})(e, t, n ? u0 : l0).map((e) => ({ entity: e })), h0 = class extends Y {
		static {
			this.styles = [
				J,
				fg,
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
			let [t] = i0(e);
			return t ? { room: t.id } : {};
		}
		static getConfigElement() {
			return iy("room");
		}
		setConfig(e) {
			dc(e, {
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
				color: pc(i) || t.color
			};
		}
		watched(e) {
			let t = this.room(e);
			if (!t) return [];
			let { value_entity: n, subtitle_entity: r, buttons: i } = this.config, a = [
				n,
				r,
				...(i ?? []).map(F)
			], o = [t.temperature, t.humidity];
			return [
				...p0(t).flat(),
				...f0(t),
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
			let r = n.lights.some((t) => R(e.states[t])), [i, a] = [j(this.dashboard), M(e)], o = n.lights.map((t) => function(e, t) {
				let n = R(e) ? cp(e, "lamplight", t) : void 0;
				return n === void 0 ? void 0 : {
					color: n,
					brightness: ll(e) ?? 100
				};
			}(e.states[t], a)), s = c1({
				color: n.color,
				style: i,
				mode: a,
				isLit: r,
				lamps: o,
				themeColor: this.dashboard.theme_color ? function() {
					let e = getComputedStyle(document.documentElement).getPropertyValue("--primary-color").trim();
					return e !== _1?.text && (_1 = {
						text: e,
						color: w(e) ?? (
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
					}), _1.color;
				}() : void 0
			});
			return v`<div class="surface ${r ? "on" : ""}" style=${s} lang=${ar(e)}>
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
			return t && (n = e.areas[t] ? "room_empty" : "room_unknown"), pg(e, n);
		}
		value(e, t) {
			let { hide_value: n, value_entity: r, value_attribute: i } = this.config;
			if (n) return;
			if (r) return fc(e, r, i);
			let a = fl(e, t.temperature);
			return a === void 0 ? void 0 : z(e, a);
		}
		subtitle(e, t) {
			let { subtitle: n, subtitle_entity: r, subtitle_attribute: i } = this.config;
			return n || (r ? fc(e, r, i) : function(e, t) {
				let n = (t) => t.filter((t) => R(e.states[t])), r = n(t.lights).length;
				if (r > 0) return `${r} ${S(e, r === 1 ? "light_on" : "lights_on")}`;
				let i = n(t.climates).map((t) => e.states[t]);
				if (i.length > 0) return S(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
				if (n(t.media).length > 0) return S(e, "media_on");
				let a = n(f0(t)).length;
				return a > 0 ? `${a} ${S(e, a === 1 ? "device_on" : "devices_on")}` : S(e, "all_off");
			}(e, t));
		}
		tap(e, t, n) {
			a_(e.currentTarget, {
				action: this.config.tap_action,
				automatic: () => this.openRoom(t, n),
				openPopup: (e) => e ? this.popup({ entityId: e }) : this.listDevices(t, n)
			});
		}
		openRoom(e, t) {
			let { answer: n } = this;
			(typeof n == "object" ? n.hasRoomPage(t.id) : this.ownDashboard !== void 0) ? lr(this, dr(t.id)) : this.listDevices(e, t);
		}
		listDevices(e, t) {
			let n = d_(t).map(({ title: t, entities: n }) => ({
				title: S(e, t),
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
			let { buttons: r, wide: i } = this.config, a = (r ?? []).map((e) => typeof e == "string" ? { entity: e } : e), o = a.length > 0, s = o ? a : m0(e, t, i === !0), c = n && j(this.dashboard) !== "sky" ? "light" : M(e);
			return v`<div class="icons ${o ? "own" : ""}">
      ${s.map((n) => this.icon(e, n, t, c))}
    </div>`;
		}
		icon(e, { entity: t, icon: n, tap_action: r }, i, a) {
			let o = e.states[t], s = j(this.dashboard), c = () => this.popup({ entityId: t });
			return v`<button
      class="device ${gl(t) && R(o) ? "active" : ""} ${o ? "" : "missing"}"
      style=${lp(cp(o, s, a, i), s, a)}
      aria-label="${c_(o, t)}: ${dl(e, o)}"
      @click=${(n) => {
				o && a_(n.currentTarget, {
					entityId: t,
					action: r,
					automatic: () => i_(e, t, c),
					openPopup: (e = t) => this.popup({ entityId: e })
				});
			}}
      @contextmenu=${(e) => {
				e.preventDefault(), o && c();
			}}
    >
      <ha-icon .icon=${o ? n || cl(o).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
		}
	};
})), 
// src/cards/editor/descriptions.ts
_0 = /* @__PURE__ */ t({ DESCRIPTIONS: () => ty }), ev, tv, nv, q, rv, iv, av, ov, sv, cv, lv, uv, dv, fv, pv, mv, hv, gv, _v, ey, ty, ny = e((() => {
	fp(), ol(), A(), L(), U(), C(), N(), r_(), g0(), rp(), ev = [
		"more-info",
		"navigate",
		"url",
		"perform-action",
		"assist",
		"none"
	], tv = ["toggle", ...ev], nv = {
		weather: { label: "weather" },
		problems: { label: "chip_problems" },
		lights: { label: "lights" },
		openings: { label: "chip_openings" },
		batteries: { label: "chip_batteries" },
		temperature: {
			label: "chip_temperature",
			isOfRoom: !0
		},
		humidity: {
			label: "chip_humidity",
			isOfRoom: !0
		},
		presence: {
			label: "chip_presence",
			isOfRoom: !0
		},
		all_good: { label: "all_good" },
		dark_mode: { label: "chip_dark_mode" }
	}, q = (e, t, n) => ({
		name: e,
		label: t,
		helper: n,
		selector: { boolean: {} }
	}), rv = (e) => e.rooms.map(({ id: e, name: t }) => ({
		value: e,
		label: t
	})), iv = (e, t, n, r, i) => {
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
	}, av = (e, t) => ({ object: {
		multiple: !0,
		label_field: "entity",
		fields: {
			entity: {
				label: S(e, "entity"),
				selector: { entity: {} },
				required: !0
			},
			...Object.fromEntries(Object.entries(t).map(([t, { label: n, helper: r, selector: i }]) => [t, {
				label: S(e, n),
				description: r && S(e, r),
				selector: i
			}]))
		}
	} }), ov = (e, t) => {
		let n = e[t];
		if (!Array.isArray(n)) return e;
		let r = n.map((e) => typeof e == "string" ? { entity: e } : e);
		return {
			...e,
			[t]: r
		};
	}, sv = (e, t) => {
		let n = pc(e.color ?? t);
		return {
			...e,
			color: typeof n == "string" ? w(n) : void 0
		};
	}, cv = (e) => "color" in e ? {
		...e,
		color: pc(e.color)
	} : e, lv = (e) => e.color ? [{
		label: "automatic_color",
		icon: "mdi:palette-outline",
		change: { color: void 0 }
	}] : [], uv = (e, t, n, r) => {
		let [i, a] = [`${r}_entity`, `${r}_attribute`];
		if (!(i in t)) return t;
		let o = e.states[String(t[i])]?.attributes ?? {};
		return String(n[a]) in o ? t : {
			...t,
			[a]: void 0
		};
	}, dv = {
		fields: (e, t, n) => [
			{
				name: "room",
				label: "room",
				helper: "room_note",
				selector: { select: {
					mode: "dropdown",
					options: rv(n)
				} },
				required: !0
			},
			q("wide", "wide"),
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
			...iv(t, "subtitle_entity", "subtitle_attribute", "subtitle_entity", "subtitle_entity_note"),
			q("hide_subtitle", "hide_subtitle"),
			...iv(t, "value_entity", "value_attribute", "value_entity", "value_note"),
			q("hide_value", "hide_value"),
			{
				name: "buttons",
				label: "buttons",
				selector: av(e, {
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					},
					tap_action: {
						label: "tap",
						helper: "tap_button_note",
						selector: { ui_action: { actions: tv } }
					}
				})
			},
			q("hide_buttons", "hide_buttons"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_room_note",
				selector: { ui_action: { actions: ev } }
			}
		],
		toForm: (e, t, n) => sv(ov(t, "buttons"), n.rooms.find(({ id: e }) => e === t.room)?.color),
		fromForm: (e, t, n) => {
			let r = uv(e, cv(t), n, "value");
			return uv(e, r, n, "subtitle");
		},
		actions: (e, t, n) => [...function(e, t, n) {
			if (Array.isArray(t.buttons) && t.buttons.length > 0) return [{
				label: "buttons_automatic",
				icon: "mdi:restore",
				change: { buttons: void 0 }
			}];
			let r = n.rooms.find(({ id: e }) => e === t.room), i = r ? m0(e, r, t.wide === !0) : [];
			return i.length === 0 ? [] : [{
				label: "buttons_take_over",
				icon: "mdi:playlist-edit",
				change: { buttons: i }
			}];
		}(e, t, n), ...lv(t)]
	}, fv = {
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
			q("full_name", "full_name", "full_name_note"),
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
			q("hide_control", "hide_control", "hide_control_note"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_device_note",
				selector: { ui_action: {
					actions: tv,
					default_action: "more-info"
				} }
			}
		],
		toForm: (e, t, n, r) => {
			let i = String(t.entity), a = ds(r) ? "lamplight" : r, o = cp(e.states[i], a, M(e), ru(e, n, i));
			return sv(t, o);
		},
		fromForm: (e, t) => cv(t),
		actions: (e, t) => lv(t)
	}, pv = (e) => typeof e == "object" && !!e && Object.keys(e).join() === "entity", mv = {
		fields: (e) => [{
			name: "entities",
			label: "devices",
			selector: av(e, {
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
			required: !0
		}, q("full_name", "full_name", "full_name_note")],
		toForm: (e, t) => ov(t, "entities"),
		fromForm: (e, t) => {
			if (!("entities" in t)) return t;
			let n = Array.isArray(t.entities) ? np(t.entities) : [];
			return {
				...t,
				entities: n.map((e) => pv(e) ? e.entity : e)
			};
		}
	}, hv = ({ exclude: e }) => Array.isArray(e) ? e.filter(I) : [], gv = {
		fields: (e, t, n) => [{
			name: "areas",
			label: "rooms",
			helper: "areas_note",
			selector: { select: {
				mode: "dropdown",
				multiple: !0,
				options: rv(n)
			} }
		}, {
			name: "exclude",
			label: "exclude",
			selector: { entity: { multiple: !0 } }
		}],
		toForm: (e, t) => ({
			...t,
			exclude: hv(t).map(F)
		}),
		fromForm: (e, t, n) => {
			if (!Array.isArray(t.exclude)) return t;
			let r = new Map(hv(n).map((e) => [F(e), e]));
			return {
				...t,
				exclude: t.exclude.map((e) => r.get(e) ?? e)
			};
		}
	}, _v = { fields: (e, t, n) => {
		let r = !!t.room, i = hg.filter((e) => !!nv[e].isOfRoom === r).map((t) => ({
			value: t,
			label: S(e, nv[t].label)
		}));
		return [
			{
				name: "room",
				label: "room",
				helper: "header_room_note",
				selector: { select: {
					mode: "dropdown",
					options: rv(n)
				} }
			},
			{
				name: "title",
				label: "title",
				helper: r ? "as_room" : "greeting_note",
				selector: { text: {} }
			},
			...r ? [] : [q("hide_date", "hide_date")],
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
	} }, ey = { fields: () => [{
		name: "heading",
		label: "heading",
		selector: { text: {} },
		required: !0
	}, {
		name: "icon",
		label: "icon",
		selector: { icon: {} }
	}] }, ty = {
		room: dv,
		entity: fv,
		devices: mv,
		active: gv,
		header: _v,
		heading: ey
	};
}));
function ry(e, t) {
	let n = oy.get(t);
	if (n?.hass === e) return n.home;
	let r = (
	// src/cards/base-card.ts
	function(e) {
		return Object.keys(e.entities).filter((e) => e.startsWith("light.")).map((t) => e.states[t]?.attributes.entity_id).join("|");
	})(e), i = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === i && n.groups === r) return n.hass = e, n.home;
	let a = tu(e, t), { entities: o, devices: s, areas: c } = e;
	return oy.set(t, {
		hass: e,
		groups: r,
		entities: o,
		devices: s,
		areas: c,
		stateCount: i,
		home: a
	}), a;
}
async function iy(e) {
	let [{ cardEditor: t }, { DESCRIPTIONS: n }] = await Promise.all([Promise.resolve().then(() => (sp(), ip)), Promise.resolve().then(() => (ny(), _0))]);
	return t(n[e]);
}
var ay, oy, J, Y, X = e((() => {
	x(), U(), id(), ef(), N(), nf(), ay = { type: "custom:full-house" }, oy = /* @__PURE__ */ new WeakMap(), J = l`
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
`, Y = class extends b {
		constructor(...e) {
			super(...e), this.isAnswerNew = !1, this.onAnswer = () => {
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
			this.styles = J;
		}
		connectedCallback() {
			super.connectedCallback(), this.urlPath = fu(), this.stopListening = cd(this.onAnswer), this.onAnswer(), this.hass && this.config && this.isLookKnown && co(this.hass, this.dashboard);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.();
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
			return e === ay ? void 0 : e;
		}
		get isAutomatic() {
			return this.ownDashboard !== void 0 && rd(this.ownDashboard);
		}
		get answer() {
			return this.hass ? pd(this.hass, this.urlPath) : "pending";
		}
		get dashboard() {
			let { ownDashboard: e } = this;
			return e && this.isAutomatic ? e : ud(e, this.answer) ?? ay;
		}
		get isLookKnown() {
			return this.isAutomatic || this.answer !== "pending";
		}
		home(e) {
			return ry(e, this.dashboard);
		}
		roomOf(e, t) {
			return ru(e, this.home(e), t);
		}
		popup(e) {
			this.hass && function(e, t, n) {
				W?.isConnected || (W = document.createElement("fh-popup"), tf().appendChild(W)), W.hass = e, W.open(t, n);
			}(this.hass, this.dashboard, e);
		}
		shouldUpdate(e) {
			if (!this.hass || !this.config) return !1;
			if (this.isAnswerNew || e.size !== 1 || !e.has("hass")) return !0;
			let t = e.get("hass"), n = this.hass;
			return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.selectedTheme !== n.selectedTheme || t.formatEntityState !== n.formatEntityState || this.watched(n).some((e) => t.states[e] !== n.states[e]);
		}
		willUpdate(e) {
			super.willUpdate(e), this.isAnswerNew = !1, this.preview && this.ownDashboard && function(e) {
				nd.delete(e);
			}(this.ownDashboard), this.look = j(this.dashboard), this.hass && this.isLookKnown && co(this.hass, this.dashboard);
		}
		requestUpdate(e, t) {
			super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
				W?.isConnected && W.hass !== e && (W.hass = e);
			}(this.hass), this.isConnected && this.config && this.isLookKnown && co(this.hass, this.dashboard));
		}
	};
})), 
// node_modules/lit-html/directive.js
sy = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, n = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), ly = class {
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
hn();
var { I: uy } = pn, dy = (e) => e, fy = () => document.createComment(""), py = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new uy(r.insertBefore(fy(), i), r.insertBefore(fy(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = dy(e).nextSibling;
				dy(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, my = (e, t, n = e) => (e._$AI(t, n), e), hy = {}, gy = (e, t = hy) => e._$AH = t, _y = (e) => {
	e._$AR(), e._$AA.remove();
};
// node_modules/lit-html/directives/repeat.js
hn();
var e2 = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, t2 = n(class extends ly {
	constructor(e) {
		if (super(e), e.type !== sy.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = my(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = my(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = my(i[d], a[m]), py(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = my(i[f], a[p]), py(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = e2(o, p, m), u = e2(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = py(e, i[d]);
					my(t, a[p]), c[p] = t;
				} else c[p] = my(n, a[p]), py(e, i[d], n), i[t] = null;
				p++;
			} else _y(i[f]), f--;
		} else _y(i[d]), d++;
		for (; p <= m;) {
			let t = py(e, c[m + 1]);
			my(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && _y(e);
		}
		return this.ut = o, gy(e, c), en;
	}
});
x(), L();
var n2 = l`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
`;
function r2(e, t, n, r = !1) {
	return v`<div class="devices">
    ${t2(n, F, (n) => {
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
	})}
  </div>`;
}
x(), ol(), L(), C(), V(), X(), mg();
var r = class extends Y {
	static {
		this.styles = [
			J,
			n2,
			fg,
			l`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `
		];
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return iy("active");
	}
	setConfig(e) {
		dc(e, {
			areas: "areas",
			exclude: "entities"
		}), super.setConfig(e);
	}
	watched(e) {
		let { areas: t, exclude: n } = this.config ?? {}, r = new Set(n?.map(F));
		return this.home(e).rooms.filter((e) => !t?.length || t.includes(e.id)).flatMap((e) => [
			...e.media,
			...e.climates,
			...e.devices.filter((e) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(e))
		]).filter((e) => !r.has(e));
	}
	render() {
		let { hass: e } = this;
		if (!e) return y;
		let { areas: t } = this.config ?? {};
		if (t?.length && !t.some((t) => e.areas[t])) return pg(e, "room_unknown");
		let n = this.watched(e).filter((t) => R(e.states[t]) && !sl(e.states[t]));
		return n.length === 0 ? v`<div class="surface empty">${S(e, "nothing_active")}</div>` : r2(e, this.ownDashboard, n, !0);
	}
};
sp(), x(), ol(), L(), X(), mg(), c0();
var a2 = 4, o2 = class extends Y {
	static {
		this.styles = [
			J,
			n2,
			fg
		];
	}
	static getStubConfig(e) {
		let [t] = i0(e);
		return { entities: ((t ? [
			t.lights,
			t.devices,
			...d_(t).map((e) => e.entities)
		] : []).find((e) => e.length > 0) ?? [a0(e)].filter((e) => e !== void 0)).slice(0, a2) };
	}
	static getConfigElement() {
		return iy("devices");
	}
	setConfig(e) {
		uc(e, "entities"), dc(e, {
			entities: "devices",
			full_name: "flag"
		}), super.setConfig(e);
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched() {
		return this.config?.entities.map(F) ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? y : t.entities.length === 0 ? pg(e, "devices_missing") : r2(e, this.ownDashboard, t.entities, t.full_name);
	}
}, 
// src/core/features.ts
Z = {
	TARGET: 1,
	RANGE: 2,
	FAN: 8,
	PRESET: 16,
	SWING: 32,
	TURN_OFF: 128,
	TURN_ON: 256
}, s2 = {
	OPEN: 1,
	CLOSE: 2,
	POSITION: 4,
	STOP: 8,
	TILT_POSITION: 128
}, Q = {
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
}, c2 = {
	PAUSE: 4,
	STOP: 8,
	RETURN: 16,
	SPEED: 32,
	LOCATE: 512,
	START: 8192,
	CLEAN_AREA: 16384
}, l2 = {
	SPEED: 1,
	PRESET: 8,
	TURN_OFF: 16,
	TURN_ON: 32
};
function $(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
var u2 = {
	light: void 0,
	switch: void 0,
	input_boolean: void 0,
	humidifier: void 0,
	fan: l2,
	climate: Z,
	media_player: Q
}, d2 = (e) => ![
	"off",
	"standby",
	"unknown",
	"unavailable"
].includes(e.state);
function f2(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function p2(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * f2(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
// src/core/pending.ts
var m2 = 5e3, h2 = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), m2), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
};
x(), V();
var g2 = class extends b {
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
		super(), this.pending = new h2(this), this.checked = !1, this.label = "";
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
function _2(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in u2) || e.state === "unavailable") return !1;
		let n = u2[t];
		return !n || $(e, d2(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return y;
	let { entity_id: r } = t;
	return v`<fh-switch
    .checked=${d2(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(B(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
x(), fp(), s_(), ol(), C(), V(), N(), X(), c0();
var e4 = class extends Y {
	constructor(...e) {
		super(...e), this.pending = new h2(this);
	}
	static {
		this.styles = [J, l`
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
		let t = i0(e), [n = a0(e) ?? ""] = [...t.flatMap((e) => [...e.lights, ...e.devices]), ...t.flatMap(d_).flatMap((e) => e.entities)];
		return { entity: n };
	}
	static getConfigElement() {
		return iy("entity");
	}
	setConfig(e) {
		uc(e, "entity"), dc(e, {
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
		let n = e.states[t.entity], r = c_(n, t.entity), i = this.roomOf(e, t.entity), a = t.name || l_(r, t.full_name ? void 0 : i?.name), [o, s] = [j(this.dashboard), M(e)], c = lp(pc(t.color) ?? cp(n, o, s, i), o, s), l = sl(n), u = `surface ${l ? "missing" : ""} ${R(n) ? "on" : ""}`, d = l || !n || t.hide_control ? y : this.control(e, n, a);
		return v`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${t.icon || cl(n).icon}></ha-icon></span>
      <button class="text cover" @click=${(e) => this.tap(e)}>
        <span class="name">${a}</span>
        <span class="label">${dl(e, n)}</span>
      </button>
      ${_2(e, n, a)}
      ${d === y ? y : v`<div class="control">${d}</div>`}
    </div>`;
	}
	tap(e) {
		let { entity: t, tap_action: n } = this.config, r = (e = t) => this.popup({ entityId: e });
		a_(e.currentTarget, {
			entityId: t,
			action: n,
			automatic: r,
			openPopup: r
		});
	}
	control(e, t, n) {
		switch (B(t.entity_id)) {
			case "light": return ul(t) ? v`<fh-slider
          .value=${ll(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${S(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : y;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !$(t, s2.POSITION) ? y : v`<fh-slider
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
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? Q.PAUSE : Q.PLAY, o = $(t, r ? Q.PAUSE | Q.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = $(t, Q.VOLUME) && c !== void 0;
		return v`${o ? v`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${S(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : y}
    ${l ? v`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${S(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : y}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !$(t, Z.TARGET | Z.RANGE)) return y;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = p2(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return v`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${S(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : z(e, this.pending.value("temperature", i))}
      </button>
      <button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${S(e, "increase")}"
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
x(), ol(), C(), X();
var t4 = class extends Y {
	static {
		this.styles = [J, l`
      h2 {
        margin: 12px 4px 4px;
        font-size: 18px;
        line-height: 1.3;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      ha-icon {
        display: inline-flex;
        margin-right: 8px;
        vertical-align: -4px;
        --mdc-icon-size: 20px;
      }
    `];
	}
	static getStubConfig(e) {
		return { heading: S(e, "heading") };
	}
	static getConfigElement() {
		return iy("heading");
	}
	setConfig(e) {
		uc(e, "heading"), dc(e, {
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
x(), L(), C(), fr(), um(), X();
var n4 = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1, r4 = class extends Y {
	constructor(...e) {
		super(...e), this.restore = [];
	}
	static {
		this.styles = [J, l`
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
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => ac(t, n) === e);
		this.restore = [im(this, t?.background === void 0)], this.config?.current !== "home" && this.restore.push(cm(this)), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (let e of this.restore) e();
		this.releaseSpace?.(), this.releaseSpace = void 0;
	}
	updated() {
		!this.isConnected || this.pages().length < 2 || (this.releaseSpace ??= lm(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"));
	}
	pages() {
		let { hass: e, config: t } = this;
		return !e || !t ? [] : t.pages.filter((t) => n4(t, e));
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
		return n.length < 2 ? y : v`<nav aria-label=${S(e, "pages")}>
      <div class="bar">
        ${n.map(({ title: e, path: n, icon: r }) => v`<button
              class="page"
              aria-current=${n === t.current ? "page" : y}
              @click=${() => lr(this, n)}
            >
              <ha-icon .icon=${r ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span>${e}</span>
            </button>`)}
      </div>
    </nav>`;
	}
};
// src/components/dial.ts
x();
var i4 = 130, a4 = 135, o4 = 270, s4 = 54, c4 = (e, t) => {
	let n = (e + a4) * Math.PI / 180, r = (e) => (i4 + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, l4 = `M${c4(0, 96)}A96 96 0 1 1 ${c4(o4, 96)}`, u4 = `M${c4(0, 96)}h0.01`, d4 = Array.from({ length: 55 }, (e, t) => {
	let n = t / s4 * o4;
	return `M${c4(n, 112)}L${c4(n, t % 9 == 0 ? 124 : 118)}`;
}), f4 = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, p4 = class extends b {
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
      transform-origin: ${i4}px ${i4}px;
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
		super(), this.pending = new h2(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
          ${d4.map((e, n) => _t`<path class=${!this.disabled && n / s4 <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${l4} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${l4} />
        <g class="knob" style="transform:rotate(${t * o4}deg)">
          <path d=${u4} />
          <path d=${u4} />
        </g>
        <path
          class="touch"
          d=${l4}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - i4 * n, i = e.clientY - t.top - i4 * n, a = (Math.atan2(i, r) * 180 / Math.PI - a4 + 720) % 360, o = a > 315 ? 0 : Math.min(o4, a);
		return this.toStep(this.min + o / o4 * (this.max - this.min));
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
		let t = f4[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
// src/components/slider.ts
x();
var m4 = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, h4 = 6, g4 = class extends b {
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
		super(), this.pending = new h2(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < h4 || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = m4[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
x(), tm(), C();
var _4 = class extends b {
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
      ${c(em)}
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
		e.has("config") && !e3(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? v`${this.card}` : v`<div class="failed">
        ${this.hass ? S(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !e3(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function e3(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
x(), V();
var t3 = l`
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
`, n3 = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = t3;
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || sl(t) ? [] : this.controls(e, t).filter((e) => e !== y);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? y : v`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(B(this.entity), e, {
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
x(), C(), V();
var r3 = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, i3 = class extends n3 {
	constructor(...e) {
		super(...e), this.pending = new h2(this);
	}
	static {
		this.styles = [t3, l`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${S(e, "now")} ${z(e, r)}` : "", a = $(t, Z.RANGE) && (typeof n.target_temp_low == "number" || !$(t, Z.TARGET)), o = a ? [this.target(e, t, "target_temp_low", S(e, "heat_to"), i), this.target(e, t, "target_temp_high", S(e, "cool_to"), "")] : [this.target(e, t, "temperature", S(e, "target_temperature"), i)], s = typeof n.temperature == "number" || $(t, Z.TARGET | Z.RANGE), c = v`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [v`<div class="targets">
              ${a ? v`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			$(t, Z.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : y,
			$(t, Z.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : y,
			$(t, Z.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : y
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !$(t, n === "temperature" ? Z.TARGET : Z.RANGE)) return i ? this.row(i, "", y) : y;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, p2(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => v`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? v`<div class="dial-row">
        ${l("mdi:minus", S(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${f2(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => z(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", S(e, "increase"), 1)}
      </div>` : this.row(r, i, v`<div class="buttons">
        ${l("mdi:minus", S(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? z(e, this.pending.value(n, a)) : "–"}</output
        >
        ${l("mdi:plus", S(e, "increase"), 1)}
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
			icon: r3[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(S(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
};
x(), C();
var a3 = [
	"curtain",
	"door",
	"gate"
], o3 = class extends n3 {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = a3.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			$(t, s2.POSITION) && typeof n == "number" ? this.slider(S(e, "position"), n, "set_cover_position", "position") : y,
			this.buttons([
				...$(t, s2.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: S(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...$(t, s2.STOP) ? [{
					icon: "mdi:stop",
					label: S(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...$(t, s2.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: S(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			$(t, s2.TILT_POSITION) && typeof r == "number" ? this.slider(S(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : y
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
x(), C();
var s3 = class extends n3 {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [$(t, l2.SPEED) ? this.row(S(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", v`<fh-slider
              label=${S(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : y, $(t, l2.PRESET) ? this.choice(S(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : y];
	}
};
x(), C(), V();
var c3 = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], l3 = [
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
], u3 = class extends n3 {
	static {
		this.styles = [t3, l`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = ll(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = c3.includes(String(r.color_mode));
		return [
			ul(t) ? this.row(S(e, "brightness"), n ? `${a} %` : "–", v`<fh-slider
              label=${S(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : y,
			i.includes("color_temp") ? this.row(S(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", v`<fh-slider
              kind="temperature"
              label=${S(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : y,
			i.some((e) => c3.includes(String(e))) ? this.row(S(e, "color"), n && d ? `${Math.round(u)}°` : "–", v`<fh-slider
                kind="hue"
                label=${S(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${l3.map(({ key: t, shown: n, hs: r }) => v`<button
                      class="color"
                      aria-label=${S(e, t)}
                      title=${S(e, t)}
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
x(), C();
var d3 = 5e3, f3 = class extends n3 {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			asking: { state: !0 }
		};
	}
	static {
		this.styles = [t3, l`
      .ask {
        color: var(--fh-on-warning);
        background: var(--fh-warning);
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
		return t.attributes.code_format ? [v`<div class="note">${S(e, "lock_needs_code")}</div>`] : ["locked", "locking"].includes(t.state) ? this.asking ? [v`<button class="ask" @click=${this.unlock}>${S(e, "unlock_confirm")}</button>`] : [v`<button @click=${this.ask}>${S(e, "unlock")}</button>`] : [v`<button @click=${() => this.call("lock")}>${S(e, "lock")}</button>`];
	}
	ask() {
		this.asking = !0, this.timer = setTimeout(() => this.stopAsking(), d3);
	}
	unlock() {
		this.stopAsking(), this.call("unlock");
	}
	stopAsking() {
		clearTimeout(this.timer), this.asking = !1;
	}
};
x(), C(), V();
var p3 = (e) => ["off", "standby"].includes(e.state), m3 = class extends n3 {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [t3, l`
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
			$(t, Q.SOURCE) ? this.choice(S(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), p3(t)) : y
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return v`<div class="now">
      ${typeof a == "string" && a !== this.broken ? v`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : v`<span class="picture"><ha-icon .icon=${cl(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? v`<div class="artist">${o}</div>` : y}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = p3(t), i = [];
		return $(t, Q.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: S(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), $(t, Q.PAUSE | Q.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: S(e, n ? "pause" : "play"),
			disabled: r || !$(t, n ? Q.PAUSE : Q.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), $(t, Q.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: S(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = p3(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = $(t, Q.MUTE) ? v`<button
          class=${o ? "on" : ""}
          aria-label=${S(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : y;
		if ($(t, Q.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(S(e, "volume"), o ? S(e, "muted") : typeof n == "number" ? `${t} %` : "–", v`<div class="volume">
          <fh-slider
            label=${S(e, "volume")}
            unit=" %"
            .disabled=${r || typeof n != "number"}
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${s}
        </div>`);
		}
		return $(t, Q.VOLUME_STEP) ? this.row(S(e, "volume"), o ? S(e, "muted") : "", v`<div class="buttons">
        <button
          ?disabled=${r}
          aria-label=${S(e, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${r}
          aria-label=${S(e, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${s}
      </div>`) : s;
	}
};
L(), V();
function h3(e, t, n) {
	let r = new Set(t.map(F)), i = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.entities)) {
		if (e.states[t.entity_id] === void 0) continue;
		let r = n(t);
		if (!r) continue;
		let a = `${B(t.entity_id)}.${r}`, o = i.get(a);
		(o === void 0 || t.entity_id.length < o.length) && i.set(a, t.entity_id);
	}
	let a = (t) => !r.has(t) && !e.entities[t]?.hidden, o = (e, t) => t.map((t) => i.get(`${e}.${t}`)).filter((e) => e !== void 0);
	return {
		keys: [...i.keys()],
		all: (e, t) => o(e, t).filter(a),
		best: (e, t) => o(e, t).slice(0, 1).filter(a)
	};
}
var g3 = 10, _3 = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", e6 = ({ parts: e }) => e.flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]);
// src/core/air-purifier-preset.ts
V();
var t6 = [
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
], n6 = "class:", r6 = [
	["aqi", `${n6}pm25`],
	[`${n6}pm10`],
	[`${n6}temperature`],
	[`${n6}humidity`],
	[`${n6}carbon_dioxide`]
];
function i6(e, t, n = []) {
	let r = e.entities[t];
	if (B(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = h3(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${n6}${r}` : void 0;
	}(e, t, r) : void 0), o = t6.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: r6.flatMap((e) => a("sensor", e))
	};
}
// src/core/vacuum-preset.ts
V();
var a6 = [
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
], o6 = [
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
], s6 = [
	"water_shortage",
	"is_water_shortage",
	"no_water",
	"clean_box_empty",
	"dirty_box_full",
	"clean_fluid_empty",
	"bin_full"
], c6 = ["error", "vacuum_error"], l6 = [
	...c6,
	"dock_error",
	"low_water_warning",
	"dirty_water_tank_status",
	"dust_bag_status",
	"detergent_status"
], u6 = [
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
], d6 = [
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
], f6 = [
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
], p6 = "lifespan_";
function m6(e, t, n = []) {
	if (B(t) !== "vacuum") return;
	let r = function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	}(e, t), { keys: i, all: a, best: o } = h3(e, n, (e) => g6(e, r) && !function(e, t) {
		if (B(e.entity_id) !== "select") return !1;
		let n = h6(e.entity_id), r = `${h6(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${p6}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: [`reset_${e}`]
	})), c = {
		settings: a("select", a6),
		actions: o6.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", s6), ...a("sensor", l6)],
		readings: d6.flatMap((e) => o("sensor", e)),
		parts: [...f6, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
var h6 = (e) => e.slice(e.indexOf(".") + 1), g6 = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), _6 = ({ settings: e, actions: t, alerts: n }) => [
	...e,
	...t.map(({ entity: e }) => e),
	...n
];
function eb(e, t, n) {
	switch (B(t)) {
		case "vacuum": {
			let r = m6(e, t, n);
			return r && {
				...r,
				controls: _6(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = i6(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
V(), x(), C(), V();
var tb = 5e3, nb = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: _3(e, t.sensor)
})), rb = class extends n3 {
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
		this.styles = [t3, l`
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
        color: var(--fh-warning);
      }
      .due .level span {
        background: var(--fh-warning);
      }
      button {
        /* Wide enough for both labels in every language, so that it does not grow when it asks. */
        min-width: 128px;
        padding: 0 8px;
      }
      .ask {
        color: var(--fh-on-warning);
        background: var(--fh-warning);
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
		let t = eb(e, this.entity, this.dashboard?.hide);
		if (!t) return [];
		let n = function(e, t) {
			return t.parts.flatMap(({ sensor: t, reset: n }) => {
				let r = e.states[t], i = r && !sl(r) && r.state !== "" ? Number(r.state) : NaN;
				if (!Number.isFinite(i)) return [];
				let a = _3(e, t);
				return [{
					sensor: t,
					reset: n,
					value: i,
					isPercent: a,
					isDue: i <= (a ? g3 : 0)
				}];
			}).sort((e, t) => Number(t.isDue) - Number(e.isDue) || Number(t.isPercent) - Number(e.isPercent) || e.value - t.value);
		}(e, t);
		if (this.atOpening.length === 0) {
			let r = t.keepsUnknownParts ? nb(e, t, n) : [];
			this.atOpening = [...n, ...r];
		}
		return this.atOpening.map((t) => this.level(e, t, n.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = u_(e, t), o = n !== void 0 && this.asking === n, s = S(e, o ? "part_replaced_confirm" : "part_replaced");
		return v`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? dl(e, e.states[t]) : "–"}</span>
        </div>
        ${r ? v`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, i?.value ?? 0))}%"></span>
              </div>` : y}
      </div>
      ${n ? v`<button
              class=${o ? "ask" : ""}
              aria-label="${s}: ${a}"
              ?disabled=${e.states[n]?.state === "unavailable"}
              @click=${() => o ? this.reset(n) : this.ask(n)}
            >
              ${s}
            </button>` : y}
    </div>`;
	}
	ask(e) {
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stopAsking(), tb);
	}
	reset(e) {
		this.stopAsking(), this.hass?.callService("button", "press", { entity_id: e });
	}
	stopAsking() {
		clearTimeout(this.timer), this.asking = void 0;
	}
}, 
// src/core/vacuum-rooms.ts
ib = 3e3;
async function ab(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), ib);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
x(), U(), C(), V();
var ob = class extends n3 {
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
		this.styles = [t3, l`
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
		let t = this.hass?.states[this.entity], n = !!t && !sl(t) && $(t, c2.CLEAN_AREA);
		this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
	}
	async loadAreas(e, t) {
		let n = await ab(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
		t === this.entity && (this.areas = n);
	}
	controls(e, t) {
		let n = m6(e, this.entity, this.dashboard?.hide), r = function(e, t) {
			let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && H(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
			return Number.isFinite(o) ? Math.round(o) : void 0;
		}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : y], a = $(t, c2.CLEAN_AREA);
		return a && this.areas === void 0 ? i : [
			...i,
			a ? this.rooms(e) : y,
			this.settings(e, t, n),
			n ? this.station(e, n) : y,
			r === void 0 ? y : this.row(S(e, "battery"), `${r} %`, y)
		];
	}
	mainButtons(e, t) {
		let n = ["cleaning", "returning"].includes(t.state), r = n && $(t, c2.PAUSE), i = [];
		return r ? i.push({
			icon: "mdi:pause",
			label: S(e, "pause"),
			action: () => this.call("pause")
		}) : $(t, c2.START) && i.push({
			icon: "mdi:play",
			label: S(e, "start"),
			disabled: t.state === "cleaning",
			action: () => this.call("start")
		}), $(t, c2.STOP) && i.push({
			icon: "mdi:stop",
			label: S(e, "stop"),
			disabled: !n && t.state !== "paused",
			action: () => this.call("stop")
		}), $(t, c2.RETURN) && i.push({
			icon: "mdi:home-import-outline",
			label: S(e, "return_home"),
			disabled: ["docked", "returning"].includes(t.state),
			action: () => this.call("return_to_base")
		}), $(t, c2.LOCATE) && i.push({
			icon: "mdi:map-marker-outline",
			label: S(e, "locate"),
			action: () => this.call("locate")
		}), i;
	}
	alert(e, t, n) {
		let r = n.alerts.filter((t) => function(e, t) {
			let n = e.states[t]?.state ?? "";
			return B(t) === "binary_sensor" ? n === "on" : !u6.includes(n);
		}(e, t)), i = r.some((t) => ((e, t) => c6.includes(e.entities[t]?.translation_key ?? ""))(e, t)), a = [...t.state === "error" && !i ? [this.errorText(e, t)] : [], ...r.map((t) => this.alertText(e, t))].join(" · "), { alertHeight: o } = this;
		return v`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : y}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || S(e, "all_good")}
      </button>
    </div>`;
	}
	async toggleAlert(e) {
		let t = e.currentTarget;
		this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
	}
	errorText(e, t) {
		let { error: n } = t.attributes, r = dl(e, t);
		return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
	}
	alertText(e, t) {
		let n = u_(e, t);
		if (B(t) === "binary_sensor") return n;
		let r = e.states[t], i = r?.attributes.description;
		return `${n}: ${typeof i == "string" ? i : dl(e, r)}`;
	}
	rooms(e) {
		if (this.areas === void 0 || this.areas === "failed") return y;
		if (this.areas.length === 0) return e.user?.is_admin ? v`<div class="note">${S(e, "rooms_not_assigned")}</div>` : y;
		let t = this.areas.map((t) => ({
			id: t,
			name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
		})).sort((t, n) => t.name.localeCompare(n.name, ar(e)));
		return this.row(S(e, "rooms_to_clean"), "", v`<div class="rooms">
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
          ${S(e, "clean_rooms")}
        </button>`);
	}
	settings(e, t, n) {
		let r = [$(t, c2.SPEED) ? this.choice(S(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : y, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== y);
		return r.length === 0 ? y : v`<div class="settings">${r}</div>`;
	}
	setting(e, t) {
		let n = e.states[t], r = u_(e, t);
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
			label: S(e, n),
			disabled: e.states[t]?.state === "unavailable",
			action: () => void e.callService("button", "press", { entity_id: t })
		})), !0);
	}
};
x(), V();
var sb = {
	"fh-light-controls": u3,
	"fh-climate-controls": i3,
	"fh-cover-controls": o3,
	"fh-media-controls": m3,
	"fh-vacuum-controls": ob,
	"fh-upkeep-controls": rb,
	"fh-fan-controls": s3,
	"fh-lock-controls": f3
}, cb = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]);
// node_modules/lit-html/directives/keyed.js
hn();
var lb = n(class extends ly {
	constructor() {
		super(...arguments), this.key = y;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (gy(e), this.key = t), n;
	}
});
x(), C(), sf(), mf();
var ub = {
	config: { views: [] },
	editMode: !0
}, db = { views: [] }, fb = class extends b {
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
		this.styles = [rf, l`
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
		super.connectedCallback(), cf().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return y;
		if (!t) return v`<p class="note">${S(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return v`${this.cards.length > 0 ? this.list(e) : y}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? v`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${S(e, "add_another_card")}
            </button>` : this.isInvalid ? v`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${S(e, "discard")}
            </button>` : y}`;
	}
	list(e) {
		return this.cards.map((t, n) => v`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? v`<button
                  class="icon"
                  aria-label="${S(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : y}
          <button
            class="icon"
            aria-label="${S(e, "remove")}: ${t.type}"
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
      .lovelace=${db}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? v`<hui-card-element-editor
        .hass=${e}
        .lovelace=${ub}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			pb(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${S(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? v`${lb(this.revision, v`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && pb(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : v`<p class="note">${S(e, "no_card_editor")}</p>`;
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
}, pb = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "";
L(), V();
function mb(e, t, n) {
	return tc(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
function hb(e, t) {
	let n = t8(e, t), r = t.filter((e) => !n.includes(e));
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
var gb = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function _b(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var e8 = (e) => e?.sections !== void 0 || e?.add !== void 0, t8 = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function n8(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function r8(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var i8 = (e, t) => JSON.stringify(e) === JSON.stringify(t);
x(), L(), C(), sf(), mf();
var a8 = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], o8 = class extends b {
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
		this.styles = [rf, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), cf().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? y : v`<label>
        ${S(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return v`<label>
        ${S(e, "text")}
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
		if (this.hasForm === void 0) return v`<p class="note">${S(e, "loading")}</p>`;
		let n = t.entities.map(F);
		return this.hasForm ? v`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${a8}
        .computeLabel=${(t) => S(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : v`<label>
      ${S(e, "entities_by_line")}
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
s8 = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = c8(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = c8(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function c8(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
x(), mm(), C(), V(), hh(), sf();
var l8 = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, u8 = [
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
], d8 = class extends b {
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
			rf,
			af,
			of,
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
		super(), this.sort = new s8(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.urlPath = null, this.scope = "entities", this.items = [], this.isDirty = !1, this.isAsking = !1, this.isSaving = !1, this.message = "", this.yaml = "", this.announcement = "";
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
        ${t2(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${u8.map(({ section: t, icon: n }) => v`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${S(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${S(e, "reset")}
      </button>
      ${this.footer(e)}` : y;
	}
	scopes(e) {
		let t = B(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => v`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && B(t) === B(e) && e8(n)).length;
		}(this.entity, this.dashboard.popups);
		return v`<fieldset>
      <legend>${S(e, "applies_to")}</legend>
      ${r("entities", S(e, "only_this_device"))}
      ${r("domains", `${S(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? v`<p class="note">${S(e, "others_keep_own")}: ${i}</p>` : y}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => v`<button
        class="icon"
        aria-label="${S(e, n)}: ${a}"
        title=${S(e, n)}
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
          aria-label="${S(e, "move")}: ${a}"
          title=${S(e, "move")}
          @pointerdown=${this.sort.start}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : v`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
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
        <p class="problem">${S(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${S(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${S(e, "discard")}</button>
        </div>
      </div>` : v`<div class="footer">
      ${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.yaml ? v`<pre tabindex="0">${this.yaml}</pre>` : y}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${S(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${S(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? S(t, l8[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || S(t, "text") : e.type === "entities" ? S(t, "entities") : [S(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		return function(e, t) {
			return ic.filter((n) => (n !== "controls" || t) && (n !== "members" || B(e) === "light") && (n !== "upkeep" || ["vacuum", "fan"].includes(B(e))));
		}(this.entity, ((e) => cb.has(B(e)))(this.entity));
	}
	load() {
		let { popups: e } = this.dashboard;
		this.items = hb(function(e, t, n) {
			return tc(e, n === "entities" ? t : { domains: t?.domains }).sections;
		}(this.entity, e, this.scope), this.available()), this.opened = void 0;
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
		return t ? this.message = this.hass ? S(this.hass, "code_invalid") : "" : this.opened = e, !t;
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
		return hb(mb(this.entity, this.dashboard.popups, this.scope), this.available());
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(gb(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(_b(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = S(e, "section_empty");
			return;
		}
		let n = gb(this.items), r = (e) => function(e, t, n, r, i) {
			let a = B(t), o = i8(t8(r, i), t8(mb(t, e, n), i)), s = o ? {} : { sections: r }, c = { ...e?.entities }, l = { ...e?.domains };
			if (c[t] = n8(c[t]), n === "domains") {
				l[a] = {
					...n8(l[a]),
					...s
				};
				for (let [t, n] of Object.entries(c)) {
					if (B(t) !== a || !e8(n)) continue;
					let r = tc(t, e).sections;
					i8(r, tc(t, {
						domains: l,
						entities: c
					}).sections) || (c[t] = {
						...n8(n),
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
			return r8({
				domains: r8(l),
				entities: r8(c)
			});
		}(e, this.entity, this.scope, n, this.available());
		this.isSaving = !0;
		try {
			this.finish(await pm(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof G && t.reason === "yaml", i = n ? t.block : void 0, a = t instanceof Error ? t.message : String(t);
			this.message = n ? S(e, i ? "yaml_settings" : "yaml_dashboard") : `${S(e, "save_failed")}: ${a}`, n && (this.yaml = dh(i ?? { popups: r(this.dashboard.popups) ?? {} }));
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
x(), fp(), N(), X(), L(), U(), C(), V(), id(), ef(), ig(), cg();
var f8 = 12, p8 = "lamplight", m8 = class extends b {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
		};
	}
	static {
		this.styles = [sg, l`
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
      /* Beside a switch the state changes with a tap and must not add a line. */
      .titles:has(+ fh-switch) .label {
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
      ${n2}
    `];
	}
	constructor() {
		super(), this.dashboard = ay, this.backButton = new rg(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = fu(), this.stopListening = cd(() => this.requestUpdate()), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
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
		let [n, r] = [j(this.dashboard), M(e)];
		if (ds(n)) return "";
		if (!("entityId" in t)) return lp(t.kind && uo[t.kind][r], p8, r);
		let i = ru(e, ry(e, this.dashboard), t.entityId);
		return lp(cp(e.states[t.entityId], n, r, i), p8, r);
	}
	onClose(e) {
		e.target === e.currentTarget && (!this.isClosing && (this.isEditing || this.stack.length > 1) ? (e.currentTarget.showModal(), this.renderRoot.querySelector("h2")?.focus(), this.goBack()) : (this.stack = [], this.isEditing = !1, this.remove()));
	}
	header(e, t, n, r, i) {
		return v`<header>
      ${this.stack.length > 1 || this.isEditing ? v`<button class="tool" aria-label=${S(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : y}
      ${r}
      <div class="titles">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${i && !this.isEditing ? _2(e, e.states[i], t) : y}
      <button class="tool" aria-label=${S(e, "close")} @click=${this.requestClose}>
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
		let n = t.kind !== void 0 && !ds(j(this.dashboard)), r = v`<span class="circle ${n ? "active" : ""}">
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
                ${S(e, "all_lights_off")}
              </button>` : y}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = tc(t, this.dashboard.popups), i = v`<span class="circle ${R(n) ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? cl(n).icon}></ha-icon>
    </span>`, a = ru(e, ry(e, this.dashboard), t)?.name, o = r.title ?? l_(c_(n, t), a), s = [a, dl(e, n)].filter(Boolean).join(" · ");
		return v`${this.header(e, o, s, i, t)}
    ${lb(t, v`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, r.sections)}
      </div>`)}`;
	}
	content(e, t, n) {
		return v`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin && this.canSavePopups(e) ? v`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${S(e, "edit_popup")}
              </button>` : y}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${S(e, "more")}
        </button>
      </div>`;
	}
	canSavePopups(e) {
		let t = pd(e, this.urlPath);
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
	section(e, t, n, r) {
		if (n === "controls") return this.controls(e, t);
		if (n === "members") {
			let n = ry(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? y : this.block(S(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return eb(e, t, this.dashboard.hide)?.parts.length ? this.block(S(e, "upkeep"), v`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : y;
		if (n === "history") return this.block(S(e, "history"), this.card({
			type: "history-graph",
			hours_to_show: 24,
			entities: [t]
		}));
		if (n === "device") {
			let n = this.others(e, t, r), i = eb(e, t, this.dashboard.hide) !== void 0, a = n.filter((e) => B(e) === "lock"), o = n.filter((e) => B(e) !== "lock");
			return n.length === 0 ? y : this.block(S(e, "also_on_device"), v`${this.entityCards(a)}
            ${o.length > 0 ? this.card({
				type: "entities",
				entities: i ? o.map((t) => ({
					entity: t,
					name: u_(e, t)
				})) : o,
				show_header_toggle: !1
			}) : y}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(F), !0)) : this.block(n.title, v`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = eb(e, t, r), a = n.includes("controls"), o = n.includes("upkeep"), s = a && o && i && i.parts.length > 0 && i.readings.length > 0 ? i.readings : void 0;
		if (s) {
			let n = this.readings.get(t) ?? s.filter((t) => !sl(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let c = i ? [...a ? i.controls : [], ...o ? e6(i) : []] : [];
		return nu(e, t, r).filter((e) => !c.includes(e)).slice(0, f8);
	}
	controls(e, t) {
		if (B(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (B(t)) {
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
		return !this.hass || e.length === 0 ? y : r2(this.hass, this.dashboard, e, t);
	}
};
L(), U(), C(), r0(), fr(), id();
var h8 = "var(--fh-background)", g8 = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), _8 = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function ex(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var tx = class extends HTMLElement {
	static getConfigElement() {
		return document.createElement("fh-settings-editor");
	}
	static getCreateSuggestions(e) {
		return {
			title: S(e, "home"),
			icon: "mdi:home-outline"
		};
	}
	static async generate(e, t) {
		return function(e, t) {
			rc(e, t), function(e) {
				nd.add(e);
			}(e);
			let { rooms: n } = tu(t, e), r = [function(e, t, n) {
				let r = (e, n = {}) => ({
					type: `custom:${e}`,
					dashboard: t,
					...n
				});
				return {
					title: td(t),
					path: ur,
					icon: "mdi:home-outline",
					type: "sections",
					max_columns: 3,
					background: h8,
					sections: [{
						type: "grid",
						column_span: 2,
						cards: [
							r("fh-header-card", { grid_options: { columns: "full" } }),
							g8(t, S(e, "rooms")),
							...t0(t, n).map(({ room: e, wide: t }) => r("fh-room-card", {
								room: e.id,
								wide: t
							}))
						]
					}],
					sidebar: { sections: [{
						type: "grid",
						cards: [g8(t, S(e, "active_now")), r("fh-active-card")]
					}] }
				};
			}(t, e, n), ...n.map((n) => function(e, t, n) {
				return {
					title: n.name,
					path: dr(n.id),
					icon: n.icon,
					subview: !0,
					type: "sections",
					max_columns: 3,
					background: h8,
					sections: [{
						type: "grid",
						column_span: 3,
						cards: [{
							type: "custom:fh-header-card",
							dashboard: t,
							room: n.id,
							grid_options: { columns: "full" }
						}]
					}, ...d_(n).map(({ title: n, entities: r }) => ({
						type: "grid",
						cards: [g8(t, S(e, n)), {
							type: "custom:fh-devices-card",
							entities: r,
							dashboard: t
						}]
					}))]
				};
			}(t, e, n))];
			return {
				title: td(e),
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
							cards: [...e.cards, a(ur)]
						} : e)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: ex(e.cards ?? [], _8, (e) => ({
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
								sections: ex(e.sections, (e) => _8(e) && r(e).some(_8), (e) => ({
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
					background: h8,
					...e.sections && { type: "sections" },
					...e,
					path: ac(e, t)
				})), S(t, "home")),
				[_u]: e
			};
		}(e, t);
	}
};
x(), L(), A(), tm(), U(), C(), lh(), og(), N(), sf(), mf();
var nx = (e) => typeof e == "string" && e.trim() !== "" ? e : "", rx = {
	title: nx,
	name: nx,
	icon: nx,
	path: (e) => nx(e).trim(),
	weather: nx,
	color: (e) => ox(e),
	accent_color: (e) => ox(e)
}, ix = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, rx[e]?.(t) ?? t])), ax = (e) => e === void 0 ? void 0 : String(e).split(",").map(Number), ox = (e) => Array.isArray(e) ? e.join(", ") : void 0, sx = w(lo.base).join(", "), cx = class extends b {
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
			rf,
			af,
			l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${ag}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${c(em)}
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.sort = new s8(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = oh(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return K(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, S(e, "new_page"))));
		}, this.isTakenOver = !1, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		rc(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), cf().then(({ form: e }) => this.hasForm = e);
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && co(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? y : this.hasForm === void 0 ? v`<p class="note">${S(e, "loading")}</p>` : this.hasForm ? v`${this.message ? v`<p class="problem" role="alert">${this.message}</p>` : y}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.isTakenOver ? y : this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : v`<p class="note">${S(e, "no_form")}</p>`;
	}
	group(e, t, n, r = !1) {
		return v`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${S(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = us.map((t) => ({
			value: t,
			label: S(e, `style_${t}`)
		})), r = {
			name: "accent_color",
			label: "accent_color",
			selector: { color_rgb: {} }
		}, i = {
			name: "theme_color",
			label: "theme_color",
			selector: { boolean: {} }
		}, a = j(t) === "focus", o = j(t) === "lamplight";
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
			style: j(t),
			...a && { accent_color: ax(t.accent_color ?? sx) },
			...o && { theme_color: t.theme_color === !0 },
			weather: t.weather
		}, (e) => {
			let n = ix(e);
			(e.style ?? j(t)) === j({}) && (n.style = void 0), n.accent_color === sx && (n.accent_color = void 0), this.change(K(t, n));
		})}
    ${a && t.accent_color ? v`<button
            class="reset-accent"
            @click=${() => this.change(K(t, { accent_color: void 0 }))}
          >
            <ha-icon icon="mdi:restore"></ha-icon>${S(e, "standard_color")}
          </button>` : y}`;
	}
	rooms(e, t) {
		let { isTakenOver: n } = this, r = gm(e, t).filter((e) => !(n && e.isHidden)), i = n ? "rooms_note_taken_over" : "rooms_note";
		return v`<p class="note">${S(e, r.length > 0 ? i : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${t2(r, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order && !n ? v`<button
              class="reset-order"
              @click=${() => this.change(K(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${S(e, "sort_by_name")}
            </button>` : y}`;
	}
	room(e, t, n) {
		let r = t.rooms?.[n.id], i = {
			name: r?.name,
			icon: r?.icon,
			color: ax(n.color)
		};
		return this.row({
			list: "rooms",
			key: n.id,
			label: n.name,
			isHidden: n.isHidden,
			isSortable: !this.isTakenOver,
			head: v`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.isTakenOver ? y : this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(_m(t, n.id, { hide: !n.isHidden }))),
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
			], i, (e) => this.change(_m(t, n.id, ix(e))))}
        ${r?.color ? v`<button
                class="reset-color"
                @click=${() => this.change(_m(t, n.id, { color: void 0 }))}
              >
                ${S(e, "automatic_color")}
              </button>` : y}`
		});
	}
	hiddenDevices(e, t) {
		return v`<p class="note">
        ${S(e, this.isTakenOver ? "hidden_note_taken_over" : "hidden_note")}
      </p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(F) }, ({ hide: e }) => this.change(function(e, t) {
			return K(e, { hide: t.map((t) => e.hide?.find((e) => F(e) === t) ?? t) });
		}(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return v`<p class="note">${S(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${t2(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${S(e, "add_page")}
      </button>`;
	}
	page(e, t, n, r) {
		let i = String(this.pageKeys[r]);
		return this.row({
			list: "pages",
			key: i,
			label: nx(n.title) || S(e, "new_page"),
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
				path: ac(n, r)
			}, (e) => this.change(th(t, r, ix(e))))}
        ${n.sections ? v`<p class="note">${S(e, "sections_note")}</p>` : v`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(th(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	popups(e, t) {
		let n = uu.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(nh(t, e, n, {}));
		};
		return v`<p class="note">${S(e, "popups_note")}</p>
      <ul data-list="popups">
        ${t2(function(e) {
			return ["domains", "entities"].flatMap((t) => Object.entries(e?.[t] ?? {}).map(([e, n]) => ({
				scope: t,
				id: e,
				popup: n ?? {}
			})));
		}(t.popups), ({ scope: e, id: t }) => `${e}/${t}`, ({ scope: n, id: r, popup: i }) => this.row({
			list: "popups",
			key: `${n}/${r}`,
			label: n === "domains" ? this.kind(e, r) : c_(e.states[r], r),
			note: S(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : c_(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], rh({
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
			}, (e) => this.change(nh(t, n, r, ix(e))))}
                ${i.sections || i.add ? v`<button
                        class="reset-content"
                        @click=${() => this.change(nh(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${S(e, "reset_content")}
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
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", nx(e)) : r("domains", nx(t)))}`;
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
                aria-label="${S(this.hass, "move")}: ${n}"
                title=${S(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : y}
        ${o}
        <span class="grow"
          >${n}${r ? v`<span class="kind">${r}</span>` : y}</span
        >
        ${s}
        ${this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u)}
      </div>
      ${u ? v`<div class="form">${c()}</div>` : y}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return v`<button
      class="icon"
      aria-label="${S(this.hass, t)}: ${n}"
      title=${S(this.hass, t)}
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
      .computeLabel=${({ name: e }) => S(this.hass, r[e])}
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
		let i = _b(gm(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return K(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = _b(this.pageKeys, e, t), this.change(eh(n, (n) => _b(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0), this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(eh(e, (e) => e.filter((e, n) => n !== t)));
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
		let n = rh(e);
		try {
			if (this.isCodeInvalid) throw Error(S(t, "code_invalid"));
			rc(n, t);
		} catch (e) {
			let n = e instanceof Error ? e.message : String(e);
			this.message = `${S(t, "not_applied")} ${n.replace(/^Full House Dashboard: /, "")}`, this.reportCheck(!1);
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
r_(), c0(), g0(), C(), N(), ig(), dg();
var lx = {
	"fh-slider": g4,
	"fh-switch": g2,
	"fh-dial": p4,
	...sb,
	"fh-popup-editor": d8,
	"fh-section-editor": o8,
	"fh-cards-editor": fb,
	"fh-settings-editor": cx,
	"fh-settings-dialog": ug,
	"fh-card-editor": op,
	"fh-embedded-card": _4,
	"fh-popup": m8,
	"fh-entity-card": e4,
	"fh-room-card": h0,
	"fh-header-card": t_,
	"fh-heading-card": t4,
	"fh-devices-card": o2,
	"fh-navigation-card": r4,
	"fh-active-card": r,
	"ll-strategy-dashboard-full-house": tx
};
function ux() {
	(function() {
		if (document.getElementById(ps)) return;
		let e = document.createElement("style");
		e.id = ps, e.textContent = `${mi}
${(
		// src/core/tokens.ts
		function() {
			let e = {
				"accent-base": lo.base,
				"accent-bright": lo.bright,
				...ho
			};
			return [
				`:root { ${ms(e)} }`,
				...us.flatMap((e) => {
					let { shared: t, light: n, dark: r } = ls[e], i = `:root[data-fh-style="${e}"]`;
					return [`${i} { ${ms({
						...t,
						...n
					})} }`, `${i}[data-fh-mode="dark"] { ${ms(r)} }`];
				}),
				aa.flatMap((e) => ["light", "dark"].flatMap((t) => _i.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(ha[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
			].join("\n");
		})()}`, document.head.append(e);
	})(), customElements.get("fh-popup") || (
	// src/popup/back-button.ts
	function() {
		let e = (e) => {
			ng === 0 && eg(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	})();
	for (let [e, t] of Object.entries(lx)) customElements.get(e) || customElements.define(e, t);
	(
	// src/cards/picker.ts
	function() {
		window.customCards = window.customCards ?? [];
		for (let e of o0) window.customCards.some(({ type: t }) => t === `fh-${e}-card`) || window.customCards.push(s0(e));
	})(), window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
		get description() {
			return S({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
ux();
export { ux as register };
