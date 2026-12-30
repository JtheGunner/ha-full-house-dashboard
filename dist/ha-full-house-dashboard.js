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
var an = Object.defineProperty, e = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) an(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || an(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, 
// node_modules/@lit/reactive-element/css-tag.js
C2, i, a, o, s, c, l, u, d, f = e((() => {
	C2 = globalThis, i = C2.ShadowRoot && (C2.ShadyCSS === void 0 || C2.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, a = Symbol(), o = /* @__PURE__ */ new WeakMap(), s = class {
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
			let t = document.createElement("style"), r = C2.litNonce;
			r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
		}
	}, d = i ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
		let t = "";
		for (let n of e.cssRules) t += n.cssText;
		return c(t);
	})(e) : e;
})), 
// node_modules/@lit/reactive-element/reactive-element.js
p, m, ee, te, ne, re, ie, ae, oe, se, ce, le, ue, de, fe, pe = e((() => {
	f(), {is: p, defineProperty: m, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re} = Object, ie = globalThis, ae = ie.trustedTypes, oe = ae ? ae.emptyScript : "", se = ie.reactiveElementPolyfillSupport, ce = (e, t) => e, le = {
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
	}, ue = (e, t) => !p(e, t), de = {
		attribute: !0,
		type: String,
		converter: le,
		reflect: !1,
		useDefault: !1,
		hasChanged: ue
	}, Symbol.metadata ??= Symbol("metadata"), ie.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap(), fe = class extends HTMLElement {
		static addInitializer(e) {
			this._$Ei(), (this.l ??= []).push(e);
		}
		static get observedAttributes() {
			return this.finalize(), this._$Eh && [...this._$Eh.keys()];
		}
		static createProperty(e, t = de) {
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
			return this.elementProperties.get(e) ?? de;
		}
		static _$Ei() {
			if (this.hasOwnProperty(ce("elementProperties"))) return;
			let e = re(this);
			e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
		}
		static finalize() {
			if (this.hasOwnProperty(ce("finalized"))) return;
			if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ce("properties"))) {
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
				let i = (n.converter?.toAttribute === void 0 ? le : n.converter).toAttribute(t, n.type);
				this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
			}
		}
		_$AK(e, t) {
			let n = this.constructor, r = n._$Eh.get(e);
			if (r !== void 0 && this._$Em !== r) {
				let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? le : e.converter;
				this._$Em = r;
				let a = i.fromAttribute(t, e.type);
				this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
			}
		}
		requestUpdate(e, t, n, r = !1, i) {
			if (e !== void 0) {
				let a = this.constructor;
				if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ue)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
	}, fe.elementStyles = [], fe.shadowRootOptions = { mode: "open" }, fe[ce("elementProperties")] = /* @__PURE__ */ new Map(), fe[ce("finalized")] = /* @__PURE__ */ new Map(), se?.({ ReactiveElement: fe }), (ie.reactiveElementVersions ??= []).push("2.1.2");
}));
// node_modules/lit-html/lit-html.js
function me(e, t) {
	if (!et(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ye === void 0 ? t : ye.createHTML(t);
}
function he(e, t, n = e, r) {
	if (t === ft) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = Ee(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = he(e, i._$AS(e, t.values), i, r)), t;
}
var ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, et, tt, nt, rt, it, at, ot, st, ct, lt, ut, h, dt, ft, g, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct, wt, Tt, Et = e((() => {
	ge = globalThis, _e = (e) => e, ve = ge.trustedTypes, ye = ve ? ve.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, be = "$lit$", xe = `lit$${Math.random().toFixed(9).slice(2)}$`, Se = "?" + xe, Ce = `<${Se}>`, we = document, Te = () => we.createComment(""), Ee = (e) => e === null || typeof e != "object" && typeof e != "function", et = Array.isArray, tt = (e) => et(e) || typeof e?.[Symbol.iterator] == "function", nt = "[ 	\n\f\r]", rt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, it = /-->/g, at = />/g, ot = RegExp(`>|${nt}(?:([^\\s"'>=/]+)(${nt}*=${nt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), st = /'/g, ct = /"/g, lt = /^(?:script|style|textarea|title)$/i, ut = (e) => (t, ...n) => ({
		_$litType$: e,
		strings: t,
		values: n
	}), h = ut(1), dt = ut(2), ut(3), ft = Symbol.for("lit-noChange"), g = Symbol.for("lit-nothing"), pt = /* @__PURE__ */ new WeakMap(), mt = we.createTreeWalker(we, 129), ht = (e, t) => {
		let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = rt;
		for (let t = 0; t < n; t++) {
			let n = e[t], s, c, l = -1, u = 0;
			for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === rt ? c[1] === "!--" ? o = it : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = ot) : (lt.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = ot) : o = at : o === ot ? c[0] === ">" ? (o = i ?? rt, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? ot : c[3] === "\"" ? ct : st) : o === ct || o === st ? o = ot : o === it || o === at ? o = rt : (o = ot, i = void 0);
			let d = o === ot && e[t + 1].startsWith("/>") ? " " : "";
			a += o === rt ? n + Ce : l >= 0 ? (r.push(s), n.slice(0, l) + be + n.slice(l) + xe + d) : n + xe + (l === -2 ? t : d);
		}
		return [me(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
	}, gt = class e {
		constructor({ strings: t, _$litType$: n }, r) {
			let i;
			this.parts = [];
			let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ht(t, n);
			if (this.el = e.createElement(l, r), mt.currentNode = this.el.content, n === 2 || n === 3) {
				let e = this.el.content.firstChild;
				e.replaceWith(...e.childNodes);
			}
			for (; (i = mt.nextNode()) !== null && c.length < s;) {
				if (i.nodeType === 1) {
					if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(be)) {
						let t = u[o++], n = i.getAttribute(e).split(xe), r = /([.?@])?(.*)/.exec(t);
						c.push({
							type: 1,
							index: a,
							name: r[2],
							strings: n,
							ctor: r[1] === "." ? bt : r[1] === "?" ? xt : r[1] === "@" ? St : yt
						}), i.removeAttribute(e);
					} else e.startsWith(xe) && (c.push({
						type: 6,
						index: a
					}), i.removeAttribute(e));
					if (lt.test(i.tagName)) {
						let e = i.textContent.split(xe), t = e.length - 1;
						if (t > 0) {
							i.textContent = ve ? ve.emptyScript : "";
							for (let n = 0; n < t; n++) i.append(e[n], Te()), mt.nextNode(), c.push({
								type: 2,
								index: ++a
							});
							i.append(e[t], Te());
						}
					}
				} else if (i.nodeType === 8) {
					if (i.data === Se) c.push({
						type: 2,
						index: a
					});
					else {
						let e = -1;
						for (; (e = i.data.indexOf(xe, e + 1)) !== -1;) c.push({
							type: 7,
							index: a
						}), e += xe.length - 1;
					}
				}
				a++;
			}
		}
		static createElement(e, t) {
			let n = we.createElement("template");
			return n.innerHTML = e, n;
		}
	}, _t = class {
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
			let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? we).importNode(t, !0);
			mt.currentNode = r;
			let i = mt.nextNode(), a = 0, o = 0, s = n[0];
			for (; s !== void 0;) {
				if (a === s.index) {
					let t;
					s.type === 2 ? t = new vt(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ct(i, this, e)), this._$AV.push(t), s = n[++o];
				}
				a !== s?.index && (i = mt.nextNode(), a++);
			}
			return mt.currentNode = we, r;
		}
		p(e) {
			let t = 0;
			for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
		}
	}, vt = class e {
		get _$AU() {
			return this._$AM?._$AU ?? this._$Cv;
		}
		constructor(e, t, n, r) {
			this.type = 2, this._$AH = g, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
			e = he(this, e, t), Ee(e) ? e === g || e == null || e === "" ? (this._$AH !== g && this._$AR(), this._$AH = g) : e !== this._$AH && e !== ft && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? tt(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
		}
		O(e) {
			return this._$AA.parentNode.insertBefore(e, this._$AB);
		}
		T(e) {
			this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
		}
		_(e) {
			this._$AH !== g && Ee(this._$AH) ? this._$AA.nextSibling.data = e : this.T(we.createTextNode(e)), this._$AH = e;
		}
		$(e) {
			let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = gt.createElement(me(n.h, n.h[0]), this.options)), n);
			if (this._$AH?._$AD === r) this._$AH.p(t);
			else {
				let e = new _t(r, this), n = e.u(this.options);
				e.p(t), this.T(n), this._$AH = e;
			}
		}
		_$AC(e) {
			let t = pt.get(e.strings);
			return t === void 0 && pt.set(e.strings, t = new gt(e)), t;
		}
		k(t) {
			et(this._$AH) || (this._$AH = [], this._$AR());
			let n = this._$AH, r, i = 0;
			for (let a of t) i === n.length ? n.push(r = new e(this.O(Te()), this.O(Te()), this, this.options)) : r = n[i], r._$AI(a), i++;
			i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
		}
		_$AR(e = this._$AA.nextSibling, t) {
			for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
				let t = _e(e).nextSibling;
				_e(e).remove(), e = t;
			}
		}
		setConnected(e) {
			this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
		}
	}, yt = class {
		get tagName() {
			return this.element.tagName;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		constructor(e, t, n, r, i) {
			this.type = 1, this._$AH = g, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = g;
		}
		_$AI(e, t = this, n, r) {
			let i = this.strings, a = !1;
			if (i === void 0) e = he(this, e, t, 0), (a = !Ee(e) || e !== this._$AH && e !== ft) && (this._$AH = e);
			else {
				let r = e, o, s;
				for (e = i[0], o = 0; o < i.length - 1; o++) (s = he(this, r[n + o], t, o)) === ft && (s = this._$AH[o]), a ||= !Ee(s) || s !== this._$AH[o], s === g ? e = g : e !== g && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
			}
			a && !r && this.j(e);
		}
		j(e) {
			e === g ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
		}
	}, bt = class extends yt {
		constructor() {
			super(...arguments), this.type = 3;
		}
		j(e) {
			this.element[this.name] = e === g ? void 0 : e;
		}
	}, xt = class extends yt {
		constructor() {
			super(...arguments), this.type = 4;
		}
		j(e) {
			this.element.toggleAttribute(this.name, !!e && e !== g);
		}
	}, St = class extends yt {
		constructor(e, t, n, r, i) {
			super(e, t, n, r, i), this.type = 5;
		}
		_$AI(e, t = this) {
			if ((e = he(this, e, t, 0) ?? g) === ft) return;
			let n = this._$AH, r = e === g && n !== g || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== g && (n === g || r);
			r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
		}
		handleEvent(e) {
			typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
		}
	}, Ct = class {
		constructor(e, t, n) {
			this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
		}
		get _$AU() {
			return this._$AM._$AU;
		}
		_$AI(e) {
			he(this, e);
		}
	}, wt = {
		M: be,
		P: xe,
		A: Se,
		C: 1,
		L: ht,
		R: _t,
		D: tt,
		V: he,
		I: vt,
		H: yt,
		N: xt,
		U: St,
		B: bt,
		F: Ct
	}, (0, ge.litHtmlPolyfillSupport)?.(gt, vt), (ge.litHtmlVersions ??= []).push("3.3.3"), Tt = (e, t, n) => {
		let r = n?.renderBefore ?? t, i = r._$litPart$;
		if (i === void 0) {
			let e = n?.renderBefore ?? null;
			r._$litPart$ = i = new vt(t.insertBefore(Te(), e), e, void 0, n ?? {});
		}
		return i._$AI(e), i;
	};
})), 
// node_modules/lit-element/lit-element.js
en, _, tn = e((() => {
	pe(), pe(), Et(), Et(), en = globalThis, _ = class extends fe {
		constructor() {
			super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
		}
		createRenderRoot() {
			let e = super.createRenderRoot();
			return this.renderOptions.renderBefore ??= e.firstChild, e;
		}
		update(e) {
			let t = this.render();
			this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Tt(t, this.renderRoot, this.renderOptions);
		}
		connectedCallback() {
			super.connectedCallback(), this._$Do?.setConnected(!0);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this._$Do?.setConnected(!1);
		}
		render() {
			return ft;
		}
	}, _._$litElement$ = !0, _.finalized = !0, en.litElementHydrateSupport?.({ LitElement: _ }), (0, en.litElementPolyfillSupport)?.({ LitElement: _ }), (en.litElementVersions ??= []).push("4.2.2");
})), 
// node_modules/lit-html/is-server.js
nn = e((() => {})), 
// node_modules/lit/index.js
v = e((() => {
	pe(), Et(), tn(), nn();
}));
// node_modules/lit-html/directive.js
v();
var rn = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, n = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), on = class {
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
Et();
var { I: sn } = wt, cn = (e) => e, ln = () => document.createComment(""), un = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new sn(r.insertBefore(ln(), i), r.insertBefore(ln(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = cn(e).nextSibling;
				cn(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, dn = (e, t, n = e) => (e._$AI(t, n), e), fn = {}, pn = (e, t = fn) => e._$AH = t, mn = (e) => {
	e._$AR(), e._$AA.remove();
};
// node_modules/lit-html/directives/repeat.js
Et();
var hn = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, y = n(class extends on {
	constructor(e) {
		if (super(e), e.type !== rn.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = dn(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = dn(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = dn(i[d], a[m]), un(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = dn(i[f], a[p]), un(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = hn(o, p, m), u = hn(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = un(e, i[d]);
					dn(t, a[p]), c[p] = t;
				} else c[p] = dn(n, a[p]), un(e, i[d], n), i[t] = null;
				p++;
			} else mn(i[f]), f--;
		} else mn(i[d]), d++;
		for (; p <= m;) {
			let t = un(e, c[m + 1]);
			dn(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && mn(e);
		}
		return this.ut = o, pn(e, c), ft;
	}
}), 
// src/core/locales/de.ts
gn, _n = e((() => {
	gn = {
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
		location_unknown: "Standort unbekannt",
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
		calendar_unreadable: "Der Kalender kann nicht gelesen werden",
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
		found_note_fixed: "Dieses Dashboard hat keine eigenen Einstellungen, deshalb kannst du hier nichts auswählen. Die Seite zeigt, was die automatische Auswahl findet.",
		found_note_by_hand: "Das findet die automatische Auswahl. Du kannst es korrigieren, und deine Wahl gilt sofort für die Karten auf deinem Dashboard. Neue Kacheln, Karten und Seiten erscheinen nicht mehr von selbst, weil du es jetzt von Hand bearbeitest.",
		found_no_tile: "Dein Dashboard hat dafür keine Kachel. Diese Geräte bleiben in ihren Räumen, und die Kopfzeile sagt, wenn sie dich brauchen.",
		found_alone: "Ein einzelnes Gerät bekommt kein eigenes Thema. Es bleibt in seinem Raum, und oben auf der Startseite steht, wenn es dich braucht.",
		found_nothing: "Für die Themen wurde noch nichts gefunden. Waschmaschinen, Fenster, Pflanzen, Kalender und Ähnliches erscheinen hier von selbst.",
		found_shown: "Angezeigt",
		found_none: "Bisher nichts",
		found_unsure: "Unsicher",
		found_unsure_note: "Das hat das Dashboard nur zum Teil erkannt und verwendet es deshalb nicht in den Themen. Tippe auf einen Namen, um das Gerät anzusehen.",
		found_sockets: "Steckdosen von Geräten",
		found_sockets_note: "Diese Steckdosen messen Strom, wo ein Gerät mit Programm steht, und versorgen es vielleicht. Ohne deine Wahl haben ihre Karten keinen Schalter, weil ein Tippen ein Programm abbrechen könnte. Mit einem Schalter auf der Karte schaltet ein Tippen ohne Rückfrage.",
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
		found_with_security: "Erscheint zusammen mit Sicherheit",
		found_now_in: "Jetzt angezeigt unter",
		found_now_in_room: "Jetzt nur in seinem Raum",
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
		room_color_note: "Ohne Auswahl: wie beim Raum. Die Stile Himmel und Einfarbig zeigen keine Raumfarben.",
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
		device_color_note: "Ohne Auswahl: die Farbe des Geräts. Der Stil Einfarbig behält seine eigene Farbe.",
		hide_control: "Regler und Tasten ausblenden",
		hide_control_note: "Der Schalter bleibt",
		areas_note: "Leer: alle Räume",
		exclude: "Nie anzeigen",
		header_room_note: "Leer: die Begrüssung und der Zustand des ganzen Zuhauses",
		greeting_note: "Leer: die Begrüssung",
		hide_date: "Datum ausblenden",
		hide_chips: "Unter dem Titel ausblenden",
		hide_chips_note: "Die anderen erscheinen, wenn sie etwas zu sagen haben",
		chip_problems: "Probleme",
		chip_openings: "Offene Fenster und Türen",
		chip_device: "Geräte, die dich brauchen oder nicht erreichbar sind",
		chip_batteries: "Schwache Batterien",
		chip_temperature: "Temperatur",
		chip_humidity: "Luftfeuchtigkeit",
		chip_presence: "Anwesenheit",
		heading: "Überschrift",
		config_required: "fehlt",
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
vn, yn = e((() => {
	vn = {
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
		location_unknown: "Location unknown",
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
		calendar_unreadable: "The calendar cannot be read",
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
		found_note_fixed: "This dashboard has no settings of its own, so nothing can be chosen here. The page shows what the automatic selection finds.",
		found_note_by_hand: "The automatic selection finds this. You can correct it, and your choice counts at once for the cards that are on your dashboard. New tiles, cards and pages no longer appear by themselves, because you edit it by hand now.",
		found_no_tile: "Your dashboard has no tile for these. They stay in their rooms, and the header card says when they need you.",
		found_alone: "A single device gets no topic of its own. It stays in its room, and the top of the home view says when it needs you.",
		found_nothing: "Nothing has been found for the topics yet. Washing machines, windows, plants, calendars and the like appear here by themselves.",
		found_shown: "Shown",
		found_none: "Nothing so far",
		found_unsure: "Unsure",
		found_unsure_note: "The dashboard recognised these only in part, so it does not use them in the topics. Tap a name to look at the device.",
		found_sockets: "Sockets of machines",
		found_sockets_note: "These sockets measure power where a machine is, so they may supply it. Without your choice, their cards have no switch, because one tap could stop a program. With a switch on the card, one tap switches without a question.",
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
		found_with_security: "Appears together with Security",
		found_now_in: "Now shown in",
		found_now_in_room: "Now only in its room",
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
		room_color_note: "Without a choice: as in the room. The styles Sky and Plain show no room colours.",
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
		device_color_note: "Without a choice: the colour of the device. The style Plain keeps its own colour.",
		hide_control: "Hide slider and buttons",
		hide_control_note: "The switch stays",
		areas_note: "Empty: all rooms",
		exclude: "Never show",
		header_room_note: "Empty: the greeting and the state of the whole home",
		greeting_note: "Empty: the greeting",
		hide_date: "Hide the date",
		hide_chips: "Hide below the title",
		hide_chips_note: "The others appear when they have something to say",
		chip_problems: "Problems",
		chip_openings: "Open windows and doors",
		chip_device: "Devices that need you or are not reachable",
		chip_batteries: "Low batteries",
		chip_temperature: "Temperature",
		chip_humidity: "Humidity",
		chip_presence: "Presence",
		heading: "Heading",
		config_required: "is required",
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
function b(e) {
	let t = e.locale?.language || e.language || "";
	return Object.hasOwn(bn, xn(t)) ? t : "en";
}
function x(e, t) {
	return (bn[xn(b(e))] ?? vn)[t];
}
var bn, xn, S, C = e((() => {
	_n(), yn(), bn = {
		en: vn,
		de: gn
	}, xn = (e) => e.toLowerCase().split("-")[0] ?? "", S = (e) => e.charAt(0).toUpperCase() + e.slice(1);
}));
// src/core/navigate.ts
function Sn(e, t) {
	let n = window.location.pathname.split("/")[1] ?? "";
	window.history.pushState(null, "", `/${n}/${t}`), e.dispatchEvent(new CustomEvent("location-changed", {
		detail: { replace: !1 },
		bubbles: !0,
		composed: !0
	}));
}
var Cn, wn, w, T = e((() => {
	Cn = "home", wn = (e) => `room-${e}`, w = {
		today: "topic-today",
		household: "topic-household",
		security: "topic-security",
		home: "topic-home",
		unassigned: "topic-unassigned",
		found: "topic-found"
	};
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?inline
Tn, En = e((() => {
	Tn = "data:font/woff2;base64,d09GMgABAAAAAEwQABQAAAAAlzAAAEugAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoI0G6g+HIY4P0hWQVKFYAZgP1NUQVSBHCcqAIR8L2oRCAr4CN5KC4QQADDfaAE2AiQDiBwEIAWHAAcgDAcbDIcljHHVhnrDGWv10mrbjUQIGweBZ+xTRkWwcQhG4E7N/v/zcSJDCR0Em6r+XDYVZHRSUvpKsK9WUmYwO2XXbsHx6Vv0KileuQRhy4GE2JKpVS0I6pPyqBdbVFqwlm0Xo/E0mbAxdsalD9UurpYwRXzQdL/MbC99P/fSH5vRk095X3qLRvr5zfThaERGn0iYoH/54KlJNZ7u2u3FM8CdHJF40SDS6f/s3Uk69YI4VSSBhBCiyyCajE0xuPXnh92fQ1rngLgn/ZMf2+lOtdO64zSHOM2OU3HFreCCQ+kawum6wd5WpFOveprUUkslVV3rTJQpouN5XAa84bohOuTFHV6c57/26/HXPn3vzAMKIFgiR4zzwqwRFKpUVBTblE/UR+j5Z1v1MadqK3ouM9S56L2ImN3bebNVE2UWJpgoYCCKCCJHdb1f6O6BFpF4Tr5ugqZmA50/TwRiPGjB+Xk37VEVR+U4s9hHCzR8QvxsH2TS6aZarZZQ13gvO9hcRLT++aUrgFBzH82N1e1SgFBVu1hIkBqh0KgTR8xm9z8IAD9c+5xJNgfzdq8AaIkVgdpkIf8AsMj7bUnVVQGwqqs7V1dFrkTDA6epxHEcx88ni//A3rK15A1IuA5V211cpn+oGNormqfS0lSuStW+01hvEVDkOq7z0jLulo5wqL+Eu/wK+Zdi/QezCy1mhxCX6YQgyiCpACZ7QVI6kLLOAJxABSs4JV52CGEU7FrRaZWpzAshPKlLIfz8eDwvhsf/ezxPLZ29zUuzoVQhT8abnV11+cKkKITDMmisb4pBVXv+VM3/l5NL91N5iBnUkSnQQQUvBTuWaa2+LNXnSYxkmxBKXaw6ClZ9uPy5Ey1P0nfnICGEEIwwwqiqMcI1IT+2u+Yx5gpH/txGPjkReDwQkVdqg4Wok95l7EsMuHN0BUHTGP9X2Ap4F8WAECEkNAgdHcLAjuD4EUFRRK5cRL4yRIUEokoNos48xALLEKusRvzPLYjb3Ia4w72ILl2IPn1oAwbRRoyijQcgoQkNgiAAFiHQZ8CgEaMIYC0aEAK4ATo0gEJQkjKxDLYPuMflAwi8+/U3LzjhUFQESxNkluotMizHV4WaSAuM5bieH/TTG002u8PpsiJRaCy+CJHJlWqd3u9QILSCwzHArpczSMLWB1iw5ZmWoyXjFQxciyoxDGgDdJGvUVuucdMYPheTgpnrolwNY6KR0h2vCAzj9+NTmh4dhuDp4Yw3ww5i3LTPqYyNiXYJadR69TLUH6O3DqOtr46xpk4gmNYwJitl9yw7OixBhk4ya4b4xMJLnBtUGCOk+1s3PYXk720f0E9BX8cR/79taHe1FW02rYNU3KIdA41rqiaEKmo0xbvrKMp+r29rN9tFzdvriWpB2S21pGbTOrQXV7TcwCzAVHBEkL+nO6fSSfdj2XvyYXZkazblnjQBXYb4/NRgw8uSn1Ds0YVBr0sOo22pP0jyCyB3ZmSyJL0v8YyWY/VAACAv/kd1mOB9T+aB4qgluWuXj2u3oGl9oXYvdkPrQHrHNqJjOxO63AZGTk/YyoMy0V6FB9RXR92RerweVmsm+kDpcdcZpJ0ooNtMHt/o+suT2iPO+mNxmRsuDVFUl3Us1riAnHWLZWX9f1SVvUJxemU9V9PzDGgXG2f2RCzt4+GZaq6tyWd7yVrwE2NydxmgUikyX2lk3z2PWIHsybSJDfKQiTnWTpDl+ffYA2pteqsZOhmtP2CoFc+42AHpiGATEYzcApVZXs+tVuWuGXk1cScgVHmEC56O/21NK8UpRkwNK9FUwFSkfSkUApE47d62JwBcPD8cMlva/UL6ma1XgkwwYS5rotPtafG5IXD0fjuzFK5QcJLyLf7msdRo08K3grPS2yAhyu5BQEU2+loTtExIs1YlII+i02wSbB2jrWnhN7M3PJ6+0GFhJpgOjCbuvhxVIbRAoaBvrW73C5+jVr5TE26HnJCVqQC8mCGYpGjvICJAREXNwi1DUL4icXVmm2ux/2T53YEVVKu+mgBQA4gBMgA2gAE5zPpVNdyQObkOnCdroiEuSMT1EoECdzGtFBaZmxUqgFigyIopL9qB9mRnnF5P9cHK/i90JnZ0eJExZdJL71YGGcwLxpsm3yZBTGh8dkke48YkGSfXwrLXdUELLz0JJ8p63v3n4OOLB5wQD+fIO0+h4akg1VNkB0GSka+uk49Yplwq+QqYFKlk2fe4x5QsBczNTDffChnAaC1wq7sOJGQkAXYBeTNFJ5M6U3LkorIB1T4BUfLQQ3/QAXXCIrqSKWFyc01vp8MK3OEutA8kxkcS4zOJsVdidEiMfbhKP/tF+sOfSYqyKkEgUEBhaqeFRf0I9DG0MpUPgUhtksgigTChE4ER2J/XDKJRBSA4v2Pu6Ny30/en90zXTG2TS+PhsW24rX1aH9auSVJQwoexa98M5vqmnTLqJ98igggtnRR2TgFBmY5Z3lUSymll5E4yWbUatebC6uHJvALEYnO4PL57kftNralraPrhl38IUW9b14WwNSfTslSLVm3adejUtb3hFky2vEOiMVgcgUgiU6g0OoM5ZO7nH8zKJS+lABCLzeHy4hsECUMiFMMSJanmjij0L3PAZjMQ/yyMXkIk2PTVn2DuTphxC0aXO0SiMVgcgUgiU6g0OoMprwCx2BwuT9Ad3gxXw+5NH+vTDkg0BosjEElkCpVGZzDHmR7DysolL6UAEIvN4fLiGwQJQyIUwxIl6aEMrKmAmrrGptmzvei2hxfCHRKNweIIRBKZQqXRGUx5BYjF5nB5gnEZjIOKmrrGfg9x/UCP3/ZFiTtAojFYHIFIIlOoNDqDOc6AeiMrlzwpQCx2HODy4hsECUMiFMMSJWmr3572tKc9K9JM/wRsPAMriH7qqhWQF72uh792lOMLRWJYoiTVbA3eVBybVjsaINEYLI5AJJEpVBqdMTMrbvpQfwe55KUUAGKxOVxefIMgYUiEYliiJB2XQRZU1NQ1Ds2+9BhkBlMMNt863O19XrdnO6ipa3wFFmewJNO/JnuS4wtFYliiJNU8gS1uYKcrmrpEmXx3zkoPnDjsVbUrUP8sg57KoqauUXnYpt3w3YAsdESiMVgcgUgiU6g0OoNZMueDrFzJny8oQCw2h8uLbxAkDIlQDEuUpC/ZzU4VZbVyaTeF8NHGJnpgANhBLOPz7d32/90dINEYLI5AJJEpVBqdwXx4C/IfpYcUEGKxOVyeoFXqjQo1dY3PwEYzsIOeHng05k7/rdDTQ+B75/0wXaw2/1zlu2o9evRYgcHiCEQSmUKl0RlMeQWIxeZweVCuDJ42nwAsRAYTVC2ECYP/EqQ4+fZrtNBsAYSIllNAjrkW2U9qPmABYCFgOWAVYC3gJkAT4GbALYC7AUQdgKgHWBRd1R1JMywniJKsqJpumPkCsmzH9YIisMsCAAAAAAAAAAAAAAAAAADogjDuBoqKuEAOfAghghgwJFCCFJqbSiBQ/qcewAoCIMCOwBqCEYouSRDPZOqWHx7ebRS/cSs6j/ggLn04in1VJeGoF7t/OIb9UHq8IVQfnIq7fzj1ha71JUX75tt16NSta3jYbSWt47ubohWmTdBziV1MoHZpjIuQXJ4iG7xrsf0AhUX40O3V9dViCuaNoScoN9fSGIRbA6Py1HenKmgCUy6CWBAJDNCdaVIycs4ksCGEOn9mR9rTkkTyE9DtsG996AX3srNNFuFu6EWJHSRs6MLOAIVY51GQoHhthACKlwSN0CBCaabQS495hshgG1cjbfUyI6XyXrJ0PPYXZ9PRJWV2VF/3echLkmKb6+cQRhIhYW5HuElWsyjDMFVAlKVxjIbxrG4i5jcQEurIFB6Tn6BkibDrCwMX5gnzegu8M4FYXB+z0KAzRq9RrpXnDFCd/YtT6s3KJniEkylQu5pG6cQNEYneVVNZmIH1oelklAf2YahFkiUiqsxmWQK0KPHRVDwQrVAFtxwS5RRQPi6mxZRnYEMjp1wAL9vBPYSh4H3hhYL8SqV8eeVnmyBPWomBahPzW7JDakNQoGhk0IEnmoU3c2UF7JQcXHKly5AqJJuK5uaCb2QdjRR6ZmopnKRSYmql+jTpImV5ZXRqlJlhmvUy2XlwFai4UT2S5XQKDCavi7ncYCqbbJ02mAStUDv7Q6Yysai+Yn8j5/PQSLCpJ1Ipao7z7huUSlMsQcF1UoO65nobTRfRvAPNdhyxKWWAgxJlzrNS//0XMC8atw9e/cmrd0GLLdp9bq+/dDruXCrNBRBoF/rN5oKRGEFmc4U+plzhq4IIVJ8tupsgjDJqjU5vMP7FLG8UzuEUpdDoTBabwxNKIBiRqzR6zGjGLVaPPxAMNcUSyfQPwLss3b2DM2Z/RunesxZTmmQQAPVkzQZUrw3kfBEtdyxqvtvVgPwfNG8afE2+4yb0x10B0L84DngSAPLX2g3g0IibEYYdWzbgRt1xxYrbCIAfD1dFDEiq2Dq1nSvUm2/FkATUpYHuTKHyGOTT5OlkifSG3Vao2cVr6d02bFz9xq3tBtNPxQhRssXYb2SAV/LhvW7i1QQ5YH3k7eBTNsebLWxWHSgfTJeBrBJTKz788nEYJnKZCjxglySUlWnVUYfraCM0Q7PcxpyFs3NOzssVchXcodsGx+O36+8KnPpkEkCOE1boBW8nK1NNEug2ZiPOxNmCF0Sf7Egj/G4n58L4QS1fK605ILBCZv8BADjx6okVJ7aciKMS5F1JJBF+PWwDBJALmOqwG0BeND4H5NFs8tG60wf+8LmTbvjbn76z12fOecdX3vaFd72n2yWXfeQvhJiEjIKWjp6BVQq7VByngAxBIZnC/cB7KvSD3fa57ltJIOsOQuKwtepMUW9Wcp75HcLkcit79zhKa91Kb49/ue72vWM6XLPLh7qcdsIZx3Uad8g9DrjqcBgcdcUb3gzQ4x+fRIDX3es3r3rFaz4mQKGJMIRYUhpKKmoWRiZmcg5eLm4+HhekicoSka1AujVKxExQqlhcmUo1/c1lzzTVNNNN9E7dlOpx0kyCr7nTu7p7BpupjA6XP88e3eDyTwZgTUL0Y+4VB32QWTvQbQJk+e4R21z+sUgtaS+1ym01cHWOK63MsLu82najcZLWTmgz9R+kKRnlKy8yQCnWIMtYXb9JA7Te6h33LXCSsJcCV4ywwHDS+DA2YrIZZk2uZ9AkoGE3tEYcFpMK9FIzGIOIEzArSRYsqr00UgYY54JltZDvLDybnOfR6ASCUVuUUfeeOwrh3EWk1gqfVUP5MKbxfgylljRi3SFTBQWlq6PGQ6Wug/EqIlC9BjOjRH5jokRVzGYOBC2lu7IhpEnkx4Cn0GfGomcWYEGWAXNLe9LV82dURdiY8gWbnqQhV6PdCjee3Iu+l5q1Eo8a8mxMzdvH+4lut63c1k6Fy8ffcri7kXBRWSMgy7l1hovX7vT0q+rh6kY5hZqPMHFBT/NiBCT1PupiFMwq9WjG//5XsPS393kjU2piFG5IXAk+Yx+4Q6/7BgjtmhDuIpdI7d5hs54wtEw4s8dTqMQPDNWfArrRKS6MvZb/pJzieNkQUUgFFOVX/bAWGJTJDziDaXfuY995Ts7s41lKwo9yY0F/q/2/QjG+5chClVfgNzgTOqf+uNZj0Bswqpp/Cf1Nl8VzRCl5IRhO8lKzi0swHpXHNig7lSMM0h67q0gjEB0qmMErpy7h+LguoUqmi4oQCxTQidGxbHE9vOShOtxIXEN5DR24HS2t1BYToTho9RyIaclNXUKnWbgrEEiTyvTVLzrL2YnKozG8TnEYIzR6J+AzIJ4sSustkihFlIwijvW6falTNuJYljcZLp7pU3mPtmA0OkNTRvm1HmWjXzS+XqvAASRrCel2m9OW8WrjiZ+TqLbYsu5KMMITSIAjYPciHX8CCESFS4260NnNHahDbf3LGpSkrsQ+58xzmlGeajpdtgJ3hzyBOiKyBQ8mJGh7R5mPWvJ1UOLuYQPlCGtcG86QPrdAX/MKfG9ej+qB4kqM7ogQFuLQS9MBC7nrEWs6ZH+HotvUNc5TMZ48E+b7oR7PFm88YsJ9E03HMIdGX4mIQsHx1/7irOykER6O/Y03S24S2M+2XGzvhPPcStDC0FV6EszbM/Ud1gAgsbi2xxLhxocW+vI9JN5YTjinEJtKwh+f4lGif02Bglbmpd4C59RBVo0vKwt3T66ekSM4gwIjlKsT9L6aGKwbX5llVB1/8l1vT3jM+TYK5PNzouzp8hDa0WLza72GqpZDOuYcYybM2vzkVEItJqE79Zz9hICTuAbdTFq1lLVVftrZ5G/Jrkh5KTfufKJ3l0/xupvkKjJ4N5z6IsIx3QqkM7yBZWgCDHq3zmzeXJwP5T87HoxaRAyygu1M+9CuLcmPTd6xVU0nFwt9GqK05MrTn78FpXv7ewK3hxxRS0TezQwW6UPBzXzUGmzIFTzskVi6wyUlbZrQMU3ZY+Za4/w5qnNn3iFx+fXFJDDgs6OrTP/B01b0HKefl/l2VbOqYlMCIhq/9meoNm4ewsDohQ9x3qcpD1oVZRD2M5lDbocCCTVBizKJo7qoEEL/OGFYWKMwviscyTVcbCJdfuDxPIrZJ4U3u2GKdvxJq/JNLazGCb6WIudil8NPmNSkYxYSa/0tkaHaL9JRctYxE5vgbSF8e1ECRyTdxU0ODWWnczZEiA2LOfmOLnYxsbXpBaDym7MVqRjDtl1T+lmkf6+Oqm3stHbDtu+eFMfdp3k2CNN1ORsAf2j0wLcu1JtUaY9dTMw0vr/3zexVaae5m9l8kDp/5/nNYUWAE1nPB9X6PK3A91fWCi7TCfMzyWJMX795xcjoNdbViyHxCJc7swYU03cJ82MR0YZa/DXEm7ZwcXMrRrRjO4n0ql1k2cKz32FUrAoWZ+fje+wZofrlJpCWTht5+76X4c456/lzvhoXpcfQYUc3MjyKPV7cnOaRaLvlYokRKs7rO0F0Mn5OVDm9bSEvsxktoqMKtUNATaFtC/ma9L+ogam8XpctV1GlH/FHixWIlf0hX6bXU6PSST6hl+YjxCtr/PzJi1Bq8p1qa2iQ97Cz+EgjHYNvF9c8ocSnEL/X2i/U67X45ADrLHl7kzT4zB+2J8qrLf10uEegZ+vvdSVYPC/faBoeEiRDEzkRTxMzk55KcjY/LmgW84Dv55e7P0NspGK+DrT9trcSJBWlzAqjkoBLBaw+wSj2eCqhxL1lNsQceoFJSyOeF4l7h2fYWZ/KN3fKI6MT8260QIsJsIlU9rl/w8UrnnZn+pL5D1pXjms7DtHeIOVu8bhpUW1Sz771uorY31wjx/VlQqWVqEBprWNQ4+hfskO8hQtGG09ukvX0ItLUeFkh2zqizY91O5ceuUlV4y/jzZMrtn1N6BZZnpWmskPYNF7NLVV/Tq58y6f1WRw4owR589wsFMlIahl2BtFKC30kBrSMRTXKD6joachijK3pLh5BhddQpXLZI4PAzalK+nSBLurZ7lf4J5Lu0uV6gw25Tp8WstV+1gBL5rElu/b6KDceGekkvxJPJSq2iYLs9NQ2ZzmipmKBLzPpCAmjbC3YNYauBYGEzgQno31fG3doKPdokxwZur9Hm2PwPZrbcjPxnGmKNG+IF7ciQqYNpZ+Em5uwkdqpoRGamAAtTU5D1eyfQc3FdNHlgEQfKl55z49g3orwjRv+SPclbDeeh3LOQo+0Uadqy3ziA3fsNlCkmpsgnOVKX3iKntdB8tdsLM0JR8nAbg0JU7yQKpwrpjVNCHuCxY5pHqllzMe2fjhbEj9RGKFQaPSyYpYLMpOIdDW2OM+oztu2ISJO+NlR9iRs35t5wk9PM7gbJxHxGcsUv7js9L552jdz0vWLBIMGakoWvE0/5GzgX7kUPLliRS3z+0UxNGAVk1aQ56uHDPc/MkRW4EbW/70X/xYL/sQTpN/5pc2RYrcM4trP1GEPIhO645H64+ETJWdhliZWJm2RE0msMEvp0VTbAuu4+261fQudVrHQb09mdjPCJ920LEDNZjRM4tlnWvVLgiH90tlWBz9MMxus6IaQq4cN0mMvx9YGXDumZYvT2mBsDbxWEmUZHNQWudzhhvunqGQtsKsQGfKRqtRR6bH1MhRYYZ9KqWedCHyErwAjhNZnIpGnW9oKbu5axS2NAeW+XJdR7Ktm+RdbLUtCAWC49pt6FGin8ZjsB1nAvmSlFaTHUMk+CRoTln2WFTZ2E43SzppUWEccJOYPXC6azSdOW5YmwMm6gm/gs3m19nuUN665UC6HYibxvMa76Fcw1a2W2CtAekzuNXtsHEQ+31rmQ7WFdBML3ciHAmb9Pwvt4AJz/5/tWGu46PGitcbrg1wJ+55pbXO1KZxKbY54nm5t9TyzMZyA7UNWnZOD+iUzCPxainFSF/9yTTh932Bo8SBgp0bt6dEp7ZlTDcPp2fZ277ObIqnoKo/9mf7+4rjCE4YtvZh6STqtWdKPWSht0y8LhfBKZtucdFV+79/UZCTSBKoSJAIQciJPf0KG+zFDyG/YDFJgDJ25Oe/R19w71kFyOLI62yAT+FgO3qJgbKbInHxjWNgLVoXCDhrHXvloZ9f5jq4/GppVomusP8ZF0ohC78ygxUeY2N6a+JRHltmD+2gomaphakIuw2agJMgCZX8/dPjMlBRmjGQwRBrVmAuw/HdtLK5e2DTY3KtPceS6dXt8STlm9hkUkFbSgRFbyrrblWJxoE0Mflj4GfIo8tlCEJtqGdBo+i3j6LhMEA4JEVnBjcqWl8ui7R/S5Dks+X1gjnfeHMAjj2oe6c+OWsoo+OTNUfRC8HQQPR68dHTz3ih22HHCAfJ+R78HLS9RXqRYGu582/OcFzjgYdLfT+MveTiC06wkIEBeMryAVC8/4sCXhEDSYTQnnYENE+1qu459XezXWtUlNK1fzGxzTYJy9Vmc4ePpKI24tGql8TMeBxWCRScf8ccqXTP4PB1Z738oJlJlEkOzAi9dbmjSGHSq2PsKYnR0BCW9rcuYxk6Nst9qVfS3azBDUiccsm/IbUo3OxGHtL2GdNtZ+4XYyqViWiqHbaXyDEBCgIOSFyeE4DF544szB9ZkNHC/1QIPRJ5VLLKL2FGFghV1zSKeWUTvuBxjEoEGQhuYnQyGDuWbslYXTyxxiTiR9/1yI26RROKWOPD3OvVgCqE5ZcBihftXrIFDksuN8jF4QuhySHKTZwo18pzYxhfZRazoznNkR+2Nb2BCYXyHqb+HsQ4sVDPjRXe/S7NWo9SlvKXijvJh27hThwaTSJwtCxyDC9LMSdodH1BzLsagmNyqNxuIo/dcW+kESowv3wptvQgee5WNF0o2OM/kolMaRU46J2iALoXEsCajhvtwHO7JoBo4JLzkl9/yo9M7IN6j0mWG5TJ6yCT05YWskEzODv9ygo/Ji5c52RAS4AgywF0qB26KV1PDMNibm3LAlAfyBzjQ7xKrCf2bHn3j4NfFoxPtNXtdW+E8S0IoF1r0OKC8sUaY9XPh859t566/wLUeyHX6jmR+NsYA/kA6wdBsZPBlXinD4JAhrmQX6KmRA3eDdydZhTU35aRa2Uu3LneypUIXUlqIBcUJVs4Nue7MfcvZ+2cqXSP7+Jh0YqjHmpq+fJ4an/m5316R5vFF8sby6UvjjZdDsaAJkwFT8+HP5jsXRfQXEX8gD7wQY4gglqNGaFSVgQcE2FlPHnHnmllMsYlJI0WtkzT5Rh1TH7JEmLqyyZdn/vahQPwcvSRv0gGpjmVqZLNRWz3AH4FFvghPLg/zhF6pgus57YN9ckToiDP1PBnP5FQjqAMzcAy5Orz2HbrMZlIq7bjsEZCEaDVqFUEoOCIf2QXtUtDeo0/KNg0flQIAOMARZDW3k7aGbsr1yl/m5ID3X7mvPHX45GFVywan9t+XrxhZOXJIbVu+Tb7YNMXy7Su2g7yz1IHrxuErC68Y9/18Kse08uVVL4Pkq4PlfRfOq7aPUuOv3FeePHjqoOpBeXlrJxCI4CUItIyPLFdC4KvVudtx74uq8vsvuvmv0NVqE/bM6ofFTzJZT4qbmX69oPjLKtJOyi/FCiM4u4Sto1IwDoeCcTNL6/HrUzct9QytjM2mTbjypEBJsA9FdE+3tkbciu1ptg2WR6zCJcEgYSqWB38/gU8yPQ4GDSk8/NFM+RiQIw1d7zF3DT2T0JdTmjRkNltbf2YVOvnCBHOUDWuTQklAKpTE527pO840UFsR8AiBi1e2kn7foxmk4UGfWghpM/W6PDgv2qOS1UOaenZ17UjhaWNGV8yQR7lip0CEWLDb+rBWiUQzQtB3RsNXv6a6t1m2+Qz/p38dUEeguorN3D23VgeZPEtTBLeEI2aarT64o7q9AxEU3f9GW9SgzUiRjEYjSzdLAZ1gikPSWMlsfZSyUt8U4yLCTN3s9t/wclJX97mHz/82t8Nk1jVvRmkvkuFpYT5OZ+B8PsNMOEYsDOYIToMGrPEFC5BxJLYACAjGLp7Shyj10b1fSFwSKeRNcVF1kiv1SiXS+mKvxlciKl8nzwg7s1alqmQ5Jc6GHxn0HxNPHNb7tZDCj+t1sBRQv0zgoXFzTLjH6zn3SERL49EIs8AUhLgSdLVgEzwLfkdZg5K+kaN+7UbnR/w738peP72KoxoD94h8i4SRQNWMOC7hC8ySJqtRRoLzKBcJYgZZkMtxXgP2dw1YUjrsgJ7dwpEW9jY3F2gZIKV5vbC0NG6Fbd8UVy9ubHg8+3db10WK2qKXkIIyM/TN9n++4n/xmRScJIq0rOezJ0qryPvrSufnkPI5UwW26jdpFN/3gVfY+dxYTXmqvlhzQ78HJVZTDtXXka7i5WzgWPHOWGHy0waBhw6tiM7TqZ8Fo8SK7pff8pWcLqN8TyZ/QC52Hp5d/NHn8Ic+ZcUnw7vsRdVSkwlWOq3gAhHWSKrCkKjIs+MlWu0v/CT2ewWQrGlC4s4rb9Ppr7JpMgf+K+l7MvkH0gMfB/A9kJVeHfh0dHqiFa7hD4LrRINLJYJcOgPFdJCov4MwEZVSW1dGo5XV1ZZQbzScrKo53dBwuqbqZBlqVvAFZhWKmlUCPq4A24i1nyyYxHq+QIqwKv/qW3TapxyqKzWihqpCkLDIs+Nq9WvkH0mkH8iPABL5Pxz4aBQ/BIhNLjxQOFTA6pXcMejvgN6thEWI2zf36vq91ju57NX1XPkb/bv2hTKLP85bf0udPHOSZQg5tCqvQyfA2dfWC7MaM5oQQiEZIgxGRNdn1t4o2lr0Ug/qZeFOPod2VOO0JyITBrJ/P1N54VBl5aHzxbzz6f4ukK+ILp+VXXSbPHHacPuZJ9n0HfDvgr0x5gjf3yEtA5GOUZHr/Ph4UBC8OZ76Bu+sAExx52tVmvxGFUi7dR9L0wDZJJgFg8kwZYkspVJ4De/j1Hv4KuYun5+5s7l9D/0QX8sccbuYO/A1bBT0pFAOal4jLJdbsZvX/oh+Z15lsfw+K24DBDIXibYnD/JN7lJ9zUfim4iJsL4Cx6qun+F/rXph90F5e3wkjXSoMGMhYnJTHKhdakPV8Kr04amJPXHk2nronZ3pPVOTIcyER0XqBpcPUqlFSxAj0YiAN1Nfk5aATZplo+9nBWsvYFgf9+fwZ/qJmGXkTg4doVD/3gm8ECMod6MNoF/nfqy8OIKc17L7tbNma/dns9p9s2Z1l9noNm3PLMW+rI0z6NZJiEtNF6Ni2Su7HG7TY3BLGwytLCq6FNTMKp9X2OitjiqCovWx9mHEHliLtLYj64NBZIM9btbKAvRYYe2lDV3l7mpd1P2oWt64UZdOaGWz7GIRy+n7OMidgoTYQpeY22g4TzULrwf5tcx1bEqGUuu8NrDqb77rk/zuJ0yoq5pJ12BUFhcnM7UcKl2rRVpNgvlfvU6DLDq5NELRYaQEgjY5161ygU8fQwKQIKFC+5ICEgQ5URclokSBc9PzOiJHADuIuOrJO24e1/EESt52NPIHzB0dFi1ijDoCAqzh5sr8z5wMJjdBJ38Z2GEpcLl4qqg//o/A0HBuFXFR30aS9EcK+X3WztsFDVeE1z/Ycuo1LYMvegr0xR7WAqebC7bn4QuhVBJaiONaqdSG4nJEMuVNJrMtT0vcAm4AQWqjXQIJ3y+U3vXcvLu2DtJblQrMBtVt/G7joruhAMRuPQSgLA2GrEtTPt8T1mGFgoV1ANKjUIJuNNITkJQeB2+wZhxX4lKInsDF6VXFJJKECpXEy1QhJY6qJIm3MclIyrIW0qv+3qrvEyvaxO1bkOK7xSXvlIuB44nlzytVz2qX3HnijuZZJepWtQ3DOni4DZy+SjqlIJGQE917DdkgxQ1JzdG62oM11Qdr646C1Lu/IL8gFT2HnIPhcEMCuWN5Y6WJ7RmHqWNBI4thZDIYmInBajEGE5stpvHQ6WZFFsMetz/KbeFzs1yOH+T8FtN5AzbNaPiYv31gu/rrxzWaQUAuMcQpu671/+GXo46AQsBzydCpP27D6HSU62lvalYG6J2rFnP8YgVqVoj4a79BpzQVpzNSHs8e42Xm9Mp6wQDBMSuin+Gs1MyInRdmGC1qx19SFCOR5FGryK20aGmTRUnWU6XYvw6dyRVir5ssOiw6NHx9+wIBUlX8asVBu8y+H+b7AjwY9nH5AfRrmdGEICZctn9cNj7CnupHAInKvTXPUDHuQB13roo8InfGpe6+s8twIg0aPx7VtWxQbrwGX/v3OvymgMFJ8Gzb3Xanc5orbZSs0zWYXfjirt2UhYm0lW6goxteA68ef342YGOr8uEFwrkq84gGvP51+qDjgeFr8FVYeE34z6Yt8BawgAE3w9LEdng7aPquzDr+wcxfp1S8mZA03GtsqHeI368rqHzLAQnfmQi29D2FaUewWdswzQ4M5BCciS7QM8fbHRTyUHoxZXRMfmACkTM+MbxF/gDpn0Zt90dXTGXr6BQTl0cxDpMdKEYel2LKvklXcLkKOs36eZ6txlgBJAeLI+hd/n358X+FlePwCvij349vpe+BXu7oHl5FerStKF//j/De2yLg/y29sScuAqjE5YFCxYK53qG54BPFforsP0zzZud4BufoZ8uTs84ES4VlAwOlBZWlsmWl2RveKGQqjUyhUYFRVkluE08qAFqoeOb2yvJp1PfajCkd1Py8rBFQ8f/zzfLPjk8hMLBbpbk61bZq8bCK5/9b8P10T1tzJ2svbl6xdMuSc88HAmoCCAAiGMLr8GYZe9w+7H3cAUx93GF8s9dGMD1ITkIYm49eK7LhcSrwFhUoguF7KHkSbSC5GVYbxJyaK4R1tTM7uujECJ3jjWgj2FyHLfiaYRxlGKvq/MIQhKKzEAaPgOCG5ri+290A7YZv0YgAFRobRpUbHJsN3Vs6unoaRA14tg046U9U3r6StYBPDP2ssIHk7dvZjIO7BZ6iHYuuBkmYDT1Y+sC2dNHID/uRdEBhVeQ41l4N9sJs6JYyDx5J10Yb7rgaPApD3x2L7hvQAwE9mAl3Fr+5WrZV6z5qq18PbQuoKbbC+O8pbAu/cXv9rMTn6ud5/QLwRb4UXx7Am+MP0uyIBSCyPTcMlwV7Lu/xWS5JhnoS2taNFduTZwsL3s6x+Rq8CtxGpHkP9jj27JYYOz+LJYTeGZrf6Vgt2yEd9B4VEmk4+zPU/Hl5qyqO3ePo2t2tsLecLYD5CrFR8c0/1ucBUtdOrK4537536FhZPzk5o7r6fnpiBwXK1wAA+lcAJEA93W5ZxSZxubjRaZlID9VrtU8jkH9YwyA2Scv7x3RXDaVYuCx7EPYSsfQyqqHesMZ76feRvopN4nIMZW7/iVaHQWzSPdAjacZg78XPajeK+8QO8cviLs2YUAYL0VGLOCqOwmhzAtAuG8IAUnUjkDVDAlHkL9i6pYfiHvlUV/wh10QyrOI+saPXl6jiDwqIWdglwyjuEzuwVZH0lekJA9aQv4rKLY1VQHmhyyXI6RymTqZ1BOGyuUDtAMUQpDGAfeVdfRhvzS5BQEd20AM5IDtlMpQgl4/cTENorssrnIBaSIVDIEAXguoBcRRsoveq3SvsBJm8a+o7wdyno3GEkUpBS+OG3J4SvO9F+g1SoE59tHblJiDzmJ+l/dlkAXlGsG+x00y63PBE7RaxOL+kVyyXnKhfROqO3FYdQB1qf32JuCq/cqakJmdK7QO+0iKpBnV0Mur+/2PYV9tLiAAICqidIwIAancAoOaVKV+pyaa5xTZf2+dMBESfjOSkJFWZlZY8kW15I+/nzxzLSNGUqdyVVxOrvv5Xj9Uz9XLtql/r70bT9lbU1rRH2jdtf+seFIxxcAyBIX+oGZYOdw4PDk8MPcPQSAQSgWa0jM5x93hqwgjlwrzJ7ZNvJj9ODk4OT05NiRxrqehG0Z2ih0RPiV4SfS/6XdQrMii7lOeVQ3WUPZW9kL2SvYd9hH2GfZVVs9+zv7O9rLWur94uXif+RqytP1OfdEWfLhNkpnASlLg4GZWTcpH9lh1lx9l/nMIqrMAJ3OGC3G9YEs4Nm8Kj4Vl4H36Cv+B/OAJnYAy+ww8Yh5/wC/7Cf4A81iwIgmC0fJP8bvn38gNyuIUNBysuVrysUCk+VHyp+Enxp2Kf4qDihGJQMahwtnS1jLcalPOU25RXK19X9ioPKQ2t51pH2pg2eZtBAbGGSCfyiTBRS7QTw8TZxJ3Eg8RzxMvEV4ifE/9QT8yflF+cT8kX5Mvz9fnO/CfzP8//v2cK9hR8VZhTWFNILRQU+gqXFV4p/L6otAgu0hQ5isJFbUWrikaKDhZdKLpX1PQ+Sv2G+kz9Cv0s/ep1bt3lhqIMjmEPQ8RQZ/AZmgxZQ6dhlW7SEX1WPwp4L28mYJkAsv/9fuOth/Nq77vlLAvMWm/Dp19LViVbC2gOWA6AKtlXOX6Fq+jEUvu20lZCwu2kQihy+QzILgq+LXhpcKZEjzytimWQGk0iv4koauwLuQyt/FqrznBGsDUO1vODAuDlzd70r58GTz+ikux9DBhRVRbcnbCQSvUkO4KeFLVWJF97TfuT2t1QU/P60Xbn0fxaMNJWz5JSvUZj0MsXlnoFZCON8qP1siJn2R9uB8TTruEiicEpwzQ73V7vzrfsheaMyRnnFq8co219ry/wOFWQyMbJ/wZNR3f+uNepDqDAOWN617QVpdskPVlAFG+mjIk9xCHTbu6EKe3O4UC3gLqmB3MOH48NO7GeDRtfAMn1shcQkFTpcfnLXzbrbUf5XKR0wrlc/7v6UDVAYCOkX/bj4M7vP4t9v3+QbxV6eUYWurtwZQZipKwTme5ditk+veGfaxxDbzOQbEEecseg7nyJAw444MBz/DCQ5sEQnzTt3YADDjXdoB/0Rjzq5aEd2EtcnQynfyaVKLIMknuFmjwtX29f2PDwNeZm2pvzvSoH1dpg7cZTmE4pnKzhYGXvo8f8ZGtiKZurI/aYvirtQ+kc+8snKSqLE6BTWgFZZx5lCmdeBz8FOaZ2+gky5vp8ywPjVLFH6tQ1B8ftfOsCkbk8fIdAjAT4uQn4+Y0Z0HrEDb+kr3UocytYwKj/lqHCNFKqxKbIOVWhITn0Z0IvJyq+n8loZpfxA09GallXqXKjejwSF7Lufgkk9VjkPZBGTfOjbCeop7ApipHdc1PEqa8XFnpoJVDQwm8sB7P4gOenxFOtM9rcUCNCuYoR5EKsawxuFynMAgdiuDd43z8HtMAj+o0zu5oXxJcnarCGh6SQv3fDtJ8YwHCEX9trfM3QpBVI4cm3ww9MPlZ+1F1Da1nA+tjyurUUzu2W9HzSTKjRgKQZtx15bUna29GTvNo/C/EOL5Jwr06RSBD3xleGQDEiEylWCpFCrwujKC3i+/mId6mdbG4OoFZNTCbJtOOfcdO6Qa0XCj5AqyFP+MEguau/HOzWlzdnaxNFLgoQL/6XaSb8BGeDuXJMhrkZewkWEPsbM3cRWRohyRDGDvfZv9lnm6evVPaIbtArKaGcNosZFDo/8kbSJlaKnjiDpXkMo0iWN7BCrdR45EPjklUniyv/WTnqmjK2mrzLLrEyRXDPEvbvP69bgGFtaA6fqsD+r9N0zcH2BRUOJXtNw8SsXRiRx3uVhFUH8tL37OePA70silTFMTx4t2BazFq6OD6ZDSh91WZNNij5RBjUtvq//30eodk9kfFXlgIpXHeftrKSDUyLFLeotEaa2vfkaNM5yxFUxoLvrcu8Qexk6HniovlEQZBMx3uGJEWJxVbS1O1TKa+/J01JIgcsux0ROXe366kocoWpBeEKRwtsyjiukZlc/iz50UrYtBLs4AYQ5AtyFo9EAk6VcvBr5wWZinUwcvZxprlHC9II3aiWr7Bj94UbxwcKpdKx/1lsXm6K6sjxzsPPwfzYGShcXV6KcDCaNLgmfCelCLLB8mmZtCKl3zFhtYfJDJPk5PXdzv5tLG880eANunyclq6aO5J6BSqEZakTyvIl5gl78ZgQUcQG4ygRhEXXqBDNaGLgVTRHZZWDAV4F6nAIb0+PzB+wIoJ1O09XyJXsUDgP1nqv2mPeHK3rsV6Z1U8nct+P/aOBJ9ia/l6ZySBtPyCHhVVo1Qu/uzgNKi28ZusGMtj7VXQI94ZO3lL49a6GN2etAIXXs38h3ToK8W6dEj1+Ltbbq/AMXjZ2Lh6Z1hzaUb4mDh6Pu7XL20AkWMkDK3gRQmRZIahiie9Gi1l34qHOTrDEgATont7CiXYXBiwBWwZpI7v/j1a7Ku7RBHTf0V3ywuatKslHt98WuAR0mB7PAYgDQwLeZXH/v9Q0kIrkTKScS/UFuhNJPmf1BTP8Z1MkHYyRSUqXZsY4LnC8tIhgNN5DYxyTOxHJJ1QVxSeyixWQlxfS9PoNzCtbXuvkMwnMORG3WOnQWVL1cYSoucasUgJedDiDU9D1e+mCqgQHQZCXlhpgmngt/3IO62MpJqEqkJudpGDiRAGbNHsxXOaaOCyvNA6COXjJoEf8ylb1rjh3TpNQMFhIE2jEzeJTjiUnYwmqJdMGQtfyNYUwCh6RbtX5nNfbFSjgOqQMinZqce5wBGFw4mShvWKzM0L63tjEWSJWc2vEpz4f8mQVrkyM8m6xELEbcfKg+T41Vet6VbkkoBYoItOkT+fR8Ry91S3G4+0l8PwmsUxErVErpMVFuKfkF6sTEww30fJpouxKBhOGOH36i3mJmFxIe91gmMvh4n67nsGxowTFGk2VkXjGuH+rQllMnvfYT1v/MyShYAUY4l0ybTr4Gss7ZUxk1BTX3K3SKCHc2bjcPGSP42pGTIGYGCja7++aCk/qVBEeqNVjntPUempuBWXUG/QYwRl+ktefNmat+oeLGvyeT271yMM50XA4miPT9stuNfJIhlVkibHFlZsaD5qmf/iZw80lUqWQE+VTIM370975LAnZq9Nxaa4h8VNvLfRqIJUWQNZrrnhP7/gE1f4wcM7sfSU+2C6fdPdqNZIUTbbBcz4aw3SORTH/yJndG6PfDk0EG2+YTm7sJ02Ul1Y/zQE6qDDwIuM5INQJmeJrzR8jQVOTvaSn7VL/oxz9PwIc0x2yeavPLF3PpDc+4vfte6F3QDd65O1RlK5LqZxHp5cIPM/SeeuPZX3Os9378UA+PzHT+Fg+Tgu/cCAVdo2d4Y2A+4aPvz043LuDE0RKRxXIaLxQFsDq1YZHw0cqel/qQLP0qSPH6yauHjZQcYKYSDgHGRv+YcPUZEnPYomjVGEJtnaqpdDqX0yOFDDllAKpbDKptFNUy2H5UZmrOcrR4fCyLIdK60+4PVrmns8/mEjJUquTwMiLERiWJFmAMQcXdLm2iYYK5JbMhpwM86koU4o+Ob6zUl3kyY4mQrFoPrkgj4+h/TtVzbmSr5LWD76+Pz5gVK11raPVTohahHTCWyczOjvqn6iJxtCNFTJuR3aXKi7UjLjOunVyudDc3um9QQ44fuB4ja02LF+WzaBy04V8ncmtXGxI6ITUR6JVdIhrL98VotCx/ifo0h+TeucOyQvBlPFM/HYDbKoyOBgKfazYuGxk/lcZWPgEmiRTUzUgSoSG7x/57HNXfZvMEgYShk+uOp66Ow4SublCKgcXooYXHpsMWSLnTY7MlCN/Y0YZ48P0qIKKfeB3oyitXcoCGh2NI7Tp11BII6PvQYBcvGQrFKRUctrSZDrw1gRS5BFyrlLF2tElPDKyee+fV42J2jg44wnjP7yi8YamHtqkPC63ygjcnJgaiwnzhfLE2MUBwmDlyQ9Gbw39/trtXd+vGp8FuJtPwAIezgvZ+2UPYCS/DsQQVEW8B47XB4I+u8tisVt1Nq1O91yUqFQfmoLeVDItXMHc+wVhPoEaTULVZcRqUAXd5CipCLol1LL9uCIOpWdkfJhGCxuFq4PpNLaz4S55YEKa743YZouU0grZPjY5hfottdGcqxY8hcdHTwPyS8OAycGF07m2g9rGZSrbETLMLPeBICo2Xyj/mGeq/3SHefynoYux/xezCpbYRQoWlu7UgSJP4x/1oP3U9T6HzKFPC8emh1DjfF0LoylqC/ddzyfosFsnh8IIewIQmnQVcH/56WhgWHfTDo9typEW7Qe+veilNTRPa3ZQ4eBvnezD1eN5qtPREr1exFOPrlciY3fPVBiRFY30ar9fsbBoGRynUu+t//pMrMflinPEedz0ZJ2wSq0MaCWMLUpaznKVC4HJmE0n8YLjKkfFMQaDLjNPI9Tw7SNVZVq0GBcepYDCXjhJVdX5sQobMozi3pctZ01arVRm22pdsK/KZskLVDYceRZl0IsgcS6XKq127mcX5WXOQaUXhIMZQb6DBWZe2ofLtfkZk+nBUo+gPo873qxtlCl6Ro+a5cjXuswWq/WrTskGDXNQRkY0qzT7in+SivWk7S3AiKqhvHQaDoB8kUihLOKW2YHhma5BLh9L3BmxRSJr4AqzRm3QyqSJbgWymZL0oNWKnWSsf9SOuY0fwimzrJjSYkpdvjtO87mKa1g+v6W4rAoFvEhbR7z45DsNxK46p9tX6G2pNFpb6ogXJUX3K+ZacWogY3Pu3qFhM74GIpGkVbXZsnx6Tzd7QIO58kKw5E07wU1BTAYOqgdmu/mXAsdvSYHpfNJt/QbgV9t5//Vi3J5z7gB3TNx+C0B952xPr6/Csw9Bm8jg4jWHQdyWJJT9HcZ6W2aQODwUI+s3of9WPCcoRAdHdVFdhmBRfWWigB+U9z1AP7ifwzbtNtedbl3nHaXmxpubst2LZ0n4w7F5nYr317pJKQl6DXx0vcE0B4AQQWQNcOpwcbo65eb/dalJ7+DDs/j6MMUxzYT0RCye5VMF57iSY1AyLNKVbE7J+HxN6c5GAY0g4XASKKS5vpT0uXBAkoWSGgVli3oc0C0QVirRuKdIGDAmFdJ1kLrEjPdrSqTd3lyVJc2kqTpjqEdvzT+vxwDzqNFNfdeZtUZNTOTbaSemCPx0THjhvHr1Q+Za7qk35q49ILNJv5rdaDRK4pHwzhh0fNzde43m2d9bm1yzYQEzLHtP1ApPpNNq8zqRTbacOd19v9FcqzM62cOApZnl4FF4HXbBVr6mAYT4eH4VagpGiGwpgRj/exz176e0cIzB5dUzEf2obmpoZnOzXGipAyI2JqC1X4eL7brLxwyIzspOitlThpxc/ABvXsL9wohfYbCHCpBzCrLDS3VbYONljnL70kRmZpHmK/Dx46JOZSBg6tu2Pr/9+tUXpwi1RKxk06lUAmf6KiAmxDbqj7w62nvhsSuqa1XHZ7HHLDB9vCjedDiY6xKV/bbQfZqCYcdvcbYVOVz8e3KaOWHQqQ2Q3wXfpoJS+DZ1en5OfTMJierMQdj7M0VV0i+eaJPVWcbtb9XuVkKjLYvIsZItd4kY2z/F6eljavWlq1IWXJTmcTpQ2ZSSY4NvqAYxSUplyK6vhoMXxc3ceMxiS6ldBLzy1Pcq+MqQQ+cglSATLF5sIUsLltPMYCl4npq4Fw2GtRMMfbmNXJEeBy/GIJ2Pob2PqcCngqB4jctpyNprONFRgpFjU5Hf+2MuIlGP1x0I4UJk5zwul9lsU4/9+IQwY7Ghctcrc6fY60bUJDXWBlppFCaKO/OMRwJTapsezvZeVTgA/dosnJXzZ2dAsWK/TA6jGeku04lje9yeDNcQW7SCztTCJUOokkgqE9Q6BmVw8DOTokhttWVlGpMo4+LcC7JK8R92hHAoNmtVQXz++cO+YphVwUx8RdF3+PmDqySuBx0vJ/JwoL6S2VbQCaPE6FAukumLDEb+yqFHVi4wdK3mWF0gMPlVDYNUjnJy5+AwDDdqtb/xoQv0+pBdbjr2vDfdZPoYDlAQKAcPVg1WDBaMVQOqd5swwth4bFz5uEQUCaKLjvKQLAQlckHQW1Py4buBNAmpiyay5kyoSLm1Yo721QLxPzG0mLdcMEwFWLoHsDnpaeZusnAy3c6yYIyPQVcistUJGA/YzbRQLQ+eyEBZojZdSuDhAtnonPyhMq9QDvdhMxuK4/LoBTcLvF7IxWlwc+6MECst5lG9qmCcLNSh5VfzsUhcIXZDcEejEsAKXraA8SFzDTR0ymFgSqHqZ5pFTmQ5alXdNu65ciWS/txxb5xDJsgXX6IIgAi/SJ2dVRhBMYlKsSDiAliW5wTQI5Yb2ajls7Ia9KFSYsRGmcpR3RowDsfwsL9yOF6zRMewwJxUiFie0IyuXc0yfxc4v4AarmeslESx5RbCRHS6itCNDtNJQi5oEEt0UjlIh6slcBlGeWljJ9msviiylS0Es2NJSgK9vtYas7WVNU1OYJkFzEynj4Hhf2ulclnWkgVhqSxAKVkhp9OoUjY72W6m7XJayPmdNZALL+cKVDJVXDfsd5uJRGmAkSFPIxKEw1ZhIeTUgrGEJQPT2krc7zrq7tMdmq9Aw8fSM0fBPiFBXS7KbbCnEAmREcSD5C3K4wqlS3r4JSKtDKei00VbAwEla8Pb4NzMQQIjFBLTo0KFEeUamdieEWWZarqMubEy74bALNdKQ2lrsl4jywYQgqw0Bc1AQZus06LKnqpTjcRlPuOOlXNBLtpkaZCTrYjwVKHohquJY+qcqDkcZJSKYxrkHGbjIhgXOlt3fA7WTU0zQwLszTWzoISO3wAyT6AdJhnqD9tJbp+X1gzd0oqBPSWfaeqPPDUz0czDwELeE1OHdEoPU+1SRxJupLgPCI7kL8hEFc/SZTGaBDnZZLGzpZ+zoH56yQ6IG5fn5tV1L8EGmviBW7b1jQe/c4LjfVsgaGxhQ69TnIiLMAZvSl2cJlCeWDxj0Mn7I3dVAVbx0fsb9g3DHH3h4X0bGDGZ2D3icdAcdzsOgkEhfdR8A5Z/K47MZX2Tj0uDk4dC3t8uSF+IG9c46ikJ7/PBUnqNNCiEHvuxj6nYsLb/kUzq14aBgyk27+lg89VxuZkmT537O1LwDd5M1PkJG15KwjJkDNbz2TDwwWyzM20YHf4BVwfOOAm1dhBHU3QxPzspOqV1PdTbpE7Hhurt8OYVy1fOkMtSMGbt6lCKQtZHoI66TFapOSab6YyBnwEqftyJRBCW2Sc0ojg1TO24g0JvN0jrw/1i8uhE/8NM7p8I6gnYm6S2A4XgTAGc1IWweaxU5nCKZpkD94LfRBmPZ6pGZfdxtF0lrGbKQuinWz/OtoWUCN+fiRb9QXyxSS4dGoKK94//gwdOHiH9DovielTFRJ2UfeAk/War/3DOtkPmQ3fblrxeuaAPCKRVGtmUc1KDnQJ2LhB7ZPB8fyNo5DciMYVgtJ4jQ2kJTBYPg/Ai+P8CuCrlkGkCiqnEkJLf1+waW+t5+zxl/q6J9Roz1XkGvCxUOEINIiSLdFv63hrCHidJlIXiucaJtSYiI06qGDGM6K3RT1Ij7BlFZUWjFMksKJcH7Tr4Wqj/vYEe0Cn0ufUOYIC1Oq1HRKpq915FLlU+iTjgFDPI5bP3Mym7fbbT59L92Afe61fLluL5Gtby0JngpE1s+42c6ZKb8Ydl68RhoNP34FbDLYhzwLYy5Oz/qsFv8JIiy5fnIo5OEf295Vk4pGTQl8/5bnq5pb/vYTbWxd32ikj+i0n+WtRKx3vx6p6d8KYqimtWoEAaPwjRFn4LhyD3CBowm4/Voh49l0YwW9zrYbsu5lf5XN5JkHnVILixx0fduAgF+6mhoEEN9sNX8ebKzxzUA9BtfNsjKODpESziN0PUA6Lb+sPMbY2/5OxUHgwfRxx/gSItiGDl3FniYX9YCPSfl49kgWKDCp8kzcjon6eeiROSaO+hyTXPpmmsXpdqYGvVqMMRo/I9odHhoQbeIHDtWIEtqakWmkOctdZC/Pr9hGHGosHkw5DWG3yk4sfFxZbaxLDbw2EXfv4qCBQTy7V6rEhxwwyutsfR+zUoMSHUbENxbzYZVe0eG7AJCUSuRLYoJ2DL9r1b1J392kA5f0mbo2UqtrzDUR4aKI0iYJfXu63AxwKxGGmpcfxGDk8uNuLqYXMfXGuUEPzrqjFvHqTKBzGSbepQwpCgT3foo0FXMZu9gJmNNLpYZEUDQba+ch8otBX2zCGsMtOeMtWKgha6qC70kM6aqMC+deSiGHiXW9JhHDr2eZVFTP8/rnLIcPSdQ9whrc4CI988b3DHGJS4Nxvx8o0W69CRT2Rg6Iy+7xmUU46zn5zi6yYfsDp8kV9eHXVhNZQMyhxHBuAE7bI7KRKRN8ybl5vj0JJMKldIKXEWlUkvLsb9rvLNNqfbZjcqxPRqlipyDSqrE7sC6gp5Q+hedkWdE0pLMafeu0FIUa6SNJtG1u2gzXaUnI9F4piZ8UgMI0h87oGTBJ5M4viblU5s7Gf3DMC4yDWHJO4fHj57KUtkMd/wYd7AI36sFFgFM6zyEtgvvELgq0BgOBFKjYbREUGtqlXAqMRD1cD1y8eLUwTQRXXyWJVAgpCb61PheqeBLnAeVL7cB7i3MTZAZ49tZKWzdJkDAqvUGoYHGDqnoktllhfVI2w2C4l8VUYjSxf80lqRGIRSKsNVYVE0ipH53kpNPWO8QudJLIqylRKVzxEpnIhcvrvElplyuZDLZcj/FIaVSbmcSwZ09uAfJH2wzlagmc3CxIl5DcWSjBnjjESQzWOotxWUtvK/2PeDivTinhP4HtS8N/L0vQu5SJIyrSMQcCSzU3wGhd2D5pHU86in7qihBLgkZu9FHoyBzMbjFbULuEfAS8XWMlBy+Vy9xTbV6amHfx1aaEMwyzqWjUoYnFmZ7A5MYdQrm2/m2WXy8MxSl3u1+rvF96nOzLmr7uyeu0AjP7Vjwk4AQ6QEx4gBl/+cOPnvLmaxV4tr+7jPHNB6P/cvuHEyU3X/bOkC2T0s4WZd47si2A3WqtHxL1VZ2e12p4+LZYlMRT/zeoAdUoFCVq4yUAOu5bXamTZclnQCKTfjK5rt84osQz6r1xfLZpkUlZTt9p1+8y7NWJ3Ta0u1axgBmnKhIZ2eph8mdOIHBspCmewf1VZPIDanhf5CCr9XNcQ80BhCf2MWul+Xhxp+85z+mGfw/Z8vJlsjx/Tu7u4EJknVs2DUYhlNypijIUwO2c3Uk/bBpy2jKzeO3jMW+mfPtyqTuWS7UBRk8HHj03bo6vw+s7t4X2UnNeGyOfs+SbyHj1iP9JwpWnSScZ2o20eZbvBaQvfd+xd3Dnjg8dNbV3e7DppjcB/PZaZY1HjRBsnB4jBbb3mrmPG+D1ZlZ9igK5JNlEPdvwE6HdNQWv4P8C8IeQYd9aNW/oXA8FUWd5KLfd7u7BLoeCuamG07NdN+VnPZj74tshDiJy5+zwIJjjcY0tMNknTar14gYNBpMv4aTxYsUU9ynBviLSryWoYBRAKIs3InrOVdNoUR0qXBHoyenD/LpT7oeGNfi4MzPUc0ObE5kXlWd5Po4KsPiKGX/AuLVZeaff5iQRd0JzbohDcp7rNPSAPAUGK64W3J3puOb9qDpm4oSvE8bAwfbLCHwhajyfIb3Zhd1YaDdngOtsLWSrdHl9vgOnpxDD6Mu50T245njpphRzKqFEm2l0VkN8NpuUqtTtcz8Ixn0CIuMVfXB00gwW9FkHW01ZgxybRXOWEwFPYx4/PmjQdyaHkqSAq7tMoVd5pm3WhWHoDaHQRRxUhKoUD5q9gHg2u5S0zKwlCksNzGNhiCddmsLUegSoJCfd3ny2f9fnVJa45AwUiXS77djUsngbvweBivioNPISGdLgQZDzhvifyCYvhn/cXdVDulsAy1PB05tqRFIci8Q0cXzF6iwY/iWaHhCv+NFty1dzkOjYXDgS6oToMiWgVzbAs9lbgBbPlKvgcHnvFItaqnprVZuvSgFdrhg+C0tRdOHO6gAWs2WeZuMQtj04cq0DPs9b3twCXeYyjc0dfqQIdGP/yUUNRAt6C7AMLTD5C/eBuY7OJxavXyzryunuYZRqIoiKgrErnIUivzPCVyvVVaeUMZhpH5qkMhvDEodaF0wGVwchrlzK79ZsJkkMqNQd9z//IgWd4zmXR6taR+dSzYOujw00PCMFz2Lykjbz7hv2DoIm1dZM/JXRnODTJB9VLJcMjRRuogQc61mRyBRMN3sPIJaZnbFbDKoRpQWG7gY39MehorcvjjX4//BDu1awk0Iv8icr/qbliXqvGR5zyWcS3/rbN69V7Nl35I5dJHITfXOe7rpv6cIe+6ijCsPUVz7i7CdxmPtPAUFByAh/IIHxwApfWmb6taF63G/sbS9AUAjj6T0wwAZ7ZuLeozU9JQ0x4DCFEAgAD9eVcAzK3d12poqzHkjp9EZErt1VjtJLO3nT5CLdFYB0Tozn7Ne9RXg0YAK02O0fWasIAS3mTEB26/lPQSqqpGYxFfmyQKnzCDSEKOIHmH26qq0A6FlAWs+nivlFc2kvreXFLeIGkf+6pWrHlJtYmkT9DbbjpCJVSXVRASUPswUpuygj2VGVDtqARgCgp7+6uOJO4qCpO0GAZVDqr2u7dVj6zAEysXNDnwtb+T1er9oFi5lKnO7zS9XdMmugqIkSrDJDXqy96xRwJ7RDJJatZW1QOdv1VppbGXVXmtkL6K8cLCpRGs5WII6fE1/AXaoQqWQxTmQB3MhWJ7LO1csexBydRnicysl/GbhfphnZkqNRsEThG9RqWzV3mOquULtuY8faNhmDeJOhPwtYi/BV2S0CNYcZG4NZ5c93LlFzqj6tOjPccl6jaSOI9yg8wHIPlXdoiVF5hjgXxJl+libkwkD4hJMY2Z9b4XjH5U4YcRXpWLRSTEMAtmIZvlY1S1oxpqaSwt+zGvanmyv1sEWz1R/icSCo20EmUQLIv6ypNXG+mqwJIpgaTWcAFmwF3Ru1dYC+3RzXLPllKLlVX9vvdoIkTqHXOpDZJJo/cJI07zRoy4Xfd38qqIXwFckjkk0YqkUlMyAPuJHz4CZIoZhJbBIsTIaJ4wJ7JVDeK+y+t51U9YssVPUeQBPy2cumImTQUQoyAULfurSaI6GAFkYYpZqUisnUgkZTD8Utid88sgc9gvh80evwIqb/uV4DziV2Gt86uZrPVraLafjH+jFTf+jXsc+TeZMeHftE8P3Wz+6QMnw4qQmKoCeRCwSQK+ipTLtY/zALFFp8LppKjBKALFaS5OVFBvSCcolX7JVSQDDH5CtPAEnLNVFUNhDbzAzKp14DW8JUDvU6WxFdLnivSNlFLlzxaLLTlx4MiREwq8ZXrKJJ7QLPkeCmnGXsrkYYmmGo60gnqx+JJXBG5BK31GcSzszFbHWdWWvIedJ5dsZcGJJiJ+4zAnfUGyc5XlgH0s2GGlmYGII+plsZhLm2pvr1jTtlbjs+s/OdHxy4jvM3wCAAA=";
})), 
// node_modules/@fontsource-variable/figtree/files/figtree-latin-ext-wght-normal.woff2?inline
er, tr = e((() => {
	er = "data:font/woff2;base64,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";
})), 
// src/core/fonts.ts
nr, rr, ir, ar, or = e((() => {
	En(), tr(), nr = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", rr = "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2C60-2C7F, U+A720-A7FF", ir = (e, t, n) => `@font-face { font-family: "${e}"; font-weight: 300 900; font-display: swap; src: url(${t}) format("woff2"); unicode-range: ${n}; }`, ar = [ir("Full House Figtree", Tn, nr), ir("Full House Figtree", er, rr)].join("\n");
}));
// src/core/color.ts
function E(e) {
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
function sr(e, t, n) {
	let r = (r) => Math.round((e[r] * t + n[r] * (100 - t)) / 100);
	return [
		r(0),
		r(1),
		r(2)
	];
}
function cr(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function lr(e, t) {
	let [n, r] = [cr(e), cr(t)].sort((e, t) => e - t);
	return (r + .05) / (n + .05);
}
function ur(e, t, n) {
	let r = lr(dr, t) > lr(fr, t) ? dr : fr;
	for (let i = 100; i > 0; i -= pr) {
		let a = sr(e, i, r);
		if (lr(a, t) >= n) return a;
	}
	return r;
}
var dr, fr, pr, mr, hr = e((() => {
	dr = [
		0,
		0,
		0
	], fr = [
		255,
		255,
		255
	], pr = 2, mr = (e) => `#${e.map((e) => e.toString(16).padStart(2, "0")).join("")}`;
}));
// src/core/time-of-day.ts
function gr(e) {
	return e < 5 ? "night" : e < 11 ? "morning" : e < 18 ? "day" : "evening";
}
var _r, vr, yr = e((() => {
	_r = [
		"morning",
		"day",
		"evening",
		"night"
	], vr = 6;
}));
// src/core/scenes.ts
function br(e, t) {
	let [n, r] = wr[e][t];
	return {
		background: `linear-gradient(180deg, ${n}, ${r} 189px, ${Tr[e]} 420px)`,
		header: n
	};
}
function xr(e, t) {
	let [n, r] = Er[e][t], i = (e) => mr(sr(E(r), e, E(n))), a = `${r} 230px, ${i(52)} 231px 320px, ${i(18)} 321px 420px, ${n} 421px`;
	return {
		background: `radial-gradient(circle at ${ei[t]}, ${a})`,
		header: n
	};
}
function Sr(e, t) {
	let { text: n, tones: r, hills: i } = ti[e][t], a = E(ni[t]).join(", "), o = `radial-gradient(circle closest-side, ${ni[t]} 52%, rgba(${a}, 0.42) 54%, rgba(${a}, 0))`, s = ri[t], c = s ? ii.map(([e, t]) => `radial-gradient(circle at ${e}, rgba(255, 255, 255, ${s}) ${t / 2}px, transparent ${t + .5}px)`) : [];
	return {
		background: [
			`${function(e) {
				return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${e}'>${ai.map(([e, t]) => `<path opacity='${e}' d='${t}'/>`).join("")}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
			}(i)} bottom / 100% min(46%, 50vh) no-repeat`,
			...c,
			`linear-gradient(180deg, ${r[0]}, ${r[1]} 46%, ${r[2]})`
		].join(", "),
		header: r[0],
		text: n,
		sun: o
	};
}
var Cr, wr, Tr, Er, ei, ti, ni, ri, ii, ai, oi, si = e((() => {
	hr(), yr(), Cr = [
		"lamplight",
		"rooms",
		"sky"
	], wr = {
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
	}, Tr = {
		light: "#fbfbfc",
		dark: "#101215"
	}, Er = {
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
	}, ei = {
		morning: "110px 350px",
		day: "50% -20px",
		evening: "calc(100% - 100px) 320px",
		night: "calc(100% - 190px) 40px"
	}, ti = {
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
	}, ni = {
		morning: "#fff0d2",
		day: "#fff6cf",
		evening: "#ffd9a6",
		night: "#f6f8ff"
	}, ri = {
		evening: .35,
		night: .9
	}, ii = [
		["12% 13%", 1.5],
		["28% 29%", 1],
		["41% 8%", 2],
		["57% 20%", 1],
		["69% 11%", 1.5],
		["83% 31%", 1],
		["93% 18%", 2]
	], ai = [
		[.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
		[.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
		[.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"]
	], 100 * (1 - ai.reduce((e, [t]) => e * (1 - t), 1)), oi = {
		lamplight: br,
		rooms: xr,
		sky: Sr
	};
}));
function ci(e, t) {
	let { dataset: n } = document.documentElement, r = O(e), i = function(e, t) {
		let n = e["sun.sun"], r = n?.attributes.elevation;
		return n?.state === "unavailable" || typeof r != "number" ? gr(t.getHours()) : r < -6 ? "night" : r > vr ? "day" : n?.attributes.rising ? "morning" : "evening";
	}(e.states, /* @__PURE__ */ new Date()), a = D(t);
	n.fhMode !== r && (n.fhMode = r), n.fhStyle !== a && (n.fhStyle = a), n.fhTime !== i && (n.fhTime = i);
}
var li, ui, di, fi, pi, mi, hi, gi, _i, vi, yi, bi, xi, Si, Ci, wi, Ti, Ei, D, ea, ta, O, k = e((() => {
	or(), si(), yr(), li = {
		base: "#12707a",
		bright: "#6cc7d0"
	}, ui = {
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
	}, di = "#be4a32", fi = [
		"47, 122, 76",
		"178, 84, 26",
		"106, 86, 184",
		"28, 115, 146",
		"168, 66, 92",
		"122, 108, 40",
		"52, 92, 176",
		"140, 72, 140"
	], pi = {
		warning: di,
		"warning-text": "var(--fh-warning)",
		caution: "#c27b0a",
		"on-warning": "#fff"
	}, mi = {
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
	}, hi = {
		accent: "var(--fh-text)",
		"accent-text": "var(--fh-text)",
		"on-accent": "var(--fh-surface-solid)",
		fill: "var(--fh-text)",
		"switch-on": "var(--fh-text)",
		"switch-knob": "var(--fh-surface-solid)",
		"icon-on": "var(--fh-text)",
		"shadow-accent": "none"
	}, gi = {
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
		"accent-foreign": ui.media.light
	}, _i = { "text-soft": "#535b65" }, vi = {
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
		"accent-foreign": ui.media.dark
	}, yi = {
		"surface-rest": "rgba(255, 255, 255, 0.58)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#fff",
		"text-on": "#15181c",
		"text-soft-on": "#5b636d",
		"control-on": "#eef1f4",
		"track-on": "#d5dae0",
		"shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)"
	}, bi = {
		"surface-rest": "rgba(26, 29, 34, 0.7)",
		"shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
		"surface-on": "#2a2f37",
		"text-on": "#f2f4f6",
		"text-soft-on": "#b0b8c2",
		"control-on": "rgba(255, 255, 255, 0.1)",
		"track-on": "rgba(255, 255, 255, 0.2)",
		"shadow-on": "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000"
	}, xi = {
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)",
		"surface-on": "var(--fh-accent-base)",
		"text-on": "#fff",
		"text-soft-on": "rgba(255, 255, 255, 0.86)",
		"control-on": "rgba(255, 255, 255, 0.18)",
		"track-on": "rgba(255, 255, 255, 0.34)",
		"accent-foreign": "var(--fh-accent-text)",
		"shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)"
	}, Si = {
		control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
		"text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
		line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
		shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
		"surface-rest": "var(--fh-surface)",
		"shadow-rest": "var(--fh-shadow)"
	}, Ci = "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)", wi = {
		lamplight: {
			shared: {
				...mi,
				...hi
			},
			light: {
				...gi,
				..._i,
				...yi,
				shadow: Ci
			},
			dark: {
				...vi,
				...bi,
				shadow: Ci
			}
		},
		rooms: {
			shared: {
				...mi,
				...hi
			},
			light: {
				...gi,
				..._i,
				...yi
			},
			dark: {
				...vi,
				...bi
			}
		},
		sky: {
			shared: {
				...mi,
				...hi
			},
			light: {
				...gi,
				...yi,
				...Si,
				surface: "rgba(255, 255, 255, 0.4)",
				"surface-on": "rgba(255, 255, 255, 0.95)",
				"shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)"
			},
			dark: {
				...vi,
				...bi,
				...Si,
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
				...mi,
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
				...gi,
				...xi
			},
			dark: {
				"accent-text": "var(--fh-accent-bright)",
				background: "#101215",
				header: "#101215",
				...vi,
				...xi
			}
		}
	}, Ti = Object.keys(wi), Ei = "lamplight", D = ({ style: e = Ei }) => e === "air" ? "lamplight" : e, ea = "full-house-tokens", ta = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), O = (e) => e.themes?.darkMode ? "dark" : "light";
}));
// src/core/config.ts
function na(e, t) {
	let n = e.split(".")[0] ?? "", r = t?.domains?.[n], i = t?.entities?.[e];
	return {
		title: i?.title ?? r?.title,
		icon: i?.icon ?? r?.icon,
		sections: [...i?.sections ?? r?.sections ?? ca, ...i?.add ?? r?.add ?? []]
	};
}
function A(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function ra(e, t, n) {
	if (typeof e == "string") aa.includes(e) || n(t, "config_section_name");
	else {
		if (!A(e)) return n(t, "config_section");
		switch (e.type) {
			case "cards":
				Array.isArray(e.cards) || n(t, "config_cards");
				return;
			case "entities":
				Array.isArray(e.entities) && e.entities.every(da) || n(t, "config_entities");
				return;
			case "text":
				typeof e.text != "string" && n(t, "config_text");
				return;
			default: n(t, "config_section_type");
		}
	}
}
function ia(e, t = {}) {
	let n = (e, n) => {
		throw Error(`Full House Dashboard: ${e} ${x(t, n)}`);
	};
	e.style !== void 0 && !Ti.includes(D(e)) && n("style", "config_style");
	for (let t of [
		"hide",
		"room_order",
		"views"
	]) e[t] !== void 0 && !Array.isArray(e[t]) && n(t, "config_list");
	e.hide && !e.hide.every(da) && n("hide", "config_entities"), function(e, t) {
		if (e !== void 0) {
			if (!A(e)) return t("topics", "config_topics");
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
					n === "hide" ? r.every((e) => oa.includes(e)) || t("topics.hide", "config_topic") : r.every(da) || t(`topics.${n}`, "config_entities");
				}
			}
		}
	}(e.topics, n);
	for (let [t, r] of Object.entries(e.rooms ?? {})) r?.color !== void 0 && !ua.test(r.color) && n(`rooms.${t}.color`, "config_color");
	let r = Object.values(w), i = /* @__PURE__ */ new Set([Cn]);
	(e.views ?? []).forEach((e, t) => {
		let a = `views[${t}]`;
		if (!A(e) || typeof e.title != "string" || !e.title.trim()) return n(a, "config_view");
		if (!function(e) {
			let { cards: t, sections: n, type: r, panel: i, strategy: a } = e;
			return a !== void 0 || i ? !1 : n === void 0 ? Array.isArray(t) && r !== "panel" && r !== "sections" : Array.isArray(n) && t === void 0 && (r ?? "sections") === "sections";
		}(e)) return n(a, "config_view_content");
		la(e.path ?? void 0) || n(`${a}.path`, "config_view_segment");
		let o = sa(e, t);
		(o.startsWith(wn("")) || r.includes(o)) && n(`${a}.path`, "config_view_reserved"), i.has(o) && n(`${a}.path`, "config_view_path"), i.add(o);
	});
	for (let t of ["domains", "entities"]) for (let [r, i] of Object.entries(e.popups?.[t] ?? {})) for (let e of ["sections", "add"]) {
		let a = i?.[e];
		if (a === void 0) continue;
		let o = `popups.${t}.${r}.${e}`;
		if (!Array.isArray(a)) return n(o, "config_list");
		a.forEach((e, t) => ra(e, `${o}[${t}]`, n));
	}
}
var aa, j, M, oa, sa, ca, la, ua, da, N = e((() => {
	C(), T(), k(), aa = [
		"controls",
		"members",
		"upkeep",
		"history",
		"device"
	], j = (e) => typeof e == "string" ? e : e.entity, M = (e = []) => new Set(e.map(j)), oa = [
		"today",
		"household",
		"security"
	], sa = (e, t) => e.path ?? `page-${t + 1}`, ca = aa, la = (e) => e === void 0 || typeof e == "string" && /^[a-z0-9_-]+$/i.test(e) && Number.isNaN(Number(e)), ua = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/, da = (e) => {
		let t = A(e) ? e.entity : e;
		return typeof t == "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(t);
	};
}));
// src/core/card-options.ts
function fa(e, t) {
	let n = e[t];
	ga(n) && Ta(t, "config_required");
}
function pa(e, t) {
	for (let [n, r] of Object.entries(t)) {
		let t = e[n];
		if (!ga(t)) {
			if (typeof r == "string") {
				let { isValid: e, reason: i } = wa[r];
				e(t) || Ta(n, i);
			} else ya(t, (e) => r.listOf.includes(e)) || Ta(n, "config_list_of", ` ${r.listOf.join(", ")}`);
		}
	}
}
function ma(e, t, n) {
	let r = e.states[t];
	if (!r) return "–";
	if (!n) return e.formatEntityState?.(r) ?? r.state;
	let i = r.attributes[n];
	return i == null ? "–" : e.formatEntityAttributeValue?.(r, n) ?? String(i);
}
var ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea = e((() => {
	N(), C(), ha = (e) => Array.isArray(e) ? e.join(", ") : e, ga = (e) => e == null, _a = (e) => typeof e == "string", va = (e) => _a(e) && da(e), ya = (e, t) => Array.isArray(e) && e.every(t), ba = (e) => {
		if (Array.isArray(e) && !e.every((e) => typeof e == "number")) return !1;
		let t = ha(e);
		return typeof t == "string" && ua.test(t);
	}, xa = (e) => A(e) && _a(e.action), Sa = (e) => da(e) && (!A(e) || [e.name, e.icon].every((e) => ga(e) || _a(e))), Ca = (e) => da(e) && (!A(e) || (ga(e.icon) || _a(e.icon)) && (ga(e.tap_action) || xa(e.tap_action))), wa = {
		text: {
			isValid: _a,
			reason: "config_text"
		},
		flag: {
			isValid: (e) => typeof e == "boolean",
			reason: "config_flag"
		},
		entity: {
			isValid: va,
			reason: "config_entity"
		},
		entities: {
			isValid: (e) => ya(e, da),
			reason: "config_entities"
		},
		devices: {
			isValid: (e) => ya(e, Sa),
			reason: "config_entities"
		},
		color: {
			isValid: ba,
			reason: "config_color"
		},
		areas: {
			isValid: (e) => ya(e, _a),
			reason: "config_areas"
		},
		action: {
			isValid: xa,
			reason: "config_action"
		},
		buttons: {
			isValid: (e) => ya(e, Ca),
			reason: "config_buttons"
		}
	}, Ta = (e, t, n = "") => {
		let r = { language: document.documentElement.lang };
		throw Error(`Full House: ${e} ${x(r, t)}${n}`);
	};
}));
// src/core/room-groups.ts
function eo(e) {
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
function to(e, t) {
	let n = t.room_order ?? [], r = (e) => {
		let t = n.indexOf(e);
		return t < 0 ? n.length : t;
	};
	return Object.values(e.areas).sort((t, n) => r(t.area_id) - r(n.area_id) || t.name.localeCompare(n.name, b(e)));
}
function no(e, t) {
	let n = to(e, t), r = new Map(n.map(({ area_id: e }, t) => [e, t]));
	return (e) => r.get(e ?? "") ?? n.length;
}
function ro(e) {
	let t = Object.values(e.entities), n = new Set(t.filter((e) => P(e.entity_id) === "media_player").flatMap((e) => e.device_id ?? []));
	return new Set(t.filter(({ entity_id: e, device_id: t }) => P(e) === "light" && t).filter(({ device_id: e }) => n.has(e)).map(({ entity_id: e }) => e));
}
function io(e, t) {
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
function ao(e, t) {
	let n = t.filter((t) => e.states[t]);
	return eo({
		lights: io(e, yo(n, "light")).lights,
		climates: yo(n, "climate"),
		covers: yo(n, "cover"),
		media: yo(n, "media_player"),
		devices: n.filter((e) => po.includes(P(e)))
	});
}
function oo(e, t) {
	return new bo(e, t).build();
}
function so(e, t, n = []) {
	let r = e.entities[t]?.device_id;
	if (!r) return [];
	let i = n.map(j);
	return Object.values(e.entities).filter((n) => n.device_id === r && n.entity_id !== t && !i.includes(n.entity_id) && !n.hidden && !n.entity_category && e.states[n.entity_id] !== void 0).map((e) => e.entity_id);
}
function co(e, t, n) {
	let r = e.entities[n], i = r?.device_id ? e.devices[r.device_id] : void 0, a = r?.area_id ?? i?.area_id;
	return t.rooms.find((e) => e.id === a);
}
var lo, uo, fo, po, mo, ho, go, _o, P, vo, yo, bo, F = e((() => {
	N(), C(), k(), lo = [
		"window",
		"door",
		"garage_door",
		"opening"
	], uo = [
		"smoke",
		"gas",
		"moisture",
		"carbon_monoxide"
	], fo = [
		"occupancy",
		"presence",
		"motion"
	], po = [
		"vacuum",
		"lawn_mower",
		"fan",
		"humidifier",
		"lock",
		"plant",
		"camera"
	], mo = [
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
	], ho = /module|target|_pin|moving|still|zone/, go = 20, _o = [
		"light",
		"climate",
		"cover",
		"media_player",
		...po,
		"switch",
		"binary_sensor"
	], P = (e) => e.split(".")[0] ?? "", vo = (e, { area_id: t, name: n }) => e.rooms?.[t]?.name ?? n, yo = (e, t) => e.filter((e) => P(e) === t).sort(), bo = class {
		constructor(e, t) {
			this.hass = e, this.config = t, this.byDevice = /* @__PURE__ */ new Map(), this.hiddenIds = new Set((t.hide ?? []).map(j)), this.screens = ro(e);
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
				problems: t.map((e) => e.entity_id).filter((e) => P(e) === "binary_sensor").filter((e) => uo.includes(this.classOf(e))),
				weather: this.weather(t)
			};
		}
		rooms(e) {
			return to(this.hass, this.config).filter((e) => !this.config.rooms?.[e.area_id]?.hide).map((t) => this.room(t.area_id, e.get(t.area_id) ?? [])).filter((e) => e !== void 0).map((e, t) => ({
				...e,
				color: String(this.config.rooms?.[e.id]?.color ?? fi[t % fi.length] ?? fi[0])
			}));
		}
		room(e, t) {
			let n = this.hass.areas[e], r = (e) => yo(t, e), i = this.config.rooms?.[e], { lights: a, members: o } = io(this.hass, r("light").filter((e) => !this.screens.has(e))), s = {
				id: e,
				name: vo(this.config, n),
				icon: i?.icon ?? n.icon ?? "mdi:home-outline",
				lights: a,
				lightMembers: o,
				climates: r("climate"),
				covers: r("cover"),
				media: r("media_player"),
				devices: this.devices(t),
				presence: this.presence(r("binary_sensor")),
				openings: r("binary_sensor").filter((e) => lo.includes(this.classOf(e)) && !this.belongsToLeadingDevice(e)),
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
			let t = e.filter((e) => po.includes(P(e))), n = new Set(t.filter((e) => P(e) === "camera" && this.belongsToOther(e, ["camera"]))), r = e.filter((e) => P(e) === "switch" && !this.belongsToLeadingDevice(e) && !this.siblings(e).some((e) => fo.includes(this.classOf(e))));
			return [...t.filter((e) => !n.has(e)), ...r];
		}
		presence(e) {
			let t = /* @__PURE__ */ new Map(), n = (e) => (ho.test(e) ? 100 : 0) + fo.indexOf(this.classOf(e));
			for (let r of e) {
				if (!fo.includes(this.classOf(r)) || this.belongsToLeadingDevice(r)) continue;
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
				t.has(e) && P(n) !== "sensor" || t.set(e, n);
			}
			return [...t.values()];
		}
		weather(e) {
			return this.config.weather ? this.config.weather : e.map((e) => e.entity_id).find((e) => P(e) === "weather");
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
			return this.siblings(e).some((e) => mo.includes(P(e)) && !t.includes(P(e)));
		}
		belongsToLeadingDevice(e) {
			return this.belongsToOther(e, []);
		}
		isPlantReading(e) {
			return P(e) === "plant" || this.classOf(e) === "moisture";
		}
	};
}));
// src/core/state.ts
function I(e) {
	return !e || e.state === "unavailable";
}
function L(e, t) {
	let n = e.states[t]?.state.trim();
	return n && n !== "unavailable" && n !== "unknown" ? n : void 0;
}
function xo(e, t) {
	let n = Number(t && L(e, t) || NaN);
	return Number.isFinite(n) ? n : void 0;
}
function R(e) {
	if (!e || is.has(B(e.entity_id))) return !1;
	if (B(e.entity_id) === "climate") {
		let t = e.attributes.hvac_action;
		return typeof t == "string" ? !["off", "idle"].includes(t) : !rs.has(e.state);
	}
	return !rs.has(e.state);
}
function So(e) {
	let t = e?.attributes.device_class, n = {
		...(typeof t == "string" ? cs[t] : void 0) ?? ss[B(e?.entity_id ?? "")] ?? {
			icon: "mdi:eye-outline",
			kind: "media"
		},
		...function(e) {
			let t = B(e?.entity_id ?? "");
			if (t === "lock" && e?.state === "unlocked") return { icon: "mdi:lock-open-variant-outline" };
			let n = ["binary_sensor", "cover"].includes(t) && R(e) ? us(e?.attributes.device_class) : void 0;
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
function Co(e) {
	let t = e?.attributes.brightness;
	return typeof t == "number" ? Math.max(1, Math.round(t / 255 * 100)) : void 0;
}
function wo(e) {
	let t = e?.attributes.supported_color_modes;
	return Array.isArray(t) && t.some((e) => e !== "onoff");
}
function z(e, t) {
	if (!t || I(t)) return x(e, "unavailable");
	if ([
		"occupancy",
		"presence",
		"motion"
	].includes(String(t.attributes.device_class))) {
		let n = {
			on: "presence_on",
			off: "presence_off"
		}[t.state];
		if (n) return x(e, n);
	}
	let n = e.formatEntityState?.(t) ?? t.state;
	if (t.state === "on" && B(t.entity_id) === "light") {
		let e = Co(t);
		return e === void 0 ? n : `${e} %`;
	}
	if (B(t.entity_id) === "climate") {
		let r = t.attributes.temperature;
		return typeof r == "number" ? `${n} · ${To(e, r)}` : n;
	}
	if (B(t.entity_id) === "media_player") {
		let e = t.attributes.media_title;
		return typeof e == "string" && e !== "" ? e : n;
	}
	return n;
}
function To(e, t) {
	return `${new Intl.NumberFormat(b(e), { maximumFractionDigits: 1 }).format(t)}°`;
}
function Eo(e, t) {
	return new Intl.DateTimeFormat(b(e), {
		timeStyle: "short",
		hourCycle: {
			12: "h12",
			24: "h23"
		}[e.locale?.time_format],
		timeZone: e.config?.time_zone
	}).format(t);
}
function es(e, t) {
	let n = t ? e.states[t] : void 0;
	if (!n) return;
	let r = B(n.entity_id) === "climate" ? n.attributes.current_temperature : n.state;
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
var ts, ns, B, rs, is, as, os, ss, cs, ls, us, ds, V = e((() => {
	C(), ts = 6e4, ns = {
		ms: 1,
		s: 1e3,
		min: ts,
		h: 60 * ts,
		d: 1440 * ts,
		w: 10080 * ts
	}, B = (e) => e.split(".")[0] ?? "", rs = /* @__PURE__ */ new Set([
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
	]), is = /* @__PURE__ */ new Set([
		"scene",
		"button",
		"input_button"
	]), as = /* @__PURE__ */ new Set([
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
	]), os = (e) => !as.has(B(e)), ss = {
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
	}, cs = {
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
	}, ls = {
		window: "mdi:window-open-variant",
		door: "mdi:door-open",
		opening: "mdi:door-open",
		garage_door: "mdi:garage-open",
		garage: "mdi:garage-open",
		gate: "mdi:gate-open"
	}, us = (e) => typeof e == "string" ? ls[e] : void 0, ds = (e, t) => `${new Intl.NumberFormat(b(e), { maximumFractionDigits: 0 }).format(t)} %`;
}));
// src/core/preset.ts
function fs(e, t, n) {
	let r = new Set(t.map(j)), i = /* @__PURE__ */ new Map();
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
function ps(e, t, n = !1) {
	let r = xo(e, t);
	if (r === void 0) return;
	if (!_s(e, t)) return {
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
		isDue: i <= (typeof a == "number" && a >= 0 ? a : gs)
	};
}
function ms(e, { parts: t }) {
	return t.map((t) => function(e, t) {
		let n = vs(t).flatMap(({ sensor: n, isUsed: r }) => {
			let i = ps(e, n, r);
			return i ? [{
				...i,
				sensor: t.sensor,
				source: n,
				reset: t.reset
			}] : [];
		});
		return n.find(({ isDue: e }) => e) ?? n[0];
	}(e, t)).filter((e) => e !== void 0).sort((t, n) => Number(n.isDue) - Number(t.isDue) || Number(n.isPercent) - Number(t.isPercent) || hs(e, t) - hs(e, n));
}
function hs(e, { source: t, value: n, isPercent: r }) {
	if (r) return n;
	let i = String(e.states[t]?.attributes.unit_of_measurement);
	return n * (ns[i] ?? ns.h);
}
var gs, _s, vs, ys, bs, xs = e((() => {
	N(), V(), gs = 10, _s = (e, t) => e.states[t]?.attributes.unit_of_measurement === "%", vs = ({ also: e = [], ...t }) => [t, ...e], ys = (e) => e && e.parts.length > 0 && e.readings.length > 0 ? e.readings : void 0, bs = ({ parts: e }) => e.flatMap(vs).flatMap(({ sensor: e, reset: t }) => t ? [e, t] : [e]);
}));
// src/core/air-purifier-preset.ts
function Ss(e, t, n = []) {
	let r = e.entities[t];
	if (B(t) !== "fan" || !r?.device_id) return;
	let { all: i, best: a } = fs(e, n, (t) => t.device_id === r.device_id ? t.translation_key || function(e, t, n) {
		let r = e.states[t.entity_id]?.attributes.device_class;
		return n.platform && t.platform === n.platform && typeof r == "string" ? `${Ts}${r}` : void 0;
	}(e, t, r) : void 0), o = Cs.flatMap(({ sensor: e, resets: t }) => a("sensor", [e]).map((e) => ({
		sensor: e,
		reset: i("button", t)[0]
	})));
	if (o.length !== 0) return {
		parts: o,
		readings: Es.flatMap((e) => a("sensor", e))
	};
}
var Cs, ws, Ts, Es, ec = e((() => {
	xs(), V(), Cs = [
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
	], ws = (e) => Cs.find(({ sensor: t }) => t === e)?.resets, Ts = "class:", Es = [
		["aqi", `${Ts}pm25`],
		[`${Ts}pm10`],
		[`${Ts}temperature`],
		[`${Ts}humidity`],
		[`${Ts}carbon_dioxide`]
	];
}));
function H(e, t) {
	let n = e?.attributes.friendly_name;
	return typeof n == "string" && n.trim() !== "" ? n.trim() : t;
}
function tc(e, t) {
	if (!t) return e;
	let n = RegExp(`(^|[\\s_-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s_-])`, "giu"), r = e.replace(n, "$1").replace(/\s{2,}/g, " ").replace(/^[\s_-]+|[\s_-]+$/g, "");
	return r === "" ? e : r.charAt(0).toUpperCase() + r.slice(1);
}
function nc(e, t) {
	let n = e.entities[t]?.device_id, r = n ? e.devices[n] : void 0;
	return r?.name_by_user || r?.name || H(e.states[t], t);
}
function rc(e, t) {
	return e.entities[t]?.name || H(e.states[t], t);
}
function ic(e, t, n = []) {
	if (B(t) !== "vacuum") return;
	let r = (
	// src/core/vacuum-preset.ts
	function(e, t) {
		let n = e.entities[t]?.device_id;
		if (!n) return /* @__PURE__ */ new Set();
		let r = (e.devices[n]?.identifiers ?? []).map(([e, t]) => `${e}:${t}_dock`), i = Object.values(e.devices).filter((e) => e.identifiers?.some(([e, t]) => r.includes(`${e}:${t}`)));
		return /* @__PURE__ */ new Set([n, ...i.map((e) => e.id)]);
	})(e, t), { keys: i, all: a, best: o } = fs(e, n, (e) => bc(e, r) && !function(e, t) {
		if (B(e.entity_id) !== "select") return !1;
		let n = yc(e.entity_id), r = `${yc(t)}_`, i = n.startsWith(r) ? n.slice(r.length) : n;
		return RegExp(`(^|_)room_\\d+_${e.translation_key}(_\\d+)?$`).test(i);
	}(e, t) ? e.translation_key : void 0), s = i.filter((e) => e.startsWith(`sensor.${gc}`)).map((e) => e.slice(7)).map((e) => ({
		sensors: [e],
		resets: _c(e) ?? []
	})), c = {
		settings: a("select", cc),
		actions: lc.flatMap(({ keys: e, label: t, icon: n }) => o("button", e).map((e) => ({
			entity: e,
			label: t,
			icon: n
		}))),
		alerts: [...a("binary_sensor", uc), ...a("sensor", fc)],
		readings: mc.flatMap((e) => o("sensor", e)),
		parts: [...hc, ...s].flatMap(({ sensors: e, resets: t }) => o("sensor", e).map((e) => ({
			sensor: e,
			reset: a("button", t)[0]
		})))
	};
	return Object.values(c).some((e) => e.length > 0) ? c : void 0;
}
function ac(e, t) {
	let n = e.states[t]?.state ?? "";
	return B(t) === "binary_sensor" ? n === "on" : !pc.includes(n);
}
function oc(e, t) {
	let n = rc(e, t);
	if (B(t) === "binary_sensor") return n;
	let r = e.states[t], i = r?.attributes.description;
	return `${n}: ${typeof i == "string" ? i : z(e, r)}`;
}
function sc(e, t) {
	let { error: n } = t.attributes, r = z(e, t);
	return typeof n == "string" && n !== "" ? `${r}: ${n}` : r;
}
var cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc = e((() => {
	xs(), V(), cc = [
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
	], lc = [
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
	], uc = [
		"water_shortage",
		"is_water_shortage",
		"no_water",
		"clean_box_empty",
		"dirty_box_full",
		"clean_fluid_empty",
		"bin_full"
	], dc = ["error", "vacuum_error"], fc = [
		...dc,
		"dock_error",
		"low_water_warning",
		"dirty_water_tank_status",
		"dust_bag_status",
		"detergent_status"
	], pc = [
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
	], mc = [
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
	], hc = [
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
	], gc = "lifespan_", _c = (e) => e.startsWith(gc) ? [`reset_${e}`] : hc.find(({ sensors: t }) => t.includes(e))?.resets, vc = (e) => hc.find(({ sensors: t }) => t.includes(e))?.sensors[0] ?? e, yc = (e) => e.slice(e.indexOf(".") + 1), bc = (e, t) => !!e.translation_key && !!e.device_id && t.has(e.device_id), xc = (e, t) => dc.includes(e.entities[t]?.translation_key ?? ""), Sc = ({ settings: e, actions: t, alerts: n }) => [
		...e,
		...t.map(({ entity: e }) => e),
		...n
	];
}));
// src/core/discovery/appliance-preset.ts
function wc({ facts: e }) {
	let t = (t, n) => e.find((e) => e.platform === "ha_washdata" && e.domain === t && e.key === n)?.id;
	return {
		unload: t("button", "mark_unloaded"),
		maintenance: t("binary_sensor", "maintenance_due")
	};
}
var Tc, Ec, el, tl, nl, rl, il, al, ol, sl, cl, ll = e((() => {
	Tc = {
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
	}, Ec = {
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
	}, el = "last", tl = {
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
	}, nl = [
		...tl.left,
		...tl.used,
		...tl.measure
	].filter((e) => !tl.parts.includes(e)), rl = [
		"s",
		"min",
		"h",
		"d",
		"w"
	], il = new Map(Object.entries(Tc).flatMap(([e, t]) => t.map((t) => [t, e]))), al = (e) => il.get(e), ol = (e, t) => e.split("_").some((e) => t.includes(e)), sl = (e) => ol(e, tl.parts), cl = (e) => e.split("_").filter((e) => !nl.includes(e)).join("_") || e;
}));
// src/core/discovery/abilities.ts
function ul(e, t = {}) {
	let n = M(t.leave_out), r = {
		shown: new Set([...M(t.show)].filter((e) => !n.has(e))),
		used: M(t.used)
	}, i = [], a = [];
	for (let t of e.things) {
		let e = pl(t, r), n = e.found.length > 0;
		for (let o of [
			e,
			dl(t),
			...n ? [] : [ml(t, r)],
			hl(t, r)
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
function dl({ facts: e }) {
	let t = e.filter(({ category: e }) => !e), n = t.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && uo.includes(t));
	return {
		found: [...vl.map(({ ability: e, domains: n }) => ({
			ability: e,
			entities: Tl(t.filter(({ domain: e }) => n.includes(e)))
		})), {
			ability: "danger",
			entities: Tl(n)
		}].filter(({ entities: e }) => e.length > 0),
		doubts: []
	};
}
function fl({ domain: e, deviceClass: t, options: n }) {
	if (e !== "sensor" || t !== "enum") return !1;
	let r = new Set(n.map(al));
	return r.has("running") && (r.has("finished") || r.has("paused") || r.has("waiting"));
}
function pl(e, { shown: t }) {
	let { facts: n } = e;
	if (n.some(({ domain: e }) => _l.includes(e))) return wl();
	let r = function(e) {
		let t = e.filter(fl), n = t.filter(({ key: e }) => !Cl.test(e)), r = n.length > 0 ? n : t, i = Math.max(...r.map(tu));
		return El(r.filter((e) => tu(e) === i));
	}(n);
	if (!r) return wl();
	let i = n.filter((e) => e.domain === "sensor" && e !== r && !gl(e)), a = n.filter(({ domain: e }) => e === "button"), o = (e, t) => El(e.filter(t))?.id, s = i.filter(({ key: e }) => (
	// src/core/discovery/words.ts
	function(e) {
		if (!ol(e, [el])) return ol(e, Ec.remaining) ? "remaining" : ol(e, Ec.end) ? "end" : void 0;
	})(e) && !sl(e)), c = o(s, nu), l = o(s, ({ deviceClass: e }) => e === "timestamp"), u = o(i.filter(({ unit: e }) => e === "%"), eu("progress")), d = !c && !l && !u;
	if (d && !t.has(r.id)) return {
		found: [],
		doubts: [{
			entity: r.id,
			question: "is_program"
		}]
	};
	let f = {
		state: r.id,
		remaining: c,
		end: l,
		progress: u,
		program: o(n.filter((e) => e !== r && ["sensor", "select"].includes(e.domain)), ({ key: e }) => Sl.test(e)),
		phase: o(i, ({ key: e, deviceClass: t, unit: n }) => Cl.test(e) && n === "" && ["", "enum"].includes(t)),
		pause: o(a, eu("pause")),
		resume: o(a, eu("resume")),
		...wc(e)
	};
	return {
		found: [{
			ability: "program",
			entities: Object.values(f).filter((e) => e !== void 0),
			program: f,
			...d && { asked: "is_program" }
		}],
		doubts: []
	};
}
function ml({ facts: e }, { shown: t }) {
	let n = e.filter(({ category: e }) => !e);
	if (n.some(({ domain: e }) => mo.includes(e) && !yl.includes(e))) return wl();
	let r = n.filter(({ domain: e, deviceClass: t }) => e === "binary_sensor" && lo.includes(t)), i = n.filter((e) => e.domain === "lock" && !ru(e) || e.domain === "cover" && bl.includes(e.deviceClass)), a = (e) => ({
		found: [{
			ability: "opens",
			entities: Tl(e)
		}],
		doubts: []
	});
	if (i.length > 0) return a([...i, ...r]);
	if (r.length === 0 || n.some(({ domain: e }) => e !== "lock" && mo.includes(e))) return wl();
	if (n.every(iu)) return a(r);
	let o = r.filter(({ id: e }) => t.has(e));
	return {
		found: o.length > 0 ? [{
			ability: "opens",
			entities: Tl(o),
			asked: "part_of_building"
		}] : [],
		doubts: r.filter(({ id: e }) => !t.has(e)).map(({ id: e }) => ({
			entity: e,
			question: "part_of_building"
		}))
	};
}
function hl({ facts: e }, { shown: t, used: n }) {
	let r = [], i = [];
	for (let a of e) {
		let o = gl(a);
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
function gl(e) {
	if (!au(e)) return;
	let t = _c(e.key) ?? ws(e.key), n = t ? "left" : function(e, t) {
		let n = t === "%";
		if ((n || rl.includes(t)) && sl(e) && !ol(e, tl.care)) return ol(e, tl.left) ? "left" : ol(e, tl.used) ? "used" : n && ol(e, tl.leftInPercent) ? "left" : "unclear";
	}(e.key, e.unit);
	return n && {
		meaning: n,
		resets: t
	};
}
var _l, vl, yl, bl, xl, Sl, Cl, wl, Tl, El, eu, tu, nu, ru, iu, au, ou = e((() => {
	ec(), N(), F(), Cc(), ll(), _l = ["vacuum", "lawn_mower"], vl = [
		{
			ability: "cleans",
			domains: _l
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
	], yl = [
		"lock",
		"cover",
		"light",
		"camera",
		"media_player"
	], bl = [
		"garage",
		"gate",
		"door"
	], xl = [
		...lo,
		...uo,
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
	], Sl = /(^|_)program(_id|_name)?$/, Cl = /(^|_)(phase|stage|job_state)(_|$)/, wl = () => ({
		found: [],
		doubts: []
	}), Tl = (e) => e.map(({ id: e }) => e), El = (e) => e.reduce((e, t) => e && e.key.length <= t.key.length ? e : t, void 0), eu = (e) => ({ key: t }) => t.split("_").includes(e), tu = ({ options: e }) => e.filter((e) => al(e)).length, nu = ({ deviceClass: e, unit: t }) => e === "duration" || e === "" && rl.includes(t), ru = eu("child"), iu = ({ domain: e, deviceClass: t }) => (e === "sensor" || e === "binary_sensor") && xl.includes(t), au = ({ domain: e, deviceClass: t, unit: n }) => e === "sensor" && (t === "" || t === "duration") && (n === "%" || rl.includes(n));
}));
// src/core/discovery/inventory.ts
function su(e, t = []) {
	let n = M(t), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = 0, o = (t, o) => {
		if (!e.states[t] || o?.hidden || n.has(t)) return;
		let s = o?.device_id ? e.devices[o.device_id] : void 0, c = function(e, t, n, r, i) {
			let { device_class: a, unit_of_measurement: o, options: s, supported_features: c } = e.states[t].attributes;
			return {
				id: t,
				domain: B(t),
				deviceClass: cu(a),
				unit: cu(o),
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
var cu, lu = e((() => {
	N(), V(), cu = (e) => typeof e == "string" ? e : "";
}));
// src/core/discovery/layout.ts
function uu(e) {
	return yu.includes(e) ? "today" : gu.includes(e) ? "household" : "security";
}
function du(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { thing: n, points: r } of e) t.set(n, Math.max(r, t.get(n) ?? r));
	return [...t.values()].sort((e, t) => t - e).slice(0, xu).reduce((e, t) => e + t, 0);
}
function fu({ facts: e }, t) {
	let n = td(t);
	return e.some(({ id: e }) => n.has(e));
}
function pu({ things: e }, t) {
	let n = M(t.leave_out);
	return e.flatMap(({ facts: e }) => e).filter(({ id: e, domain: t }) => t === "person" && !n.has(e)).map(({ id: e }) => e);
}
function mu({ things: e }, t, n, r) {
	let i = td(t), a = e.flatMap(hu).filter(({ id: e }) => !n.has(e)), o = ({ areaId: e }) => !!(e && r?.[e]?.hide);
	return {
		entities: a.filter((e) => !i.has(e.id) && !o(e)).map(({ id: e }) => e),
		isMost: a.filter(({ areaId: e }) => !e).length > a.length / 2
	};
}
function hu({ facts: e, isService: t }) {
	return t ? [] : e.filter(({ domain: e, category: t }) => !t && Cu.includes(e));
}
var gu, _u, vu, yu, bu, xu, Su, Cu, wu, Tu, Eu, ed, td, nd, rd = e((() => {
	N(), gu = [
		"program",
		"cleans",
		"wears",
		"care"
	], _u = [
		"opens",
		"guards",
		"danger"
	], vu = ["guards", "danger"], yu = ["events", "tasks"], bu = 2, xu = 5, Su = "shopping_list", Cu = [
		"light",
		"climate",
		"cover",
		"media_player",
		"fan",
		"lock",
		"vacuum"
	], wu = (e, t, n, r) => t.hide?.includes(n) ? [] : e.filter(({ isShown: e, ability: t }) => e && r.includes(t)), Tu = (e, t = {}) => ({
		household: wu(e, t, "household", gu),
		security: wu(e, t, "security", _u)
	}), Eu = (e) => [...new Set(e.map(({ thing: e }) => e))], ed = (e) => Eu(e).length >= bu || e.some(({ ability: e }) => vu.includes(e)), td = ({ rooms: e }) => new Set(e.flatMap(nd)), nd = (e) => [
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
// src/core/features.ts
function U(e, t) {
	return (Number(e.attributes.supported_features ?? 0) & t) !== 0;
}
function id(e) {
	let t = Number(e.attributes.target_temp_step);
	return t > 0 ? t : .5;
}
function ad(e, t, n) {
	let { min_temp: r, max_temp: i } = e.attributes, a = Number((t + n * id(e)).toFixed(2));
	return Math.min(Number(i ?? 1e400), Math.max(Number(r ?? -1e400), a));
}
var W, od, G, K, sd, cd, ld, ud, dd = e((() => {
	W = {
		TARGET: 1,
		RANGE: 2,
		FAN: 8,
		PRESET: 16,
		SWING: 32,
		TURN_OFF: 128,
		TURN_ON: 256
	}, od = {
		OPEN: 1,
		CLOSE: 2,
		POSITION: 4,
		STOP: 8,
		TILT_POSITION: 128
	}, G = {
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
	}, K = {
		PAUSE: 4,
		STOP: 8,
		RETURN: 16,
		SPEED: 32,
		LOCATE: 512,
		START: 8192,
		CLEAN_AREA: 16384
	}, sd = { UPDATE: 4 }, cd = {
		SPEED: 1,
		PRESET: 8,
		TURN_OFF: 16,
		TURN_ON: 32
	}, ld = {
		light: void 0,
		switch: void 0,
		input_boolean: void 0,
		humidifier: void 0,
		fan: cd,
		climate: W,
		media_player: G
	}, ud = (e) => ![
		"off",
		"standby",
		"unknown",
		"unavailable"
	].includes(e.state);
}));
// src/core/discovery/rating.ts
function fd(e, t, n = {}) {
	let r = M(n.show), i = function(e, t) {
		let n = new Set(e.filter(({ ability: e, entities: n }) => vd.includes(e) && n.some((e) => t.has(e))).map(({ thing: e }) => e));
		return e.flatMap((e) => (e.ability === "wears" || vd.includes(e.ability)) && n.has(e.thing) ? [{
			entry: e,
			isLeftOut: !0
		}] : [!1, !0].map((n) => ({
			entry: Cd(e, (e) => t.has(e) === n),
			isLeftOut: n
		})).filter(({ entry: { entities: e } }) => e.length > 0));
	}(e.filter(({ ability: e }) => e !== "person").flatMap(Sd), M(n.leave_out)).map(({ entry: e, isLeftOut: n }) => {
		let r = md(e, t), i = pd(e, r);
		return {
			entry: e,
			isLeftOut: n,
			reasons: r,
			points: i,
			isEnough: !n && (e.ability === "danger" || i >= 2)
		};
	}), a = function(e) {
		let t = /* @__PURE__ */ new Map(), n = e.filter(({ ability: e }) => _d.includes(e)).map((e) => ({
			entry: e,
			fact: wd(e)[0]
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
function pd({ ability: e }, t) {
	let n = gd.use[e];
	return n === void 0 ? 0 : t.reduce((e, t) => e + gd.reasons[t], n);
}
function md(e, { realAreas: t }) {
	let { ability: n, thing: r } = e, i = wd(e), a = {
		can_act: hd(e, i),
		in_room: i.some(({ areaId: e }) => e !== void 0 && t.has(e)),
		service: r.isService,
		mirror: n === "tasks" && !i.some(Td),
		only_counts: n === "events" && i.some(({ platform: e }) => yd.includes(e)),
		device_schedule: n === "events" && !r.isService && r.facts.some(({ domain: e, category: t }) => !t && bd.includes(e))
	};
	return Object.keys(a).filter((e) => a[e]);
}
function hd({ ability: e, program: t, parts: n }, r) {
	switch (e) {
		case "program": return !!(t?.pause ?? t?.resume ?? t?.unload);
		case "cleans": return r.some(({ domain: e, features: t }) => e === "vacuum" && (t & (K.START | K.PAUSE)) !== 0);
		case "wears": return !!n?.some(({ reset: e }) => e);
		case "opens": return r.some(({ domain: e }) => e === "lock" || e === "cover");
		case "tasks": return r.some(Td);
		default: return !1;
	}
}
var gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td, Ed = e((() => {
	N(), dd(), F(), gd = {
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
	}, _d = ["events", "tasks"], vd = ["program", "cleans"], yd = ["workday"], bd = [
		...mo,
		"switch",
		"valve"
	], xd = 3, Sd = (e) => _d.includes(e.ability) ? e.entities.map((t) => ({
		...e,
		entities: [t]
	})) : [e], Cd = (e, t) => ({
		...e,
		entities: e.entities.filter(t),
		...e.parts && { parts: e.parts.filter(({ sensor: e }) => t(e)) }
	}), wd = ({ thing: e, entities: t }) => e.facts.filter(({ id: e }) => t.includes(e)), Td = ({ features: e }) => (e & xd) === xd;
}));
// src/core/discovery/discovery.ts
function ef(e, t, n) {
	let r = of.get(n);
	if (r) return r;
	let i = function(e, t, n) {
		let { topics: r } = t, i = su(e, t.hide), { found: a, doubts: o } = ul(i, r), s = M(r?.leave_out), c = o.filter(({ entity: e }) => s.has(e)).map(({ thing: e, entity: t, question: n }) => ({
			ability: af[n],
			thing: e,
			entities: [t],
			asked: n
		})), l = M(r?.switchable), u = [...fd(a, i, r), ...fd(c, i, r)], d = rf(i, u);
		return {
			layout: function(e, t) {
				let { inventory: n, home: r, screens: i, topics: a = {}, rooms: o } = t, { household: s, security: c } = Tu(e, a), l = function(e, t, n) {
					let r = ed(e), i = ed(t);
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
						return du(e) > du(t) ? n.reverse() : n;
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
					let a = Eu([...e, ...t]);
					return a.length === 0 || a.length === 1 && fu(a[0], n) ? [] : [{
						topic: "home",
						household: e,
						security: t
					}];
				}(s, c, r), u = (t) => wu(e, a, "today", [t]);
				return {
					today: function(e, t, n) {
						let r = M(n.show);
						if (e.length === 0 && !t.some(({ thing: e, entities: t }) => e.facts.some(({ id: e, platform: n }) => t.includes(e) && (n !== Su || r.has(e))))) return;
						let i = (e) => e.flatMap(({ entities: e }) => e);
						return {
							calendars: i(e),
							lists: i(t)
						};
					}(u("events"), u("tasks"), a),
					tiles: l,
					people: l.some(({ security: e }) => e.length > 0) ? pu(n, a) : [],
					unassigned: mu(n, r, i, o)
				};
			}(u, {
				inventory: i,
				home: n,
				screens: ro(e),
				topics: r,
				rooms: t.rooms
			}),
			items: Tu(u, r),
			rated: u,
			doubts: o.filter(({ entity: e }) => !s.has(e)),
			rest: nf(i, a, o),
			sockets: new Set(d.filter((e) => !l.has(e))),
			switchable: d.filter((e) => l.has(e)),
			people: a.filter(({ ability: e }) => e === "person").flatMap(({ entities: e }) => e)
		};
	}(e, t, n);
	return of.set(n, i), i;
}
function tf({ layout: e, items: t }, n) {
	let r = e.tiles.find((e) => e.topic === n);
	if (r) return r;
	let i = n === "security" ? [] : t.household, a = n === "household" ? [] : t.security;
	return i.length + a.length > 0 ? {
		topic: n,
		household: i,
		security: a
	} : void 0;
}
function nf({ things: e }, t, n) {
	let r = /* @__PURE__ */ new Set([...t.flatMap(({ entities: e }) => e), ...n.map(({ entity: e }) => e)]), i = /* @__PURE__ */ new Map();
	for (let { facts: t } of e) for (let { id: e, platform: n } of t) r.has(e) || i.set(n, (i.get(n) ?? 0) + 1);
	return [...i].map(([e, t]) => ({
		platform: e,
		count: t
	})).sort((e, t) => t.count - e.count);
}
function rf({ things: e }, t) {
	let n = t.filter(({ program: e }) => e).map(({ thing: e }) => e), r = new Set(n.map(({ areaId: e }) => e));
	return e.filter((e) => !n.includes(e) && ((e) => e.some(({ domain: e, deviceClass: t }) => e === "sensor" && t === "power") && !e.some(({ domain: e }) => mo.includes(e)))(e.facts)).flatMap(({ facts: e }) => e).filter(({ domain: e, category: t, areaId: n }) => e === "switch" && !t && r.has(n)).map(({ id: e }) => e);
}
var af, of, sf, cf, lf, uf, q = e((() => {
	N(), F(), ou(), lu(), rd(), Ed(), af = {
		left_or_used: "wears",
		part_of_building: "opens",
		is_program: "program"
	}, of = /* @__PURE__ */ new WeakMap(), sf = ({ rated: e }) => e.filter(({ isShown: e, program: t }) => e && t), cf = (e, t) => sf(e).find(({ program: e }) => e?.state === t), lf = ({ program: e, thing: t }) => t.facts.find(({ id: t }) => t === e?.state)?.areaId, uf = ({ rated: e }, t) => e.flatMap((e) => e.isShown && e.thing === t ? e.parts ?? [] : []);
})), 
// src/core/every-minute.ts
df, ff, pf = e((() => {
	df = 6e4, ff = class {
		constructor(e) {
			this.host = e, e.addController(this);
		}
		hostConnected() {
			this.timer = setInterval(() => this.host.requestUpdate(), df);
		}
		hostDisconnected() {
			clearInterval(this.timer);
		}
	};
}));
// src/core/topics/machine.ts
function mf(e, t, n) {
	let r = Tf(t), i = _f(e, r), a = e.states[r.state]?.attributes.icon;
	return {
		entity: r.state,
		name: nc(e, r.state),
		icon: typeof a == "string" ? a : bf,
		state: i,
		...function(e, t, n, r) {
			if (n === "unreachable") return {
				figure: S(x(e, "not_reachable")),
				detail: ""
			};
			let i = x(e, `program_${n}`);
			if (n === "off") return {
				figure: i,
				detail: ""
			};
			let a = yf(e, t.program);
			if (n === "finished" || n === "stopped") return {
				figure: i,
				detail: a ?? "",
				program: a
			};
			let [o, s] = vf(e, t, n, r), c = o ?? s, l = {
				running: c,
				waiting: s,
				paused: void 0
			}[n], u = l && Eo(e, l), d = n === "waiting" ? void 0 : yf(e, t.phase), f = (c && function(e, t) {
				let n = Math.max(1, Math.round((e.getTime() - t.getTime()) / xf));
				return n < 60 ? `${n} min` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")} h`;
			}(c, r)) ?? d ?? i;
			return {
				figure: f,
				detail: [
					n === "running" || f === i ? void 0 : i,
					a,
					u && `${x(e, "done_at")} ${u}`
				].filter((e) => e !== void 0).join(" · "),
				progress: function(e, t) {
					let n = xo(e, t);
					return n === void 0 ? void 0 : Math.min(100, Math.max(0, n));
				}(e, t.progress),
				program: a,
				phase: d,
				doneAt: u
			};
		}(e, r, i, n)
	};
}
function hf(e, t) {
	let { maintenance: n } = Tf(t), r = n ? e.states[n] : void 0;
	if (r?.state !== "on") return;
	let i = r.attributes.due_tasks;
	return Array.isArray(i) ? i.map((e) => Object(e).name).filter((e) => typeof e == "string") : [];
}
function gf(e, t, n) {
	let r = Tf(t);
	if (!["finished", "stopped"].includes(_f(e, r))) return !1;
	let { state: i, last_changed: a } = e.states[r.state];
	return i === Cf || !a || n.getTime() - Date.parse(a) < Sf;
}
function _f(e, { state: t }) {
	let n = L(e, t);
	return n === void 0 ? "unreachable" : al(n) ?? "off";
}
function vf(e, { state: t, remaining: n, end: r }, i, a) {
	let o = n && e.states[n]?.attributes.unit_of_measurement, s = (xo(e, n) ?? NaN) * (ns[String(o)] ?? NaN), c = [n, t].map((t) => Date.parse(t && e.states[t]?.last_changed || "")), l = i === "running" && Math.max(...c) || a.getTime();
	return [Math.min(l, a.getTime()) + s, Date.parse(r && L(e, r) || "")].map((e) => e > a.getTime() ? new Date(e) : void 0);
}
function yf(e, t) {
	let n = t && L(e, t);
	if (t && n && !wf.includes(n)) return [
		"off",
		"finished",
		"stopped"
	].includes(al(n) ?? "") ? void 0 : z(e, e.states[t]);
}
var bf, xf, Sf, Cf, wf, Tf, Ef, ep, tp = e((() => {
	ll(), C(), V(), bf = "mdi:progress-clock", xf = 6e4, Sf = 720 * xf, Cf = "clean", wf = [
		"none",
		"no_program",
		"not_running"
	], Tf = ({ program: e, entities: t }) => e ?? { state: t[0] ?? "" }, Ef = (e, t) => [
		"running",
		"paused",
		"waiting"
	].includes(_f(e, Tf(t))), ep = (e, t, n) => Ef(e, t) || gf(e, t, n);
}));
// src/core/saved-dashboard.ts
function np() {
	let e = window.location.pathname.split("/")[1] ?? "";
	return e === "" || e === "lovelace" ? null : e;
}
function rp(e) {
	if (typeof e == "object" && e) {
		if ("dashboard" in e && cp(e.dashboard)) return e.dashboard;
		for (let t of Object.values(e)) {
			let e = rp(t);
			if (e) return e;
		}
	}
}
function ip(e) {
	if (cp(e.strategy)) return {
		config: e.strategy,
		source: "strategy"
	};
	if (e.strategy) return;
	let t = e[sp];
	if (A(t)) return {
		config: {
			...t,
			type: op
		},
		source: "block"
	};
	let n = rp(e.views);
	return n && {
		config: n,
		source: "card"
	};
}
function ap(e, t, { config: n, source: r }, i) {
	if (r === "strategy") return {
		...t,
		strategy: i
	};
	let a = function(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		t.title !== n.title && r.set(Cn, { title: lp(n) });
		let { rooms: i } = oo(e, n);
		for (let a of Object.keys({
			...t.rooms,
			...n.rooms
		})) {
			let [o, s] = [t.rooms?.[a], n.rooms?.[a]];
			if (o?.name === s?.name && o?.icon === s?.icon) continue;
			let c = i.find((e) => e.id === a), l = c?.name ?? s?.name ?? e.areas[a]?.name, u = c?.icon ?? s?.icon;
			r.set(wn(a), {
				...l && { title: l },
				...u && { icon: u }
			});
		}
		return r;
	}(e, n, i), o = Array.isArray(t.views) ? t.views.map((e) => A(e) ? {
		...e,
		...a.get(String(e.path))
	} : e) : t.views;
	return {
		...t,
		...a.get(Cn),
		[sp]: i,
		views: o
	};
}
var op, sp, cp, lp, up, dp, fp = e((() => {
	N(), F(), T(), op = "custom:full-house", sp = "full_house", cp = (e) => A(e) && e.type === "custom:full-house", lp = (e) => e.title ?? "", up = /* @__PURE__ */ new WeakSet(), dp = (e) => up.has(e);
}));
// src/core/answer.ts
async function pp(e, t) {
	let n, r = new Promise((e, r) => {
		n = setTimeout(() => r(t()), mp);
	});
	try {
		return await Promise.race([e, r]);
	} finally {
		clearTimeout(n);
	}
}
var mp, hp = e((() => {
	mp = 15e3;
}));
// src/core/shown-dashboard.ts
function gp(e) {
	return Tp.add(e), () => Tp.delete(e);
}
function _p(e) {
	if (typeof e != "object" || !e) return [];
	let t = Object.entries(e).flatMap(([e, t]) => e === "dashboard" ? [] : _p(t));
	return "type" in e ? [e, ...t] : t;
}
function vp(e) {
	let t = ip(e);
	if (t?.source === "strategy") return {
		...t,
		canSavePopups: !0,
		hasPage: () => !0,
		hasRoomPage: () => !0
	};
	let n = Array.isArray(e.views) ? e.views : [], r = (e) => n.some((t) => A(t) && t.path === e), i = _p(n);
	return {
		...t,
		canSavePopups: t !== void 0,
		hasPage: r,
		hasRoomPage: (e) => r(wn(e)),
		byHand: {
			topicTiles: new Set(i.filter(({ type: e }) => e === "custom:fh-topic-card").map(({ topic: e }) => e)),
			hasToday: i.some(({ type: e }) => em.includes(e))
		}
	};
}
function yp(e, t) {
	return typeof t == "object" ? t.source === "block" ? t.config : e ?? t.config : e;
}
function bp(e, t) {
	wp.set(e, {
		answer: vp(t),
		isAsking: !1,
		isStale: !1,
		retryAt: 0
	}), Tp.forEach((e) => e());
}
async function xp(e, t, n) {
	n.isAsking = !0, n.isStale = !1;
	try {
		n.answer = vp(await pp(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), () => /* @__PURE__ */ Error("no answer")));
	} catch (e) {
		console.warn("Full House: the dashboard could not be read", e), n.answer === "pending" && (n.answer = "unknown"), n.isStale = !0, n.retryAt = Date.now() + Cp;
	}
	n.isAsking = !1, wp.get(t) === n && Tp.forEach((e) => e());
}
function Sp(e, t = np()) {
	let n = wp.get(t);
	return e.callWS ? (n || (n = {
		answer: "pending",
		isAsking: !1,
		isStale: !0,
		retryAt: 0
	}, wp.set(t, n)), function(e) {
		let { connection: t } = e;
		t && !Ep.has(t) && (Ep.add(t), t.subscribeEvents(({ data: e }) => {
			let t = wp.get(e.url_path === "lovelace" ? null : e.url_path);
			t && (t.isStale = !0, t.retryAt = 0);
		}, "lovelace_updated").catch((e) => console.warn("Full House: no dashboard events", e)));
	}(e), !n.isAsking && n.isStale && Date.now() >= n.retryAt && xp(e, t, n), n.answer) : n?.answer ?? "unknown";
}
var Cp, wp, Tp, Ep, em, tm = e((() => {
	hp(), N(), T(), fp(), Cp = 3e4, wp = /* @__PURE__ */ new Map(), Tp = /* @__PURE__ */ new Set(), Ep = /* @__PURE__ */ new WeakSet(), em = ["custom:fh-today-card", "custom:fh-today-page-card"];
}));
// src/popup/controller.ts
function nm() {
	return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}
var rm, im = e((() => {})), 
// src/popup/editor/editor-styles.ts
am, om, sm, cm = e((() => {
	am = l`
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
`, om = l`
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
`, sm = l`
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
function lm() {
	return pm ??= um().then((e) => (e.cardEditor || (pm = void 0), e));
}
async function um() {
	try {
		await Promise.race([dm(), mm()]);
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
async function dm() {
	let e = await window.loadCardHelpers?.();
	e && (e.createCardElement({
		type: "vertical-stack",
		cards: []
	}), await customElements.whenDefined("hui-vertical-stack-card"), await customElements.get("hui-vertical-stack-card").getConfigElement?.());
}
var fm, pm, mm, hm = e((() => {
	fm = 5e3, mm = () => new Promise((e, t) => setTimeout(() => t(/* @__PURE__ */ Error("loading took too long")), fm));
})), gm, _m, vm, ym, bm, xm, Sm = e((() => {
	N(), gm = /* @__PURE__ */ new Set([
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
	]), _m = /* @__PURE__ */ new Set([
		"entity",
		"name",
		"icon",
		"tap_action"
	]), vm = ["buttons", "entities"], ym = (e) => e == null || e === !1 || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0, bm = (e, t) => Object.fromEntries(Object.entries(e).filter(([e, n]) => !t.has(e) || !ym(n))), xm = (e) => e.map((e) => A(e) ? bm(e, _m) : e).filter((e) => !ym(A(e) ? e.entity : e));
})), 
// src/cards/editor/card-editor.ts
Cm = /* @__PURE__ */ t({
	CardEditor: () => Tm,
	cardEditor: () => wm
});
function wm(e) {
	let t = document.createElement("fh-card-editor");
	return t.description = e, t;
}
var Tm, Em = e((() => {
	v(), N(), C(), tm(), k(), cm(), hm(), Q(), Sm(), Tm = class extends _ {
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
			this.styles = [am, l`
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
			super.connectedCallback(), this.stopListening = gp(() => this.requestUpdate()), lm().then(({ form: e }) => this.hasForm = e);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.();
		}
		render() {
			let { hass: e, draft: t, description: n } = this;
			if (!e || !t || !n) return g;
			if (this.hasForm === void 0) return h`<p class="note">${x(e, "loading")}</p>`;
			if (!this.hasForm) return h`<p class="note">${x(e, "no_form")}</p>`;
			let r = this.home(e, t), i = this.dashboard(e, t), a = D(i), o = n.toForm?.(e, t, r, a) ?? t, s = n.actions?.(e, t, r) ?? [];
			return h`${this.form(e, n, n.fields(e, t, r, i), o)}
    ${s.map(({ label: t, icon: n, change: r }) => h`<button @click=${() => this.change(r)}>
          <ha-icon .icon=${n}></ha-icon>${x(e, t)}
        </button>`)}`;
		}
		dashboard(e, { dashboard: t }) {
			return yp(A(t) ? t : void 0, Sp(e)) ?? g2;
		}
		home(e, t) {
			return m2(e, this.dashboard(e, t));
		}
		form(e, t, n, r) {
			let i = (t, r) => {
				let i = n.find((e) => e.name === t)?.[r];
				return i && x(e, i);
			};
			return h`<ha-form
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
				let t = vm.filter((t) => Array.isArray(e[t])).map((t) => [t, xm(e[t])]);
				return bm({
					...e,
					...Object.fromEntries(t)
				}, gm);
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
function eh(e, t, n, r) {
	if (t === "focus") return;
	if (e && B(e.entity_id) === "lock" && uh.has(e.state)) return di;
	if (t === "rooms" && r) return r.color;
	let { kind: i } = So(e);
	return (i === "light" ? (
	// src/core/accent.ts
	function(e) {
		let t = e?.attributes.rgb_color;
		return Array.isArray(t) && t.length === 3 && t.every((e) => Number.isFinite(e)) ? t.map((e) => Math.round(e)).join(", ") : void 0;
	})(e) : void 0) ?? ui[i][n];
}
function th(e, t) {
	return [ih.lamplight, ih[e === "focus" ? "lamplight" : e]].map((e) => e[t]);
}
function nh(e, t) {
	let n = e === "sky" && t === "dark" ? [ih.lamplight.dark, ah] : th(e, t);
	return `--fh-warning-text: ${mr(fh(n, E(di), oh))};`;
}
function rh(e, t, n) {
	let r = e === void 0 ? void 0 : E(e);
	if (!r || t === "focus") return "";
	let i = (e) => fh(th(t, n), r, e), a = i(sh), o = lr(ch, a) >= oh, s = {
		accent: a,
		"accent-text": i(oh),
		"on-accent": o ? ch : ur(lh, a, oh),
		fill: a,
		"switch-on": a,
		"switch-knob": n === "light" ? ch : lh,
		"icon-on": a
	};
	return Object.entries(s).map(([e, t]) => `--fh-${e}: ${mr(t)};`).join(" ");
}
var ih, ah, oh, sh, ch, lh, uh, dh, fh, J = e((() => {
	hr(), V(), k(), ih = {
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
	}, ah = "#2f5869", oh = 4.5, sh = 3, ch = [
		255,
		255,
		255
	], lh = [
		21,
		24,
		28
	], uh = /* @__PURE__ */ new Set([
		"unlocked",
		"open",
		"opening",
		"jammed"
	]), dh = ({ state: e }, t, ...n) => e === "stopped" ? di : eh(t, ...n), fh = (e, t, n) => e.reduce((e, t) => ur(e, E(t), n), t);
})), 
// src/core/ha-theme.ts
ph, mh, hh, gh, _h = e((() => {
	ph = {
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
	}, mh = {
		accent: "var(--fh-accent-foreign)",
		caution: "var(--fh-caution)",
		warning: "var(--fh-warning)"
	}, hh = {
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
		...Object.fromEntries(Object.entries(ph).map(([e, t]) => [`--${e}`, mh[t]]))
	}, gh = Object.entries(hh).map(([e, t]) => `${e}: ${t};`).join(" ");
}));
// src/core/page.ts
function vh(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof HTMLElement && n.localName === t) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
}
function yh(e, t) {
	if (!e) return () => void 0;
	let { style: n } = e, r = Sh.get(e) ?? /* @__PURE__ */ new Map();
	Sh.set(e, r);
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
function bh(e, t = !0) {
	let n = vh(e, "hui-root"), r = n?.shadowRoot?.querySelector("hui-view-background"), i = [yh(n, xh)];
	return t && i.push(yh(r ?? void 0, Ch)), () => i.forEach((e) => e());
}
var xh, Sh, Ch, wh, Th, Eh = e((() => {
	_h(), xh = {
		"--app-header-background-color": "var(--fh-header)",
		"--app-header-text-color": "var(--fh-text)",
		"--app-header-border-bottom": "none",
		"font-family": "var(--fh-font)",
		"--ha-section-grid-column-gap": "var(--fh-gap)",
		"--ha-section-grid-row-gap": "var(--fh-gap)"
	}, Sh = /* @__PURE__ */ new WeakMap(), Ch = {
		position: "fixed",
		top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
		width: "auto",
		height: "auto",
		bottom: "0",
		left: "var(--ha-sidebar-width, 0px)",
		right: "0"
	}, wh = (e) => yh(vh(e, "hui-view-container"), hh), Th = (e, t) => yh(vh(e, "hui-view-container"), { "padding-bottom": t });
}));
function eg(e, t, n) {
	let r = n.filter(({ isShown: e }) => e), i = (e) => r.filter((t) => t.ability === e).map(({ thing: e, entities: t }) => ({
		thing: e,
		facts: e.facts.filter(({ id: e }) => t.includes(e))
	})), a = no(e, t);
	return {
		openings: i("opens").flatMap(({ thing: t, facts: n }) => function(e) {
			let t = e.filter(({ domain: e }) => e !== "binary_sensor"), n = e.filter(({ domain: e }) => e === "binary_sensor");
			return t.length === 1 && n.length === 1 ? [[t[0], n[0]]] : e.map((e) => [e]);
		}(n).map(([n, r]) => function(e, t, n, r) {
			let i = L(e, n.id), a = r && L(e, r.id), o = n.domain === "lock", s = i !== void 0 && !ug(n.domain, i), c = a === "on", l = r !== void 0 && a === void 0, u = s || c, d = i === void 0 || l, f = (t) => `${x(e, t)} ${x(e, "not_reachable")}`, p = [
				...c && (o || !s) ? [x(e, "door_open")] : [],
				...s ? [z(e, e.states[n.id])] : [],
				...i === void 0 ? [f(o ? "door_lock" : "door_opener")] : [],
				...l ? [f("door_contact")] : []
			], m = d ? dg(e) : z(e, e.states[n.id]), ee = o ? c ? "mdi:door-open" : cg[i ?? ""] ?? "mdi:lock-open-variant-outline" : us(n.deviceClass), te = u ? ee : d ? o ? "mdi:lock-question" : "mdi:help-circle-outline" : void 0;
			return {
				...sg(e, t, n),
				shownBy: r && c && !s ? r.id : n.id,
				isWrong: u,
				isUnreachable: d,
				text: u ? p.join(" · ") : m,
				icon: te ?? So(e.states[n.id]).icon,
				isWarning: u && o
			};
		}(e, t, n, r))).sort((e, t) => a(e.areaId) - a(t.areaId)),
		detectors: i("danger").flatMap(({ thing: n, facts: r }) => r.map((r) => function(e, t, n, r) {
			let i = L(e, r.id), a = sg(e, n, r);
			return {
				...a,
				kind: r.deviceClass,
				place: og(e, t, a.areaId) ?? a.name,
				isWrong: i === "on",
				isUnreachable: i === void 0
			};
		}(e, t, n, r))),
		alarms: i("guards").flatMap(({ thing: t, facts: n }) => n.map((n) => function(e, t, n) {
			let r = L(e, n.id);
			return {
				...sg(e, t, n),
				kind: "alarm",
				place: r === void 0 ? dg(e) : z(e, e.states[n.id]),
				isWrong: r === "triggered",
				isUnreachable: r === void 0,
				isPending: r === "pending"
			};
		}(e, t, n)))
	};
}
function tg(e, { detectors: t, alarms: n }) {
	let r = [...t, ...n].filter(({ isWrong: e }) => e);
	return ng.map((t) => {
		let n = r.filter((e) => e.kind === t);
		return {
			name: x(e, `danger_${t}`),
			places: [...new Set(n.map(({ place: e }) => e))],
			entities: n.map(({ entity: e }) => e)
		};
	}).filter(({ entities: e }) => e.length > 0);
}
var ng, rg, ig, ag, og, sg, cg, lg, ug, dg, fg, pg, mg, hg = e((() => {
	F(), C(), V(), ng = [
		"smoke",
		"carbon_monoxide",
		"gas",
		"alarm",
		"moisture"
	], rg = ({ openings: e }) => e.filter(({ isWrong: e }) => e).map(({ shownBy: e }) => e), ig = ({ openings: e, detectors: t, alarms: n }) => [
		...e,
		...t,
		...n
	].filter(({ isUnreachable: e }) => e), ag = (e) => e.find(({ isWrong: e }) => e) ?? e.find(({ isPending: e }) => e) ?? e[0], og = (e, t, n) => {
		let r = e.areas[n ?? ""];
		return r && vo(t, r);
	}, sg = (e, t, { id: n, areaId: r }) => {
		let i = r ?? t.areaId;
		return {
			entity: n,
			thing: t,
			name: e.states[n] ? H(e.states[n], n) : nc(e, n),
			areaId: i !== void 0 && e.areas[i] ? i : void 0
		};
	}, cg = { jammed: "mdi:lock-alert-outline" }, lg = {
		lock: "locked",
		cover: "closed"
	}, ug = (e, t) => t === (lg[e] ?? "off"), dg = (e) => S(x(e, "not_reachable")), fg = ({ name: e, places: t }) => `${e}: ${t.join(", ")}`, pg = ({ alarms: e }) => mg(e.filter(({ isPending: e }) => e)), mg = (e) => [...new Set(e.map(({ place: e }) => e))];
}));
// src/core/device-preset.ts
function gg(e, t, n) {
	switch (B(t)) {
		case "vacuum": {
			let r = ic(e, t, n);
			return r && {
				...r,
				controls: Sc(r),
				keepsUnknownParts: !1
			};
		}
		case "fan": {
			let r = Ss(e, t, n);
			return r && {
				...r,
				controls: [],
				keepsUnknownParts: !0
			};
		}
	}
}
var _g = e((() => {
	ec(), V(), Cc();
}));
// src/core/upkeep.ts
function vg(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = e.entities[r.sensor], i = t?.translation_key, a = i ? `${t.device_id ?? ""} ${cl(vc(i))}` : `sensor ${r.sensor}`;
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
function yg(e, t, n, r) {
	let i = gg(e, r, t.hide), a = xg(n, r), o = i?.parts ?? [], s = a ? uf(n, a) : [], c = M(t.topics?.used), l = [...o.map((e) => ({
		...e,
		isUsed: c.has(e.sensor)
	})), ...s.filter(({ sensor: e }) => !o.some((t) => t.sensor === e))];
	if (l.length !== 0) return {
		parts: vg(e, l),
		keepsUnknownParts: i?.keepsUnknownParts ?? !0
	};
}
function bg(e, t) {
	let n = xg(e, t);
	if (!n || !uf(e, n).some(({ sensor: e }) => e === t) || e.rated.some((e) => e.isShown && e.thing === n && Sg.includes(e.ability)) || n.facts.some(({ domain: e }) => e === "fan")) return;
	let r = n.facts.filter(Cg);
	return { state: r.length === 1 ? r[0].id : void 0 };
}
var xg, Sg, Cg, wg = e((() => {
	N(), _g(), q(), ll(), xs(), Cc(), xg = ({ rated: e }, t) => e.find(({ thing: e }) => e.facts.some(({ id: e }) => e === t))?.thing, Sg = [
		"program",
		"cleans",
		"care"
	], Cg = ({ domain: e, deviceClass: t, category: n }) => e === "sensor" && t === "enum" && n === void 0;
}));
// src/core/topics/household.ts
function Tg(e) {
	let t = e?.attributes.icon;
	return typeof t == "string" ? t : d_;
}
function Eg(e, t, n, r) {
	let i = e_(e, n), a = i.flatMap((t) => {
		let n = r_(e, t, r);
		return n.length > 0 || !t_(e, t) ? [{
			device: t,
			...i_(e, t, n)
		}] : [];
	}), o = no(e, t), s = a.sort((e, t) => e.rank - t.rank || o(e.device.thing.areaId) - o(t.device.thing.areaId)), c = i.filter((e) => !a.some((t) => t.device === e));
	return {
		machines: i.flatMap(({ machine: t }) => t ? [mf(e, t, r)] : []),
		vacuums: i.flatMap(({ cleaners: e }) => e),
		needs: s.filter(({ rank: e }) => e < 1e400).map(({ line: e }) => e),
		fine: s.filter(({ rank: e, line: t }) => e === 1e400 && t.text !== "").map(({ line: e }) => e),
		silent: c.map((t) => ({
			...i_(e, t, []).line,
			text: S(x(e, "not_reachable")),
			pieces: void 0,
			level: void 0
		})),
		unreachable: c.length
	};
}
function e_(e, t) {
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
		parts: vg(e, t.parts)
	}));
}
function t_(e, t) {
	let { machine: n, plants: r, parts: i } = t, a = h_(t), o = n?.program?.maintenance;
	return a.some((t) => L(e, t) === void 0) || i.some((t) => g_(e, [t]).length === 0 && vs(t).some(({ sensor: t }) => I(e.states[t]))) || o !== void 0 && I(e.states[o]) || a.length === 0 && g_(e, i).length === 0 || r.some((t) => c_(e, t)?.length === 0);
}
function n_(e) {
	let t = e.thing.facts.find(({ domain: e }) => e === "fan");
	return h_(e)[0] ?? t?.id ?? e.parts[0].sensor;
}
function r_(e, t, n) {
	let { thing: r, machine: i, cleaners: a, plants: o, parts: s } = t, c = [];
	if (i && gf(e, i, n)) {
		let { figure: t, state: r } = mf(e, i, n);
		c.push({
			text: t,
			rank: u_.machine,
			isWarning: r === "stopped"
		});
	}
	for (let t of a) e.states[t]?.state === "error" && c.push({
		text: s_(e, r, t),
		rank: u_.machine,
		isWarning: !0
	});
	i && hf(e, i) && c.push({
		text: x(e, "maintenance_due"),
		rank: u_.maintenance,
		isWarning: !0
	});
	let l = function(e, t) {
		let [n, ...r] = g_(e, t).filter(({ isDue: e }) => e);
		if (!n || r.length === 0) return n;
		let i = x(e, "and_more").replace("{count}", String(r.length));
		return {
			name: n.name,
			amount: `${n.amount} ${i}`
		};
	}(e, s);
	l && c.push({
		text: __(l),
		part: l,
		rank: u_.part,
		isWarning: !0
	});
	for (let t of o) for (let n of c_(e, t) ?? []) c.push({
		text: n,
		rank: u_.plant,
		isWarning: !0
	});
	return c;
}
function i_(e, t, n) {
	let r = n_(t), [i] = g_(e, t.parts), a = n.length > 0 ? n.find((e) => e.part)?.part : i, o = n.length > 0 ? n.filter((e) => !e.part).map(({ text: e }) => e) : t.plants.map((t) => z(e, e.states[t])), s = [...o.length > 0 ? [{ name: o.join(" · ") }] : [], ...a ? [a] : []];
	return {
		rank: Math.min(...n.map(({ rank: e }) => e)),
		line: {
			entity: r,
			name: nc(e, r),
			text: s.map(__).join(" · "),
			pieces: a && s,
			icon: a_(e, t, r),
			level: n.length === 0 || i?.isDue ? i?.percent : void 0,
			isWarning: n.some(({ isWarning: e }) => e)
		}
	};
}
function a_(e, { machine: t }, n) {
	let r = e.states[n], i = r?.attributes.icon;
	return typeof i == "string" ? i : t ? bf : n.startsWith("sensor.") ? Tg(r) : So(r).icon;
}
function o_(e, { source: t, value: n, isPercent: r, isUsed: i, isDue: a }) {
	let o = r ? ds(e, n) : z(e, e.states[t]);
	return {
		name: rc(e, t),
		amount: i ? `${o} ${x(e, r ? "part_left" : "part_used")}` : o,
		percent: r ? n : void 0,
		isDue: a
	};
}
function s_(e, { facts: t }, n) {
	let r = t.map(({ id: e }) => e).filter((t) => xc(e, t) && ac(e, t));
	return r.length > 0 ? r.map((t) => oc(e, t)).join(" · ") : sc(e, e.states[n]);
}
function c_(e, t) {
	let n = e.states[t];
	if (n?.state !== "problem") return;
	let r = l_(n.attributes), i = r.filter(({ status: e }) => e !== "unavailable");
	if (r.length > 0 && i.length === 0) return [];
	let a = i.flatMap(({ reading: t, status: n }) => {
		if (t === "battery" && n === "low") return [S(x(e, "battery_low"))];
		let [r, i] = [f_.get(t), p_.get(n)];
		return r && i ? [`${x(e, r)} ${x(e, i)}`] : [];
	});
	return a.length > 0 ? a : [x(e, "needs_care")];
}
function l_({ problems: e, problem: t }) {
	return (Array.isArray(e) && e.length > 0 ? e.map((e) => {
		let { sensor_type: t, status: n } = Object(e);
		return [t, n];
	}) : typeof t == "string" ? t.split(", ").map((e) => e.split(" ")) : []).map(([e, t]) => ({
		reading: String(e),
		status: String(t).toLowerCase()
	}));
}
var u_, d_, f_, p_, m_, h_, g_, __, v_ = e((() => {
	F(), C(), xs(), V(), wg(), Cc(), tp(), u_ = {
		machine: 0,
		maintenance: 1,
		part: 2,
		plant: 3
	}, d_ = "mdi:progress-wrench", f_ = /* @__PURE__ */ new Map([
		["moisture", "plant_moisture"],
		["conductivity", "plant_conductivity"],
		["temperature", "plant_temperature"],
		["humidity", "plant_humidity"],
		["illuminance", "brightness"],
		["brightness", "brightness"]
	]), p_ = /* @__PURE__ */ new Map([["low", "too_low"], ["high", "too_high"]]), m_ = (e, t, n) => e_(e, t).filter((t) => t_(e, t) && r_(e, t, n).length === 0).map((t) => ({
		thing: t.thing,
		name: nc(e, n_(t))
	})), h_ = ({ machine: e, cleaners: t, plants: n }) => [
		...e?.program ? [e.program.state] : [],
		...t,
		...n
	], g_ = (e, t) => ms(e, { parts: t }).map((t) => o_(e, t)), __ = ({ name: e, amount: t }) => t === void 0 ? e : `${e} ${t}`;
}));
// src/core/topics/summary.ts
function y_(e, t, n, r) {
	let i = eg(e, t, n.security), [a, ...o] = tg(e, i), s = ag(i.alarms), c = s?.isWrong || s?.isPending || s?.isUnreachable, l = s && !c ? [s.place] : [], [u, ...d] = [
		...a ? [{
			figure: a.name,
			details: [T_(a.places), ...o.map(fg)]
		}] : [],
		...pg(i).map((e) => ({
			figure: e,
			details: s ? [s.name] : []
		})),
		...b_(e, t, i),
		...x_(e, t, n, r),
		...S_(e, n, i, r)
	], { figure: f, details: p } = u ? {
		figure: u.figure,
		details: [...u.details, ...d.map(({ mention: e, figure: t }) => e ?? t)]
	} : C_(e, n, i);
	return {
		figure: f,
		line: [...p, ...l.filter((e) => e !== f)].join(" · "),
		isWarning: a !== void 0,
		isQuiet: u === void 0
	};
}
function b_(e, t, { openings: n }) {
	let r = n.filter(({ isWrong: e }) => e);
	if (r.length === 0) return [];
	let i = r.map(({ areaId: n, name: r }) => og(e, t, n) ?? r);
	return [{
		figure: `${r.length} ${x(e, "open_now")}`,
		details: [T_(i)]
	}];
}
function x_(e, t, { household: n }, r) {
	let { needs: i } = Eg(e, t, n, r);
	if (i.length === 0) return [];
	let a = (t) => x(e, t === 1 ? "needs_you" : "need_you"), o = new Set(i.map(({ name: e }) => e)), s = T_([...o]);
	return [{
		figure: `${i.length} ${a(i.length)}`,
		details: [s],
		mention: `${a(o.size)}: ${s}`
	}];
}
function S_(e, { household: t }, n, r) {
	let i = new Map([...ig(n), ...m_(e, t, r)].map(({ thing: e, name: t }) => [e, t]));
	return i.size === 0 ? [] : [{
		figure: `${i.size} ${x(e, "not_reachable")}`,
		details: [T_([...i.values()])]
	}];
}
function C_(e, { topic: t, household: n, security: r }, { openings: i, detectors: a, alarms: o }) {
	let s = (t) => [`${t} ${x(e, "watched")}`];
	if (t === "home" && n.length > 0 && r.length > 0) return {
		figure: x(e, "all_good"),
		details: []
	};
	if (t === "household" || r.length === 0) return {
		figure: x(e, "all_done"),
		details: []
	};
	if (i.length > 0) return {
		figure: x(e, "all_closed"),
		details: s(i.length)
	};
	if (a.length > 0) return {
		figure: x(e, "no_danger"),
		details: s(a.length)
	};
	let c = ag(o);
	return {
		figure: c?.place ?? x(e, "all_good"),
		details: c ? [c.name] : []
	};
}
var w_, T_, E_ = e((() => {
	q(), C(), v_(), hg(), w_ = {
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
	}, T_ = (e) => [...new Set(e)].join(", ");
}));
// src/core/topics/watched.ts
function e1(e, t) {
	let n = t1.get(t);
	if (n) return n;
	let r = t.flatMap(({ ability: t, entities: n, thing: { facts: r } }) => [...n, ...r.filter(({ id: n, domain: r }) => t === "cleans" && xc(e, n) || t === "wears" && r === "fan").map(({ id: e }) => e)]), i = [...new Set(r)];
	return t1.set(t, i), i;
}
var t1, n1 = e((() => {
	Cc(), t1 = /* @__PURE__ */ new WeakMap();
}));
// src/core/hold-place.ts
function r1() {
	let { body: e, documentElement: t } = document, n = window.location.pathname, r = !0, i = () => {
		if (r) {
			r = !1;
			for (let e of a1) window.removeEventListener(e, a);
			--o1 > 0 || (e.style.minHeight = "", t.style.removeProperty("overflow-anchor"));
		}
	}, a = () => {
		window.location.pathname !== n && i();
	};
	e.style.minHeight = `${t.scrollHeight}px`, t.style.setProperty("overflow-anchor", "none"), o1 += 1;
	for (let e of a1) window.addEventListener(e, a);
	return () => void setTimeout(i, i1);
}
var i1, a1, o1, s1 = e((() => {
	i1 = 2e3, a1 = ["location-changed", "popstate"], o1 = 0;
}));
// src/core/dashboard-store.ts
function c1(e, t) {
	if (e instanceof d1) return e;
	let n = typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
	return /not supported/i.test(n) ? new d1("yaml", n, t) : new d1("other", n);
}
function l1(e, t, n) {
	let r = (f1.get(t) ?? Promise.resolve()).then(() => u1(e, t, n));
	return f1.set(t, r.catch(() => void 0)), r;
}
async function u1(e, t, n) {
	let r;
	try {
		if (!e.callWS) throw new d1("other", x(e, "no_connection"));
		let i = () => new d1("other", x(e, "no_answer")), a = await pp(e.callWS({
			type: "lovelace/config",
			url_path: t
		}), i), o = ip(a);
		if (!o) throw new d1("other", x(e, "not_our_dashboard"));
		let s = n(o.config);
		ia(s, e), o.source !== "strategy" && (r = { [sp]: s });
		let c = ap(e, a, o, s), l = r1();
		try {
			await pp(e.callWS({
				type: "lovelace/config/save",
				url_path: t,
				config: c
			}), i);
		} finally {
			l();
		}
		return bp(t, c), s;
	} catch (e) {
		throw c1(e, r);
	}
}
var d1, f1, p1, m1 = e((() => {
	hp(), N(), s1(), C(), fp(), tm(), d1 = class extends Error {
		constructor(e, t, n) {
			super(t), this.reason = e, this.block = n;
		}
	}, f1 = /* @__PURE__ */ new Map(), p1 = (e, t, n) => l1(e, t, ({ popups: e, ...t }) => {
		let r = n(e);
		return r ? {
			...t,
			popups: r
		} : t;
	});
}));
// src/core/settings-edit.ts
function h1(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => !w1(e)));
}
function g1(e, t) {
	let n = {
		...e,
		...t
	};
	for (let e of Object.keys(t)) w1(n[e]) && delete n[e];
	return n;
}
function _1(e, t) {
	let n = Object.fromEntries(Object.entries(t.rooms ?? {}).map(([e, t]) => [e, {
		...t,
		hide: !1
	}])), r = new Map(oo(e, t).rooms.map(({ id: e, color: t }) => [e, t]));
	return oo(e, {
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
function v1(e, t, n) {
	let r = {
		...e.rooms?.[t],
		...n
	};
	for (let e of [
		"name",
		"icon",
		"color",
		"hide"
	]) w1(r[e]) && delete r[e];
	return g1(e, { rooms: h1({
		...e.rooms,
		[t]: r
	}) });
}
function y1(e, t) {
	return g1(e, { views: t(T1(e.views)) });
}
function b1(e, t, n) {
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
function x1(e, t, n, r) {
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
function S1(e) {
	if (!e.popups) return e;
	let t = { ...e.popups };
	for (let e of ["domains", "entities"]) {
		let n = h1(t[e] ?? {});
		w1(n) ? delete t[e] : t[e] = n;
	}
	return g1(e, { popups: t });
}
function C1(e, t, n) {
	if (E1(t, n)) return e;
	let r = n === void 0 && A(t);
	if (!A(n) && !r) return n;
	let [i, a, o] = [
		e,
		t,
		n
	].map((e) => A(e) ? e : {}), s = Object.fromEntries(Object.keys({
		...i,
		...o
	}).map((e) => [e, C1(i[e], a[e], o[e])]).filter(([, e]) => e !== void 0));
	return r && w1(s) ? void 0 : s;
}
var w1, T1, E1, e0, t0 = e((() => {
	N(), F(), w1 = (e) => e == null || e === "" || e === !1 || typeof e == "object" && Object.keys(e).length === 0, T1 = (e = []) => e.map((e, t) => ({
		...e,
		path: sa(e, t)
	})), E1 = (e, t) => JSON.stringify(e) === JSON.stringify(t), e0 = (e, t, n) => C1(e, t, n);
}));
// src/core/yaml.ts
function n0(e) {
	return typeof e == "string" ? i0.test(e) && !a0.test(e) && !e.endsWith(" ") ? e : JSON.stringify(e) : JSON.stringify(e) ?? "null";
}
function r0(e, t = "") {
	if (typeof e != "object" || !e) return `${t}${n0(e)}`;
	if (o0(e)) return `${t}${Array.isArray(e) ? "[]" : "{}"}`;
	let n = `${t}  `;
	return Array.isArray(e) ? e.map((e) => `${t}- ${r0(e, n).trimStart()}`).join("\n") : Object.entries(e).filter(([, e]) => e !== void 0).map(([e, r]) => typeof r == "object" && r && !o0(r) ? `${t}${n0(e)}:
${r0(r, n)}` : `${t}${n0(e)}: ${r0(r)}`).join("\n");
}
var i0, a0, o0, s0 = e((() => {
	i0 = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/, a0 = /^(true|false|null|yes|no|on|off|y|n)$/i, o0 = (e) => Object.keys(e).length === 0;
})), c0, l0, u0, d0, f0, p0, m0 = e((() => {
	c0 = "fhPopup", l0 = 300, u0 = (e) => typeof e == "object" && !!e && c0 in e, d0 = Promise.resolve(), f0 = 0, p0 = class {
		constructor(e) {
			this.onBack = e, this.isEntered = !1, this.onPopState = (e) => {
				u0(e.state) || this.onBack();
			};
		}
		async enter() {
			this.isEntered = !0, f0 += 1, await d0, this.isEntered && (window.addEventListener("popstate", this.onPopState), this.mark());
		}
		leave() {
			return !this.isEntered || (this.isEntered = !1, --f0, window.removeEventListener("popstate", this.onPopState), !u0(window.history.state)) || (d0 = new Promise((e) => {
				let t = () => {
					window.removeEventListener("popstate", t), clearTimeout(n), e();
				}, n = setTimeout(t, l0);
				window.addEventListener("popstate", t);
			}), window.history.back()), d0;
		}
		mark() {
			this.isEntered && !u0(window.history.state) && window.history.pushState({ [c0]: !0 }, "");
		}
	};
})), 
// src/core/surfaces.ts
h0, g0 = e((() => {
	v(), h0 = l`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
})), 
// src/popup/frame-styles.ts
_0, v0 = e((() => {
	v(), g0(), _0 = l`
  dialog {
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - 48px));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${h0}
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
})), y0, b0, x0 = e((() => {
	v(), m1(), C(), t0(), s0(), m0(), im(), cm(), v0(), y0 = (e) => e instanceof Error ? e.message : String(e), b0 = class extends _ {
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
				am,
				_0,
				sm,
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
			super(), this.urlPath = null, this.path = "", this.backButton = new p0(() => this.requestClose()), this.onUnload = (e) => e.preventDefault(), this.onNavigate = () => {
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
				this.message = y0(e);
			}
		}
		updated() {
			this.isConnected && this.isChanged ? window.addEventListener("beforeunload", this.onUnload) : window.removeEventListener("beforeunload", this.onUnload);
		}
		render() {
			let { hass: e } = this;
			return e ? h`<dialog aria-labelledby="title" @close=${this.onClose} @cancel=${this.onCancel}>
      <header>
        <div class="titles">
          <h2 id="title" tabindex="-1">${x(e, "dashboard_settings")}</h2>
        </div>
        <button class="tool" aria-label=${x(e, "close")} @click=${this.requestClose}>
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
    </dialog>` : g;
		}
		onChange(e) {
			e.stopPropagation();
			let { config: t } = e.detail, n = JSON.stringify(t) === JSON.stringify(this.opened);
			this.edited = n ? void 0 : t;
		}
		footer(e) {
			return this.isAsking ? h`<div class="footer" role="alert">
        <p class="problem">${x(e, "discard_question")}</p>
        <div class="row">
          <button class="keep" @click=${() => this.isAsking = !1}>
            ${x(e, "keep_editing")}
          </button>
          <button class="discard" @click=${() => this.remove()}>${x(e, "discard")}</button>
        </div>
      </div>` : h`<div class="footer">
      ${this.message ? h`<p class="problem" role="alert">${this.message}</p>` : g}
      ${this.yaml ? h`<pre tabindex="0">${this.yaml}</pre>` : g}
      <div class="row">
        <button class="cancel" @click=${this.requestClose}>${x(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.edited || !this.isValid || this.isSaving}
          @click=${() => void this.save()}
        >
          ${x(e, "save")}
        </button>
      </div>
    </div>`;
		}
		async save() {
			let { hass: e, opened: t, edited: n } = this;
			if (e && t && n && !this.isSaving) {
				this.isSaving = !0, this.message = "", this.yaml = "";
				try {
					await l1(e, this.urlPath, (e) => e0(e, t, n)), this.remove();
				} catch (t) {
					let n = t instanceof d1 ? t.block : void 0;
					this.message = n ? x(e, "yaml_settings") : `${x(e, "save_failed")}: ${y0(t)}`, n && (this.yaml = r0(n));
				} finally {
					this.isSaving = !1;
				}
			}
		}
	};
})), 
// src/cards/notice.ts
S0, C0, w0 = e((() => {
	v(), C(), S0 = l`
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
`, C0 = (e, t) => h`<div class="surface notice" lang=${b(e)}>${x(e, t)}</div>`;
}));
// src/cards/header-card.ts
function T0(e, t, { doubts: n }) {
	let r = new Set(n.filter(({ question: e }) => e === "part_of_building").map(({ entity: e }) => e));
	return av(e, (e) => e.openings, t).filter((e) => r.has(e));
}
var E0, ev, tv, nv, rv, iv, av, ov, sv, cv = e((() => {
	v(), pf(), F(), C(), V(), J(), Ea(), k(), Eh(), yr(), hg(), E_(), n1(), x0(), Q(), w0(), E0 = [
		"weather",
		"problems",
		"lights",
		"openings",
		"device",
		"batteries",
		"all_good"
	], ev = [
		"temperature",
		"humidity",
		"presence"
	], tv = [...E0, ...ev], nv = {
		night: "good_night",
		morning: "good_morning",
		day: "good_afternoon",
		evening: "good_evening"
	}, rv = (e) => nv[gr(e)], iv = Object.keys(w_), av = (e, t, n) => n.rooms.flatMap(t).filter((t) => R(e.states[t])), ov = class extends Z {
		static {
			this.styles = [
				X,
				S0,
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
		constructor() {
			super(), new ff(this);
		}
		static getStubConfig() {
			return {};
		}
		static getConfigElement() {
			return h2("header");
		}
		setConfig(e) {
			pa(e, {
				room: "text",
				title: "text",
				hide_date: "flag",
				hide_chips: { listOf: tv }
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
				this.restoreFrame = bh(this);
			}
		}
		get hasChips() {
			let { room: e, hide_chips: t } = this.config ?? {};
			return (e ? ev : E0).some((e) => !t?.includes(e));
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
			let { household: r, security: i } = this.discovery(e).items;
			return [
				...n,
				...e1(e, r),
				...e1(e, i)
			];
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return g;
			let n = t.room ? e.areas[t.room] : void 0;
			if (t.room && !n) return C0(e, "room_unknown");
			let r = this.home(e).rooms.find((e) => e.id === t.room), i = /* @__PURE__ */ new Date(), a = x(e, rv(i.getHours())), o = e.user?.name?.split(" ")[0], s = t.title || r?.name || n?.name || (o ? `${a}, ${o}` : a), c = new Intl.DateTimeFormat(b(e), {
				weekday: "long",
				day: "numeric",
				month: "long"
			}).format(i), l;
			return !n && this.hasChips ? l = this.homeChips(e) : r && (l = this.roomChips(e, r)), h`<div class="top">
        <h1>${s}</h1>
        ${this.settings(e)}
      </div>
      ${n || t.hide_date ? g : h`<div class="label date">${c}</div>`}
      ${l ? this.chipRow(e, l) : g}`;
		}
		settings(e) {
			if (this.isAutomatic || this.preview || !e.user?.is_admin) return g;
			let { answer: t } = this;
			if (typeof t != "object" || !t.config || t.source === "strategy") return g;
			let { config: n } = t;
			return h`<button
      class="settings"
      aria-label=${x(e, "dashboard_settings")}
      title=${x(e, "dashboard_settings")}
      @click=${() => (
			// src/strategy/settings-dialog.ts
			function(e, t, n) {
				if (nm().querySelector("fh-settings-dialog")) return;
				let r = document.createElement("fh-settings-dialog");
				Object.assign(r, {
					hass: e,
					urlPath: t,
					opened: n
				}), nm().appendChild(r);
			})(e, this.urlPath ?? null, n)}
    >
      <ha-icon icon="mdi:cog-outline"></ha-icon>
    </button>`;
		}
		chipRow(e, t) {
			let n = this.config?.hide_chips ?? [], r = t.filter((e) => !n.includes(e.name));
			return r.length === 0 && n.length > 0 ? g : h`<div class="chips">${r.map((t) => this.chip(e, t))}</div>`;
		}
		chip(e, t) {
			let n = t.widest ? h`<span class="steady" data-widest=${t.widest}>${t.text}</span>` : t.text, r = h`<ha-icon .icon=${t.icon}></ha-icon>${n}`, { target: i } = t, [a, o] = [D(this.dashboard), O(e)], s = t.kind && (a === "lamplight" || a === "rooms") ? rh(ui[t.kind][o], a, o) : "", c = `chip surface ${t.isWarning ? "warning" : ""}`;
			return i ? h`<button
          class=${c}
          style=${s}
          ?disabled=${t.isIdle}
          @click=${() => this.popup(i)}
        >
          ${r}
        </button>` : h`<span class=${c} style=${s}>${r}</span>`;
		}
		lit(e) {
			return av(e, (e) => e.lights, this.home(e));
		}
		reports(e) {
			let { dashboard: t } = this, n = this.home(e), r = this.discovery(e), { items: i } = r, a = function(e, t) {
				return t.batteries.filter((t) => {
					let n = e.states[t]?.state;
					if (n === void 0) return !1;
					if (P(t) === "binary_sensor") return n === "on";
					let r = Number(n);
					return n.trim() !== "" && Number.isFinite(r) && r <= go;
				});
			}(e, n), { isQuiet: o } = y_(e, t, {
				topic: "home",
				...i
			}, /* @__PURE__ */ new Date()), s = o ? void 0 : this.withoutTile(e, r);
			if (t.topics?.hide?.includes("security")) return {
				problems: n.problems.filter((t) => R(e.states[t])),
				openings: av(e, (e) => e.openings, n),
				batteries: a,
				rest: s,
				isQuiet: o
			};
			let c = eg(e, t, i.security);
			return {
				problems: tg(e, c).flatMap(({ entities: e }) => e),
				openings: [...rg(c), ...T0(e, n, r)],
				batteries: a,
				rest: s,
				isQuiet: o
			};
		}
		topicsWithTile({ layout: e }) {
			let t = this.isAutomatic ? "unknown" : this.answer;
			if (t === "pending") return;
			let n = typeof t == "object" ? t.byHand?.topicTiles : void 0;
			return n ? iv.filter((e) => n.has(e)) : e.tiles.map(({ topic: e }) => e);
		}
		withoutTile(e, t) {
			let n = this.topicsWithTile(t);
			if (!n) return;
			let r = /* @__PURE__ */ new Date(), i = function(e, t, n, r, i) {
				let { items: a } = n, o = new Set(r.flatMap((e) => {
					let t = tf(n, e);
					return t ? [...t.household, ...t.security] : [];
				})), s = eg(e, t, a.security), c = [
					...s.openings,
					...s.detectors,
					...s.alarms
				], l = new Set(c.filter(({ isWrong: e }) => e).map(({ thing: e }) => e)), u = (e) => !o.has(e) && !l.has(e.thing), d = a.household.filter(u), f = a.security.filter(u), p = eg(e, t, f), { needs: m, silent: ee } = Eg(e, t, d, i), te = p.alarms.filter(({ isPending: e }) => e), ne = ig(p), re = m.length + ee.length > 0, ie = te.length + ne.length > 0, ae = new Map(d.flatMap(({ thing: e }) => e.facts.map(({ id: t }) => [t, e]))), oe = /* @__PURE__ */ new Set(), se = ({ thing: e }) => !oe.has(e) && !!oe.add(e), ce = (e) => e.map(({ entity: e }) => ({
					entity: e,
					thing: ae.get(e)
				})), le = [
					["topic_security", te],
					["needs_you", ce(m)],
					["not_reachable", [...ce(ee), ...ne]]
				].map(([e, t]) => [e, t.filter(se).map(({ entity: e }) => e)]).filter(([, e]) => e.length > 0);
				if (le.length !== 0) return {
					figure: y_(e, t, {
						topic: "home",
						household: d,
						security: f
					}, i).figure,
					title: le.length === 1 ? le[0][0] : "devices",
					topic: re ? ie ? "home" : "household" : "security",
					entities: le.flatMap(([, e]) => e)
				};
			}(e, this.dashboard, t, n, r);
			if (!i) return;
			let { figure: a, title: o, topic: s, entities: c } = i, { icon: l } = w_[s];
			return {
				name: "device",
				icon: l,
				text: a,
				target: {
					title: S(x(e, o)),
					icon: l,
					entities: c
				}
			};
		}
		homeChips(e) {
			let t = this.home(e), n = this.lit(e), { problems: r, openings: i, batteries: a, rest: o, isQuiet: s } = this.reports(e), c = [], l = (t, n, r, i, a) => {
				if (i.length === 0) return;
				let o = x(e, n);
				c.push({
					name: t,
					icon: r,
					kind: a,
					isWarning: a === void 0,
					text: `${i.length} ${o}`,
					target: {
						title: S(o),
						icon: r,
						entities: i,
						kind: a
					}
				});
			}, u = t.weather ? e.states[t.weather] : void 0, d = u?.attributes.temperature;
			return u && typeof d == "number" && c.push({
				name: "weather",
				icon: sv[u.state] ?? "mdi:weather-partly-cloudy",
				kind: "media",
				text: `${To(e, d)} ${e.formatEntityState?.(u) ?? ""}`.trim(),
				target: { entityId: u.entity_id }
			}), l("problems", "problem", "mdi:alert-outline", r), c.push(...this.lightsChip(e, n)), l("openings", "open_now", "mdi:window-open-variant", i, "cover"), o && c.push(o), l("batteries", "battery_low", "mdi:battery-alert-variant-outline", a), s && r.length + i.length + a.length === 0 && c.push({
				name: "all_good",
				icon: "mdi:check-circle-outline",
				kind: "cover",
				text: x(e, "all_good")
			}), c;
		}
		lightsChip(e, t) {
			let n = this.home(e).rooms.flatMap((e) => e.lights).length;
			if (n === 0) return [];
			let r = "mdi:lightbulb-group-outline", i = x(e, t.length === 1 ? "light_on" : "lights_on");
			return [{
				name: "lights",
				icon: r,
				text: `${t.length} ${i}`,
				widest: `${"8".repeat(String(n).length)} ${x(e, "lights_on")}`,
				isIdle: t.length === 0,
				kind: "light",
				target: {
					title: S(i),
					icon: r,
					entities: t,
					kind: "light",
					allOff: !0
				}
			}];
		}
		roomChips(e, t) {
			let n = [], r = es(e, t.temperature);
			r !== void 0 && t.temperature && n.push({
				name: "temperature",
				icon: "mdi:thermometer",
				kind: "media",
				text: To(e, r),
				target: { entityId: t.temperature }
			});
			let i = es(e, t.humidity);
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
				text: x(e, "presence_on"),
				target: { entityId: a }
			}), n;
		}
	}, sv = {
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
function lv(e, t, n) {
	let r = B(t), i = dv[r];
	i ? e.callService(r, i, { entity_id: t }) : n();
}
function uv(e, t) {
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
var dv, fv = e((() => {
	V(), dv = {
		light: "toggle",
		scene: "turn_on",
		script: "turn_on",
		button: "press",
		input_button: "press"
	};
})), pv, mv, hv, gv, _v, vv, yv = e((() => {
	hr(), pv = "#2a1a08", mv = "#3a280c", hv = "linear-gradient(200deg, #fff3dc, #ffdca8 70%)", gv = [
		92,
		50,
		8
	], _v = 6, vv = (e) => Math.round(e * 100) / 100;
}));
function bv({ color: e, style: t, mode: n, isLit: r, lamps: i }) {
	let a = E(e);
	return a ? t === "rooms" ? (
	// src/core/room-look.ts
	function(e, t, n) {
		let { text: r, soft: i } = Tv[t], { base: a, rest: o, lit: s } = Cv[t], c = (t, n) => ur(sr(e, t, E(n)), E(i), xv);
		if (!n) {
			let t = c(o, a), n = {
				surface: mr(t),
				text: r,
				"text-soft": i,
				"accent-text": r
			};
			return Ev({
				...n,
				"icon-rest": ey(e, [t], Sv)
			});
		}
		let [l, u] = s.map((e) => c(e, wv[t]));
		return Ev({
			"surface-on": `linear-gradient(155deg, ${mr(l)}, ${mr(u)})`,
			"text-on": r,
			"text-soft-on": i,
			"control-on": t === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
			"accent-text": r,
			"icon-on": ey(e, [l, u], Sv)
		});
	})(a, n, r) : t === "lamplight" ? Ev(r ? {
		"surface-on": (
		// src/core/lamp-light.ts
		function(e) {
			return [...e.flatMap((e, t) => {
				let n = e && E(e.color);
				if (!n) return [];
				let { brightness: r } = e, i = ur(n, E(mv), _v).join(", "), a = `${vv(60 + .5 * r)}% ${vv(110 + .7 * r)}%`, o = vv((55 + .4 * r) / 100);
				return `radial-gradient(${a} at ${gv[t % gv.length]}% -12%, rgba(${i}, ${o}), rgba(${i}, 0))`;
			}), hv].join(", ");
		})(i),
		"text-on": pv,
		"text-soft-on": mv,
		"control-on": "rgba(255, 255, 255, 0.34)",
		"accent-text": pv,
		"icon-on": pv
	} : { "icon-rest": ey(a, [E(Cv[n].base)], Sv) }) : "" : "";
}
var xv, Sv, Cv, wv, Tv, Ev, ey, ty = e((() => {
	hr(), yv(), xv = 4.5, Sv = 3, Cv = {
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
	}, wv = {
		light: "#ffffff",
		dark: "#23262c"
	}, Tv = {
		light: {
			text: "#15181c",
			soft: "#4b535d"
		},
		dark: {
			text: "#f2f4f6",
			soft: "#c3cad2"
		}
	}, Ev = (e) => Object.entries(e).map(([e, t]) => `--fh-${e}: ${t};`).join(" "), ey = (e, t, n) => mr(t.reduce((e, t) => ur(e, t, n), e));
}));
// src/core/main-room.ts
function ny(e, t) {
	let n = e.room_order?.length ? t[0] : t.reduce((e, t) => ry(t) > ry(e) ? t : e, t[0]);
	return [n, ...t.filter((e) => e !== n)].filter((e) => e !== void 0).map((e) => ({
		room: e,
		wide: e === n
	}));
}
var ry, iy = e((() => {
	ry = (e) => [
		e.lights,
		e.climates,
		e.covers,
		e.media,
		e.devices
	].flat().length;
}));
function ay(e) {
	let t = Sp(e), n = typeof t == "object" && t.config || g2;
	return ny(n, m2(e, n).rooms).map(({ room: e }) => e);
}
function oy(e) {
	let t = Object.keys(e.states).filter((t) => {
		let n = e.entities[t];
		return !n?.hidden && !n?.entity_category;
	});
	return t.find((e) => B(e) === "light") ?? t.find((e) => _o.includes(B(e)));
}
var sy, cy, ly = e((() => {
	F(), C(), iy(), tm(), V(), Q(), sy = [
		"room",
		"entity",
		"devices",
		"heading",
		"header",
		"active"
	], cy = (e) => ({
		type: `fh-${e}-card`,
		get name() {
			return x({ language: document.documentElement.lang }, `card_${e}_name`);
		},
		get description() {
			return x({ language: document.documentElement.lang }, `card_${e}_description`);
		},
		preview: !0
	});
})), uy, dy, fy, py, my, hy, gy, _y = e((() => {
	v(), J(), fv(), Ea(), N(), C(), T(), ty(), k(), V(), Q(), w0(), ly(), uy = 3, dy = 5, fy = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./, py = (e) => e.devices.filter((e) => fy.test(e)), my = (e) => [
		e.lights,
		e.media,
		e.climates,
		e.covers,
		e.openings,
		e.presence
	], hy = (e, t, n) => (
	// src/cards/room-card.ts
	function(e, t, n) {
		let r = (t) => Number(!R(e.states[t])), i = my(t).map((e) => e === t.lights ? e : [...e].sort((e, t) => r(e) - r(t))), a = i.map((e) => e[0]).filter((e) => e !== void 0), o = i.flatMap((e) => e.slice(1));
		return [...a, ...o].slice(0, n);
	})(e, t, n ? dy : uy).map((e) => ({ entity: e })), gy = class extends Z {
		static {
			this.styles = [
				X,
				S0,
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
			let [t] = ay(e);
			return t ? { room: t.id } : {};
		}
		static getConfigElement() {
			return h2("room");
		}
		setConfig(e) {
			pa(e, {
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
				color: ha(i) || t.color
			};
		}
		watched(e) {
			let t = this.room(e);
			if (!t) return [];
			let { value_entity: n, subtitle_entity: r, buttons: i } = this.config, a = [
				n,
				r,
				...(i ?? []).map(j)
			], o = [t.temperature, t.humidity];
			return [
				...my(t).flat(),
				...py(t),
				...o,
				...a
			].filter((e) => e !== void 0);
		}
		render() {
			let { hass: e, config: t } = this;
			if (!e || !t) return g;
			let n = this.room(e);
			if (!n) return this.missingRoom(e, t.room);
			t.tap_action || this.answer;
			let r = n.lights.some((t) => R(e.states[t])), [i, a] = [D(this.dashboard), O(e)], o = n.lights.map((t) => function(e, t) {
				let n = R(e) ? eh(e, "lamplight", t) : void 0;
				return n === void 0 ? void 0 : {
					color: n,
					brightness: Co(e) ?? 100
				};
			}(e.states[t], a)), s = bv({
				color: n.color,
				style: i,
				mode: a,
				isLit: r,
				lamps: o
			});
			return h`<div class="surface ${r ? "on" : ""}" style=${s} lang=${b(e)}>
      ${i === "rooms" ? h`<ha-icon class="mark" aria-hidden="true" .icon=${n.icon}></ha-icon>` : g}
      <div class="top">
        <span class="icon">
          <ha-icon .icon=${n.icon}></ha-icon>
        </span>
        <span class="temperature">${this.value(e, n)}</span>
      </div>
      <button class="open cover" @click=${(t) => this.tap(t, e, n)}>
        <span class="name">${n.name}</span>
        ${t.hide_subtitle ? g : h`<span class="label">${this.subtitle(e, n)}</span>`}
      </button>
      ${t.hide_buttons ? g : this.icons(e, n, r)}
    </div>`;
		}
		missingRoom(e, t) {
			let n = "room_missing";
			return t && (n = e.areas[t] ? "room_empty" : "room_unknown"), C0(e, n);
		}
		value(e, t) {
			let { hide_value: n, value_entity: r, value_attribute: i } = this.config;
			if (n) return;
			if (r) return ma(e, r, i);
			let a = es(e, t.temperature);
			return a === void 0 ? void 0 : To(e, a);
		}
		subtitle(e, t) {
			let { subtitle: n, subtitle_entity: r, subtitle_attribute: i } = this.config;
			return n || (r ? ma(e, r, i) : function(e, t) {
				let n = (t) => t.filter((t) => R(e.states[t])), r = n(t.lights).length;
				if (r > 0) return `${r} ${x(e, r === 1 ? "light_on" : "lights_on")}`;
				let i = n(t.climates).map((t) => e.states[t]);
				if (i.length > 0) return x(e, i.some(({ state: e, attributes: t }) => ["heating", "preheating"].includes(String(t.hvac_action ?? (e === "heat" ? "heating" : "")))) ? "heating_on" : "climate_on");
				if (n(t.media).length > 0) return x(e, "media_on");
				let a = n(py(t)).length;
				return a > 0 ? `${a} ${x(e, a === 1 ? "device_on" : "devices_on")}` : x(e, "all_off");
			}(e, t));
		}
		tap(e, t, n) {
			uv(e.currentTarget, {
				action: this.config.tap_action,
				automatic: () => this.openRoom(t, n),
				openPopup: (e) => e ? this.popup({ entityId: e }) : this.listDevices(t, n)
			});
		}
		openRoom(e, t) {
			let { answer: n } = this;
			(typeof n == "object" ? n.hasRoomPage(t.id) : this.ownDashboard !== void 0) ? Sn(this, wn(t.id)) : this.listDevices(e, t);
		}
		listDevices(e, t) {
			let n = eo(t).map(({ title: t, entities: n }) => ({
				title: x(e, t),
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
			let { buttons: r, wide: i } = this.config, a = (r ?? []).map((e) => typeof e == "string" ? { entity: e } : e), o = a.length > 0, s = o ? a : hy(e, t, i === !0), c = n && D(this.dashboard) !== "sky" ? "light" : O(e);
			return h`<div class="icons ${o ? "own" : ""}">
      ${s.map((n) => this.icon(e, n, t, c))}
    </div>`;
		}
		icon(e, { entity: t, icon: n, tap_action: r }, i, a) {
			let o = e.states[t], s = D(this.dashboard), c = () => this.popup({ entityId: t });
			return h`<button
      class="device ${os(t) && R(o) ? "active" : ""} ${o ? "" : "missing"}"
      style=${rh(eh(o, s, a, i), s, a)}
      aria-label="${H(o, t)}: ${z(e, o)}"
      @click=${(n) => {
				o && uv(n.currentTarget, {
					entityId: t,
					action: r,
					automatic: () => lv(e, t, c),
					openPopup: (e = t) => this.popup({ entityId: e })
				});
			}}
      @contextmenu=${(e) => {
				e.preventDefault(), o && c();
			}}
    >
      <ha-icon .icon=${o ? n || So(o).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
		}
	};
})), 
// src/cards/editor/descriptions.ts
vy = /* @__PURE__ */ t({ DESCRIPTIONS: () => f2 }), yy, by, xy, Sy, Cy, wy, Ty, Ey, e2, t2, n2, r2, i2, a2, o2, s2, c2, l2, u2, d2, f2, p2 = e((() => {
	J(), Ea(), hr(), N(), q(), F(), C(), k(), Q(), cv(), _y(), Sm(), yy = [
		"more-info",
		"navigate",
		"url",
		"perform-action",
		"assist",
		"none"
	], by = ["toggle", ...yy], xy = {
		weather: "weather",
		problems: "chip_problems",
		lights: "lights",
		openings: "chip_openings",
		device: "chip_device",
		batteries: "chip_batteries",
		temperature: "chip_temperature",
		humidity: "chip_humidity",
		presence: "chip_presence",
		all_good: "all_good"
	}, Sy = (e, t, n) => ({
		name: e,
		label: t,
		helper: n,
		selector: { boolean: {} }
	}), Cy = (e) => e.rooms.map(({ id: e, name: t }) => ({
		value: e,
		label: t
	})), wy = (e, t, n, r, i) => {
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
	}, Ty = (e, t) => ({ object: {
		multiple: !0,
		label_field: "entity",
		fields: {
			entity: {
				label: x(e, "entity"),
				selector: { entity: {} },
				required: !0
			},
			...Object.fromEntries(Object.entries(t).map(([t, { label: n, helper: r, selector: i }]) => [t, {
				label: x(e, n),
				description: r && x(e, r),
				selector: i
			}]))
		}
	} }), Ey = (e, t) => {
		let n = e[t];
		if (!Array.isArray(n)) return e;
		let r = n.map((e) => typeof e == "string" ? { entity: e } : e);
		return {
			...e,
			[t]: r
		};
	}, e2 = (e, t) => {
		let n = ha(e.color ?? t);
		return {
			...e,
			color: typeof n == "string" ? E(n) : void 0
		};
	}, t2 = (e) => "color" in e ? {
		...e,
		color: ha(e.color)
	} : e, n2 = (e) => e.color ? [{
		label: "automatic_color",
		icon: "mdi:palette-outline",
		change: { color: void 0 }
	}] : [], r2 = (e, t, n, r) => {
		let [i, a] = [`${r}_entity`, `${r}_attribute`];
		if (!(i in t)) return t;
		let o = e.states[String(t[i])]?.attributes ?? {};
		return String(n[a]) in o ? t : {
			...t,
			[a]: void 0
		};
	}, i2 = {
		fields: (e, t, n) => [
			{
				name: "room",
				label: "room",
				helper: "room_note",
				selector: { select: {
					mode: "dropdown",
					options: Cy(n)
				} },
				required: !0
			},
			Sy("wide", "wide"),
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
			...wy(t, "subtitle_entity", "subtitle_attribute", "subtitle_entity", "subtitle_entity_note"),
			Sy("hide_subtitle", "hide_subtitle"),
			...wy(t, "value_entity", "value_attribute", "value_entity", "value_note"),
			Sy("hide_value", "hide_value"),
			{
				name: "buttons",
				label: "buttons",
				selector: Ty(e, {
					icon: {
						label: "icon",
						helper: "as_device",
						selector: { icon: {} }
					},
					tap_action: {
						label: "tap",
						helper: "tap_button_note",
						selector: { ui_action: { actions: by } }
					}
				})
			},
			Sy("hide_buttons", "hide_buttons"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_room_note",
				selector: { ui_action: { actions: yy } }
			}
		],
		toForm: (e, t, n) => e2(Ey(t, "buttons"), n.rooms.find(({ id: e }) => e === t.room)?.color),
		fromForm: (e, t, n) => {
			let r = r2(e, t2(t), n, "value");
			return r2(e, r, n, "subtitle");
		},
		actions: (e, t, n) => [...function(e, t, n) {
			if (Array.isArray(t.buttons) && t.buttons.length > 0) return [{
				label: "buttons_automatic",
				icon: "mdi:restore",
				change: { buttons: void 0 }
			}];
			let r = n.rooms.find(({ id: e }) => e === t.room), i = r ? hy(e, r, t.wide === !0) : [];
			return i.length === 0 ? [] : [{
				label: "buttons_take_over",
				icon: "mdi:playlist-edit",
				change: { buttons: i }
			}];
		}(e, t, n), ...n2(t)]
	}, a2 = {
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
			Sy("full_name", "full_name", "full_name_note"),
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
			Sy("hide_control", "hide_control", "hide_control_note"),
			{
				name: "tap_action",
				label: "tap",
				helper: "tap_device_note",
				selector: { ui_action: {
					actions: by,
					default_action: "more-info"
				} }
			}
		],
		toForm: (e, t, n, r) => {
			let i = String(t.entity), a = r === "focus" ? "lamplight" : r, o = eh(e.states[i], a, O(e), co(e, n, i));
			return e2(t, o);
		},
		fromForm: (e, t) => t2(t),
		actions: (e, t) => n2(t)
	}, o2 = (e) => typeof e == "object" && !!e && Object.keys(e).join() === "entity", s2 = {
		fields: (e) => [{
			name: "entities",
			label: "devices",
			selector: Ty(e, {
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
		}, Sy("full_name", "full_name", "full_name_note")],
		toForm: (e, t) => Ey(t, "entities"),
		fromForm: (e, t) => {
			if (!("entities" in t)) return t;
			let n = Array.isArray(t.entities) ? xm(t.entities) : [];
			return {
				...t,
				entities: n.map((e) => o2(e) ? e.entity : e)
			};
		}
	}, c2 = ({ exclude: e }) => Array.isArray(e) ? e.filter(da) : [], l2 = {
		fields: (e, t, n, r) => [{
			name: "areas",
			label: "rooms",
			helper: "areas_note",
			selector: { select: {
				mode: "dropdown",
				multiple: !0,
				options: function(e, t, n) {
					let r = /* @__PURE__ */ new Set([...t.rooms.map(({ id: e }) => e), ...sf(Y(e, n)).map(lf)]);
					return to(e, n).filter(({ area_id: e }) => r.has(e)).map((e) => ({
						value: e.area_id,
						label: vo(n, e)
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
			exclude: c2(t).map(j)
		}),
		fromForm: (e, t, n) => {
			if (!Array.isArray(t.exclude)) return t;
			let r = new Map(c2(n).map((e) => [j(e), e]));
			return {
				...t,
				exclude: t.exclude.map((e) => r.get(e) ?? e)
			};
		}
	}, u2 = { fields: (e, t, n) => {
		let r = !!t.room, i = (r ? ev : E0).map((t) => ({
			value: t,
			label: x(e, xy[t])
		}));
		return [
			{
				name: "room",
				label: "room",
				helper: "header_room_note",
				selector: { select: {
					mode: "dropdown",
					options: Cy(n)
				} }
			},
			{
				name: "title",
				label: "title",
				helper: r ? "as_room" : "greeting_note",
				selector: { text: {} }
			},
			...r ? [] : [Sy("hide_date", "hide_date")],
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
	} }, d2 = { fields: () => [{
		name: "heading",
		label: "heading",
		selector: { text: {} },
		required: !0
	}, {
		name: "icon",
		label: "icon",
		selector: { icon: {} }
	}] }, f2 = {
		room: i2,
		entity: a2,
		devices: s2,
		active: l2,
		header: u2,
		heading: d2
	};
}));
function m2(e, t) {
	let n = _2.get(t);
	if (n?.hass === e) return n.home;
	let r = (
	// src/cards/base-card.ts
	function(e) {
		return Object.keys(e.entities).filter((e) => e.startsWith("light.")).map((t) => e.states[t]?.attributes.entity_id).join("|");
	})(e), i = Object.keys(e.states).length;
	if (n && n.entities === e.entities && n.devices === e.devices && n.areas === e.areas && n.stateCount === i && n.groups === r) return n.hass = e, n.home;
	let a = oo(e, t), { entities: o, devices: s, areas: c } = e;
	return _2.set(t, {
		hass: e,
		groups: r,
		entities: o,
		devices: s,
		areas: c,
		stateCount: i,
		home: a
	}), a;
}
async function h2(e) {
	let [{ cardEditor: t }, { DESCRIPTIONS: n }] = await Promise.all([Promise.resolve().then(() => (Em(), Cm)), Promise.resolve().then(() => (p2(), vy))]);
	return t(n[e]);
}
var g2, _2, Y, X, v2, y2, Z, Q = e((() => {
	v(), q(), F(), T(), fp(), tm(), k(), im(), g2 = { type: "custom:full-house" }, _2 = /* @__PURE__ */ new WeakMap(), Y = (e, t) => ef(e, t, m2(e, t)), X = l`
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
`, v2 = 100, Z = class extends _ {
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
			this.styles = X;
		}
		connectedCallback() {
			super.connectedCallback(), this.urlPath = np(), this.page = window.location.pathname;
			let e = y2?.page === this.page && performance.now() - y2.at < v2;
			this.toggleAttribute("redrawn", e), this.stopListening = gp(this.onAnswer), this.onAnswer(), this.hass && this.config && this.isLookKnown && ci(this.hass, this.dashboard);
		}
		disconnectedCallback() {
			super.disconnectedCallback(), this.stopListening?.(), y2 = {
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
			return e === g2 ? void 0 : e;
		}
		get isAutomatic() {
			return this.ownDashboard !== void 0 && dp(this.ownDashboard);
		}
		get answer() {
			return this.hass ? Sp(this.hass, this.urlPath) : "pending";
		}
		get dashboard() {
			let { ownDashboard: e } = this;
			return e && this.isAutomatic ? e : yp(e, this.answer) ?? g2;
		}
		get isLookKnown() {
			return this.isAutomatic || this.answer !== "pending";
		}
		home(e) {
			return m2(e, this.dashboard);
		}
		discovery(e) {
			return Y(e, this.dashboard);
		}
		roomOf(e, t) {
			return co(e, this.home(e), t);
		}
		hasPage(e) {
			if (this.isAutomatic) return !0;
			let { answer: t } = this;
			return typeof t != "object" || t.hasPage(e);
		}
		pageButton(e, t, n) {
			return this.hasPage(e) ? h`<button
      class="cover"
      aria-label=${n ?? g}
      @click=${() => Sn(this, e)}
    >
      ${t}
    </button>` : h`<div>${t}</div>`;
		}
		popup(e) {
			this.hass && function(e, t, n) {
				rm?.isConnected || (rm = document.createElement("fh-popup"), nm().appendChild(rm)), rm.hass = e, rm.open(t, n);
			}(this.hass, this.dashboard, e);
		}
		shouldUpdate(e) {
			if (!this.hass || !this.config) return !1;
			if (this.isAnswerNew || e.size !== 1 || !e.has("hass")) return !0;
			let t = e.get("hass"), n = this.hass;
			return !t || t.entities !== n.entities || t.devices !== n.devices || t.areas !== n.areas || t.locale !== n.locale || t.language !== n.language || t.themes !== n.themes || t.formatEntityState !== n.formatEntityState || this.drawn !== this.home(n) || this.watched(n).some((e) => t.states[e] !== n.states[e]);
		}
		willUpdate(e) {
			super.willUpdate(e), this.isAnswerNew = !1, this.preview && this.ownDashboard && function(e) {
				up.delete(e);
			}(this.ownDashboard), this.look = D(this.dashboard), this.hass && (this.isLookKnown && ci(this.hass, this.dashboard), this.drawn = this.home(this.hass));
		}
		requestUpdate(e, t) {
			super.requestUpdate(e, t), e === "hass" && this.hass && (function(e) {
				rm?.isConnected && rm.hass !== e && (rm.hass = e);
			}(this.hass), this.isConnected && this.config && this.isLookKnown && ci(this.hass, this.dashboard));
		}
	};
}));
v(), N();
var b2 = l`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--tile-min, max(140px, calc(50% - var(--fh-gap)))), 1fr)
    );
  }
`, x2 = (e, t, n, r = !1) => y(n, j, (n) => {
	let { entity: i, name: a, icon: o } = typeof n == "string" ? { entity: n } : n;
	return h`<fh-entity-card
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
}), S2 = (...e) => h`<div class="devices">${x2(...e)}</div>`;
v(), Ea(), N(), q(), pf(), C(), V(), tp(), Q(), w0();
var r = class extends Z {
	static {
		this.styles = [
			X,
			b2,
			S0,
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
		super(), new ff(this);
	}
	static getStubConfig() {
		return {};
	}
	static getConfigElement() {
		return h2("active");
	}
	setConfig(e) {
		pa(e, {
			areas: "areas",
			exclude: "entities"
		}), super.setConfig(e);
	}
	isChosen(e) {
		let { areas: t } = this.config ?? {};
		return !t?.length || e !== void 0 && t.includes(e);
	}
	excluded() {
		return M(this.config?.exclude ?? []);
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
		return sf(this.discovery(e)).filter((e) => this.isChosen(lf(e)) && !e.entities.some((e) => t.has(e)));
	}
	watched(e) {
		return [...this.machines(e).flatMap(({ entities: e }) => e), ...this.devices(e)];
	}
	render() {
		let { hass: e } = this;
		if (!e) return g;
		let { areas: t } = this.config ?? {};
		if (t?.length && !t.some((t) => e.areas[t])) return C0(e, "room_unknown");
		let n = this.machines(e), r = /* @__PURE__ */ new Date(), i = [...n.filter((t) => Ef(e, t)), ...n.filter((t) => gf(e, t, r))], a = new Set(i.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), o = this.devices(e).filter((t) => R(e.states[t]) && !I(e.states[t]) && !a.has(t));
		return i.length + o.length === 0 ? h`<div class="surface empty">${x(e, "nothing_active")}</div>` : h`<div class="devices">
      ${y(i.map(({ program: e }) => e.state), (e) => e, (t) => h`<fh-appliance-card
            .hass=${e}
            .config=${{
			type: "",
			entity: t,
			dashboard: this.ownDashboard
		}}
          ></fh-appliance-card>`)}
      ${x2(e, this.ownDashboard, o, !0)}
    </div>`;
	}
};
// src/components/progress.ts
v();
var w2 = l`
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
function T2(e, t) {
	return t === void 0 ? h`<div class="progress unknown"></div>` : h`<div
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
v(), J(), Ea(), q(), pf(), k(), tp(), Q();
var E2 = class extends Z {
	static {
		this.styles = [
			X,
			w2,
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
		super(), new ff(this);
	}
	setConfig(e) {
		fa(e, "entity"), pa(e, { entity: "entity" }), super.setConfig(e);
	}
	machine(e) {
		return this.config && cf(this.discovery(e), this.config.entity);
	}
	watched(e) {
		return this.machine(e)?.entities ?? [];
	}
	render() {
		let { hass: e } = this, t = e && this.machine(e);
		if (!t) return g;
		let n = /* @__PURE__ */ new Date(), r = mf(e, t, n), { entity: i, name: a, figure: o, detail: s, progress: c, state: l } = r, [u, d] = [D(this.dashboard), O(e)], f = dh(r, e.states[i], u, d, this.roomOf(e, i)), p = ep(e, t, n);
		return h`<div class=${`surface ${l === "unreachable" ? "missing" : ""} ${p ? "on" : ""}`} style=${rh(f, u, d)}>
      <span class="icon"><ha-icon .icon=${r.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: i })}>
        <span class="name">${a}</span>
        <span class="figure">${o}</span>
        <span class="label">${s}</span>
      </button>
      ${t.program?.progress ? T2(a, c) : g}
    </div>`;
	}
};
Em(), v(), Ea(), N(), Q(), w0(), ly();
var e4 = 4, t4 = class extends Z {
	static {
		this.styles = [
			X,
			b2,
			S0
		];
	}
	static getStubConfig(e) {
		let [t] = ay(e);
		return { entities: ((t ? [
			t.lights,
			t.devices,
			...eo(t).map((e) => e.entities)
		] : []).find((e) => e.length > 0) ?? [oy(e)].filter((e) => e !== void 0)).slice(0, e4) };
	}
	static getConfigElement() {
		return h2("devices");
	}
	setConfig(e) {
		fa(e, "entities"), pa(e, {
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
		return this.config?.entities.map(j) ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? g : t.entities.length === 0 ? C0(e, "devices_missing") : S2(e, this.ownDashboard, t.entities, t.full_name);
	}
}, 
// src/core/pending.ts
n4 = 5e3, r4 = class {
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
		this.chosen.set(e, t), clearTimeout(this.timer), this.timer = setTimeout(() => this.forget(), n4), this.host.requestUpdate();
	}
	forget() {
		clearTimeout(this.timer), this.chosen.size !== 0 && (this.chosen.clear(), this.host.requestUpdate());
	}
};
v(), dd(), V();
var i4 = class extends _ {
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
		super(), this.pending = new r4(this), this.checked = !1, this.label = "";
	}
	get isOn() {
		return this.pending.value("on", Number(this.checked)) === 1;
	}
	willUpdate(e) {
		(e.has("checked") || e.has("device")) && this.pending.forget();
	}
	render() {
		return h`<button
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
function a4(e, t, n) {
	if (!t || !function(e) {
		let t = e.entity_id.split(".")[0] ?? "";
		if (!(t in ld) || e.state === "unavailable") return !1;
		let n = ld[t];
		return !n || U(e, ud(e) ? n.TURN_OFF : n.TURN_ON);
	}(t)) return g;
	let { entity_id: r } = t;
	return h`<fh-switch
    .checked=${ud(t)}
    .label=${n}
    .device=${r}
    @fh-toggle=${(t) => void e.callService(B(r), t.detail.on ? "turn_on" : "turn_off", { entity_id: r })}
  ></fh-switch>`;
}
v(), J(), fv(), Ea(), dd(), C(), V(), k(), Q(), ly();
var o4 = class extends Z {
	constructor(...e) {
		super(...e), this.pending = new r4(this);
	}
	static {
		this.styles = [X, l`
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
		let t = ay(e), [n = oy(e) ?? ""] = [...t.flatMap((e) => [...e.lights, ...e.devices]), ...t.flatMap(eo).flatMap((e) => e.entities)];
		return { entity: n };
	}
	static getConfigElement() {
		return h2("entity");
	}
	setConfig(e) {
		fa(e, "entity"), pa(e, {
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
		if (!e || !t) return g;
		let n = e.states[t.entity], r = H(n, t.entity), i = this.roomOf(e, t.entity), a = t.name || tc(r, t.full_name ? void 0 : i?.name), [o, s] = [D(this.dashboard), O(e)], c = rh(ha(t.color) ?? eh(n, o, s, i), o, s), l = I(n), u = `surface ${l ? "missing" : ""} ${R(n) ? "on" : ""}`, d = l || !n || t.hide_control ? g : this.control(e, n, a);
		return h`<div class=${u} style=${c}>
      <span class="icon"><ha-icon .icon=${t.icon || So(n).icon}></ha-icon></span>
      <button class="text cover" @click=${(e) => this.tap(e)}>
        <span class="name">${a}</span>
        <span class="label">${z(e, n)}</span>
      </button>
      ${this.isSocket(e, t.entity) ? g : a4(e, n, a)}
      ${d === g ? g : h`<div class="control">${d}</div>`}
    </div>`;
	}
	isSocket(e, t) {
		return B(t) === "switch" && this.discovery(e).sockets.has(t);
	}
	tap(e) {
		let { entity: t, tap_action: n } = this.config, r = (e = t) => this.popup({ entityId: e });
		uv(e.currentTarget, {
			entityId: t,
			action: n,
			automatic: r,
			openPopup: r
		});
	}
	control(e, t, n) {
		switch (B(t.entity_id)) {
			case "light": return wo(t) ? h`<fh-slider
          .value=${Co(t) ?? 0}
          .min=${1}
          .disabled=${t.state !== "on"}
          label="${n}: ${x(e, "brightness")}"
          unit=" %"
          @fh-change=${(e) => this.call("light", "turn_on", { brightness_pct: e.detail.value })}
        ></fh-slider>` : g;
			case "cover": {
				let e = t.attributes.current_position;
				return typeof e != "number" || !U(t, od.POSITION) ? g : h`<fh-slider
          .value=${e}
          label=${n}
          unit=" %"
          @fh-change=${(e) => this.call("cover", "set_cover_position", { position: e.detail.value })}
        ></fh-slider>`;
			}
			case "climate": return this.climateButtons(e, t, n);
			case "media_player": return this.player(e, t, n);
			default: return g;
		}
	}
	player(e, t, n) {
		let r = !["playing", "paused"].includes(t.state), i = t.state === "playing", a = i ? G.PAUSE : G.PLAY, o = U(t, r ? G.PAUSE | G.PLAY : a), s = t.attributes.volume_level, c = typeof s == "number" ? s : r ? 0 : void 0, l = U(t, G.VOLUME) && c !== void 0;
		return h`${o ? h`<button
            class="step"
            ?disabled=${r}
            aria-label="${n}: ${x(e, i ? "pause" : "play")}"
            @click=${() => this.call("media_player", i ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${i ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>` : g}
    ${l ? h`<fh-slider
            .value=${Math.round(c * 100)}
            .disabled=${r}
            label="${n}: ${x(e, "volume")}"
            unit=" %"
            @fh-change=${(e) => this.call("media_player", "volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>` : g}`;
	}
	climateButtons(e, t, n) {
		let r = t.attributes.temperature, i = typeof r == "number" ? r : void 0;
		if (i === void 0 && !U(t, W.TARGET | W.RANGE)) return g;
		let a = i === void 0 || t.state === "off", o = (e) => () => {
			if (i === void 0) return;
			let n = ad(t, this.pending.value("temperature", i), e);
			this.pending.choose("temperature", n), this.call("climate", "set_temperature", { temperature: n });
		};
		return h`<button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${x(e, "decrease")}"
        @click=${o(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${a} @click=${() => this.popup({ entityId: t.entity_id })}>
        ${a ? "–" : To(e, this.pending.value("temperature", i))}
      </button>
      <button
        class="step"
        ?disabled=${a}
        aria-label="${n}: ${x(e, "increase")}"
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
N(), t0();
function s4(e, t, n, r) {
	let i = e.topics?.[t] ?? [];
	if (i.some((e) => j(e) === n) === r) return e;
	let a = r ? [...i, n] : i.filter((e) => j(e) !== n), o = {
		...e.topics,
		[t]: a
	};
	return a.length === 0 && delete o[t], g1(e, { topics: o });
}
var c4 = (e, t) => s4(s4(e, "show", t, !1), "leave_out", t, !0), l4 = (e, t) => s4(e, "leave_out", t, !1), u4 = (e, t, n) => s4(e, "switchable", t, n);
rd(), E_();
var d4 = /* @__PURE__ */ new WeakMap();
function f4(e) {
	let t = d4.get(e);
	if (t) return t;
	let n = {
		rated: new Map(e.rated.flatMap((e) => e.entities.map((t) => [t, e]))),
		doubts: new Set(e.doubts.map(({ entity: e }) => e)),
		leftWhole: new Set(e.rated.filter((e) => p4(e) && e.reasons.includes("left_out")).map(({ thing: e }) => e.id))
	};
	return d4.set(e, n), n;
}
var p4 = ({ ability: e, program: t }) => e === "cleans" || t !== void 0, m4 = ({ layout: e }, t) => t === "today" ? e.today && "today" : e.tiles.find((e) => e[t].length > 0)?.topic, h4 = ({ layout: e }, { ability: t }) => uu(t) === "today" && !e.today, g4 = (e) => e === "today" ? "today" : w_[e].name;
N(), rd(), C();
function _4(e, t, n, { type: r, question: i, thing: a, ids: o, leads: s }) {
	let c = s[0];
	if (r === "socket") return n.sockets.has(c) ? { is: "no_switch" } : { is: n.switchable.includes(c) ? "switch" : "settled" };
	let { rated: l, doubts: u, leftWhole: d } = f4(n), f = l.get(c), p = f ? f.ability === "wears" : i === "left_or_used";
	return e.states[c] === void 0 ? { is: "settled" } : n.people.includes(c) ? n.layout.people.includes(c) ? { is: "shown" } : { is: o.some((e) => M(t.topics?.leave_out).has(e)) && m4(n, "security") ? "left_out" : "settled" } : p && d.has(a?.id ?? "") ? { is: "taken" } : f ? f.isShown && !h4(n, f) ? {
		is: "shown",
		...i === "left_or_used" && { isUsed: f.parts?.find(({ sensor: e }) => e === c)?.isUsed === !0 }
	} : { is: "left_out" } : { is: u.has(c) ? "unsure" : "settled" };
}
var v4 = (e, t) => (n) => e.reduce(t, n);
function y4(e, { is: t, isUsed: n }) {
	let { type: r, question: i, ids: a, leads: o, leave: s } = e, c = t === "taken" || t === "settled", l = (e) => (t) => o.reduce((t, n) => function(e, t, n) {
		let r = s4(l4(e, t), "show", t, !0);
		return n ? s4(r, "used", t, n === "used") : r;
	}(t, n, e), v4(a, l4)(t)), u = v4(s, c4);
	if (r === "socket") {
		let e = t === "switch", n = ["add_switch", "remove_switch"], [r, i] = e ? n.reverse() : n;
		return [{
			label: r,
			other: i,
			isDisabled: c,
			change: (t) => u4(t, a[0], !e)
		}];
	}
	if (r === "device") return t === "shown" ? [{
		label: "leave_out",
		other: "show",
		change: u
	}] : [{
		label: "show",
		other: "leave_out",
		isDisabled: c,
		change: l()
	}];
	let d = t === "shown";
	return [...i === "left_or_used" ? [{
		label: "level_left",
		isPressed: d && !n,
		change: l("left")
	}, {
		label: "level_used",
		isPressed: d && n === !0,
		change: l("used")
	}] : [{
		label: "show",
		isPressed: d,
		change: l()
	}], {
		label: "leave_out",
		isPressed: t === "left_out",
		change: u
	}].map((e) => ({
		...e,
		...c && { isDisabled: c }
	}));
}
function b4(e, t, n, { is: r, isUsed: i }, a) {
	switch (r) {
		case "shown": return a.is === "shown" ? x(e, i ? "found_read_used" : "found_read_left") : x4(e, t, n);
		case "left_out": return x(e, "found_now_left_out");
		case "taken": return x(e, "found_with_device");
		case "switch": return x(e, "found_has_switch");
		case "no_switch": return x(e, "found_no_switch");
		case "unsure": return x(e, "found_unsure");
		case "settled": return x(e, "found_settled");
	}
}
function x4(e, t, { leads: [n = ""] }) {
	let r = m4(t, uu(f4(t).rated.get(n)?.ability ?? "person"));
	return r ? `${x(e, "found_now_in")}: ${x(e, g4(r))}` : x(e, "found_now_in_room");
}
q(), E_();
var S4 = Object.keys(w_);
function C4(e, { topicTiles: t, hasToday: n }) {
	let { layout: r } = e, i = S4.filter((e) => t.has(e)).flatMap((t) => tf(e, t) ?? []), a = i.some(({ security: e }) => e.length > 0);
	return {
		...e,
		layout: {
			...r,
			tiles: i,
			people: a ? r.people : [],
			today: n ? r.today : void 0,
			isTodayGone: !n
		}
	};
}
Ed(), C();
var w4 = {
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
}, T4 = {
	left_out: "found_by_user",
	too_many: "found_too_many",
	only_counts: "found_only_counts",
	device_schedule: "found_schedule",
	mirror: "found_mirror",
	service: "found_service",
	default_list: "found_default_list",
	today_gone: "found_today_gone"
}, E4 = {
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
}, e3 = Object.fromEntries(Object.entries(w4).map(([e, { things: t }]) => [e, t])), t3 = "found_parts", n3 = "mdi:power-socket-eu", r3 = (e = "") => e.startsWith("lawn_mower."), i3 = (e, t) => r3(t) ? "mdi:robot-mower-outline" : w4[e].icon, a3 = (e, { ability: t, entities: n }) => x(e, r3(n[0]) ? "found_mows" : w4[t].text), o3 = (e, t) => x(e, T4[t]).replaceAll("{count}", "20");
N(), q(), rd(), Ed(), C(), hg();
var s3 = (e) => [...new Set(e)], c3 = (e) => e.filter(Boolean).join(" · ");
function l3({ index: e }, t) {
	let { parts: n, thing: r } = t;
	if (!n || e.leftWhole.has(r.id)) return [t];
	let i = n.filter(({ isAnswered: e }) => !e), a = (e) => ({
		...t,
		parts: e,
		entities: e.map(({ sensor: e }) => e)
	});
	return [...n.filter(({ isAnswered: e }) => e).map((e) => a([e])), ...i.length > 0 ? [a(i)] : []];
}
var u3 = ({ ability: e }) => d3({ ability: e }) || e === "wears", d3 = ({ ability: e }) => e === "program" || e === "cleans", f3 = ({ parts: e, reasons: t }) => t.includes("left_out") && (e ?? []).some(({ isAnswered: e }) => !e);
function p3({ index: e, discovery: t }, { ability: n, parts: r, program: i, thing: a }) {
	if (n === "program") return i || t.rated.some((e) => e.thing === a && f3(e)) ? void 0 : "is_program";
	if (!(n !== "wears" || e.leftWhole.has(a.id))) return !r || r[0]?.isAnswered ? "left_or_used" : void 0;
}
var m3 = ({ hass: e, config: t }, n, r) => {
	let i = n.facts.find((e) => e.id === r);
	return og(e, t, i?.areaId ?? n.areaId);
}, h3 = (e, t, n) => ({
	type: "question",
	question: n,
	thing: e,
	ids: [t],
	leads: [t],
	leave: [t]
});
function g3(e, t, n) {
	let { hass: r } = e, { thing: i, ability: a, isShown: o, parts: s } = t, c = t.entities[0], l = s?.[0]?.isUsed ? "found_read_used" : "found_read_left", u = x(r, o ? "found_part" : "found_by_user");
	return {
		key: `asked ${c}`,
		group: o ? "shown" : "left_out",
		topic: uu(a),
		name: H(r.states[c], c),
		text: o ? c3([
			u,
			x(r, l),
			m3(e, i, c)
		]) : u,
		icon: i3(a),
		kind: `${n} ${o}`,
		things: n === "left_or_used" ? t3 : e3[a],
		shared: u,
		subject: h3(i, c, n)
	};
}
var _3 = ({ layout: e }, { ability: t }) => e.isTodayGone === !0 && uu(t) === "today";
function v3({ discovery: e }, t) {
	return _3(e, t) ? "today_gone" : t.isShown ? h4(e, t) ? "default_list" : void 0 : [
		"left_out",
		"too_many",
		"only_counts",
		"device_schedule",
		"mirror",
		"service"
	].find((e) => t.reasons.includes(e));
}
function y3({ ability: e, asked: t, entities: n, parts: r, points: i, program: a }) {
	if (t) return a ? [a.state] : n;
	let o = (r ?? []).filter(({ isAnswered: e }) => e);
	return o.length > 0 ? o.map(({ sensor: e }) => e) : e !== "danger" && i < 2 ? n.slice(0, 1) : [];
}
var b3 = ({ rated: e }, { asked: t, program: n, thing: r }) => t && n ? e.filter((e) => e.thing === r && e.isShown && e.ability === "wears") : [], x3 = 4;
function S3(e, t) {
	let n = a3(e, t);
	if (!t.parts) return n;
	let r = t.parts.map(({ sensor: t }) => rc(e, t)), i = r.length - x3, a = i > 0 ? ` ${x(e, "and_more").replace("{count}", String(i))}` : "";
	return `${n}: ${r.slice(0, x3).join(", ")}${a}`;
}
function C3({ hass: e, config: t, discovery: n, chosen: r }) {
	let { people: i, layout: a } = n, o = M(t.topics?.leave_out);
	return i.map((t) => {
		let i = a.people.includes(t), s = m4(n, "security") !== void 0 && (i || o.has(t)), c = s ? i ? r.has(t) && "found_chosen" : "found_by_user" : "found_with_security", l = c3([x(e, "found_person"), !i && c && x(e, c)]);
		return {
			key: `person ${t}`,
			group: i ? "shown" : "left_out",
			topic: "security",
			name: H(e.states[t], t),
			text: c3([x(e, "found_person"), c && x(e, c)]),
			icon: i3("person"),
			kind: `person ${i}`,
			things: e3.person,
			shared: l,
			subject: s ? {
				type: "device",
				ids: [t],
				leads: [t],
				leave: [t]
			} : void 0
		};
	});
}
function w3({ hass: e, discovery: t, index: n }) {
	return t.doubts.filter(({ thing: e, question: t }) => t !== "left_or_used" || !n.leftWhole.has(e.id)).map(({ thing: t, entity: n, question: r }) => {
		let i = af[r], a = x(e, E4[r].text);
		return {
			key: `asked ${n}`,
			group: "unsure",
			topic: uu(i),
			name: H(e.states[n], n),
			text: a,
			icon: i3(i),
			kind: r,
			things: E4[r].things,
			shared: a,
			subject: h3(t, n, r)
		};
	});
}
function T3({ hass: e, config: t, discovery: n }, r) {
	let i = !n.sockets.has(r), a = x(e, i ? "found_has_switch" : "found_no_switch"), o = e.entities[r], s = o?.area_id ?? e.devices[o?.device_id ?? ""]?.area_id ?? void 0;
	return {
		key: `socket ${r}`,
		group: "sockets",
		name: H(e.states[r], r),
		text: c3([a, og(e, t, s)]),
		icon: n3,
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
var E3 = ({ rated: e, doubts: t }, n) => e.some(({ ability: e }) => uu(e) === n) || t.some(({ question: e }) => uu(af[e]) === n);
function e6({ hass: e, config: t, discovery: n, index: r, chosen: i }) {
	let a = M(t.hide), o = x(e, "found_no_topic");
	return [...i].filter((t) => e.states[t] && !a.has(t) && !r.rated.has(t) && !r.doubts.has(t) && !n.people.includes(t)).map((t) => ({
		key: `none ${t}`,
		group: "left_out",
		name: H(e.states[t], t),
		text: o,
		icon: "mdi:help-circle-outline",
		kind: "none",
		things: "entities",
		shared: o
	}));
}
var t6 = ({ layout: e }, t) => e.tiles.length === 0 && t.some(({ group: e, topic: t }) => e === "shown" && (t === "household" || t === "security"));
function n6(e, { rest: t }, n = e.localize) {
	if (t.length === 0) return;
	let r = (t, n) => x(e, t).replace("{count}", String(n)), i = t.filter(({ platform: e }) => e !== ""), a = (e) => e.reduce((e, { count: t }) => e + t, 0), o = a(t) - a(i), s = i.length > 0 ? a(i) : o, c = [`${s} ${x(e, s === 1 ? "further_value" : "further_values")}`];
	return i.length > 0 && c.push(r(i.length === 1 ? "of_integration" : "of_integrations", i.length)), i.length > 0 && o > 0 && c.push(r("and_without_integration", o)), {
		title: c.join(" "),
		sources: t.map(({ platform: t, count: r }) => ({
			name: t ? n?.(`component.${t}.title`) || t : x(e, "without_integration"),
			count: r
		}))
	};
}
// src/popup/controls/ask-controller.ts
C(), v();
var r6 = 5e3, i6 = l`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`, a6 = l`
  ${i6}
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
`, o6 = class {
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
		return h`<button
        class="asks ${s ? "ask" : ""}"
        data-other=${s ? e : n ?? ""}
        aria-label=${i ? c(s ? n : e) : g}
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
		clearTimeout(this.timer), this.asking = e, this.timer = setTimeout(() => this.stop(), r6), this.host.requestUpdate();
	}
};
m1(), fp(), tm(), s0();
var s6 = class {
	constructor() {
		this.path = window.location.pathname, this.opened = /* @__PURE__ */ new Set(), this.made = [], this.errors = /* @__PURE__ */ new Map(), this.isFile = !1, this.isBlock = !1, this.urlPath = np(), this.listeners = /* @__PURE__ */ new Set();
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
		return this.isBlock ? r0({ [sp]: t }) : r0({ topics: t.topics ?? {} }, "  ");
	}
	async choose(e, t, n) {
		let r = {
			key: t,
			change: n,
			isSaved: !1
		};
		if (this.made = [...this.made, r], this.errors.delete(t), this.changed(), this.isFile) this.replaceEarlier(r);
		else {
			try {
				await l1(e, this.urlPath, n), r.isSaved = !0;
				let t = Sp(e, this.urlPath);
				typeof t == "object" && t.source !== "strategy" && (this.settled = void 0), this.replaceEarlier(r);
			} catch (e) {
				if (e instanceof d1 && e.reason === "yaml") this.isFile = !0, this.isBlock = e.block !== void 0;
				else {
					let i = !this.made.some((e) => this.isAfter(e, r));
					this.drop(r);
					let a = e instanceof Error ? e.message : String(e);
					i && this.errors.set(t, {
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
		return e.key === t.key && this.made.indexOf(e) > this.made.indexOf(t);
	}
	drop(e) {
		this.made = this.made.filter((t) => t !== e);
	}
	changed() {
		this.corrected = void 0;
		for (let e of this.listeners) e();
	}
}, c6, l6 = () => c6?.path === window.location.pathname;
v(), Ea(), C(), Q();
var u6 = l`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`, d6 = (e, t = !1) => t ? h`<h3>${e}</h3>` : h`<h2>${e}</h2>`, f6 = class extends Z {
	static {
		this.styles = [
			X,
			u6,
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
		return { heading: x(e, "heading") };
	}
	static getConfigElement() {
		return h2("heading");
	}
	setConfig(e) {
		fa(e, "heading"), pa(e, {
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
		let { heading: e, icon: t } = this.config ?? {}, n = t ? h`<ha-icon aria-hidden="true" .icon=${t}></ha-icon>` : g;
		return h`<h2>${n}${e}</h2>`;
	}
};
v(), C();
var p6 = l`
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
`, m6 = (e, t, n) => h`<ul class="surface" role="list" lang=${b(e)}>
    ${y(t, ({ entity: e }) => e, ({ entity: e, name: t, text: r, pieces: i, icon: a, level: o, isWarning: s, isOpen: c }) => h`<li>
          <button
            class="line ${c ? "open" : ""} ${s ? "warning" : ""}"
            @click=${() => n(e)}
          >
            <span class="icon"><ha-icon .icon=${a}></ha-icon></span>
            <span>
              <span class="name">${t}</span>
              ${i ? ((e) => h`<span class="label pieces">
    ${e.map(({ name: e, amount: t }, n) => h`${n === 0 ? g : h`<span class="dot">·</span>`}
          <span class="what">${e}</span>
          ${t === void 0 ? g : h`<span class="amount">${t}</span>`}`)}
  </span>`)(i) : h`<span class="label">${r}</span>`}
            </span>
            ${o === void 0 ? g : h`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
                  </span>`}
          </button>
        </li>`)}
  </ul>`, h6 = class {
	constructor() {
		this.shown = [];
	}
	update(e, t) {
		let n = new Map(e.map((e) => [e.entity, e])), r = this.shown.map((e) => n.get(e.entity) ?? t(e)), i = new Set(r.map(({ entity: e }) => e));
		return this.shown = [...r, ...e.filter(({ entity: e }) => !i.has(e))], this.shown;
	}
};
v(), J(), q(), C(), k(), Q();
var g6 = 6, _6 = "rest", v6 = class extends Z {
	static {
		this.styles = [
			X,
			u6,
			p6,
			a6,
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
	connectedCallback() {
		super.connectedCallback(), this.session = (c6 && l6() || (c6 = new s6()), c6), this.stopSession = this.session.onChange(() => this.requestUpdate()), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopSession?.(), l6() || (c6 = void 0);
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
	firstUpdated(e) {
		super.firstUpdated(e);
		let t = this.session?.pressed, n = !document.activeElement || document.activeElement === document.body;
		t && n && [...this.renderRoot.querySelectorAll(".choices button")].find(({ dataset: e }) => e.id === t)?.focus({ preventScroll: !0 });
	}
	discoveryWith(e, t) {
		if (t === this.dashboard) return this.discovery(e);
		let n = this.home(e);
		return (this.corrected?.config !== t || this.corrected.home !== n) && (this.corrected = {
			config: t,
			home: n,
			discovery: ef(e, t, { ...n })
		}), this.corrected.discovery;
	}
	render() {
		let { hass: e, session: t } = this;
		if (!e || !t) return g;
		let n = this.isAutomatic ? "unknown" : this.answer, r = typeof n == "object" ? n : void 0, i = r?.canSavePopups === !1, a = t.configOf(this.dashboard), o = this.discoveryWith(e, a), s = r?.byHand ? C4(o, r.byHand) : o, c = !i && e.user?.is_admin === !0, l = {
			hass: e,
			config: a,
			discovery: s,
			canChoose: c,
			isWaiting: n === "pending"
		}, u = t.frozen ?? this.viewOf(l), d = !i && r?.byHand !== void 0 ? "found_note_by_hand" : "found_note", f = i ? "found_note_fixed" : c ? d : "found_note_read", p = this.dashboard.views?.some(({ subview: e }) => !e);
		return h`<div
        class="page"
        lang=${b(e)}
        style="${nh(D(this.dashboard), O(e))} --space-below: ${p ? 84 : 14}px"
      >
        <p>${x(e, u.lines.length > 0 ? f : "found_nothing")}</p>
        ${u.isAlone ? h`<p>${x(e, r?.byHand ? "found_no_tile" : "found_alone")}</p>` : g}
        ${u.lines.length > 0 ? this.groups(l, u) : g} ${this.rest(l)}
        ${this.problem(e, t)}
      </div>
      <span class="said" role="status">${this.saidText(l, u)}</span>`;
	}
	viewOf({ hass: e, config: t, discovery: n }) {
		let r = function(e, t, n) {
			let r = {
				hass: e,
				config: t,
				discovery: n,
				index: f4(n),
				chosen: M(t.topics?.show)
			}, i = new Set(t.topics?.hide), { tiles: a } = n.layout, o = a[0]?.topic === "household" ? [
				"today",
				"household",
				"security"
			] : [
				"today",
				"security",
				"household"
			], s = ["today", ...a.map(({ topic: e }) => e)], c = [
				...function(e) {
					let { discovery: t, index: n } = e, r = /* @__PURE__ */ new Map(), i = [];
					for (let a of t.rated.flatMap((t) => l3(e, t))) {
						let t = p3(e, a);
						if (t) {
							i.push(g3(e, a, t));
							continue;
						}
						let { ability: o, thing: s, entities: c, isShown: l } = a, u = uu(o), d = u === "today" ? c[0] : "", f = !l && n.leftWhole.has(s.id) && u3(a), p = [
							u,
							s.id,
							d,
							l,
							f || v3(e, a)
						].join(" ");
						r.set(p, [...r.get(p) ?? [], a]);
					}
					return [...i, ...[...r.values()].map((t) => function(e, t) {
						let { hass: n, discovery: r, chosen: i } = e, [a, ...o] = [...t].sort((e, t) => Number(d3(t)) - Number(d3(e))), { thing: s, ability: c } = a, l = uu(c), u = b3(r, a), d = a.program?.state ?? a.entities[0], f = a.isShown && !h4(r, a), p = _3(r, a), m = v3(e, a), ee = p4(a), te = ee && !a.isShown ? t.filter(({ parts: e }) => !e) : t, ne = s3([...te, ...u].flatMap(({ entities: e }) => e)), re = ee && !f ? [a] : [a, ...o], ie = s3(re.map((e) => a3(n, e))), ae = f ? ne.some((e) => i.has(e)) && x(n, "found_chosen") : m && o3(n, m), oe = f && c === "events" && x(n, "found_counting"), se = ne.length === 1 || !d.startsWith("binary_sensor."), ce = l === "household" || !se ? nc(n, d) : H(n.states[d], d);
						return {
							key: `${l} ${f} ${d}`,
							group: f ? "shown" : "left_out",
							topic: l,
							name: ce,
							text: c3([
								...s3(re.map((e) => S3(n, e))),
								f && m3(e, s, d),
								oe,
								ae
							]),
							icon: i3(c, d),
							kind: [
								l,
								f,
								...t.map((e) => e.ability),
								m
							].join(" "),
							things: e3[c],
							shared: c3([
								...ie,
								oe,
								!f && ae
							]),
							subject: p ? void 0 : {
								type: "device",
								thing: s,
								ids: ne,
								leads: s3([d, ...[...te, ...u].flatMap(y3)]),
								leave: ee ? s3([d, ...[...o.filter(({ ability: e }) => e !== "wears"), ...u].flatMap(({ entities: e }) => e)]) : ne
							}
						};
					}(e, t))];
				}(r).filter(({ topic: e }) => !i.has(e)),
				...i.has("security") ? [] : C3(r),
				...w3(r).filter(({ topic: e }) => !i.has(e)),
				...[...n.sockets, ...n.switchable].map((e) => T3(r, e)),
				...o.filter((e) => i.has(e) && E3(n, e)).map((t) => function(e, t) {
					let n = x(e, "found_topic_hidden");
					return {
						key: `hidden ${t}`,
						group: "left_out",
						name: x(e, g4(t)),
						text: n,
						icon: "mdi:eye-off-outline",
						kind: `hidden ${t}`,
						things: "devices",
						shared: n
					};
				}(e, t)),
				...e6(r)
			], l = [
				"shown",
				"unsure",
				"sockets",
				"left_out"
			], u = ({ group: e, topic: t, place: n }) => l.indexOf(e) * 100 + (e === "shown" ? s.indexOf(n) * 10 + o.indexOf(t) : 0);
			return c.map((e) => e.group === "shown" ? {
				...e,
				place: m4(n, e.topic)
			} : e).sort((e, t) => u(e) - u(t)).map((r) => r.subject ? {
				...r,
				before: _4(e, t, n, r.subject)
			} : r);
		}(e, t, n);
		return {
			lines: r,
			isAlone: t6(n, r)
		};
	}
	groups(e, t) {
		let { hass: n } = e, r = (e) => t.lines.filter((t) => t.group === e), [i, a, o, s] = [
			r("shown"),
			r("unsure"),
			r("sockets"),
			r("left_out")
		], c = (n) => this.list(e, t, n), l = (e, t, r) => r.length === 0 ? g : h`<div class="group">
            ${d6(x(n, e))}
            <p>${x(n, t)}</p>
            ${c(r)}
          </div>`, u = [...new Set(i.map(({ place: e }) => e))], d = this.session.opened.has("left_out");
		return h`<div class="group">
        ${d6(x(n, "found_shown"))}
        ${u.length === 0 ? h`<div class="surface empty">${x(n, "found_none")}</div>` : u.map((e) => h`${e ? d6(x(n, g4(e)), !0) : g}
                  ${c(i.filter((t) => t.place === e))}`)}
      </div>
      ${l("found_unsure", "found_unsure_note", a)}
      ${l("found_sockets", "found_sockets_note", o)}
      ${s.length === 0 ? g : h`<div class="group">
              <h2>
                <button aria-expanded=${d} @click=${() => this.toggle("left_out")}>
                  <span>${x(n, "found_left_out")} · ${s.length}</span>
                  <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
                </button>
              </h2>
              ${d ? c(s) : g}
            </div>`}`;
	}
	list(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let e of n) r.set(e.kind, [...r.get(e.kind) ?? [], e]);
		let i = [...r.values()].flatMap((e) => e.length < g6 ? e.map((e) => [e]) : [e]);
		return h`<ul class="surface" role="list">
      ${y(i, ([e]) => e.key, (n) => n.length === 1 ? this.item(e, t, n[0]) : this.bundle(e, t, n))}
    </ul>`;
	}
	bundle(e, t, n) {
		let { hass: r } = e, { group: i, kind: a, things: o, shared: s, icon: c } = n[0], l = this.session.opened.has(a), u = i === "left_out" ? ` ${x(r, "found_same_kind")}` : "";
		return h`<li>
        ${this.opener(a, c, `${n.length} ${x(r, o)}${u}`, s)}
      </li>
      ${l ? y(n, ({ key: e }) => e, (n) => this.item(e, t, n)) : g}`;
	}
	opener(e, t, n, r) {
		return h`<button
      class="bundle ${e === _6 ? _6 : ""}"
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
		return r.subject && _4(e, t, n, r.subject);
	}
	changeOf(e, t) {
		let { hass: n, discovery: r } = e;
		if (this.session.hasProblem(t.key)) return x(n, "found_not_saved");
		let i = this.stateOf(e, t), { subject: a, before: o } = t;
		if (a && i && o && (i.is !== o.is || i.isUsed !== o.isUsed)) return b4(n, r, a, i, o);
	}
	item(e, t, n) {
		let { canChoose: r } = e, { key: i, name: a, text: o, icon: s, subject: c, group: l } = n, u = this.changeOf(e, n), d = this.stateOf(e, n), f = h`<span class="name">${a}</span>
      <span class="texts">
        <span class="label" aria-hidden=${u === void 0 ? g : "true"}>${o}</span>
        ${u === void 0 ? g : h`<span class="label">${u}</span>`}
      </span>`;
		return h`<li class="item ${this.session.hasProblem(i) ? "warning" : ""}">
      <span class="icon"><ha-icon .icon=${s}></ha-icon></span>
      ${l === "unsure" ? h`<button class="words" @click=${() => this.popup({ entityId: c.leads[0] })}>
              ${f}
            </button>` : h`<span class="words">${f}</span>`}
      ${r && c && d ? h`<span class="choices">
              ${y4(c, d).map((r, i) => this.button(e, t, n, r, i))}
            </span>` : g}
    </li>`;
	}
	button({ hass: e, isWaiting: t }, n, r, { label: i, other: a, isPressed: o, isDisabled: s = !1, change: c }, l) {
		let u = `${r.key} ${l}`;
		return h`<button
      class=${t && !s ? "asks waiting" : "asks"}
      data-id=${u}
      data-other=${a ? x(e, a) : ""}
      aria-label="${x(e, i)}: ${r.name}"
      aria-pressed=${o ?? g}
      ?disabled=${s || t}
      @click=${() => {
			if (o) return;
			let e = this.session;
			e.frozen ??= n, e.pressed = u, this.said = {
				key: r.key,
				name: r.name
			}, e.choose(this.hass, r.key, c);
		}}
    >
      <span>${x(e, i)}</span>
    </button>`;
	}
	saidText(e, { lines: t }) {
		let n = t.find(({ key: e }) => e === this.said?.key);
		return n ? `${n.name}: ${this.changeOf(e, n) ?? n.text}` : "";
	}
	rest({ hass: e, discovery: t }) {
		let n = n6(e, t, this.session.localize);
		return n ? h`<ul class="surface" role="list">
      <li>${this.opener(_6, "mdi:counter", n.title, x(e, "found_rest_note"))}</li>
      ${this.session.opened.has(_6) ? n.sources.map(({ name: e, count: t }) => h`<li class="source"><span>${e}</span> <span>${t}</span></li>`) : g}
    </ul>` : g;
	}
	problem(e, t) {
		let { messages: n } = t, r = t.linesToCopy(this.dashboard);
		return n.length === 0 && r === void 0 ? g : h`<div class="problem">
      <p role="alert">
        ${r === void 0 ? `${x(e, "save_failed")}: ${n.join(" ")}` : x(e, t.fileNote)}
      </p>
      ${r === void 0 ? g : h`<pre tabindex="0">${r}</pre>`}
    </div>`;
	}
	toggle(e) {
		let { opened: t } = this.session;
		t.delete(e) || t.add(e), e === _6 && this.loadNames(), this.requestUpdate();
	}
	async loadNames() {
		let e = this.session;
		if (!e.localize) try {
			let t = await this.hass?.loadBackendTranslation?.("title");
			t && e.setLocalize(t);
		} catch {}
	}
};
v(), C(), T(), Q();
var y6 = class extends Z {
	static {
		this.styles = [X, l`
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
		return !e || !this.hasPage(w.found) ? g : h`<button @click=${() => Sn(this, w.found)}>
      ${x(e, "found")}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
	}
};
v(), J(), pf(), C(), k(), v_(), n1(), Q();
var b6 = "mdi:check", x6 = (e, t) => ({
	...e,
	text: t,
	pieces: void 0,
	icon: b6,
	level: void 0,
	isWarning: !1
}), S6 = class extends Z {
	static {
		this.styles = [
			X,
			u6,
			p6
		];
	}
	constructor() {
		super(), this.needs = new h6(), this.silent = new h6(), this.fine = new h6(), new ff(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.needs = new h6(), this.silent = new h6(), this.fine = new h6(), this.requestUpdate();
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
		return e1(e, this.items(e));
	}
	render() {
		let { hass: e } = this, t = e && this.items(e);
		if (!t || t.length === 0) return g;
		let { needs: n, silent: r, fine: i } = this.lines(e, t), a = (e) => d6(e, this.config?.below_heading), o = (t, n) => n.length === 0 ? g : h`${a(t)} ${m6(e, n, (e) => this.popup({ entityId: e }))}`, s = S(x(e, "needs_you")), c = n.length + r.length === 0;
		return h`<div class="page" style=${nh(D(this.dashboard), O(e))}>
      ${c ? h`${a(s)}
              <div class="surface empty">${x(e, "all_done")}</div>` : o(s, n)}
      ${o(S(x(e, "not_reachable")), r)} ${o(x(e, "all_good"), i)}
    </div>`;
	}
	lines(e, t) {
		let n = Eg(e, this.dashboard, t, /* @__PURE__ */ new Date()), r = new Set(t.flatMap(({ thing: e }) => e.facts.map(({ id: e }) => e))), i = /* @__PURE__ */ new Set(), a = (e, t, n) => {
			let a = ({ entity: e }) => r.has(e) && !i.has(e), o = e.update(t.filter(a), n).filter(a);
			for (let { entity: e } of o) i.add(e);
			return o;
		}, o = new Map(n.silent.map((e) => [e.entity, e]));
		return {
			needs: a(this.needs, n.needs, (t) => o.get(t.entity) ?? x6(t, x(e, "done"))),
			silent: a(this.silent, n.silent, (t) => x6(t, x(e, "reachable_again"))),
			fine: a(this.fine, n.fine, (e) => ({
				...e,
				text: "–",
				pieces: void 0,
				level: void 0
			}))
		};
	}
};
v(), N(), C(), T(), Eh(), Q();
var C6 = ({ visible: e }, t) => Array.isArray(e) ? e.some(({ user: e }) => e === t.user?.id) : e !== !1, w6 = class extends Z {
	constructor(...e) {
		super(...e), this.restore = [];
	}
	static {
		this.styles = [X, l`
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
		let { current: e } = this.config ?? {}, t = this.dashboard.views?.find((t, n) => sa(t, n) === e);
		this.restore = [bh(this, t?.background === void 0)], this.config?.current !== "home" && this.restore.push(wh(this)), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (let e of this.restore) e();
		this.releaseSpace?.(), this.releaseSpace = void 0;
	}
	updated() {
		!this.isConnected || this.pages().length < 2 || (this.releaseSpace ??= Th(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"));
	}
	pages() {
		let { hass: e, config: t } = this;
		return !e || !t ? [] : t.pages.filter((t) => C6(t, e));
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
		if (!e || !t) return g;
		let n = this.pages();
		return n.length < 2 ? g : h`<nav aria-label=${x(e, "pages")}>
      <div class="bar">
        ${n.map(({ title: e, path: n, icon: r }) => h`<button
              class="page"
              aria-current=${n === t.current ? "page" : g}
              @click=${() => Sn(this, n)}
            >
              <ha-icon .icon=${r ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span>${e}</span>
            </button>`)}
      </div>
    </nav>`;
	}
};
v(), J(), C(), k(), hg(), E_(), n1(), Q();
var T6 = class extends Z {
	static {
		this.styles = [
			X,
			p6,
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
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	watched(e) {
		let { items: t, layout: n } = this.discovery(e);
		return [...e1(e, t.security), ...n.people];
	}
	render() {
		let { hass: e } = this;
		if (!e) return g;
		let { items: t, layout: n } = this.discovery(e);
		if (t.security.length === 0) return g;
		let { danger: r, alarm: i, groups: a, people: o } = (
		// src/core/topics/security.ts
		function(e, t, n, r) {
			let i = eg(e, t, n), { openings: a, alarms: o } = i, s = ag(o);
			return {
				danger: function(e, t) {
					let { detectors: n, alarms: r } = t, i = [...n, ...r];
					if (i.length === 0) return;
					let a = tg(e, t), o = i.filter(({ isPending: e, isUnreachable: t }) => e || t), s = new Set(i.filter(({ isUnreachable: e }) => e).map(({ thing: e }) => e)), c = [
						...a.map(fg),
						...pg(t),
						...s.size > 0 ? [`${s.size} ${x(e, "not_reachable")}`] : []
					], l = n.length > 0 ? [x(e, "no_danger")] : mg(r), u = a.length > 0 ? a.flatMap(({ entities: e }) => e) : (o.length > 0 ? o : i).map(({ entity: e }) => e);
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
					icon: So(e.states[s.entity]).icon,
					isWarning: s.isWrong
				},
				groups: function(e, t, n) {
					let r = /* @__PURE__ */ new Map();
					for (let { entity: i, name: a, text: o, icon: s, isWarning: c, isWrong: l, areaId: u } of n) {
						let n = r.get(u) ?? [];
						r.set(u, n), n.push({
							entity: i,
							name: tc(a, og(e, t, u)),
							text: o,
							icon: s,
							isWarning: c,
							isOpen: l
						});
					}
					return [...r].map(([n, r]) => ({
						name: og(e, t, n) ?? x(e, "without_area"),
						lines: r
					}));
				}(e, t, a),
				people: r.map((t) => ({
					entity: t,
					name: H(e.states[t], t),
					text: L(e, t) === void 0 ? x(e, I(e.states[t]) ? "unavailable" : "location_unknown") : z(e, e.states[t]),
					icon: So(e.states[t]).icon
				})),
				open: a.filter(({ isWrong: e }) => e).map(({ entity: e }) => e),
				watched: a.length,
				unreachable: new Set(ig(i).map(({ thing: e }) => e)).size
			};
		})(e, this.dashboard, t.security, n.people), s = (t) => m6(e, t, (e) => this.popup({ entityId: e })), c = [...a, {
			name: x(e, "people"),
			lines: o
		}];
		return h`<div class="page" style=${nh(D(this.dashboard), O(e))}>
      ${r ? this.danger(e, r) : g} ${i ? s([i]) : g}
      <div class="groups">
        ${c.filter(({ lines: e }) => e.length > 0).map(({ name: e, lines: t }) => h`<section>
                ${d6(e, this.config?.below_heading)} ${s(t)}
              </section>`)}
      </div>
    </div>`;
	}
	danger(e, { text: t, isWarning: n, entities: r }) {
		let { icon: i } = w_.security, [a, ...o] = r;
		return h`<button class="danger surface ${n ? "warning" : ""}" @click=${() => this.popup(a !== void 0 && o.length === 0 ? { entityId: a } : {
			title: x(e, "detectors"),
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
C(), V();
var E6 = 6e4, eb = 1440 * E6, tb = 7, nb = 10, rb = 3, ib = "holiday", ab = /^\d{4}-\d{2}-\d{2}$/, ob = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/, sb = (e) => Object(e);
function cb(e, t) {
	let { summary: n, ...r } = sb(t), i = typeof n == "string" ? n.trim() : "", [a, o] = [r.start, r.end].map((e) => {
		let { date: t, dateTime: n } = sb(e), r = t ?? n ?? e;
		return typeof r == "string" ? r : "";
	}), s = lb(a) && lb(o);
	if (i !== "" && (s || ub(a) && ub(o))) return {
		calendar: e,
		title: i,
		start: a,
		end: o,
		isAllDay: s
	};
}
var lb = (e) => ab.test(e) && !Number.isNaN(Date.parse(e)) && vb(e, 0) === e, ub = (e) => ob.test(e) && !Number.isNaN(Date.parse(e)), db = (e) => e.length >= rb && e.every(({ title: e, isAllDay: t }) => t && /\p{Nd}/u.test(e)) && new Set(e.map(({ title: e }) => e)).size === e.length && new Set(e.map(({ title: e }) => e.replace(/\p{Nd}+/gu, ""))).size === 1;
function fb(e, t, n) {
	let r = $(e, n), i = ({ isAllDay: e, start: t, end: i }) => e ? i <= r && t < r : Date.parse(i) <= n.getTime();
	return function(e, t) {
		let n = (t, n) => n.title.length - t.title.length || Number(pb(e, t)) - Number(pb(e, n)) || mb(t.calendar, n.calendar);
		return hb(t, ({ isAllDay: e, start: t }) => e ? t : Date.parse(t)).flatMap((e) => {
			let t = [];
			for (let r of [...e].sort(n)) t.some(({ title: e }) => e.startsWith(r.title)) || t.push(r);
			return t;
		});
	}(e, hb(t, ({ calendar: e }) => e).filter((e) => !db(e)).flat().filter((e) => !i(e))).map((t) => ({
		event: t,
		day: _b(e, t, n),
		time: t.isAllDay ? -1e400 : Date.parse(t.start)
	})).sort((e, t) => mb(e.day, t.day) || mb(e.time, t.time)).map(({ event: e }) => e);
}
var pb = (e, { calendar: t }) => e.entities[t]?.platform === ib, mb = (e, t) => e < t ? -1 : +(e > t);
function hb(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r);
		n.set(e, [...n.get(e) ?? [], r]);
	}
	return [...n.values()];
}
var gb = /* @__PURE__ */ new Map();
function $(e, t) {
	let n = e.config?.time_zone, r = gb.get(n) ?? new Intl.DateTimeFormat("en-CA", { timeZone: n });
	return gb.set(n, r), r.format(t);
}
function _b(e, t, n) {
	let r = t.isAllDay ? t.start : $(e, new Date(t.start)), i = $(e, n);
	return r < i ? i : r;
}
var vb = (e, t) => new Date(Date.parse(e) + t * eb).toISOString().slice(0, 10);
function yb(e, t, n = "00:00:00") {
	let r = Date.parse(`${t}T${n}Z`), [i, a] = [-864e5, eb].map((t) => new Date(r - bb(e, new Date(r + t)))), o = (t) => t.getTime() + bb(e, t) === r;
	return !o(i) && o(a) ? a : i;
}
function bb(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeStyle: "medium",
		timeZone: e.config?.time_zone
	}).format(t);
	return Date.parse(`${$(e, t)}T${n}Z`) - Math.floor(t.getTime() / 1e3) * 1e3;
}
function xb(e, t, n) {
	if (t.isAllDay) return x(e, "all_day");
	let r = new Date(t.start);
	return r <= n ? x(e, "now") : Eo(e, r);
}
function Sb(e, t, n) {
	let r = $(e, n);
	return t === r ? x(e, "today") : t === vb(r, 1) ? x(e, "tomorrow") : function(e, t, n) {
		let r = t >= n && t < vb(n, 7) ? { weekday: "long" } : {
			weekday: "short",
			day: "numeric",
			month: "short"
		}, i = new Intl.DateTimeFormat(b(e), {
			...r,
			timeZone: "UTC"
		});
		return S(i.format(Date.parse(t)));
	}(e, t, r);
}
// src/core/topics/feed.ts
V();
var Cb = 3e4, wb = class {
	constructor(e) {
		this.source = e, this.feedsOf = /* @__PURE__ */ new WeakMap();
	}
	watch(e, t, n, r) {
		let i = this.feedsOf.get(t) ?? /* @__PURE__ */ new Map();
		this.feedsOf.set(t, i);
		let a = n.map((n) => {
			let r = i.get(n) ?? new Tb(this.source, e, t, n);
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
}, Tb = class {
	constructor(e, t, n, r) {
		this.source = e, this.hass = t, this.connection = n, this.id = r, this.known = {
			state: "loading",
			entries: []
		}, this.listeners = /* @__PURE__ */ new Set(), this.turn = 0, this.isReturning = !1, this.onReady = () => {
			this.subscription = void 0, this.isReturning = !0, this.start();
		}, n.addEventListener?.("ready", this.onReady), this.start();
	}
	follow(e) {
		let t = I(this.hass.states[this.id]);
		this.hass = e, t && !I(e.states[this.id]) && (this.isReturning = !0, this.start());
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
		clearTimeout(this.retry), this.retry = setTimeout(() => this.start(), Cb);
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
V();
var Eb = 28, e8 = (e, t) => vb($(e, t), Eb), t8 = new wb({
	message: (e, t, n) => ({
		type: "calendar/event/subscribe",
		entity_id: t,
		start: yb(e, $(e, n)).toISOString(),
		end: yb(e, e8(e, n)).toISOString()
	}),
	read: (e, t) => {
		let { events: n } = Object(t);
		if (Array.isArray(n)) return n.map((t) => cb(e, t)).filter((e) => e !== void 0);
	},
	renewAt: (e, t) => yb(e, vb($(e, t), 1))
});
function n8(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? t8.watch(e, e.connection, r, (e) => n(r8(e))) : (n(r8(r.map((t) => function(e, t) {
		if (L(e, t) === void 0) return {
			state: "failed",
			entries: []
		};
		let n = /* @__PURE__ */ new Date(), r = function(e, t) {
			let { message: n, start_time: r, end_time: i, all_day: a } = e.states[t]?.attributes ?? {}, [o, s] = [r, i].map((t) => {
				let [n = "", r = ""] = String(t).split(" ");
				return a === !0 || !ub(`${n}T${r}Z`) ? n : yb(e, n, r).toISOString();
			});
			return cb(t, {
				summary: n,
				start: o,
				end: s
			});
		}(e, t);
		return {
			state: "ready",
			entries: r && _b(e, r, n) < e8(e, n) ? [r] : []
		};
	}(e, t)))), () => void 0);
}
function r8(e) {
	let t = e.length > 0 && e.every(({ state: e }) => e === "failed"), n = e.some(({ state: e }) => e === "loading");
	return {
		state: t ? "failed" : n ? "loading" : "ready",
		events: e.flatMap(({ entries: e }) => e)
	};
}
C(), V();
var i8 = {
	open: "needs_action",
	done: "completed"
};
function a8(e, t) {
	let { uid: n, summary: r, status: i, due: a } = Object(t), o = typeof r == "string" ? r.trim() : "";
	if (!(o === "" || i !== i8.open && i !== i8.done)) return {
		list: e,
		uid: typeof n == "string" && n !== "" ? n : r,
		title: o,
		...typeof a == "string" && s8(a) && { due: a },
		isDone: i === i8.done
	};
}
var o8 = (e) => /(Z|[+-]\d{2}:\d{2})$/.test(e), s8 = (e) => lb(e) || ub(o8(e) ? e : `${e}Z`), c8 = new wb({
	message: (e, t) => ({
		type: "todo/item/subscribe",
		entity_id: t
	}),
	read: (e, t) => function(e, t) {
		if (!Array.isArray(t)) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			let t = a8(e, r);
			t && !n.has(t.uid) && n.set(t.uid, t);
		}
		return [...n.values()];
	}(e, Object(t).items)
});
function l8(e, t, n) {
	let r = [...new Set(t)];
	return e.connection ? c8.watch(e, e.connection, r, (e) => n(e.map(({ state: e, entries: t }, n) => ({
		list: r[n],
		state: e,
		tasks: t
	})))) : (n(r.map((e) => ({
		list: e,
		state: "failed",
		tasks: []
	}))), () => void 0);
}
async function u8(e, t, n) {
	await e.callService("todo", "update_item", {
		entity_id: t.list,
		item: t.uid,
		status: n ? i8.done : i8.open
	});
}
var d8 = (e, t) => t.map((t) => xo(e, t.list) === void 0 ? {
	...t,
	state: "failed",
	tasks: []
} : t);
function f8(e, { due: t }) {
	if (t === void 0) return;
	let [n = "", r] = t.split("T");
	if (r === void 0) return { day: n };
	let i = o8(t) ? new Date(t) : yb(e, n, r);
	return {
		day: $(e, i),
		time: i
	};
}
function p8(e, t) {
	let n = t.filter(({ isDone: e }) => !e);
	return [...n.flatMap((t) => {
		let n = f8(e, t);
		return n ? [{
			task: t,
			day: n.day,
			time: n.time?.getTime() ?? -1e400
		}] : [];
	}).sort((e, t) => mb(e.day, t.day) || mb(e.time, t.time)).map(({ task: e }) => e), ...n.filter(({ due: e }) => e === void 0)];
}
function m8(e, t, n) {
	let r = f8(e, t);
	if (r) return {
		day: Sb(e, r.day, n),
		...r.time && { time: Eo(e, r.time) },
		isOverdue: !t.isDone && (r.time ? r.time <= n : r.day < $(e, n))
	};
}
// src/cards/subscription.ts
V();
var h8 = class {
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
		let n = t.map((t) => `${t} ${I(e.states[t])}`), r = [e.config?.time_zone, ...n].join();
		if (r === this.key && e.connection) return;
		this.key = r;
		let i = this.stop;
		this.stop = this.watch(e, t, (e) => {
			this.known = e, this.host.requestUpdate();
		}), i?.();
	}
};
v(), pf(), C(), T(), Q();
var g8 = 3, _8 = class extends Z {
	static {
		this.styles = [
			X,
			u6,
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
		super(), this.events = new h8(this, n8, (e) => this.today(e)?.calendars), this.tasks = new h8(this, l8, (e) => {
			let t = this.today(e);
			return t && (t.calendars.length > 0 ? [] : t.lists);
		}), new ff(this);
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
		if (!t) return g;
		let n = ((e, t) => t.reduce((t, n) => t + (xo(e, n) ?? 0), 0))(e, t.lists), r = /* @__PURE__ */ new Date(), i = t.calendars.length > 0 ? this.eventRows(e, r) : this.taskRows(e, r), a = typeof i == "string", o = a ? [{ title: x(e, i) }] : i, s = x(e, "today");
		return h`<div class="head">
        <h2>${s}</h2>
        ${n > 0 ? h`<span class="count">
                ${n} ${x(e, n === 1 ? "open_task" : "open_tasks")}
              </span>` : g}
      </div>
      <div class="surface">
        ${this.pageButton(w.today, g, s)}
        <ul role="list" lang=${b(e)}>
          ${Array.from({ length: g8 }, (e, t) => {
			let { when: n, title: r, detail: i } = o[t] ?? {};
			return h`<li
              class=${a ? "message" : ""}
              aria-hidden=${o[t] ? g : "true"}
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
			let r = fb(e, t, n), i = r.map((t) => ({
				event: t,
				day: _b(e, t, n),
				rank: pb(e, t) ? 2 : Number(t.isAllDay)
			})).sort((e, t) => mb(e.day, t.day) || e.rank - t.rank).slice(0, 3).map(({ event: e }) => e);
			return r.filter((e) => i.includes(e));
		}(e, r, t);
		return i.length > 0 ? i.map((n) => ({
			title: n.title,
			...function(e, t, n) {
				let r = _b(e, t, n), i = H(e.states[t.calendar], t.calendar), a = xb(e, t, n), o = new Date(t.start);
				return r === $(e, n) ? {
					when: a,
					detail: !t.isAllDay && o > n ? function(e, t, n) {
						let r = Math.max(1, Math.round((t.getTime() - n.getTime()) / E6)), i = r < 60 ? `${r} min` : `${Math.round(r / 60)} h`;
						return `${x(e, "in_time")} ${i}`;
					}(e, o, n) : i
				} : {
					when: Sb(e, r, n),
					detail: t.isAllDay ? i : a
				};
			}(e, n, t)
		})) : n === "loading" ? "loading" : n === "failed" ? "calendar_unreadable" : "nothing_planned";
	}
	taskRows(e, t) {
		let n = d8(e, this.tasks.known ?? []), r = p8(e, n.flatMap(({ tasks: e }) => e)).slice(0, g8);
		return r.length > 0 ? r.map((n) => function(e, t, n) {
			let r = m8(e, t, n), i = H(e.states[t.list], t.list);
			return {
				when: r?.isOverdue ? x(e, "overdue") : r?.day ?? x(e, "no_date"),
				title: t.title,
				detail: r?.time ? `${r.time} · ${i}` : i
			};
		}(e, n, t)) : n.some(({ state: e }) => e === "loading") ? "loading" : n.some(({ state: e }) => e === "failed") ? "tasks_unreadable" : "no_open_tasks";
	}
}, 
// src/cards/steady-tasks.ts
v8 = 5, y8 = 6e4, b8 = class {
	constructor(e, t) {
		this.save = e, this.changed = t, this.shown = [], this.reported = [], this.choices = /* @__PURE__ */ new Map();
	}
	update(e, t) {
		this.reported = t;
		let n = new Map(t.map((e) => [e.uid, e])), r = this.shown.map((e) => n.get(e.uid) ?? {
			...e,
			isDone: !0
		}), i = new Set(r.map(({ uid: e }) => e)), a = p8(e, t).filter(({ uid: e }) => !i.has(e)), o = a.slice(0, Math.max(0, v8 - r.length));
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
			t.isRunning = !1, t.until = Date.now() + y8, this.changed();
		}
	}
};
v(), J(), pf(), dd(), C(), k(), Q();
var x8 = {
	loading: "loading",
	ready: "nothing_planned",
	failed: "calendar_unreadable"
}, S8 = class extends Z {
	static {
		this.styles = [
			X,
			u6,
			p6,
			i6,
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
		super(), this.events = new h8(this, n8, (e) => this.today(e)?.calendars), this.tasks = new h8(this, l8, (e) => this.today(e)?.lists), this.steady = /* @__PURE__ */ new Map(), new ff(this);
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
		if (!t) return g;
		let n = /* @__PURE__ */ new Date(), r = d8(e, this.tasks.known ?? []).map((t) => this.listView(e, t)), i = r.flatMap(({ lines: e }) => e.filter(({ hasFailed: e }) => e));
		return h`<div class="columns" style=${nh(D(this.dashboard), O(e))}>
        ${t.calendars.length > 0 ? h`<div class="page">${this.days(e, n)}</div>` : g}
        ${r.length > 0 ? h`<div class="page">
                ${y(r, ({ list: e }) => e, (t) => this.list(e, t, n))}
              </div>` : g}
      </div>
      <span class="said" role="status">
        ${i.map(({ title: t }) => `${t}: ${x(e, "save_failed")}`).join(", ")}
      </span>`;
	}
	days(e, t) {
		let { state: n, events: r } = this.events.known ?? {
			state: "loading",
			events: []
		}, i = function(e, t, n) {
			let r = vb($(e, n), tb);
			return hb(fb(e, t, n), (t) => _b(e, t, n)).map((t) => ({
				day: _b(e, t[0], n),
				events: t.slice(0, nb),
				more: Math.max(0, t.length - nb)
			})).filter(({ day: e }) => e < r);
		}(e, r, t);
		return i.length === 0 ? h`${d6(x(e, "next_days"))} ${this.empty(e, x8[n])}` : i.map(({ day: n, events: r, more: i }) => h`${d6(Sb(e, n, t))}
          <ul class="surface" role="list" lang=${b(e)}>
            ${r.map((n) => this.event(e, n, t))} ${this.more(e, i)}
          </ul>`);
	}
	event(e, t, n) {
		return h`<li>
      <div class="line event">
        <span class="when">${xb(e, t, n)}</span>
        <span>
          <span class="name">${t.title}</span>
          <span class="label">${H(e.states[t.calendar], t.calendar)}</span>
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
		let n = new b8((e, t) => u8(this.hass, e, t), () => this.requestUpdate());
		return this.steady.set(e, n), n;
	}
	list(e, t, n) {
		let { list: r, message: i, lines: a, more: o } = t, s = e.states[r], c = s !== void 0 && U(s, sd.UPDATE);
		return h`${d6(H(s, r))}
    ${i ? this.empty(e, i) : h`<ul class="surface" role="list" lang=${b(e)}>
            ${y(a, ({ uid: e }) => e, (t) => h`<li>${this.task(e, t, c, n)}</li>`)}
            ${this.more(e, o)}
          </ul>`}`;
	}
	task(e, t, n, r) {
		let { title: i, isDone: a, hasFailed: o } = t, s = h`<span>
      <span class="name">${i}</span>
      <span class="label">${o ? x(e, "save_failed") : function(e, t, n) {
			let r = m8(e, t, n);
			return r ? [
				r.isOverdue && x(e, "overdue"),
				r.day,
				r.time
			].filter(Boolean).join(" · ") : "";
		}(e, t, r)}</span>
    </span>`, c = `${a ? "done" : ""} ${o ? "warning" : ""}`;
		return n ? h`<button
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
    </button>` : h`<div class="line fixed ${c}">${s}</div>`;
	}
	more(e, t) {
		return t === 0 ? g : h`<li class="more">${x(e, "and_more").replace("{count}", String(t))}</li>`;
	}
	empty(e, t) {
		return h`<div class="surface empty">${x(e, t)}</div>`;
	}
};
v(), J(), q(), pf(), C(), T(), k(), E_(), n1(), Q();
var C8 = class extends Z {
	static {
		this.styles = [X, l`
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
		super(), new ff(this);
	}
	setConfig(e) {
		if (!Object.hasOwn(w_, e.topic ?? "")) throw Error("Full House: a topic is required");
		super.setConfig(e);
	}
	tile(e) {
		let t = this.config?.topic;
		return t && tf(this.discovery(e), t);
	}
	watched(e) {
		let t = this.tile(e);
		return t ? [...e1(e, t.household), ...e1(e, t.security)] : [];
	}
	render() {
		let { hass: e } = this, t = e && this.tile(e);
		if (!t) return g;
		let { name: n, icon: r } = w_[t.topic], { figure: i, line: a, isWarning: o, isQuiet: s } = y_(e, this.dashboard, t, /* @__PURE__ */ new Date());
		return h`<div
      class="surface ${s ? "quiet" : ""} ${o ? "warning" : ""}"
      style=${nh(D(this.dashboard), O(e))}
    >
      <span class="icon"><ha-icon .icon=${r}></ha-icon></span>
      ${this.pageButton(w[t.topic], h`<span class="name">${x(e, n)}</span>
          <span class="figure">${i}</span>
          <span class="label">${a}</span>`)}
    </div>`;
	}
};
v(), Ea(), N(), F(), C(), T(), Q();
var w8 = "mdi:home-search-outline", T8 = 7, E8 = class extends Z {
	constructor(...e) {
		super(...e), this.lists = /* @__PURE__ */ new Map();
	}
	static {
		this.styles = [
			X,
			u6,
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
		fa(e, "entities"), pa(e, {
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
		return this.config?.entities.map(j) ?? [];
	}
	render() {
		let { hass: e, config: t } = this;
		if (!e || !t) return g;
		let n = ao(e, t.entities.map(j)), r = n.reduce((e, { entities: t }) => e + t.length, 0);
		return r === 0 ? g : t.is_most ? h`${d6(x(e, "not_assigned"))}
      <p>${x(e, "assign_devices")}</p>
      <div class="kinds">
        ${y(n, ({ title: e }) => e, ({ title: t, entities: n }) => h`<section class=${n.length >= T8 ? "long" : ""}>
              ${d6(x(e, t), !0)}
              <fh-devices-card
                .hass=${e}
                .config=${this.listConfig(t, n)}
              ></fh-devices-card>
            </section>`)}
      </div>` : h`<div class="surface">
        <span class="icon"><ha-icon .icon=${w8}></ha-icon></span>
        ${this.pageButton(w.unassigned, h`<span class="name"
            >${r} ${x(e, r === 1 ? "device_without_room" : "devices_without_room")}</span
          >`)}
      </div>`;
	}
	listConfig(e, t) {
		let n = this.lists.get(e);
		if (n && n.dashboard === this.ownDashboard && n.entities.join() === t.join()) return n;
		let r = {
			type: "",
			entities: t,
			dashboard: this.ownDashboard
		};
		return this.lists.set(e, r), r;
	}
};
// src/components/dial.ts
v();
var ex = 130, tx = 135, nx = 270, rx = 54, ix = (e, t) => {
	let n = (e + tx) * Math.PI / 180, r = (e) => (ex + t * e).toFixed(1);
	return `${r(Math.cos(n))} ${r(Math.sin(n))}`;
}, ax = `M${ix(0, 96)}A96 96 0 1 1 ${ix(nx, 96)}`, ox = `M${ix(0, 96)}h0.01`, sx = Array.from({ length: 55 }, (e, t) => {
	let n = t / rx * nx;
	return `M${ix(n, 112)}L${ix(n, t % 9 == 0 ? 124 : 118)}`;
}), cx = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 4,
	PageDown: -4
}, lx = class extends _ {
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
      transform-origin: ${ex}px ${ex}px;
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
		super(), this.pending = new r4(this), this.value = 0, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.note = "", this.format = String, this.disabled = !1;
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
		return h`<svg viewBox="0 0 260 226" class=${this.dragged === void 0 ? "" : "dragging"}>
        <g class="ticks">
          ${sx.map((e, n) => dt`<path class=${!this.disabled && n / rx <= t ? "on" : ""} d=${e} />`)}
        </g>
        <path class="ring" d=${ax} />
        <path class="value" pathLength="100" stroke-dasharray="${t * 100} 200" d=${ax} />
        <g class="knob" style="transform:rotate(${t * nx}deg)">
          <path d=${ox} />
          <path d=${ox} />
        </g>
        <path
          class="touch"
          d=${ax}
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
		let t = this.getBoundingClientRect(), n = t.width / 260 || 1, r = e.clientX - t.left - ex * n, i = e.clientY - t.top - ex * n, a = (Math.atan2(i, r) * 180 / Math.PI - tx + 720) % 360, o = a > 315 ? 0 : Math.min(nx, a);
		return this.toStep(this.min + o / nx * (this.max - this.min));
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
		let t = cx[e.key], n = t === void 0 ? void 0 : this.current + t * this.step;
		e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(this.toStep(n)));
	}
	commit(e) {
		this.onCancel(), this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
// src/components/slider.ts
v();
var ux = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10
}, dx = 6, fx = class extends _ {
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
		super(), this.pending = new r4(this), this.value = 0, this.min = 0, this.max = 100, this.label = "", this.unit = "", this.kind = "fill", this.disabled = !1;
	}
	willUpdate(e) {
		e.has("value") && this.pending.forget(), this.disabled && this.onCancel();
	}
	render() {
		let e = this.dragged ?? this.pending.value("value", this.value), t = this.max - this.min || 1, n = Math.min(1, Math.max(0, (e - this.min) / t)) * 100;
		return h`<div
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
		this.start?.pointerId === e.pointerId && (this.dragged === void 0 && Math.abs(e.clientX - this.start.x) < dx || (this.dragged = this.valueAt(e)));
	}
	onUp(e) {
		this.start?.pointerId === e.pointerId && this.commit(this.valueAt(e));
	}
	onCancel() {
		this.start = void 0, this.dragged = void 0;
	}
	onKey(e) {
		if (this.disabled) return;
		let t = ux[e.key], n;
		t !== void 0 && (n = this.pending.value("value", this.value) + t * (this.max - this.min) / 100), e.key === "Home" && (n = this.min), e.key === "End" && (n = this.max), n !== void 0 && (e.preventDefault(), this.commit(Math.round(Math.min(this.max, Math.max(this.min, n)))));
	}
	commit(e) {
		this.start = void 0, this.dragged = void 0, this.pending.choose("value", e), this.dispatchEvent(new CustomEvent("fh-change", { detail: { value: e } }));
	}
};
v(), _h(), C();
var px = class extends _ {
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
      ${c(gh)}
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
		e.has("config") && !mx(e.get("config"), this.config) && this.load(), this.card && this.hass && (this.card.hass = this.hass);
	}
	render() {
		return this.failed === void 0 ? h`${this.card}` : h`<div class="failed">
        ${this.hass ? x(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
	}
	async load() {
		let { config: e } = this;
		if (this.card = void 0, this.failed = void 0, e) try {
			if (!window.loadCardHelpers) throw Error(e.type);
			let t = await window.loadCardHelpers();
			if (this.config !== e && !mx(this.config, e)) return;
			let n = t.createCardElement(e);
			this.hass && (n.hass = this.hass), this.card = n;
		} catch (e) {
			this.failed = e instanceof Error ? e.message : String(e);
		}
	}
};
function mx(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
v(), V();
var hx = l`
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
`, gx = class extends _ {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String }
		};
	}
	static {
		this.styles = hx;
	}
	isUsable(e) {
		return !I(e);
	}
	rows() {
		let { hass: e } = this, t = e?.states[this.entity];
		return !e || !t || !this.isUsable(t) ? [] : this.controls(e, t).filter((e) => e !== g);
	}
	render() {
		let e = this.rows();
		return this.toggleAttribute("hidden", e.length === 0), e.length === 0 ? g : h`<div class="panel">${e}</div>`;
	}
	call(e, t = {}) {
		this.hass?.callService(B(this.entity), e, {
			entity_id: this.entity,
			...t
		});
	}
	row(e, t, n) {
		return h`<div class="row">
      <div class="caption"><span>${e}</span><span class="value">${t}</span></div>
      ${n}
    </div>`;
	}
	buttons(e, t = !1) {
		return e.length === 0 ? g : h`<div class="buttons ${t ? "with-text" : ""}">
      ${e.map(({ icon: e, label: n, action: r, on: i, disabled: a }) => h`<button
            class=${i ? "on" : ""}
            aria-label=${n}
            title=${n}
            aria-pressed=${i === void 0 ? g : i}
            ?disabled=${a ?? !1}
            @click=${r}
          >
            <ha-icon .icon=${e}></ha-icon
            >${t ? h`<span>${n.replaceAll("/", "/​")}</span>` : g}
          </button>`)}
    </div>`;
	}
	choice(e, t, n, r, i, a = !1) {
		if (!Array.isArray(t) || t.length < 2) return g;
		let o = t.map(String), s = o.includes(String(n));
		return this.row(e, "", h`<select
        aria-label=${e}
        ?disabled=${a}
        @change=${(e) => i(e.target.value)}
      >
        ${s ? g : h`<option value="" disabled selected>–</option>`}
        ${o.map((e) => h`<option value=${e} .selected=${e === String(n)}>
              ${r(e)}
            </option>`)}
      </select>`);
	}
	attributeText(e, t) {
		return (n) => this.hass?.formatEntityAttributeValue?.(e, t, n) ?? n;
	}
};
v(), Q(), q(), pf(), C(), V(), tp();
var _x = class extends gx {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			dashboard: { attribute: !1 }
		};
	}
	static {
		this.styles = [
			hx,
			w2,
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
		super(), new ff(this);
	}
	isUsable() {
		return !0;
	}
	controls(e) {
		let t = Y(e, this.dashboard ?? g2), n = cf(t, this.entity);
		if (!n?.program) return [];
		let r = n.program, i = mf(e, n, /* @__PURE__ */ new Date()), a = r.remaining !== void 0 || r.end !== void 0, o = hf(e, n);
		return [
			this.time(e, i),
			r.progress ? T2(i.name, i.progress) : g,
			r.program ? this.line(x(e, "program"), i.program) : g,
			r.phase && a ? this.line(x(e, "phase"), i.phase) : g,
			a ? this.line(S(x(e, "done_at")), i.doneAt) : g,
			r.pause || r.resume || r.unload ? h`<div class="actions">
            ${this.buttons(this.actions(e, r, i.state), !0)}
          </div>` : g,
			o ? this.due(e, o) : g
		];
	}
	line(e, t = "–") {
		return this.row(e, t, g);
	}
	time(e, { state: t, figure: n }) {
		let r = t === "unreachable" ? n : x(e, `program_${t}`);
		return h`<div class="time">
      <span class="figure">${n}</span>
      ${r === n ? g : h`<span class="value">${r}</span>`}
    </div>`;
	}
	actions(e, { pause: t, resume: n, unload: r }, i) {
		let a = (t, n, r) => t && !I(e.states[t]) ? [{
			icon: n,
			label: x(e, r),
			action: () => void e.callService("button", "press", { entity_id: t })
		}] : [];
		return [
			...i === "running" ? a(t, "mdi:pause", "pause") : [],
			...i === "paused" ? a(n, "mdi:play", "resume") : [],
			...a(r, "mdi:check", "unloaded")
		];
	}
	due(e, t) {
		return h`<div class="row maintenance">
      <div class="caption">${x(e, "maintenance_due")}</div>
      ${t.length > 0 ? h`<div class="tasks">${t.join(" · ")}</div>` : g}
    </div>`;
	}
};
v(), dd(), C(), V();
var vx = {
	off: "mdi:power",
	heat: "mdi:fire",
	cool: "mdi:snowflake",
	heat_cool: "mdi:sun-snowflake-variant",
	auto: "mdi:thermostat-auto",
	dry: "mdi:water-percent",
	fan_only: "mdi:fan"
}, yx = class extends gx {
	constructor(...e) {
		super(...e), this.pending = new r4(this);
	}
	static {
		this.styles = [hx, l`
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
		let { attributes: n } = t, r = n.current_temperature, i = typeof r == "number" ? `${x(e, "now")} ${To(e, r)}` : "", a = U(t, W.RANGE) && (typeof n.target_temp_low == "number" || !U(t, W.TARGET)), o = a ? [this.target(e, t, "target_temp_low", x(e, "heat_to"), i), this.target(e, t, "target_temp_high", x(e, "cool_to"), "")] : [this.target(e, t, "temperature", x(e, "target_temperature"), i)], s = typeof n.temperature == "number" || U(t, W.TARGET | W.RANGE), c = h`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
		return [
			...s ? [h`<div class="targets">
              ${a ? h`${c}
                      <div class="range">${o}</div>` : o}
            </div>`] : o,
			this.modes(e, t),
			U(t, W.FAN) ? this.option(e, t, "fan_mode", "fan_modes", "fan_speed") : g,
			U(t, W.PRESET) ? this.option(e, t, "preset_mode", "preset_modes", "preset") : g,
			U(t, W.SWING) ? this.option(e, t, "swing_mode", "swing_modes", "swing") : g
		];
	}
	target(e, t, n, r, i) {
		let a = t.attributes[n], o = typeof a == "number";
		if (!o && !U(t, n === "temperature" ? W.TARGET : W.RANGE)) return i ? this.row(i, "", g) : g;
		let s = !o || t.state === "off", c = (e) => () => {
			if (!o) return;
			let r = this.pending.value(n, a);
			this.pending.choose(n, ad(t, r, e)), this.sendTarget(t, n);
		}, l = (e, t, n) => h`<button
        ?disabled=${s}
        aria-label="${r}: ${t}"
        @click=${c(n)}
      >
        <ha-icon .icon=${e}></ha-icon>
      </button>`;
		return n === "temperature" ? h`<div class="dial-row">
        ${l("mdi:minus", x(e, "decrease"), -1)}
        <fh-dial
          .disabled=${s}
          .value=${o ? this.pending.value(n, a) : 0}
          .min=${Number(t.attributes.min_temp ?? 7)}
          .max=${Number(t.attributes.max_temp ?? 35)}
          .step=${id(t)}
          .label=${r}
          .note=${i}
          .format=${(t) => To(e, t)}
          @fh-change=${(e) => {
			this.pending.choose(n, e.detail.value), this.sendTarget(t, n);
		}}
        ></fh-dial>
        ${l("mdi:plus", x(e, "increase"), 1)}
      </div>` : this.row(r, i, h`<div class="buttons">
        ${l("mdi:minus", x(e, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${o && !s ? To(e, this.pending.value(n, a)) : "–"}</output
        >
        ${l("mdi:plus", x(e, "increase"), 1)}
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
		return !Array.isArray(n) || n.length < 2 ? g : this.buttons(n.map(String).map((n) => ({
			icon: vx[n] ?? "mdi:thermostat",
			label: e.formatEntityState?.(t, n) ?? n,
			on: n === t.state,
			action: () => this.call("set_hvac_mode", { hvac_mode: n })
		})), !0);
	}
	option(e, t, n, r, i) {
		return this.choice(x(e, i), t.attributes[r], t.attributes[n], this.attributeText(t, n), (e) => this.call(`set_${n}`, { [n]: e }));
	}
};
v(), dd(), C();
var bx = [
	"curtain",
	"door",
	"gate"
], xx = class extends gx {
	controls(e, t) {
		let { current_position: n, current_tilt_position: r } = t.attributes, i = bx.includes(String(t.attributes.device_class)), a = t.attributes.assumed_state === !0;
		return [
			U(t, od.POSITION) && typeof n == "number" ? this.slider(x(e, "position"), n, "set_cover_position", "position") : g,
			this.buttons([
				...U(t, od.OPEN) ? [{
					icon: i ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
					label: x(e, "open"),
					disabled: !a && (n === 100 || n === void 0 && t.state === "open"),
					action: () => this.call("open_cover")
				}] : [],
				...U(t, od.STOP) ? [{
					icon: "mdi:stop",
					label: x(e, "stop"),
					action: () => this.call("stop_cover")
				}] : [],
				...U(t, od.CLOSE) ? [{
					icon: i ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
					label: x(e, "close_cover"),
					disabled: !a && t.state === "closed",
					action: () => this.call("close_cover")
				}] : []
			]),
			U(t, od.TILT_POSITION) && typeof r == "number" ? this.slider(x(e, "tilt"), r, "set_cover_tilt_position", "tilt_position") : g
		];
	}
	slider(e, t, n, r) {
		return this.row(e, `${t} %`, h`<fh-slider
        label=${e}
        unit=" %"
        .value=${t}
        @fh-change=${(e) => this.call(n, { [r]: e.detail.value })}
      ></fh-slider>`);
	}
};
v(), dd(), C();
var Sx = class extends gx {
	controls(e, t) {
		let n = t.state === "on", r = Number(t.attributes.percentage ?? 0);
		return [U(t, cd.SPEED) ? this.row(x(e, "fan_speed"), n ? `${Math.round(r)} %` : "–", h`<fh-slider
              label=${x(e, "fan_speed")}
              unit=" %"
              .value=${n ? r : 0}
              @fh-change=${(e) => this.call("set_percentage", { percentage: e.detail.value })}
            ></fh-slider>`) : g, U(t, cd.PRESET) ? this.choice(x(e, "preset"), t.attributes.preset_modes, t.attributes.preset_mode, this.attributeText(t, "preset_mode"), (e) => this.call("set_preset_mode", { preset_mode: e })) : g];
	}
};
v(), C(), V();
var Cx = [
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
], wx = [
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
], Tx = class extends gx {
	static {
		this.styles = [hx, l`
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
		let n = t.state === "on", { attributes: r } = t, i = Array.isArray(r.supported_color_modes) ? r.supported_color_modes : [], a = Co(t) ?? 0, o = Number(r.min_color_temp_kelvin ?? 2e3), s = Number(r.max_color_temp_kelvin ?? 6500), c = r.color_temp_kelvin, l = r.hs_color, u = Array.isArray(l) ? Number(l[0]) : 0, d = Cx.includes(String(r.color_mode));
		return [
			wo(t) ? this.row(x(e, "brightness"), n ? `${a} %` : "–", h`<fh-slider
              label=${x(e, "brightness")}
              unit=" %"
              .value=${n ? a : 0}
              .min=${1}
              @fh-change=${this.change((e) => ({ brightness_pct: e }))}
            ></fh-slider>`) : g,
			i.includes("color_temp") ? this.row(x(e, "color_temperature"), n && typeof c == "number" ? `${c} K` : "–", h`<fh-slider
              kind="temperature"
              label=${x(e, "color_temperature")}
              unit=" K"
              .min=${o}
              .max=${s}
              .value=${typeof c == "number" ? c : (o + s) / 2}
              @fh-change=${this.change((e) => ({ color_temp_kelvin: e }))}
            ></fh-slider>`) : g,
			i.some((e) => Cx.includes(String(e))) ? this.row(x(e, "color"), n && d ? `${Math.round(u)}°` : "–", h`<fh-slider
                kind="hue"
                label=${x(e, "color")}
                unit="°"
                .max=${360}
                .value=${u}
                @fh-change=${this.change((e) => ({ hs_color: [e, 100] }))}
              ></fh-slider>
              <div class="colors">
                ${wx.map(({ key: t, shown: n, hs: r }) => h`<button
                      class="color"
                      aria-label=${x(e, t)}
                      title=${x(e, t)}
                      style="background:${n}"
                      @click=${() => this.call("turn_on", { hs_color: r })}
                    ></button>`)}
              </div>`) : g
		];
	}
	change(e) {
		return (t) => this.call("turn_on", e(t.detail.value));
	}
};
v(), C();
var Ex = ["locked", "locking"], e5 = class extends gx {
	constructor(...e) {
		super(...e), this.question = new o6(this);
	}
	static {
		this.styles = [
			hx,
			a6,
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
		return t.attributes.code_format ? [h`<div class="note">${x(e, "lock_needs_code")}</div>`] : [Ex.includes(t.state) ? this.question.button(x(e, "unlock"), () => this.call("unlock"), x(e, "unlock_confirm")) : this.question.button(x(e, "lock"), () => this.call("lock"))];
	}
};
v(), dd(), C(), V();
var t5 = (e) => ["off", "standby"].includes(e.state), n5 = class extends gx {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: { type: String },
			broken: { state: !0 }
		};
	}
	static {
		this.styles = [hx, l`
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
			U(t, G.SOURCE) ? this.choice(x(e, "source"), t.attributes.source_list, t.attributes.source, (e) => e, (e) => this.call("select_source", { source: e }), t5(t)) : g
		];
	}
	nowPlaying(e, t) {
		let { media_title: n, media_artist: r, media_series_title: i, entity_picture: a } = t.attributes, o = r ?? i, s = n || (e.formatEntityState?.(t) ?? t.state);
		return h`<div class="now">
      ${typeof a == "string" && a !== this.broken ? h`<img
              src=${a}
              alt=""
              @error=${() => this.broken = a}
            />` : h`<span class="picture"><ha-icon .icon=${So(t).icon}></ha-icon></span>`}
      <div>
        <div class="title" title=${String(s)}>${s}</div>
        ${o ? h`<div class="artist">${o}</div>` : g}
      </div>
    </div>`;
	}
	playback(e, t) {
		let n = t.state === "playing", r = t5(t), i = [];
		return U(t, G.PREVIOUS) && i.push({
			icon: "mdi:skip-previous",
			label: x(e, "previous"),
			disabled: r,
			action: () => this.call("media_previous_track")
		}), U(t, G.PAUSE | G.PLAY) && i.push({
			icon: n ? "mdi:pause" : "mdi:play",
			label: x(e, n ? "pause" : "play"),
			disabled: r || !U(t, n ? G.PAUSE : G.PLAY),
			action: () => this.call(n ? "media_pause" : "media_play")
		}), U(t, G.NEXT) && i.push({
			icon: "mdi:skip-next",
			label: x(e, "next"),
			disabled: r,
			action: () => this.call("media_next_track")
		}), this.buttons(i);
	}
	volume(e, t) {
		let n = t.attributes.volume_level, r = t5(t), i = !["playing", "paused"].includes(t.state), a = typeof n == "number" ? n : i ? 0 : void 0, o = t.attributes.is_volume_muted === !0, s = U(t, G.MUTE) ? h`<button
          class=${o ? "on" : ""}
          aria-label=${x(e, "mute")}
          ?disabled=${r}
          aria-pressed=${o}
          @click=${() => this.call("volume_mute", { is_volume_muted: !o })}
        >
          <ha-icon .icon=${o ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>` : g;
		if (U(t, G.VOLUME) && a !== void 0) {
			let t = Math.round(a * 100);
			return this.row(x(e, "volume"), o ? x(e, "muted") : typeof n == "number" ? `${t} %` : "–", h`<div class="volume">
          <fh-slider
            label=${x(e, "volume")}
            unit=" %"
            .disabled=${r || typeof n != "number"}
            .value=${t}
            @fh-change=${(e) => this.call("volume_set", { volume_level: e.detail.value / 100 })}
          ></fh-slider>
          ${s}
        </div>`);
		}
		return U(t, G.VOLUME_STEP) ? this.row(x(e, "volume"), o ? x(e, "muted") : "", h`<div class="buttons">
        <button
          ?disabled=${r}
          aria-label=${x(e, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${r}
          aria-label=${x(e, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${s}
      </div>`) : s;
	}
};
dd(), C();
var r5 = class extends gx {
	constructor(...e) {
		super(...e), this.question = new o6(this);
	}
	static {
		this.styles = [hx, a6];
	}
	willUpdate() {
		let e = this.hass?.states[this.entity];
		e && ud(e) || this.question.stop();
	}
	controls(e, t) {
		return [ud(t) ? this.question.button(x(e, "turn_off"), () => this.call("turn_off"), x(e, "turn_off_confirm")) : this.question.button(x(e, "turn_on"), () => this.call("turn_on"))];
	}
};
v(), Q(), C(), xs(), V(), wg();
var i5 = (e, { parts: t }, n) => t.filter(({ sensor: e }) => !n.some((t) => t.sensor === e)).map((t) => ({
	...t,
	isPercent: _s(e, t.sensor)
}));
function a5(e, { source: t, value: n, isPercent: r, isUsed: i }) {
	let a = z(e, e.states[t]);
	return i ? r ? `${ds(e, n)} ${x(e, "part_left")}` : `${a} ${x(e, "part_used")}` : a;
}
var o5 = class extends gx {
	constructor(...e) {
		super(...e), this.atOpening = [], this.question = new o6(this);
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
			hx,
			a6,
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
		let t = this.dashboard ?? g2, n = yg(e, t, Y(e, t), this.entity);
		if (!n) return [];
		let r = ms(e, n);
		if (this.atOpening.length === 0) {
			let t = n.keepsUnknownParts ? i5(e, n, r) : [];
			this.atOpening = [...r, ...t];
		}
		return this.atOpening.map((t) => this.level(e, t, r.find(({ sensor: e }) => e === t.sensor)));
	}
	level(e, { sensor: t, reset: n, isPercent: r }, i) {
		let a = rc(e, i?.source ?? t), o = i?.isPercent ? i.value : 0;
		return h`<div class="part ${i?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${a}>${a}</span
          ><span class="value">${i ? a5(e, i) : "–"}</span>
        </div>
        ${r ? h`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, o))}%"></span>
              </div>` : g}
      </div>
      ${n ? this.question.button(x(e, "part_replaced"), () => void e.callService("button", "press", { entity_id: n }), x(e, "part_replaced_confirm"), {
			key: n,
			name: a,
			isDisabled: e.states[n]?.state === "unavailable"
		}) : g}
    </div>`;
	}
}, 
// src/core/vacuum-rooms.ts
s5 = 3e3;
async function c5(e, t) {
	if (!e.callWS) throw Error("no connection");
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(/* @__PURE__ */ Error("no answer")), s5);
	}), i = e.callWS({
		type: "config/entity_registry/get",
		entity_id: t
	}), { options: a } = await Promise.race([i, r]).finally(() => clearTimeout(n));
	return Object.entries(a?.vacuum?.area_mapping ?? {}).filter(([t, n]) => n.length > 0 && e.areas[t]).map(([e]) => e);
}
v(), dd(), F(), C(), V(), Cc();
var l5 = class extends gx {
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
		this.styles = [hx, l`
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
		let t = this.hass?.states[this.entity], n = !!t && !I(t) && U(t, K.CLEAN_AREA);
		this.hass && n && this.asked !== this.entity && (this.asked = this.entity, this.loadAreas(this.hass, this.entity)), this.toggleAttribute("loading", n && this.areas === void 0);
	}
	async loadAreas(e, t) {
		let n = await c5(e, t).catch((e) => (console.warn("Full House Dashboard: the rooms of the vacuum are not known", e), "failed"));
		t === this.entity && (this.areas = n);
	}
	controls(e, t) {
		let n = ic(e, this.entity, this.dashboard?.hide), r = function(e, t) {
			let n = e.entities[t]?.device_id, r = e.states[t]?.attributes.battery_level, i = n && Object.values(e.entities).find((t) => t.device_id === n && P(t.entity_id) === "sensor" && e.states[t.entity_id]?.attributes.device_class === "battery"), a = i ? e.states[i.entity_id]?.state : r, o = a == null || a === "" ? NaN : Number(a);
			return Number.isFinite(o) ? Math.round(o) : void 0;
		}(e, this.entity), i = [this.buttons(this.mainButtons(e, t)), n ? this.alert(e, t, n) : g], a = U(t, K.CLEAN_AREA);
		return a && this.areas === void 0 ? i : [
			...i,
			a ? this.rooms(e) : g,
			this.settings(e, t, n),
			n ? this.station(e, n) : g,
			r === void 0 ? g : this.row(x(e, "battery"), `${r} %`, g)
		];
	}
	mainButtons(e, t) {
		let n = ["cleaning", "returning"].includes(t.state), r = n && U(t, K.PAUSE), i = [];
		return r ? i.push({
			icon: "mdi:pause",
			label: x(e, "pause"),
			action: () => this.call("pause")
		}) : U(t, K.START) && i.push({
			icon: "mdi:play",
			label: x(e, "start"),
			disabled: t.state === "cleaning",
			action: () => this.call("start")
		}), U(t, K.STOP) && i.push({
			icon: "mdi:stop",
			label: x(e, "stop"),
			disabled: !n && t.state !== "paused",
			action: () => this.call("stop")
		}), U(t, K.RETURN) && i.push({
			icon: "mdi:home-import-outline",
			label: x(e, "return_home"),
			disabled: ["docked", "returning"].includes(t.state),
			action: () => this.call("return_to_base")
		}), U(t, K.LOCATE) && i.push({
			icon: "mdi:map-marker-outline",
			label: x(e, "locate"),
			action: () => this.call("locate")
		}), i;
	}
	alert(e, t, n) {
		let r = n.alerts.filter((t) => ac(e, t)), i = r.some((t) => xc(e, t)), a = [...t.state === "error" && !i ? [sc(e, t)] : [], ...r.map((t) => oc(e, t))].join(" · "), { alertHeight: o } = this;
		return h`<div role="status" class="row">
      <button
        class="alert ${o === void 0 ? "" : "full"}"
        style=${typeof o == "number" ? `height: ${o}px` : g}
        ?disabled=${a === "" && o === void 0}
        @click=${this.toggleAlert}
      >
        ${a || x(e, "all_good")}
      </button>
    </div>`;
	}
	async toggleAlert(e) {
		let t = e.currentTarget;
		this.alertHeight = this.alertHeight === void 0 ? "auto" : void 0, await this.updateComplete, this.alertHeight === "auto" && (this.alertHeight = t.offsetHeight);
	}
	rooms(e) {
		if (this.areas === void 0 || this.areas === "failed") return g;
		if (this.areas.length === 0) return e.user?.is_admin ? h`<div class="note">${x(e, "rooms_not_assigned")}</div>` : g;
		let t = this.areas.map((t) => ({
			id: t,
			name: this.dashboard?.rooms?.[t]?.name ?? e.areas[t]?.name ?? t
		})).sort((t, n) => t.name.localeCompare(n.name, b(e)));
		return this.row(x(e, "rooms_to_clean"), "", h`<div class="rooms">
          ${t.map(({ id: e, name: t }) => {
			let n = this.chosen.includes(e);
			return h`<button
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
          ${x(e, "clean_rooms")}
        </button>`);
	}
	settings(e, t, n) {
		let r = [U(t, K.SPEED) ? this.choice(x(e, "suction"), t.attributes.fan_speed_list, t.attributes.fan_speed, this.attributeText(t, "fan_speed"), (e) => this.call("set_fan_speed", { fan_speed: e })) : g, ...(n?.settings ?? []).map((t) => this.setting(e, t))].filter((e) => e !== g);
		return r.length === 0 ? g : h`<div class="settings">${r}</div>`;
	}
	setting(e, t) {
		let n = e.states[t], r = rc(e, t);
		return n.state === "unavailable" ? this.row(r, "", h`<select aria-label=${r} disabled>
          <option>–</option>
        </select>`) : this.choice(r, n.attributes.options, n.state, (t) => e.formatEntityState?.(n, t) ?? t, (n) => void e.callService("select", "select_option", {
			entity_id: t,
			option: n
		}));
	}
	station(e, t) {
		return this.buttons(t.actions.map(({ entity: t, label: n, icon: r }) => ({
			icon: r,
			label: x(e, n),
			disabled: e.states[t]?.state === "unavailable",
			action: () => void e.callService("button", "press", { entity_id: t })
		})), !0);
	}
};
v(), V(), Q(), q();
var u5 = {
	"fh-light-controls": Tx,
	"fh-climate-controls": yx,
	"fh-cover-controls": xx,
	"fh-media-controls": n5,
	"fh-vacuum-controls": l5,
	"fh-upkeep-controls": o5,
	"fh-fan-controls": Sx,
	"fh-lock-controls": e5,
	"fh-appliance-controls": _x,
	"fh-socket-controls": r5
}, d5 = /* @__PURE__ */ new Set([
	"light",
	"climate",
	"cover",
	"media_player",
	"vacuum",
	"fan",
	"lock",
	"weather"
]), f5 = (e, t, n) => cf(Y(e, n), t) !== void 0, p5 = (e, t, n) => Y(e, n).sockets.has(t), m5 = p5, h5 = (e, t, n, r) => m5(e, t, n) && !r.includes("controls") ? ["controls", ...r] : r;
// node_modules/lit-html/directives/keyed.js
Et();
var g5 = n(class extends on {
	constructor() {
		super(...arguments), this.key = g;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (pn(e), this.key = t), n;
	}
});
v(), C(), cm(), hm();
var _5 = {
	config: { views: [] },
	editMode: !0
}, v5 = { views: [] }, y5 = class extends _ {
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
		this.styles = [am, l`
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
		super.connectedCallback(), lm().then((e) => this.elements = e);
	}
	render() {
		let { hass: e, elements: t } = this;
		if (!e) return g;
		if (!t) return h`<p class="note">${x(e, "loading")}</p>`;
		let n = this.cards[this.selected];
		return h`${this.cards.length > 0 ? this.list(e) : g}
    ${n ? this.editor(e, t, n) : this.picker(e, t)}
    ${n ? h`<fh-embedded-card inert .hass=${e} .config=${n}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${x(e, "add_another_card")}
            </button>` : this.isInvalid ? h`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${x(e, "discard")}
            </button>` : g}`;
	}
	list(e) {
		return this.cards.map((t, n) => h`<div class="row">
          <span class="grow">${t.type}</span>
          ${this.cards.length > 1 || this.selected !== n ? h`<button
                  class="icon"
                  aria-label="${x(e, "edit")}: ${t.type}"
                  aria-pressed=${n === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(n)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>` : g}
          <button
            class="icon"
            aria-label="${x(e, "remove")}: ${t.type}"
            ?disabled=${this.isInvalid && n !== this.selected}
            @click=${() => this.removeCard(n)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`);
	}
	picker(e, t) {
		return t.picker ? h`<hui-card-picker
      .hass=${e}
      .lovelace=${v5}
      @config-changed=${(e) => {
			e.stopPropagation(), e.detail.config && this.add(e.detail.config);
		}}
    ></hui-card-picker>` : this.yaml(e, t, { type: "" }, (e) => this.add(e));
	}
	editor(e, t, n) {
		let r = (e) => this.changeCards(this.cards.map((t, n) => n === this.selected ? e : t));
		return t.cardEditor ? h`<hui-card-element-editor
        .hass=${e}
        .lovelace=${_5}
        .value=${n}
        @value-changed=${this.codeListener}
        @config-changed=${(e) => {
			e.stopPropagation();
			let { config: t, error: n } = e.detail;
			b5(t) && !n ? r(t) : this.reportInvalid();
		}}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${x(e, "toggle_code")}
      </button>` : this.yaml(e, t, n, r);
	}
	yaml(e, t, n, r) {
		return t.yaml ? h`${g5(this.revision, h`<ha-yaml-editor
        .hass=${e}
        .defaultValue=${n}
        @value-changed=${(e) => {
			e.stopPropagation();
			let { value: t, isValid: n } = e.detail;
			n && b5(t) ? r(t) : this.reportInvalid();
		}}
      ></ha-yaml-editor>`)}` : h`<p class="note">${x(e, "no_card_editor")}</p>`;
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
}, b5 = (e) => typeof e == "object" && !!e && "type" in e && typeof e.type == "string" && e.type !== "";
N(), V();
function x5(e, t, n) {
	return na(e, n === "entities" ? { domains: t?.domains } : void 0).sections;
}
var S5 = (e) => e.filter(({ isVisible: e }) => e).map(({ section: e }) => e);
function C5(e, t, n) {
	let r = Math.min(e.length - 1, Math.max(0, n)), i = e.filter((e, n) => n !== t);
	return [
		...i.slice(0, r),
		e[t],
		...i.slice(r)
	];
}
var w5 = (e) => e?.sections !== void 0 || e?.add !== void 0;
function T5(e, t, n, r, i, a = (e) => e) {
	let o = B(t), s = (e) => e7(a(e), i), c = r7(s(r), s(x5(t, e, n))), l = c ? {} : { sections: r }, u = { ...e?.entities }, d = { ...e?.domains };
	if (u[t] = t7(u[t]), n === "domains") {
		d[o] = {
			...t7(d[o]),
			...l
		};
		for (let [t, n] of Object.entries(u)) {
			if (B(t) !== o || !w5(n)) continue;
			let r = na(t, e).sections;
			r7(r, na(t, {
				domains: d,
				entities: u
			}).sections) || (u[t] = {
				...t7(n),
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
	return n7({
		domains: n7(d),
		entities: n7(u)
	});
}
function E5(e, t, n = !1) {
	return aa.filter((r) => (r !== "controls" || t) && (r !== "members" || B(e) === "light") && (r !== "upkeep" || n || ["vacuum", "fan"].includes(B(e))));
}
var e7 = (e, t) => e.filter((e) => typeof e != "string" || t.includes(e));
function t7(e) {
	let t = { ...e };
	return delete t.sections, delete t.add, t;
}
function n7(e) {
	let t = Object.entries(e).filter(([, e]) => Object.keys(e ?? {}).length > 0);
	return t.length === 0 ? void 0 : Object.fromEntries(t);
}
var r7 = (e, t) => JSON.stringify(e) === JSON.stringify(t);
v(), N(), C(), cm(), hm();
var i7 = [{
	name: "entities",
	selector: { entity: { multiple: !0 } }
}], a7 = class extends _ {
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
		this.styles = [am, l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), lm().then(({ form: e }) => this.hasForm = e);
	}
	render() {
		let { hass: e, section: t } = this;
		return !e || !t ? g : h`<label>
        ${x(e, "heading_optional")}
        <input
          .value=${t.title ?? ""}
          @input=${(e) => this.changeTitle(e.target.value)}
        />
      </label>
      ${this.content(e, t)}`;
	}
	content(e, t) {
		if (t.type === "text") return h`<label>
        ${x(e, "text")}
        <textarea
          .value=${t.text}
          @input=${(e) => this.change({
			...t,
			text: e.target.value
		})}
        ></textarea>
      </label>`;
		if (t.type === "cards") return h`<fh-cards-editor
        .hass=${e}
        .cards=${t.cards}
        @fh-cards-changed=${(e) => this.change({
			...t,
			cards: e.detail.cards
		}, e.detail.isValid)}
      ></fh-cards-editor>`;
		if (this.hasForm === void 0) return h`<p class="note">${x(e, "loading")}</p>`;
		let n = t.entities.map(j);
		return this.hasForm ? h`<ha-form
        .hass=${e}
        .data=${{ entities: n }}
        .schema=${i7}
        .computeLabel=${(t) => x(e, t.name)}
        @value-changed=${(e) => {
			e.stopPropagation(), this.change({
				...t,
				entities: e.detail.value.entities ?? []
			});
		}}
      ></ha-form>` : h`<label>
      ${x(e, "entities_by_line")}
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
o7 = class {
	constructor(e, t) {
		this.host = e, this.move = t, this.onKey = (e) => {
			let t = e.target, n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (n === void 0 || !t.classList.contains("handle")) return;
			e.preventDefault();
			let r = s7(t);
			r && (this.moveTo(r.list, r.key, this.indexOf(r.list, r.key) + n), this.host.updateComplete.then(() => t.focus()));
		}, this.start = (e) => {
			e.button === 0 && (this.dragged = s7(e.currentTarget), this.host.requestUpdate(), window.addEventListener("pointermove", this.onDrag), window.addEventListener("pointerup", this.stop), window.addEventListener("pointercancel", this.stop));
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
function s7(e) {
	let t = e.closest("li")?.dataset.key, n = e.closest("ul")?.dataset.list;
	return t === void 0 || n === void 0 ? void 0 : {
		list: n,
		key: t
	};
}
v(), Q(), m1(), C(), V(), wg(), s0(), cm();
var c7 = {
	controls: "controls",
	members: "single_lights",
	upkeep: "upkeep",
	history: "history",
	device: "also_on_device"
}, l7 = [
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
], u7 = class extends _ {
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
			am,
			om,
			sm,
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
		super(), this.sort = new o7(this, (e, t, n) => this.move(t, n)), this.onUnload = (e) => e.preventDefault(), this.complete = (e) => {
			let { hass: t, entity: n, dashboard: r } = this;
			return t ? h5(t, n, r, e) : e;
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
		return e ? h`${this.scopes(e)}
      <ul data-list="sections" @keydown=${this.sort.onKey}>
        ${y(this.items, ({ key: e }) => e, (t) => this.item(e, t))}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${l7.map(({ section: t, icon: n }) => h`<button data-type=${t.type} @click=${() => this.add(t)}>
              <ha-icon .icon=${n}></ha-icon>${x(e, `add_${t.type}`)}
            </button>`)}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${x(e, "reset")}
      </button>
      ${this.footer(e)}` : g;
	}
	scopes(e) {
		let t = B(this.entity), n = e.localize?.(`component.${t}.entity_component._.name`) || t, r = (e, t) => h`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === e}
          @change=${() => this.changeScope(e)}
        />
        ${t}
      </label>`, i = function(e, t) {
			return Object.entries(t?.entities ?? {}).filter(([t, n]) => t !== e && B(t) === B(e) && w5(n)).length;
		}(this.entity, this.dashboard.popups);
		return h`<fieldset>
      <legend>${x(e, "applies_to")}</legend>
      ${r("entities", x(e, "only_this_device"))}
      ${r("domains", `${x(e, "all_of_kind")}: ${n}`)}
      ${this.scope === "domains" && i > 0 ? h`<p class="note">${x(e, "others_keep_own")}: ${i}</p>` : g}
    </fieldset>`;
	}
	item(e, t) {
		let { key: n, section: r, isVisible: i } = t, a = this.label(r), o = this.opened === n, s = (t, n, r, i) => h`<button
        class="icon"
        aria-label="${x(e, n)}: ${a}"
        title=${x(e, n)}
        aria-expanded=${i === void 0 ? g : i}
        @click=${r}
      >
        <ha-icon .icon=${t}></ha-icon>
      </button>`;
		return h`<li
      data-key=${n}
      class="${i ? "" : "hidden"} ${this.sort.isDragged("sections", n) ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${x(e, "move")}: ${a}"
          title=${x(e, "move")}
          @pointerdown=${this.sort.start}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${a}</span>
        ${r === "controls" && m5(e, this.entity, this.dashboard) ? g : typeof r == "string" ? s(i ? "mdi:eye-outline" : "mdi:eye-off-outline", i ? "hide" : "show", () => this.change(n, { isVisible: !i })) : h`${s(o ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", () => this.open(o ? void 0 : n), o)}
                ${s("mdi:delete-outline", "remove", () => this.removeItem(n))}`}
      </div>
      ${o && typeof r != "string" ? h`<fh-section-editor
              .hass=${e}
              .section=${r}
              @fh-section-changed=${(e) => this.change(n, {
			section: e.detail.section,
			isInvalid: e.detail.isValid === !1
		})}
            ></fh-section-editor>` : g}
    </li>`;
	}
	footer(e) {
		return this.isAsking ? h`<div class="footer" role="alert">
        <p class="problem">${x(e, "discard_question")}</p>
        <div class="row">
          <button @click=${() => this.isAsking = !1}>${x(e, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${x(e, "discard")}</button>
        </div>
      </div>` : h`<div class="footer">
      ${this.message ? h`<p class="problem" role="alert">${this.message}</p>` : g}
      ${this.yaml ? h`<pre tabindex="0">${this.yaml}</pre>` : g}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${x(e, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${x(e, "save")}
        </button>
      </div>
    </div>`;
	}
	label(e) {
		let { hass: t } = this;
		return t ? typeof e == "string" ? x(t, c7[e]) : e.title ? e.title : e.type === "text" ? e.text.trim().split("\n")[0] || x(t, "text") : e.type === "entities" ? x(t, "entities") : [x(t, "cards"), ...e.cards.map(({ type: e }) => e)].join(" · ") : "";
	}
	available() {
		let { hass: e, entity: t, dashboard: n } = this;
		if (!e) return E5(t, !1);
		let r = yg(e, n, Y(e, n), t);
		return E5(t, ((e, t, n) => d5.has(B(t)) || f5(e, t, n) || p5(e, t, n))(e, t, n), !!r);
	}
	draft(e) {
		return function(e, t) {
			let n = e7(e, t), r = t.filter((e) => !n.includes(e));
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
			return na(e, n === "entities" ? t : { domains: t?.domains }).sections;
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
		return t ? this.message = this.hass ? x(this.hass, "code_invalid") : "" : this.opened = e, !t;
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
		return this.draft(x5(this.entity, this.dashboard.popups, this.scope));
	}
	isAutomatic() {
		let e = (e) => JSON.stringify(S5(e));
		return e(this.items) === e(this.automatic());
	}
	reset() {
		this.setItems(this.automatic()), this.opened = void 0;
	}
	move(e, t) {
		this.setItems(C5(this.items, e, t)), this.announcement = `${this.label(this.items[t].section)}: ${t + 1} / ${this.items.length}`;
	}
	async save() {
		let { hass: e } = this;
		if (!e || this.isSaving || !this.open(this.opened)) return;
		let t = this.items.find(({ section: e }) => typeof e != "string" && (e.type === "text" ? e.text.trim() === "" : (e.type === "cards" ? e.cards : e.entities).length === 0));
		if (t) {
			this.opened = t.key, this.message = x(e, "section_empty");
			return;
		}
		let n = S5(this.items), r = (e) => T5(e, this.entity, this.scope, n, this.available(), this.complete);
		this.isSaving = !0;
		try {
			this.finish(await p1(e, this.urlPath, r));
		} catch (t) {
			let n = t instanceof d1 && t.reason === "yaml", i = n ? t.block : void 0, a = t instanceof Error ? t.message : String(t);
			this.message = n ? x(e, i ? "yaml_settings" : "yaml_dashboard") : `${x(e, "save_failed")}: ${a}`, n && (this.yaml = r0(i ?? { popups: r(this.dashboard.popups) ?? {} }));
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
v(), J(), k(), Q(), N(), _g(), q(), F(), C(), xs(), V(), v_(), tp(), wg(), fp(), tm(), m0(), v0();
var d7 = 12, f7 = "lamplight", p7 = class extends _ {
	static {
		this.properties = {
			hass: { attribute: !1 },
			stack: { state: !0 },
			isEditing: { state: !0 }
		};
	}
	static {
		this.styles = [_0, l`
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
      ${b2}
    `];
	}
	constructor() {
		super(), this.dashboard = g2, this.backButton = new p0(() => this.goBack()), this.path = "", this.urlPath = null, this.readings = /* @__PURE__ */ new Map(), this.wasDue = /* @__PURE__ */ new Map(), this.withLines = /* @__PURE__ */ new Set(), this.isClosing = !1, this.onNavigate = () => {
			window.location.pathname !== this.path && (this.canLeaveEditor() ? this.close() : this.backButton.mark());
		}, this.stack = [], this.isEditing = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.path = window.location.pathname, this.urlPath = np(), this.stopListening = gp(() => this.requestUpdate()), window.addEventListener("location-changed", this.onNavigate), this.backButton.enter();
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
		return !e || !t ? g : h`<dialog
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
		if (!("entityId" in t)) return rh(t.kind && ui[t.kind][r], f7, r);
		let i = co(e, m2(e, this.dashboard), t.entityId), a = e.states[t.entityId], o = this.machine(e, t.entityId);
		return rh(o ? dh(mf(e, o, /* @__PURE__ */ new Date()), a, n, r, i) : eh(a, n, r, i), f7, r);
	}
	machine(e, t) {
		return cf(Y(e, this.dashboard), t);
	}
	upkeep(e, t) {
		return yg(e, this.dashboard, Y(e, this.dashboard), t);
	}
	hasUpkeepLines(e, t) {
		let n = this.upkeep(e, t);
		return n ? ((n.keepsUnknownParts || ms(e, n).length > 0) && this.withLines.add(t), this.withLines.has(t)) : !1;
	}
	sections(e, t, n) {
		let r = h5(e, t, this.dashboard, n), i = this.wasDue.get(t) ?? function(e, t, n, r) {
			let i = new Set(n.rated.flatMap(({ isShown: e, parts: t = [] }) => e ? t.map(({ sensor: e }) => e) : []));
			return ms(e, { parts: vg(e, (yg(e, t, n, r)?.parts ?? []).flatMap(vs).filter(({ sensor: e }) => i.has(e))) }).some(({ isDue: e }) => e);
		}(e, this.dashboard, Y(e, this.dashboard), t);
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
		return Y(e, this.dashboard).sockets.has(t);
	}
	onClose(e) {
		e.target === e.currentTarget && (!this.isClosing && (this.isEditing || this.stack.length > 1) ? (e.currentTarget.showModal(), this.renderRoot.querySelector("h2")?.focus(), this.goBack()) : (this.stack = [], this.isEditing = !1, this.remove()));
	}
	header(e, t, n, r, i) {
		let a = i !== void 0 && this.isSocket(e, i), o = a || i !== void 0 && !!this.machine(e, i), s = i && !a && !this.isEditing ? a4(e, e.states[i], t) : g;
		return h`<header>
      ${this.stack.length > 1 || this.isEditing ? h`<button class="tool" aria-label=${x(e, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>` : g}
      ${r}
      <div class="titles ${o ? "steady" : ""}">
        <h2 id="title" tabindex="-1">${t}</h2>
        <div class="label">${n}</div>
      </div>
      ${s}
      <button class="tool" aria-label=${x(e, "close")} @click=${this.requestClose}>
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
		let n = t.kind !== void 0 && D(this.dashboard) !== "focus", r = h`<span class="circle ${n ? "active" : ""}">
      <ha-icon .icon=${t.icon}></ha-icon>
    </span>`;
		return h`${this.header(e, t.title, String(t.entities.length), r)}
      <div class="body">
        ${t.groups ? t.groups.map(({ title: e, entities: t }) => this.block(e, this.entityCards(t))) : h`<section>${this.entityCards(t.entities, !0)}</section>`}
        ${t.allOff ? h`<button
                class="wide"
                @click=${() => {
			e.callService("light", "turn_off", { entity_id: t.entities }), this.close();
		}}
              >
                ${x(e, "all_lights_off")}
              </button>` : g}
      </div>`;
	}
	entity(e, t) {
		let n = e.states[t], r = na(t, this.dashboard.popups), i = this.machine(e, t), a = /* @__PURE__ */ new Date(), o = i && mf(e, i, a), s = bg(Y(e, this.dashboard), t), c = i ? ep(e, i, a) : !s && R(n), l = s ? Tg(n) : (o ?? So(n)).icon, u = h`<span class="circle ${c ? "active" : ""}">
      <ha-icon .icon=${r.icon ?? l}></ha-icon>
    </span>`, d = co(e, m2(e, this.dashboard), t)?.name, f = s ? nc(e, t) : o?.name ?? H(n, t), p = r.title ?? tc(f, d), m = s ? s.state : t, ee = [d, m && z(e, e.states[m])].filter(Boolean).join(" · "), te = this.sections(e, t, r.sections);
		return h`${this.header(e, p, ee, u, t)}
    ${g5(t, h`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(t) : this.content(e, t, te)}
      </div>`)}`;
	}
	content(e, t, n) {
		return h`${n.map((r) => this.section(e, t, r, n))}
      <div class="foot">
        ${e.user?.is_admin && this.canSavePopups(e) ? h`<button class="wide quiet edit" @click=${() => this.isEditing = !0}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${x(e, "edit_popup")}
              </button>` : g}
        <button class="wide quiet details" @click=${() => void this.showDetails(t)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${x(e, "more")}
        </button>
      </div>`;
	}
	canSavePopups(e) {
		let t = Sp(e, this.urlPath);
		return typeof t != "object" || t.canSavePopups;
	}
	editor(e) {
		return h`<fh-popup-editor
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
			let n = m2(e, this.dashboard).rooms.flatMap((e) => e.lightMembers[t] ?? []);
			return n.length === 0 ? g : this.block(x(e, "single_lights"), this.entityCards(n));
		}
		if (n === "upkeep") return this.hasUpkeepLines(e, t) ? this.block(x(e, "upkeep"), h`<fh-upkeep-controls
              .hass=${e}
              .entity=${t}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`) : g;
		if (n === "history") {
			let n = bg(Y(e, this.dashboard), t), r = [x(e, "history"), n && rc(e, t)];
			return this.block(r.filter(Boolean).join(" · "), this.card({
				type: "history-graph",
				hours_to_show: 24,
				entities: [t]
			}));
		}
		if (n === "device") {
			let n = this.others(e, t, r), i = gg(e, t, this.dashboard.hide) !== void 0, a = (t) => B(t) === "lock" || this.isSocket(e, t), o = n.filter(a), s = n.filter((e) => !a(e));
			return n.length === 0 ? g : this.block(x(e, "also_on_device"), h`${this.entityCards(o)}
            ${s.length > 0 ? this.card({
				type: "entities",
				entities: i ? s.map((t) => ({
					entity: t,
					name: rc(e, t)
				})) : s,
				show_header_toggle: !1
			}) : g}`);
		}
		return n.type === "cards" ? this.block(n.title, n.cards.map((e) => this.card(e))) : n.type === "entities" ? this.block(n.title, this.entityCards(n.entities.map(j), !0)) : this.block(n.title, h`<div class="text">${n.text}</div>`);
	}
	others(e, t, n) {
		let { hide: r } = this.dashboard, i = gg(e, t, r), a = this.upkeep(e, t), o = n.includes("controls"), s = n.includes("upkeep"), c = o && s ? ys(i) : void 0;
		if (c) {
			let n = this.readings.get(t) ?? c.filter((t) => !I(e.states[t]));
			return this.readings.set(t, n), n;
		}
		let l = this.machine(e, t), u = [...o ? i?.controls ?? l?.entities ?? [] : [], ...s && a ? bs(a) : []];
		return so(e, t, r).filter((e) => !u.includes(e)).slice(0, d7);
	}
	controls(e, t) {
		if (B(t) === "weather") return this.block(void 0, this.card({
			type: "weather-forecast",
			entity: t,
			forecast_type: "daily"
		}));
		let n = function(e, t, n) {
			switch (B(t)) {
				case "light": return h`<fh-light-controls .hass=${e} .entity=${t}></fh-light-controls>`;
				case "climate": return h`<fh-climate-controls .hass=${e} .entity=${t}></fh-climate-controls>`;
				case "cover": return h`<fh-cover-controls .hass=${e} .entity=${t}></fh-cover-controls>`;
				case "media_player": return h`<fh-media-controls .hass=${e} .entity=${t}></fh-media-controls>`;
				case "vacuum": return h`<fh-vacuum-controls
        .hass=${e}
        .entity=${t}
        .dashboard=${n}
      ></fh-vacuum-controls>`;
				case "fan": return h`<fh-fan-controls .hass=${e} .entity=${t}></fh-fan-controls>`;
				case "lock": return h`<fh-lock-controls .hass=${e} .entity=${t}></fh-lock-controls>`;
				case "sensor": return f5(e, t, n) ? h`<fh-appliance-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-appliance-controls>` : g;
				case "switch": return p5(e, t, n) ? h`<fh-socket-controls
            .hass=${e}
            .entity=${t}
            .dashboard=${n}
          ></fh-socket-controls>` : g;
				default: return g;
			}
		}(e, t, this.dashboard);
		return n === g ? g : this.block(void 0, n);
	}
	block(e, t) {
		return h`<section>${e ? h`<h3>${e}</h3>` : g}${t}</section>`;
	}
	card(e) {
		return h`<fh-embedded-card .hass=${this.hass} .config=${e}></fh-embedded-card>`;
	}
	entityCards(e, t = !1) {
		return !this.hass || e.length === 0 ? g : S2(this.hass, this.dashboard, e, t);
	}
};
cv(), C();
var m7 = "var(--fh-background)", h7 = (e, t) => ({
	type: "custom:fh-heading-card",
	dashboard: e,
	heading: t
}), g7 = (e, t, n) => n.map(({ title: n, entities: r }) => ({
	type: "grid",
	cards: [h7(t, x(e, n)), {
		type: "custom:fh-devices-card",
		entities: r,
		dashboard: t
	}]
})), _7 = (e) => ({
	title: e,
	hide_date: !0,
	hide_chips: [...E0]
}), v7 = ({ config: e, header: t, sections: n, ...r }) => ({
	...r,
	subview: !0,
	type: "sections",
	max_columns: 3,
	background: m7,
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
F(), C(), T(), E_();
function y7(e, t, { layout: { today: n, tiles: r, unassigned: i } }) {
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
		topics: a.length > 0 ? [h7(t, x(e, "topics")), ...a] : []
	};
}
var b7 = (e, t, { layout: { today: n, tiles: r, unassigned: i } }) => [
	...n ? [function(e, t) {
		let n = x(e, "today");
		return v7({
			config: t,
			title: n,
			path: w.today,
			icon: "mdi:calendar-outline",
			header: _7(n),
			sections: [x7({
				type: "custom:fh-today-page-card",
				dashboard: t
			}), S7(t)]
		});
	}(e, t)] : [],
	...r.map((n) => function(e, t, n) {
		let { name: r, icon: i } = w_[n.topic], a = x(e, r), o = C7(e, t, n), s = w7(e, t, n);
		return v7({
			config: t,
			title: a,
			path: w[n.topic],
			icon: i,
			header: _7(a),
			sections: [...n.topic === "household" ? [...o, ...s] : [...s, ...o], S7(t)]
		});
	}(e, t, n)),
	...i.entities.length > 0 && !i.isMost ? [function(e, t, n) {
		let r = x(e, "not_assigned");
		return v7({
			config: t,
			title: r,
			path: w.unassigned,
			icon: w8,
			header: _7(r),
			sections: g7(e, t, ao(e, n))
		});
	}(e, t, i.entities)] : [],
	function(e, t) {
		let n = x(e, "found");
		return v7({
			config: t,
			title: n,
			path: w.found,
			icon: "mdi:text-search",
			header: _7(n),
			sections: [x7({
				type: "custom:fh-found-card",
				dashboard: t
			})]
		});
	}(e, t)
], x7 = (e) => ({
	type: "grid",
	column_span: 3,
	cards: [e]
}), S7 = (e) => x7({
	type: "custom:fh-found-link-card",
	dashboard: e
});
function C7(e, t, { household: n, security: r }) {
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
	}] : []], l = h7(t, x(e, o ? "topic_household" : "devices"));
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
function w7(e, t, { household: n, security: r }) {
	if (r.length === 0) return [];
	let i = n.length > 0, a = {
		type: "custom:fh-security-card",
		dashboard: t,
		below_heading: i
	};
	return i ? [{
		type: "grid",
		cards: [h7(t, x(e, "topic_security")), a]
	}] : [{
		type: "grid",
		column_span: 3,
		cards: [a]
	}];
}
Q(), N(), q(), C(), iy(), T(), fp();
function T7(e, t, n, { today: r, unassigned: i, topics: a }) {
	let o = (e, n = {}) => ({
		type: `custom:${e}`,
		dashboard: t,
		...n
	});
	return {
		title: lp(t),
		path: Cn,
		icon: "mdi:home-outline",
		type: "sections",
		max_columns: 3,
		background: m7,
		sections: [{
			type: "grid",
			column_span: 2,
			cards: [
				o("fh-header-card", { grid_options: { columns: "full" } }),
				...r,
				...n.length > 0 ? [h7(t, x(e, "rooms"))] : [],
				...ny(t, n).map(({ room: e, wide: t }) => o("fh-room-card", {
					room: e.id,
					wide: t
				})),
				...i,
				...a
			]
		}],
		sidebar: { sections: [{
			type: "grid",
			cards: [h7(t, x(e, "active_now")), o("fh-active-card")]
		}] }
	};
}
var E7 = (e) => typeof e == "object" && !!e && !("visibility" in e) && !("strategy" in e) && !("disabled" in e) && e.type !== "conditional";
function e9(e, t, n, r) {
	let i = e.map(t).lastIndexOf(!0);
	return i < 0 ? [...e, r] : e.map((e, t) => t === i ? n(e) : e);
}
var t9 = class extends HTMLElement {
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
			title: x(e, "home"),
			icon: "mdi:home-outline"
		};
	}
	static async generate(e, t) {
		return function(e, t) {
			ia(e, t), function(e) {
				up.add(e);
			}(e);
			let n = m2(t, e), r = ef(t, e, n), i = [
				T7(t, e, n.rooms, y7(t, e, r)),
				...n.rooms.map((n) => function(e, t, n) {
					return v7({
						config: t,
						title: n.name,
						path: wn(n.id),
						icon: n.icon,
						header: { room: n.id },
						sections: g7(e, t, eo(n))
					});
				}(t, e, n)),
				...b7(t, e, r)
			];
			return {
				title: lp(e),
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
							cards: [...e.cards, a(Cn)]
						} : e)
					})), ...n.map((e) => ({
						...function(e, t, n) {
							if (!e.sections) return {
								...e,
								cards: e9(e.cards ?? [], E7, (e) => ({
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
								sections: e9(e.sections, (e) => E7(e) && r(e).some(E7), (e) => ({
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
					background: m7,
					...e.sections && { type: "sections" },
					...e,
					path: sa(e, t)
				})), x(t, "home")),
				[sp]: e
			};
		}(e, t);
	}
};
v(), Q(), N(), _h(), F(), C(), T(), t0(), tm(), g0(), k(), cm(), hm();
var n9 = (e) => typeof e == "string" && e.trim() !== "" ? e : "", r9 = {
	title: n9,
	name: n9,
	icon: n9,
	path: (e) => n9(e).trim(),
	weather: n9,
	color: (e) => a9(e)
}, i9 = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, r9[e]?.(t) ?? t])), a9 = (e) => Array.isArray(e) ? e.join(", ") : void 0, o9 = class extends _ {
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
			am,
			om,
			l`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${h0}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${c(gh)}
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
		super(), this.known = "", this.isCodeInvalid = !1, this.pageKeys = [], this.lastPageKey = 0, this.sort = new o7(this, (e, t, n) => e === "rooms" ? this.moveRoom(t, n) : this.movePage(t, n)), this.addPage = () => {
			let { hass: e, config: t } = this;
			if (!e || !t) return;
			let n = this.newPageKey();
			this.open(`pages/${n}`) && (this.pageKeys = [...this.pageKeys, n], this.change(function(e, t) {
				let n = T1(e.views), r = n.map(({ path: e }) => e), i = n.length + 1;
				for (; r.includes(`page-${i}`);) i += 1;
				return g1(e, { views: [...n, {
					title: t,
					path: `page-${i}`,
					cards: []
				}] });
			}(t, x(e, "new_page"))));
		}, this.isTakenOver = !1, this.message = "", this.announcement = "";
	}
	setConfig(e) {
		ia(e, this.hass);
		let t = JSON.stringify(e);
		t !== this.known && (this.known = t, this.config = e, this.pageKeys = (e.views ?? []).map(() => this.newPageKey()), this.opened = void 0, this.message = "", this.isCodeInvalid = !1);
	}
	connectedCallback() {
		super.connectedCallback(), this.stopListening = gp(() => this.requestUpdate()), lm().then(({ form: e }) => this.hasForm = e);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopListening?.();
	}
	willUpdate() {
		this.hass && this.config && !document.documentElement.dataset.fhStyle && ci(this.hass, this.config);
	}
	render() {
		let { hass: e, config: t } = this;
		return !e || !t ? g : this.hasForm === void 0 ? h`<p class="note">${x(e, "loading")}</p>` : this.hasForm ? h`${this.message ? h`<p class="problem" role="alert">${this.message}</p>` : g}
      ${this.group("general", "mdi:tune-variant", this.general(e, t), !0)}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(e, t))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(e, t))}
      ${this.isTakenOver ? g : this.group("pages", "mdi:file-document-multiple-outline", this.pages(e, t))}
      ${this.group("popups", "mdi:card-text-outline", this.popups(e, t))}
      ${this.foundLink(e, t)}
      <div class="announcement" aria-live="polite">${this.announcement}</div>` : h`<p class="note">${x(e, "no_form")}</p>`;
	}
	foundLink(e, t) {
		let n = Sp(e);
		if (!(typeof n == "object" && n.canSavePopups && n.hasPage(w.found))) return g;
		let r = window.location.pathname.split("/")[1] ?? "", i = !this.isTakenOver && JSON.stringify(n.config) !== JSON.stringify(t);
		return h`<div class="found-link">
      <a class="found" href="/${r}/${w.found}">
        <ha-icon icon="mdi:text-search"></ha-icon>${x(e, "found")}
        <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
      </a>
      <p class="note">${x(e, i ? "found_unsaved" : "found_link_note")}</p>
    </div>`;
	}
	group(e, t, n, r = !1) {
		return h`<details data-group=${e} ?open=${r}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>${x(this.hass, e)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${n}</div>
    </details>`;
	}
	general(e, t) {
		let n = Ti.map((t) => ({
			value: t,
			label: x(e, `style_${t}`)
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
			this.change(g1(t, {
				...i9(e),
				...n && { style: void 0 }
			}));
		});
	}
	rooms(e, t) {
		let { isTakenOver: n } = this, r = _1(e, t).filter((e) => !(n && e.isHidden)), i = r.length > 0 || Y(e, t).layout.unassigned.entities.length > 0;
		return h`<p class="note">${x(e, i ? n ? "rooms_note_taken_over" : "rooms_note" : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${y(r, ({ id: e }) => e, (n) => this.room(e, t, n))}
      </ul>
      ${t.room_order && !n ? h`<button
              class="reset-order"
              @click=${() => this.change(g1(t, { room_order: void 0 }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${x(e, "sort_by_name")}
            </button>` : g}`;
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
			isSortable: !this.isTakenOver,
			head: h`<ha-icon class="room" .icon=${n.icon}></ha-icon>`,
			tools: this.isTakenOver ? g : this.tool(n.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline", n.isHidden ? "show" : "hide", n.name, () => this.change(v1(t, n.id, { hide: !n.isHidden }))),
			details: () => h`${this.form([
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
			], i, (e) => this.change(v1(t, n.id, i9(e))))}
        ${r?.color ? h`<button
                class="reset-color"
                @click=${() => this.change(v1(t, n.id, { color: void 0 }))}
              >
                ${x(e, "automatic_color")}
              </button>` : g}`
		});
	}
	hiddenDevices(e, t) {
		return h`<p class="note">
        ${x(e, this.isTakenOver ? "hidden_note_taken_over" : "hidden_note")}
      </p>
      ${this.form([{
			name: "hide",
			label: "entities",
			selector: { entity: { multiple: !0 } }
		}], { hide: (t.hide ?? []).map(j) }, ({ hide: e }) => this.change(function(e, t) {
			return g1(e, { hide: t.map((t) => e.hide?.find((e) => j(e) === t) ?? t) });
		}(t, Array.isArray(e) ? e : [])))}`;
	}
	pages(e, t) {
		let n = t.views ?? [];
		return h`<p class="note">${x(e, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${y(n, (e, t) => this.pageKeys[t], (n, r) => this.page(e, t, n, r))}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${x(e, "add_page")}
      </button>`;
	}
	page(e, t, n, r) {
		let i = String(this.pageKeys[r]);
		return this.row({
			list: "pages",
			key: i,
			label: n9(n.title) || x(e, "new_page"),
			isSortable: !0,
			head: n.icon ? h`<ha-icon class="room" .icon=${n.icon}></ha-icon>` : g,
			tools: this.tool("mdi:delete-outline", "remove", n.title, () => this.removePage(t, r)),
			details: () => h`${this.form([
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
				path: sa(n, r)
			}, (e) => this.change(b1(t, r, i9(e))))}
        ${n.sections ? h`<p class="note">${x(e, "sections_note")}</p>` : h`<fh-cards-editor
                .hass=${e}
                .cards=${n.cards ?? []}
                @fh-cards-changed=${(e) => {
				this.isCodeInvalid = !e.detail.isValid, this.change(b1(this.config, r, { cards: e.detail.cards }));
			}}
              ></fh-cards-editor>`}`
		});
	}
	popups(e, t) {
		let n = _o.filter((e) => !(e in (t.popups?.domains ?? {}))).map((t) => ({
			value: t,
			label: this.kind(e, t)
		})), r = (e, n) => {
			n && this.open(`popups/${e}/${n}`) && this.change(x1(t, e, n, {}));
		};
		return h`<p class="note">${x(e, "popups_note")}</p>
      <ul data-list="popups">
        ${y(function(e) {
			return ["domains", "entities"].flatMap((t) => Object.entries(e?.[t] ?? {}).map(([e, n]) => ({
				scope: t,
				id: e,
				popup: n ?? {}
			})));
		}(t.popups), ({ scope: e, id: t }) => `${e}/${t}`, ({ scope: n, id: r, popup: i }) => this.row({
			list: "popups",
			key: `${n}/${r}`,
			label: n === "domains" ? this.kind(e, r) : H(e.states[r], r),
			note: x(e, n === "domains" ? "all_of_kind" : "only_this_device"),
			tools: this.tool("mdi:delete-outline", "reset", n === "domains" ? this.kind(e, r) : H(e.states[r], r), () => this.change(function(e, t, n) {
				let r = { ...e.popups?.[t] };
				return delete r[n], S1({
					...e,
					popups: {
						...e.popups,
						[t]: r
					}
				});
			}(t, n, r))),
			details: () => h`${this.form([{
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
			}, (e) => this.change(x1(t, n, r, i9(e))))}
                ${i.sections || i.add ? h`<button
                        class="reset-content"
                        @click=${() => this.change(x1(t, n, r, {
				sections: void 0,
				add: void 0
			}))}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${x(e, "reset_content")}
                      </button>` : g}`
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
		}], {}, ({ entity: e, kind: t }) => e ? r("entities", n9(e)) : r("domains", n9(t)))}`;
	}
	row({ list: e, key: t, label: n, note: r, isHidden: i = !1, isSortable: a = !1, head: o = g, tools: s, details: c }) {
		let l = `${e}/${t}`, u = this.opened === l, d = [
			i && "hidden",
			!a && "plain",
			this.sort.isDragged(e, t) && "dragged"
		];
		return h`<li data-key=${t} class=${d.filter(Boolean).join(" ")}>
      <div class="row">
        ${a ? h`<button
                class="icon handle"
                aria-label="${x(this.hass, "move")}: ${n}"
                title=${x(this.hass, "move")}
                @pointerdown=${this.sort.start}
              >
                <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
              </button>` : g}
        ${o}
        <span class="grow"
          >${n}${r ? h`<span class="kind">${r}</span>` : g}</span
        >
        ${s}
        ${this.tool(u ? "mdi:chevron-up" : "mdi:pencil-outline", "edit", n, () => this.open(u ? void 0 : l), u)}
      </div>
      ${u ? h`<div class="form">${c()}</div>` : g}
    </li>`;
	}
	tool(e, t, n, r, i) {
		return h`<button
      class="icon"
      aria-label="${x(this.hass, t)}: ${n}"
      title=${x(this.hass, t)}
      aria-expanded=${i ?? g}
      @click=${r}
    >
      <ha-icon .icon=${e}></ha-icon>
    </button>`;
	}
	form(e, t, n) {
		let r = Object.fromEntries(e.map(({ name: e, label: t }) => [e, t]));
		return h`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${e.map(({ name: e, selector: t }) => ({
			name: e,
			selector: t
		}))}
      .computeLabel=${({ name: e }) => x(this.hass, r[e])}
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
		let i = C5(_1(n, r), e, t);
		this.announce(i[t].name, t, i.length), this.change(function(e, t) {
			let n = (e.room_order ?? []).filter((e) => !t.includes(e));
			return g1(e, { room_order: [...t, ...n] });
		}(r, i.map(({ id: e }) => e)));
	}
	movePage(e, t) {
		let { config: n } = this;
		n && (this.announce(n.views[e].title, t, n.views.length), this.pageKeys = C5(this.pageKeys, e, t), this.change(y1(n, (n) => C5(n, e, t))));
	}
	removePage(e, t) {
		this.opened === `pages/${this.pageKeys[t]}` && (this.isCodeInvalid = !1, this.opened = void 0), this.pageKeys = this.pageKeys.filter((e, n) => n !== t), this.change(y1(e, (e) => e.filter((e, n) => n !== t)));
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
		let n = S1(e);
		try {
			if (this.isCodeInvalid) throw Error(x(t, "code_invalid"));
			ia(n, t);
		} catch (e) {
			let n = e instanceof Error ? e.message : String(e);
			this.message = `${x(t, "not_applied")} ${n.replace(/^Full House Dashboard: /, "")}`, this.reportCheck(!1);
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
cv(), ly(), _y(), C(), k(), m0(), x0();
var s9 = {
	"fh-slider": fx,
	"fh-switch": i4,
	"fh-dial": lx,
	...u5,
	"fh-popup-editor": u7,
	"fh-section-editor": a7,
	"fh-cards-editor": y5,
	"fh-settings-editor": o9,
	"fh-settings-dialog": b0,
	"fh-card-editor": Tm,
	"fh-embedded-card": px,
	"fh-popup": p7,
	"fh-entity-card": o4,
	"fh-room-card": gy,
	"fh-header-card": ov,
	"fh-heading-card": f6,
	"fh-devices-card": t4,
	"fh-navigation-card": w6,
	"fh-active-card": r,
	"fh-appliance-card": E2,
	"fh-today-card": _8,
	"fh-today-page-card": S8,
	"fh-topic-card": C8,
	"fh-unassigned-card": E8,
	"fh-household-card": S6,
	"fh-security-card": T6,
	"fh-found-card": v6,
	"fh-found-link-card": y6,
	"ll-strategy-dashboard-full-house": t9
};
function c9() {
	(function() {
		if (document.getElementById(ea)) return;
		let e = document.createElement("style");
		e.id = ea, e.textContent = `${ar}
${(
		// src/core/tokens.ts
		function() {
			let e = {
				"accent-base": li.base,
				"accent-bright": li.bright,
				...pi
			};
			return [
				`:root { ${ta(e)} }`,
				...Ti.flatMap((e) => {
					let { shared: t, light: n, dark: r } = wi[e], i = `:root[data-fh-style="${e}"]`;
					return [`${i} { ${ta({
						...t,
						...n
					})} }`, `${i}[data-fh-mode="dark"] { ${ta(r)} }`];
				}),
				Cr.flatMap((e) => ["light", "dark"].flatMap((t) => _r.map((n) => `:root[data-fh-style="${e}"][data-fh-mode="${t}"][data-fh-time="${n}"] { ${Object.entries(oi[e](t, n)).map(([e, t]) => `--fh-${e}: ${t};`).join(" ")} }`))).join("\n")
			].join("\n");
		})()}`, document.head.append(e);
	})(), customElements.get("fh-popup") || (
	// src/popup/back-button.ts
	function() {
		let e = (e) => {
			f0 === 0 && u0(e) && window.history.back();
		};
		window.addEventListener("popstate", (t) => e(t.state)), e(window.history.state);
	})();
	for (let [e, t] of Object.entries(s9)) customElements.get(e) || customElements.define(e, t);
	(
	// src/cards/picker.ts
	function() {
		window.customCards = window.customCards ?? [];
		for (let e of sy) window.customCards.some(({ type: t }) => t === `fh-${e}-card`) || window.customCards.push(cy(e));
	})(), window.customStrategies = window.customStrategies ?? [], window.customStrategies.some((e) => e.type === "full-house") || window.customStrategies.push({
		type: "full-house",
		strategyType: "dashboard",
		name: "Full House Dashboard",
		documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
		get description() {
			return x({ language: document.documentElement.lang }, "strategy_description");
		}
	});
}
c9();
export { c9 as register };
